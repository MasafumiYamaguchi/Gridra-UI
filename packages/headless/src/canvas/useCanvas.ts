import {
  useCallback, useEffect, useId, useMemo, useRef, useState,
  type ButtonHTMLAttributes, type HTMLAttributes, type PointerEvent, type Ref,
  type CSSProperties,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";
import type { Point } from "@gridra-ui/core";
import type { ConnectionHandleKind } from "./types.js";
import { composeHandlers } from "../internal/composeHandlers.js";
import { mergeRefs } from "../internal/mergeRefs.js";
import {
  createRect, getCanvasPoint, getConnectionPoint, getNodeRect,
  normalizeGridCount, normalizeCell, cellsEqual,
} from "./geometry.js";
import { computeDragCell, computeResizeCell, moveCellToPoint, shiftCell } from "./interactionUtils.js";
import { hitTestConnections, hitTestNodes } from "./hitTesting.js";
import { createNodeConnection, getConnectionKey, hasConnection } from "./connectionUtils.js";
import { getSelectionMode, mergeSelectedIds } from "./selectionUtils.js";
import { useClientLayoutEffect } from "../internal/useClientLayoutEffect.js";
import { useAnnouncer } from "../internal/useAnnouncer.js";
import { defaultCanvasLabels } from "./labels.js";
import { useGridGeometry } from "./useGridGeometry.js";
import { computeOverlay } from "./overlayUtils.js";
import { canvasStatesEqual } from "./stateUtils.js";
import { isSameHandle, type HandleRequest, type Operation, type OperationRequest, type PendingResult } from "./operation.js";
import type {
  Cell, CanvasLabels, CanvasNodeData, CanvasData, CanvasOverlayProps,
  UseCanvasOptions,
} from "./types.js";
import type { MergeProps, MergedRef } from "../internal/getterProps.js";

type DOMProps<T extends HTMLElement> = HTMLAttributes<T> & { ref?: Ref<T> };
type NodeProps = ButtonHTMLAttributes<HTMLButtonElement> & { ref?: Ref<HTMLButtonElement> };
type HandleProps = MergeProps<DOMProps<HTMLElement>, {
  style: MergeProps<CSSProperties, { touchAction: "none" }>;
  onPointerDown: (event: PointerEvent<HTMLElement>) => void;
  onClick: (event: ReactMouseEvent<HTMLElement>) => void;
  onKeyDown: (event: ReactKeyboardEvent<HTMLElement>) => void;
  onFocus: (event: ReactFocusEvent<HTMLElement>) => void;
  "data-gridra-canvas-owner": string;
  "data-gridra-canvas-handle": HandleRequest["type"];
  "data-gridra-canvas-picked": "" | undefined;
}>;

const ARROWS: Partial<Record<string, Point>> = {
  ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 },
};
/** これより動かさずに離したら、ドラッグではなく「押した」とみなす距離（px）。 */
const TAP_DISTANCE = 4;
/** ポインターを離してから、同じ操作のclickが届くまで待つ時間（ミリ秒）。 */
const CLICK_WINDOW = 500;

const isTap = (op: Operation, point: Point) =>
  !op.moved && Math.hypot(point.x - op.origin.x, point.y - op.origin.y) <= TAP_DISTANCE;

/** 利用側が用意した均等なCSS Gridへ操作を取り付ける。確定状態は利用側が管理する。 */
export function useCanvas<TNode extends CanvasNodeData = CanvasNodeData>(
  options: UseCanvasOptions<TNode>,
) {
  const { state, interactions = {} } = options;
  const columns = normalizeGridCount(options.grid?.columns ?? 12);
  const rows = normalizeGridCount(options.grid?.rows ?? 6);
  const owner = useId();
  const latest = useRef(options);
  latest.current = options;
  const containerRef = useRef<HTMLElement | null>(null);
  const [container, setContainer] = useState<HTMLElement | null>(null);
  const operationRef = useRef<Operation | null>(null);
  const [operation, setOperation] = useState<Operation | null>(null);
  /** ドラッグや範囲選択に続いて届くclickを、新しい操作として扱わないための記録。離すまではreleasedAtがnull。 */
  const gestureRef = useRef<{ releasedAt: number | null } | null>(null);
  /** 最後に押し始めた場所。押したまま動かした時に、行き先を選んだとみなさないために使う。 */
  const pressRef = useRef<Point | null>(null);
  const pendingRef = useRef<PendingResult | null>(null);
  /** 反映されなくても、今の場所を読み上げるかどうか。 */
  const repeatCellRef = useRef(false);
  const ignoredClickRef = useRef<Event | null>(null);
  const announcedCellRef = useRef<Cell | null>(null);
  const metrics = useGridGeometry(container, columns, rows);
  const nodes = useMemo(() => state.nodes.map((node) => ({
    ...node, cell: normalizeCell(node.cell, columns, rows),
  })), [state.nodes, columns, rows]);
  const nodeIndexes = useMemo(() => new Map(state.nodes.map((node, index) => [node.id, index])), [state.nodes]);

  const emit = (patch: Partial<CanvasData<TNode>>) => {
    const previous = latest.current.state;
    const next = { ...previous, ...patch };
    if (canvasStatesEqual(previous, next)) return;
    latest.current.onStateChange(next, previous);
  };
  const updateOperation = (next: Operation | null) => {
    operationRef.current = next;
    setOperation(next);
  };
  const releaseCapture = useCallback((op: Operation | null, element = containerRef.current) => {
    if (!op || op.pointerId === null || !element) return;
    try {
      if (element.hasPointerCapture?.(op.pointerId)) element.releasePointerCapture(op.pointerId);
    } catch { /* ポインターや要素の破棄により、ブラウザがすでにcaptureを解放した場合。 */ }
  }, []);
  const clearOperation = () => {
    const previous = operationRef.current;
    // capture解放でlostpointercaptureが同期発火しても再度キャンセルしないよう、先に操作を消す。
    updateOperation(null);
    releaseCapture(previous);
  };
  const attachContainer = useCallback((element: HTMLElement | null) => {
    containerRef.current = element;
    setContainer(element);
  }, []);
  useClientLayoutEffect(() => {
    setOperation(null);
    return () => {
      const op = operationRef.current;
      operationRef.current = null;
      releaseCapture(op, container);
    };
  }, [container, columns, rows, releaseCapture]);
  useEffect(() => {
    const op = operationRef.current;
    if (op && (!container || (op.type !== "range" && !state.nodes.some((node) => node.id === op.id)))) {
      clearOperation();
    }
  }, [container, state.nodes]);

  const findNode = (id: string) => nodes.find((node) => node.id === id);
  const enabled: Record<Operation["type"], boolean> = {
    range: interactions.rangeSelection !== false,
    drag: interactions.dragging === true,
    resize: interactions.resizing === true,
    connect: interactions.connecting === true,
  };
  const announce = useAnnouncer(enabled.drag || enabled.resize || enabled.connect ? container : null);
  const text: CanvasLabels = { ...defaultCanvasLabels };
  for (const key of Object.keys(options.labels ?? {}) as (keyof CanvasLabels)[]) {
    const label = options.labels?.[key];
    // undefinedは「指定なし」として扱い、英語を残す。
    if (label !== undefined) Object.assign(text, { [key]: label });
  }
  const getSource = (id: string) => latest.current.state.nodes.find((node) => node.id === id);
  const getCell = (id: string) => {
    const source = getSource(id);
    return source ? normalizeCell(source.cell, columns, rows) : null;
  };
  /** ハンドルはノードのbuttonの外にあるため、buttonがdisabledかどうかは別に調べる。 */
  const getDisabledNodeIds = () => new Set(Array.from(containerRef.current?.querySelectorAll<HTMLElement>(
    '[data-gridra-node-id]:disabled,[data-gridra-node-id][aria-disabled="true"]') ?? [])
    .map((element) => element.dataset.gridraNodeId));
  const canOperate = (element: HTMLElement, type: Operation["type"], id?: string, disabledIds = getDisabledNodeIds()) =>
    enabled[type] && containerRef.current?.contains(element) === true && !disabledIds.has(id) &&
    !element.closest('button:disabled,fieldset:disabled,[aria-disabled="true"]');
  const setCell = (id: string, cell: Cell) => {
    const source = getSource(id);
    if (source && !cellsEqual(source.cell, cell)) emit({
      nodes: latest.current.state.nodes.map((node) => node.id === id ? { ...node, cell } : node),
    });
  };
  /** 場所を頼み、取り消しと読み上げに使うために覚えておく。 */
  const requestCell = (op: Extract<Operation, { type: "drag" | "resize" }>, cell: Cell) => {
    const next = { ...op, requested: cell };
    updateOperation(next);
    setCell(op.id, cell);
    return next;
  };
  const start = (event: PointerEvent<HTMLElement>, request: OperationRequest) => {
    const element = containerRef.current;
    let held = operationRef.current;
    if (!element || !metrics || (event.button !== undefined && event.button !== 0) ||
      !canOperate(event.currentTarget, request.type, "id" in request ? request.id : undefined)) return;
    // つかんだまま別のハンドルを押したら、前の操作を終えて新しく始める。接続の終点になる時は、clickで決める。
    if (held?.pointerId === null && request.type !== "range" && !isSameHandle(held, request) && !isEndPoint(held, request)) {
      settle(held);
      held = null;
    }
    // つかんだハンドルを押し直した時は、そのままドラッグもできるようにする。接続の終点はclickで決める。
    const resumed = held?.pointerId === null && (request.type === "drag" || request.type === "resize") &&
      isSameHandle(held, request);
    if (held && !resumed) return;
    const origin = getCanvasPoint(event, element);
    const pointer = { origin, point: origin, pointerId: event.pointerId, element: event.currentTarget, moved: false, resumed };
    let next: Operation;
    if (request.type === "range") next = { ...pointer, ...request };
    else {
      const cell = getCell(request.id);
      if (!cell) return;
      next = request.type === "connect" ? { ...pointer, ...request } : { ...pointer, ...request, cell,
        initialCell: resumed && held && "initialCell" in held ? held.initialCell : getSource(request.id)?.cell ?? cell };
    }
    gestureRef.current = { releasedAt: null };
    pendingRef.current = null;
    updateOperation(next);
    emit({ selectedConnections: [], ...(next.type !== "range" ? selectForOperation(next) : {}) });
    element.setPointerCapture?.(event.pointerId);
    event.preventDefault();
    event.stopPropagation();
  };
  const selectForOperation = (request: HandleRequest) => {
    const { selectedIds } = latest.current.state;
    return { selectedIds: selectedIds.includes(request.id) && request.type !== "connect" ? selectedIds : [request.id] };
  };
  /** ポインターを離しても続く状態にする。以後は矢印キーか、行き先を押して操作する。 */
  const pick = (op: Exclude<Operation, { type: "range" }>) => {
    pendingRef.current = null;
    repeatCellRef.current = false;
    updateOperation({ ...op, pointerId: null, point: null, moved: false, resumed: false });
    releaseCapture(op);
    op.element.focus({ preventScroll: true });
    if (op.type === "connect") { announce(text.connecting); return; }
    announcedCellRef.current = op.cell;
    announce(op.type === "drag" ? text.moving(op.cell) : text.resizing(op.cell));
  };
  /** 今の場所と大きさのまま終える。接続は、終点がないので取り消す。 */
  const settle = (op: Operation) => {
    clearOperation();
    if (op.type === "range") return;
    const cell = getCell(op.id);
    if (op.type === "connect" || !cell) announce(text.canceled);
    else pendingRef.current = { type: op.type, id: op.id, noted: false,
      initialCell: normalizeCell(op.initialCell, columns, rows), requested: op.requested ?? cell };
  };
  const cancelOperation = () => {
    const op = operationRef.current;
    if (!op) return;
    clearOperation();
    if (op.type === "range") return;
    pendingRef.current = null;
    const source = getSource(op.id);
    // 頼んだ変更がまだ反映されていない時は、今の場所が元のままでも、戻すように頼み直す。
    if (op.type !== "connect" && source && (!cellsEqual(source.cell, op.initialCell) ||
      (op.requested && !cellsEqual(op.requested, op.initialCell)))) {
      const { state: current, onStateChange } = latest.current;
      onStateChange({ ...current, nodes: current.nodes.map((node) =>
        node.id === op.id ? { ...node, cell: op.initialCell } : node) }, current);
    }
    announce(text.canceled);
    if (op.pointerId === null && op.element.isConnected) op.element.focus({ preventScroll: true });
  };
  /** 終点を選ぶ。つながらない時は、選び直せるように操作を続ける。 */
  const connectTo = (op: Extract<Operation, { type: "connect" }>, id: string, kind: ConnectionHandleKind) => {
    const connection = getSource(id) ? createNodeConnection(op.id, op.kind, id, kind) : null;
    const { connections } = latest.current.state;
    if (!connection) { announce(text.cannotConnect); return; }
    if (hasConnection(connections, connection)) { announce(text.alreadyConnected); return; }
    clearOperation();
    pendingRef.current = { type: "connect", key: getConnectionKey(connection), noted: false };
    emit({ connections: [...connections, connection] });
  };
  /** clickかEnterで、つかむ・確定する・終点に選ぶ。 */
  const activate = (element: HTMLElement, request: HandleRequest) => {
    const held = operationRef.current;
    if (held && held.pointerId !== null) return;
    if (held) {
      const same = isSameHandle(held, request);
      if (!same && held.type === "connect" && request.type === "connect") {
        if (canOperate(element, "connect", request.id)) connectTo(held, request.id, request.kind);
        return;
      }
      settle(held);
      if (same) return;
    }
    const cell = getCell(request.id);
    if (!cell || !canOperate(element, request.type, request.id)) return;
    const base = { pointerId: null, element, origin: { x: 0, y: 0 }, point: null, moved: false, resumed: false };
    emit({ selectedConnections: [], ...selectForOperation(request) });
    pick(request.type === "connect" ? { ...base, ...request } : { ...base, ...request, cell, initialCell: getSource(request.id)?.cell ?? cell });
  };
  const getEndPoints = (op: Extract<Operation, { type: "connect" }>) => {
    const disabledIds = getDisabledNodeIds();
    return Array.from(containerRef.current?.querySelectorAll<HTMLElement>('[data-gridra-canvas-handle="connect"]') ?? [])
      .filter(({ dataset }) => dataset.gridraCanvasOwner === owner &&
        dataset.gridraConnectionKind !== op.kind && dataset.gridraConnectionNodeId !== op.id)
      .filter((element) => canOperate(element, "connect", element.dataset.gridraConnectionNodeId, disabledIds));
  };
  const isEndPoint = (op: Operation | null, request: HandleRequest): op is Extract<Operation, { type: "connect" }> =>
    op?.pointerId === null && op.type === "connect" && request.type === "connect" &&
    op.kind !== request.kind && op.id !== request.id;
  const findConnection = (op: Extract<Operation, { type: "connect" }>, request: HandleRequest) => {
    const connection = request.type === "connect" ? createNodeConnection(op.id, op.kind, request.id, request.kind) : null;
    return connection && hasConnection(latest.current.state.connections, connection) ? connection : null;
  };
  const handleKeyDown = (event: ReactKeyboardEvent<HTMLElement>, request: HandleRequest) => {
    const element = event.currentTarget;
    if (event.target !== element || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "Enter" || event.key === " ") {
      // buttonはブラウザがclickを出す。それ以外の要素では、同じ動きをここで補う。
      // 押し続けた時に、つかむことと確定することが繰り返されないようにする。
      const native = element.tagName === "BUTTON";
      if (!native || event.repeat) event.preventDefault();
      if (!native && !event.repeat) activate(element, request);
      return;
    }
    const op = operationRef.current;
    if (op?.pointerId !== null || op.type === "range") return;
    const delta = ARROWS[event.key];
    if (delta && op.type === "connect") {
      event.preventDefault();
      const points = getEndPoints(op);
      const index = points.indexOf(element);
      const step = delta.x + delta.y;
      if (points.length === 0) announce(text.cannotConnect);
      else points[index === -1 ? (step > 0 ? 0 : points.length - 1) : (index + step + points.length) % points.length].focus();
    } else if (delta && op.type !== "connect" && isSameHandle(op, request)) {
      event.preventDefault();
      const cell = getCell(op.id);
      if (!cell) return;
      const next = shiftCell(op.type, cell, delta, { columns, rows });
      // 端で動けない時も、押したことが伝わるように今の場所を読み上げる。
      if (cellsEqual(cell, next)) announce(op.type === "drag" ? text.position(cell) : text.size(cell));
      else {
        repeatCellRef.current = true;
        requestCell(op, next);
      }
    } else if (event.key === "Tab" && op.type !== "connect") {
      settle(op);
    } else if ((event.key === "Delete" || event.key === "Backspace") && isEndPoint(op, request)) {
      event.preventDefault();
      const connection = findConnection(op, request);
      if (!connection) return;
      const key = getConnectionKey(connection);
      pendingRef.current = { type: "disconnect", key, noted: false };
      // 断られて何も変わらなくても、結果を読み上げるために描画し直す。
      updateOperation({ ...op });
      emit({ connections: latest.current.state.connections.filter((item) => getConnectionKey(item) !== key) });
    }
  };
  const handleFocus = (event: ReactFocusEvent<HTMLElement>, request: HandleRequest) => {
    const op = operationRef.current;
    const node = findNode(request.id);
    if (event.target !== event.currentTarget || !node || !isEndPoint(op, request) || request.type !== "connect") return;
    if (metrics) updateOperation({ ...op, point: getConnectionPoint(getNodeRect(node.cell, metrics), request.kind) });
    if (findConnection(op, request)) announce(text.alreadyConnected);
  };
  /** つかんでいる間のclickを、ノードの選択などより先に受け取る。 */
  const handleClickCapture = (event: ReactMouseEvent<HTMLElement>) => {
    const gesture = gestureRef.current;
    gestureRef.current = null;
    // 描画に時間がかかっても見分けられるように、受け取った時刻ではなくイベントの時刻で比べる。
    if (gesture && event.detail !== 0 &&
      (gesture.releasedAt === null || event.nativeEvent.timeStamp - gesture.releasedAt <= CLICK_WINDOW)) {
      ignoredClickRef.current = event.nativeEvent;
      return;
    }
    const op = operationRef.current;
    const element = containerRef.current;
    if (!op || op.pointerId !== null || op.type === "range" || !element ||
      !(event.target instanceof Element) || !element.contains(event.target)) return;
    const handle = event.target.closest<HTMLElement>("[data-gridra-canvas-handle]");
    if (handle?.dataset.gridraCanvasOwner === owner) return;
    // キーボードや読み上げソフトからのclickには場所がない。今の操作を終え、押されたものはそのまま動かす。
    if (event.detail === 0) { settle(op); return; }
    event.preventDefault();
    event.stopPropagation();
    if (op.type === "connect") {
      const id = event.target.closest<HTMLElement>("[data-gridra-node-id]")?.dataset.gridraNodeId;
      // 終点になるハンドルがないノードには、ノードを押した時もつながない。
      const kind = op.kind === "output" ? "input" : "output";
      if (id === undefined) cancelOperation();
      else if (getEndPoints(op).some((point) => point.dataset.gridraConnectionNodeId === id)) connectTo(op, id, kind);
      else announce(text.cannotConnect);
      return;
    }
    const cell = getCell(op.id);
    if (!metrics || !cell) { settle(op); return; }
    const point = getCanvasPoint(event, element);
    const next = moveCellToPoint(op.type, cell, point, metrics);
    const pressed = pressRef.current;
    // 押したまま別のCellまで動かした時は、行き先を選んだとはみなさない。
    if (pressed && Math.hypot(point.x - pressed.x, point.y - pressed.y) > TAP_DISTANCE &&
      !cellsEqual(next, moveCellToPoint(op.type, cell, pressed, metrics))) return;
    settle(requestCell(op, next));
    op.element.focus({ preventScroll: true });
  };
  const handleBlur = (event: ReactFocusEvent<HTMLElement>) => {
    const op = operationRef.current;
    if (!op || op.pointerId !== null || event.currentTarget.contains(event.relatedTarget)) return;
    // 別のウィンドウへ切り替えただけなら、フォーカスは元の要素に残っている。
    if (event.currentTarget.ownerDocument.activeElement === event.target) return;
    settle(op);
  };

  const cancelRef = useRef(cancelOperation);
  cancelRef.current = cancelOperation;
  const settleRef = useRef(settle);
  settleRef.current = settle;
  const operating = operation !== null;
  useEffect(() => {
    if (!operating) return;
    // Dialogの中で取り消した時にDialogまで閉じないよう、documentのlistenerより先に受け取る。
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.isComposing) return;
      event.preventDefault();
      event.stopPropagation();
      cancelRef.current();
    };
    // 別のCanvasの操作を始めたら、こちらは終える。両方をつかんだままにしない。
    const handlePointerDown = ({ target }: Event) => {
      const op = operationRef.current;
      const canvas = target instanceof Element ? target.closest("[data-gridra-canvas-handle],[data-gridra-node-id]") : null;
      if (op?.pointerId === null && canvas && !containerRef.current?.contains(canvas)) settleRef.current(op);
    };
    window.addEventListener("keydown", handleEscape, true);
    window.addEventListener("pointerdown", handlePointerDown, true);
    return () => {
      window.removeEventListener("keydown", handleEscape, true);
      window.removeEventListener("pointerdown", handlePointerDown, true);
    };
  }, [operating]);
  // つかんだハンドルが消えるか使えなくなったら、キーボードで終えられなくなる前に操作を終える。
  useEffect(() => {
    const op = operationRef.current;
    if (op && op.pointerId === null && op.type !== "range" &&
      !canOperate(op.element, op.type, op.id)) clearOperation();
  });
  // 利用側が変更を受け入れた後の場所を読み上げる。
  useEffect(() => {
    const op = operationRef.current;
    if (!op || op.pointerId !== null || (op.type !== "drag" && op.type !== "resize")) return;
    const cell = findNode(op.id)?.cell;
    const repeat = repeatCellRef.current;
    repeatCellRef.current = false;
    if (!cell) return;
    const changed = !announcedCellRef.current || !cellsEqual(cell, announcedCellRef.current);
    if (!changed && !repeat) return;
    announcedCellRef.current = cell;
    announce(op.type === "drag" ? text.position(cell) : text.size(cell));
    // 矢印キーはスクロールに使えないため、動いた先が見えるようにする。
    if (changed) op.element.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }, [nodes, operation]);
  // 操作の結果は、頼んだ内容ではなく、利用側が決めた後の状態から読み上げる。
  // 反映が遅れることもあるので、頼んだとおりになるまでは覚えておく。
  useEffect(() => {
    const pending = pendingRef.current;
    if (!pending) return;
    let done: boolean;
    let message: string;
    if ("id" in pending) {
      const cell = findNode(pending.id)?.cell;
      if (!cell) { pendingRef.current = null; return; }
      const dragging = pending.type === "drag";
      done = cellsEqual(cell, pending.requested);
      message = done || !cellsEqual(cell, pending.initialCell) ? (dragging ? text.moved(cell) : text.resized(cell))
        : dragging ? text.position(cell) : text.size(cell);
    } else {
      const connecting = pending.type === "connect";
      done = state.connections.some((item) => getConnectionKey(item) === pending.key) === connecting;
      message = connecting ? (done ? text.connected : text.cannotConnect)
        : done ? text.disconnected : text.alreadyConnected;
    }
    if (done || !pending.noted) announce(message);
    pendingRef.current = done ? null : { ...pending, noted: true };
  });
  const updateCell = (op: Extract<Operation, { type: "drag" | "resize" }>, currentPoint: Point) => {
    if (!metrics) return;
    if (!getSource(op.id)) { clearOperation(); return; }
    const input = { metrics, currentPoint, origin: op.origin, startCell: op.cell };
    return requestCell(op, op.type === "drag" ? computeDragCell(input) : computeResizeCell(input));
  };
  const move = (event: PointerEvent<HTMLElement>) => {
    const op = operationRef.current;
    const element = containerRef.current;
    if (!op || !element) return;
    // 押して選ぶ接続では、マウスの位置まで線を伸ばして見せる。
    if (op.pointerId === null && op.type === "connect" && event.pointerType === "mouse") {
      updateOperation({ ...op, point: getCanvasPoint(event, element) });
      return;
    }
    if (op.pointerId !== event.pointerId) return;
    const point = getCanvasPoint(event, element);
    const next = op.type === "drag" || op.type === "resize" ? updateCell(op, point) : op;
    if (!next || operationRef.current !== next) return;
    updateOperation({ ...next, point, moved: !isTap(op, point) });
    event.preventDefault();
  };
  const releaseGesture = (event: PointerEvent<HTMLElement>) => {
    if (gestureRef.current?.releasedAt === null) gestureRef.current.releasedAt = event.nativeEvent.timeStamp;
  };
  const finish = (event: PointerEvent<HTMLElement>) => {
    const op = operationRef.current;
    const element = containerRef.current;
    releaseGesture(event);
    if (!op || !element || op.pointerId !== event.pointerId) return;
    const point = getCanvasPoint(event, element);
    if (op.type === "drag" || op.type === "resize") {
      if (getSource(op.id) && isTap(op, point)) {
        event.preventDefault();
        // 1回目で放さずに待ち、2回目で確定する。
        if (op.resumed) settle(op);
        else pick(op);
        return;
      }
      const next = updateCell(op, point);
      if (next) settle(next);
      event.preventDefault();
      return;
    }
    if (op.type === "range" && metrics) {
      const rect = createRect(op.origin, point);
      emit({
        selectedIds: mergeSelectedIds(getSelectionMode(event, interactions.selectionMode ?? "replace",
          interactions.selectionModifierKeys), latest.current.state.selectedIds,
          hitTestNodes(nodes, rect, metrics)),
        selectedConnections: hitTestConnections(latest.current.state.connections, nodes, rect, metrics),
      });
      element.focus();
    }
    if (op.type === "connect") {
      // pointer capture中のpointerupはコンテナへ届くため、実際のドロップ位置を調べる。
      const target = document.elementFromPoint?.(event.clientX, event.clientY) ??
        (event.target instanceof Element ? event.target : null);
      const handle = target?.closest<HTMLElement>("[data-gridra-connection-node-id]");
      if (handle === op.element && isTap(op, point)) {
        event.preventDefault();
        pick(op);
        return;
      }
      const targetId = handle?.dataset.gridraConnectionNodeId;
      const kind = handle?.dataset.gridraConnectionKind;
      const connection = handle && element.contains(handle) && handle.dataset.gridraCanvasOwner === owner &&
        canOperate(handle, "connect", targetId) &&
        targetId !== undefined && findNode(targetId) && (kind === "input" || kind === "output") ?
        createNodeConnection(op.id, op.kind, targetId, kind) : null;
      if (connection && !hasConnection(latest.current.state.connections, connection)) {
        pendingRef.current = { type: "connect", key: getConnectionKey(connection), noted: false };
        emit({ connections: [...latest.current.state.connections, connection] });
      }
    }
    clearOperation();
    event.preventDefault();
  };
  const cancel = (event: PointerEvent<HTMLElement>) => {
    if (operationRef.current?.pointerId !== event.pointerId) return;
    releaseGesture(event);
    clearOperation();
  };

  const getContainerProps = (props: DOMProps<HTMLElement> = {}): MergeProps<DOMProps<HTMLElement>, {
    ref: (element: HTMLElement | null) => void;
    role: DOMProps<HTMLElement>["role"];
    tabIndex: number;
    style: MergeProps<CSSProperties, {
      position: "relative";
      display: string;
      gridTemplateColumns: string;
      gridTemplateRows: string;
    }>;
    onPointerDownCapture: (event: PointerEvent<HTMLElement>) => void;
    onPointerDown: (event: PointerEvent<HTMLElement>) => void;
    onPointerMove: (event: PointerEvent<HTMLElement>) => void;
    onPointerUp: (event: PointerEvent<HTMLElement>) => void;
    onPointerCancel: (event: PointerEvent<HTMLElement>) => void;
    onLostPointerCapture: (event: PointerEvent<HTMLElement>) => void;
    onKeyDown: (event: ReactKeyboardEvent<HTMLElement>) => void;
    onClickCapture: (event: ReactMouseEvent<HTMLElement>) => void;
    onBlur: (event: ReactFocusEvent<HTMLElement>) => void;
  }> => ({
    ...props,
    ref: props.ref ? mergeRefs<HTMLElement>(props.ref, attachContainer) : attachContainer,
    role: props.role ?? (enabled.drag || enabled.resize || enabled.connect ? "application" : undefined),
    tabIndex: props.tabIndex ?? -1,
    style: {
      ...props.style, position: "relative" as const, display: "grid",
      gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
      gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
    },
    onPointerDownCapture: composeHandlers(props.onPointerDownCapture, (event: PointerEvent<HTMLElement>) => {
      // 前の操作のclickが届かないまま終わっていても、次に押した時のclickは受け取る。
      gestureRef.current = null;
      pressRef.current = containerRef.current ? getCanvasPoint(event, containerRef.current) : null;
    }),
    onPointerDown: composeHandlers(props.onPointerDown, (event: PointerEvent<HTMLElement>) => {
      // つかんだハンドルからフォーカスを移さずに、行き先を押せるようにする。
      if (operationRef.current?.pointerId === null) event.preventDefault();
      else if (event.target === event.currentTarget) start(event, { type: "range" });
    }),
    onClickCapture: composeHandlers(props.onClickCapture, handleClickCapture),
    onBlur: composeHandlers(props.onBlur, handleBlur),
    onPointerMove: composeHandlers(props.onPointerMove, move),
    onPointerUp: composeHandlers(props.onPointerUp, finish),
    onPointerCancel: composeHandlers(props.onPointerCancel, cancel),
    onLostPointerCapture: composeHandlers(props.onLostPointerCapture, cancel),
    onKeyDown: composeHandlers(props.onKeyDown, (event) => {
      // 入力欄でのDeleteやBackspaceを接続削除として扱わない。
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || target.closest("input,textarea,select"))) return;
      if (event.key === "Delete" || event.key === "Backspace") {
        const current = latest.current.state;
        const keys = new Set(current.selectedConnections.map(getConnectionKey));
        if (keys.size) {
          emit({ connections: current.connections.filter((connection) => !keys.has(getConnectionKey(connection))),
            selectedConnections: [] });
          event.preventDefault();
        }
      }
    }),
  });
  // ハンドルの名前をノードの名前とつなぐためのid。描画ごとに作り直し、利用側が指定したidも反映する。
  const nodeElements = new Map<string, { id: string; disabled: boolean }>();
  const getElementId = (id: string, name: string) => `${owner}-${name}-${nodeIndexes.get(id) ?? ""}`;
  const getNodeProps = (id: string, props: NodeProps = {}): MergeProps<NodeProps, {
    id: string;
    type: "button" | "submit" | "reset";
    "data-gridra-node-id": string;
    "aria-pressed": boolean;
    style: CSSProperties;
    onClick: (event: ReactMouseEvent<HTMLButtonElement>) => void;
  }> => {
    const node = findNode(id);
    const elementId = props.id ?? getElementId(id, "node");
    nodeElements.set(id, { id: elementId, disabled: props.disabled === true ||
      props["aria-disabled"] === true || props["aria-disabled"] === "true" });
    return {
      ...props, id: elementId, type: props.type ?? "button" as const,
      "data-gridra-node-id": id,
      "aria-pressed": state.selectedIds.includes(id),
      style: { ...props.style, ...(node ? {
        gridColumn: `${node.cell.column} / span ${node.cell.columnSpan}`,
        gridRow: `${node.cell.row} / span ${node.cell.rowSpan}`,
      } : {}) },
      onClick: composeHandlers(props.onClick, () => {
        if (!node || props.disabled) return;
        emit({ selectedIds: state.selectedIds.includes(id) ? [] : [id], selectedConnections: [] });
      }),
    };
  };
  /** 名前・Tab・キー操作を、どの要素に渡してもbuttonとして使えるように付ける。 */
  const getHandleSemantics = (request: HandleRequest, props: DOMProps<HTMLElement>): DOMProps<HTMLElement> => {
    // 許可していない操作のハンドルは、飾りとして扱う。
    if (!enabled[request.type]) return {};
    const name = request.type === "connect" ? request.kind : request.type;
    const id = props.id ?? getElementId(request.id, name);
    const label = { drag: text.move, resize: text.resize, input: text.input, output: text.output }[name];
    const named = props["aria-label"] !== undefined || props["aria-labelledby"] !== undefined;
    // ノードの数だけTabで止まる場所が増えないよう、選んだノードのハンドルと、接続の終点だけに入れるようにする。
    const reachable = state.selectedIds.includes(request.id) || isEndPoint(operation, request) ||
      (operation?.type !== "range" && operation !== null && isSameHandle(operation, request));
    const nodeElement = nodeElements.get(request.id);
    return {
      id, role: props.role ?? "button",
      ...(nodeElement?.disabled ? { "aria-disabled": true, tabIndex: -1 }
        : { tabIndex: props.tabIndex ?? (reachable ? 0 : -1) }),
      ...(named ? {} : { "aria-label": label,
        "aria-labelledby": `${id} ${nodeElement?.id ?? getElementId(request.id, "node")}` }),
    };
  };
  const getHandleProps = (request: HandleRequest, props: DOMProps<HTMLElement>): HandleProps => ({
    ...props, ...getHandleSemantics(request, props), style: { ...props.style, touchAction: "none" as const },
    "data-gridra-canvas-owner": owner, "data-gridra-canvas-handle": request.type,
    "data-gridra-canvas-picked": operation?.pointerId === null && operation.type !== "range" &&
      isSameHandle(operation, request) ? "" : undefined,
    onPointerDown: composeHandlers(props.onPointerDown, (event: PointerEvent<HTMLElement>) => start(event, request)),
    onKeyDown: composeHandlers(props.onKeyDown, (event) => handleKeyDown(event, request)),
    onFocus: composeHandlers(props.onFocus, (event) => handleFocus(event, request)),
    onClick: composeHandlers(props.onClick, (event) => {
      event.stopPropagation();
      if (event.nativeEvent !== ignoredClickRef.current) activate(event.currentTarget, request);
    }),
  });
  const getDragHandleProps = (id: string, props: DOMProps<HTMLElement> = {}): HandleProps => getHandleProps({ type: "drag", id }, props);
  const getResizeHandleProps = (id: string, props: DOMProps<HTMLElement> = {}): HandleProps => getHandleProps({ type: "resize", id }, props);
  const getConnectionHandleProps = (id: string, kind: ConnectionHandleKind, props: DOMProps<HTMLElement> = {}): MergeProps<HandleProps, {
    "data-gridra-connection-node-id": string;
    "data-gridra-connection-kind": ConnectionHandleKind;
  }> => ({
    ...getHandleProps({ type: "connect", id, kind }, props),
    "data-gridra-connection-node-id": id, "data-gridra-connection-kind": kind,
  });

  const overlayData = useMemo(() => computeOverlay({ ...state, nodes }, operation, metrics), [state, nodes, operation, metrics]);
  const overlayProps: CanvasOverlayProps = {
    ...overlayData,
    onConnectionSelect: (connection) => {
      emit({ selectedConnections: [connection] });
      containerRef.current?.focus();
    },
  };
  return { nodes,
    getContainerProps, getNodeProps, getDragHandleProps, getResizeHandleProps,
    getConnectionHandleProps, overlayProps };
}

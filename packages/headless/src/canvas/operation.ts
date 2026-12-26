import type { Point } from "@gridra-ui/core";
import type { Cell } from "./types.js";
import type { ConnectionHandleKind } from "./types.js";

export type HandleRequest =
  | { type: "drag" | "resize"; id: string }
  | { type: "connect"; id: string; kind: ConnectionHandleKind };

export type OperationRequest = { type: "range" } | HandleRequest;

interface PointerState {
  /** 押し続けているポインター。nullなら、つかんだ後に離している（キーボードか、押して選ぶ操作）。 */
  pointerId: number | null;
  /** 操作を始めた要素。つかんでいる間は、ここにフォーカスを置く。 */
  element: HTMLElement;
  origin: Point;
  /** 接続の途中で、まだ終点の候補がなければnull。 */
  point: Point | null;
  moved: boolean;
  /** つかんだハンドルを、もう一度押し始めた操作。 */
  resumed: boolean;
}

export type Operation = PointerState & (
  | { type: "range" }
  | { type: "drag" | "resize"; id: string;
      /** ポインターの移動量を足す基準。 */
      cell: Cell;
      /** 取り消した時に戻す場所。 */
      initialCell: Cell;
      /** 最後に利用側へ頼んだ場所。まだ反映されていないか、断られていることもある。 */
      requested?: Cell }
  | { type: "connect"; id: string; kind: ConnectionHandleKind }
);

/** 頼んだ変更の結果。利用側が反映するか決めた後に読み上げる。 */
export type PendingResult = { noted: boolean } & (
  | { type: "drag" | "resize"; id: string; initialCell: Cell; requested: Cell }
  | { type: "connect" | "disconnect"; key: string }
);

export function isSameHandle(operation: Operation, request: HandleRequest): boolean {
  return operation.type === request.type && operation.id === request.id &&
    (operation.type !== "connect" || request.type !== "connect" || operation.kind === request.kind);
}

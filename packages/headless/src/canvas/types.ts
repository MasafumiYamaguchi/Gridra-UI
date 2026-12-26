import type { HTMLAttributes } from "react";
import type { Cell, Orientation, Rect } from "@gridra-ui/core";

export interface CanvasNodeData {
  id: string;
  cell: Cell;
}

export interface CanvasConnection {
  sourceId: string;
  targetId: string;
}

/** 保存する状態は利用側が管理し、ノード固有の追加フィールドも保持する。 */
export interface CanvasData<TNode extends CanvasNodeData = CanvasNodeData> {
  nodes: TNode[];
  connections: CanvasConnection[];
  selectedIds: string[];
  selectedConnections: CanvasConnection[];
}

export type CanvasSelectionMode = "replace" | "additive" | "toggle";
export interface CanvasSelectionModifierKeys {
  additive?: "Shift";
  toggle?: "Meta" | "Control";
}

export interface UseCanvasOptions<TNode extends CanvasNodeData = CanvasNodeData> {
  state: CanvasData<TNode>;
  onStateChange: (next: CanvasData<TNode>, previous: CanvasData<TNode>) => void;
  grid?: { columns?: number; rows?: number };
  interactions?: {
    dragging?: boolean;
    resizing?: boolean;
    connecting?: boolean;
    rangeSelection?: boolean;
    selectionMode?: CanvasSelectionMode;
    selectionModifierKeys?: CanvasSelectionModifierKeys;
  };
  /** ハンドルの名前と、読み上げる文。省略したものは英語になる。 */
  labels?: Partial<CanvasLabels>;
}

/** Canvasの文言。Cellを受け取る関数には、columnSpanとrowSpanを補った値が渡る。 */
export interface CanvasLabels {
  /** ハンドルの名前。読み上げでは、後ろにノードの名前が付く。 */
  move: string;
  resize: string;
  input: string;
  output: string;
  /** 操作を始めた時の、今の状態と操作方法。 */
  moving: (cell: Cell) => string;
  resizing: (cell: Cell) => string;
  connecting: string;
  /** 矢印キーで変えている途中の場所と大きさ。 */
  position: (cell: Cell) => string;
  size: (cell: Cell) => string;
  /** 結果。 */
  moved: (cell: Cell) => string;
  resized: (cell: Cell) => string;
  connected: string;
  disconnected: string;
  alreadyConnected: string;
  cannotConnect: string;
  canceled: string;
}

export interface CanvasConnectionSegment {
  connection: CanvasConnection;
  path: string;
  selected?: boolean;
}
export interface CanvasSnapGuide {
  end?: number;
  orientation: Orientation;
  position: number;
  start?: number;
}

/** paddingとgapを含むコンテナ内のピクセル座標で描画する。 */
export interface CanvasOverlayProps extends HTMLAttributes<HTMLDivElement> {
  width: number;
  height: number;
  segments: CanvasConnectionSegment[];
  previewPath?: string;
  selectionRect?: Rect;
  snapGuides: CanvasSnapGuide[];
  gridLines?: CanvasSnapGuide[];
  onConnectionSelect?: (connection: CanvasConnection) => void;
}

/** 空間操作で共有する型。描画コンポーネントへの依存を持たせない。 */
export type { Cell, Orientation };
export type ConnectionHandleKind = "input" | "output";

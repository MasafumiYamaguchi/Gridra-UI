import type { HTMLAttributes } from "react";
import type { MinimapPlacement, Orientation, Rect } from "@gridra-ui/core";

export interface CanvasNodeData {
  id: string;
  placement: NodePlacement;
}

export interface CanvasConnection {
  sourceId: string;
  targetId: string;
}

/** 保存する状態は利用側が管理し、ノード固有の追加フィールドも保持する。 */
export interface CanvasState<TNode extends CanvasNodeData = CanvasNodeData> {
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
  state: CanvasState<TNode>;
  onStateChange: (next: CanvasState<TNode>, previous: CanvasState<TNode>) => void;
  grid?: { columns?: number; rows?: number };
  interactions?: {
    dragging?: boolean;
    resizing?: boolean;
    connecting?: boolean;
    rangeSelection?: boolean;
    selectionMode?: CanvasSelectionMode;
    selectionModifierKeys?: CanvasSelectionModifierKeys;
  };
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
export type NodePlacement = MinimapPlacement;
export type { Orientation };
export type ConnectionHandleKind = "input" | "output";

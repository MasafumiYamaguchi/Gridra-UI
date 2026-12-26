import { createRect, getConnectionPath, getConnectionPoint, getNodeRect, type GridMetrics } from "./geometry.js";
import { getConnectionKey } from "./connectionUtils.js";
import { createGridLines, createNodeSnapGuides } from "./snapGuideUtils.js";
import type { CanvasNodeData, CanvasOverlayProps, CanvasData } from "./types.js";
import type { Operation } from "./operation.js";

type OverlayData = Pick<CanvasOverlayProps, "width" | "height" | "segments" | "previewPath" | "selectionRect" | "snapGuides" | "gridLines">;

/** DOMを読まず、同じ寸法データから接続線と操作中の描画情報を作る。 */
export function computeOverlay<TNode extends CanvasNodeData>(state: CanvasData<TNode>, operation: Operation | null, metrics: GridMetrics | null): OverlayData {
  if (!metrics) return { width: 0, height: 0, segments: [], snapGuides: [], gridLines: [] };
  const rects = new Map(state.nodes.map((node) => [node.id, getNodeRect(node.cell, metrics)]));
  const selected = new Set(state.selectedConnections.map(getConnectionKey));
  const segments = state.connections.flatMap((connection) => {
    const source = rects.get(connection.sourceId);
    const target = rects.get(connection.targetId);
    return source && target ? [{ connection, selected: selected.has(getConnectionKey(connection)),
      path: getConnectionPath(getConnectionPoint(source, "output"), getConnectionPoint(target, "input")) }] : [];
  });
  let previewPath: string | undefined;
  if (operation?.type === "connect" && operation.point) {
    const rect = rects.get(operation.id);
    if (rect) {
      const origin = getConnectionPoint(rect, operation.kind);
      previewPath = operation.kind === "output" ? getConnectionPath(origin, operation.point) : getConnectionPath(operation.point, origin);
    }
  }
  const moving = operation?.type === "drag" || operation?.type === "resize" ? rects.get(operation.id) : undefined;
  return {
    width: metrics.width, height: metrics.height, segments, previewPath,
    selectionRect: operation?.type === "range" && operation.point ? createRect(operation.origin, operation.point) : undefined,
    snapGuides: moving && operation ? createNodeSnapGuides(moving, metrics, operation.type === "drag" ? "start" : "end") : [],
    gridLines: moving ? createGridLines(metrics) : [],
  };
}

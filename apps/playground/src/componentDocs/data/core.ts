import type { ComponentDoc } from "../types";
import { canvasOverlayDoc } from "./components/canvas-overlay";
import { canvasHookDoc } from "./components/use-canvas";
import { connectionHandleDoc } from "./components/connection-handle";
import { dragHandleDoc } from "./components/drag-handle";
import { inspectorPanelDoc } from "./components/inspector-panel";
import { minimapDoc } from "./components/minimap";
import { nodeDoc } from "./components/canvas-node";
import { panelDoc } from "./components/panel";
import { propertiesPanelDoc } from "./components/properties-panel";
import { resizeHandleDoc } from "./components/resize-handle";
import { selectableGridDoc } from "./components/selectable-grid";
import { selectionBoxDoc } from "./components/selection-box";
import { snapGuideDoc } from "./components/snap-guide";

export const coreDocs: ComponentDoc[] = [
  canvasHookDoc,
  canvasOverlayDoc,
  minimapDoc,
  selectableGridDoc,
  panelDoc,
  inspectorPanelDoc,
  propertiesPanelDoc,
  nodeDoc,
  selectionBoxDoc,
  dragHandleDoc,
  resizeHandleDoc,
  connectionHandleDoc,
  snapGuideDoc,
];

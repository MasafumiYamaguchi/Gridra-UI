import type { ComponentDoc } from "../../types";
import { CanvasPreview } from "./use-canvas";

export const canvasOverlayDoc: ComponentDoc = {
  category: "Core", name: "CanvasOverlay",
  summary: "Visual connection, selection and snap overlays from plain pixel geometry.",
  description: "Render inside your own grid container with the hook's overlayProps. This component owns no state or pointer operation; you can also build a custom renderer from the same data.",
  importExample: 'import { CanvasOverlay } from "@gridra-ui/react";',
  props: [
    { name: "width / height", type: "number", required: true, description: "Container-content pixel dimensions." },
    { name: "segments", type: "CanvasConnectionSegment[]", required: true, description: "Connection paths with selection state." },
    { name: "previewPath", type: "string", description: "Transient connection path." },
    { name: "selectionRect", type: "Rect", description: "Transient range-selection rectangle." },
    { name: "snapGuides", type: "CanvasSnapGuide[]", required: true, description: "Transient alignment guide geometry." },
    { name: "gridLines", type: "CanvasSnapGuide[]", description: "Dashed cell boundaries shown during dragging and resizing, including padding and gaps." },
    { name: "onConnectionSelect", type: "(connection) => void", description: "Provided by the hook for controlled connection selection." },
  ],
  options: ["overlayProps", "className", "style"],
  features: ["Rendering only.", "Draws the preview line while a connection is dragged or picked with a handle.", "Padding and gap aware pixel paths.", "Custom CSS stroke width."],
  examples: [{ title: "Explicit overlay placement", code: '<CanvasOverlay {...canvas.overlayProps} />' }],
  usage: "Place directly inside the same relative container as the nodes. Most overlay pixels ignore pointer input; connection strokes can be selected. Set --gridra-connection-line-width on the container to style stroke width.",
  preview: <CanvasPreview />,
};

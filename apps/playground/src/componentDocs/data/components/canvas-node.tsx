import { DragHandle, CanvasNode, ResizeHandle } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const nodeDoc: ComponentDoc = {
  category: "Core", name: "CanvasNode",
  summary: "Standalone visual button surface with optional handle slots.",
  description: "CanvasNode needs no parent component or positioning props. It accepts ordinary button attributes, including style, onClick, ref and aria-pressed. Attach useCanvas getters when grid interactions are needed.",
  importExample: 'import { CanvasNode } from "@gridra-ui/react";',
  props: [
    { name: "aria-pressed", type: "boolean", description: "Visual selection state." },
    { name: "dragHandle", type: "ReactNode", description: "Drag handle slot." },
    { name: "resizeHandle", type: "ReactNode", description: "Resize handle slot." },
    { name: "connectionHandles", type: "ReactNode", description: "Connection handle slots." },
    { name: "children", type: "ReactNode", description: "Node content." },
  ],
  options: ["HTML button attributes", "ref", "dragHandle", "resizeHandle", "connectionHandles"],
  features: ["Works outside a canvas.", "Separates visuals from grid interactions."],
  examples: [
    { title: "Standalone", code: '<CanvasNode aria-pressed={selected} onClick={toggle}>Input</CanvasNode>' },
    { title: "Hook bindings", code: `<CanvasNode {...canvas.getNodeProps(node.id)}
  dragHandle={<DragHandle {...canvas.getDragHandleProps(node.id)} />}
  resizeHandle={<ResizeHandle {...canvas.getResizeHandleProps(node.id)} />}>
  {node.label}
</CanvasNode>` },
  ],
  preview: <CanvasNode aria-pressed style={{ minHeight: 80, minWidth: 180 }}
    dragHandle={<DragHandle position="inline" />}
    resizeHandle={<ResizeHandle position="inline" />}>Input</CanvasNode>,
};

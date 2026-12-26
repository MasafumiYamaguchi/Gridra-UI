import { DragHandle, CanvasNode, ResizeHandle } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const nodeDoc: ComponentDoc = {
  category: "Core", name: "CanvasNode",
  summary: "Standalone node surface: a select button with optional handle slots.",
  description: "CanvasNode needs no parent component or positioning props. It renders a div.gridra-node containing a button and, next to it, the handle slots. className and style go to the div; ref and every other button attribute, such as onClick and aria-pressed, go to the button. Attach useCanvas getters when grid interactions are needed.",
  importExample: 'import { CanvasNode } from "@gridra-ui/react";',
  props: [
    { name: "aria-pressed", type: "boolean", description: "Selection state. Also adds gridra-node--selected to the wrapper." },
    { name: "disabled", type: "boolean", description: "Disables the button and marks operable handles aria-disabled." },
    { name: "className / style", type: "string / CSSProperties", description: "Applied to the outer div." },
    { name: "dragHandle", type: "ReactNode", description: "Drag handle slot." },
    { name: "resizeHandle", type: "ReactNode", description: "Resize handle slot." },
    { name: "connectionHandles", type: "ReactNode", description: "Connection handle slots." },
    { name: "children", type: "ReactNode", description: "Node content." },
  ],
  options: ["HTML button attributes", "className", "style", "ref", "dragHandle", "resizeHandle", "connectionHandles"],
  features: ["Works outside a canvas.", "Separates visuals from grid interactions.", "The whole node can be pressed to select it, and handles sit on top."],
  accessibility: "The select button is named by the node content. Handles are siblings of the button, so they can be focused and operated with the keyboard when they receive useCanvas getters; without getters they are decorative. See useCanvas for the keys.",
  usage: "Style the node surface through className. Selected styles belong on .gridra-node--selected. onContextMenu, onMouseEnter, onMouseLeave, onPointerEnter and onPointerLeave are attached to the wrapper, so they also cover the handles; every other handler and the ref belong to the button. Pass id and disabled to canvas.getNodeProps so that the handles use them too.",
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

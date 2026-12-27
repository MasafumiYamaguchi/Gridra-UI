import { DragHandle } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const dragHandleDoc: ComponentDoc = {
    category: "Core",
    name: "DragHandle",
    summary: "Decorative and interactive grip for node movement.",
    description:
      "DragHandle is a small grip icon used to indicate draggable areas. It forwards pointer events and HTML span attributes so consumers can attach custom drag behavior. It can be rendered absolutely positioned inside a node or inline.",
    importExample: 'import { DragHandle } from "@gridra-ui/react";',
    props: [
      { name: "position", type: "\"top-left\" | \"top-right\" | \"bottom-left\" | \"bottom-right\" | \"inline\"", default: "\"top-left\"", description: "Position modifier class." },
      { name: "children", type: "ReactNode", description: "Custom handle content. Defaults to a grip dot pattern." },
      { name: "className", type: "string", description: "Additional CSS classes." }
    ],
    options: ["position: top-left | top-right | bottom-left | bottom-right | inline", "HTML span attributes"],
    features: ["Forwards pointer handlers.", "Can be used inline or absolutely positioned inside a node.", "24px hit area around the smaller visual."],
    accessibility: "Without useCanvas getters the handle is decorative (aria-hidden unless it has children). With canvas.getDragHandleProps and dragging enabled it is a button named 'Move' followed by the node name. Enter, Space, or a click without dragging picks it up, arrows move by one Cell, Enter confirms and Escape restores.",
    usage: "Pass it to the dragHandle slot of CanvasNode: <DragHandle {...canvas.getDragHandleProps(node.id)} />.",
    examples: [
      {
        title: "Default grip",
        code: `<DragHandle position="inline" />`
      }
    ],
    preview: <DragHandle position="inline" />
  };

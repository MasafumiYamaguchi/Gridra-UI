import { ConnectionHandle } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const connectionHandleDoc: ComponentDoc = {
    category: "Core",
    name: "ConnectionHandle",
    summary: "Input or output connection point for node graphs.",
    description:
      "ConnectionHandle marks input/output ports on nodes for graph connections. Input handles render as circles, output handles as squares. The active state highlights the handle.",
    importExample: 'import { ConnectionHandle } from "@gridra-ui/react";',
    props: [
      { name: "kind", type: "\"input\" | \"output\"", default: "\"output\"", description: "Visual shape variant. input is circular, output is square." },
      { name: "position", type: "\"top\" | \"right\" | \"bottom\" | \"left\" | \"inline\"", default: "\"right\"", description: "Position modifier class." },
      { name: "active", type: "boolean", default: "false", description: "Highlight state." },
      { name: "children", type: "ReactNode", description: "Custom handle content. Defaults to a small dot." },
      { name: "className", type: "string", description: "Additional CSS classes." }
    ],
    options: ["type: input | output", "position: top | right | bottom | left | inline", "active", "HTML span attributes"],
    features: ["Differentiates input and output shape.", "Supports active visual state.", "24px hit area around the smaller visual."],
    accessibility: "Without useCanvas getters the handle is decorative (aria-hidden unless it has children). With canvas.getConnectionHandleProps and connecting enabled it is a button named 'Input' or 'Output' followed by the node name. Enter, Space, or a click without dragging picks it up, arrows cycle through the possible end points, Enter or a click connects, Delete removes an existing connection and Escape cancels.",
    usage: "Pass handles to the connectionHandles slot of CanvasNode with canvas.getConnectionHandleProps(node.id, kind).",
    examples: [
      {
        title: "Input and output",
        code: `<div className="docs-inline-preview">
  <ConnectionHandle kind="input" position="inline" />
  <ConnectionHandle kind="output" position="inline" active />
</div>`
      }
    ],
    preview: (
      <div className="docs-inline-preview">
        <ConnectionHandle kind="input" position="inline" />
        <ConnectionHandle active kind="output" position="inline" />
      </div>
    )
  };

import { useState } from "react";
import {
  CanvasNode,
  DragHandle,
  ResizeHandle,
  ConnectionHandle,
  CanvasOverlay,
} from "@gridra-ui/react";
import {
  useCanvas,
  type CanvasNodeData,
  type CanvasData,
} from "@gridra-ui/headless";
import type { ComponentDoc } from "../../types";

export function CanvasPreview() {
  const [state, setState] = useState<
    CanvasData<CanvasNodeData & { label: string }>
  >({
    nodes: [
      {
        id: "source",
        label: "Source",
        cell: { column: 1, row: 1, columnSpan: 2 },
      },
      {
        id: "target",
        label: "Target",
        cell: { column: 4, row: 2, columnSpan: 2 },
      },
    ],
    connections: [],
    selectedIds: ["source"],
    selectedConnections: [],
  });
  const canvas = useCanvas({
    state,
    onStateChange: setState,
    grid: { columns: 6, rows: 3 },
    interactions: { dragging: true, resizing: true, connecting: true },
  });

  return (
    <section
      {...canvas.getContainerProps({
        "aria-label": "Node editor",
        style: { height: 240, width: "100%", padding: 10, gap: 10 },
      })}
    >
      {canvas.nodes.map((node) => (
        <CanvasNode
          key={node.id}
          {...canvas.getNodeProps(node.id)}
          dragHandle={
            <DragHandle
              {...canvas.getDragHandleProps(node.id)}
              position="top-right"
            />
          }
          resizeHandle={
            <ResizeHandle {...canvas.getResizeHandleProps(node.id)} />
          }
          connectionHandles={
            <>
              <ConnectionHandle
                position="left"
                kind="input"
                {...canvas.getConnectionHandleProps(node.id, "input")}
              />
              <ConnectionHandle
                kind="output"
                {...canvas.getConnectionHandleProps(node.id, "output")}
              />
            </>
          }
        >
          {node.label}
        </CanvasNode>
      ))}
      <CanvasOverlay {...canvas.overlayProps} />
    </section>
  );
}

export const canvasHookDoc: ComponentDoc = {
  category: "Core",
  name: "useCanvas",
  summary: "Controlled grid interactions attached to your own DOM.",
  description:
    "Own the container, node rendering, and persistent state. The hook supplies DOM props for selection, dragging, resizing and connecting, plus pixel geometry for an optional visual overlay. Moving, resizing and connecting also work with the keyboard and without dragging. No Root or canvas component is required.",
  importExample:
    'import { useCanvas } from "@gridra-ui/headless";\nimport { CanvasOverlay } from "@gridra-ui/react";',
  notes:
    "The hook and its interaction types live in @gridra-ui/headless. It works without Gridra components or theme CSS; only structural grid geometry is supplied. CanvasOverlay remains an optional styled renderer. useCanvas from @gridra-ui/react is the same hook that also reads labels.canvas from LabelsProvider; the headless one takes labels only from its option.",
  props: [
    {
      name: "state",
      type: "CanvasData<TNode>",
      required: true,
      description:
        "Nodes with cell, connections, selectedIds, selectedConnections.",
    },
    {
      name: "onStateChange",
      type: "(next, previous) => void",
      required: true,
      description:
        "Accept changes in your own state store; input state is never mutated.",
    },
    {
      name: "grid",
      type: "{ columns?: number; rows?: number }",
      default: "12 × 6",
      description: "Equal-width columns and equal-height rows.",
    },
    {
      name: "interactions",
      type: "{ dragging?, resizing?, connecting?, rangeSelection?, selectionMode?, selectionModifierKeys? }",
      description:
        "Range selection defaults to true; other operations must be enabled.",
    },
    {
      name: "labels",
      type: "Partial<CanvasLabels>",
      default: "English",
      description:
        "Handle names and announced messages. Keys: move, resize, input, output, moving, resizing, connecting, position, size, moved, resized, connected, disconnected, alreadyConnected, cannotConnect, canceled.",
    },
  ],
  options: [
    "getContainerProps",
    "getNodeProps",
    "getDragHandleProps",
    "getResizeHandleProps",
    "getConnectionHandleProps",
    "overlayProps",
  ],
  features: [
    "Application-owned state and DOM.",
    "Keyboard and click-to-move alternatives for moving, resizing and connecting.",
    "Custom nodes keep their additional data.",
    "Shared pixel geometry accounts for padding, gaps and scrolling.",
  ],
  examples: [
    {
      title: "Your own container and buttons",
      code: `import { useState } from "react";
import { useCanvas, type CanvasNodeData, type CanvasData } from "@gridra-ui/headless";
import { CanvasOverlay } from "@gridra-ui/react";

export default function Example() {
  const [state, setState] = useState<CanvasData<CanvasNodeData & { label: string }>>({
    nodes: [
      { id: "source", label: "Source", cell: { column: 1, row: 1, columnSpan: 2 } },
      { id: "target", label: "Target", cell: { column: 4, row: 2, columnSpan: 2 } },
    ], connections: [], selectedIds: ["source"], selectedConnections: [],
  });
  const canvas = useCanvas({ state, onStateChange: setState });
  return <section {...canvas.getContainerProps({ style: { height: 300, gap: 10 } })}>
    {canvas.nodes.map(node => (
      <button key={node.id} {...canvas.getNodeProps(node.id)}>{node.label}</button>
    ))}
    <CanvasOverlay {...canvas.overlayProps} />
  </section>;
}`,
    },
    {
      title: "Keyboard and click-to-move",
      description:
        "Select a node, Tab to a handle and press Enter (or click the handle without dragging). Then use the arrow keys or press a destination.",
      code: `import { useState } from "react";
import { useCanvas, type CanvasNodeData, type CanvasData } from "@gridra-ui/headless";
import { CanvasNode, CanvasOverlay, ConnectionHandle, DragHandle, ResizeHandle } from "@gridra-ui/react";

export default function Example() {
  const [state, setState] = useState<CanvasData<CanvasNodeData & { label: string }>>({
    nodes: [
      { id: "source", label: "Source", cell: { column: 1, row: 1, columnSpan: 2 } },
      { id: "target", label: "Target", cell: { column: 4, row: 2, columnSpan: 2 } },
    ], connections: [], selectedIds: ["source"], selectedConnections: [],
  });
  const canvas = useCanvas({
    state,
    onStateChange: setState,
    grid: { columns: 6, rows: 3 },
    interactions: { dragging: true, resizing: true, connecting: true },
  });
  return <section {...canvas.getContainerProps({ "aria-label": "Node editor", style: { height: 240, gap: 10, padding: 10 } })}>
    {canvas.nodes.map(node => (
      <CanvasNode
        key={node.id}
        {...canvas.getNodeProps(node.id)}
        dragHandle={<DragHandle {...canvas.getDragHandleProps(node.id)} position="top-right" />}
        resizeHandle={<ResizeHandle {...canvas.getResizeHandleProps(node.id)} />}
        connectionHandles={<>
          <ConnectionHandle position="left" kind="input" {...canvas.getConnectionHandleProps(node.id, "input")} />
          <ConnectionHandle kind="output" {...canvas.getConnectionHandleProps(node.id, "output")} />
        </>}
      >
        {node.label}
      </CanvasNode>
    ))}
    <CanvasOverlay {...canvas.overlayProps} />
  </section>;
}`,
    },
    {
      title: "Custom markup with headless hook",
      description:
        "A handle cannot be used with the keyboard inside a button. Put style on a wrapper, the other node props on a button, and the handles next to it.",
      code: `import { useState } from "react";
import { useCanvas, type CanvasNodeData, type CanvasData } from "@gridra-ui/headless";

export default function Example() {
  const [state, setState] = useState<CanvasData<CanvasNodeData & { label: string }>>({
    nodes: [
      { id: "source", label: "Source", cell: { column: 1, row: 1, columnSpan: 2 } },
      { id: "target", label: "Target", cell: { column: 4, row: 2, columnSpan: 2 } },
    ], connections: [], selectedIds: ["source"], selectedConnections: [],
  });
  const canvas = useCanvas({
    state,
    onStateChange: setState,
    grid: { columns: 6, rows: 3 },
    interactions: { dragging: true },
  });
  return <section {...canvas.getContainerProps({ "aria-label": "Node editor", style: { height: 200, gap: 10 } })}>
    {canvas.nodes.map(node => {
      // The wrapper is placed on the grid. The button and the handle are siblings.
      const { style, ...buttonProps } = canvas.getNodeProps(node.id);
      return (
        <div key={node.id} style={{ ...style, display: "flex", gap: 4 }}>
          <button {...buttonProps} style={{ flex: 1 }}>{node.label}</button>
          <span {...canvas.getDragHandleProps(node.id, { style: { alignSelf: "start", cursor: "grab" } })}>
            Move
          </span>
        </div>
      );
    })}
  </section>;
}`,
    },
  ],
  accessibility:
    'Handles that receive a getter get role="button", a name made of the handle label and the node name (such as "Move Source"), and are in the Tab order only while their node is selected or they are a possible end point of the current connection. Enter, Space, or a click without dragging picks a handle up. Arrow keys then move or resize by one Cell. Enter or a second click confirms, Escape restores the original Cell, and Tab or moving focus out of the canvas confirms. Pressing elsewhere in the canvas puts the top-left corner (move) or the bottom-right corner (resize) in that Cell. While connecting, arrow keys cycle through the possible end points, Enter or a click connects, pressing a node body connects to its opposite handle, Delete or Backspace on a connected end point removes that connection, and Escape, empty space, or leaving the canvas cancels. Results are announced through a hidden role="status" element that the hook adds inside the container. When moving, resizing or connecting is enabled, the container has role="application" so that screen readers pass the arrow keys to it; name it with aria-label. Checked with NVDA and Chrome on Windows; other screen readers are not yet verified.',
  usage:
    "Give the container a definite size. Nodes, or their wrappers, must be direct grid children. A plain <button {...canvas.getNodeProps(id)}> is enough without handles; with handles, use a wrapper so that they are siblings of the button. Pass your handlers, refs, styles, id, disabled and aria-label into the getters so they are composed and the handle names stay correct. A prevented event skips the hook handler. A picked handle has data-gridra-canvas-picked. Connection stroke width is styled with --gridra-connection-line-width.",
  preview: <CanvasPreview />,
};

import { InspectorPanel, Stack } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const inspectorPanelDoc: ComponentDoc = {
  notes:
    "Behavior is provided by useInspectorPanel from @gridra-ui/headless. Use the same state and semantic bindings with your own DOM and CSS. Gridra visual variants and theme integration remain in @gridra-ui/react.",
  category: "Core",
  name: "InspectorPanel",
  summary:
    "Controlled inspector for editing selected node label and grid cell.",
  description:
    "InspectorPanel is a generic, canvas-agnostic side panel for editing a selected node's basic properties. In v1 it supports label and grid cell (column, row, columnSpan, rowSpan). It is fully controlled: the consumer provides the node value and receives partial patches via onPatch. Empty state is built in when nothing is selected.",
  importExample: 'import { InspectorPanel } from "@gridra-ui/react";',
  props: [
    {
      name: "node",
      type: "InspectorNode | null",
      default: "null",
      description: "The currently selected node value to inspect and edit.",
    },
    {
      name: "onPatch",
      type: "(patch: InspectorPatch) => void",
      description: "Called with a partial update when any field changes.",
    },
    {
      name: "onCommit",
      type: "() => void",
      description:
        "Optional callback fired when the user presses Enter in the label field.",
    },
    {
      name: "disabled",
      type: "boolean",
      default: "false",
      description: "Disables all inputs and suppresses onPatch.",
    },
    {
      name: "labels",
      type: "Partial<Labels[\"inspectorPanel\"]>",
      description:
        "Localize title, label, column, row, columnSpan, rowSpan, and empty.",
    },
    {
      name: "className",
      type: "string",
      description: "Additional CSS classes.",
    },
  ],
  options: [
    "node",
    "onPatch",
    "onCommit",
    "disabled",
    "labels",
    "HTML aside attributes",
  ],
  features: [
    "Fully controlled and canvas-agnostic.",
    "Emits partial patches so the parent normalizes and persists.",
    "Shows a built-in empty state when node is null.",
  ],
  examples: [
    {
      title: "Custom markup with headless hook",
      code: 'import { useInspectorPanel } from "@gridra-ui/headless";\nimport { useState } from "react";\n\nexport default function Example() {\n  const [node,setNode]=useState({id:"one",label:"Node",cell:{column:1,row:1,columnSpan:2,rowSpan:2}});\n  const inspector=useInspectorPanel({node,onPatch:patch=>setNode(previous=>({...previous,...patch,label:String(patch.label??previous.label),cell:{...previous.cell,...patch.cell}}))});\n  return <label>Custom node label<input value={node.label} onChange={event=>inspector.changeLabel(event.target.value)}/></label>;\n}',
    },
    ...([
      {
        title: "Empty state",
        code: `<InspectorPanel />`,
      },
      {
        title: "Editing a selected node",
        code: `<InspectorPanel
  node={{
    id: "a",
    label: "Node A",
    cell: { column: 1, row: 2, columnSpan: 3, rowSpan: 4 }
  }}
  onPatch={(patch) =>
    setNode((prev) => ({ ...prev, ...patch, cell: { ...prev.cell, ...patch.cell } }))
  }
/>`,
      },
    ] satisfies ComponentDoc["examples"]),
  ],
  preview: (
    <Stack gap="sm">
      <InspectorPanel />
      <InspectorPanel
        node={{
          id: "preview-node",
          label: "Preview Node",
          cell: { column: 2, row: 3, columnSpan: 4, rowSpan: 5 },
        }}
      />
    </Stack>
  ),
};

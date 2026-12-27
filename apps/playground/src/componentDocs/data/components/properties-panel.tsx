import { PropertiesPanel, Stack } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const propertiesPanelDoc: ComponentDoc = {
  notes:
    "Behavior is provided by usePropertiesPanel from @gridra-ui/headless. Use the same state and semantic bindings with your own DOM and CSS. Gridra visual variants and theme integration remain in @gridra-ui/react.",
  category: "Core",
  name: "PropertiesPanel",
  summary:
    "Schema-driven properties panel for node-type-specific custom attributes.",
  description:
    "PropertiesPanel is a controlled, canvas-agnostic panel for editing node-type-specific custom properties. The consumer provides a schema that declares fields per node type, the selected node with its id, type and properties, and receives partial patches via onPatch. In v1 it supports text, number, select, and toggle fields. Unknown field kinds are skipped for forward compatibility.",
  importExample: 'import { PropertiesPanel } from "@gridra-ui/react";',
  props: [
    {
      name: "node",
      type: "PropertiesNode | null",
      default: "null",
      description:
        "Selected node { id, type, properties }. type is the schema key. Without type or properties, the empty state is shown.",
    },
    {
      name: "schema",
      type: "PropertiesSchema",
      description: "Schema map of node type -> field definitions.",
    },
    {
      name: "onPatch",
      type: "(patch: PropertiesPatch) => void",
      description: "Called with a partial update when any property changes.",
    },
    {
      name: "disabled",
      type: "boolean",
      default: "false",
      description: "Disables all controls and suppresses onPatch.",
    },
    {
      name: "labels",
      type: "Partial<Labels[\"propertiesPanel\"]>",
      description:
        "Localize title and empty.",
    },
    {
      name: "className",
      type: "string",
      description: "Additional CSS classes.",
    },
  ],
  options: [
    "node",
    "schema",
    "onPatch",
    "disabled",
    "labels",
    "HTML aside attributes",
  ],
  features: [
    "Schema-driven field rendering per node type.",
    "Emits partial patches so the parent normalizes and persists.",
    "Shows a built-in empty state when selection or schema is missing.",
  ],
  examples: [
    {
      title: "Custom markup with headless hook",
      code: 'import { usePropertiesPanel } from "@gridra-ui/headless";\nimport { useState } from "react";\n\nexport default function Example() {\n  const [node,setNode]=useState({id:"one",type:"custom",properties:{count:1}});\n  const properties=usePropertiesPanel({node,schema:{custom:[{id:"count",label:"Count",kind:"number"}]},onPatch:patch=>setNode(previous=>({...previous,properties:{count:typeof patch.properties.count==="number"?patch.properties.count:previous.properties.count}}))});\n  return <label>Custom count<input type="number" value={node.properties.count} onChange={event=>properties.changeNumber("count",event.target.value)}/></label>;\n}',
    },
    ...([
      {
        title: "Empty state",
        code: `<PropertiesPanel />`,
      },
      {
        title: "Editing properties for a transform node",
        code: `const schema = {
  transform: [
    { id: "mode", label: "Mode", kind: "select", options: [
      { value: "merge", label: "Merge" },
      { value: "replace", label: "Replace" }
    ]},
    { id: "intensity", label: "Intensity", kind: "number", min: 0, max: 100 }
  ]
};

<PropertiesPanel
  node={{ id: "node-1", type: "transform", properties: { mode: "merge", intensity: 50 } }}
  schema={schema}
  onPatch={(patch) =>
    setNode((prev) => ({ ...prev, properties: { ...prev.properties, ...patch.properties } }))
  }
/>`,
      },
    ] satisfies ComponentDoc["examples"]),
  ],
  preview: (
    <Stack gap="sm">
      <PropertiesPanel />
      <PropertiesPanel
        schema={{
          transform: [
            {
              id: "mode",
              label: "Mode",
              kind: "select",
              options: [
                { value: "merge", label: "Merge" },
                { value: "replace", label: "Replace" },
              ],
            },
            {
              id: "intensity",
              label: "Intensity",
              kind: "number",
              min: 0,
              max: 100,
              step: 1,
            },
          ],
        }}
        node={{
          id: "preview-node",
          type: "transform",
          properties: { mode: "merge", intensity: 50 },
        }}
      />
    </Stack>
  ),
};

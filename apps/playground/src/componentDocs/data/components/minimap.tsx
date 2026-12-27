import { Minimap } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const minimapDoc: ComponentDoc = {
  notes:
    "Behavior is provided by getMinimap from @gridra-ui/core. Use the same state and semantic bindings with your own DOM and CSS. Gridra visual variants and theme integration remain in @gridra-ui/react.",
  category: "Core",
  name: "Minimap",
  summary:
    "Compact minimap overlay for node layout overview and selection context.",
  description:
    "Minimap renders a scaled overview of grid-based node cells. It highlights selected nodes and can display an optional viewport rectangle. In v1 it is visual-only and does not control canvas pan or zoom.",
  importExample: 'import { Minimap } from "@gridra-ui/react";',
  props: [
    {
      name: "columns",
      type: "number",
      default: "12",
      description: "Grid column count used to normalize node cells.",
    },
    {
      name: "rows",
      type: "number",
      default: "6",
      description: "Grid row count used to normalize node cells.",
    },
    {
      name: "nodes",
      type: "MinimapNode[]",
      default: "[]",
      description: "Node cell data for minimap rectangles.",
    },
    {
      name: "selectedIds",
      type: "string[]",
      default: "[]",
      description: "Selected node ids for highlight styling.",
    },
    {
      name: "viewport",
      type: "MinimapViewport",
      description: "Viewport rectangle in grid coordinates. Drawn only when given.",
    },
    {
      name: "className",
      type: "string",
      description: "Additional CSS classes.",
    },
  ],
  options: [
    "columns / rows",
    "nodes",
    "selectedIds",
    "viewport",
    "HTML div attributes",
  ],
  features: [
    "Renders node cells as scaled percentage rectangles.",
    "Highlights selected nodes.",
    "Supports optional viewport overlay.",
  ],
  examples: [
    {
      title: "Custom markup with headless hook",
      code: 'import { getMinimap } from "@gridra-ui/core";\n\nexport default function Example() {\n  const map=getMinimap({columns:4,rows:4,nodes:[{id:"one",cell:{column:2,row:2,columnSpan:2}}],selectedIds:["one"]});\n  return <svg aria-label="Custom minimap" role="img" viewBox="0 0 100 100">{map.nodes.map(node=><rect key={node.id} x={node.rect.left} y={node.rect.top} width={node.rect.width} height={node.rect.height} fill={node.selected?"currentColor":"none"}/>)}</svg>;\n}',
    },
    ...([
      {
        title: "Minimap overview",
        code: `<Minimap
  columns={12}
  rows={6}
  nodes={[
    { id: "a", cell: { column: 2, row: 2, columnSpan: 4, rowSpan: 2 } },
    { id: "b", cell: { column: 8, row: 1, columnSpan: 3, rowSpan: 2 } }
  ]}
  selectedIds={["a"]}
  viewport={{ x: 1, y: 1, width: 6, height: 3 }}
/>`,
      },
    ] satisfies ComponentDoc["examples"]),
  ],
  preview: (
    <Minimap
      columns={12}
      rows={6}
      nodes={[
        {
          id: "a",
          cell: { column: 2, row: 2, columnSpan: 4, rowSpan: 2 },
        },
        {
          id: "b",
          cell: { column: 8, row: 1, columnSpan: 3, rowSpan: 2 },
        },
      ]}
      selectedIds={["a"]}
      viewport={{ x: 1, y: 1, width: 6, height: 3 }}
    />
  ),
};

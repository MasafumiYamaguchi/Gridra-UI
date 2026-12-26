import { SelectableGrid, Stack } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const selectableGridDoc: ComponentDoc = {
  notes:
    "Behavior is provided by useSelectableGrid from @gridra-ui/headless. Use the same state and semantic bindings with your own DOM and CSS. Gridra visual variants and theme integration remain in @gridra-ui/react.",
  category: "Core",
  name: "SelectableGrid",
  summary: "Compact selectable item grid for dense lists and panel navigation.",
  description:
    "SelectableGrid renders a dense grid of selectable items. It follows the ARIA grid pattern: each item is a button with the gridcell role, and arrow keys move between cells. It supports controlled and uncontrolled selection, custom item rendering, and an empty state. Use GridLayout for layout without item selection.",
  importExample: 'import { SelectableGrid } from "@gridra-ui/react";',
  props: [
    {
      name: "items",
      type: "TItem[]",
      required: true,
      description: "Array of grid items with id and optional label.",
    },
    {
      name: "columns",
      type: "number | string",
      default: "auto-fill",
      description: "Number of columns or CSS grid-template-columns value.",
    },
    {
      name: "value",
      type: "string | null",
      description: "Controlled selected item id.",
    },
    {
      name: "defaultValue",
      type: "string | null",
      default: "null",
      description: "Uncontrolled selected item id.",
    },
    {
      name: "onValueChange",
      type: "(next, previous) => void",
      description: "Selection change callback.",
    },
    {
      name: "renderItem",
      type: "(item, state) => ReactNode",
      description: "Custom item renderer. Receives selected state.",
    },
    {
      name: "empty",
      type: "ReactNode",
      default: '"No items"',
      description: "Content shown when items is empty.",
    },
    {
      name: "aria-label / aria-labelledby",
      type: "string",
      description: "Name of the grid. Give one of them.",
    },
    {
      name: "className",
      type: "string",
      description: "Additional CSS classes.",
    },
    {
      name: "...props",
      type: "HTMLAttributes<HTMLDivElement>",
      description: "Other div attributes are applied to the root. style is merged with the column definition.",
    },
  ],
  options: [
    "items",
    "columns",
    "value",
    "onValueChange",
    "empty",
    "className",
  ],
  features: [
    "Renders items as buttons with the gridcell role.",
    "Marks the selected item with aria-selected.",
    "The grid is a single Tab stop; arrow keys, Home and End move inside it.",
    "Rows follow the actual layout, so arrow keys match auto-fill columns.",
    "Selection and layout use separate components.",
  ],
  examples: [
    {
      title: "Custom markup with headless hook",
      code: 'import { useSelectableGrid } from "@gridra-ui/headless";\n\nfunction Example() {\n  const grid = useSelectableGrid({ items: [{ id: "A" }, { id: "B" }] });\n\n  return (\n    <div {...grid.getRootProps({ "aria-label": "Ports" })}>\n      {grid.items.map(item => <button key={item.id} {...grid.getItemProps(item.id)}>{item.id}</button>)}\n      {grid.rows.map(row => <div key={row.key} {...grid.getRowProps(row)} />)}\n    </div>\n  );\n}',
    },
    {
      title: "Selectable grid",
      code: `<SelectableGrid
  aria-label="Ports"
  columns={2}
  items={[
    { id: "a", label: "Input" },
    { id: "b", label: "Output" }
  ]}
  value="a"
/>`,
    },
  ],
  preview: (
    <Stack gap="sm">
      <SelectableGrid
        aria-label="Ports"
        columns={2}
        items={[
          { id: "a", label: "Input" },
          { id: "b", label: "Output" },
        ]}
      />
      <SelectableGrid
        aria-label="Selected port"
        columns={2}
        items={[
          { id: "a", label: "Input" },
          { id: "b", label: "Output" },
        ]}
        value="a"
      />
      <SelectableGrid
        aria-label="Letters"
        columns={3}
        items={[
          { id: "x", label: "A" },
          { id: "y", label: "B" },
          { id: "z", label: "C" },
        ]}
        value="y"
      />
    </Stack>
  ),
  accessibility:
    "Name the grid with aria-label or aria-labelledby. The root uses role='grid', each item is a button with role='gridcell' and aria-selected, and empty role='row' elements own the cells through aria-owns. Tab stops once: on the last focused cell, otherwise the selected one, otherwise the first. Left/Right move to the previous or next cell (mirrored in right-to-left layouts), Up/Down move to the cell above or below on screen, Home/End go to the ends of the row and Ctrl+Home/Ctrl+End to the ends of the grid. Moving does not select; Enter or Space selects the focused cell, or clears the selection when it is already selected. Items must flow row by row in DOM order. An empty grid has no grid role.",
};

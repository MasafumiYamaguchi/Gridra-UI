import { SelectableGrid, Stack } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const selectableGridDoc: ComponentDoc = {
  notes:
    "Behavior is provided by useSelectableGrid from @gridra-ui/headless. Use the same state and semantic bindings with your own DOM and CSS. Gridra visual variants and theme integration remain in @gridra-ui/react.",
  category: "Core",
  name: "SelectableGrid",
  summary: "Compact selectable item grid for dense lists and panel navigation.",
  description:
    "SelectableGrid renders a dense grid of selectable items. Each item is rendered as a button with aria-selected support. It supports controlled and uncontrolled selection, custom item rendering, and an empty state. Use GridLayout for layout without item selection.",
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
      name: "selectedId",
      type: "string | null",
      description: "Controlled selected item id.",
    },
    {
      name: "defaultSelectedId",
      type: "string | null",
      default: "null",
      description: "Uncontrolled selected item id.",
    },
    {
      name: "onSelectionChange",
      type: "(selectedId, prev) => void",
      description: "Selection change callback.",
    },
    {
      name: "renderItem",
      type: "(item, state) => ReactNode",
      description: "Custom item renderer. Receives selected state.",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      default: '"No items"',
      description: "Content shown when items is empty.",
    },
    {
      name: "className",
      type: "string",
      description: "Additional CSS classes.",
    },
  ],
  options: [
    "items",
    "columns",
    "selectedId",
    "onSelectionChange",
    "emptyLabel",
    "HTML div attributes",
  ],
  features: [
    "Renders items as selectable buttons.",
    "Marks the selected item with aria-selected.",
    "Selection and layout use separate components.",
  ],
  examples: [
    {
      title: "Custom markup with headless hook",
      code: 'import { useSelectableGrid } from "@gridra-ui/headless";\n\nfunction Example() {\n  const grid = useSelectableGrid({ items: [{ id: "A" }, { id: "B" }] });\n  return <section>{grid.items.map(item => <button key={item.id} {...grid.getItemProps(item.id)}>{item.id}</button>)}</section>;\n}',
    },
    {
      title: "Selectable grid",
      code: `<SelectableGrid
  columns={2}
  items={[
    { id: "a", label: "Input" },
    { id: "b", label: "Output" }
  ]}
  selectedId="a"
/>`,
    },
  ],
  preview: (
    <Stack gap="sm">
      <SelectableGrid
        columns={2}
        items={[
          { id: "a", label: "Input" },
          { id: "b", label: "Output" },
        ]}
      />
      <SelectableGrid
        columns={2}
        items={[
          { id: "a", label: "Input" },
          { id: "b", label: "Output" },
        ]}
        selectedId="a"
      />
      <SelectableGrid
        columns={3}
        items={[
          { id: "x", label: "A" },
          { id: "y", label: "B" },
          { id: "z", label: "C" },
        ]}
        selectedId="y"
      />
    </Stack>
  ),
};

import {
  Badge,
  Box,
  Stack,
  TreeView,
} from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const treeViewDoc: ComponentDoc = {
  notes:
    "Behavior is provided by useTreeView from @gridra-ui/headless. Use the same state and semantic bindings with your own DOM and CSS. Gridra visual variants and theme integration remain in @gridra-ui/react.",
  category: "Navigation",
  name: "TreeView",
  summary:
    "Hierarchical tree with nested items API, expand/collapse, keyboard navigation, and ARIA tree pattern.",
  description:
    "TreeView renders a tree structure from nested items. Clicking a row selects it, and branches also expand/collapse on row click or keyboard. Arrow keys and Home/End move focus as in the ARIA tree pattern, Enter acts like a click and Space only selects. Disabled items are excluded from interaction and keyboard navigation.",
  importExample: 'import { TreeView } from "@gridra-ui/react";',
  props: [
    {
      name: "items",
      type: "TreeViewItem[]",
      required: true,
      description:
        "Nested tree items with { id, label, children?, disabled? }. Each id must be unique in the whole tree.",
    },
    {
      name: "expandedIds",
      type: "string[]",
      description: "Controlled expanded branch ids.",
    },
    {
      name: "defaultExpandedIds",
      type: "string[]",
      description:
        "Initial expanded ids when uncontrolled. Defaults to all collapsed.",
    },
    {
      name: "onExpandedIdsChange",
      type: "(nextIds, previousIds) => void",
      description: "Callback when expanded state changes.",
    },
    {
      name: "value",
      type: "string | null",
      description:
        "Controlled selected item id. Unknown or disabled ids select nothing.",
    },
    {
      name: "defaultValue",
      type: "string | null",
      default: "null",
      description: "Initial selected item id when uncontrolled.",
    },
    {
      name: "onValueChange",
      type: "(next, previous) => void",
      description:
        "Callback when another row is clicked. Clicking the selected row again does not notify.",
    },
    {
      name: "renderItem",
      type: "(item, state) => ReactNode",
      description: "Custom row content renderer for richer tree item bodies. state includes selected.",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      default: '"md"',
      description: "Row padding and font size.",
    },
    {
      name: "empty",
      type: "ReactNode",
      description: "Content shown when items is empty.",
    },
  ],
  options: [
    "nested items with children for branches",
    "controlled or uncontrolled expand",
    "controlled or uncontrolled selection",
    "custom item content via renderItem",
    "disabled items excluded from all interactions",
    "sizes: sm | md | lg",
    "empty content for empty items",
  ],
  features: [
    "ARIA tree pattern: role=tree/treeitem, aria-setsize, aria-posinset, aria-level, aria-expanded, aria-selected.",
    "Row click selects the item and toggles expand/collapse on branches.",
    "A selected item stays selected while its branch is collapsed.",
    "Enter selects and toggles a branch like a click; Space only selects.",
    "Keyboard navigation: ArrowUp/Down traverse visible items, ArrowRight/Left expand/collapse and navigate hierarchy, Home/End jump to extremes.",
    "renderItem receives item state so rows can include badges, counts, metadata, or compact controls.",
    "Disabled items are skipped in keyboard navigation and cannot be expanded.",
    "Defensive normalization: invalid/disabled ids in expanded sets are silently ignored.",
  ],
  usage:
    "Use TreeView for file browsers, settings trees, or any nested navigation UI. Pass items with children to create branches and leaf nodes. Manage expand state via controlled or uncontrolled props.",
  compositions: ["TreeView + Panel: sidebar tree navigation."],
  examples: [
    {
      title: "Custom markup with headless hook",
      code: 'import { useTreeView } from "@gridra-ui/headless";\n\nexport default function Example() {\n  const tree=useTreeView({items:[{id:"parent",label:"Parent",children:[{id:"child",label:"Child"}]}]});\n  return <div {...tree.getRootProps({"aria-label":"Files"})}>{tree.flatItems.map(row=><div key={row.key} {...tree.getRowProps(row.item)}>{row.item.label}</div>)}</div>;\n}',
    },
    ...([
      {
        title: "Basic nested tree",
        code: `<TreeView
  items={[
    {
      id: "src",
      label: "src",
      children: [
        { id: "components", label: "components", children: [{ id: "button", label: "Button.tsx" }] },
        { id: "index", label: "index.ts" },
      ],
    },
    { id: "public", label: "public", children: [{ id: "favicon", label: "favicon.ico" }] },
  ]}
/>`,
      },
      {
        title: "With controlled expand",
        code: `const [expanded, setExpanded] = useState<string[]>([]);

<TreeView
  items={items}
  expandedIds={expanded}
  onExpandedIdsChange={setExpanded}
/>`,
      },
      {
        title: "Custom row content",
        code: `<TreeView
  items={items}
  renderItem={(item, state) => (
    <Stack direction="horizontal" inline gap="sm" align="center">
      <span>{item.label}</span>
      {state.hasChildren ? <Badge size="sm">Group</Badge> : null}
    </Stack>
  )}
/>`,
      },
      {
        title: "Leaf marker prefix",
        description:
          "Use renderItem to prefix leaf nodes with a marker, keeping branch labels unadorned.",
        code: `<TreeView
  items={items}
  renderItem={(item, state) => (
    <Stack direction="horizontal" inline align="center" gap="xs">
      {!state.hasChildren ? <span>-</span> : null}
      <span>{item.label}</span>
    </Stack>
  )}
/>`,
      },
    ] satisfies ComponentDoc["examples"]),
  ],
  preview: (
    <Box padding="md" style={{ width: 300 }}>
      <TreeView
        items={[
          {
            id: "src",
            label: "src",
            children: [
              {
                id: "components",
                label: "components",
                children: [{ id: "button", label: "Button.tsx" }],
              },
              { id: "index", label: "index.ts" },
            ],
          },
          {
            id: "public",
            label: "public",
            children: [{ id: "favicon", label: "favicon.ico" }],
          },
          { id: "package", label: "package.json" },
        ]}
        renderItem={(item, state) => (
          <Stack direction="horizontal" inline align="center" gap="sm">
            <span>{item.label}</span>
            {state.hasChildren ? (
              <Badge size="sm">
                Group
              </Badge>
            ) : null}
          </Stack>
        )}
      />
    </Box>
  ),
  accessibility:
    "Root uses role='tree' on a ul element and its li elements are role='none'. Each focusable row is role='treeitem' with aria-level for depth, aria-setsize and aria-posinset for its place among siblings, aria-expanded for branch state, aria-selected for the selected item and aria-disabled for disabled items. The tree is rendered flat, without role='group'. Tab stops once: on the last focused row, otherwise the selected one, otherwise the first enabled one. Enter selects and toggles a branch like a click, and Space only selects. Keys pressed in a control inside a row do not reach the row, but its click does; call stopPropagation in the control's onClick if it should not select or toggle the row. Item ids must be unique in the whole tree. aria-label and aria-labelledby name the tree element. Keyboard navigation follows the tree pattern: ArrowDown/Up for focus movement, ArrowRight/Left for expand/collapse and hierarchy navigation, Home/End for extremes. Disabled rows are not focusable.",
};

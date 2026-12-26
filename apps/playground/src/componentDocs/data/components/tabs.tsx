import {
  Badge,
  Box,
  Label,
  Stack,
  Tabs,
} from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const tabsDoc: ComponentDoc = {
  category: "Navigation",
  name: "Tabs",
  summary:
    "Tabbed content switching with items-based API, ARIA tab panel pattern, and full keyboard navigation.",
  description:
    "Tabs renders a tablist with tab buttons and a single visible panel. It supports horizontal and vertical orientation, line and boxed variants, automatic and manual activation, and controlled/uncontrolled selection with roving tabindex keyboard navigation.",
  importExample:
    'import { Tabs } from "@gridra-ui/react";\nimport { useTabs } from "@gridra-ui/headless";',
  notes:
    "Tabs applies the Gridra DOM composition and design to useTabs from @gridra-ui/headless. For a custom design, use the hook with your own tablist, native buttons and panels. Getters compose handlers and refs; preventDefault cancels the added behavior. Item ids are unique: the first occurrence is kept. Closed panels may be unmounted or kept with the hidden attribute supplied by getPanelProps.",
  props: [
    {
      name: "items",
      type: "TabsItem[]",
      required: true,
      description: "Array of { id, label, content, disabled? }.",
    },
    {
      name: "selectedId",
      type: "string",
      description: "Controlled selected tab id.",
    },
    {
      name: "defaultSelectedId",
      type: "string",
      description: "Initial selected tab id when uncontrolled.",
    },
    {
      name: "onSelectionChange",
      type: "(nextId, previousId) => void",
      description: "Callback when selection changes.",
    },
    {
      name: "orientation",
      type: '"horizontal" | "vertical"',
      default: '"horizontal"',
      description: "Layout direction of the tab list.",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      default: '"md"',
      description: "Tab padding and font size.",
    },
    {
      name: "variant",
      type: '"line" | "boxed"',
      default: '"line"',
      description: "Visual style: underline or bordered box.",
    },
    {
      name: "activationMode",
      type: '"automatic" | "manual"',
      default: '"automatic"',
      description: "Whether arrow keys also select the tab.",
    },
  ],
  options: [
    "orientation: horizontal | vertical",
    "variant: line (underline) | boxed (bordered)",
    "sizes: sm | md | lg",
    "activation: automatic (focus=select) | manual (Enter/Space to select)",
    "controlled or uncontrolled selection",
    "disabled tabs",
  ],
  features: [
    "ARIA tab pattern: role=tablist/tab/tabpanel with aria-controls/aria-labelledby wiring.",
    "Roving tabindex keyboard navigation: Arrow keys, Home, End.",
    "Automatic mode selects on focus move; manual mode uses Enter/Space.",
    "Disabled tabs are non-interactive and skipped by keyboard.",
    "Only the active panel is rendered.",
    "line variant: selected tab gets an accent underline. boxed: bordered box background.",
  ],
  usage:
    "Use Tabs for switching between related content panels in dense UIs. Prefer it for static tab sets like settings pages, inspector panels, and content filters. For complex navigation (routers, deeply nested tabs), compose with your own routing layer.",
  avoid:
    "Avoid using Tabs as a router replacement for page-level navigation. Nested tabs, closable tabs, and lazy-loaded panel content are not supported in v1.",
  compositions: [
    "Tabs + Box/Stack: panel content layout.",
    "Tabs + Label/Badge: tab decoration.",
  ],
  examples: [
    {
      title: "Custom markup with headless hook",
      code: `import { useTabs } from "@gridra-ui/headless";

export default function Example() {
  const tabs = useTabs({ items: [
    { id: "overview", label: "Overview", content: "Custom overview" },
    { id: "details", label: "Details", content: "Custom details" },
  ] });

  return (<article>
    <div {...tabs.getTabListProps({ "aria-label": "Custom tabs" })}>
      {tabs.items.map(item => (
        <button key={item.id} {...tabs.getTabProps(item.id)}>{item.label}</button>
      ))}
    </div>
    {tabs.selectedItem ? (
      <section {...tabs.getPanelProps(tabs.selectedItem.id)}>{tabs.selectedItem.content}</section>
    ) : null}
  </article>);
}`,
    },
    {
      title: "Basic horizontal tabs",
      code: `<Tabs
  items={[
    { id: "general", label: "General", content: <Box padding="md">General settings</Box> },
    { id: "account", label: "Account", content: <Box padding="md">Account settings</Box> },
    { id: "security", label: "Security", content: <Box padding="md">Security settings</Box> },
  ]}
/>`,
    },
    {
      title: "Controlled tabs",
      code: `const [tab, setTab] = useState("general");

<Tabs
  items={items}
  selectedId={tab}
  onSelectionChange={(next) => setTab(next)}
/>`,
    },
    {
      title: "Boxed variant with manual activation",
      code: `<Tabs
  items={items}
  activationMode="manual"
  variant="boxed"
/>`,
    },
  ],
  preview: (
    <Tabs
      items={[
        {
          id: "general",
          label: "General",
          content: (
            <Box padding="md">
              <Label>General settings panel</Label>
              <Stack gap="xs">
                <Badge size="sm">Default</Badge>
                <Badge size="sm" tone="muted">
                  v1.0
                </Badge>
              </Stack>
            </Box>
          ),
        },
        {
          id: "account",
          label: "Account",
          content: (
            <Box padding="md">
              <Label>Account settings</Label>
              <Stack gap="xs">
                <Badge size="sm" tone="accent">
                  Premium
                </Badge>
              </Stack>
            </Box>
          ),
        },
        {
          id: "security",
          label: "Security",
          content: (
            <Box padding="md">
              <Label>Security settings</Label>
              <Badge size="sm" tone="muted">
                2FA enabled
              </Badge>
            </Box>
          ),
        },
      ].slice(0, 3)}
      variant="line"
    />
  ),
  accessibility:
    "Uses role=tablist on the tab container, role=tab on each button, and role=tabpanel on the content panel. Tabs are linked to panels via aria-controls (tab) and aria-labelledby (panel). Disabled tabs have aria-disabled=true. Keyboard: Arrow keys move focus, Home/End jump to extremes. Automatic mode selects on focus; manual mode uses Enter/Space.",
};

import { Box, ContextMenu, Label } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const contextMenuDoc: ComponentDoc = {
  notes:
    "Behavior is provided by useContextMenu from @gridra-ui/headless. Use the same state and semantic bindings with your own DOM and CSS. Gridra visual variants and theme integration remain in @gridra-ui/react.",
  category: "Overlays",
  name: "ContextMenu",
  summary:
    "Right-click context menu with command/separator items, keyboard triggers, and viewport clamping.",
  description:
    "ContextMenu wraps a target element and opens a role=menu on right-click (contextmenu), ContextMenu key, or Shift+F10. It reuses the same item model as DropdownMenu and applies viewport clamping to keep the menu on screen. Keyboard navigation mirrors the dropdown pattern.",
  importExample: 'import { ContextMenu } from "@gridra-ui/react";',
  props: [
    {
      name: "children",
      type: "ReactElement",
      required: true,
      description:
        "A single target element that receives contextmenu and keyboard handlers.",
    },
    {
      name: "items",
      type: "MenuItem[]",
      required: true,
      description:
        "Array of command and separator items — same type as DropdownMenu.",
    },
    {
      name: "onAction",
      type: "(id: string) => void",
      description: "Called with the item id when a command is activated.",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      default: '"md"',
      description: "Size token for item padding and font.",
    },
    {
      name: "style",
      type: "CSSProperties",
      description:
        "Inline style of the menu. Set sizes here, for example { maxWidth: 320 }; maxWidth never exceeds the viewport width.",
    },
    { name: "open", type: "boolean", description: "Controlled open state." },
    {
      name: "defaultOpen",
      type: "boolean",
      default: "false",
      description: "Initial open state when uncontrolled.",
    },
    {
      name: "onOpenChange",
      type: "(next, previous) => void",
      description: "Callback when open state should change.",
    },
    {
      name: "disabled",
      type: "boolean",
      default: "false",
      description: "Disables the entire context menu.",
    },
    {
      name: "closeOnEscape",
      type: "boolean",
      default: "true",
      description: "Whether Escape closes the menu.",
    },
    {
      name: "closeOnOutsidePress",
      type: "boolean",
      default: "true",
      description:
        "Whether pressing outside closes the menu.",
    },
    {
      name: "closeOnSelect",
      type: "boolean",
      default: "true",
      description:
        "Whether activating an item closes the menu.",
    },
  ],
  options: [
    "right-click (contextmenu) open with automatic native menu prevention",
    "keyboard open: ContextMenu key or Shift+F10",
    "viewport-relative positioning with collision clamping",
    "same item schema as DropdownMenu",
    "full keyboard navigation: Arrow keys, Home, End, Enter, Space, Escape",
  ],
  features: [
    "Wraps a target element and composes with existing onContextMenu, onKeyDown, and ref.",
    "Prevents the native browser context menu with preventDefault().",
    "Opens at pointer coordinates for mouse, near target bottom-left for keyboard.",
    "Viewport clamping keeps the menu fully inside the screen.",
    "Reuses DropdownMenu CSS classes for visual consistency.",
    "Same keyboard semantics: ArrowDown/Up, Home/End, Enter/Space, Escape, Tab.",
  ],
  usage:
    "Use ContextMenu for right-click menus on canvas elements, list items, nodes, or any surface that needs command access via context menu. Prefer it over DropdownMenu when the trigger is a right-click or keyboard context event.",
  avoid:
    "Avoid using ContextMenu as a replacement for DropdownMenu when the trigger is a normal click on a button. Checkbox/radio/submenu items are not supported in v1.",
  compositions: [
    "ContextMenu + useCanvas/CanvasNode: spatial editing context menus.",
    "ContextMenu + SelectableGrid: collection item right-click actions.",
  ],
  examples: [
    {
      title: "Custom markup with headless hook",
      code: 'import { useContextMenu } from "@gridra-ui/headless";\n\nexport default function Example() {\n  const menu=useContextMenu({items:[{id:"a",label:"Action"}]});\n  return <section><button {...menu.getTriggerProps()}>Custom context target</button>{menu.open?<div {...menu.getContentProps()}><button {...menu.getItemProps("a")}>Action</button></div>:null}</section>;\n}',
    },
    ...([
      {
        title: "Basic context menu",
        code: `<ContextMenu
  items={[
    { id: "new", label: "New" },
    { id: "open", label: "Open" },
    { type: "separator" as const },
    { id: "delete", label: "Delete", destructive: true },
  ]}
  onAction={(id) => console.log(id)}
>
  <Box border="default" padding="md" surface="input">
    <Label>Right-click here</Label>
  </Box>
</ContextMenu>`,
      },
      {
        title: "With disabled item",
        code: `<ContextMenu
  items={[
    { id: "save", label: "Save" },
    { id: "rename", label: "Rename", disabled: true },
    { type: "separator" as const },
    { id: "close", label: "Close" },
  ]}
>
  <Box border="default" padding="md" surface="input">
    <Label>Right-click or ContextMenu key</Label>
  </Box>
</ContextMenu>`,
      },
    ] satisfies ComponentDoc["examples"]),
  ],
  preview: (
    <div className="docs-inline-preview">
      <ContextMenu
        items={[
          { id: "new", label: "New" },
          { id: "open", label: "Open" },
          { type: "separator" as const },
          { id: "delete", label: "Delete", destructive: true },
        ]}
        defaultOpen
      >
        <Box border="default" padding="md" surface="input">
          <Label>Right-click me</Label>
        </Box>
      </ContextMenu>
    </div>
  ),
  accessibility:
    "The target receives aria-haspopup=menu and aria-expanded. The menu uses role=menu with role=menuitem items and role=separator for dividers. The native context menu is prevented. Arrow keys, Home, End, Enter, Space, Escape, and Tab control the menu. Focus is restored to the target on close.",
};

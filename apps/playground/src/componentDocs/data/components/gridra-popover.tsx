import {
  GridraButton,
  GridraCheckbox,
  GridraInput,
  GridraLabel,
  GridraPopover,
  GridraStack,
} from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const popoverDoc: ComponentDoc = {
  notes:
    "Behavior is provided by useGridraPopover from @gridra-ui/headless. Use the same state and semantic bindings with your own DOM and CSS. Gridra visual variants and theme integration remain in @gridra-ui/react.",
  category: "Overlays",
  name: "GridraPopover",
  summary:
    "Click-triggered non-modal overlay panel positioned relative to an anchor element.",
  description:
    "GridraPopover renders transient overlay content next to a trigger element on click. It supports viewport collision flipping, Escape key dismissal, and outside-click dismissal. Positioned with fixed coordinates matching the GridraTooltip placement engine.",
  importExample: 'import { GridraPopover } from "@gridra-ui/react";',
  props: [
    {
      name: "children",
      type: "ReactElement",
      required: true,
      description:
        "A single trigger element that toggles the popover on click.",
    },
    {
      name: "content",
      type: "ReactNode",
      required: true,
      description: "Content rendered inside the popover.",
    },
    {
      name: "placement",
      type: '"top" | "right" | "bottom" | "left"',
      default: '"bottom"',
      description: "Preferred placement relative to the trigger.",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      default: '"md"',
      description: "Size token controlling padding and font size.",
    },
    {
      name: "maxWidth",
      type: "number | string",
      description: "Maximum width override for the popover.",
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
      type: "(next: boolean, previous: boolean) => void",
      description:
        "Callback fired when the controlled open state should change.",
    },
    {
      name: "disabled",
      type: "boolean",
      default: "false",
      description: "Prevents the popover from opening.",
    },
    {
      name: "closeOnEscape",
      type: "boolean",
      default: "true",
      description: "Whether Escape closes the popover while it is the front overlay. When false, Escape passes to the overlay behind it.",
    },
    {
      name: "closeOnOutsidePointerDown",
      type: "boolean",
      default: "true",
      description:
        "Whether clicking outside the trigger and popover closes it.",
    },
  ],
  options: [
    "placements: top | right | bottom | left",
    "sizes: sm | md | lg",
    "controlled or uncontrolled open state",
    "viewport flip on collision",
    "Escape key dismissal",
    "outside click dismissal",
  ],
  features: [
    "Click-triggered toggle with aria-expanded and aria-controls.",
    "Positioned with fixed coordinates — same engine as GridraTooltip.",
    "Automatic viewport-collision flip to opposite placement.",
    "Composes with existing trigger onClick and ref without breaking them.",
    "Non-modal overlay rendered via portal. No focus trap or arrow in v1.",
  ],
  usage:
    "Use GridraPopover for controls-and-settings panels, selection palettes, and contextual pickers that open beside a trigger button. It is intentionally non-modal so the user can see and click the main surface while the popover is open.",
  avoid:
    "Avoid using GridraPopover as a modal dialog replacement — use a dedicated Dialog/Modal component for blocking overlays, focus traps, and backdrop behavior.",
  compositions: [
    "GridraPopover + GridraStack/GridraStack: layout popover content.",
    "GridraPopover + GridraButton: icon-triggered settings panel.",
    "GridraPopover + GridraCheckbox / GridraSelect: palette-style filters.",
  ],
  examples: [
    {
      title: "Custom markup with headless hook",
      code: 'import { useGridraPopover } from "@gridra-ui/headless";\n\nexport default function Example() {\n  const popover=useGridraPopover();\n  return <section><button {...popover.getTriggerProps()}>Open custom popover</button>{popover.currentOpen?<div {...popover.getContentProps()}>Custom popover content</div>:null}</section>;\n}',
    },
    ...([
      {
        title: "Basic popover",
        code: `<GridraPopover
  content={
    <GridraStack gap="sm" style={{ minWidth: 160 }}>
      <GridraLabel>Options</GridraLabel>
      <GridraStack gap="xs">
        <GridraCheckbox label="Snap to grid" defaultChecked />
        <GridraCheckbox label="Show labels" />
      </GridraStack>
    </GridraStack>
  }
>
  <GridraButton>Settings</GridraButton>
</GridraPopover>`,
      },
      {
        title: "Controlled popover",
        code: `const [open, setOpen] = useState(false);

<GridraPopover
  content={<GridraLabel>Controlled content</GridraLabel>}
  open={open}
  onOpenChange={(next) => setOpen(next)}
>
  <GridraButton>Toggle</GridraButton>
</GridraPopover>`,
      },
      {
        title: "Disabled popover",
        code: `<GridraPopover content="Unreachable" disabled>
  <GridraButton>Disabled trigger</GridraButton>
</GridraPopover>`,
      },
    ] satisfies ComponentDoc["examples"]),
  ],
  preview: (
    <div className="docs-inline-preview">
      <GridraPopover
        content={
          <GridraStack gap="sm" style={{ minWidth: 160 }}>
            <GridraLabel>View</GridraLabel>
            <GridraStack gap="xs">
              <GridraCheckbox defaultChecked label="Guides" />
              <GridraCheckbox label="Labels" />
            </GridraStack>
          </GridraStack>
        }
        placement="bottom"
        defaultOpen
      >
        <GridraButton>Open</GridraButton>
      </GridraPopover>
      <GridraPopover
        content={
          <GridraStack gap="xs" style={{ minWidth: 120 }}>
            <GridraLabel>Filter</GridraLabel>
            <GridraInput defaultValue="" placeholder="Search..." />
          </GridraStack>
        }
        placement="right"
        size="sm"
      >
        <GridraButton variant="ghost">Filter</GridraButton>
      </GridraPopover>
    </div>
  ),
  accessibility:
    "The trigger receives aria-expanded reflecting open state and aria-controls pointing to the popover content ID. The popover itself does not use role=dialog since v1 is non-modal. Escape key closes by default. Outside pointer clicks close by default. When disabled, aria-expanded remains false regardless of click.",
};

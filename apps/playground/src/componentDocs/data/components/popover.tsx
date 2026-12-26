import {
  Button,
  Checkbox,
  Input,
  Label,
  Popover,
  Stack,
} from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const popoverDoc: ComponentDoc = {
  notes:
    "Behavior is provided by usePopover from @gridra-ui/headless. Use the same state and semantic bindings with your own DOM and CSS. Gridra visual variants and theme integration remain in @gridra-ui/react.",
  category: "Overlays",
  name: "Popover",
  summary:
    "Click-triggered non-modal overlay panel positioned relative to an anchor element.",
  description:
    "Popover renders transient overlay content next to a trigger element on click. It supports viewport collision flipping, Escape key dismissal, and outside-click dismissal. Positioned with fixed coordinates matching the Tooltip placement engine.",
  importExample: 'import { Popover } from "@gridra-ui/react";',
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
    "Positioned with fixed coordinates — same engine as Tooltip.",
    "Automatic viewport-collision flip to opposite placement.",
    "Composes with existing trigger onClick and ref without breaking them.",
    "Non-modal overlay rendered via portal. No focus trap or arrow in v1.",
  ],
  usage:
    "Use Popover for controls-and-settings panels, selection palettes, and contextual pickers that open beside a trigger button. It is intentionally non-modal so the user can see and click the main surface while the popover is open.",
  avoid:
    "Avoid using Popover as a modal dialog replacement — use a dedicated Dialog/Modal component for blocking overlays, focus traps, and backdrop behavior.",
  compositions: [
    "Popover + Stack: layout popover content.",
    "Popover + Button: icon-triggered settings panel.",
    "Popover + Checkbox / Select: palette-style filters.",
  ],
  examples: [
    {
      title: "Custom markup with headless hook",
      code: 'import { usePopover } from "@gridra-ui/headless";\n\nexport default function Example() {\n  const popover=usePopover();\n  return <section><button {...popover.getTriggerProps()}>Open custom popover</button>{popover.currentOpen?<div {...popover.getContentProps()}>Custom popover content</div>:null}</section>;\n}',
    },
    ...([
      {
        title: "Basic popover",
        code: `<Popover
  content={
    <Stack gap="sm" style={{ minWidth: 160 }}>
      <Label>Options</Label>
      <Stack gap="xs">
        <Checkbox label="Snap to grid" defaultChecked />
        <Checkbox label="Show labels" />
      </Stack>
    </Stack>
  }
>
  <Button>Settings</Button>
</Popover>`,
      },
      {
        title: "Controlled popover",
        code: `const [open, setOpen] = useState(false);

<Popover
  content={<Label>Controlled content</Label>}
  open={open}
  onOpenChange={(next) => setOpen(next)}
>
  <Button>Toggle</Button>
</Popover>`,
      },
      {
        title: "Disabled popover",
        code: `<Popover content="Unreachable" disabled>
  <Button>Disabled trigger</Button>
</Popover>`,
      },
    ] satisfies ComponentDoc["examples"]),
  ],
  preview: (
    <div className="docs-inline-preview">
      <Popover
        content={
          <Stack gap="sm" style={{ minWidth: 160 }}>
            <Label>View</Label>
            <Stack gap="xs">
              <Checkbox defaultChecked label="Guides" />
              <Checkbox label="Labels" />
            </Stack>
          </Stack>
        }
        placement="bottom"
        defaultOpen
      >
        <Button>Open</Button>
      </Popover>
      <Popover
        content={
          <Stack gap="xs" style={{ minWidth: 120 }}>
            <Label>Filter</Label>
            <Input defaultValue="" placeholder="Search..." />
          </Stack>
        }
        placement="right"
        size="sm"
      >
        <Button variant="ghost">Filter</Button>
      </Popover>
    </div>
  ),
  accessibility:
    "The trigger receives aria-expanded reflecting open state and aria-controls pointing to the popover content ID. The popover itself does not use role=dialog since v1 is non-modal. Escape key closes by default. Outside pointer clicks close by default. When disabled, aria-expanded remains false regardless of click.",
};

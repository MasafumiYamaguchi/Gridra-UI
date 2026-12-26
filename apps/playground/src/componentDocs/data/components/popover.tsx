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
      name: "trigger",
      type: "ReactElement",
      required: true,
      description:
        "A single trigger element that toggles the popover on click.",
    },
    {
      name: "children",
      type: "ReactNode | (({ close }) => ReactNode)",
      required: true,
      description:
        "Content rendered inside the popover. Pass a function to receive close; focus returns to the trigger.",
    },
    {
      name: "side",
      type: '"top" | "right" | "bottom" | "left"',
      default: '"bottom"',
      description:
        "Preferred side of the trigger.",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      default: '"md"',
      description: "Size token controlling padding and font size.",
    },
    {
      name: "style",
      type: "CSSProperties",
      description:
        "Inline style of the popover. Set sizes here, for example { maxWidth: 320 }; maxWidth never exceeds the viewport width.",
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
      name: "closeOnOutsidePress",
      type: "boolean",
      default: "true",
      description:
        "Whether pressing outside the trigger and popover closes it.",
    },
  ],
  options: [
    "sides: top | right | bottom | left",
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
      code: 'import { usePopover } from "@gridra-ui/headless";\n\nexport default function Example() {\n  const popover=usePopover();\n  return <section><button {...popover.getTriggerProps()}>Open custom popover</button>{popover.open?<div {...popover.getContentProps()}>Custom popover content</div>:null}</section>;\n}',
    },
    ...([
      {
        title: "Basic popover",
        code: `<Popover trigger={<Button>Settings</Button>}>
  <Stack gap="sm" style={{ minWidth: 160 }}>
    <Label>Options</Label>
    <Stack gap="xs">
      <Checkbox label="Snap to grid" defaultChecked />
      <Checkbox label="Show labels" />
    </Stack>
  </Stack>
</Popover>`,
      },
      {
        title: "Controlled popover",
        code: `const [open, setOpen] = useState(false);

<Popover
  open={open}
  onOpenChange={(next) => setOpen(next)}
  trigger={<Button>Toggle</Button>}
>
  <Label>Controlled content</Label>
</Popover>`,
      },
      {
        title: "Disabled popover",
        code: `<Popover disabled trigger={<Button>Disabled trigger</Button>}>
  Unreachable
</Popover>`,
      },
    ] satisfies ComponentDoc["examples"]),
  ],
  preview: (
    <div className="docs-inline-preview">
      <Popover side="bottom" defaultOpen trigger={<Button>Open</Button>}>
        <Stack gap="sm" style={{ minWidth: 160 }}>
          <Label>View</Label>
          <Stack gap="xs">
            <Checkbox defaultChecked label="Guides" />
            <Checkbox label="Labels" />
          </Stack>
        </Stack>
      </Popover>
      <Popover
        side="right"
        size="sm"
        trigger={<Button variant="ghost">Filter</Button>}
      >
        <Stack gap="xs" style={{ minWidth: 120 }}>
          <Label>Filter</Label>
          <Input defaultValue="" placeholder="Search..." />
        </Stack>
      </Popover>
    </div>
  ),
  accessibility:
    "The trigger receives aria-expanded reflecting open state and aria-controls pointing to the popover content ID. The popover itself does not use role=dialog since v1 is non-modal. Escape key closes by default and returns focus to the trigger if focus was inside. Outside pointer clicks close by default. When disabled, aria-expanded remains false regardless of click.",
};

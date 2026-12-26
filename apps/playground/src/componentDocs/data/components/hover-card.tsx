import {
  Avatar,
  Badge,
  Button,
  HoverCard,
  Stack,
  Label,
} from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const hoverCardDoc: ComponentDoc = {
  notes:
    "Behavior is provided by useHoverCard from @gridra-ui/headless. Use the same state and semantic bindings with your own DOM and CSS. Gridra visual variants and theme integration remain in @gridra-ui/react.",
  category: "Overlays",
  name: "HoverCard",
  summary:
    "Interactive hover card with show/hide delays, positioned between Tooltip and Popover.",
  description:
    "HoverCard shows rich preview content on hover/focus and stays open while the pointer is over the trigger or the card itself. It sits between Tooltip (short text) and Popover (click-triggered) — ideal for user profiles, item previews, and summary cards.",
  importExample: 'import { HoverCard } from "@gridra-ui/react";',
  props: [
    {
      name: "trigger",
      type: "ReactElement",
      required: true,
      description:
        "A single trigger element.",
    },
    {
      name: "children",
      type: "ReactNode | (({ close }) => ReactNode)",
      required: true,
      description:
        "Content rendered inside the hover card. Pass a function to receive close; focus returns to the trigger.",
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
      description: "Size token for padding and font.",
    },
    {
      name: "style",
      type: "CSSProperties",
      description:
        'Inline style of the card. Set sizes here, for example { width: 320, maxHeight: "40vh" }; maxWidth never exceeds the viewport width.',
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
      description: "Callback when open state changes.",
    },
    {
      name: "openDelay",
      type: "number",
      default: "120",
      description:
        "Delay before opening in ms.",
    },
    {
      name: "closeDelay",
      type: "number",
      default: "120",
      description:
        "Delay before closing in ms after leaving trigger/card.",
    },
    {
      name: "disabled",
      type: "boolean",
      default: "false",
      description: "Disables hover card behavior.",
    },
    {
      name: "closeOnEscape",
      type: "boolean",
      default: "true",
      description: "Whether Escape closes the card.",
    },
  ],
  options: [
    "trigger: hover and focus with configurable openDelay/closeDelay",
    "interactive: stays open while pointer is on the card",
    "sides: top | right | bottom | left",
    "sizes: sm | md | lg",
    "sizing with style: width / minWidth / maxWidth / height / minHeight / maxHeight",
    "viewport flip on collision",
    "Escape key dismissal",
  ],
  features: [
    "Hover and focus trigger with independent open/close delay timers.",
    "Interactive card: moving the pointer to the card cancels the close timer.",
    "Fixed positioning engine shared with Tooltip and Popover.",
    "Automatic viewport-collision flip to opposite placement.",
    "Any CSS length in style; maxWidth stays within the viewport.",
    "Composes with existing trigger handlers and ref without breaking them.",
    "ARIA: aria-expanded and aria-controls on the trigger.",
  ],
  usage:
    "Use HoverCard for user profile cards, item previews, rich summary tooltips, and any hover-revealed content that needs more layout than a plain Tooltip but shouldn't require a click to open.",
  avoid:
    "Avoid using HoverCard for menu-style lists or click-triggered panels (use Popover or DropdownMenu). Hover cards are inherently inaccessible on touch devices, so avoid placing critical actions only inside them.",
  compositions: [
    "HoverCard + Avatar / Badge: user profile preview.",
    "HoverCard + Stack / Label: item detail summary.",
  ],
  examples: [
    {
      title: "Custom markup with headless hook",
      code: 'import { useHoverCard } from "@gridra-ui/headless";\n\nexport default function Example() {\n  const card=useHoverCard({openDelay:0,closeDelay:0});\n  return <section><button {...card.getTriggerProps()}>Custom hover card</button>{card.open?<div {...card.getContentProps()} aria-label="Custom card">Custom card content</div>:null}</section>;\n}',
    },
    ...([
      {
        title: "Basic hover card",
        code: `<HoverCard trigger={<Avatar fallback="UN" size="md" />}>
  <Stack gap="sm" style={{ minWidth: 200 }}>
    <Label>User Profile</Label>
    <Stack gap="xs">
      <Badge>Premium</Badge>
      <Badge tone="muted">Member since 2024</Badge>
    </Stack>
  </Stack>
</HoverCard>`,
      },
      {
        title: "Controlled hover card",
        code: `<HoverCard
  open={isOpen}
  onOpenChange={(next) => setIsOpen(next)}
  trigger={<Button>Info</Button>}
>
  <Label>Controlled content</Label>
</HoverCard>`,
      },
      {
        title: "Sized hover card",
        code: `<HoverCard
  style={{ width: "320px", minWidth: "240px", maxHeight: "40vh" }}
  trigger={<Button>Preview</Button>}
>
  <Label>Fixed-width preview content</Label>
</HoverCard>`,
      },
    ] satisfies ComponentDoc["examples"]),
  ],
  preview: (
    <div className="docs-inline-preview">
      <HoverCard
        side="bottom"
        openDelay={0}
        style={{ width: "320px", maxHeight: "40vh" }}
        trigger={<Button size="sm">Profile</Button>}
      >
        <Stack gap="sm" style={{ minWidth: 200 }}>
          <Stack direction="horizontal" inline align="center" gap="sm">
            <Avatar fallback="JD" shape="circle" size="sm" />
            <Label>Jane Doe</Label>
          </Stack>
          <Stack gap="xs">
            <Badge size="sm">Admin</Badge>
            <Badge size="sm" tone="muted">
              jane@gridra.dev
            </Badge>
          </Stack>
        </Stack>
      </HoverCard>
    </div>
  ),
  accessibility:
    "The trigger has aria-expanded reflecting the open state and aria-controls linking to the card ID while open. The card does not use role=tooltip or role=dialog — it is a non-modal preview panel. Escape closes the card and returns focus to the trigger if focus was inside. Interactive cards are inherently mouse-dependent; ensure critical information is also reachable via focus.",
};

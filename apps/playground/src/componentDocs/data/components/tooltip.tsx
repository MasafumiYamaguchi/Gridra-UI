import {
  Button,
  Stack,
  IconButton,
  Tooltip,
} from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const tooltipDoc: ComponentDoc = {
  notes:
    "Behavior is provided by useTooltip from @gridra-ui/headless. Use the same state and semantic bindings with your own DOM and CSS. Gridra visual variants and theme integration remain in @gridra-ui/react.",
  category: "Overlays",
  name: "Tooltip",
  summary:
    "Lightweight tooltip with hover/focus trigger and top/right/bottom/left sides.",
  description:
    "Tooltip shows short helper text for an anchor element. It supports hover and focus triggers, controlled and uncontrolled open state, four sides, and custom sizing through style.",
  importExample: 'import { Tooltip } from "@gridra-ui/react";',
  props: [
    {
      name: "content",
      type: "ReactNode",
      required: true,
      description: "Tooltip body content.",
    },
    {
      name: "side",
      type: '"top" | "right" | "bottom" | "left"',
      default: '"top"',
      description:
        "Preferred side of the anchor.",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      default: '"md"',
      description: "Density token for tooltip body.",
    },
    {
      name: "style",
      type: "CSSProperties",
      description:
        "Inline style of the tooltip. Set sizes here, for example { maxWidth: 280 }; maxWidth never exceeds the viewport width.",
    },
    { name: "open", type: "boolean", description: "Controlled open state." },
    {
      name: "defaultOpen",
      type: "boolean",
      default: "false",
      description: "Uncontrolled initial open state.",
    },
    {
      name: "onOpenChange",
      type: "(next, previous) => void",
      description: "Called when open state changes.",
    },
    {
      name: "openDelay",
      type: "number",
      default: "120",
      description:
        "Delay before opening in ms.",
    },
    {
      name: "disabled",
      type: "boolean",
      default: "false",
      description: "Disables tooltip behavior.",
    },
    {
      name: "children",
      type: "ReactElement",
      required: true,
      description: "Single anchor element.",
    },
  ],
  options: [
    "content",
    "side: top | right | bottom | left",
    "size: sm | md | lg",
    "style: { maxWidth }",
    "open / defaultOpen / onOpenChange",
    "openDelay / disabled",
  ],
  features: [
    "Hover and focus trigger support.",
    "Controlled and uncontrolled open state.",
    "Simple viewport collision fallback by opposite-side flip.",
    "Size token plus maxWidth through style.",
  ],
  examples: [
    {
      title: "Custom markup with headless hook",
      code: 'import { useTooltip } from "@gridra-ui/headless";\n\nexport default function Example() {\n  const tooltip=useTooltip({openDelay:0});\n  return <section><button {...tooltip.getTriggerProps()}>Custom help</button>{tooltip.open?<div {...tooltip.getContentProps()}>Custom tooltip content</div>:null}</section>;\n}',
    },
    ...([
      {
        title: "Basic tooltip",
        code: `<Tooltip content="Helpful hint" side="top">
  <Button size="sm">Hover me</Button>
</Tooltip>`,
      },
      {
        title: "Custom width",
        code: `<Tooltip
  content="Longer text with width control."
  side="right"
  size="lg"
  style={{ maxWidth: 280 }}
>
  <IconButton label="Info">i</IconButton>
</Tooltip>`,
      },
    ] satisfies ComponentDoc["examples"]),
  ],
  preview: (
    <Stack direction="horizontal" wrap align="center" gap="sm">
      <Tooltip content="Top tooltip" side="top">
        <Button size="sm">Top</Button>
      </Tooltip>
      <Tooltip
        content="Right tooltip with wider content area"
        style={{ maxWidth: 220 }}
        side="right"
        size="lg"
      >
        <Button size="sm">Right</Button>
      </Tooltip>
      <Tooltip content="Bottom tooltip" side="bottom">
        <Button size="sm">Bottom</Button>
      </Tooltip>
    </Stack>
  ),
};

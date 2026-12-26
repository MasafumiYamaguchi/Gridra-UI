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
    "Lightweight tooltip with hover/focus trigger and top/right/bottom/left placement.",
  description:
    "Tooltip shows short helper text for an anchor element. It supports hover and focus triggers, controlled and uncontrolled open state, four-direction placement, and optional maxWidth override for custom sizing.",
  importExample: 'import { Tooltip } from "@gridra-ui/react";',
  props: [
    {
      name: "content",
      type: "ReactNode",
      required: true,
      description: "Tooltip body content.",
    },
    {
      name: "placement",
      type: '"top" | "right" | "bottom" | "left"',
      default: '"top"',
      description: "Preferred tooltip position.",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      default: '"md"',
      description: "Density token for tooltip body.",
    },
    {
      name: "maxWidth",
      type: "number | string",
      description: "Optional max width override. Number values are px.",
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
      name: "showDelay",
      type: "number",
      default: "120",
      description: "Delay before opening in ms.",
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
    "placement: top | right | bottom | left",
    "size: sm | md | lg",
    "maxWidth: number | string",
    "open / defaultOpen / onOpenChange",
    "showDelay / disabled",
  ],
  features: [
    "Hover and focus trigger support.",
    "Controlled and uncontrolled open state.",
    "Simple viewport collision fallback by opposite-side flip.",
    "Size token plus maxWidth override.",
  ],
  examples: [
    {
      title: "Custom markup with headless hook",
      code: 'import { useTooltip } from "@gridra-ui/headless";\n\nexport default function Example() {\n  const tooltip=useTooltip({showDelay:0});\n  return <section><button {...tooltip.getTriggerProps()}>Custom help</button>{tooltip.currentOpen?<div {...tooltip.getContentProps()}>Custom tooltip content</div>:null}</section>;\n}',
    },
    ...([
      {
        title: "Basic tooltip",
        code: `<Tooltip content="Helpful hint" placement="top">
  <Button size="sm">Hover me</Button>
</Tooltip>`,
      },
      {
        title: "Custom width",
        code: `<Tooltip
  content="Longer text with width control."
  placement="right"
  size="lg"
  maxWidth={280}
>
  <IconButton label="Info">i</IconButton>
</Tooltip>`,
      },
    ] satisfies ComponentDoc["examples"]),
  ],
  preview: (
    <Stack direction="horizontal" wrap align="center" gap="sm">
      <Tooltip content="Top tooltip" placement="top">
        <Button size="sm">Top</Button>
      </Tooltip>
      <Tooltip
        content="Right tooltip with wider content area"
        maxWidth={220}
        placement="right"
        size="lg"
      >
        <Button size="sm">Right</Button>
      </Tooltip>
      <Tooltip content="Bottom tooltip" placement="bottom">
        <Button size="sm">Bottom</Button>
      </Tooltip>
    </Stack>
  ),
};

import { Badge, Stack, StackItem } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const stackDoc: ComponentDoc = {
    category: "Layout",
    name: "Stack",
    summary: "Flex-based layout primitive for vertical and horizontal stacking with alignment.",
    description:
      "Stack builds on Box with display=flex and adds direction, alignment, justification, and wrapping. Use it for columns, rows, wrapping groups, and inline rows. It replaces GridraInline and GridraCluster; the old components and their types have been removed. All Box props like padding, surface, and border are inherited.",
    importExample: 'import { Stack } from "@gridra-ui/react";',
    props: [
      { name: "inline", type: "boolean", default: "false", description: "Use inline-flex instead of flex. Set direction separately." },
      { name: "rowGap", type: 'StackProps["gap"]', description: "Independent CSS row-gap, useful for wrapped horizontal rows." },
      { name: "separator", type: "ReactNode", description: "Render between non-empty direct children; fragments are not expanded." },
      { name: "as", type: 'BoxProps["as"]', default: "\"div\"", description: "Semantic HTML element to render." },
      { name: "direction", type: "\"vertical\" | \"horizontal\"", default: "\"vertical\"", description: "Main axis direction." },
      { name: "gap", type: "\"none\" | \"xs\" | \"sm\" | \"md\" | \"lg\"", default: "\"md\"", description: "Gap between children." },
      { name: "align", type: "\"start\" | \"center\" | \"end\" | \"stretch\" | \"baseline\"", default: "\"stretch\"", description: "Cross-axis alignment (align-items)." },
      { name: "justify", type: "\"start\" | \"center\" | \"end\" | \"between\"", default: "\"start\"", description: "Main-axis distribution (justify-content)." },
      { name: "wrap", type: "boolean", default: "false", description: "Allow children to wrap to multiple lines." },
      { name: "reverse", type: "boolean", default: "false", description: "Reverse the order of children along the main axis." },
      { name: "padding", type: "\"none\" | \"xs\" | \"sm\" | \"md\" | \"lg\"", description: "Inherited from Box." },
      { name: "surface", type: "\"none\" | \"surface\" | \"raised\" | \"input\" | \"selected\"", description: "Inherited from Box." },
      { name: "border", type: "\"none\" | \"default\" | \"strong\"", description: "Inherited from Box." },
      { name: "fullWidth", type: "boolean", default: "false", description: "Inherited from Box." },
      { name: "fullHeight", type: "boolean", default: "false", description: "Inherited from Box." }
    ],
    options: [
      "inline / rowGap / separator",
      "as",
      "direction: vertical | horizontal",
      "gap: none | xs | sm | md | lg",
      "align: start | center | end | stretch | baseline",
      "justify: start | center | end | between",
      "wrap",
      "reverse",
      "padding / paddingX / paddingY / surface / border / radius / scroll",
      "fullWidth / fullHeight / minWidthZero / minHeightZero",
      "HTML element attributes"
    ],
    features: [
      "Built on Box with display flex.",
      "Supports direction, alignment, justification, and wrapping.",
      "Inherits Box surface, padding, border, radius, and scroll tokens."
    ],
    examples: [
      {
        title: "Wrapping group (formerly Cluster)",
        code: `<Stack direction="horizontal" wrap align="center" gap="sm" rowGap="md">
  <Badge>One</Badge>
  <Badge>Two</Badge>
</Stack>`
      },
      {
        title: "Inline separators (formerly Inline)",
        code: `<Stack direction="horizontal" inline align="center" gap="sm" separator="/">
  <span>First</span>
  <span>Second</span>
</Stack>`
      },
      {
        title: "Trailing action",
        description: "grow and justify=between need available width. Set fullWidth or constrain the parent.",
        code: `<Stack direction="horizontal" inline align="center" gap="sm" fullWidth>
  <span>Label</span>
  <StackItem grow />
  <Badge>Action</Badge>
</Stack>`
      },
      {
        title: "Vertical stack",
        code: `<Stack gap="sm" padding="sm" surface="raised" border="default">
  <Badge size="sm">One</Badge>
  <Badge size="sm">Two</Badge>
</Stack>`
      },
      {
        title: "Horizontal with justify between",
        code: `<Stack direction="horizontal" gap="md" justify="between" padding="sm" surface="input">
  <Badge size="sm">Left</Badge>
  <Badge size="sm">Right</Badge>
</Stack>`
      },
      {
        title: "Centered alignment",
        code: `<Stack align="center" justify="center" fullHeight>
  <Badge>Centered</Badge>
</Stack>`
      }
    ],
    preview: (
      <div className="docs-inline-preview">
        <Stack direction="horizontal" wrap align="center" gap="sm" rowGap="md">
          <Badge>Wrapping</Badge><Badge>Group</Badge>
        </Stack>
        <Stack direction="horizontal" inline align="center" gap="sm" separator="/">
          <span>First</span><span>Second</span>
        </Stack>
        <Stack direction="horizontal" inline align="center" gap="sm" fullWidth>
          <span>Label</span><StackItem grow /><Badge>Action</Badge>
        </Stack>
        <Stack border="default" gap="sm" padding="sm" surface="raised">
          <Badge size="sm">One</Badge>
          <Badge size="sm">Two</Badge>
        </Stack>
        <Stack direction="horizontal" gap="md" justify="between" padding="sm" surface="input" wrap>
          <Badge size="sm">A</Badge>
          <Badge size="sm">B</Badge>
        </Stack>
      </div>
    )
  };

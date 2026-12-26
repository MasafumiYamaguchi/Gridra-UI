import { Badge, Box, SplitPane } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const splitPaneDoc: ComponentDoc = {
  notes:
    "Behavior is provided by useSplitPane from @gridra-ui/headless. Use the same state and semantic bindings with your own DOM and CSS. Gridra visual variants and theme integration remain in @gridra-ui/react.",
  category: "Layout",
  name: "SplitPane",
  summary:
    "Two- or three-pane layout primitive with draggable separator and controlled/uncontrolled sizing.",
  description:
    "SplitPane provides a two- or three-pane split layout with draggable separators. Give the container a definite height. Two children use size/defaultSize; three children use sizes/defaultSizes. Controlled examples must pass the updated state back to the component. It supports horizontal and vertical orientation, controlled or uncontrolled size, and percent-based min/max constraints. Use it for editor shells, inspector splits, and resizable work areas.",
  importExample:
    'import { useState } from "react";\nimport { SplitPane } from "@gridra-ui/react";',
  props: [
    {
      name: "orientation",
      type: '"horizontal" | "vertical"',
      default: '"horizontal"',
      description: "Split direction.",
    },
    {
      name: "size",
      type: "number",
      description: "Controlled primary pane size in percent (0-100).",
    },
    {
      name: "defaultSize",
      type: "number",
      default: "50",
      description: "Uncontrolled initial primary pane size in percent.",
    },
    {
      name: "sizes",
      type: "number[]",
      description:
        "Controlled sizes for three panes; provide at least three entries. Ratios are normalized to 100%.",
    },
    {
      name: "defaultSizes",
      type: "number[]",
      description:
        "Initial three-pane ratios; defaults to [30, 40, 30]. Read only on mount.",
    },
    {
      name: "minSize",
      type: "number",
      default: "10",
      description:
        "Minimum primary size for two panes; lower bound for every pane with three panes. Limits that cannot total 100% split the panes evenly.",
    },
    {
      name: "maxSize",
      type: "number",
      default: "90",
      description:
        "Maximum primary size for two panes; upper bound for every pane with three panes.",
    },
    {
      name: "onSizeChange",
      type: "(next, previous) => void",
      description: "Called when pane size changes.",
    },
    {
      name: "onSizesChange",
      type: "(next, previous) => void",
      description:
        "Called with (next, previous) normalized ratios. Equivalent updates are not emitted.",
    },
    {
      name: "children",
      type: "ReactNode",
      description:
        "Two or three panes. Missing panes are empty; children after the third are ignored.",
    },
  ],
  options: [
    "orientation: horizontal | vertical",
    "size / defaultSize",
    "sizes / defaultSizes",
    "minSize / maxSize",
    "onSizeChange / onSizesChange",
    "HTML div attributes",
  ],
  features: [
    "Draggable separator with pointer capture.",
    "Focus a separator with Tab; arrows resize by 2 percentage points, Home/End move to the allowed limits.",
    "Controlled and uncontrolled sizing with percent constraints.",
    "Supports two-pane and three-pane layouts with backward compatibility.",
  ],
  examples: [
    {
      title: "Custom markup with headless hook",
      code: 'import { useSplitPane } from "@gridra-ui/headless";\n\nexport default function Example() {\n  const split=useSplitPane({defaultSize:50});\n  return <section {...split.getContainerProps()}><output>First pane {split.effectiveSizes[0]}%</output><div {...split.getSeparatorProps(0)} aria-label="Custom separator" /></section>;\n}',
    },
    ...([
      {
        title: "Horizontal split",
        code: `<SplitPane defaultSize={60} minSize={20} maxSize={80}>
  <Box padding="sm" surface="input">Pane A</Box>
  <Box padding="sm" surface="input">Pane B</Box>
</SplitPane>`,
      },
      {
        title: "Vertical controlled split",
        code: `const [size, setSize] = useState(50);

<SplitPane orientation="vertical" size={size} onSizeChange={setSize}>
  <Box padding="sm" surface="input">Top</Box>
  <Box padding="sm" surface="input">Bottom</Box>
</SplitPane>`,
      },
      {
        title: "Three-pane controlled split",
        code: `const [sizes, setSizes] = useState([30, 40, 30]);

<SplitPane sizes={sizes} onSizesChange={setSizes}>
  <Box padding="sm" surface="input">Pane A</Box>
  <Box padding="sm" surface="input">Pane B</Box>
  <Box padding="sm" surface="input">Pane C</Box>
</SplitPane>`,
      },
    ] satisfies ComponentDoc["examples"]),
  ],
  preview: (
    <div className="docs-inline-preview" style={{ height: 170 }}>
      <SplitPane defaultSizes={[28, 42, 30]} minSize={15} maxSize={85}>
        <Box padding="sm" surface="input">
          <Badge size="sm">Pane A</Badge>
        </Box>
        <Box padding="sm" surface="input">
          <Badge size="sm" tone="accent">
            Pane B
          </Badge>
        </Box>
        <Box padding="sm" surface="input">
          <Badge size="sm">Pane C</Badge>
        </Box>
      </SplitPane>
    </div>
  ),
};

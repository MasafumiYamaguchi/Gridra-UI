import { Stack, Stat } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const statDoc: ComponentDoc = {
  category: "Display",
  name: "Stat",
  summary: "Single metric display with label and supporting description.",
  description:
    "Stat displays a single numeric or textual value with optional label and description. It does not announce updates or add status semantics by default.",
  importExample: 'import { Stat } from "@gridra-ui/react";',
  props: [
    { name: "value", type: "ReactNode", required: true, description: "Primary metric value." },
    { name: "label", type: "ReactNode", description: "Optional label above the value." },
    { name: "description", type: "ReactNode", description: "Optional supporting text." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Value size." },
    { name: "tone", type: '"neutral" | "accent" | "info" | "success" | "warning" | "danger"', default: '"neutral"', description: "Value tone." },
    { name: "align", type: '"start" | "center" | "end"', default: '"start"', description: "Text alignment." },
  ],
  options: [
    "value, label, description slots",
    "size: sm | md | lg",
    "tone: neutral | accent | info | success | warning | danger",
    "align: start | center | end",
    "HTML div attributes",
  ],
  features: [
    "Designed for one metric per component.",
    "Uses brand monospace styling for the value.",
    "No live region or status role unless supplied by the consumer.",
  ],
  usage:
    "Use Stat in dashboards, cards, and inspector summaries where a single value should stand out from surrounding text.",
  avoid:
    "Avoid using Stat as a realtime announcement surface. Add explicit live-region behavior in the parent if updates must be announced.",
  accessibility:
    "Stat renders a div with no default role. Add aria-label when the visible label/value pairing is not enough in context.",
  examples: [
    {
      title: "Metric row",
      code: `<Stack direction="horizontal" wrap gap="lg">
  <Stat label="Nodes" value="128" description="+12 since last run" />
  <Stat label="Selected" value="4" tone="accent" />
  <Stat label="Queued" value="7" tone="info" />
  <Stat label="Passed" value="121" tone="success" />
  <Stat label="Stale" value="3" tone="warning" />
  <Stat label="Failed" value="1" tone="danger" />
</Stack>`,
    },
  ],
  preview: (
    <Stack direction="horizontal" inline wrap align="center" gap="lg">
      <Stat label="Nodes" value="128" description="+12" tone="accent" />
      <Stat label="Edges" value="342" description="Stable" />
      <Stat label="Queued" value="7" tone="info" />
      <Stat label="Passed" value="121" tone="success" />
      <Stat label="Stale" value="3" tone="warning" />
      <Stat label="Errors" value="0" description="No failures" />
      <Stat label="Failed" value="1" tone="danger" />
    </Stack>
  ),
};

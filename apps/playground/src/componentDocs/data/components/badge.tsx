import { Badge, Stack } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const badgeDoc: ComponentDoc = {
    category: "Display",
    name: "Badge",
    summary: "Small status or metadata chip.",
    description:
      "Badge is a compact inline chip for statuses, tags, and metadata. Use the solid variant for compact uppercase statuses, or outline for case-preserving metadata labels. GridraTag has been removed; use the outline variant for metadata labels.",
    importExample: 'import { Badge } from "@gridra-ui/react";',
    props: [
      { name: "variant", type: '"solid" | "outline"', default: '"solid"', description: "Solid uppercase status badge or outline metadata label (replaces GridraTag)." },
      { name: "tone", type: '"neutral" | "accent" | "info" | "success" | "warning" | "danger"', default: '"neutral"', description: "Color tone." },
      { name: "size", type: "\"sm\" | \"md\"", default: "\"md\"", description: "Badge size." },
      { name: "shape", type: "\"square\" | \"rounded\" | \"pill\"", default: "\"square\"", description: "Border radius shape." },
      { name: "children", type: "ReactNode", description: "Badge text." },
      { name: "className", type: "string", description: "Additional CSS classes." }
    ],
    options: [
      "variant: solid | outline",
      "tone: neutral | accent | info | success | warning | danger",
      "size: sm | md",
      "shape: square | rounded | pill",
      "children",
      "HTML span attributes"
    ],
    features: [
      "Supports neutral, accent, info, success, warning, and danger tones.",
      "Supports square, rounded, and pill shapes.",
      "Uses compact uppercase typography."
    ],
    examples: [
      {
        title: "Metadata labels (formerly GridraTag)",
        code: `<Badge variant="outline">Production</Badge>
<Badge variant="outline" tone="success" size="sm">Healthy</Badge>`
      },
      {
        title: "Tones",
        code: `<Badge>Neutral</Badge>
<Badge tone="accent">Accent</Badge>
<Badge tone="info">Info</Badge>
<Badge tone="success">Success</Badge>
<Badge tone="warning">Warning</Badge>
<Badge tone="danger">Danger</Badge>`
      },
      {
        title: "Shapes",
        code: `<Badge shape="pill" size="sm" tone="success">Success</Badge>
<Badge shape="rounded" tone="warning">Warning</Badge>
<Badge tone="danger">Danger</Badge>`
      }
    ],
    preview: (
      <Stack gap="sm">
        <Stack direction="horizontal" inline align="center" gap="sm">
          <Badge variant="outline">Production</Badge>
          <Badge variant="outline" tone="success" size="sm">Healthy</Badge>
        </Stack>
        <Stack direction="horizontal" inline wrap align="center" gap="sm">
          <Badge>Neutral</Badge>
          <Badge tone="accent">Accent</Badge>
          <Badge tone="info">Info</Badge>
          <Badge tone="success">Success</Badge>
          <Badge tone="warning">Warning</Badge>
          <Badge tone="danger">Danger</Badge>
        </Stack>
        <Stack direction="horizontal" inline align="center" gap="sm">
          <Badge size="sm">Small</Badge>
          <Badge shape="pill">Pill</Badge>
          <Badge shape="pill" size="sm">Pill Small</Badge>
        </Stack>
      </Stack>
    )
  };

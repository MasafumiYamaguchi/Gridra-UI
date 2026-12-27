import { Card, Stack, Kbd, Badge } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const cardDoc: ComponentDoc = {
  category: "Display",
  name: "Card",
  summary: "Static content surface with header, body, media, action, and footer slots.",
  description:
    "Card is a display-first container for related content. It provides visual framing and slots, but does not own selection, expansion, or click behavior.",
  importExample: 'import { Card } from "@gridra-ui/react";',
  props: [
    { name: "title", type: "ReactNode", description: "Optional title slot." },
    { name: "headingLevel", type: "1 | 2 | 3 | 4 | 5 | 6", description: "Renders the title as h1–h6 so it appears in the page outline. Set it when the title is a section heading; leave it out otherwise and the title stays a div." },
    { name: "description", type: "ReactNode", description: "Optional supporting text." },
    { name: "media", type: "ReactNode", description: "Optional leading media slot." },
    { name: "actions", type: "ReactNode", description: "Optional trailing header actions." },
    { name: "footer", type: "ReactNode", description: "Optional footer content." },
    { name: "padding", type: '"sm" | "md" | "lg"', default: '"md"', description: "Inner spacing." },
    { name: "surface", type: '"surface" | "raised" | "input"', default: '"surface"', description: "Background treatment." },
  ],
  options: [
    "title, description, media, actions, footer slots",
    "padding: sm | md | lg",
    "surface: surface | raised | input",
    "HTML div attributes",
  ],
  features: [
    "Composes static content without adding interaction semantics.",
    "Uses existing surface, border, spacing, and typography tokens.",
    "Header actions are only a layout slot; consumers provide any controls.",
  ],
  usage:
    "Use Card for compact summaries, metadata panels, and grouped display content in dense application surfaces.",
  avoid:
    "Avoid using Card as a clickable card primitive. Add explicit controls in the actions or body slot when interaction is needed.",
  accessibility:
    "Card renders a div and does not add roles by default. Add aria-label, aria-labelledby, or a semantic wrapper when the surrounding document structure needs one.",
  examples: [
    {
      title: "Summary card",
      code: `<Card
  title="Pipeline"
  headingLevel={3}
  description="Last run completed"
  footer="Updated 2m ago"
>
  <Badge variant="outline" tone="success">Healthy</Badge>
</Card>`,
    },
  ],
  preview: (
    <Card
      actions={<Kbd size="sm">R</Kbd>}
      description="Display-only health summary"
      footer="Updated 2m ago"
      title="Pipeline"
      surface="raised"
    >
      <Stack gap="sm">
        <Stack direction="horizontal" inline align="center" gap="sm">
          <Badge variant="outline" tone="success">Healthy</Badge>
          <Badge variant="outline">Batch 1</Badge>
        </Stack>
        <span>24 nodes processed with no failed edges.</span>
      </Stack>
    </Card>
  ),
};

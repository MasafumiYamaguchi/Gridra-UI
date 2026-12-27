import { Badge, Label, Panel } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const panelDoc: ComponentDoc = {
    category: "Core",
    name: "Panel",
    summary: "Dense side panel container with optional title and actions.",
    description:
      "Panel is a dense sidebar container with a header (title + actions) and a scrollable body. It uses theme tokens and can be placed in any application layout.",
    importExample: 'import { Panel } from "@gridra-ui/react";',
    props: [
      { name: "title", type: "ReactNode", description: "Panel title rendered as a heading." },
      { name: "headingLevel", type: "1 | 2 | 3 | 4 | 5 | 6", default: "2", description: "Heading element (h1–h6) of the title. Change it to fit the page outline." },
      { name: "actions", type: "ReactNode", description: "Actions or other header content rendered next to the title." },
      { name: "children", type: "ReactNode", description: "Body content." },
      { name: "className", type: "string", description: "Additional CSS classes." }
    ],
    options: ["title", "headingLevel", "actions", "HTML aside attributes"],
    features: ["Provides header and scrollable body regions.", "Uses panel width tokens from the theme."],
    examples: [
      {
        title: "Panel with header",
        code: `<Panel title="Tools" actions={<Badge>PRO</Badge>}>
  <Label>Body content</Label>
</Panel>`
      }
    ],
    preview: (
      <div className="docs-panel-preview">
        <Panel title="Panel" actions={<Badge>Tools</Badge>}>
          <Label>Body</Label>
        </Panel>
      </div>
    )
  };

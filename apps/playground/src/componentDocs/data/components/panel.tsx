import { Badge, Label, Panel } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const panelDoc: ComponentDoc = {
    category: "Core",
    name: "Panel",
    summary: "Dense side panel container with optional heading and header action.",
    description:
      "Panel is a dense sidebar container with a header (title + actions) and a scrollable body. It uses theme tokens and can be placed in any application layout.",
    importExample: 'import { Panel } from "@gridra-ui/react";',
    props: [
      { name: "heading", type: "ReactNode", description: "Panel title rendered as an h2." },
      { name: "header", type: "ReactNode", description: "Additional header content rendered next to the heading." },
      { name: "position", type: "\"left\" | \"right\"", default: "\"left\"", description: "Panel position class modifier." },
      { name: "children", type: "ReactNode", description: "Body content." },
      { name: "className", type: "string", description: "Additional CSS classes." }
    ],
    options: ["heading", "header", "position: left | right", "HTML aside attributes"],
    features: ["Provides header and scrollable body regions.", "Uses panel width tokens from the theme."],
    examples: [
      {
        title: "Panel with header",
        code: `<Panel heading="Tools" header={<Badge>PRO</Badge>}>
  <Label>Body content</Label>
</Panel>`
      }
    ],
    preview: (
      <div className="docs-panel-preview">
        <Panel heading="Panel" header={<Badge>Tools</Badge>}>
          <Label>Body</Label>
        </Panel>
      </div>
    )
  };

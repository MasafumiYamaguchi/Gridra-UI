import { Label } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const labelDoc: ComponentDoc = {
    category: "Display",
    name: "Label",
    summary: "Standalone label typography primitive.",
    description:
      "Label renders a styled label element that matches the Gridra uppercase panel typography. Use it to label controls or as a section header.",
    importExample: 'import { Label } from "@gridra-ui/react";',
    props: [
      { name: "htmlFor", type: "string", description: "ID of the associated form control." },
      { name: "children", type: "ReactNode", description: "Label text." },
      { name: "className", type: "string", description: "Additional CSS classes." }
    ],
    options: ["htmlFor", "children", "All label attributes"],
    features: ["Matches Gridra uppercase panel typography.", "Can label native or custom controls."],
    examples: [
      {
        title: "Basic label",
        code: `<Label>Properties</Label>`
      }
    ],
    preview: <Label>Properties</Label>
  };

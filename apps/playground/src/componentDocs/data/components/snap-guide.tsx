import { SnapGuides } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const snapGuideDoc: ComponentDoc = {
    category: "Core",
    name: "SnapGuide",
    summary: "Alignment guide for drag and resize interactions.",
    description:
      "SnapGuide renders thin alignment lines during drag and resize interactions. It supports both absolute pixel positioning and grid cells. SnapGuides is a helper that renders multiple guides.",
    importExample: 'import { SnapGuide, SnapGuides } from "@gridra-ui/react";',
    props: [
      { name: "orientation", type: "\"vertical\" | \"horizontal\"", default: "\"vertical\"", description: "Line direction." },
      { name: "position", type: "number", description: "Pixel coordinate for absolute positioning." },
      { name: "start", type: "number", default: "0", description: "Start offset in pixels." },
      { name: "end", type: "number", description: "End offset in pixels." },
      { name: "cell", type: "Partial<Cell>", description: "Grid-based position. A vertical guide can be placed with column only, a horizontal guide with row only. Spans default to 1, so set rowSpan or columnSpan to make the line longer." },
      { name: "className", type: "string", description: "Additional CSS classes." }
    ],
    options: [
      "orientation: vertical | horizontal",
      "position",
      "cell",
      "SnapGuides guides[] helper",
      "HTML div attributes"
    ],
    features: [
      "Can render from pixel coordinates.",
      "Can render from a grid cell.",
      "SnapGuides renders multiple guides without changing the single-guide primitive."
    ],
    examples: [
      {
        title: "Multiple guides",
        code: `<SnapGuides
  guides={[
    { end: 72, orientation: "vertical", position: 48 },
    { end: 120, orientation: "horizontal", position: 36 }
  ]}
/>`
      }
    ],
    preview: (
      <div className="docs-guide-preview">
        <SnapGuides
          guides={[
            { end: 72, orientation: "vertical", position: 48 },
            { end: 120, orientation: "horizontal", position: 36 }
          ]}
        />
      </div>
    )
  };

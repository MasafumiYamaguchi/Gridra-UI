import { SelectionBox } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const selectionBoxDoc: ComponentDoc = {
    category: "Core",
    name: "SelectionBox",
    summary: "Visual selection rectangle for drag selection or explicit placement.",
    description:
      "SelectionBox renders a visual selection frame. It can be positioned using pixel coordinates (rect) or grid placement coordinates. It is used internally by useCanvas during range selection, but can also be used directly for custom overlays.",
    importExample: 'import { SelectionBox } from "@gridra-ui/react";',
    props: [
      { name: "rect", type: "Rect", description: "Pixel-based position { x, y, width, height }." },
      { name: "placement", type: "SelectionBoxPlacement", description: "Grid-based position { column, row, columnSpan, rowSpan }." },
      { name: "visible", type: "boolean", default: "true", description: "Toggle visibility." },
      { name: "className", type: "string", description: "Additional CSS classes." },
      { name: "style", type: "CSSProperties", description: "Inline styles." }
    ],
    options: ["rect", "placement", "visible", "HTML div attributes"],
    features: ["Supports pixel rect placement.", "Supports grid placement for canvas overlays."],
    examples: [
      {
        title: "Pixel rect",
        code: `<SelectionBox rect={{ x: 8, y: 8, width: 120, height: 48 }} />`
      },
      {
        title: "Grid placement",
        code: `<SelectionBox placement={{ column: 1, row: 1, columnSpan: 2, rowSpan: 1 }} />`
      }
    ],
    preview: <SelectionBox rect={{ x: 8, y: 8, width: 120, height: 48 }} />
  };

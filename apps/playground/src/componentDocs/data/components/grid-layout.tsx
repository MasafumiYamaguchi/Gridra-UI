import { Badge, GridLayout } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const gridLayoutDoc: ComponentDoc = {
    category: "Layout",
    name: "GridLayout",
    summary: "CSS grid layout primitive for card grids and form columns.",
    description:
      "GridLayout is a CSS grid layout primitive built on Box with display=grid. It supports auto-fit columns with a minimum width, fixed column counts, and independent row/column gaps. Use it for settings cards, form columns, or any content that benefits from a stable grid container.",
    importExample: 'import { GridLayout } from "@gridra-ui/react";',
    props: [
      { name: "as", type: 'BoxProps["as"]', default: "\"div\"", description: "Semantic HTML element to render." },
      { name: "columns", type: "number | \"auto\"", default: "\"auto\"", description: "Number of fixed columns or auto-fit based on minColumnWidth." },
      { name: "minColumnWidth", type: "number | string", default: "\"160px\"", description: "Minimum column width when columns is auto. Numbers are treated as px." },
      { name: "gap", type: "\"none\" | \"xs\" | \"sm\" | \"md\" | \"lg\"", default: "\"md\"", description: "Uniform gap between grid cells." },
      { name: "rowGap", type: "\"none\" | \"xs\" | \"sm\" | \"md\" | \"lg\"", description: "Vertical gap override." },
      { name: "columnGap", type: "\"none\" | \"xs\" | \"sm\" | \"md\" | \"lg\"", description: "Horizontal gap override." },
      { name: "align", type: "\"start\" | \"center\" | \"end\" | \"stretch\"", default: "\"stretch\"", description: "Cross-axis alignment (align-items)." },
      { name: "justify", type: "\"start\" | \"center\" | \"end\" | \"stretch\"", default: "\"stretch\"", description: "Main-axis cell alignment (justify-items)." },
      { name: "padding", type: "\"none\" | \"xs\" | \"sm\" | \"md\" | \"lg\"", description: "Inherited from Box." },
      { name: "paddingX", type: "\"none\" | \"xs\" | \"sm\" | \"md\" | \"lg\"", description: "Inherited from Box." },
      { name: "paddingY", type: "\"none\" | \"xs\" | \"sm\" | \"md\" | \"lg\"", description: "Inherited from Box." },
      { name: "surface", type: "\"none\" | \"surface\" | \"raised\" | \"input\" | \"selected\"", description: "Inherited from Box." },
      { name: "border", type: "\"none\" | \"default\" | \"strong\"", description: "Inherited from Box." },
      { name: "radius", type: "\"none\" | \"sm\" | \"md\"", description: "Inherited from Box." },
      { name: "fullWidth", type: "boolean", default: "false", description: "Inherited from Box." },
      { name: "fullHeight", type: "boolean", default: "false", description: "Inherited from Box." },
      { name: "scroll", type: "\"none\" | \"auto\" | \"x\" | \"y\"", description: "Inherited from Box." },
      { name: "minWidthZero", type: "boolean", default: "false", description: "Inherited from Box." },
      { name: "minHeightZero", type: "boolean", default: "false", description: "Inherited from Box." }
    ],
    options: [
      "as",
      "columns: number | auto",
      "minColumnWidth: number | string",
      "gap: none | xs | sm | md | lg",
      "rowGap / columnGap",
      "align: start | center | end | stretch",
      "justify: start | center | end | stretch",
      "padding / paddingX / paddingY / surface / border / radius / scroll",
      "fullWidth / fullHeight / minWidthZero / minHeightZero",
      "HTML element attributes"
    ],
    features: [
      "Built on Box with display grid.",
      "Supports auto-fit columns with minColumnWidth or fixed column counts.",
      "Independent rowGap and columnGap controls.",
      "Inherits Box surface, padding, border, radius, and scroll tokens."
    ],
    examples: [
      {
        title: "Auto-fit card grid",
        code: `<GridLayout columns="auto" minColumnWidth={200} gap="sm">
  <Badge size="sm">Card A</Badge>
  <Badge size="sm">Card B</Badge>
  <Badge size="sm">Card C</Badge>
</GridLayout>`
      },
      {
        title: "Fixed 2-column form",
        code: `<GridLayout columns={2} gap="md">
  <Badge size="sm">Field 1</Badge>
  <Badge size="sm">Field 2</Badge>
</GridLayout>`
      },
      {
        title: "Independent row and column gaps",
        code: `<GridLayout columns={3} gap="sm" rowGap="lg" columnGap="xs">
  <Badge size="sm">One</Badge>
  <Badge size="sm">Two</Badge>
  <Badge size="sm">Three</Badge>
</GridLayout>`
      }
    ],
    preview: (
      <div className="docs-inline-preview">
        <GridLayout columns="auto" gap="sm" minColumnWidth={120}>
          <Badge size="sm">Card A</Badge>
          <Badge size="sm">Card B</Badge>
          <Badge size="sm">Card C</Badge>
        </GridLayout>
        <GridLayout columns={2} gap="md">
          <Badge size="sm">Field 1</Badge>
          <Badge size="sm">Field 2</Badge>
        </GridLayout>
      </div>
    )
  };

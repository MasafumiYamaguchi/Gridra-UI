import { Slider, Stack } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const sliderDoc: ComponentDoc = {
  notes:
    "Behavior is provided by useSlider from @gridra-ui/headless. Use the same state and semantic bindings with your own DOM and CSS. Gridra visual variants and theme integration remain in @gridra-ui/react.",
  category: "Controls",
  name: "Slider",
  summary: "Range input for numeric values.",
  description:
    "Slider wraps the native range input with Gridra styling. It supports size variants, optional value display, and a custom value formatter. Use defaultValue for an uncontrolled input, or value with onChange for controlled state. onValueChange receives the value as a number; onChange receives the native input event. Supply a label (with Field) or aria-label.",
  importExample: 'import { Slider } from "@gridra-ui/react";',
  props: [
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      default: '"md"',
      description: "Track and thumb size.",
    },
    {
      name: "showValue",
      type: "boolean",
      default: "false",
      description: "Render a value readout next to the slider.",
    },
    {
      name: "formatValue",
      type: "(value: number) => ReactNode",
      description: "Format function for the displayed value.",
    },
    {
      name: "onValueChange",
      type: "(next: number) => void",
      description: "Receives the numeric value, after onChange.",
    },
    {
      name: "onChange",
      type: "ChangeEventHandler<HTMLInputElement>",
      description:
        "Native input change event.",
    },
    {
      name: "min",
      type: "number | string",
      description: "Native range minimum.",
    },
    {
      name: "max",
      type: "number | string",
      description: "Native range maximum.",
    },
    {
      name: "step",
      type: "number | string",
      description: "Native range step.",
    },
    {
      name: "value",
      type: "string | number",
      description: "Controlled value.",
    },
    {
      name: "defaultValue",
      type: "string | number",
      description: "Uncontrolled default value.",
    },
    {
      name: "className",
      type: "string",
      description: "Additional CSS classes.",
    },
  ],
  options: [
    "min",
    "max",
    "step",
    "size: sm | md | lg",
    "showValue",
    "formatValue",
    "onValueChange",
    "value / defaultValue",
    "All range input attributes except type",
  ],
  features: [
    "Uses native range behavior.",
    "Theme renders a square track and thumb.",
    "Can show a formatted current value.",
  ],
  examples: [
    {
      title: "Custom markup with headless hook",
      code: 'import { useSlider } from "@gridra-ui/headless";\n\nexport default function Example() {\n  const slider=useSlider({defaultValue:25,"aria-label":"Custom slider"});\n  return <section><input {...slider.inputProps}/><output>{slider.displayNumericValue}</output></section>;\n}',
    },
    ...([
      {
        title: "Slider with value",
        code: `<Slider
  aria-label="Opacity"
  defaultValue="72"
  max={100}
  min={0}
  showValue
  size="lg"
  formatValue={(value) => \`\${value}%\`}
/>`,
      },
    ] satisfies ComponentDoc["examples"]),
  ],
  preview: (
    <Stack gap="sm">
      <Slider aria-label="Default" defaultValue="50" max={100} min={0} />
      <Slider
        aria-label="Small"
        defaultValue="40"
        max={100}
        min={0}
        size="sm"
      />
      <Slider
        aria-label="Large"
        defaultValue="60"
        max={100}
        min={0}
        size="lg"
      />
      <Slider
        aria-label="With value"
        defaultValue="75"
        max={100}
        min={0}
        showValue
        formatValue={(value) => `${value}%`}
      />
    </Stack>
  ),
};

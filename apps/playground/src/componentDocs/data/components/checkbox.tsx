import { Checkbox } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const checkboxDoc: ComponentDoc = {
  notes:
    "Behavior is provided by useCheckbox from @gridra-ui/headless. Use the same state and semantic bindings with your own DOM and CSS. Gridra visual variants and theme integration remain in @gridra-ui/react.",
  category: "Controls",
  name: "Checkbox",
  summary: "Checkbox with optional inline label.",
  description:
    "Checkbox wraps a native checkbox input with a custom square mark, label, and description. It preserves native form semantics and supports size variants and invalid states.",
  importExample: 'import { Checkbox } from "@gridra-ui/react";',
  props: [
    {
      name: "label",
      type: "ReactNode",
      description: "Label shown next to the checkbox.",
    },
    {
      name: "description",
      type: "ReactNode",
      description: "Descriptive helper text shown below the label.",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      default: '"md"',
      description: "Control and text size.",
    },
    {
      name: "invalid",
      type: "boolean",
      default: "false",
      description: "Applies invalid styling.",
    },
    {
      name: "checked",
      type: "boolean",
      description: "Controlled checked state.",
    },
    {
      name: "defaultChecked",
      type: "boolean",
      description: "Uncontrolled default checked state.",
    },
    {
      name: "onCheckedChange",
      type: "(next: boolean) => void",
      description: "Receives only the checked state, after onChange.",
    },
    {
      name: "disabled",
      type: "boolean",
      description: "Native disabled attribute.",
    },
    {
      name: "className",
      type: "string",
      description: "Additional CSS classes.",
    },
  ],
  options: [
    "label",
    "description",
    "size: sm | md | lg",
    "invalid",
    "checked / defaultChecked",
    "onCheckedChange",
    "disabled",
    "All checkbox input attributes except type",
  ],
  features: [
    "Keeps native checkbox semantics.",
    "Uses a custom square mark.",
    "Can show descriptive helper text.",
  ],
  examples: [
    {
      title: "Custom markup with headless hook",
      code: 'import { useCheckbox } from "@gridra-ui/headless";\n\nexport default function Example() {\n  const control=useCheckbox({hasDescription:true});\n  return <section><label><input {...control.inputProps}/>Custom checkbox</label><p {...control.descriptionProps}>Custom description</p></section>;\n}',
    },
    ...([
      {
        title: "With label and description",
        code: `<Checkbox
  defaultChecked
  description="Aligns nodes to the grid"
  label="Snap"
  size="lg"
/>`,
      },
    ] satisfies ComponentDoc["examples"]),
  ],
  preview: (
    <Checkbox
      defaultChecked
      description="Aligns nodes to the grid"
      label="Snap"
      size="lg"
    />
  ),
};

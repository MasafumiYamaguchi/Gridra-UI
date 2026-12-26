import { Input } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const inputDoc: ComponentDoc = {
  notes:
    "Input renders a native input and keeps its editing behavior. For custom markup, use useField from @gridra-ui/headless to connect your own label and input. Gridra visual variants and theme integration remain in @gridra-ui/react.",
  category: "Controls",
  name: "Input",
  summary: "Text-like input styled with Gridra tokens.",
  description:
    "Input is a wrapper around the native input element. It adds size variants, invalid styling, and maps the invalid prop to aria-invalid. Use the optional label for a simple labeled input; use Field when you also need hint/error content or horizontal field layout. All standard input attributes are forwarded.",
  importExample: 'import { Input } from "@gridra-ui/react";',
  props: [
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      default: '"md"',
      description: "Input height and font size.",
    },
    {
      name: "invalid",
      type: "boolean",
      default: "false",
      description: "Applies invalid border styling and sets aria-invalid.",
    },
    {
      name: "label",
      type: "ReactNode",
      description:
        "Optional visible label. The input is rendered inside Field when provided.",
    },
    {
      name: "type",
      type: "string",
      default: '"text"',
      description: "Native input type.",
    },
    { name: "value", type: "string", description: "Controlled value." },
    {
      name: "defaultValue",
      type: "string",
      description: "Uncontrolled default value.",
    },
    {
      name: "className",
      type: "string",
      description: "Additional CSS classes.",
    },
  ],
  options: [
    "type",
    "size: sm | md | lg",
    "label",
    "invalid",
    "aria-invalid",
    "value / defaultValue",
    "All input attributes",
  ],
  features: [
    "Defaults type to text.",
    "Invalid prop maps to aria-invalid unless explicitly overridden.",
    "Optional label is associated with the input automatically.",
  ],
  examples: [
    {
      title: "Custom markup with headless hook",
      code: 'import { useField } from "@gridra-ui/headless";\n\nexport default function Example() {\n  const field=useField();\n  return <section><label {...field.labelProps}>Custom input</label><input {...field.controlBindings}/></section>;\n}',
    },
    ...([
      {
        title: "Sizes",
        code: `<Input aria-label="Small" defaultValue="Small" size="sm" />
<Input aria-label="Default" defaultValue="Default" />
<Input aria-label="Large" defaultValue="Large" size="lg" />`,
      },
      {
        title: "Invalid state",
        code: `<Input aria-label="Invalid" defaultValue="Invalid" invalid size="lg" />`,
      },
      {
        title: "Labeled input",
        code: `<Input label="Project name" placeholder="Untitled" />`,
      },
    ] satisfies ComponentDoc["examples"]),
  ],
  preview: (
    <div className="docs-form-preview">
      <Input aria-label="Small name" defaultValue="Small" size="sm" />
      <Input
        aria-label="Invalid name"
        defaultValue="Invalid"
        invalid
        size="lg"
      />
    </div>
  ),
};

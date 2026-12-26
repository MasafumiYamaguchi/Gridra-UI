import { Field, Input, Stack } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const fieldDoc: ComponentDoc = {
  notes:
    "Behavior is provided by useField from @gridra-ui/headless. Use the same state and semantic bindings with your own DOM and CSS. Gridra visual variants and theme integration remain in @gridra-ui/react.",
  category: "Controls",
  name: "Field",
  summary: "Label, control, hint, and error wrapper.",
  description:
    "Field wraps a form control with a label, hint, and error message. Use the control slot to automatically connect label and description IDs and inherit disabled, required, and invalid state. Explicit control props take precedence. The children API remains a manual composition escape hatch for existing code and complex controls.",
  importExample: 'import { Field } from "@gridra-ui/react";',
  props: [
    {
      name: "control",
      type: "ReactElement",
      description:
        "Recommended single control. Automatically receives ID, label association, descriptions, and field state. Takes precedence over children when supplied.",
    },
    {
      name: "label",
      type: "ReactNode",
      required: true,
      description: "Field label text.",
    },
    {
      name: "htmlFor",
      type: "string",
      description: "ID of the associated form control.",
    },
    {
      name: "hint",
      type: "ReactNode",
      description: "Helper text shown below the control.",
    },
    {
      name: "hintId",
      type: "string",
      description: "ID for the hint element (for aria-describedby).",
    },
    {
      name: "error",
      type: "ReactNode",
      description: "Error message. Replaces hint when present.",
    },
    {
      name: "errorId",
      type: "string",
      description: "ID for the error element (for aria-describedby).",
    },
    {
      name: "required",
      type: "boolean",
      default: "false",
      description: "Adds a required indicator.",
    },
    {
      name: "disabled",
      type: "boolean",
      default: "false",
      description: "Applies disabled styling.",
    },
    {
      name: "orientation",
      type: '"vertical" | "horizontal"',
      default: '"vertical"',
      description: "Layout direction.",
    },
    { name: "children", type: "ReactNode", description: "The form control." },
    {
      name: "className",
      type: "string",
      description: "Additional CSS classes.",
    },
  ],
  options: [
    "control (recommended) / children (manual composition)",
    "label",
    "htmlFor",
    "hint / hintId",
    "error / errorId",
    "required",
    "disabled",
    "orientation: vertical | horizontal",
    "children",
    "HTML div attributes",
  ],
  features: [
    "Associates label with a control.",
    "Shows error instead of hint when both are present.",
    "Can expose hint and error ids for aria-describedby wiring.",
    "Supports required, disabled, and horizontal layout styling.",
  ],
  examples: [
    {
      title: "Custom markup with headless hook",
      code: 'import { useField } from "@gridra-ui/headless";\n\nexport default function Example() {\n  const field=useField({hasHint:true,required:true});\n  return <section><label {...field.labelProps}>Custom field</label><input {...field.controlBindings}/><p {...field.hintProps}>A helpful description</p></section>;\n}',
    },
    ...([
      {
        title: "Automatic label and state wiring",
        code: `<Field label="Name" required error="Required" control={<Input />} />
<Field label="Columns" hint="1 to 24" control={<Input type="number" defaultValue="12" />} />`,
      },
      {
        title: "Vertical field with hint",
        code: `<Field hint="1 to 24" htmlFor="columns" label="Columns" required>
  <Input id="columns" defaultValue="12" size="sm" />
</Field>`,
      },
      {
        title: "Horizontal field with error",
        code: `<Field error="Required" htmlFor="name" label="Name">
  <Input id="name" invalid />
</Field>`,
      },
    ] satisfies ComponentDoc["examples"]),
  ],
  preview: (
    <Stack gap="sm">
      <Field
        label="Automatic wiring"
        hint="IDs and descriptions are connected automatically"
        required
        control={<Input defaultValue="Value" />}
      />
      <Field
        hint="Normal hint text"
        htmlFor="docs-field-normal"
        label="Normal"
      >
        <Input id="docs-field-normal" defaultValue="Value" size="sm" />
      </Field>
      <Field
        error="Invalid value"
        htmlFor="docs-field-invalid"
        label="Invalid"
      >
        <Input id="docs-field-invalid" invalid size="sm" />
      </Field>
      <Field htmlFor="docs-field-disabled" label="Disabled">
        <Input
          id="docs-field-disabled"
          defaultValue="Read only"
          disabled
          size="sm"
        />
      </Field>
      <Field htmlFor="docs-field-required" label="Required" required>
        <Input id="docs-field-required" size="sm" />
      </Field>
    </Stack>
  ),
};

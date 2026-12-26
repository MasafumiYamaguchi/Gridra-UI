import { Checkbox, Field, Input, Stack } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const fieldDoc: ComponentDoc = {
  notes:
    "Behavior is provided by useField from @gridra-ui/headless. Use the same state and semantic bindings with your own DOM and CSS. Gridra visual variants and theme integration remain in @gridra-ui/react.",
  category: "Controls",
  name: "Field",
  summary: "Label, control, description, and error wrapper.",
  description:
    "Field wraps a form control with a label, description, and error message. Put one Gridra control (Input, Textarea, Select, Checkbox, Radio, Switch, or Slider) anywhere inside and the label, description or error, required, disabled, and invalid state are connected automatically, with no IDs to manage. Values written on the control itself take precedence. With two or more controls, or when htmlFor is set, only the control whose id equals htmlFor is linked. If a second control can appear later (such as an \"Other\" text box), set htmlFor and id from the start so the first one stays linked. The Field's disabled state applies to every control inside. For a non-Gridra control, set htmlFor to its id; it can point aria-describedby at `${htmlFor}-field-description` or `${htmlFor}-error`. Controls inside Dialog, Popover, or HoverCard content are not linked to an outer Field. A group of radios needs its own role=\"radiogroup\" with a name, because a Field label names only one control.",
  importExample: 'import { Field } from "@gridra-ui/react";',
  props: [
    {
      name: "children",
      type: "ReactNode",
      description:
        "The control. A single Gridra control is linked automatically, even when wrapped in a layout such as Stack.",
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
      description:
        "id of the control to link. Needed for non-Gridra controls, or to choose one of several controls.",
    },
    {
      name: "description",
      type: "ReactNode",
      description: "Helper text shown below the control.",
    },
    {
      name: "error",
      type: "ReactNode",
      description: "Error message. Replaces the description and marks the control invalid.",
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
      description: "Disables every Gridra control inside and applies disabled styling.",
    },
    {
      name: "orientation",
      type: '"vertical" | "horizontal"',
      default: '"vertical"',
      description: "Layout direction.",
    },
    {
      name: "className",
      type: "string",
      description: "Additional CSS classes.",
    },
  ],
  options: [
    "children",
    "label",
    "description",
    "error",
    "htmlFor",
    "required",
    "disabled",
    "orientation: vertical | horizontal",
    "HTML div attributes",
  ],
  features: [
    "Associates the label with the control without manual IDs.",
    "Shows the error instead of the description when both are present.",
    "Connects the description or error through aria-describedby.",
    "Supports required, disabled, and horizontal layout styling.",
  ],
  examples: [
    {
      title: "Custom markup with headless hook",
      code: 'import { useField } from "@gridra-ui/headless";\n\nexport default function Example() {\n  const field=useField({hasDescription:true,required:true});\n  return <section><label {...field.labelProps}>Custom field</label><input {...field.controlBindings}/><p {...field.descriptionProps}>A helpful description</p></section>;\n}',
    },
    ...([
      {
        title: "Automatic label and state wiring",
        code: `<Field label="Name" required error="Required">
  <Input />
</Field>
<Field label="Columns" description="1 to 24">
  <Input type="number" defaultValue="12" />
</Field>`,
      },
      {
        title: "Vertical field with description",
        code: `<Field description="1 to 24" label="Columns" required>
  <Input defaultValue="12" size="sm" />
</Field>`,
      },
      {
        title: "Horizontal field with error",
        code: `<Field orientation="horizontal" error="Required" label="Name">
  <Input invalid />
</Field>`,
      },
      {
        title: "Several controls",
        code: `<Field label="Email" htmlFor="contact-email" description="Linked by htmlFor">
  <Stack gap="xs">
    <Input id="contact-email" type="email" />
    <Checkbox label="Send me updates" />
  </Stack>
</Field>
<Stack role="radiogroup" aria-label="Density" gap="xs">
  <Radio name="density" label="Compact" defaultChecked />
  <Radio name="density" label="Comfort" />
</Stack>`,
      },
    ] satisfies ComponentDoc["examples"]),
  ],
  preview: (
    <Stack gap="sm">
      <Field
        label="Automatic wiring"
        description="IDs and descriptions are connected automatically"
        required
      >
        <Input defaultValue="Value" />
      </Field>
      <Field description="Normal hint text" label="Normal">
        <Input defaultValue="Value" size="sm" />
      </Field>
      <Field error="Invalid value" label="Invalid">
        <Input invalid size="sm" />
      </Field>
      <Field label="Disabled">
        <Input defaultValue="Read only" disabled size="sm" />
      </Field>
      <Field label="Required" required>
        <Input size="sm" />
      </Field>
    </Stack>
  ),
};

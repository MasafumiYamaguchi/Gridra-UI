import { Switch } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const switchDoc: ComponentDoc = {
  notes:
    "Behavior is provided by getSwitchProps from @gridra-ui/headless. Use the same state and semantic bindings with your own DOM and CSS. Gridra visual variants and theme integration remain in @gridra-ui/react.",
  category: "Controls",
  name: "Switch",
  summary: "Button-based switch for binary settings.",
  description:
    "Switch is a button with role=switch for binary on/off settings. It supports controlled and uncontrolled modes via checked and onCheckedChange, and renders a track/thumb visual.",
  importExample: 'import { Switch } from "@gridra-ui/react";',
  props: [
    {
      name: "checked",
      type: "boolean",
      description: "Controlled checked state.",
    },
    {
      name: "defaultChecked",
      type: "boolean",
      default: "false",
      description: "Initial state when checked is not given.",
    },
    {
      name: "onCheckedChange",
      type: "(next: boolean) => void",
      description: "Called when the switch is toggled.",
    },
    {
      name: "label",
      type: "ReactNode",
      description: "Label shown next to the switch.",
    },
    {
      name: "description",
      type: "ReactNode",
      description: "Descriptive helper text.",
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
    "checked / defaultChecked",
    "label",
    "description",
    "size: sm | md | lg",
    "invalid",
    "onCheckedChange",
    "disabled",
    "All button attributes except role",
  ],
  features: [
    "Sets role switch.",
    "Maps checked to aria-checked.",
    "Reports the next checked value through onCheckedChange.",
  ],
  examples: [
    {
      title: "Custom markup with headless hook",
      code: 'import { getSwitchProps } from "@gridra-ui/headless";\nimport { useState } from "react";\n\nexport default function Example() {\n  const [checked,setChecked]=useState(false);\n  return <button {...getSwitchProps({checked,onCheckedChange:setChecked})}>Custom switch</button>;\n}',
    },
    ...([
      {
        title: "Switch with label",
        code: `<Switch
  checked
  description="Shows live editor state"
  label="Preview"
  size="lg"
/>`,
      },
    ] satisfies ComponentDoc["examples"]),
  ],
  preview: (
    <Switch
      checked
      description="Shows live editor state"
      label="Preview"
      size="lg"
    />
  ),
};

import { Button, Stack } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const buttonDoc: ComponentDoc = {
  notes:
    "Behavior is provided by getButtonProps from @gridra-ui/headless. Use the same state and semantic bindings with your own DOM and CSS. Gridra visual variants and theme integration remain in @gridra-ui/react.",
  category: "Controls",
  name: "Button",
  summary: "Standard text button for dense UI commands.",
  description:
    "Button is the primary action component. It supports multiple sizes, visual variants, loading state, and pressed state. The loading state automatically disables the button and renders a spinner.",
  importExample: 'import { Button } from "@gridra-ui/react";',
  props: [
    {
      name: "variant",
      type: '"default" | "primary" | "ghost"',
      default: '"default"',
      description: "Visual style variant.",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      default: '"md"',
      description: "Button size density.",
    },
    {
      name: "pressed",
      type: "boolean",
      description: "Toggle pressed visual state and aria-pressed.",
    },
    {
      name: "loading",
      type: "boolean",
      default: "false",
      description: "Shows a spinner and disables the button.",
    },
    {
      name: "fullWidth",
      type: "boolean",
      default: "false",
      description: "Makes the button fill its container width.",
    },
    { name: "children", type: "ReactNode", description: "Button label." },
    {
      name: "className",
      type: "string",
      description: "Additional CSS classes.",
    },
    {
      name: "disabled",
      type: "boolean",
      description: "Native disabled attribute.",
    },
  ],
  options: [
    "variant: default | primary | ghost",
    "size: sm | md | lg",
    "pressed",
    "loading",
    "fullWidth",
    "All button attributes",
  ],
  features: [
    "Defaults type to button.",
    "Maps pressed state to aria-pressed.",
    "Loading state sets aria-busy and disables the button.",
    "Supports compact, default, and large command densities.",
  ],
  examples: [
    {
      title: "Custom markup with headless hook",
      code: 'import { getButtonProps } from "@gridra-ui/headless";\n\nexport default function Example() {\n  return <button {...getButtonProps({loading:true,pressed:true})}>Custom busy button</button>;\n}',
    },
    ...([
      {
        title: "Sizes",
        code: `<Button size="sm">Small</Button>
<Button>Default</Button>
<Button size="lg">Large</Button>`,
      },
      {
        title: "Variants and states",
        code: `<Button variant="primary">Primary</Button>
<Button variant="ghost">Ghost</Button>
<Button loading>Loading</Button>
<Button pressed>Pressed</Button>`,
      },
    ] satisfies ComponentDoc["examples"]),
  ],
  preview: (
    <Stack
      direction="horizontal"
      wrap
      align="center"
      gap="sm"
      rowGap="sm"
    >
      <Button variant="primary">Primary</Button>
      <Button variant="default">Default</Button>
      <Button variant="ghost">Ghost</Button>
      <Button disabled>Disabled</Button>
      <Button size="sm">Small</Button>
      <Button size="lg">Large</Button>
      <Button loading>Loading</Button>
    </Stack>
  ),
};

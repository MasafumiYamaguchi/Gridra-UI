import { Stack, Kbd } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const kbdDoc: ComponentDoc = {
  category: "Display",
  name: "Kbd",
  summary: "Keyboard key token for shortcuts and command hints.",
  description:
    "Kbd renders a semantic kbd element with Gridra keycap styling. It is display-only and does not attach keyboard listeners.",
  importExample: 'import { Kbd } from "@gridra-ui/react";',
  props: [
    { name: "size", type: '"sm" | "md"', default: '"md"', description: "Keycap size." },
    { name: "children", type: "ReactNode", description: "Key label." },
  ],
  options: [
    "size: sm | md",
    "HTML kbd attributes",
  ],
  features: [
    "Uses native kbd semantics.",
    "Compact keycap styling for shortcut hints.",
    "No listener or command behavior.",
  ],
  usage:
    "Use Kbd inside documentation, tooltips, command descriptions, and read-only shortcut hints.",
  avoid:
    "Avoid relying on Kbd to wire keyboard behavior. Bind shortcuts in the owning interaction layer.",
  accessibility:
    "Kbd renders kbd and relies on readable text content. Use aria-label only when a symbol needs a clearer spoken name.",
  examples: [
    {
      title: "Shortcut hint",
      code: `<Stack direction="horizontal" inline align="center" gap="xs">
  <Kbd>Ctrl</Kbd>
  <Kbd>K</Kbd>
</Stack>`,
    },
  ],
  preview: (
    <Stack direction="horizontal" inline align="center" gap="xs">
      <Kbd>Ctrl</Kbd>
      <Kbd>K</Kbd>
      <Kbd size="sm">Esc</Kbd>
    </Stack>
  ),
};

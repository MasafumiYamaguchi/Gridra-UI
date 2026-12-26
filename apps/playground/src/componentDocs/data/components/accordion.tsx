import { Accordion, Box, Label } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const accordionDoc: ComponentDoc = {
  category: "Navigation",
  name: "Accordion",
  summary:
    "Expandable sections with items-based API, single/multiple open modes, keyboard navigation, and defensive state normalization.",
  description:
    "Accordion renders a list of expandable panels, each with a header button and collapsible content region. It supports single and multiple open modes, controlled and uncontrolled value APIs, collapsible behavior, and full keyboard navigation. Invalid inputs (non-existent ids, disabled items, type mismatches) are gracefully handled without crashes.",
  importExample:
    'import { Accordion } from "@gridra-ui/react";\nimport { useAccordion } from "@gridra-ui/headless";',
  notes:
    "Accordion applies the Gridra DOM composition and design to useAccordion from @gridra-ui/headless. For a custom design, use the hook with your own headings, native trigger buttons and panels. Getters compose handlers and refs; preventDefault cancels the added behavior. Item ids are unique: the first occurrence is kept. Closed panels may be unmounted or kept with the hidden attribute supplied by getPanelProps.",
  props: [
    {
      name: "items",
      type: "AccordionItem[]",
      required: true,
      description: "Array of { id, title, content, disabled? }.",
    },
    {
      name: "type",
      type: '"single" | "multiple"',
      default: '"single"',
      description: "Whether only one or multiple panels can be open at a time.",
    },
    {
      name: "value",
      type: "AccordionValue",
      description:
        "Controlled open item(s). string for single, string[] for multiple.",
    },
    {
      name: "defaultValue",
      type: "AccordionValue",
      description:
        "Initial open item(s) when uncontrolled. Single defaults to first enabled item.",
    },
    {
      name: "onValueChange",
      type: "(nextValue, previousValue) => void",
      description: "Callback when open state changes.",
    },
    {
      name: "collapsible",
      type: "boolean",
      default: "false",
      description: "In single mode, allows closing the currently open item.",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      default: '"md"',
      description: "Padding and font size.",
    },
    {
      name: "variant",
      type: '"default" | "divided"',
      default: '"default"',
      description: "Visual style: borderless or with item dividers.",
    },
  ],
  options: [
    "type: single (one open) | multiple (many open)",
    "collapsible: allow closing all panels in single mode",
    "controlled (value + onValueChange) or uncontrolled (defaultValue)",
    "disabled items",
    "sizes: sm | md | lg",
    "variant: default | divided",
    "defensive normalization of invalid values",
  ],
  features: [
    "ARIA accordion pattern: buttons with aria-expanded and aria-controls, panels with role=region and aria-labelledby.",
    "Keyboard navigation: ArrowDown/ArrowUp move focus; Home/End jump to extremes. Enter/Space toggle via native button.",
    "Disabled items are non-interactive, non-focusable, and skipped in keyboard navigation.",
    "Closed panels are unmounted (content not in DOM).",
    "Invalid values (non-existent ids, disabled ids, type mismatches) are silently normalized without crashing.",
    "Duplicate item ids render without crashes, using the first matching valid item.",
  ],
  usage:
    "Use Accordion for FAQ sections, settings panels, or any collapsible content groups. Prefer it over custom collapse implementations for accessibility compliance. For dynamic content where panel state must persist when closed, manage the content state outside the component.",
  compositions: [
    "Accordion + Box/Stack: panel content layout.",
    "Accordion + Field: setting forms inside panels.",
  ],
  examples: [
    {
      title: "Custom markup with headless hook",
      code: `import { useAccordion } from "@gridra-ui/headless";

export default function Example() {
  const accordion = useAccordion({ collapsible: true, items: [
    { id: "general", title: "General", content: "Custom general content" },
    { id: "account", title: "Account", content: "Custom account content" },
  ] });

  return (<article>
    {accordion.items.map(item => (
      <section key={item.id}>
        <h3><button {...accordion.getTriggerProps(item.id)}>{item.title}</button></h3>
        <div {...accordion.getPanelProps(item.id)}>{item.content}</div>
      </section>
    ))}
  </article>);
}`,
    },
    {
      title: "Default single accordion",
      code: `<Accordion
  items={[
    { id: "general", title: "General", content: "General settings content." },
    { id: "account", title: "Account", content: "Account settings content." },
    { id: "security", title: "Security", content: "Security settings content." },
  ]}
/>`,
    },
    {
      title: "Multiple mode with controlled value",
      code: `const [value, setValue] = useState<string[]>(["general"]);

<Accordion
  type="multiple"
  value={value}
  onValueChange={setValue}
  items={items}
/>`,
    },
    {
      title: "Collapsible single mode",
      code: `<Accordion
  collapsible={true}
  items={items}
/>`,
    },
  ],
  preview: (
    <Box padding="md" style={{ width: 300 }}>
      <Accordion
        items={[
          {
            id: "general",
            title: "General",
            content: (
              <Box padding="sm">
                <Label>General settings</Label>
              </Box>
            ),
          },
          {
            id: "account",
            title: "Account",
            content: (
              <Box padding="sm">
                <Label>Account settings</Label>
              </Box>
            ),
          },
          {
            id: "security",
            title: "Security",
            content: (
              <Box padding="sm">
                <Label>Security settings</Label>
              </Box>
            ),
          },
        ]}
      />
    </Box>
  ),
  accessibility:
    "Each header is a button element with aria-expanded (true/false) and aria-controls pointing to the panel id. Panels use role='region' and aria-labelledby pointing to the header id. Disabled items have disabled and aria-disabled='true'. All items are focusable via keyboard navigation (Arrow keys, Home, End). Closed panels are removed from the DOM.",
};

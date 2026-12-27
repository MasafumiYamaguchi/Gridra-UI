import { Box, Button, Stack, EmptyState, Label, Skeleton } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const skeletonDoc: ComponentDoc = {
  category: "Feedback",
  name: "Skeleton",
  summary:
    "Placeholder loading shape with block, text, and circle variants, optional shimmer animation, and text rows support.",
  description:
    "Skeleton renders a lightweight placeholder shape to indicate loading content. It supports block (rectangle), text (with configurable rows), and circle variants. An optional shimmer pulse animation runs by default and respects prefers-reduced-motion. Width and height can be set directly via props as CSS custom properties, while size controls overall scale.",
  importExample:
    'import { Skeleton } from "@gridra-ui/react";',
  props: [
    {
      default: '"block"',
      description: "Shape variant.",
      name: "variant",
      type: '"block" | "text" | "circle"',
    },
    {
      default: '"md"',
      description: "Base scale of the skeleton.",
      name: "size",
      type: '"sm" | "md" | "lg"',
    },
    {
      default: "true",
      description: "Enables shimmer pulse animation.",
      name: "animated",
      type: "boolean",
    },
    {
      description:
        "Overrides width. Numbers are treated as px, strings are used as-is.",
      name: "width",
      type: "number | string",
    },
    {
      description:
        "Overrides height. Numbers are treated as px, strings are used as-is.",
      name: "height",
      type: "number | string",
    },
    {
      description:
        "Number of text rows (variant=text only). Defaults to 1 when omitted.",
      name: "rows",
      type: "number",
    },
  ],
  options: [
    "variants: block | text | circle",
    "sizes: sm | md | lg",
    "animated: shimmer pulse on/off",
    "rows: multi-line text placeholder",
    "width / height: CSS custom property overrides",
    'aria-hidden="true" by default',
  ],
  features: [
    "Decorative by default — aria-hidden=true, no interactive functionality.",
    "Shimmer animation that automatically stops for prefers-reduced-motion.",
    "Width and height overrides via CSS custom properties for flexible layout integration.",
    "Text variant supports rows for multi-line content placeholders (e.g. paragraphs, list items).",
  ],
  usage: "Use Skeleton as a loading placeholder while content is being fetched or processed. Pair it with Progress for top-level loading states and Spinner for inline indeterminate loading. Do not nest interactive elements inside skeletons — they are purely decorative.",
  avoid: "Avoid using Skeleton for fully interactive loading states — it has no ARIA live region or progress semantics. Avoid animating skeletons when prefers-reduced-motion is active (built-in). Avoid placing skeletons inside buttons, links, or form controls.",
  compositions: [
    "Skeleton + Stack: row/column loading layout.",
    "Skeleton + Box: card or panel loading placeholder.",
    "Skeleton (circle) + text: avatar + name loading pattern.",
  ],
  examples: [
    {
      title: "Block",
      code: `<Skeleton height={120} width="100%" />`,
    },
    {
      title: "Text rows",
      code: `<Skeleton rows={4} variant="text" />`,
    },
    {
      title: "Circle",
      code: `<Skeleton height={40} variant="circle" width={40} />`,
    },
  ],
  preview: (
    <Stack fullWidth gap="sm" minWidthZero>
      <Skeleton height={80} width="100%" />
      <Skeleton rows={3} variant="text" />
      <Stack direction="horizontal" wrap align="center" gap="sm">
        <Skeleton height={40} variant="circle" width={40} />
        <Stack gap="xs" style={{ flex: 1 }}>
          <Skeleton variant="text" />
          <Skeleton variant="text" />
        </Stack>
      </Stack>
    </Stack>
  ),
  accessibility:
    "Skeleton sets aria-hidden=true by default because it is a decorative placeholder. Consumers may override aria-hidden if accessibility tooling requires explicit exposure, but for most cases the default is correct. The shimmer animation is automatically disabled under prefers-reduced-motion: reduce.",
};

export const emptyStateDoc: ComponentDoc = {
  category: "Feedback",
  name: "EmptyState",
  summary:
    "Centered empty-state panel with icon, title, description, action slot, and optional body content.",
  description:
    "EmptyState renders a centered empty-state message for panels, lists, or views that have no data. It accepts optional icon, title, description, an actions slot, and arbitrary children for extended content. The layout uses a compact centered stack suitable for dense panel UIs without heavy card framing.",
  importExample:
    'import { EmptyState } from "@gridra-ui/react";',
  props: [
    {
      description: "Optional leading icon. Wrapped with aria-hidden=true.",
      name: "icon",
      type: "ReactNode",
    },
    {
      description: "Primary title text.",
      name: "title",
      type: "ReactNode",
    },
    { name: "headingLevel", type: "1 | 2 | 3 | 4 | 5 | 6", description: "Renders the title as h1–h6 so it appears in the page outline. Set it when the title is a section heading; leave it out otherwise and the title stays a div." },
    {
      description: "Secondary descriptive text.",
      name: "description",
      type: "ReactNode",
    },
    {
      description:
        "Action elements (e.g., Buttons), laid out in one row. Put the primary action first.",
      name: "actions",
      type: "ReactNode",
    },
    {
      description: "Additional body content below the description.",
      name: "children",
      type: "ReactNode",
    },
    {
      default: '"md"',
      description: "Controls overall spacing and text scale.",
      name: "size",
      type: '"sm" | "md" | "lg"',
    },
  ],
  options: [
    "sizes: sm | md | lg",
    "optional icon, title, description",
    "actions slot",
    "children slot for extra content",
  ],
  features: [
    "No forced ARIA role — consumers apply semantics as needed.",
    "Icon wrapper automatically sets aria-hidden=true.",
    "Compact stacked layout suitable for dense panel UIs.",
    "Accepts all standard HTML div attributes (className, data-*, aria-*, etc.).",
  ],
  usage: "Use EmptyState inside panels, lists, tables, or views that have no data. Supply a title, description, icon (optional), and at least one action (actions) to guide the user. Children can add supplementary content below the description.",
  avoid: "Avoid using EmptyState as a full-page error screen — it is designed for inline empty states within panels and containers. Avoid nesting interactive elements inside the description slot; use the actions slot instead.",
  compositions: [
    "EmptyState + Button: primary action to create content.",
    "EmptyState + Stack: custom icon/text layouts.",
    "EmptyState + Box inside panels: per-panel empty states.",
  ],
  examples: [
    {
      title: "With icon and action",
      code: `<EmptyState
  description="Create your first canvas to get started."
  title="No canvases yet"
  icon={<svg>…</svg>}
  actions={
    <>
      <Button>Create canvas</Button>
      <Button variant="ghost">Import</Button>
    </>
  }
/>`,
    },
    {
      title: "Minimal",
      code: `<EmptyState
  description="This folder is empty."
  title="No files"
/>`,
    },
  ],
  preview: (
    <Box padding="md">
      <EmptyState
        description="This panel has no data yet. Create a new item to begin."
        title="Nothing to show"
        actions={
          <>
            <Button size="sm">Create item</Button>
            <Button size="sm" variant="ghost">
              Learn more
            </Button>
          </>
        }
      />
    </Box>
  ),
  accessibility:
    "EmptyState does not enforce a specific ARIA role, allowing consumers to add the appropriate semantics for their context. The icon wrapper is aria-hidden=true by default since it is decorative. Buttons passed into the actions slot should carry accessible labels.",
};

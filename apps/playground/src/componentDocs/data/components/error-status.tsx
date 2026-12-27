import { Box, Button, Stack, ErrorMessage, StatusIndicator } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const errorMessageDoc: ComponentDoc = {
  category: "Feedback",
  name: "ErrorMessage",
  summary:
    "Lightweight inline error description with six tones. Not form-specific.",
  description:
    "ErrorMessage renders a compact inline error or warning message. Unlike Alert it is intentionally light — no heading, no border panel, no action slot. It is designed for use below inputs, inside panels, or next to controls that need a short explanation. Use Alert for prominent multi-line feedback blocks.",
  importExample:
    'import { ErrorMessage } from "@gridra-ui/react";',
  props: [
    {
      default: '"danger"',
      description: "Tone variant controlling text color and icon accent.",
      name: "tone",
      type: '"neutral" | "accent" | "info" | "success" | "warning" | "danger"',
    },
    {
      description:
        "Optional leading icon. Wrapped with aria-hidden by default.",
      name: "icon",
      type: "ReactNode",
    },
    {
      description: "Error message content.",
      name: "children",
      type: "ReactNode",
    },
  ],
  options: [
    "tones: neutral | accent | info | success | warning | danger",
    "optional icon slot",
    "no auto-assigned ARIA role — consumer controls it",
  ],
  features: [
    "Compact inline layout — no border panel, no heading.",
    "No auto role — consumer sets role=alert for immediate announcement when needed.",
    "Aligns visually with gridra-field__error for consistent form UX.",
    "Accepts all standard HTML div attributes.",
  ],
  usage: "Use ErrorMessage below inputs, inside panels, or alongside controls for lightweight error and warning descriptions. For prominent multi-line feedback use Alert. For form fields, wrap with Field which provides integrated error display via the error prop.",
  avoid: "Avoid using ErrorMessage as a multi-line notification banner — use Alert instead. Avoid nesting interactive elements inside since the message is display-only.",
  compositions: [
    "ErrorMessage + Field: integrated form validation.",
    "ErrorMessage + Input: custom error below an input.",
    "ErrorMessage + aria-describedby: accessible error association.",
  ],
  examples: [
    {
      title: "Basic danger error",
      code: '<ErrorMessage>This field is required</ErrorMessage>',
    },
    {
      title: "Warning validation",
      code: '<ErrorMessage tone="warning">Password strength is moderate</ErrorMessage>',
    },
    {
      title: "With alert role",
      code: '<ErrorMessage role="alert">Connection failed</ErrorMessage>',
    },
    {
      title: "All tones",
      code: `{(["neutral", "accent", "info", "success", "warning", "danger"] as const).map((tone) => (
  <ErrorMessage key={tone} tone={tone}>
    {tone} message
  </ErrorMessage>
))}`,
    },
  ],
  preview: (
    <Stack gap="xs" style={{ maxWidth: 320 }}>
      <ErrorMessage>This field is required</ErrorMessage>
      <ErrorMessage tone="warning">
        Password strength is moderate
      </ErrorMessage>
      <ErrorMessage tone="neutral">
        Username must be at least 3 characters
      </ErrorMessage>
      <ErrorMessage tone="accent">Suggested value applied</ErrorMessage>
      <ErrorMessage tone="info">Changes apply after reload</ErrorMessage>
      <ErrorMessage tone="success">Username is available</ErrorMessage>
    </Stack>
  ),
  accessibility:
    "ErrorMessage does not auto-assign an ARIA role. For immediate screen-reader announcement, set role=alert explicitly. Pair the message element with the target input's aria-describedby for accessible form error association. The icon slot is aria-hidden by default.",
};

export const statusIndicatorDoc: ComponentDoc = {
  category: "Feedback",
  name: "StatusIndicator",
  summary:
    "Compact dot + label status display for connection, save, sync, and online states.",
  description:
    "StatusIndicator renders a small colored dot with an optional label to convey a succinct status such as Online, Saving, Error, or Syncing. It is intentionally lightweight — no button behavior, no auto-announcement role. For richer status with description text or actions, use Alert.",
  importExample:
    'import { StatusIndicator } from "@gridra-ui/react";',
  props: [
    {
      default: '"neutral"',
      description: "Dot color variant.",
      name: "tone",
      type: '"neutral" | "accent" | "info" | "success" | "warning" | "danger"',
    },
    {
      default: '"md"',
      description: "Dot and label size.",
      name: "size",
      type: '"sm" | "md"',
    },
    {
      description: "Text displayed next to the dot.",
      name: "label",
      type: "ReactNode",
    },
    {
      default: "false",
      description: "Enables an expanding ring animation (e.g. syncing in progress).",
      name: "pulse",
      type: "boolean",
    },
  ],
  options: [
    "tones: neutral | accent | info | success | warning | danger",
    "sizes: sm | md",
    "pulse: expanding ring for in-progress states",
    "label optional — dot-only mode supported",
    "decorative dot with aria-hidden",
  ],
  features: [
    "Inline span element — sits naturally next to text or in toolbars.",
    "Six tone variants for semantic color coding.",
    "Expanding ring animation for transient states, respects prefers-reduced-motion.",
    "No auto role — consumer controls accessibility semantics.",
    "Accepts all standard HTML span attributes.",
  ],
  usage: "Use StatusIndicator in toolbars, panel headers, or alongside item names to show connection state, save status, sync progress, or protocol types. Pair with descriptive text when the label alone isn't enough. For prominent multi-line status messages, use Alert instead.",
  avoid: "Avoid using StatusIndicator as a button or link — it is a display element. Avoid placing it inside interactive labels unless the dot itself is not interactive. If status requires a description or action, prefer Alert.",
  compositions: [
    "StatusIndicator + toolbar: connection health dot.",
    "StatusIndicator + panel header: document saved state.",
    "StatusIndicator + Stack: multi-protocol status row.",
    "StatusIndicator + Label: detailed status description.",
  ],
  examples: [
    {
      title: "Basic statuses",
      code: `<StatusIndicator label="Online" tone="success" />
<StatusIndicator label="Disconnected" tone="danger" />
<StatusIndicator label="Pending" tone="warning" />`,
    },
    {
      title: "Expanding ring for syncing",
      code: '<StatusIndicator label="Syncing" pulse size="sm" />',
    },
    {
      title: "Dot-only",
      code: '<StatusIndicator tone="success" />',
    },
  ],
  preview: (
    <Stack direction="horizontal" wrap align="center" gap="md">
      <StatusIndicator label="Saved" tone="success" />
      <StatusIndicator label="Online" tone="info" />
      <StatusIndicator label="Pending" tone="warning" />
      <StatusIndicator label="Error" tone="danger" />
      <StatusIndicator label="Syncing" pulse size="sm" />
    </Stack>
  ),
  accessibility:
    "StatusIndicator uses an inline span element without any auto-assigned ARIA role. The dot is aria-hidden since it is purely decorative. The label text carries the semantic meaning. If the status needs live-region announcement, wrap in a container with the appropriate role=status or role=alert.",
};

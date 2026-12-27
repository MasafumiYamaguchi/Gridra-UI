import { Button, CueProvider, useToast } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

function ToastPreview() {
  const { show } = useToast();

  return (
    <div
      style={{
        display: "flex",
        gap: "var(--gridra-space-sm)",
        flexWrap: "wrap",
      }}
    >
      <Button onClick={() => show("File saved successfully")}>
        Show toast
      </Button>
      <Button onClick={() => show("Connection lost. Retrying...")}>
        Show another
      </Button>
    </div>
  );
}

export const toastDoc: ComponentDoc = {
  notes:
    "Behavior is provided by useToastQueue from @gridra-ui/headless. Use the same state and semantic bindings with your own DOM and CSS. Gridra visual variants and theme integration remain in @gridra-ui/react.",
  category: "Feedback",
  name: "Toast",
  summary:
    "Provider-based transient notification system that displays short messages at the top or bottom of the viewport with automatic dismissal.",
  description:
    "Toast provides a lightweight notification system inspired by Android Toast. Messages appear at the bottom or top center of the viewport and auto-dismiss after a configurable duration, or stay until closed. Multiple calls are queued and shown one at a time in FIFO order. Toasts do not take focus on their own and are intended for non-blocking transient feedback.",
  importExample:
    'import { CueProvider, useToast } from "@gridra-ui/react";',
  props: [
    {
      name: "CueProvider > children",
      type: "ReactNode",
      description: "The subtree that has access to useToast().",
    },
    {
      name: "CueProvider > toastPosition",
      type: '"top" | "bottom"',
      default: '"bottom"',
      description: "Controls where toasts appear on the screen.",
    },
    {
      name: "CueProvider > theme",
      type: "ThemeName",
      description: "Theme for toasts and confirm dialogs.",
    },
    {
      name: "show(message, options?)",
      type: "function",
      description: "Queues a toast for display.",
    },
    {
      name: "message",
      type: "ReactNode",
      description: "The message to display.",
    },
    {
      name: "options.duration",
      type: "number",
      default: "5000",
      description: "How long the toast stays visible (ms). Infinity keeps it until it is closed.",
    },
    {
      name: "options.tone",
      type: '"neutral" | "accent" | "info" | "success" | "warning" | "danger"',
      default: '"neutral"',
      description: "Border color and urgency. warning and danger are announced at once (role=alert), the rest with role=status.",
    },
    {
      name: "options.className",
      type: "string",
      description: "Additional CSS class for the toast surface.",
    },
    {
      name: "options.immediate",
      type: "boolean",
      default: "false",
      description: "Show without waiting. The toast on screen is shown again from the start afterwards.",
    },
  ],
  options: [
    "duration: ms (default 5000) or Infinity",
    "tone: neutral | accent | info | success | warning | danger",
    "className: additional styling class",
    "immediate: skip the queue",
    "toastPosition: top or bottom placement (default bottom)",
    "FIFO queue: one toast visible at a time",
    "Exit animation on dismissal",
    "prefers-reduced-motion support",
  ],
  features: [
    "Portal-based rendering to document.body with theme class inheritance.",
    "FIFO queuing — multiple show() calls display sequentially, never overlapping.",
    "The timer pauses while the toast is hovered or focused and resumes with the remaining time.",
    "A close button on every toast. Its name comes from labels.cue.closeToast.",
    "Never takes focus on its own. If it disappears while focused, focus goes back to where it was.",
    "Pressing a toast does not close open overlays, and Tab reaches it from a modal dialog.",
  ],
  usage:
    'Wrap your app (or a section) with CueProvider and call useToast().show() from any descendant component. Best suited for lightweight confirmations ("Saved", "Copied") and transient status messages.',
  avoid:
    "Avoid using Toast for blocking feedback — use useDialogs or Dialog instead. Do not put the only way to do something in a toast that disappears. For messages that must not be missed, use duration: Infinity or an Alert.",
  compositions: [
    "CueProvider + useToast: anywhere in the React tree.",
    "Toast + toolbars / action buttons: confirm an action silently.",
    'Toast + copy-to-clipboard: brief "Copied" confirmation.',
  ],
  examples: [
    {
      title: "Custom markup with headless hook",
      code: `import { useToastQueue } from "@gridra-ui/headless";

export default function Example() {
  const toast = useToastQueue();

  return (
    <section>
      <button type="button" onClick={() => toast.show("Custom notification")}>
        Show custom toast
      </button>
      {toast.currentToast ? (
        <div key={toast.currentToast.id} {...toast.getToastProps()}>
          <output {...toast.getMessageProps()}>{toast.currentToast.message}</output>
          <button {...toast.getCloseProps()}>Dismiss</button>
        </div>
      ) : null}
    </section>
  );
}`,
    },
    ...([
      {
        title: "Basic toast",
        code: `<CueProvider>
  <App />
</CueProvider>

// In any descendant:
const { show } = useToast();
show("File saved successfully");`,
      },
      {
        title: "With custom duration",
        code: `const { show } = useToast();
show("This stays longer", { duration: 10000 });`,
      },
      {
        title: "Quick burst (queued)",
        code: `const { show } = useToast();

// Each appears one at a time, FIFO order.
show("First");
show("Second");
show("Third");`,
      },
      {
        title: "Position at top",
        code: `<CueProvider toastPosition="top">
  <App />
</CueProvider>`,
      },
      {
        title: "Tones",
        code: `const { show } = useToast();

show("Saved", { tone: "success" });
show("Storage is almost full", { tone: "warning" });
show("Upload failed", { tone: "danger" });`,
      },
      {
        title: "Immediate toast",
        code: `const { show } = useToast();

show("Syncing files");
// Shown right away. "Syncing files" comes back afterwards.
show("Connection lost", { tone: "danger", immediate: true });`,
      },
      {
        title: "Stays until closed",
        code: `const { show } = useToast();

show("A new version is available", { duration: Infinity });`,
      },
    ] satisfies ComponentDoc["examples"]),
  ],
  preview: (
    <CueProvider>
      <ToastPreview />
    </CueProvider>
  ),
  accessibility:
    'The message has role="status", or role="alert" for the warning and danger tones. Because a status that appears together with its text may not be announced, useToastQueue also places the text in a hidden live region for about a second. The close button is outside the announced text and is described by the message. Toasts are rendered into document.body via portal with inherited theme context.',
};

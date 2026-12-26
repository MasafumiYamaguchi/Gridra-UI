import { useEffect, useRef, useState } from "react";
import { Alert, Button } from "@gridra-ui/react";
import type { AlertProps } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

type AlertTone = NonNullable<AlertProps["tone"]>;

interface AlertToast {
  id: number;
  body: string;
  heading: string;
  tone: AlertTone;
}

const alertToastMessages: Record<AlertTone, Omit<AlertToast, "id">> = {
  info: {
    body: "Nodes can now be linked from output handles to input handles.",
    heading: "Connection ready",
    tone: "info",
  },
  success: {
    body: "The current canvas layout has been persisted.",
    heading: "Layout saved",
    tone: "success",
  },
  warning: {
    body: "Some nodes are still using stale connection metadata.",
    heading: "Partial sync",
    tone: "warning",
  },
  danger: {
    body: "The connection layer could not refresh. Check the source node and retry.",
    heading: "Sync failed",
    tone: "danger",
  },
};

function AlertPreview() {
  const nextToastIdRef = useRef(0);
  const [toasts, setToasts] = useState<AlertToast[]>([]);

  useEffect(() => {
    if (toasts.length === 0) {
      return;
    }

    const oldestToast = toasts[0];
    const timeoutId = window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== oldestToast.id));
    }, 4200);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [toasts]);

  const showToast = (tone: AlertTone) => {
    const nextToast = {
      ...alertToastMessages[tone],
      id: nextToastIdRef.current,
    };

    nextToastIdRef.current += 1;
    setToasts((current) => [...current.slice(-2), nextToast]);
  };

  const dismissToast = (id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  };

  return (
    <div className="docs-alert-toast-preview">
      <div className="docs-alert-toast-preview__controls">
        <Button onClick={() => showToast("info")}>Info toast</Button>
        <Button onClick={() => showToast("success")}>Success toast</Button>
        <Button onClick={() => showToast("warning")}>Warning toast</Button>
        <Button onClick={() => showToast("danger")}>Danger toast</Button>
      </div>
      <div className="docs-alert-toast-preview__surface" aria-label="Toast preview surface">
        <div className="docs-alert-toast-preview__hint">Toast viewport</div>
        <div className="docs-alert-toast-preview__viewport">
          {toasts.map((toast) => (
            <Alert
              action={
                <Button
                  onClick={() => dismissToast(toast.id)}
                  size="sm"
                  variant="ghost"
                >
                  Dismiss
                </Button>
              }
              className="docs-alert-toast-preview__toast"
              heading={toast.heading}
              key={toast.id}
              tone={toast.tone}
            >
              {toast.body}
            </Alert>
          ))}
        </div>
      </div>
    </div>
  );
}

export const alertDoc: ComponentDoc = {
  category: "Feedback",
  name: "Alert",
  summary: "Alert message that can be mounted inline or inside a toast viewport.",
  description:
    "Alert renders a feedback message for status messages, warnings, errors, and success confirmations. It supports four tone variants with automatic ARIA role assignment (status for info/success, alert for warning/danger). Optional heading, icon, and action slots allow it to be mounted inline or inside a toast-style viewport.",
  importExample: 'import { Alert } from "@gridra-ui/react";',
  props: [
    { name: "tone", type: '"info" | "success" | "warning" | "danger"', default: '"info"', description: "Visual variant and default ARIA role." },
    { name: "heading", type: "ReactNode", description: "Optional heading text." },
    { name: "icon", type: "ReactNode", description: "Optional leading icon." },
    { name: "action", type: "ReactNode", description: "Optional trailing action element (e.g. button)." },
    { name: "children", type: "ReactNode", description: "Body text content." },
  ],
  options: [
    "tones: info | success | warning | danger",
    "heading slot",
    "icon slot (no built-in icons)",
    "action slot",
    "role override support",
  ],
  features: [
    "Automatic ARIA role: warning/danger -> alert, info/success -> status.",
    "Consumer can override role explicitly.",
    "Grid layout: icon, body (heading + text), action aligned horizontally.",
    "Tone-specific border, background, and heading accent.",
    "Accepts all standard HTML div attributes (className, data-*, etc.).",
  ],
  usage:
    "Use Alert as the message surface for inline feedback or for toast-style notifications mounted in an app-level viewport. The surrounding app owns visibility, queueing, and auto-dismiss behavior.",
  avoid:
    "Avoid putting queue, portal, and timer behavior directly into Alert. Keep those concerns in the toast viewport or notification manager that renders it.",
  compositions: [
    "Alert + toast viewport: transient notifications.",
    "Alert + Button: actionable notification with retry/dismiss.",
  ],
  examples: [
    {
      title: "Toast-style alert",
      code: `const [toast, setToast] = useState(false);

<>
  <Button onClick={() => setToast(true)}>
    Show alert toast
  </Button>
  <div className="toast-viewport">
    {toast && (
      <Alert
        action={<Button size="sm" variant="ghost" onClick={() => setToast(false)}>Dismiss</Button>}
        heading="Update available"
        tone="info"
      >
        A new version v2.1.0 is ready to install.
      </Alert>
    )}
  </div>
</>`,
    },
    {
      title: "Danger toast with action",
      code: `const [error, setError] = useState(false);

<>
  <Button onClick={() => setError(true)}>
    Simulate error
  </Button>
  <div className="toast-viewport">
    {error && (
      <Alert
        action={<Button size="sm" variant="ghost" onClick={() => setError(false)}>Dismiss</Button>}
        heading="Connection lost"
        tone="danger"
      >
        Unable to reach the server. Check your network connection.
      </Alert>
    )}
  </div>
</>`,
    },
    {
      title: "All tones",
      code: `{["info", "success", "warning", "danger"].map((tone) => (
  <Alert key={tone} tone={tone as any}>
    {tone} message content
  </Alert>
))}`,
    },
  ],
  preview: <AlertPreview />,
  accessibility:
    "Info and success tones use role=status for polite announcement. Warning and danger tones use role=alert for immediate announcement. Consumers can override role explicitly. The action slot should contain accessible controls (e.g., buttons with labels).",
};

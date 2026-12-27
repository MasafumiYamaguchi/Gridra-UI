import {
  Box,
  Button,
  Checkbox,
  Dialog,
  Label,
  Stack,
} from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

export const dialogDoc: ComponentDoc = {
  notes:
    "Behavior is provided by useDialog from @gridra-ui/headless. Use the same state and semantic bindings with your own DOM and CSS. Gridra visual variants and theme integration remain in @gridra-ui/react.",
  category: "Overlays",
  name: "Dialog",
  summary:
    "Modal dialog with portal, backdrop, focus trap, and keyboard dismissal.",
  description:
    "Dialog renders a modal overlay into document.body via portal. It includes a backdrop, close button, Escape-key dismissal, backdrop-click dismissal, focus trap, and focus restore on close. The surface uses role=dialog with aria-modal, wired to title and description via IDs.",
  importExample: 'import { Dialog } from "@gridra-ui/react";',
  props: [
    {
      name: "trigger",
      type: "ReactElement",
      description:
        "Optional trigger element that opens the dialog on click.",
    },
    {
      name: "title",
      type: "ReactNode",
      required: true,
      description:
        "Dialog title rendered as heading and used for aria-labelledby.",
    },
    {
      name: "description",
      type: "ReactNode",
      description: "Optional descriptive text wired to aria-describedby.",
    },
    {
      name: "children",
      type: "ReactNode | (({ close }) => ReactNode)",
      required: true,
      description:
        "Dialog body content. Pass a function to receive close and dismiss the dialog from inside.",
    },
    {
      name: "actions",
      type: "ReactNode | (({ close }) => ReactNode)",
      description:
        "Buttons shown in a footer below the body. Also accepts a function that receives close.",
    },
    {
      name: "role",
      type: '"dialog" | "alertdialog"',
      default: '"dialog"',
      description: "Use alertdialog when the dialog asks for an answer to an urgent message.",
    },
    { name: "open", type: "boolean", description: "Controlled open state." },
    {
      name: "defaultOpen",
      type: "boolean",
      default: "false",
      description: "Initial open state when uncontrolled.",
    },
    {
      name: "onOpenChange",
      type: "(next: boolean, previous: boolean) => void",
      description: "Callback when open state should change.",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg" | "fullscreen"',
      default: '"md"',
      description: "Dialog width variant.",
    },
    {
      name: "closeLabel",
      type: "string",
      default: '"Close dialog"',
      description: "Accessible label for the close button.",
    },
    {
      name: "closeOnEscape",
      type: "boolean",
      default: "true",
      description: "Whether Escape closes the dialog while it is the front overlay. When false, overlays behind it also stay open.",
    },
    {
      name: "closeOnOutsidePress",
      type: "boolean",
      default: "true",
      description:
        "Whether pressing the backdrop closes the dialog.",
    },
    {
      name: "showCloseButton",
      type: "boolean",
      default: "true",
      description: "Whether to render the close button in the header.",
    },
    {
      name: "initialFocusRef",
      type: "RefObject<HTMLElement>",
      description: "Element to focus when the dialog opens. Without it, an element with autoFocus is used, then the first focusable element.",
    },
  ],
  options: [
    "sizes: sm (360px) | md (480px) | lg (640px) | fullscreen",
    "controlled or uncontrolled open state",
    "portal rendering to document.body",
    "backdrop with click-to-close",
    "Escape key dismissal",
    "focus trap with Tab/Shift+Tab wrapping",
    "focus restore to trigger on close",
    "close button with configurable label",
    "footer actions",
    "close from inside with ({ close })",
    "role: dialog or alertdialog",
  ],
  features: [
    "Portal-based rendering via createPortal — first component to use portals.",
    "role=dialog, aria-modal=true, aria-labelledby/aria-describedby wired automatically.",
    "Focus trap: Tab and Shift+Tab cycle through focusable elements inside the dialog.",
    "Focus restore: returns focus to the previously focused element or trigger on close.",
    "Composes with existing trigger onClick and ref without breaking them.",
    "Backdrop click only closes when the pointer event starts on the backdrop itself.",
    "A toast stays usable: pressing it does not close the dialog, and Tab reaches it.",
  ],
  usage:
    "For a yes or no question, useDialogs().confirm() is shorter. Use Dialog for settings forms, detail views, and any blocking overlay that requires user acknowledgment. Prefer it over Popover when the user should not interact with the main surface while the overlay is open.",
  avoid:
    "Avoid nesting Dialogs inside other Dialogs or Popovers without a clear focus-management strategy. Avoid using Dialog for non-blocking tooltips or inline pickers — use Popover or Tooltip instead.",
  compositions: [
    "Dialog + Stack/Field/Button: confirmation or settings forms.",
    "Dialog + Checkbox / Select: parameter panels.",
    "Dialog + Input / Textarea: prompt-style input dialogs.",
  ],
  examples: [
    {
      title: "Custom markup with headless hook",
      code: 'import { useDialog } from "@gridra-ui/headless";\n\nexport default function Example() {\n  const dialog=useDialog();\n  return <section><button {...dialog.getTriggerProps()}>Open custom dialog</button>{dialog.open?<div {...dialog.getBackdropProps()}><div {...dialog.getContentProps()}><h2 id={dialog.titleId}>Custom dialog</h2><button {...dialog.getCloseProps()}>Close custom dialog</button></div></div>:null}</section>;\n}',
    },
    ...([
      {
        title: "Basic trigger dialog",
        code: `<Dialog
  title="Confirm"
  description="Are you sure you want to proceed?"
  trigger={<Button>Open Dialog</Button>}
>
  <Stack gap="sm">
    <Button variant="primary">Proceed</Button>
    <Button variant="ghost">Cancel</Button>
  </Stack>
</Dialog>`,
      },
      {
        title: "Controlled dialog",
        code: `const [open, setOpen] = useState(false);

<Dialog
  onOpenChange={(next) => setOpen(next)}
  open={open}
  title="Settings"
  trigger={<Button>Configure</Button>}
>
  <Label>Settings content</Label>
</Dialog>`,
      },
      {
        title: "Fullscreen dialog",
        code: `<Dialog size="fullscreen" title="Editor" trigger={<Button>Expand</Button>}>
  <Box padding="md" surface="input">Full-width content</Box>
</Dialog>`,
      },
      {
        title: "Dialog with actions",
        code: `<Dialog
  trigger={<Button>Delete project</Button>}
  title="Delete project?"
  actions={({ close }) => (
    <>
      <Button variant="ghost" onClick={close}>Keep project</Button>
      <Button variant="primary" onClick={close}>Delete</Button>
    </>
  )}
>
  <Label>This cannot be undone.</Label>
</Dialog>`,
      },
    ] satisfies ComponentDoc["examples"]),
  ],
  preview: (
    <div className="docs-inline-preview">
      <Dialog
        defaultOpen
        description="Configure your preferences below."
        size="sm"
        title="Preferences"
        trigger={<Button>Open Preferences</Button>}
      >
        <Stack gap="sm">
          <Label>
            Dialog body content with settings and controls.
          </Label>
          <Stack gap="xs">
            <Checkbox defaultChecked label="Enable feature" />
            <Checkbox label="Send notifications" />
          </Stack>
        </Stack>
      </Dialog>
    </div>
  ),
  accessibility:
    "The dialog surface uses role=dialog and aria-modal=true. The title is linked via aria-labelledby. The optional description is linked via aria-describedby. The trigger receives aria-haspopup=dialog and aria-expanded. Focus is moved into the dialog on open and restored to the trigger on close. Tab and Shift+Tab are trapped inside the dialog. Escape closes by default. The close button has an accessible label.",
};

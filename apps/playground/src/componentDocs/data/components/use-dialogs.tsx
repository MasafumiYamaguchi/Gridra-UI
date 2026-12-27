import { Button, CueProvider, useDialogs } from "@gridra-ui/react";
import type { ComponentDoc } from "../../types";

function ConfirmPreview() {
  const { confirm } = useDialogs();

  return (
    <Button onClick={() => void confirm({ title: "Leave this page?" })}>
      Ask to confirm
    </Button>
  );
}

export const useDialogsDoc: ComponentDoc = {
  notes:
    "useDialogQueue from @gridra-ui/headless holds the order and the answers. Pass each dialog id to useDialog and draw your own markup.",
  category: "Overlays",
  name: "useDialogs",
  summary: "Ask the user to confirm with a function call that resolves to true or false.",
  description:
    "useDialogs().confirm() shows an alert dialog and returns a Promise<boolean>. CueProvider draws it. Calls made while one is open wait in first-in, first-out order, in a queue separate from toasts. Escape and Cancel resolve false, pressing outside does nothing, and unmounting the provider resolves every pending call with false.",
  importExample: 'import { CueProvider, useDialogs } from "@gridra-ui/react";',
  props: [
    { name: "confirm(options)", type: "(options) => Promise<boolean>", description: "true when OK is chosen, false otherwise." },
    { name: "options.title", type: "ReactNode", required: true, description: "Heading and accessible name of the dialog." },
    { name: "options.description", type: "ReactNode", description: "Text linked with aria-describedby." },
    { name: "options.confirmLabel", type: "ReactNode", default: '"OK"', description: "Label of the confirm button. The default comes from labels.cue.confirm." },
    { name: "options.cancelLabel", type: "ReactNode", default: '"Cancel"', description: "Label of the cancel button. The default comes from labels.cue.cancel." },
    { name: "options.destructive", type: "boolean", default: "false", description: "For actions that cannot be undone. Focus starts on Cancel and the confirm button uses the danger color." },
    { name: "options.immediate", type: "boolean", default: "false", description: "Show in front of the current confirm instead of waiting." },
  ],
  options: [
    "title, description",
    "confirmLabel, cancelLabel",
    "destructive",
    "immediate",
  ],
  features: [
    "One CueProvider handles both toasts and confirms. Its theme applies to both.",
    "A confirm called from an open Dialog appears in front of it.",
    "A call made while a Dialog opened after the current confirm is in front does not wait. Calls from parts placed inside a confirm do not wait either.",
    "Focus returns to where it was before the confirm.",
  ],
  usage: "Wrap the app with CueProvider and await confirm() where the answer is needed.",
  avoid: "Do not use confirm() for input forms or long content. Use Dialog for those.",
  compositions: ["useDialogs + useToast: confirm, then report the result."],
  examples: [
    {
      title: "Basic confirm",
      code: `import { Button, CueProvider, useDialogs } from "@gridra-ui/react";
import { useState } from "react";

function Publish() {
  const dialogs = useDialogs();
  const [answer, setAnswer] = useState("");

  const publish = async () => {
    const ok = await dialogs.confirm({
      title: "Publish the page?",
      description: "Anyone with the link can read it.",
    });
    setAnswer(ok ? "Published" : "Canceled");
  };

  return (
    <>
      <Button onClick={publish}>Publish page</Button>
      <output>{answer}</output>
    </>
  );
}

export default function Example() {
  return (
    <CueProvider>
      <Publish />
    </CueProvider>
  );
}`,
    },
    {
      title: "Destructive confirm",
      code: `import { Button, CueProvider, useDialogs, useToast } from "@gridra-ui/react";

function DeleteProject() {
  const dialogs = useDialogs();
  const toast = useToast();

  const remove = async () => {
    const ok = await dialogs.confirm({
      title: "Delete project?",
      description: "This cannot be undone.",
      confirmLabel: "Delete",
      cancelLabel: "Keep project",
      destructive: true,
    });
    if (ok) toast.show("Project deleted", { tone: "success" });
  };

  return <Button onClick={remove}>Delete project</Button>;
}

export default function Example() {
  return (
    <CueProvider>
      <DeleteProject />
    </CueProvider>
  );
}`,
    },
    {
      title: "Several confirms in a row",
      code: `import { Button, CueProvider, useDialogs } from "@gridra-ui/react";
import { useState } from "react";

function CloseFiles() {
  const dialogs = useDialogs();
  const [saved, setSaved] = useState("");

  const closeAll = async () => {
    // Both are requested at once. The second one waits for the first answer.
    const files = ["notes.md", "todo.md"];
    const answers = await Promise.all(
      files.map((file) => dialogs.confirm({ title: \`Save \${file}?\` })),
    );
    setSaved(\`Saved: \${answers.filter(Boolean).length}\`);
  };

  return (
    <>
      <Button onClick={closeAll}>Close all files</Button>
      <output>{saved}</output>
    </>
  );
}

export default function Example() {
  return (
    <CueProvider>
      <CloseFiles />
    </CueProvider>
  );
}`,
    },
    {
      title: "Japanese labels",
      code: `import {
  Button,
  CueProvider,
  LabelsProvider,
  useDialogs,
  type LabelsProviderProps,
} from "@gridra-ui/react";

const labels: LabelsProviderProps["labels"] = {
  cue: { closeToast: "通知を閉じる", confirm: "はい", cancel: "キャンセル" },
};

function DeleteFile() {
  const dialogs = useDialogs();

  return (
    <Button onClick={() => void dialogs.confirm({ title: "削除しますか？" })}>
      ファイルを削除
    </Button>
  );
}

export default function Example() {
  // LabelsProvider must wrap CueProvider.
  return (
    <LabelsProvider labels={labels}>
      <CueProvider>
        <DeleteFile />
      </CueProvider>
    </LabelsProvider>
  );
}`,
    },
    {
      title: "Custom markup with headless hook",
      code: `import { useDialog, useDialogQueue, type QueuedDialog } from "@gridra-ui/headless";
import { useState } from "react";

function Confirm({
  dialog,
  onSettle,
}: {
  dialog: QueuedDialog;
  onSettle: (id: string, confirmed: boolean) => void;
}) {
  const layer = useDialog({
    id: dialog.id,
    open: true,
    onOpenChange: () => onSettle(dialog.id, false),
    closeOnOutsidePress: false,
  });

  return (
    <div {...layer.getContentProps({ role: "alertdialog" })}>
      <h2 id={layer.titleId}>{dialog.options.title}</h2>
      <button {...layer.getCloseProps()}>No</button>
      <button type="button" onClick={() => onSettle(dialog.id, true)}>
        Yes
      </button>
    </div>
  );
}

export default function Example() {
  const queue = useDialogQueue();
  const [answer, setAnswer] = useState("");

  const ask = async () => {
    const ok = await queue.confirm({ title: "Archive this item?" });
    setAnswer(ok ? "Archived" : "Kept");
  };

  return (
    <section>
      <button type="button" onClick={ask}>Ask to archive</button>
      <output>{answer}</output>
      {queue.currentDialogs.map((dialog) => (
        <Confirm key={dialog.id} dialog={dialog} onSettle={queue.settle} />
      ))}
    </section>
  );
}`,
    },
  ],
  preview: (
    <CueProvider>
      <ConfirmPreview />
    </CueProvider>
  ),
  accessibility:
    "The dialog uses role=alertdialog with aria-modal, named by the title and described by the description. Focus starts on OK, or on Cancel when destructive is set. Tab stays inside the dialog and also reaches a visible toast. Escape cancels.",
};

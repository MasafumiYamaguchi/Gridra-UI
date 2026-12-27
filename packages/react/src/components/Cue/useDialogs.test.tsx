import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { StrictMode, useEffect, useState, type ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../Button";
import { Dialog } from "../Dialog";
import { LabelsProvider } from "../LabelsProvider";
import { Popover } from "../Popover";
import {
  CueProvider,
  useDialogs,
  useToast,
  type ConfirmOptions,
  type DialogsContextValue,
} from "./CueProvider";

let confirm: DialogsContextValue["confirm"];
let show: ReturnType<typeof useToast>["show"];

function Capture() {
  confirm = useDialogs().confirm;
  show = useToast().show;

  return <button type="button">Opener</button>;
}

function renderCue(children?: ReactNode) {
  return render(
    <CueProvider>
      <Capture />
      {children}
    </CueProvider>,
  );
}

const results: [string, boolean][] = [];
// unmountで答えの出る確認が次のテストに混ざらないよう、後始末を待ってから消す。
afterEach(async () => {
  await act(async () => cleanup());
  results.splice(0);
});

async function ask(title: string, options: Partial<ConfirmOptions> = {}) {
  await act(async () => {
    void confirm({ title, ...options }).then((value) =>
      results.push([title, value]),
    );
  });
}

const click = (element: HTMLElement) =>
  act(async () => void fireEvent.click(element));
const button = (name: string) => screen.getByRole("button", { name });
const titles = () =>
  screen
    .queryAllByRole("alertdialog")
    .map((dialog) => dialog.querySelector("h2")!.textContent);
const frontTitle = () =>
  document.body.lastElementChild!.querySelector("h2")?.textContent;
const pressEscape = () =>
  act(async () => void fireEvent.keyDown(document.activeElement!, { key: "Escape" }));

describe("useDialogs", () => {
  it("throws outside a CueProvider", () => {
    const Bad = () => {
      useDialogs();
      return null;
    };
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => render(<Bad />)).toThrow(
      "useDialogs must be used within a <CueProvider>",
    );
    error.mockRestore();
  });

  it("asks with an alertdialog and resolves true from OK", async () => {
    renderCue();
    await ask("Delete?", { description: "It cannot be undone." });

    const dialog = screen.getByRole("alertdialog", { name: "Delete?" });
    const description = dialog.getAttribute("aria-describedby")!;
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(document.getElementById(description)?.textContent).toBe(
      "It cannot be undone.",
    );
    expect(document.activeElement).toBe(button("OK"));
    // ページ全体のフッターとして読み上げられないようにする。
    expect(dialog.querySelector("header, footer")).toBeNull();

    await click(button("OK"));

    expect(results).toEqual([["Delete?", true]]);
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it.each(["Cancel", "Escape"])("resolves false from %s", async (how) => {
    renderCue();
    await ask("Delete?");

    if (how === "Escape") await pressEscape();
    else await click(button("Cancel"));

    expect(results).toEqual([["Delete?", false]]);
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("ignores a press outside", async () => {
    renderCue();
    await ask("Delete?");
    const backdrop = document.body.querySelector(".gridra-dialog__backdrop")!;

    fireEvent.pointerDown(backdrop);
    fireEvent.pointerDown(document.body);

    expect(titles()).toEqual(["Delete?"]);
    expect(results).toEqual([]);
  });

  it("starts at Cancel and marks OK when destructive", async () => {
    renderCue();
    await ask("Delete?", {
      destructive: true,
      confirmLabel: "Delete",
      cancelLabel: "Keep",
    });

    expect(document.activeElement).toBe(button("Keep"));
    expect(button("Delete").classList.contains("gridra-dialog__confirm--destructive")).toBe(true);
  });

  it("takes button names from LabelsProvider", async () => {
    render(
      <LabelsProvider labels={{ cue: { confirm: "はい", cancel: "やめる" } }}>
        <CueProvider>
          <Capture />
        </CueProvider>
      </LabelsProvider>,
    );
    await ask("削除しますか？");

    expect(button("はい")).toBeTruthy();
    expect(button("やめる")).toBeTruthy();
  });

  it("applies the provider theme to the portal", async () => {
    render(
      <CueProvider theme="ember">
        <Capture />
      </CueProvider>,
    );
    await ask("Delete?");

    const backdrop = document.body.querySelector(".gridra-dialog__backdrop")!;
    expect(backdrop.classList.contains("gridra-portal-root")).toBe(true);
    expect(backdrop.classList.contains("gridra-theme-ember")).toBe(true);
  });
});

describe("confirm order", () => {
  it("shows calls made in the same tick one at a time, first in first out", async () => {
    renderCue();
    await act(async () => {
      for (const title of ["A", "B", "C"]) {
        void confirm({ title }).then((value) => results.push([title, value]));
      }
    });

    for (const [title, name] of [["A", "OK"], ["B", "Cancel"], ["C", "OK"]]) {
      expect(titles()).toEqual([title]);
      await click(button(name));
    }

    expect(results).toEqual([["A", true], ["B", false], ["C", true]]);
    expect(titles()).toEqual([]);
  });

  it("supports sequential awaits and returns focus to the opener", async () => {
    renderCue();
    const opener = button("Opener");
    opener.focus();
    let done: boolean[] = [];
    await act(async () => {
      void (async () => {
        const first = await confirm({ title: "A" });
        const second = await confirm({ title: "B" });
        done = [first, second];
      })();
    });

    await click(button("OK"));
    expect(titles()).toEqual(["B"]);
    await click(button("OK"));

    expect(done).toEqual([true, true]);
    expect(document.activeElement).toBe(opener);
  });

  it("returns focus to the opener after a chain of queued confirms", async () => {
    renderCue();
    const opener = button("Opener");
    opener.focus();
    await ask("A");
    await ask("B", { destructive: true });
    await ask("C");

    await click(button("OK"));
    expect(document.activeElement).toBe(button("Cancel"));
    await click(button("Cancel"));
    expect(document.activeElement).toBe(button("OK"));
    await click(button("OK"));

    expect(document.activeElement).toBe(opener);
  });

  it("answers only once on a double click", async () => {
    renderCue();
    await ask("A");
    await ask("B");
    const ok = button("OK");

    await act(async () => {
      fireEvent.click(ok);
      fireEvent.click(ok);
    });

    expect(results).toEqual([["A", true]]);
    expect(titles()).toEqual(["B"]);
  });

  it("puts an immediate confirm in front and keeps the waiting order", async () => {
    renderCue();
    await ask("A");
    await ask("B");
    await ask("Now", { immediate: true });

    expect(frontTitle()).toBe("Now");
    await click(screen.getAllByRole("button", { name: "OK" })[1]);
    expect(titles()).toEqual(["A"]);
    await click(button("OK"));
    expect(titles()).toEqual(["B"]);
  });

  it("does not share a queue with toasts", async () => {
    renderCue();
    await act(async () => show("Saved"));
    await ask("A");

    expect(screen.getByRole("status").textContent).toBe("Saved");
    expect(titles()).toEqual(["A"]);
  });

  it("does not wait when called from parts inside a confirm", async () => {
    function More() {
      const dialogs = useDialogs();

      return <Button onClick={() => void dialogs.confirm({ title: "Inner" })}>More</Button>;
    }
    renderCue();
    await ask("Outer", { description: <More /> });
    await ask("Waiting");

    await click(button("More"));

    expect(titles()).toEqual(["Outer", "Inner"]);
    expect(frontTitle()).toBe("Inner");
  });

  function WithDialog() {
    const [open, setOpen] = useState(false);
    const dialogs = useDialogs();

    return (
      <>
        <button onClick={() => setOpen(true)} type="button">Open settings</button>
        <Dialog onOpenChange={setOpen} open={open} title="Settings">
          <Button onClick={() => void dialogs.confirm({ title: "From settings" })}>Ask</Button>
        </Dialog>
      </>
    );
  }

  it("shows a confirm called from an open Dialog in front of it", async () => {
    renderCue(<WithDialog />);
    await click(button("Open settings"));
    button("Ask").focus();
    await click(button("Ask"));

    expect(frontTitle()).toBe("From settings");
    await click(button("OK"));
    expect(screen.getByRole("dialog", { name: "Settings" })).toBeTruthy();
    expect(document.activeElement).toBe(button("Ask"));
  });

  it("does not wait while a Dialog opened after the current confirm is in front", async () => {
    renderCue(<WithDialog />);
    await ask("First");
    // 確認の表示中に、時間や通信の結果でDialogが開いた場合。
    await click(screen.getByText("Open settings"));
    await click(button("Ask"));

    expect(frontTitle()).toBe("From settings");
    expect(titles()).toContain("First");
  });

  it("waits when the Dialog was already open before the current confirm", async () => {
    renderCue(<WithDialog />);
    await click(button("Open settings"));
    await ask("First");
    await ask("Second");

    expect(titles()).toEqual(["First"]);
  });

  it("resolves every pending confirm with false on unmount", async () => {
    const { unmount } = renderCue();
    await ask("A");
    await ask("B");
    const late = confirm;

    await act(async () => unmount());

    expect(results).toEqual([["A", false], ["B", false]]);
    await expect(late({ title: "Late" })).resolves.toBe(false);
    expect(document.body.querySelector(".gridra-dialog__backdrop")).toBeNull();
  });

  it("works in StrictMode", async () => {
    render(
      <StrictMode>
        <CueProvider>
          <Capture />
        </CueProvider>
      </StrictMode>,
    );
    const opener = button("Opener");
    opener.focus();
    await ask("A");
    await ask("B");

    await click(button("OK"));
    await click(button("Cancel"));

    expect(results).toEqual([["A", true], ["B", false]]);
    expect(document.activeElement).toBe(opener);
  });
});

describe("toast with overlays", () => {
  it("does not close an open Popover when the toast is pressed", async () => {
    renderCue(
      <Popover defaultOpen trigger={<button type="button">Anchor</button>}>
        Popover body
      </Popover>,
    );
    await act(async () => show("Saved"));

    fireEvent.pointerDown(button("Close notification"));

    expect(screen.getByText("Popover body")).toBeTruthy();
  });

  it.each(["Dialog", "confirm"])("reaches the toast with Tab from a modal %s", async (kind) => {
    renderCue(
      kind === "Dialog" ? (
        <Dialog defaultOpen showCloseButton={false} title="Modal">
          <button type="button">Only</button>
        </Dialog>
      ) : null,
    );
    if (kind === "confirm") await ask("Modal");
    await act(async () => show("Saved"));
    const last = button(kind === "Dialog" ? "Only" : "OK");
    last.focus();

    fireEvent.keyDown(last, { key: "Tab" });
    expect(document.activeElement).toBe(button("Close notification"));

    fireEvent.keyDown(document.activeElement!, { key: "Tab" });
    expect(document.activeElement).toBe(button(kind === "Dialog" ? "Only" : "Cancel"));
  });
});

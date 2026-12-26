import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { StrictMode, startTransition, useEffect, type ReactNode } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { Dialog } from "../Dialog";
import { CueProvider, useDialogs, useToast } from "./CueProvider";

let cue: ReturnType<typeof useDialogs> & ReturnType<typeof useToast>;

function Capture({ children }: { children?: ReactNode }) {
  cue = { ...useDialogs(), ...useToast() };

  return <>{children}</>;
}

const flush = () => act(async () => {});
const titles = () =>
  screen.queryAllByRole("alertdialog").map((dialog) => dialog.querySelector("h2")?.textContent);

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it("shows a confirm that an async transition is waiting for", async () => {
  render(<CueProvider><Capture /></CueProvider>);
  const answered = vi.fn();
  await act(async () => {
    startTransition(async () => {
      answered(await cue.confirm({ title: "Save?" }));
    });
  });

  expect(titles()).toEqual(["Save?"]);

  await act(async () => fireEvent.click(screen.getByRole("button", { name: "OK" })));
  expect(answered).toHaveBeenCalledWith(true);
});

it("shows a toast before an async transition finishes", async () => {
  render(<CueProvider><Capture /></CueProvider>);
  let finish = () => {};
  await act(async () => {
    startTransition(async () => {
      cue.show("Saving");
      await new Promise<void>((resolve) => { finish = resolve; });
    });
  });

  expect(screen.getByRole("status").textContent).toBe("Saving");
  await act(async () => finish());
});

it("opens every confirm called from a Dialog that is in front of an older confirm", async () => {
  function Late({ open }: { open: boolean }) {
    return <Dialog open={open} title="Late">Body</Dialog>;
  }
  const view = (open: boolean) => <CueProvider><Capture><Late open={open} /></Capture></CueProvider>;
  const { rerender } = render(view(false));
  act(() => void cue.confirm({ title: "background" }));
  rerender(view(true));

  act(() => {
    void cue.confirm({ title: "first" }).then(() => cue.confirm({ title: "third" }));
    void cue.confirm({ title: "second" });
  });
  expect(titles()).toEqual(["background", "first"]);

  for (const next of ["second", "third"]) {
    await act(async () => fireEvent.keyDown(document, { key: "Escape" }));
    expect(titles()).toEqual(["background", next]);
  }
  await act(async () => fireEvent.keyDown(document, { key: "Escape" }));
  expect(titles()).toEqual(["background"]);
});

it("opens a confirm from a mount effect in StrictMode", async () => {
  const answered = vi.fn();
  function OnMount() {
    const { confirm } = useDialogs();
    useEffect(() => {
      void confirm({ title: "Welcome" }).then(answered);
    }, [confirm]);

    return null;
  }
  render(<StrictMode><CueProvider><OnMount /></CueProvider></StrictMode>);
  await flush();

  expect(titles()).toEqual(["Welcome"]);
  expect(answered).not.toHaveBeenCalled();
});

it("provides both hooks to parts placed inside a toast", () => {
  function Undo() {
    const { confirm } = useDialogs();

    return <button onClick={() => void confirm({ title: "Undo?" })}>Undo</button>;
  }
  render(<CueProvider><Capture /></CueProvider>);
  act(() => cue.show(<Undo />));
  fireEvent.click(screen.getByRole("button", { name: "Undo" }));

  expect(titles()).toEqual(["Undo?"]);
});

it("does not let the timer of an interrupted toast close the urgent one", () => {
  vi.useFakeTimers();
  render(<CueProvider><Capture /></CueProvider>);
  act(() => cue.show("Old", { duration: 200 }));
  act(() => {
    vi.advanceTimersByTime(199);
    cue.show("Urgent", { duration: 1000, immediate: true });
    vi.advanceTimersByTime(5);
  });
  act(() => vi.advanceTimersByTime(500));

  expect(screen.getByRole("status").textContent).toBe("Urgent");
});

it("does not restart the exit when close is pressed again", () => {
  vi.useFakeTimers();
  render(<CueProvider><Capture /></CueProvider>);
  act(() => cue.show("Message"));
  for (const wait of [0, 100]) {
    act(() => vi.advanceTimersByTime(wait));
    fireEvent.click(screen.getByRole("button", { name: "Close notification" }));
  }
  act(() => vi.advanceTimersByTime(60));

  expect(screen.queryByRole("status")).toBeNull();
});

it("ignores the second click of a double click and a held Enter", async () => {
  render(<CueProvider><Capture /></CueProvider>);
  act(() => void cue.confirm({ title: "Read me" }));
  const ok = screen.getByRole("button", { name: "OK" });
  fireEvent.click(ok, { detail: 2 });
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }), { detail: 2 });

  expect(fireEvent.keyDown(ok, { key: "Enter", repeat: true })).toBe(false);
  expect(fireEvent.keyDown(ok, { key: "Enter" })).toBe(true);
  expect(titles()).toEqual(["Read me"]);
});

it("returns focus past a toast that disappeared while its confirm was open", async () => {
  function Ask() {
    const { confirm } = useDialogs();

    return <button onClick={() => void confirm({ title: "Sure?" })}>Ask</button>;
  }
  render(<CueProvider><Capture><input aria-label="field" /></Capture></CueProvider>);
  screen.getByLabelText("field").focus();
  act(() => cue.show(<Ask />, { duration: 30 }));
  const ask = screen.getByRole("button", { name: "Ask" });
  act(() => ask.focus());
  fireEvent.click(ask);
  await act(() => new Promise((resolve) => setTimeout(resolve, 300)));
  expect(screen.queryByText("Ask")).toBeNull();

  await act(async () => fireEvent.click(screen.getByRole("button", { name: "OK" })));
  expect(document.activeElement).toBe(screen.getByLabelText("field"));
});

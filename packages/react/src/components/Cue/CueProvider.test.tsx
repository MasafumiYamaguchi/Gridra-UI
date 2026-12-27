import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { StrictMode, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LabelsProvider } from "../LabelsProvider";
import { CueProvider, useToast, type ToastOptions } from "./CueProvider";

function ToastTrigger({
  message = "Test message",
  options,
}: {
  message?: string;
  options?: Parameters<ReturnType<typeof useToast>["show"]>[1];
}) {
  const { show } = useToast();
  return (
    <button onClick={() => show(message, options)} type="button">
      Show toast
    </button>
  );
}

const click = (el: HTMLElement) => fireEvent.click(el);

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

// 一時停止の残り時間はperformance.nowで測るため、一緒に偽物にする。
const useClock = () =>
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] });
const advance = (ms: number) => act(() => void vi.advanceTimersByTime(ms));
const toastElement = () =>
  document.body.querySelector<HTMLElement>(".gridra-toast");
const message = () =>
  document.body.querySelector(".gridra-toast__message")?.textContent ?? null;
const closeButton = () =>
  screen.getByRole("button", { name: "Close notification" });

function Buttons({ entries }: { entries: [string, string, ToastOptions?][] }) {
  const { show } = useToast();

  return entries.map(([name, text, options]) => (
    <button key={name} onClick={() => show(text, options)} type="button">
      {name}
    </button>
  ));
}

const press = (name: string) => click(screen.getByRole("button", { name }));

describe("Toast", () => {
  it("renders children", () => {
    render(
      <CueProvider>
        <div>Hello</div>
      </CueProvider>,
    );
    expect(screen.getByText("Hello")).toBeTruthy();
  });

  it("throws when useToast is called outside a Provider", () => {
    const BadComponent = () => {
      useToast();
      return null;
    };

    expect(() => render(<BadComponent />)).toThrow(
      "useToast must be used within a <CueProvider>",
    );
  });

  it("shows toast via portal when show() is called", () => {
    render(
      <CueProvider>
        <ToastTrigger />
      </CueProvider>,
    );

    click(screen.getByRole("button", { name: "Show toast" }));

    const toast = screen.getByRole("status");
    expect(toast.textContent).toContain("Test message");
    expect(toast.className).toBe("gridra-toast__message");
    expect(toastElement()?.className).toBe("gridra-toast gridra-toast--neutral");
    // 閉じるボタンの名前は、読み上げる本文に含めない。
    expect(toast.textContent).toBe("Test message");
    expect(closeButton().getAttribute("aria-describedby")).toBe(toast.id);
  });

  it("hides toast after 5 seconds by default", () => {
    vi.useFakeTimers();

    render(
      <CueProvider>
        <ToastTrigger />
      </CueProvider>,
    );

    click(screen.getByRole("button", { name: "Show toast" }));

    expect(screen.getByRole("status")).toBeTruthy();

    advance(4999);

    expect(toastElement()?.className).not.toContain("gridra-toast--exiting");

    advance(1);

    expect(toastElement()?.className).toContain("gridra-toast--exiting");

    advance(150);

    expect(screen.queryByRole("status")).toBeNull();
  });

  it("respects duration override", () => {
    vi.useFakeTimers();

    render(
      <CueProvider>
        <ToastTrigger options={{ duration: 1000 }} />
      </CueProvider>,
    );

    click(screen.getByRole("button", { name: "Show toast" }));

    expect(screen.getByRole("status")).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(1200);
    });

    expect(screen.queryByRole("status")).toBeNull();

    vi.useRealTimers();
  });

  it("queues multiple toasts and shows them FIFO", () => {
    vi.useFakeTimers();

    render(
      <CueProvider>
        <ToastTrigger message="First" />
        <ToastTrigger message="Second" />
      </CueProvider>,
    );

    const [btn1, btn2] = screen.getAllByRole("button", { name: "Show toast" });

    click(btn1);
    click(btn2);

    expect(screen.getByRole("status").textContent).toContain("First");

    act(() => {
      vi.advanceTimersByTime(5200);
    });

    expect(screen.getByRole("status").textContent).toContain("Second");

    act(() => {
      vi.advanceTimersByTime(5200);
    });

    expect(screen.queryByRole("status")).toBeNull();

    vi.useRealTimers();
  });

  it("plays the exit animation before showing the next queued toast", () => {
    vi.useFakeTimers();

    render(
      <CueProvider>
        <ToastTrigger message="First" options={{ duration: 1000 }} />
        <ToastTrigger message="Second" options={{ duration: 1000 }} />
      </CueProvider>,
    );

    const [btn1, btn2] = screen.getAllByRole("button", { name: "Show toast" });

    click(btn1);
    click(btn2);

    expect(message()).toBe("First");
    expect(toastElement()?.className).not.toContain("gridra-toast--exiting");

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(message()).toBe("First");
    expect(toastElement()?.className).toContain("gridra-toast--exiting");

    act(() => {
      vi.advanceTimersByTime(150);
    });

    expect(message()).toBe("Second");
    expect(toastElement()?.className).not.toContain("gridra-toast--exiting");

    vi.useRealTimers();
  });

  it.each([
    ["neutral", "status"],
    ["accent", "status"],
    ["info", "status"],
    ["success", "status"],
    ["warning", "alert"],
    ["danger", "alert"],
  ] as const)("announces the %s tone with role %s", (tone, role) => {
    render(
      <CueProvider>
        <ToastTrigger options={{ tone }} />
      </CueProvider>,
    );

    click(screen.getByRole("button", { name: "Show toast" }));

    expect(screen.getByRole(role).textContent).toBe("Test message");
    expect(toastElement()?.classList.contains(`gridra-toast--${tone}`)).toBe(true);
  });

  describe("screen reader announcements", () => {
    // 本文は aria-live="off" なので、読み上げ用の領域だけが見つかる。
    const regions = () =>
      [...document.body.querySelectorAll<HTMLElement>('[aria-live="polite"]')];

    it("puts the text into a region that was already there, then clears it", () => {
      useClock();
      const { unmount } = render(
        <StrictMode>
          <CueProvider>
            <ToastTrigger />
          </CueProvider>
        </StrictMode>,
      );
      const [region] = regions();

      expect(regions()).toHaveLength(1);
      expect(region.textContent).toBe("");

      click(screen.getByRole("button", { name: "Show toast" }));

      expect(screen.getByRole("status").getAttribute("aria-live")).toBe("off");

      advance(100);

      expect(regions()).toEqual([region]);
      expect(region.textContent).toBe("Test message");

      advance(1000);

      expect(region.textContent).toBe("");
      expect(screen.getByRole("status").textContent).toBe("Test message");

      unmount();

      expect(regions()).toHaveLength(0);
      expect(vi.getTimerCount()).toBe(0);
    });

    it("announces every queued toast, even with the same text", () => {
      useClock();
      render(
        <CueProvider>
          <ToastTrigger options={{ duration: 500 }} />
        </CueProvider>,
      );
      const button = screen.getByRole("button", { name: "Show toast" });
      click(button);
      click(button);
      advance(100);
      const first = regions()[0].firstChild;

      expect(first?.textContent).toBe("Test message");

      advance(400);
      advance(150);

      expect(regions()[0].textContent).toBe("");

      advance(100);

      expect(regions()[0].textContent).toBe("Test message");
      expect(regions()[0].firstChild).not.toBe(first);
    });

    it("leaves alerts to role=alert", () => {
      useClock();
      render(
        <CueProvider>
          <ToastTrigger options={{ tone: "danger" }} />
        </CueProvider>,
      );
      click(screen.getByRole("button", { name: "Show toast" }));
      advance(100);

      expect(screen.getByRole("alert").getAttribute("aria-live")).toBeNull();
      expect(regions()[0].textContent).toBe("");
    });

    it("announces a message that changes while it is shown", async () => {
      function Upload() {
        const [done, setDone] = useState(false);
        return (
          <button onClick={() => setDone(true)} type="button">
            {done ? "Upload finished" : "Uploading"}
          </button>
        );
      }
      function Trigger() {
        const { show } = useToast();
        return (
          <button onClick={() => show(<Upload />)} type="button">
            Upload
          </button>
        );
      }
      useClock();
      render(
        <CueProvider>
          <Trigger />
        </CueProvider>,
      );
      click(screen.getByRole("button", { name: "Upload" }));
      advance(100);

      expect(regions()[0].textContent).toBe("Uploading");

      // MutationObserverはタイマーではなく、microtaskで知らせる。
      await act(async () => click(screen.getByRole("button", { name: "Uploading" })));
      advance(100);

      expect(regions()[0].textContent).toBe("Upload finished");
    });

    it("separates blocks, uses names of images and skips hidden parts", () => {
      useClock();
      function Rich() {
        const { show } = useToast();
        return (
          <button
            onClick={() =>
              show(
                <>
                  <span aria-hidden="true">*</span>
                  <span hidden>Not shown</span>
                  <span style={{ display: "none" }}>Not shown</span>
                  <img alt="Done" />
                  <p>Saved</p>
                  <p>3 files</p>
                </>,
              )
            }
            type="button"
          >
            Rich
          </button>
        );
      }
      render(
        <CueProvider>
          <Rich />
        </CueProvider>,
      );
      click(screen.getByRole("button", { name: "Rich" }));
      advance(100);

      expect(regions()[0].textContent).toBe("Done Saved 3 files");
    });
  });

  it("passes className to toast element", () => {
    render(
      <CueProvider>
        <ToastTrigger options={{ className: "custom-toast" }} />
      </CueProvider>,
    );

    click(screen.getByRole("button", { name: "Show toast" }));

    expect(toastElement()?.className).toContain("custom-toast");
  });

  it("renders a non-root viewport with theme class in portal", () => {
    const root = document.createElement("div");
    root.className = "gridra-theme-ember";
    document.body.appendChild(root);

    render(
      <CueProvider theme="dark">
        <ToastTrigger />
      </CueProvider>,
    );

    click(screen.getByRole("button", { name: "Show toast" }));

    const viewport = document.body.querySelector(".gridra-toast__viewport");
    expect(viewport).toBeTruthy();
    expect(viewport!.className).toContain("gridra-toast__portal");
    expect(viewport!.className).toContain("gridra-portal-root");
    expect(viewport!.className).not.toContain("gridra-root");
    expect(viewport!.className).toContain("gridra-theme-dark");

    document.body.removeChild(root);
  });

  it("inherits a custom theme without an anchor element", () => {
    const { rerender } = render(
      <div>
        <CueProvider theme="studio-blue">
          <ToastTrigger />
        </CueProvider>
      </div>,
    );

    click(screen.getByRole("button", { name: "Show toast" }));

    const viewport = document.body.querySelector(".gridra-toast__viewport");
    expect(viewport?.className).toContain("gridra-theme-studio-blue");

    rerender(
      <div>
        <CueProvider theme="ember">
          <ToastTrigger />
        </CueProvider>
      </div>,
    );

    expect(viewport?.className).toContain("gridra-theme-ember");
    expect(viewport?.className).not.toContain("gridra-theme-studio-blue");
  });

  it("keeps provider children visible while the viewport is mounted", () => {
    render(
      <CueProvider>
        <ToastTrigger />
        <main aria-label="App content">Visible app content</main>
      </CueProvider>,
    );

    click(screen.getByRole("button", { name: "Show toast" }));

    expect(screen.getByLabelText("App content").textContent).toContain(
      "Visible app content",
    );
    expect(document.body.querySelector(".gridra-toast__viewport")).toBeTruthy();
  });

  it("cleans up timer on unmount", () => {
    vi.useFakeTimers();

    const { unmount } = render(
      <CueProvider>
        <ToastTrigger />
      </CueProvider>,
    );

    click(screen.getByRole("button", { name: "Show toast" }));

    expect(screen.getByRole("status")).toBeTruthy();

    unmount();

    vi.advanceTimersByTime(5000);

    expect(document.body.querySelector(".gridra-toast__viewport")).toBeNull();

    vi.useRealTimers();
  });
});

describe("Toast timing", () => {
  const renderToasts = (entries: [string, string, ToastOptions?][]) =>
    render(
      <CueProvider>
        <button type="button">Opener</button>
        <Buttons entries={entries} />
      </CueProvider>,
    );

  it.each(["hover", "focus"])("pauses on %s and resumes with the remaining time", (how) => {
    useClock();
    renderToasts([["show", "Saved"]]);
    press("show");
    advance(3000);
    const enter = () =>
      how === "hover"
        ? void fireEvent.pointerEnter(toastElement()!)
        : act(() => closeButton().focus());
    const leave = () =>
      how === "hover"
        ? void fireEvent.pointerLeave(toastElement()!)
        : act(() => closeButton().blur());

    enter();
    advance(60_000);
    expect(message()).toBe("Saved");

    leave();
    advance(1999);
    expect(toastElement()?.className).not.toContain("gridra-toast--exiting");
    advance(1);
    expect(toastElement()?.className).toContain("gridra-toast--exiting");
  });

  it("stays paused until both the pointer and the focus have left", () => {
    useClock();
    renderToasts([["show", "Saved"]]);
    press("show");
    advance(1000);

    fireEvent.pointerEnter(toastElement()!);
    act(() => closeButton().focus());
    fireEvent.pointerLeave(toastElement()!);
    advance(60_000);
    expect(toastElement()?.className).not.toContain("gridra-toast--exiting");

    fireEvent.pointerEnter(toastElement()!);
    act(() => closeButton().blur());
    advance(60_000);
    expect(toastElement()?.className).not.toContain("gridra-toast--exiting");

    fireEvent.pointerLeave(toastElement()!);
    advance(3999);
    expect(toastElement()?.className).not.toContain("gridra-toast--exiting");
    advance(1);
    expect(toastElement()?.className).toContain("gridra-toast--exiting");
  });

  it("adds up the remaining time over several pauses", () => {
    useClock();
    renderToasts([["show", "Saved"]]);
    press("show");
    for (let index = 0; index < 4; index += 1) {
      advance(1000);
      fireEvent.pointerEnter(toastElement()!);
      advance(10_000);
      fireEvent.pointerLeave(toastElement()!);
    }

    advance(999);
    expect(toastElement()?.className).not.toContain("gridra-toast--exiting");
    advance(1);
    expect(toastElement()?.className).toContain("gridra-toast--exiting");
  });

  it("does not carry a pause over to the next toast", () => {
    useClock();
    renderToasts([["a", "A"], ["b", "B"]]);
    press("a");
    press("b");
    fireEvent.pointerEnter(toastElement()!);
    click(closeButton());
    advance(150);
    expect(message()).toBe("B");

    advance(5150);
    expect(message()).toBeNull();
  });

  it("keeps an Infinity toast until it is closed", () => {
    useClock();
    renderToasts([["show", "Stays", { duration: Infinity }]]);
    press("show");
    advance(2 ** 31);
    fireEvent.pointerEnter(toastElement()!);
    fireEvent.pointerLeave(toastElement()!);
    advance(2 ** 31);
    expect(message()).toBe("Stays");

    click(closeButton());
    advance(150);
    expect(message()).toBeNull();
  });

  it("shows an immediate toast first, then the current one again from the start", () => {
    useClock();
    renderToasts([
      ["a", "A"],
      ["b", "B"],
      ["now", "Now", { immediate: true, duration: 1000 }],
    ]);
    press("a");
    press("b");
    advance(4000);
    press("now");
    expect(message()).toBe("Now");

    advance(1150);
    expect(message()).toBe("A");
    advance(4999);
    expect(toastElement()?.className).not.toContain("gridra-toast--exiting");
    advance(151);
    expect(message()).toBe("B");
  });

  it("puts the latest of two immediate toasts in front", () => {
    useClock();
    renderToasts([
      ["a", "A"],
      ["one", "One", { immediate: true }],
      ["two", "Two", { immediate: true }],
    ]);
    press("a");
    press("one");
    press("two");

    for (const expected of ["Two", "One", "A"]) {
      expect(message()).toBe(expected);
      advance(5000);
      advance(150);
    }
    expect(message()).toBeNull();
  });

  it("does not repeat a toast that was leaving when an immediate one arrived", () => {
    useClock();
    renderToasts([
      ["a", "A", { duration: 100 }],
      ["b", "B"],
      ["now", "Now", { immediate: true, duration: 1000 }],
    ]);
    press("a");
    press("b");
    advance(100);
    press("now");

    expect(message()).toBe("Now");
    expect(toastElement()?.className).not.toContain("gridra-toast--exiting");
    // 前の通知の終了予約が残っていると、ここで次へ進んでしまう。
    advance(150);
    expect(message()).toBe("Now");
    advance(1000);
    expect(message()).toBe("B");
  });

  it.each(["close button", "immediate"])(
    "returns focus when the focused toast goes away by %s",
    (how) => {
      useClock();
      renderToasts([
        ["a", "A"],
        ["now", "Now", { immediate: true }],
      ]);
      const opener = screen.getByRole("button", { name: "Opener" });
      press("a");
      act(() => opener.focus());
      act(() => closeButton().focus());

      if (how === "close button") {
        click(closeButton());
        advance(150);
      } else {
        press("now");
      }

      expect(document.activeElement).toBe(opener);
    },
  );

  it("leaves focus alone when it already moved away from the toast", () => {
    useClock();
    renderToasts([["a", "A"]]);
    const opener = screen.getByRole("button", { name: "Opener" });
    const other = screen.getByRole("button", { name: "a" });
    press("a");
    act(() => opener.focus());
    act(() => closeButton().focus());
    act(() => other.focus());
    advance(5150);

    expect(message()).toBeNull();
    expect(document.activeElement).toBe(other);
  });

  it("works in StrictMode", () => {
    useClock();
    render(
      <StrictMode>
        <CueProvider>
          <Buttons entries={[["a", "A"], ["b", "B"]]} />
        </CueProvider>
      </StrictMode>,
    );
    press("a");
    press("b");
    advance(3000);
    fireEvent.pointerEnter(toastElement()!);
    advance(60_000);
    fireEvent.pointerLeave(toastElement()!);
    advance(1999);
    expect(toastElement()?.className).not.toContain("gridra-toast--exiting");
    advance(151);
    expect(message()).toBe("B");
    advance(5150);
    expect(message()).toBeNull();
  });

  it("takes the close button name from LabelsProvider", () => {
    render(
      <LabelsProvider labels={{ cue: { closeToast: "通知を閉じる" } }}>
        <CueProvider>
          <Buttons entries={[["a", "A"]]} />
        </CueProvider>
      </LabelsProvider>,
    );
    press("a");

    expect(screen.getByRole("button", { name: "通知を閉じる" })).toBeTruthy();
  });

  it("places the viewport with toastPosition", () => {
    render(
      <CueProvider toastPosition="top">
        <Buttons entries={[["a", "A"]]} />
      </CueProvider>,
    );
    press("a");

    expect(
      document.body.querySelector(".gridra-toast__viewport--top"),
    ).toBeTruthy();
  });
});

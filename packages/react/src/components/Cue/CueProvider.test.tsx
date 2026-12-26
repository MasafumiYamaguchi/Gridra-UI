import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CueProvider, useToast } from "./CueProvider";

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
});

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
    expect(toast.className).toContain("gridra-toast");
  });

  it("hides toast after default duration", () => {
    vi.useFakeTimers();

    render(
      <CueProvider>
        <ToastTrigger />
      </CueProvider>,
    );

    click(screen.getByRole("button", { name: "Show toast" }));

    expect(screen.getByRole("status")).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(3200);
    });

    expect(screen.queryByRole("status")).toBeNull();

    vi.useRealTimers();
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
      vi.advanceTimersByTime(3200);
    });

    expect(screen.getByRole("status").textContent).toContain("Second");

    act(() => {
      vi.advanceTimersByTime(3200);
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

    const firstToast = screen.getByRole("status");
    expect(firstToast.textContent).toContain("First");
    expect(firstToast.className).not.toContain("gridra-toast--exiting");

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(screen.getByRole("status").textContent).toContain("First");
    expect(screen.getByRole("status").className).toContain("gridra-toast--exiting");

    act(() => {
      vi.advanceTimersByTime(150);
    });

    expect(screen.getByRole("status").textContent).toContain("Second");
    expect(screen.getByRole("status").className).not.toContain("gridra-toast--exiting");

    vi.useRealTimers();
  });

  it("applies explicit role override", () => {
    render(
      <CueProvider>
        <ToastTrigger options={{ role: "alert" }} />
      </CueProvider>,
    );

    click(screen.getByRole("button", { name: "Show toast" }));

    expect(screen.getByRole("alert")).toBeTruthy();
  });

  it("passes className to toast element", () => {
    render(
      <CueProvider>
        <ToastTrigger options={{ className: "custom-toast" }} />
      </CueProvider>,
    );

    click(screen.getByRole("button", { name: "Show toast" }));

    expect(screen.getByRole("status").className).toContain("custom-toast");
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

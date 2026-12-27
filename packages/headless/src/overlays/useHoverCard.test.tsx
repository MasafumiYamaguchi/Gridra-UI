import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useHoverCard } from "../index";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function Example({ disabled = false }) {
  const c = useHoverCard({ openDelay: 10, closeDelay: 10, disabled });

  return (
    <>
      <button {...c.getTriggerProps()}>Open</button>
      {c.open ? (
        <div {...c.getContentProps()} aria-label="Custom card">
          <button>Inner</button>
        </div>
      ) : null}
    </>
  );
}

it("opens custom content and retains it when focus moves inside the card", () => {
  vi.useFakeTimers();
  render(<Example />);
  const trigger = screen.getByRole("button", { name: "Open" });

  fireEvent.focus(trigger);

  act(() => vi.advanceTimersByTime(10));
  const inner = screen.getByRole("button", { name: "Inner" });

  fireEvent.blur(trigger, { relatedTarget: inner });

  act(() => vi.advanceTimersByTime(20));

  expect(screen.getByRole("dialog")).toBeTruthy();

  fireEvent.keyDown(document, { key: "Escape" });

  expect(screen.queryByRole("dialog")).toBeNull();
});

it("cancels pending timers on unmount and does not open when disabled", () => {
  vi.useFakeTimers();
  const { rerender, unmount } = render(<Example disabled />);

  fireEvent.focus(screen.getByRole("button"));

  act(() => vi.runAllTimers());

  expect(screen.queryByRole("dialog")).toBeNull();

  rerender(<Example />);
  fireEvent.focus(screen.getByRole("button"));
  unmount();

  expect(vi.getTimerCount()).toBe(0);
});

it("applies the shared blur handling to the card and closes after closeDelay", () => {
  vi.useFakeTimers();
  render(<Example />);
  const trigger = screen.getByRole("button", { name: "Open" });

  fireEvent.focus(trigger);

  act(() => vi.advanceTimersByTime(10));
  const card = screen.getByRole("dialog");

  expect(card.style.position).toBe("fixed");
  expect(trigger.getAttribute("aria-controls")).toBe(card.id);

  fireEvent.blur(card, { relatedTarget: trigger });

  act(() => vi.advanceTimersByTime(20));

  expect(screen.getByRole("dialog")).toBeTruthy();

  fireEvent.blur(screen.getByRole("dialog"), { relatedTarget: document.body });

  act(() => vi.advanceTimersByTime(9));

  expect(screen.getByRole("dialog")).toBeTruthy();

  act(() => vi.advanceTimersByTime(1));

  expect(screen.queryByRole("dialog")).toBeNull();
});

function CloseExample({ openDelay }: { openDelay: number }) {
  const c = useHoverCard({ openDelay });

  return (
    <>
      <button {...c.getTriggerProps()}>Open</button>
      {c.open ? (
        <div {...c.getContentProps()}>
          <button onClick={c.close}>Inner</button>
        </div>
      ) : null}
    </>
  );
}

it.each([0, 10])(
  "stays closed after close moves focus to the trigger (openDelay %i)",
  (openDelay) => {
    vi.useFakeTimers();
    render(<CloseExample openDelay={openDelay} />);
    const trigger = screen.getByRole("button", { name: "Open" });

    fireEvent.mouseEnter(trigger);
    act(() => vi.advanceTimersByTime(openDelay));
    const inner = screen.getByRole("button", { name: "Inner" });
    act(() => inner.focus());
    fireEvent.click(inner);
    act(() => vi.runAllTimers());

    expect(document.activeElement).toBe(trigger);
    expect(screen.queryByRole("dialog")).toBeNull();
  },
);

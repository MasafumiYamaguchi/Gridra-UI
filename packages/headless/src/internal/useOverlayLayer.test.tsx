import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { StrictMode, useRef, type ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useOverlayLayer } from "./useOverlayLayer";

afterEach(cleanup);

function Layer({
  children,
  closeOnEscape = true,
  closeOnOutsidePointerDown,
  disabled,
  modal,
  name,
  close,
  open = true,
}: {
  children?: ReactNode;
  closeOnEscape?: boolean;
  closeOnOutsidePointerDown?: boolean;
  disabled?: boolean;
  modal?: boolean;
  name?: string;
  close: () => void;
  open?: boolean;
}) {
  const contentRef = useRef<HTMLDivElement | null>(null);
  useOverlayLayer({
    open,
    disabled,
    modal,
    closeOnEscape,
    closeOnOutsidePointerDown,
    contentRef,
    close,
  });

  return (
    <div ref={contentRef} data-testid={name}>
      {children}
    </div>
  );
}

const pressEscape = () => fireEvent.keyDown(document.body, { key: "Escape" });

it.each([
  { name: "without StrictMode", Wrapper: ({ children }: { children: ReactNode }) => children },
  { name: "in StrictMode", Wrapper: StrictMode },
])("treats a child opened together with its parent as the front layer $name", ({ Wrapper }) => {
  const parent = vi.fn();
  const child = vi.fn();
  const view = (open: boolean) => (
    <Wrapper>
      <Layer close={parent} open={open}>
        <Layer close={child} open={open} />
      </Layer>
    </Wrapper>
  );
  const { rerender } = render(view(false));

  rerender(view(true));
  pressEscape();

  expect(child).toHaveBeenCalledOnce();
  expect(parent).not.toHaveBeenCalled();
});

it("keeps the stacking order and uses the latest options after a rerender", () => {
  const back = vi.fn();
  const front = vi.fn();
  const latestFront = vi.fn();
  const { rerender } = render(
    <>
      <Layer closeOnEscape={false} close={back} />
      <Layer close={front} />
    </>,
  );

  rerender(
    <>
      <Layer close={back} />
      <Layer close={latestFront} />
    </>,
  );
  pressEscape();

  expect(latestFront).toHaveBeenCalledOnce();
  expect(front).not.toHaveBeenCalled();
  expect(back).not.toHaveBeenCalled();
});

it("moves a layer to the front when it is shown again after being disabled", () => {
  const toggled = vi.fn();
  const other = vi.fn();
  const view = (disabled: boolean) => (
    <>
      <Layer disabled={disabled} close={toggled} />
      <Layer close={other} />
    </>
  );
  const { rerender } = render(view(false));

  rerender(view(true));
  pressEscape();
  expect(other).toHaveBeenCalledOnce();
  expect(toggled).not.toHaveBeenCalled();

  rerender(view(false));
  pressEscape();
  expect(toggled).toHaveBeenCalledOnce();
  expect(other).toHaveBeenCalledOnce();
});

it("removes the document listener once every layer has closed", () => {
  const add = vi.spyOn(document, "addEventListener");
  const remove = vi.spyOn(document, "removeEventListener");
  const { unmount } = render(
    <>
      <Layer close={() => {}} />
      <Layer close={() => {}} />
    </>,
  );
  const count = (spy: typeof add | typeof remove) =>
    spy.mock.calls.filter(([type]) => type === "keydown").length;

  expect(count(add)).toBe(1);
  unmount();
  expect(count(remove)).toBe(1);

  add.mockRestore();
  remove.mockRestore();
});

it("does not treat a press on a modal layer as outside the layers behind it", () => {
  const behind = vi.fn();
  const front = vi.fn();
  render(
    <>
      <Layer closeOnOutsidePointerDown close={behind} />
      <Layer modal close={() => {}} name="modal" />
      <Layer closeOnOutsidePointerDown close={front} />
      <button>Page</button>
    </>,
  );

  fireEvent.pointerDown(screen.getByTestId("modal"));
  expect(front).toHaveBeenCalledOnce();
  fireEvent.pointerDown(screen.getByText("Page"));
  expect(front).toHaveBeenCalledTimes(2);
  expect(behind).not.toHaveBeenCalled();
});

it("ignores presses outside a layer that did not opt in", () => {
  const close = vi.fn();
  render(<Layer close={close} />);

  fireEvent.pointerDown(document.body);
  expect(close).not.toHaveBeenCalled();
});

function OverlayWithTrigger({
  closeOnEscape = true,
  closeOnOutsidePointerDown = true,
  close,
}: {
  closeOnEscape?: boolean;
  closeOnOutsidePointerDown?: boolean;
  close: () => void;
}) {
  const contentRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  useOverlayLayer({
    open: true,
    closeOnEscape,
    closeOnOutsidePointerDown,
    contentRef,
    triggerRef,
    close,
  });

  return (
    <>
      <button ref={triggerRef}>Trigger</button>
      <div ref={contentRef}>
        <button>Inside</button>
      </div>
      <p>Outside</p>
    </>
  );
}

describe("useOverlayLayer with a trigger", () => {
  it("closes on Escape and on pointerdown outside the content and trigger", () => {
    const close = vi.fn();
    render(<OverlayWithTrigger close={close} />);

    fireEvent.pointerDown(screen.getByText("Inside"));
    fireEvent.pointerDown(screen.getByText("Trigger"));
    expect(close).not.toHaveBeenCalled();

    fireEvent.pointerDown(screen.getByText("Outside"));
    expect(close).toHaveBeenCalledTimes(1);

    const escape = new KeyboardEvent("keydown", {
      key: "Escape",
      cancelable: true,
    });
    document.dispatchEvent(escape);
    expect(close).toHaveBeenCalledTimes(2);
    expect(escape.defaultPrevented).toBe(true);
  });

  it("ignores Escape and outside pointerdown when disabled by options", () => {
    const close = vi.fn();
    render(
      <OverlayWithTrigger
        close={close}
        closeOnEscape={false}
        closeOnOutsidePointerDown={false}
      />,
    );

    fireEvent.keyDown(document, { key: "Escape" });
    fireEvent.pointerDown(screen.getByText("Outside"));

    expect(close).not.toHaveBeenCalled();
  });

  it("calls the latest close without re-registering listeners", () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = render(<OverlayWithTrigger close={first} />);
    rerender(<OverlayWithTrigger close={second} />);

    fireEvent.keyDown(document, { key: "Escape" });

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });
});

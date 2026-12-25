import { cleanup, fireEvent, render } from "@testing-library/react";
import { StrictMode, type ReactNode } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { useEscapeLayer } from "./useEscapeLayer";

afterEach(cleanup);

function Layer({
  children,
  closeOnEscape = true,
  modal,
  onEscape,
  open = true,
}: {
  children?: ReactNode;
  closeOnEscape?: boolean;
  modal?: boolean;
  onEscape: () => void;
  open?: boolean;
}) {
  useEscapeLayer({ open, closeOnEscape, modal, onEscape });

  return <>{children}</>;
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
      <Layer onEscape={parent} open={open}>
        <Layer onEscape={child} open={open} />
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
      <Layer closeOnEscape={false} onEscape={back} />
      <Layer onEscape={front} />
    </>,
  );

  rerender(
    <>
      <Layer onEscape={back} />
      <Layer onEscape={latestFront} />
    </>,
  );
  pressEscape();

  expect(latestFront).toHaveBeenCalledOnce();
  expect(front).not.toHaveBeenCalled();
  expect(back).not.toHaveBeenCalled();
});

it("removes the document listener once every layer has closed", () => {
  const add = vi.spyOn(document, "addEventListener");
  const remove = vi.spyOn(document, "removeEventListener");
  const { unmount } = render(
    <>
      <Layer onEscape={() => {}} />
      <Layer onEscape={() => {}} />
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

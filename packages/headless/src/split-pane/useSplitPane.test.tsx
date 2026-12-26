import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useSplitPane } from "../index";

afterEach(cleanup);

it("resizes caller-owned two-pane separators and respects bounds", () => {
  function Example() {
    const s = useSplitPane();

    return (
      <div {...s.getContainerProps()}>
        <div {...s.getSeparatorProps(0)} />
      </div>
    );
  }
  render(<Example />);
  const separator = screen.getByRole("separator");

  fireEvent.keyDown(separator, { key: "ArrowRight" });

  expect(separator.getAttribute("aria-valuenow")).toBe("52");

  fireEvent.keyDown(separator, { key: "Home" });

  expect(separator.getAttribute("aria-valuenow")).toBe("10");
});

it("preserves controlled three-pane sizes and consumer cancellation", () => {
  const onSizesChange = vi.fn();

  function Example() {
    const s = useSplitPane({
      paneCount: 3,
      sizes: [30, 40, 30],
      onSizesChange,
    });

    return (
      <div
        {...s.getSeparatorProps(0, { onKeyDown: (e) => e.preventDefault() })}
      />
    );
  }
  render(<Example />);

  fireEvent.keyDown(screen.getByRole("separator"), { key: "ArrowRight" });

  expect(onSizesChange).not.toHaveBeenCalled();
});

it("normalizes an invalid pane count", () => {
  const { result } = renderHook(() => useSplitPane({ paneCount: NaN }));

  expect(result.current.paneCount).toBe(2);
  expect(result.current.sizes).toEqual([50, 50]);
  expect(result.current.getSeparatorProps(-1).onKeyDown).toBeUndefined();
});

it("uses the resolved value as previous when controlled sizes are out of range", () => {
  const onSizesChange = vi.fn();

  function Example() {
    const split = useSplitPane({ sizes: [999, 1], onSizesChange });

    return <div {...split.getSeparatorProps(0)} />;
  }
  render(<Example />);

  fireEvent.keyDown(screen.getByRole("separator"), { key: "ArrowLeft" });

  expect(onSizesChange).toHaveBeenCalledWith([88, 12], [90, 10]);
});

it("returns two-pane sizes as arrays with next and previous", () => {
  const onSizesChange = vi.fn();
  const { result } = renderHook(() =>
    useSplitPane({ defaultSizes: [60, 40], onSizesChange }),
  );
  expect(result.current.sizes).toEqual([60, 40]);

  function Example() {
    const split = useSplitPane({ defaultSizes: [60, 40], onSizesChange });

    return <div {...split.getSeparatorProps(0)} />;
  }
  render(<Example />);
  fireEvent.keyDown(screen.getByRole("separator"), { key: "ArrowRight" });

  expect(onSizesChange).toHaveBeenCalledWith([62, 38], [60, 40]);
  expect(screen.getByRole("separator").getAttribute("aria-valuenow")).toBe("62");
});

it("limits only the first of two panes", () => {
  function Example() {
    const split = useSplitPane({ minSize: 20, maxSize: 40 });

    return <div {...split.getSeparatorProps(0)} />;
  }
  render(<Example />);
  fireEvent.keyDown(screen.getByRole("separator"), { key: "End" });

  expect(screen.getByRole("separator").getAttribute("aria-valuenow")).toBe("40");
});

it("forgets sizes chosen for another pane count", () => {
  const { result, rerender } = renderHook(
    ({ paneCount }) => useSplitPane({ paneCount, defaultSizes: [60, 40] }),
    { initialProps: { paneCount: 2 } },
  );
  render(<div {...result.current.getSeparatorProps(0)} />);
  fireEvent.keyDown(screen.getByRole("separator"), { key: "End" });
  expect(result.current.sizes).toEqual([90, 10]);

  rerender({ paneCount: 3 });
  expect(result.current.sizes).toEqual([30, 40, 30]);
  rerender({ paneCount: 2 });
  expect(result.current.sizes).toEqual([60, 40]);
});

it("ignores sizes made for another pane count", () => {
  const { result } = renderHook(() =>
    useSplitPane({ sizes: [20, 60, 20], defaultSizes: [20, 60, 20] }),
  );

  expect(result.current.sizes).toEqual([50, 50]);
});

it("returns the default sizes again when the pane count changes", () => {
  const { result, rerender } = renderHook(
    ({ paneCount }) => useSplitPane({ paneCount }),
    { initialProps: { paneCount: 2 } },
  );

  rerender({ paneCount: 3 });
  expect(result.current.sizes).toEqual([30, 40, 30]);
  rerender({ paneCount: 2 });
  expect(result.current.sizes).toEqual([50, 50]);
});

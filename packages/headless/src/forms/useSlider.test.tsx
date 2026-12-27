import {
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useSlider } from "./useSlider";

afterEach(cleanup);

function Example({ value }: { value?: number }) {
  const s = useSlider({
    value,
    ...(value === undefined ? { defaultValue: 20 } : {}),
  });

  return (
    <>
      <input {...s.inputProps} />
      <output>{s.displayNumericValue}</output>
    </>
  );
}

function MinExample({ min }: { min?: number }) {
  const s = useSlider({ min });

  return (
    <>
      <input {...s.inputProps} />
      <output>{s.displayNumericValue}</output>
    </>
  );
}

it("updates uncontrolled display from native events", () => {
  render(<Example />);

  fireEvent.change(screen.getByRole("slider"), { target: { value: "40" } });

  expect(screen.getByText("40")).toBeTruthy();
});

it("keeps controlled display and normalizes nonfinite values", () => {
  render(<Example value={30} />);

  fireEvent.change(screen.getByRole("slider"), { target: { value: "50" } });

  expect(screen.getByText("30")).toBeTruthy();

  const { result } = renderHook(() => useSlider({ value: NaN }));

  expect(result.current.displayNumericValue).toBe(0);
});

it("falls back to min, then 0, when defaultValue is omitted", () => {
  const { rerender } = render(<MinExample min={10} />);

  expect(screen.getByText("10")).toBeTruthy();

  rerender(<MinExample key="no-min" />);

  expect(screen.getByText("0")).toBeTruthy();
});

it("passes the numeric value to onValueChange after onChange", () => {
  const calls: unknown[] = [];
  function ValueExample({ prevent = false }: { prevent?: boolean }) {
    const s = useSlider({
      defaultValue: 20,
      onChange: (event) => {
        calls.push("event");
        if (prevent) event.preventDefault();
      },
      onValueChange: (next) => calls.push(next),
    });

    return <input {...s.inputProps} />;
  }
  const { rerender } = render(<ValueExample />);

  fireEvent.change(screen.getByRole("slider"), { target: { value: "40" } });
  expect(calls).toEqual(["event", 40]);

  calls.length = 0;
  rerender(<ValueExample prevent />);
  fireEvent.change(screen.getByRole("slider"), { target: { value: "50" } });
  expect(calls).toEqual(["event"]);
});

it("calls onValueChange without onChange", () => {
  const onValueChange = vi.fn();
  const { result } = renderHook(() => useSlider({ onValueChange }));
  render(<input {...result.current.inputProps} />);

  fireEvent.change(screen.getByRole("slider"), { target: { value: "7" } });

  expect(onValueChange).toHaveBeenCalledWith(7);
});

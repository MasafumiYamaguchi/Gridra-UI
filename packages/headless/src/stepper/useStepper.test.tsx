import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useStepper } from "../index";

afterEach(cleanup);

const items = [
  { id: "a", label: "A" },
  { id: "b", label: "B" },
  { id: "c", label: "C" },
];

it("moves forward and backward through caller-owned buttons", () => {
  function Example() {
    const stepper = useStepper({ items, defaultValue: "b" });

    return (
      <>
        {stepper.steps.map((step) => (
          <button key={step.item.id} {...stepper.getStepProps(step.item.id)}>
            {step.item.label}
          </button>
        ))}
      </>
    );
  }
  render(<Example />);

  fireEvent.click(screen.getByRole("button", { name: "C" }));

  expect(
    screen.getByRole("button", { name: "C" }).getAttribute("aria-current"),
  ).toBe("step");

  fireEvent.click(screen.getByRole("button", { name: "A" }));

  expect(
    screen.getByRole("button", { name: "A" }).getAttribute("aria-current"),
  ).toBe("step");
});

it("preserves controlled state, ignores missing ids and disabled navigation", () => {
  const onValueChange = vi.fn();
  const { result, rerender } = renderHook(
    ({ disabled }) =>
      useStepper({ items, value: "b", onValueChange, disabled }),
    { initialProps: { disabled: false } },
  );
  act(() => result.current.setValue("missing"));

  expect(onValueChange).not.toHaveBeenCalled();

  act(() => result.current.setValue("a"));

  expect(onValueChange).toHaveBeenCalledWith("a", "b");
  expect(result.current.value).toBe("b");

  act(() => result.current.setValue("c"));

  expect(onValueChange).toHaveBeenLastCalledWith("c", "b");
  expect(result.current.value).toBe("b");

  rerender({ disabled: true });

  act(() => result.current.setValue("a"));

  expect(onValueChange).toHaveBeenCalledTimes(2);
});

it("ignores current and locked steps while allowing navigation past a locked step", () => {
  const onValueChange = vi.fn();
  const { result } = renderHook(() =>
    useStepper({
      items: [items[0], { ...items[1], disabled: true }, items[2]],
      onValueChange,
    }),
  );

  act(() => result.current.setValue("a"));
  act(() => result.current.setValue("b"));

  expect(onValueChange).not.toHaveBeenCalled();
  expect(result.current.getStepProps("b")["aria-disabled"]).toBe(true);
  expect(result.current.getStepProps("c")["aria-disabled"]).toBeUndefined();

  act(() => result.current.setValue("c"));

  expect(result.current.value).toBe("c");
  expect(result.current.progress).toBe(100);
  expect(onValueChange).toHaveBeenCalledExactlyOnceWith("c", "a");
});

it("uses the resolved current step as previous when a supplied id is invalid", () => {
  const onValueChange = vi.fn();
  const { result } = renderHook(() =>
    useStepper({
      items,
      value: "missing",
      onValueChange,
    }),
  );

  act(() => result.current.setValue("c"));

  expect(onValueChange).toHaveBeenCalledExactlyOnceWith("c", "a");
  expect(result.current.value).toBe("a");
});

it("moves an uncontrolled value through setValue", () => {
  const onValueChange = vi.fn();
  const { result } = renderHook(() => useStepper({ items, onValueChange }));

  act(() => result.current.setValue("b"));

  expect(result.current.value).toBe("b");
  expect(onValueChange).toHaveBeenCalledExactlyOnceWith("b", "a");
});

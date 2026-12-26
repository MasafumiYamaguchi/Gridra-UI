import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useSelectableGrid } from "../index";

afterEach(cleanup);

it("selects and deselects caller-owned buttons without theme CSS", () => {
  function Example() {
    const grid = useSelectableGrid({ items: [{ id: "a" }] });

    return <button {...grid.getItemProps("a")}>A</button>;
  }
  render(<Example />);
  const button = screen.getByRole("button");

  fireEvent.click(button);

  expect(button.getAttribute("aria-selected")).toBe("true");

  fireEvent.click(button);

  expect(button.getAttribute("aria-selected")).toBe("false");
  expect(button.className).toBe("");
});

it("sanitizes removed ids, ignores missing ids and preserves controlled state", () => {
  const onValueChange = vi.fn();
  const { result } = renderHook(() =>
    useSelectableGrid({
      items: [{ id: "a" }],
      value: "missing",
      onValueChange,
    }),
  );

  expect(result.current.value).toBeNull();

  act(() => result.current.setValue("missing"));

  expect(onValueChange).not.toHaveBeenCalled();

  act(() => result.current.setValue("a"));

  expect(onValueChange).toHaveBeenCalledWith("a", null);
  expect(result.current.value).toBeNull();
});

it("composes consumer onClick and respects preventDefault", () => {
  const onClick = vi.fn();
  const onPreventedClick = vi.fn((event: { preventDefault: () => void }) =>
    event.preventDefault(),
  );
  function Example() {
    const grid = useSelectableGrid({
      items: [{ id: "a" }, { id: "b" }],
    });

    return (
      <>
        <button {...grid.getItemProps("a", { onClick })}>A</button>
        <button {...grid.getItemProps("b", { onClick: onPreventedClick })}>
          B
        </button>
      </>
    );
  }
  render(<Example />);
  const [a, b] = screen.getAllByRole("button");

  fireEvent.click(a);

  expect(onClick).toHaveBeenCalledTimes(1);
  expect(a.getAttribute("aria-selected")).toBe("true");

  fireEvent.click(b);

  expect(onPreventedClick).toHaveBeenCalledTimes(1);
  expect(b.getAttribute("aria-selected")).toBe("false");
  expect(a.getAttribute("aria-selected")).toBe("true");
});

it("sets and clears an uncontrolled value through setValue", () => {
  const onValueChange = vi.fn();
  const { result } = renderHook(() =>
    useSelectableGrid({ items: [{ id: "a" }], onValueChange }),
  );

  act(() => result.current.setValue("a"));

  expect(result.current.value).toBe("a");
  expect(onValueChange).toHaveBeenLastCalledWith("a", null);

  act(() => result.current.setValue("a"));

  expect(onValueChange).toHaveBeenCalledOnce();

  act(() => result.current.setValue(null));

  expect(result.current.value).toBeNull();
  expect(onValueChange).toHaveBeenLastCalledWith(null, "a");
});

import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { useSelectableGrid } from "../index";

afterEach(cleanup);

it("selects and deselects caller-owned buttons without theme CSS", () => {
  function Example() {
    const grid = useSelectableGrid({ items: [{ id: "a" }] });

    return <button {...grid.getItemProps("a")}>A</button>;
  }
  render(<Example />);
  const button = screen.getByRole("gridcell");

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
  const [a, b] = screen.getAllByRole("gridcell");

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

const letters = [{ id: "a b" }, { id: "b" }, { id: "c" }];

function Custom({ disabled = [] as string[], onKeyDown = (_: { preventDefault(): void }) => {} }) {
  const grid = useSelectableGrid({ items: letters });

  return (
    <div {...grid.getRootProps({ "aria-label": "Custom" })}>
      {grid.items.map((item) => (
        <button
          key={item.id}
          {...grid.getItemProps(item.id, {
            disabled: disabled.includes(item.id),
            id: item.id === "c" ? "own-id" : undefined,
            onKeyDown,
          })}
        >
          {item.id}
        </button>
      ))}
      {grid.rows.map((row) => (
        <div key={row.key} {...grid.getRowProps(row, { style: { height: 0 } })} />
      ))}
    </div>
  );
}

const cells = () => screen.getAllByRole("gridcell");

it("gives grid, row and gridcell semantics to caller-owned elements", () => {
  render(<Custom />);
  const rows = screen.getAllByRole("row");

  expect(screen.getByRole("grid", { name: "Custom" })).toBeTruthy();
  // jsdomは全セルの左端が0なので、1列とみなす。
  expect(rows.map((row) => row.getAttribute("aria-owns"))).toEqual(cells().map((cell) => cell.id));
  expect(cells()[0].id).not.toContain(" ");
  expect(cells()[2].id).toBe("own-id");
  expect(rows[0].style.position).toBe("absolute");
  expect(rows[0].style.height).toBe("0px");
});

it("never stops Tab on a disabled cell and skips it with the keyboard", () => {
  render(
    <StrictMode>
      <Custom disabled={["a b"]} />
    </StrictMode>,
  );
  const [a, b, c] = cells();

  expect([a.tabIndex, b.tabIndex, c.tabIndex]).toEqual([-1, 0, -1]);

  act(() => b.focus());
  fireEvent.keyDown(b, { key: "ArrowUp" });
  fireEvent.keyDown(b, { key: "ArrowLeft" });
  expect(document.activeElement).toBe(b);

  fireEvent.keyDown(b, { key: "ArrowDown" });
  expect(document.activeElement).toBe(c);
  fireEvent.keyDown(c, { key: "Home", ctrlKey: true });
  expect(document.activeElement).toBe(b);
});

it("lets the caller cancel key handling with preventDefault", () => {
  render(<Custom onKeyDown={(event) => event.preventDefault()} />);
  const [a] = cells();

  act(() => a.focus());
  fireEvent.keyDown(a, { key: "ArrowDown" });

  expect(document.activeElement).toBe(a);
});

it("has no rows without items", () => {
  const { result } = renderHook(() => useSelectableGrid({ items: [] }));

  expect(result.current.rows).toEqual([]);
});

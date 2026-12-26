import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useTreeView } from "../index";

afterEach(cleanup);

const items = [
  { id: "p", label: "Parent", children: [{ id: "c", label: "Child" }] },
  { id: "d", label: "Disabled", disabled: true },
];

function Example() {
  const tree = useTreeView({ items });

  return (
    <>
      {tree.flatItems.map((row) => (
        <div key={row.key} {...tree.getRowProps(row.item)}>
          {row.item.label}
        </div>
      ))}
    </>
  );
}

it("expands custom rows and moves focus into a visible child", () => {
  render(<Example />);

  fireEvent.click(screen.getByText("Parent"));

  expect(screen.getByText("Child")).toBeTruthy();

  fireEvent.keyDown(screen.getByText("Parent"), { key: "ArrowDown" });

  expect(document.activeElement).toBe(screen.getByText("Child"));
});

it("moves ArrowLeft focus from a child to its parent, then collapses the parent", () => {
  render(<Example />);

  fireEvent.click(screen.getByText("Parent"));
  fireEvent.keyDown(screen.getByText("Parent"), { key: "ArrowDown" });
  fireEvent.keyDown(screen.getByText("Child"), { key: "ArrowLeft" });

  expect(document.activeElement).toBe(screen.getByText("Parent"));
  expect(screen.getByText("Child")).toBeTruthy();

  fireEvent.keyDown(screen.getByText("Parent"), { key: "ArrowLeft" });

  expect(screen.queryByText("Child")).toBeNull();
  expect(document.activeElement).toBe(screen.getByText("Parent"));
});

it("rejects missing, disabled and leaf expansion and leaves controlled state to the owner", () => {
  const onExpandedIdsChange = vi.fn();
  const { result } = renderHook(() =>
    useTreeView({ items, expandedIds: [], onExpandedIdsChange }),
  );
  act(() => {
    result.current.toggleExpand("missing");
    result.current.toggleExpand("d");
    result.current.toggleExpand("c");
  });

  expect(onExpandedIdsChange).not.toHaveBeenCalled();

  act(() => result.current.toggleExpand("p"));

  expect(onExpandedIdsChange).toHaveBeenCalledWith(["p"], []);
  expect(result.current.isExpanded("p")).toBe(false);
});

it("sets the value through setValue, ignoring unknown and disabled ids", () => {
  const onValueChange = vi.fn();
  const { result } = renderHook(() => useTreeView({ items, onValueChange }));

  expect(result.current.value).toBeNull();

  act(() => result.current.setValue("missing"));
  act(() => result.current.setValue("d"));

  expect(onValueChange).not.toHaveBeenCalled();

  // 折りたたまれた枝の中の項目も選べる。
  act(() => result.current.setValue("c"));

  expect(result.current.value).toBe("c");
  expect(onValueChange).toHaveBeenLastCalledWith("c", null);

  act(() => result.current.setValue("c"));

  expect(onValueChange).toHaveBeenCalledOnce();

  act(() => result.current.setValue(null));

  expect(result.current.value).toBeNull();
  expect(onValueChange).toHaveBeenLastCalledWith(null, "c");
});

it("resolves invalid controlled and default ids to null", () => {
  const onValueChange = vi.fn();
  const controlled = renderHook(() =>
    useTreeView({ items, value: "d", onValueChange }),
  );

  expect(controlled.result.current.value).toBeNull();

  act(() => controlled.result.current.setValue("p"));

  expect(onValueChange).toHaveBeenCalledExactlyOnceWith("p", null);
  expect(controlled.result.current.value).toBeNull();

  const uncontrolled = renderHook(() =>
    useTreeView({ items, defaultValue: "missing" }),
  );

  expect(uncontrolled.result.current.value).toBeNull();
});

it("gives the tree role to caller-owned roots", () => {
  const { result } = renderHook(() => useTreeView({ items }));

  expect(result.current.getRootProps({ id: "tree" })).toEqual({
    id: "tree",
    role: "tree",
  });
});

it("supplies treeitem props and a single tab stop to caller-owned rows", () => {
  render(<Example />);
  const parent = screen.getByRole("treeitem", { name: "Parent" });
  const disabled = screen.getByRole("treeitem", { name: "Disabled" });

  expect(parent.getAttribute("aria-level")).toBe("1");
  expect(parent.getAttribute("aria-setsize")).toBe("2");
  expect(parent.getAttribute("aria-posinset")).toBe("1");
  expect(parent.getAttribute("aria-expanded")).toBe("false");
  expect(parent.getAttribute("aria-selected")).toBe("false");
  expect(parent.tabIndex).toBe(0);
  expect(disabled.getAttribute("aria-disabled")).toBe("true");
  expect(disabled.hasAttribute("aria-selected")).toBe(false);
  expect(disabled.hasAttribute("tabindex")).toBe(false);
});

it("reports focus only while the row has it", () => {
  let isFocused = false;
  function Rows() {
    const tree = useTreeView({ items });
    isFocused = tree.isFocused("p");

    return tree.flatItems.map((row) => (
      <div key={row.key} {...tree.getRowProps(row.item)}>{row.item.label}</div>
    ));
  }
  render(<Rows />);
  const row = screen.getByRole("treeitem", { name: "Parent" });

  expect(isFocused).toBe(false);
  act(() => row.focus());
  expect(isFocused).toBe(true);
  act(() => row.blur());
  expect(isFocused).toBe(false);
});

it("activates with Enter, only selects with Space, and respects the caller", () => {
  const onValueChange = vi.fn();
  const onClick = vi.fn();
  function Keys() {
    const tree = useTreeView({ items, onValueChange });

    return (
      <>
        {tree.flatItems.map((row) => (
          <div
            key={row.key}
            {...tree.getRowProps(row.item, {
              onClick,
              onKeyDown: (event) => event.altKey && event.preventDefault(),
            })}
          >
            {row.item.label}
          </div>
        ))}
      </>
    );
  }
  render(<Keys />);
  const parent = screen.getByRole("treeitem", { name: "Parent" });

  fireEvent.keyDown(parent, { key: "Enter", altKey: true });
  fireEvent.keyDown(parent, { key: "Enter", repeat: true });
  expect(onValueChange).not.toHaveBeenCalled();

  fireEvent.keyDown(parent, { key: " " });
  expect(onValueChange).toHaveBeenCalledExactlyOnceWith("p", null);
  expect(onClick).not.toHaveBeenCalled();
  expect(screen.queryByText("Child")).toBeNull();

  fireEvent.keyDown(parent, { key: "Enter" });
  expect(onClick).toHaveBeenCalledOnce();
  expect(screen.getByText("Child")).toBeTruthy();
});

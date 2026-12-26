import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TreeView, type TreeViewItem } from "./TreeView";

afterEach(() => {
  cleanup();
});

function makeItems(): TreeViewItem[] {
  return [
    {
      id: "a",
      label: "Item A",
      children: [
        { id: "a1", label: "Item A1" },
        { id: "a2", label: "Item A2", children: [{ id: "a2x", label: "Item A2x" }] },
      ],
    },
    { id: "b", label: "Item B" },
    {
      id: "c",
      label: "Item C",
      children: [{ id: "c1", label: "Item C1" }],
    },
  ];
}

describe("TreeView", () => {
  it("renders root items", () => {
    render(<TreeView items={makeItems()} />);
    expect(screen.getByText("Item A")).toBeTruthy();
    expect(screen.getByText("Item B")).toBeTruthy();
    expect(screen.getByText("Item C")).toBeTruthy();
  });

  it("renders custom item content with renderItem", () => {
    render(
      <TreeView
        items={makeItems()}
        renderItem={(item) => (
          <span data-testid={`custom-${item.id}`}>
            <strong>{item.label}</strong>
            <span> custom</span>
          </span>
        )}
      />,
    );

    expect(screen.getByTestId("custom-a").textContent).toContain("Item A custom");
  });

  it("passes item state to renderItem", () => {
    render(
      <TreeView
        items={makeItems()}
        defaultExpandedIds={["a"]}
        renderItem={(item, state) => (
          <span>
            {item.label}:{state.depth}:{state.hasChildren ? "branch" : "leaf"}:
            {state.expanded ? "open" : "closed"}
          </span>
        )}
      />,
    );

    expect(screen.getByText("Item A:0:branch:open")).toBeTruthy();
    expect(screen.getByText("Item A1:1:leaf:closed")).toBeTruthy();
  });

  it("does not render children when collapsed", () => {
    render(<TreeView items={makeItems()} />);
    expect(screen.queryByText("Item A1")).toBeNull();
    expect(screen.queryByText("Item A2")).toBeNull();
    expect(screen.queryByText("Item C1")).toBeNull();
  });

  it("expands branch on row click", () => {
    render(<TreeView items={makeItems()} />);
    const rowA = screen.getByText("Item A").closest(".gridra-tree-view__row")!;
    fireEvent.click(rowA);
    expect(screen.getByText("Item A1")).toBeTruthy();
    expect(screen.getByText("Item A2")).toBeTruthy();
  });

  it("collapses expanded branch on row click", () => {
    render(<TreeView items={makeItems()} defaultExpandedIds={["a"]} />);
    expect(screen.getByText("Item A1")).toBeTruthy();
    fireEvent.click(screen.getByText("Item A").closest(".gridra-tree-view__row")!);
    expect(screen.queryByText("Item A1")).toBeNull();
  });

  it("leaf item row click does nothing", () => {
    render(<TreeView items={makeItems()} />);
    const rows = document.querySelectorAll(".gridra-tree-view__row");
    const rowB = Array.from(rows).find((r) => r.textContent?.includes("Item B"))!;
    fireEvent.click(rowB);
    expect(screen.queryByText("Item A1")).toBeNull();
  });

  it("supports controlled expandedIds", () => {
    const items = makeItems();
    const onChange = vi.fn();
    render(
      <TreeView items={items} expandedIds={[]} onExpandedIdsChange={onChange} />
    );
    expect(screen.queryByText("Item A1")).toBeNull();
    fireEvent.click(screen.getByText("Item A").closest(".gridra-tree-view__row")!);
    expect(onChange).toHaveBeenCalledWith(["a"], []);
    expect(screen.queryByText("Item A1")).toBeNull();
  });

  it("supports uncontrolled defaultExpandedIds", () => {
    render(<TreeView items={makeItems()} defaultExpandedIds={["a"]} />);
    expect(screen.getByText("Item A1")).toBeTruthy();
  });

  it("does not toggle disabled item", () => {
    const items = makeItems();
    items[0].disabled = true;
    render(<TreeView items={items} />);
    fireEvent.click(screen.getByText("Item A").closest(".gridra-tree-view__row")!);
    expect(screen.queryByText("Item A1")).toBeNull();
  });

  it("renders empty when items is empty", () => {
    render(<TreeView items={[]} empty="No items" />);
    expect(screen.getByText("No items")).toBeTruthy();
  });

  it("renders nothing when empty is not provided and items is empty", () => {
    const { container } = render(<TreeView items={[]} />);
    expect(container.querySelector(".gridra-tree-view__empty")).toBeNull();
  });

  it("does not crash with non-existent expanded id", () => {
    render(<TreeView items={makeItems()} defaultExpandedIds={["nonexistent"]} />);
    expect(screen.queryByText("Item A1")).toBeNull();
  });

  it("does not crash with disabled id in expanded", () => {
    const items = makeItems();
    items[0].disabled = true;
    render(<TreeView items={items} defaultExpandedIds={["a"]} />);
    expect(screen.queryByText("Item A1")).toBeNull();
  });

  it("does not crash with duplicate item ids", () => {
    const items: TreeViewItem[] = [
      { id: "x", label: "First X" },
      { id: "x", label: "Second X" },
    ];
    render(<TreeView items={items} />);
    expect(screen.getByText("First X")).toBeTruthy();
  });

  it("does not crash with empty children", () => {
    const items: TreeViewItem[] = [
      { id: "a", label: "A", children: [] },
      { id: "b", label: "B" },
    ];
    render(<TreeView items={items} />);
    expect(screen.getByText("A")).toBeTruthy();
    expect(screen.getByText("B")).toBeTruthy();
  });

  it("has role tree on root list", () => {
    render(<TreeView items={makeItems()} />);
    expect(screen.getByRole("tree")).toBeTruthy();
  });

  it("has role treeitem on each item", () => {
    render(<TreeView items={makeItems()} defaultExpandedIds={["a"]} />);
    const items = screen.getAllByRole("treeitem");
    expect(items.length).toBeGreaterThanOrEqual(3);
  });

  it("sets aria-level correctly", () => {
    render(<TreeView items={makeItems()} defaultExpandedIds={["a", "a2"]} />);
    const treeItems = screen.getAllByRole("treeitem");
    const idxA = treeItems.findIndex((t) => t.textContent?.includes("Item A"));
    const idxA2 = treeItems.findIndex((t) => t.textContent?.includes("Item A2"));
    const idxA2x = treeItems.findIndex((t) => t.textContent?.includes("Item A2x"));
    expect(treeItems[idxA].getAttribute("aria-level")).toBe("1");
    expect(treeItems[idxA2].getAttribute("aria-level")).toBe("2");
    expect(treeItems[idxA2x].getAttribute("aria-level")).toBe("3");
  });

  it("sets aria-expanded on branch items", () => {
    render(<TreeView items={makeItems()} defaultExpandedIds={["a"]} />);
    const treeItems = screen.getAllByRole("treeitem");
    const branch = treeItems.find((t) => t.textContent?.includes("Item A"));
    expect(branch?.getAttribute("aria-expanded")).toBe("true");
  });

  it("does not set aria-expanded on leaf items", () => {
    render(<TreeView items={makeItems()} defaultExpandedIds={["a"]} />);
    const treeItems = screen.getAllByRole("treeitem");
    const leaf = treeItems.find((t) => t.textContent?.includes("Item B"));
    expect(leaf?.getAttribute("aria-expanded")).toBeNull();
  });

  it("has role group for child lists", () => {
    render(<TreeView items={makeItems()} defaultExpandedIds={["a"]} />);
    const groups = screen.getAllByRole("group");
    expect(groups.length).toBeGreaterThanOrEqual(1);
  });

  it("navigates with ArrowDown", () => {
    render(<TreeView items={makeItems()} defaultExpandedIds={["a"]} />);
    const rows = document.querySelectorAll(".gridra-tree-view__row");
    (rows[0] as HTMLElement).focus();
    fireEvent.keyDown(rows[0], { key: "ArrowDown" });
    expect(document.activeElement).toBe(rows[1]);
  });

  it("navigates with ArrowUp", () => {
    render(<TreeView items={makeItems()} defaultExpandedIds={["a"]} />);
    const rows = document.querySelectorAll(".gridra-tree-view__row");
    (rows[2] as HTMLElement).focus();
    fireEvent.keyDown(rows[2], { key: "ArrowUp" });
    expect(document.activeElement).toBe(rows[1]);
  });

  it("navigates with Home and End", () => {
    render(<TreeView items={makeItems()} defaultExpandedIds={["a"]} />);
    const rows = document.querySelectorAll(".gridra-tree-view__row");
    (rows[rows.length - 1] as HTMLElement).focus();
    fireEvent.keyDown(rows[rows.length - 1], { key: "Home" });
    expect(document.activeElement).toBe(rows[0]);
    fireEvent.keyDown(rows[0], { key: "End" });
    expect(document.activeElement).toBe(rows[rows.length - 1]);
  });

  it("ArrowRight expands collapsed branch", () => {
    render(<TreeView items={makeItems()} />);
    const rows = document.querySelectorAll(".gridra-tree-view__row");
    (rows[0] as HTMLElement).focus();
    fireEvent.keyDown(rows[0], { key: "ArrowRight" });
    expect(screen.getByText("Item A1")).toBeTruthy();
  });

  it("ArrowLeft collapses expanded branch", () => {
    render(<TreeView items={makeItems()} defaultExpandedIds={["a"]} />);
    const rows = document.querySelectorAll(".gridra-tree-view__row");
    (rows[0] as HTMLElement).focus();
    fireEvent.keyDown(rows[0], { key: "ArrowLeft" });
    expect(screen.queryByText("Item A1")).toBeNull();
  });

  it("ArrowLeft on child moves to parent", () => {
    render(<TreeView items={makeItems()} defaultExpandedIds={["a"]} />);
    const rows = document.querySelectorAll(".gridra-tree-view__row");
    (rows[1] as HTMLElement).focus(); // A1
    fireEvent.keyDown(rows[1], { key: "ArrowLeft" });
    expect(document.activeElement).toBe(rows[0]);
  });

  it("skips disabled items in keyboard nav", () => {
    const items = makeItems();
    items[1].disabled = true; // B
    render(<TreeView items={items} defaultExpandedIds={["a"]} />);
    const rows = document.querySelectorAll(".gridra-tree-view__row");
    (rows[2] as HTMLElement).focus(); // A2
    fireEvent.keyDown(rows[2], { key: "ArrowDown" });
    expect(document.activeElement?.textContent).toContain("Item C");
    fireEvent.keyDown(rows[4] as HTMLElement, { key: "ArrowUp" });
    expect(document.activeElement?.textContent).toContain("Item A2");
  });

  it("leaf items have spacer instead of chevron", () => {
    render(<TreeView items={makeItems()} defaultExpandedIds={["a"]} />);
    const rowB = screen.getByText("Item B").closest(".gridra-tree-view__row")!;
    expect(rowB.querySelector(".gridra-tree-view__chevron")).toBeNull();
    expect(rowB.querySelector(".gridra-tree-view__chevron-spacer")).toBeTruthy();
  });

  it("calls onValueChange when row is clicked", () => {
    const onChange = vi.fn();
    render(<TreeView items={makeItems()} defaultExpandedIds={["a"]} onValueChange={onChange} />);
    fireEvent.click(screen.getByText("Item B").closest(".gridra-tree-view__row")!);
    expect(onChange).toHaveBeenCalledWith("b", null);
  });

  it("calls onValueChange on branch click too", () => {
    const onChange = vi.fn();
    render(<TreeView items={makeItems()} onValueChange={onChange} />);
    fireEvent.click(screen.getByText("Item A").closest(".gridra-tree-view__row")!);
    expect(onChange).toHaveBeenCalledWith("a", null);
  });

  it("does not call onValueChange for disabled item", () => {
    const items = makeItems();
    items[0].disabled = true;
    const onChange = vi.fn();
    render(<TreeView items={items} onValueChange={onChange} />);
    fireEvent.click(screen.getByText("Item A").closest(".gridra-tree-view__row")!);
    expect(onChange).not.toHaveBeenCalled();
  });

  const row = (name: string) =>
    screen.getByText(name).closest<HTMLElement>(".gridra-tree-view__row")!;
  const treeitem = (name: string) => row(name).closest('[role="treeitem"]')!;

  it("remembers the clicked row and does not notify when it is pressed again", () => {
    const onValueChange = vi.fn();
    render(<TreeView items={makeItems()} onValueChange={onValueChange} />);

    expect(treeitem("Item B").getAttribute("aria-selected")).toBe("false");

    fireEvent.click(row("Item B"));
    fireEvent.click(row("Item B"));

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("b", null);
    expect(treeitem("Item B").getAttribute("aria-selected")).toBe("true");
    expect(row("Item B").className).toContain("gridra-tree-view__row--selected");

    fireEvent.click(row("Item C"));

    expect(onValueChange).toHaveBeenLastCalledWith("c", "b");
    expect(treeitem("Item B").getAttribute("aria-selected")).toBe("false");
    expect(row("Item B").className).not.toContain("gridra-tree-view__row--selected");
  });

  it("starts from defaultValue and keeps it while its branch is collapsed", () => {
    const onValueChange = vi.fn();
    render(
      <TreeView
        items={makeItems()}
        defaultExpandedIds={["a"]}
        defaultValue="a1"
        onValueChange={onValueChange}
      />,
    );

    expect(treeitem("Item A1").getAttribute("aria-selected")).toBe("true");

    fireEvent.keyDown(row("Item A"), { key: "ArrowLeft" });
    expect(screen.queryByText("Item A1")).toBeNull();
    fireEvent.keyDown(row("Item A"), { key: "ArrowRight" });

    expect(treeitem("Item A1").getAttribute("aria-selected")).toBe("true");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("leaves a controlled value to the owner", () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <TreeView items={makeItems()} value="b" onValueChange={onValueChange} />,
    );

    fireEvent.click(row("Item C"));

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("c", "b");
    expect(treeitem("Item B").getAttribute("aria-selected")).toBe("true");

    rerender(<TreeView items={makeItems()} value="c" onValueChange={onValueChange} />);

    expect(treeitem("Item C").getAttribute("aria-selected")).toBe("true");
  });

  it("never selects disabled items", () => {
    const items = makeItems();
    items[1].disabled = true;
    render(<TreeView items={items} value="b" />);

    expect(treeitem("Item B").hasAttribute("aria-selected")).toBe(false);
    expect(row("Item B").className).not.toContain("gridra-tree-view__row--selected");
  });

  it("passes selected to renderItem", () => {
    render(
      <TreeView
        items={makeItems()}
        renderItem={(item, state) => (
          <span>
            {item.label}
            {state.selected ? " (selected)" : ""}
          </span>
        )}
      />,
    );

    fireEvent.click(screen.getByText("Item B"));

    expect(screen.getByText("Item B (selected)")).toBeTruthy();
    expect(screen.queryByText("Item C (selected)")).toBeNull();
  });
});

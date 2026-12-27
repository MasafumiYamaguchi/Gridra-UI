import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SelectableGrid } from "./SelectableGrid";

afterEach(() => {
  cleanup();
});

describe("SelectableGrid", () => {
  it("renders items as button gridcells", () => {
    render(
      <SelectableGrid
        items={[
          { id: "a", label: "Alpha" },
          { id: "b", label: "Beta" }
        ]}
      />
    );

    expect(screen.getByRole("gridcell", { name: "Alpha" })).not.toBeNull();
    expect(screen.getByRole("gridcell", { name: "Beta" })).not.toBeNull();
  });

  it("supports uncontrolled selection", () => {
    render(<SelectableGrid items={[{ id: "a", label: "Alpha" }]} />);

    const item = screen.getByRole("gridcell", { name: "Alpha" });
    fireEvent.click(item);

    expect(item.getAttribute("aria-selected")).toBe("true");
  });

  it("reports controlled selection changes", () => {
    const changes: Array<string | null> = [];

    render(
      <SelectableGrid
        items={[{ id: "a", label: "Alpha" }]}
        onValueChange={(next) => changes.push(next)}
        value={null}
      />
    );

    fireEvent.click(screen.getByRole("gridcell", { name: "Alpha" }));

    expect(changes).toEqual(["a"]);
  });

  it("does not mutate controlled selection until value changes", () => {
    const handleSelectionChange = vi.fn();

    render(
      <SelectableGrid
        items={[{ id: "a", label: "Alpha" }]}
        onValueChange={handleSelectionChange}
        value={null}
      />
    );

    const item = screen.getByRole("gridcell", { name: "Alpha" });
    fireEvent.click(item);

    expect(handleSelectionChange).toHaveBeenCalledWith("a", null);
    expect(item.getAttribute("aria-selected")).toBe("false");
  });

  it("reports null when clicking the selected item again", () => {
    const handleSelectionChange = vi.fn();

    render(
      <SelectableGrid
        defaultValue="a"
        items={[{ id: "a", label: "Alpha" }]}
        onValueChange={handleSelectionChange}
      />
    );

    const item = screen.getByRole("gridcell", { name: "Alpha" });
    fireEvent.click(item);

    expect(handleSelectionChange).toHaveBeenCalledWith(null, "a");
    expect(item.getAttribute("aria-selected")).toBe("false");
  });

  it("keeps gridra-grid root class in empty state", () => {
    const { container } = render(<SelectableGrid items={[]} />);
    const grid = container.querySelector(".gridra-grid");
    const empty = container.querySelector(".gridra-grid__empty");

    expect(grid).not.toBeNull();
    expect(empty).not.toBeNull();
    expect(empty?.parentElement?.classList.contains("gridra-grid")).toBe(true);
  });

  it("passes selected state to renderItem", () => {
    const states: boolean[] = [];

    render(
      <SelectableGrid
        defaultValue="a"
        items={[{ id: "a", label: "Alpha" }]}
        renderItem={(item, state) => {
          states.push(state.selected);
          return item.label;
        }}
      />
    );

    expect(states).toContain(true);
  });
});

describe("SelectableGrid as a grid", () => {
  let columns = 3;
  let resize: () => void = () => {};

  // jsdomは配置を持たないため、DOM順をcolumns列に並べた位置を返す。
  beforeEach(() => {
    columns = 3;
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const cells = Array.from(this.parentElement?.querySelectorAll(":scope > [role=gridcell]") ?? []);
      const index = Math.max(0, cells.indexOf(this));
      return new DOMRect((index % columns) * 100, Math.floor(index / columns) * 40, 90, 30);
    });
    vi.stubGlobal("ResizeObserver", class {
      constructor(callback: () => void) { resize = callback; }
      observe() {}
      disconnect() {}
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  const makeItems = (count = 8) =>
    Array.from({ length: count }, (_, index) => ({ id: `i${index}`, label: `${index}` }));
  const cell = (name: string) => screen.getByRole("gridcell", { name });
  const rows = () =>
    screen.getAllByRole("row").map((row) =>
      row.getAttribute("aria-owns")!.split(" ").map((id) => document.getElementById(id)!.textContent).join(""),
    );
  const press = (name: string, key: string, init: KeyboardEventInit = {}) => {
    act(() => cell(name).focus());
    fireEvent.keyDown(cell(name), { key, ...init });
    return document.activeElement?.textContent;
  };
  const tabStops = () =>
    screen.getAllByRole("gridcell").filter((element) => element.tabIndex === 0).map((element) => element.textContent);

  it("names the root and keeps items flat, followed by rows that own them", () => {
    const { container } = render(<SelectableGrid aria-label="Tools" items={makeItems()} />);
    const grid = screen.getByRole("grid", { name: "Tools" });

    expect(grid.className).toBe("gridra-grid");
    expect(Array.from(grid.children, (child) => child.getAttribute("role"))).toEqual([
      ...Array(8).fill("gridcell"), "row", "row", "row",
    ]);
    expect(rows()).toEqual(["012", "345", "67"]);
    expect(container.querySelector<HTMLElement>(".gridra-grid__row")!.style.position).toBe("absolute");
  });

  it("merges style and other div attributes, also when empty", () => {
    const { container, rerender } = render(
      <SelectableGrid aria-label="Tools" columns={2} items={makeItems(1)} style={{ width: 200 }} />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.width).toBe("200px");
    expect(root.style.gridTemplateColumns).toBe("repeat(2, minmax(0, 1fr))");

    rerender(<SelectableGrid aria-labelledby="x" data-testid="empty" items={[]} />);
    expect(screen.queryByRole("grid")).toBeNull();
    expect(screen.getByTestId("empty").getAttribute("aria-labelledby")).toBe("x");
  });

  it("recounts the rows when the root is resized without remounting items", () => {
    render(<SelectableGrid items={makeItems()} />);
    const first = cell("0");

    columns = 4;
    act(() => resize());

    expect(rows()).toEqual(["0123", "4567"]);
    expect(cell("0")).toBe(first);
  });

  it("moves with the arrow, Home and End keys", () => {
    render(<SelectableGrid items={makeItems()} />);

    expect(press("2", "ArrowRight")).toBe("3");
    expect(press("3", "ArrowLeft")).toBe("2");
    expect(press("0", "ArrowLeft")).toBe("0");
    expect(press("7", "ArrowRight")).toBe("7");
    expect(press("1", "ArrowDown")).toBe("4");
    expect(press("4", "ArrowUp")).toBe("1");
    expect(press("1", "ArrowUp")).toBe("1");
    // 折り返した最後の行には3列目がない。
    expect(press("5", "ArrowDown")).toBe("5");
    expect(press("4", "Home")).toBe("3");
    expect(press("3", "End")).toBe("5");
    expect(press("4", "Home", { ctrlKey: true })).toBe("0");
    expect(press("4", "End", { ctrlKey: true })).toBe("7");
    // 移動しても選択は変わらない。
    expect(screen.queryByRole("gridcell", { selected: true })).toBeNull();
  });

  it("counts one row per cell in a single column whatever their left edges", () => {
    // 中央揃えやhoverの移動で、左端がそろわない1列。
    vi.mocked(HTMLElement.prototype.getBoundingClientRect).mockImplementation(function (this: HTMLElement) {
      const index = Number(this.textContent);
      return new DOMRect(index * 10, index * 40, 90 - index * 20, 30);
    });
    render(<SelectableGrid columns={1} items={makeItems(4)} />);

    expect(rows()).toEqual(["0", "1", "2", "3"]);
    expect(press("0", "ArrowDown")).toBe("1");
    expect(press("1", "ArrowDown")).toBe("2");
  });

  it("moves to the cell below on screen when a cell spans columns", () => {
    const rects = [[0, 0, 190], [200, 0, 90], [0, 40, 90], [100, 40, 90], [200, 40, 90]];
    vi.mocked(HTMLElement.prototype.getBoundingClientRect).mockImplementation(function (this: HTMLElement) {
      const [x, y, width] = rects[Number(this.textContent)] ?? [0, 0, 0];
      return new DOMRect(x, y, width, 30);
    });
    render(<SelectableGrid items={makeItems(5)} />);

    expect(press("1", "ArrowDown")).toBe("4");
    expect(press("4", "ArrowUp")).toBe("1");
    expect(press("3", "ArrowUp")).toBe("0");
  });

  it("handles only its own unmodified keys", () => {
    render(<SelectableGrid items={makeItems()} renderItem={(item) => <span>{item.label}</span>} />);

    expect(press("1", "ArrowRight", { altKey: true })).toBe("1");
    expect(press("1", "ArrowRight", { metaKey: true })).toBe("1");
    expect(fireEvent.keyDown(cell("1").firstChild!, { key: "ArrowRight" })).toBe(true);
    expect(fireEvent.keyDown(cell("1"), { key: "Enter" })).toBe(true);
    expect(fireEvent.keyDown(cell("1"), { key: " " })).toBe(true);
    expect(fireEvent.keyDown(cell("1"), { key: "ArrowUp" })).toBe(false);
  });

  it("mirrors left and right in right-to-left layouts", () => {
    vi.mocked(HTMLElement.prototype.getBoundingClientRect).mockImplementation(function (this: HTMLElement) {
      const index = Number(this.textContent);
      return new DOMRect(200 - (index % 3) * 100, Math.floor(index / 3) * 40, 90, 30);
    });
    render(<SelectableGrid items={makeItems()} style={{ direction: "rtl" }} />);

    expect(rows()).toEqual(["012", "345", "67"]);
    expect(press("1", "ArrowLeft")).toBe("2");
    expect(press("1", "ArrowRight")).toBe("0");
    expect(press("1", "ArrowDown")).toBe("4");
  });

  it("keeps one tab stop: last focused, then selected, then first", () => {
    const items = makeItems();
    const { rerender } = render(<SelectableGrid items={items} />);
    expect(tabStops()).toEqual(["0"]);

    rerender(<SelectableGrid items={items} value="i4" />);
    expect(tabStops()).toEqual(["4"]);

    act(() => cell("6").focus());
    expect(tabStops()).toEqual(["6"]);

    rerender(<SelectableGrid items={items.filter((item) => item.id !== "i6")} value="i4" />);
    expect(tabStops()).toEqual(["4"]);
    expect(rows()).toEqual(["012", "345", "7"]);

    rerender(<SelectableGrid items={[{ id: "new", label: "new" }, ...items]} value={null} />);
    expect(tabStops()).toEqual(["6"]);
    expect(rows()).toEqual(["new01", "234", "567"]);
  });

  it("keeps the focused element and tab stop while items are added and removed", () => {
    const items = makeItems(4);
    const { rerender } = render(<SelectableGrid items={items} />);
    act(() => cell("2").focus());
    const focused = document.activeElement;

    rerender(<SelectableGrid items={items.slice(1)} />);

    expect(document.activeElement).toBe(focused);
    expect(tabStops()).toEqual(["2"]);
  });

  it("works in StrictMode with a controlled value", () => {
    const onValueChange = vi.fn();
    render(
      <StrictMode>
        <SelectableGrid items={makeItems()} onValueChange={onValueChange} value="i1" />
      </StrictMode>,
    );
    fireEvent.click(cell("5"));

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("i5", "i1");
    expect(cell("1").getAttribute("aria-selected")).toBe("true");
    expect(tabStops()).toEqual(["1"]);
    columns = 2;
    act(() => resize());
    expect(rows()).toEqual(["01", "23", "45", "67"]);
  });

  it("renders one row that owns every cell on the server", () => {
    const host = document.createElement("div");
    host.innerHTML = renderToString(<SelectableGrid items={makeItems(3)} />);
    const ids = Array.from(host.querySelectorAll("[role=gridcell]"), (element) => element.id);

    expect(host.querySelectorAll("[role=row]")).toHaveLength(1);
    expect(host.querySelector("[role=row]")!.getAttribute("aria-owns")).toBe(ids.join(" "));
  });
});

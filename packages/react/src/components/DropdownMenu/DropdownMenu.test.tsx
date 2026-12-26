import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DropdownMenu } from "./DropdownMenu";

const withSelect = (items: MenuItem[], onSelect: (id: string) => void): MenuItem[] =>
  items.map((item) =>
    "type" in item ? item : { ...item, onSelect: () => onSelect(item.id) },
  );

afterEach(() => {
  cleanup();
});

describe("DropdownMenu", () => {
  const basicItems = [
    { id: "new", label: "New" },
    { id: "open", label: "Open" },
    { type: "separator" as const },
    { id: "delete", label: "Delete", destructive: true },
  ];

  it("opens on trigger click with default placement and size", () => {
    render(
      <DropdownMenu
        items={basicItems}
        trigger={<button type="button">Menu</button>}
      />,
    );
    const trigger = screen.getByRole("button", { name: "Menu" }) as HTMLElement;
    Object.defineProperty(trigger, "getBoundingClientRect", {
      value: () => ({
        top: 100, left: 100, width: 80, height: 32, right: 180, bottom: 132,
      }),
      configurable: true,
    });

    expect(screen.queryByRole("menu")).toBeNull();

    fireEvent.click(trigger);
    const menu = screen.getByRole("menu");
    expect(menu).toBeDefined();
    expect(menu.className).toContain("gridra-dropdown-menu--bottom");
    expect(menu.className).toContain("gridra-dropdown-menu--md");
  });

  it("flips placement with start alignment when the menu would overflow", () => {
    render(
      <DropdownMenu
        items={basicItems}
        side="bottom"
        trigger={<button type="button">Menu</button>}
      />,
    );
    const trigger = screen.getByRole("button", { name: "Menu" }) as HTMLElement;
    Object.defineProperty(trigger, "getBoundingClientRect", {
      value: () => ({
        top: 720,
        left: 120,
        width: 80,
        height: 32,
        right: 200,
        bottom: 752,
      }),
      configurable: true,
    });

    fireEvent.click(trigger);
    const menu = screen.getByRole("menu") as HTMLElement;
    Object.defineProperty(menu, "getBoundingClientRect", {
      value: () => ({
        top: 0,
        left: 0,
        width: 160,
        height: 80,
        right: 160,
        bottom: 80,
      }),
      configurable: true,
    });

    fireEvent(window, new Event("resize"));

    expect(menu.className).toContain("gridra-dropdown-menu--top");
    expect(menu.style.left).toBe("120px");
    expect(menu.style.top).toBe("636px");
  });

  it("renders menuitem and separator roles", () => {
    render(
      <DropdownMenu
        items={basicItems}
        defaultOpen
        trigger={<button type="button">Menu</button>}
      />,
    );
    expect(screen.getByRole("menuitem", { name: "New" })).toBeDefined();
    expect(screen.getByRole("menuitem", { name: "Open" })).toBeDefined();
    expect(screen.getByRole("menuitem", { name: "Delete" })).toBeDefined();
    expect(screen.getByRole("separator")).toBeDefined();
  });

  it("calls onSelect with item id on click and closes", () => {
    const onSelect = vi.fn();
    render(
      <DropdownMenu
        items={withSelect(basicItems, onSelect)}
        defaultOpen
        trigger={<button type="button">Menu</button>}
      />,
    );
    fireEvent.click(screen.getByRole("menuitem", { name: "New" }));
    expect(onSelect).toHaveBeenCalledWith("new");
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("does not call onSelect for disabled items", () => {
    const onSelect = vi.fn();
    const disabledItems = [
      { id: "a", label: "A" },
      { id: "b", label: "B", disabled: true },
    ];
    render(
      <DropdownMenu
        items={withSelect(disabledItems, onSelect)}
        defaultOpen
        trigger={<button type="button">Menu</button>}
      />,
    );
    fireEvent.click(screen.getByRole("menuitem", { name: "B" }));
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole("menu")).toBeDefined();
  });

  it("does not close on action when closeOnSelect is false", () => {
    const onSelect = vi.fn();
    render(
      <DropdownMenu
        closeOnSelect={false}
        items={withSelect(basicItems, onSelect)}
        defaultOpen
        trigger={<button type="button">Menu</button>}
      />,
    );
    fireEvent.click(screen.getByRole("menuitem", { name: "New" }));
    expect(onSelect).toHaveBeenCalledWith("new");
    expect(screen.getByRole("menu")).toBeDefined();
  });

  it("closes on Escape", () => {
    render(
      <DropdownMenu
        items={basicItems}
        defaultOpen
        trigger={<button type="button">Menu</button>}
      />,
    );
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("closes on outside pointerdown", () => {
    render(
      <DropdownMenu
        items={basicItems}
        defaultOpen
        trigger={<button type="button">Menu</button>}
      />,
    );
    const outside = document.createElement("div");
    document.body.appendChild(outside);
    fireEvent.pointerDown(outside);
    expect(screen.queryByRole("menu")).toBeNull();
    outside.remove();
  });

  it("sets aria-haspopup and aria-expanded on trigger", () => {
    render(
      <DropdownMenu
        items={basicItems}
        trigger={<button type="button">Menu</button>}
      />,
    );
    const trigger = screen.getByRole("button", { name: "Menu" });
    expect(trigger.getAttribute("aria-haspopup")).toBe("menu");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
  });

  it("supports controlled open state", () => {
    const onOpenChange = vi.fn();
    render(
      <DropdownMenu
        items={basicItems}
        open={false}
        onOpenChange={onOpenChange}
        trigger={<button type="button">Menu</button>}
      />,
    );
    const trigger = screen.getByRole("button", { name: "Menu" }) as HTMLElement;
    Object.defineProperty(trigger, "getBoundingClientRect", {
      value: () => ({
        top: 100, left: 100, width: 80, height: 32, right: 180, bottom: 132,
      }),
      configurable: true,
    });

    fireEvent.click(trigger);
    expect(onOpenChange).toHaveBeenCalledWith(true, false);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("does not open when disabled", () => {
    render(
      <DropdownMenu
        items={basicItems}
        disabled
        trigger={<button type="button">Menu</button>}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("navigates with ArrowDown and ArrowUp", () => {
    render(
      <DropdownMenu
        items={basicItems}
        defaultOpen
        trigger={<button type="button">Menu</button>}
      />,
    );
    const menu = screen.getByRole("menu");

    expect(screen.getByRole("menuitem", { name: "New" }).tabIndex).toBe(0);

    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(screen.getByRole("menuitem", { name: "Open" }).tabIndex).toBe(0);
    expect(screen.getByRole("menuitem", { name: "New" }).tabIndex).toBe(-1);

    fireEvent.keyDown(menu, { key: "ArrowUp" });
    expect(screen.getByRole("menuitem", { name: "New" }).tabIndex).toBe(0);
  });

  it("activates item with Enter", () => {
    const onSelect = vi.fn();
    render(
      <DropdownMenu
        items={withSelect(basicItems, onSelect)}
        defaultOpen
        trigger={<button type="button">Menu</button>}
      />,
    );
    const menu = screen.getByRole("menu");
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    fireEvent.keyDown(menu, { key: "Enter" });
    expect(onSelect).toHaveBeenCalledWith("open");
  });

  it("activates item with Space", () => {
    const onSelect = vi.fn();
    render(
      <DropdownMenu
        items={withSelect(basicItems, onSelect)}
        defaultOpen
        trigger={<button type="button">Menu</button>}
      />,
    );
    const menu = screen.getByRole("menu");
    fireEvent.keyDown(menu, { key: " " });
    expect(onSelect).toHaveBeenCalledWith("new");
  });

  it("Home and End jump to first and last enabled item", () => {
    render(
      <DropdownMenu
        items={basicItems}
        defaultOpen
        trigger={<button type="button">Menu</button>}
      />,
    );
    const menu = screen.getByRole("menu");

    fireEvent.keyDown(menu, { key: "End" });
    expect(screen.getByRole("menuitem", { name: "Delete" }).tabIndex).toBe(0);

    fireEvent.keyDown(menu, { key: "Home" });
    expect(screen.getByRole("menuitem", { name: "New" }).tabIndex).toBe(0);
  });

  it("skips disabled items during keyboard navigation", () => {
    const mixedItems = [
      { id: "a", label: "A" },
      { id: "b", label: "B", disabled: true },
      { id: "c", label: "C" },
    ];
    render(
      <DropdownMenu
        items={mixedItems}
        defaultOpen
        trigger={<button type="button">Menu</button>}
      />,
    );
    const menu = screen.getByRole("menu");

    expect(screen.getByRole("menuitem", { name: "A" }).tabIndex).toBe(0);

    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(screen.getByRole("menuitem", { name: "C" }).tabIndex).toBe(0);
    expect(screen.getByRole("menuitem", { name: "B" }).tabIndex).toBe(-1);

    fireEvent.keyDown(menu, { key: "ArrowUp" });
    expect(screen.getByRole("menuitem", { name: "A" }).tabIndex).toBe(0);
  });

  it("opens with ArrowDown on trigger", () => {
    render(
      <DropdownMenu
        items={basicItems}
        trigger={<button type="button">Menu</button>}
      />,
    );
    const trigger = screen.getByRole("button", { name: "Menu" }) as HTMLElement;
    Object.defineProperty(trigger, "getBoundingClientRect", {
      value: () => ({
        top: 100, left: 100, width: 80, height: 32, right: 180, bottom: 132,
      }),
      configurable: true,
    });

    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    expect(screen.getByRole("menu")).toBeDefined();
  });

  it("applies destructive class", () => {
    render(
      <DropdownMenu
        items={basicItems}
        defaultOpen
        trigger={<button type="button">Menu</button>}
      />,
    );
    const deleteItem = screen.getByRole("menuitem", { name: "Delete" });
    expect(deleteItem.className).toContain("gridra-dropdown-menu__item--destructive");
  });

  it("calls the latest onSelect once, before closing", () => {
    const first = vi.fn();
    const calls: string[] = [];
    const element = (onSelect: () => void) => (
      <DropdownMenu
        items={[{ id: "a", label: "Run", onSelect }]}
        defaultOpen
        onOpenChange={() => calls.push("close")}
        trigger={<button type="button">Menu</button>}
      />
    );
    const { rerender } = render(element(first));
    rerender(element(() => calls.push("select")));

    fireEvent.click(screen.getByRole("menuitem", { name: /Run/ }));

    expect(first).not.toHaveBeenCalled();
    expect(calls).toEqual(["select", "close"]);
  });
});

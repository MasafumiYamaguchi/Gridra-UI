import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NavMenu } from "./NavMenu";

const withSelect = (items: NavMenuItem[], onSelect: (id: string) => void): NavMenuItem[] =>
  items.map((item) =>
    "type" in item ? item : { ...item, onSelect: () => onSelect(item.id) },
  );

afterEach(() => cleanup());

describe("NavMenu", () => {
  const basicItems = [
    { id: "dashboard", label: "Dashboard" },
    { id: "projects", label: "Projects" },
    { type: "separator" as const },
    { id: "settings", label: "Settings", href: "/settings" },
    { id: "logout", label: "Logout", destructive: true },
  ];

  it("renders a nav with aria-label", () => {
    render(<NavMenu items={basicItems} />);
    const nav = screen.getByRole("navigation", { name: "Menu" });
    expect(nav.tagName).toBe("NAV");
  });

  it("renders command items and separator", () => {
    render(<NavMenu items={basicItems} />);
    expect(screen.getByText("Dashboard")).toBeDefined();
    expect(screen.getByText("Projects")).toBeDefined();
    expect(screen.getByText("Logout")).toBeDefined();
    expect(screen.getByRole("separator")).toBeDefined();
  });

  it("renders link for item with href", () => {
    render(<NavMenu items={basicItems} />);
    const link = screen.getByRole("link", { name: "Settings" });
    expect(link.tagName).toBe("A");
    expect(link.getAttribute("href")).toBe("/settings");
  });

  it("renders button for item without href", () => {
    render(<NavMenu items={basicItems} />);
    const button = screen.getByRole("button", { name: "Dashboard" });
    expect(button.tagName).toBe("BUTTON");
  });

  it("applies default value", () => {
    render(<NavMenu items={basicItems} defaultValue="projects" />);
    const item = screen.getByRole("button", { name: "Projects" });
    expect(item.getAttribute("aria-current")).toBe("page");
    expect(item.className).toContain("gridra-menu__item--active");
  });

  it("sets aria-current on active item", () => {
    render(<NavMenu items={basicItems} defaultValue="settings" />);
    const link = screen.getByRole("link", { name: "Settings" });
    expect(link.getAttribute("aria-current")).toBe("page");
  });

  it("calls onSelect on button click", () => {
    const onSelect = vi.fn();
    render(<NavMenu items={withSelect(basicItems, onSelect)} />);
    fireEvent.click(screen.getByRole("button", { name: "Dashboard" }));
    expect(onSelect).toHaveBeenCalledWith("dashboard");
  });

  it("does not call onSelect for disabled items", () => {
    const onSelect = vi.fn();
    const items = [
      { id: "a", label: "A" },
      { id: "b", label: "B", disabled: true },
    ];
    render(<NavMenu items={withSelect(items, onSelect)} />);
    fireEvent.click(screen.getByRole("button", { name: "B" }));
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("disabled item button is actually disabled", () => {
    const items = [{ id: "a", label: "A", disabled: true }];
    render(<NavMenu items={items} />);
    const button = screen.getByRole("button", { name: "A" }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
  });

  it("disabled item with href renders as button, not link", () => {
    const items = [
      { id: "a", label: "A", href: "/a", disabled: true },
    ];
    render(<NavMenu items={items} />);
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByRole("button", { name: "A" })).toBeDefined();
  });

  it("applies destructive class", () => {
    render(<NavMenu items={basicItems} />);
    const logout = screen.getByRole("button", { name: "Logout" });
    expect(logout.className).toContain("gridra-menu__item--destructive");
  });

  it("supports controlled value", () => {
    const onChange = vi.fn();
    render(
      <NavMenu items={basicItems} value="dashboard" onValueChange={onChange} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Projects" }));
    expect(onChange).toHaveBeenCalledWith("projects", "dashboard");
    expect(screen.getByRole("button", { name: "Dashboard" }).getAttribute("aria-current")).toBe("page");
  });

  it("uses undefined as previous value when controlled value is invalid", () => {
    const onChange = vi.fn();
    render(
      <NavMenu items={basicItems} value="missing" onValueChange={onChange} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Projects" }));

    expect(onChange).toHaveBeenCalledWith("projects", undefined);
  });

  it("ignores non-existent defaultValue", () => {
    render(<NavMenu items={basicItems} defaultValue="nonexistent" />);
    const items = screen.getAllByRole("button");
    items.forEach((item) => {
      expect(item.getAttribute("aria-current")).toBeNull();
    });
  });

  it("ignores disabled item as defaultValue", () => {
    const items = [
      { id: "a", label: "A", disabled: true },
      { id: "b", label: "B" },
    ];
    render(<NavMenu items={items} defaultValue="a" />);
    expect(screen.getByRole("button", { name: "A" }).getAttribute("aria-current")).toBeNull();
    expect(screen.getByRole("button", { name: "B" }).getAttribute("aria-current")).toBeNull();
  });

  it("renders empty list for empty items", () => {
    const { container } = render(<NavMenu items={[]} />);
    const nav = container.querySelector("nav");
    expect(nav).toBeDefined();
    const list = container.querySelector("ul");
    expect(list).toBeDefined();
  });

  it("renders size and orientation classes", () => {
    const { container } = render(
      <NavMenu items={basicItems} size="sm" orientation="horizontal" />,
    );
    const nav = container.querySelector("nav")!;
    expect(nav.className).toContain("gridra-menu--sm");
    expect(nav.className).toContain("gridra-menu--horizontal");
  });

  it("defaults to vertical and md", () => {
    const { container } = render(<NavMenu items={basicItems} />);
    const nav = container.querySelector("nav")!;
    expect(nav.className).toContain("gridra-menu--vertical");
    expect(nav.className).toContain("gridra-menu--md");
  });

  it("calls onSelect with value update on button click", () => {
    const onSelect = vi.fn();
    render(<NavMenu items={withSelect(basicItems, onSelect)} />);
    fireEvent.click(screen.getByRole("button", { name: "Projects" }));
    expect(onSelect).toHaveBeenCalledWith("projects");
    expect(screen.getByRole("button", { name: "Projects" }).getAttribute("aria-current")).toBe("page");
  });

  it("does not update value for href items (links)", () => {
    render(<NavMenu items={basicItems} />);
    const link = screen.getByRole("link", { name: "Settings" });
    fireEvent.click(link);
    expect(link.getAttribute("aria-current")).toBeNull();
  });

  it("has roving tabindex pattern", () => {
    render(<NavMenu items={basicItems} defaultValue="dashboard" />);
    expect(screen.getByRole("button", { name: "Dashboard" }).tabIndex).toBe(0);
    const others = [screen.getByRole("button", { name: "Projects" }), screen.getByRole("button", { name: "Logout" })];
    others.forEach((el) => {
      expect(el.tabIndex).toBe(-1);
    });
  });

  it("navigates with ArrowDown in vertical mode", () => {
    render(<NavMenu items={basicItems} defaultValue="dashboard" />);
    const nav = screen.getByRole("navigation");

    fireEvent.keyDown(nav, { key: "ArrowDown" });
    expect(screen.getByRole("button", { name: "Projects" })).toBe(document.activeElement);

    fireEvent.keyDown(nav, { key: "ArrowDown" });
    expect(screen.getByRole("link", { name: "Settings" })).toBe(document.activeElement);

    fireEvent.keyDown(nav, { key: "ArrowDown" });
    expect(screen.getByRole("button", { name: "Logout" })).toBe(document.activeElement);

    fireEvent.keyDown(nav, { key: "ArrowDown" });
    expect(screen.getByRole("button", { name: "Dashboard" })).toBe(document.activeElement);
  });

  it("navigates with ArrowUp in vertical mode", () => {
    render(<NavMenu items={basicItems} defaultValue="projects" />);
    const nav = screen.getByRole("navigation");

    fireEvent.keyDown(nav, { key: "ArrowUp" });
    expect(screen.getByRole("button", { name: "Dashboard" })).toBe(document.activeElement);
  });

  it("navigates with ArrowRight in horizontal mode", () => {
    render(<NavMenu items={basicItems} orientation="horizontal" />);
    const nav = screen.getByRole("navigation");

    fireEvent.keyDown(nav, { key: "ArrowRight" });
    expect(screen.getByRole("button", { name: "Projects" })).toBe(document.activeElement);
  });

  it("navigates with ArrowLeft in horizontal mode", () => {
    render(<NavMenu items={basicItems} orientation="horizontal" defaultValue="projects" />);
    const nav = screen.getByRole("navigation");

    fireEvent.keyDown(nav, { key: "ArrowLeft" });
    expect(screen.getByRole("button", { name: "Dashboard" })).toBe(document.activeElement);
  });

  it("Home jumps to first enabled item", () => {
    render(<NavMenu items={basicItems} defaultValue="logout" />);
    const nav = screen.getByRole("navigation");

    fireEvent.keyDown(nav, { key: "Home" });
    expect(screen.getByRole("button", { name: "Dashboard" })).toBe(document.activeElement);
  });

  it("End jumps to last enabled item", () => {
    render(<NavMenu items={basicItems} defaultValue="dashboard" />);
    const nav = screen.getByRole("navigation");

    fireEvent.keyDown(nav, { key: "End" });
    expect(screen.getByRole("button", { name: "Logout" })).toBe(document.activeElement);
  });

  it("skips disabled items during keyboard navigation", () => {
    const items = [
      { id: "a", label: "A" },
      { id: "b", label: "B", disabled: true },
      { id: "c", label: "C" },
    ];
    render(<NavMenu items={items} defaultValue="a" />);
    const nav = screen.getByRole("navigation");

    fireEvent.keyDown(nav, { key: "ArrowDown" });
    expect(screen.getByRole("button", { name: "C" })).toBe(document.activeElement);
  });

  it("renders custom content via renderItem", () => {
    const items = [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
    ];
    render(
      <NavMenu
        items={items}
        renderItem={(item, state) => (
          <span data-testid={`custom-${item.id}`}>
            {state.active ? "✓ " : ""}{item.label}
          </span>
        )}
        defaultValue="a"
      />,
    );
    expect(screen.getByTestId("custom-a").textContent).toBe("✓ Alpha");
    expect(screen.getByTestId("custom-b").textContent).toBe("Beta");
  });

  it("renderItem receives correct state", () => {
    const stateCaptured: unknown[] = [];
    const items = [
      { id: "a", label: "A", destructive: true },
      { id: "b", label: "B", href: "/b" },
    ];
    render(
      <NavMenu
        items={items}
        renderItem={(item, state) => {
          stateCaptured.push(state);
          return <span>{item.label}</span>;
        }}
        defaultValue="a"
        orientation="horizontal"
      />,
    );
    expect(stateCaptured[0]).toMatchObject({
      active: true,
      disabled: false,
      destructive: true,
      hasHref: false,
      orientation: "horizontal",
    });
    expect(stateCaptured[1]).toMatchObject({
      active: false,
      disabled: false,
      destructive: false,
      hasHref: true,
    });
  });

  it("calls the latest onSelect once, and not for href items", () => {
    const first = vi.fn();
    const second = vi.fn();
    const linked = vi.fn();
    const element = (onSelect: () => void) => (
      <NavMenu
        items={[
          { id: "a", label: "Run", onSelect },
          { id: "b", label: "Docs", href: "#docs", onSelect: linked },
        ]}
      />
    );
    const { rerender } = render(element(first));
    rerender(element(second));

    fireEvent.click(screen.getByRole("button", { name: "Run" }));
    fireEvent.click(screen.getByRole("link", { name: "Docs" }));

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledOnce();
    expect(linked).not.toHaveBeenCalled();
  });
});

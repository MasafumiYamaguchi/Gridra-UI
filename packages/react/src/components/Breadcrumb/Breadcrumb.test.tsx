import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Breadcrumb, type BreadcrumbItem } from "./Breadcrumb";

afterEach(() => {
  cleanup();
});

function makeItems(count: number, overrides?: Partial<BreadcrumbItem>[]): BreadcrumbItem[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `item-${i}`,
    label: `Item ${i}`,
    href: `/${i}`,
    ...overrides?.[i],
  }));
}

describe("Breadcrumb", () => {
  it("renders a nav with aria-label", () => {
    const items = makeItems(3);
    render(<Breadcrumb items={items} />);
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(nav.tagName).toBe("NAV");
  });

  it("renders an ordered list", () => {
    const items = makeItems(3);
    render(<Breadcrumb items={items} />);
    const list = screen.getByRole("list");
    expect(list.tagName).toBe("OL");
  });

  it("renders each item label", () => {
    const items = makeItems(3);
    render(<Breadcrumb items={items} />);
    expect(screen.getByText("Item 0")).toBeTruthy();
    expect(screen.getByText("Item 1")).toBeTruthy();
    expect(screen.getByText("Item 2")).toBeTruthy();
  });

  it("renders items in the given order", () => {
    render(<Breadcrumb items={makeItems(3)} />);
    const listItems = screen.getAllByRole("listitem");
    expect(listItems).toHaveLength(3);
    expect(listItems[0].textContent).toContain("Item 0");
    expect(listItems[1].textContent).toContain("Item 1");
    expect(listItems[2].textContent).toContain("Item 2");
  });

  it("renders links for items with href", () => {
    const items = makeItems(3);
    render(<Breadcrumb items={items} />);
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(3);
    expect(links[0].getAttribute("href")).toBe("/0");
    expect(links[1].getAttribute("href")).toBe("/1");
    expect(links[2].getAttribute("href")).toBe("/2");
  });

  it("does not render a link for current item", () => {
    const items = makeItems(3);
    items[2].current = true;
    render(<Breadcrumb items={items} />);
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(2);
    const current = screen.getByText("Item 2");
    expect(current.getAttribute("aria-current")).toBe("page");
    expect(current.tagName).toBe("SPAN");
  });

  it("does not render a link for disabled item", () => {
    const items = makeItems(3);
    items[1].disabled = true;
    render(<Breadcrumb items={items} />);
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(2);
    const disabled = screen.getByText("Item 1");
    expect(disabled.tagName).toBe("SPAN");
    const li = disabled.closest("li");
    expect(li?.className).toContain("gridra-breadcrumb__item--disabled");
  });

  it("does not render a link for item without href", () => {
    const items = makeItems(3);
    items[1].href = undefined;
    render(<Breadcrumb items={items} />);
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(2);
    expect(screen.getByText("Item 1").tagName).toBe("SPAN");
  });

  it("renders separator between items but not at start or end", () => {
    const items = makeItems(3);
    render(<Breadcrumb items={items} separator=">" />);
    const separators = screen.getAllByText(">");
    expect(separators).toHaveLength(2);
    separators.forEach((sep) => {
      expect(sep.getAttribute("aria-hidden")).toBe("true");
    });
  });

  it("uses default separator '/'", () => {
    const items = makeItems(3);
    render(<Breadcrumb items={items} />);
    const separators = screen.getAllByText("/");
    expect(separators).toHaveLength(2);
  });

  it("renders single item without separator", () => {
    const items = makeItems(1);
    render(<Breadcrumb items={items} />);
    const separators = screen.queryAllByText("/");
    expect(separators).toHaveLength(0);
  });

  it("applies size class", () => {
    const items = makeItems(3);
    const { container } = render(<Breadcrumb items={items} size="sm" />);
    const nav = container.querySelector("nav");
    expect(nav?.className).toContain("gridra-breadcrumb--sm");
  });

  it("defaults to md size", () => {
    const items = makeItems(3);
    const { container } = render(<Breadcrumb items={items} />);
    const nav = container.querySelector("nav");
    expect(nav?.className).toContain("gridra-breadcrumb--md");
  });

  it("shows all items when maxItems is not set", () => {
    const items = makeItems(10);
    render(<Breadcrumb items={items} />);
    expect(screen.getByText("Item 0")).toBeTruthy();
    expect(screen.getByText("Item 5")).toBeTruthy();
    expect(screen.getByText("Item 9")).toBeTruthy();
  });

  it("collapses items when maxItems is set", () => {
    const items = makeItems(10);
    render(<Breadcrumb items={items} maxItems={4} />);
    expect(screen.getByText("Item 0")).toBeTruthy();
    expect(screen.getByText("Item 8")).toBeTruthy();
    expect(screen.getByText("Item 9")).toBeTruthy();
    expect(screen.queryByText("Item 1")).toBeNull();
    expect(screen.queryByText("Item 7")).toBeNull();
  });

  it("shows ellipsis when items are collapsed", () => {
    const items = makeItems(10);
    render(<Breadcrumb items={items} maxItems={4} />);
    const ellipsis = screen.getByText("\u2026");
    expect(ellipsis).toBeTruthy();
    expect(ellipsis.closest("li")?.getAttribute("aria-hidden")).toBe("true");
  });

  it("does not collapse when maxItems >= items length", () => {
    const items = makeItems(3);
    render(<Breadcrumb items={items} maxItems={5} />);
    expect(screen.getByText("Item 0")).toBeTruthy();
    expect(screen.getByText("Item 1")).toBeTruthy();
    expect(screen.getByText("Item 2")).toBeTruthy();
    expect(screen.queryByText("\u2026")).toBeNull();
  });

  it("treats maxItems < 3 as 3", () => {
    const items = makeItems(10);
    render(<Breadcrumb items={items} maxItems={1} />);
    expect(screen.getByText("Item 0")).toBeTruthy();
    expect(screen.getByText("Item 9")).toBeTruthy();
  });
});

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Minimap } from "./Minimap";

afterEach(() => {
  cleanup();
});

describe("Minimap", () => {
  it("renders node cells as percentages", () => {
    const { container } = render(
      <Minimap
        columns={10}
        rows={5}
        nodes={[{ id: "a", cell: { column: 2, row: 2, columnSpan: 3, rowSpan: 2 } }]}
      />
    );

    const node = container.querySelector('[data-gridra-minimap-node-id="a"]');
    expect(node?.getAttribute("style")).toContain("left: 10%");
    expect(node?.getAttribute("style")).toContain("top: 20%");
    expect(node?.getAttribute("style")).toContain("width: 30%");
    expect(node?.getAttribute("style")).toContain("height: 40%");
  });

  it("marks selected nodes", () => {
    const { container } = render(
      <Minimap
        nodes={[{ id: "a", cell: { column: 1, row: 1 } }]}
        selectedIds={["a"]}
      />
    );
    const node = container.querySelector('[data-gridra-minimap-node-id="a"]');
    expect(node?.classList.contains("gridra-minimap__node--selected")).toBe(true);
  });

  it("renders viewport when provided", () => {
    const { container } = render(
      <Minimap columns={12} rows={6} viewport={{ x: 3, y: 1, width: 6, height: 3 }} />
    );
    const viewport = container.querySelector(".gridra-minimap__viewport");
    expect(viewport?.getAttribute("style")).toContain("left: 25%");
    expect(viewport?.getAttribute("style")).toContain("width: 50%");
  });

  it("does not render viewport when not provided", () => {
    const { container } = render(<Minimap />);
    expect(container.querySelector(".gridra-minimap__viewport")).toBeNull();
  });

  it("sanitizes NaN columns and rows to safe defaults", () => {
    const { container } = render(
      <Minimap columns={NaN} rows={NaN} />
    );
    const style = (container.firstElementChild as HTMLElement).style;
    expect(style.getPropertyValue("--gridra-minimap-columns")).not.toBe("NaN");
    expect(style.getPropertyValue("--gridra-minimap-rows")).not.toBe("NaN");
  });

  it("sanitizes Infinity columns and rows to safe defaults", () => {
    const { container } = render(
      <Minimap columns={Infinity} rows={Infinity} />
    );
    const style = (container.firstElementChild as HTMLElement).style;
    expect(style.getPropertyValue("--gridra-minimap-columns")).not.toBe("Infinity");
  });
});

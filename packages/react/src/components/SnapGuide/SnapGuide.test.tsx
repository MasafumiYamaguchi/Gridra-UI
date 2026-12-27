import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SnapGuide } from "./SnapGuide";
import { SnapGuides } from "./SnapGuides";

afterEach(() => {
  cleanup();
});

describe("SnapGuide", () => {
  it("maps a vertical pixel position to absolute guide styles", () => {
    const { container } = render(<SnapGuide end={120} position={32} start={8} />);
    const guide = container.querySelector(".gridra-snap-guide");

    expect(guide?.classList.contains("gridra-snap-guide--vertical")).toBe(true);
    expect(guide?.classList.contains("gridra-snap-guide--position")).toBe(true);
    expect(guide?.getAttribute("aria-hidden")).toBe("true");
    expect(guide?.getAttribute("style")).toContain("left: 32px");
    expect(guide?.getAttribute("style")).toContain("top: 8px");
    expect(guide?.getAttribute("style")).toContain("height: 112px");
  });

  it("maps a horizontal pixel position to absolute guide styles", () => {
    const { container } = render(
      <SnapGuide end={90} orientation="horizontal" position={24} start={10} />
    );
    const guide = container.querySelector(".gridra-snap-guide");

    expect(guide?.classList.contains("gridra-snap-guide--horizontal")).toBe(true);
    expect(guide?.getAttribute("style")).toContain("top: 24px");
    expect(guide?.getAttribute("style")).toContain("left: 10px");
    expect(guide?.getAttribute("style")).toContain("width: 80px");
  });

  it("maps a vertical cell to grid line and row span styles", () => {
    const { container } = render(
      <SnapGuide cell={{ column: 4, row: 2, rowSpan: 3 }} />
    );
    const guide = container.querySelector(".gridra-snap-guide");

    expect(guide?.classList.contains("gridra-snap-guide--placement")).toBe(true);
    expect(guide?.getAttribute("style")).toContain("grid-column: 4 / span 1");
    expect(guide?.getAttribute("style")).toContain("grid-row: 2 / span 3");
  });

  it("maps a horizontal cell to grid row and column span styles", () => {
    const { container } = render(
      <SnapGuide
        orientation="horizontal"
        cell={{ column: 2, row: 5, columnSpan: 6 }}
      />
    );
    const guide = container.querySelector(".gridra-snap-guide");

    expect(guide?.getAttribute("style")).toContain("grid-column: 2 / span 6");
    expect(guide?.getAttribute("style")).toContain("grid-row: 5 / span 1");
  });

  it("places a vertical guide from column only", () => {
    const { container } = render(<SnapGuide cell={{ column: 3 }} />);
    const guide = container.querySelector(".gridra-snap-guide");

    expect(guide?.getAttribute("style")).toContain("grid-column: 3 / span 1");
    expect(guide?.getAttribute("style")).toContain("grid-row: 1 / span 1");
  });

  it("places a horizontal guide from row only", () => {
    const { container } = render(
      <SnapGuide orientation="horizontal" cell={{ row: 4 }} />
    );
    const guide = container.querySelector(".gridra-snap-guide");

    expect(guide?.getAttribute("style")).toContain("grid-column: 1 / span 1");
    expect(guide?.getAttribute("style")).toContain("grid-row: 4 / span 1");
  });

  it("does not render without guide data", () => {
    const missing = render(<SnapGuide />);
    expect(missing.container.querySelector(".gridra-snap-guide")).toBeNull();
  });

  it("normalizes invalid cell and dimensions", () => {
    const { container } = render(
      <SnapGuide
        end={-10}
        cell={{ column: Number.NaN, row: 0, rowSpan: Number.POSITIVE_INFINITY }}
        position={Number.NaN}
        start={10}
      />
    );
    const guide = container.querySelector(".gridra-snap-guide");

    expect(guide?.getAttribute("style")).toContain("grid-column: 1 / span 1");
    expect(guide?.getAttribute("style")).toContain("grid-row: 1 / span 1");
    expect(guide?.getAttribute("style")).toContain("left: 0px");
    expect(guide?.getAttribute("style")).toContain("top: 10px");
    expect(guide?.getAttribute("style")).toContain("height: 0px");
  });

  it("renders multiple guides through the helper component", () => {
    const { container } = render(
      <SnapGuides
        guides={[
          { orientation: "vertical", position: 20 },
          { orientation: "horizontal", position: 40 }
        ]}
      />
    );

    expect(container.querySelector(".gridra-snap-guides")).not.toBeNull();
    expect(container.querySelectorAll(".gridra-snap-guide")).toHaveLength(2);
    expect(container.querySelector(".gridra-snap-guide--vertical")).not.toBeNull();
    expect(container.querySelector(".gridra-snap-guide--horizontal")).not.toBeNull();
  });
});

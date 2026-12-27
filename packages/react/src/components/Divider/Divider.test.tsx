import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Divider } from "./Divider";

afterEach(() => {
  cleanup();
});

describe("Divider", () => {
  it("renders the default horizontal separator contract", () => {
    render(<Divider />);
    const divider = screen.getByRole("separator");

    expect(divider.tagName).toBe("HR");
    expect(divider.getAttribute("aria-orientation")).toBe("horizontal");
    expect(divider.className).toContain("gridra-divider--horizontal");
    expect(divider.className).toContain("gridra-divider--sm");
    expect(divider.className).toContain("gridra-divider--default");
  });

  it("supports vertical orientation, spacing, emphasis, inset, and attributes", () => {
    render(
      <Divider
        aria-label="Section break"
        className="custom-divider"
        data-testid="divider"
        inset
        orientation="vertical"
        spacing="lg"
        emphasis="strong"
      />
    );
    const divider = screen.getByTestId("divider");

    expect(divider.getAttribute("aria-label")).toBe("Section break");
    expect(divider.getAttribute("aria-orientation")).toBe("vertical");
    expect(divider.className).toContain("gridra-divider--vertical");
    expect(divider.className).toContain("gridra-divider--lg");
    expect(divider.className).toContain("gridra-divider--strong");
    expect(divider.className).toContain("gridra-divider--inset");
    expect(divider.className).toContain("custom-divider");
  });

  it("supports zero spacing without adding inset styling", () => {
    render(<Divider spacing="none" emphasis="muted" />);
    const divider = screen.getByRole("separator");

    expect(divider.className).toContain("gridra-divider--none");
    expect(divider.className).toContain("gridra-divider--muted");
    expect(divider.className).not.toContain("gridra-divider--inset");
  });
});

describe("Divider emphasis", () => {
  it.each(["default", "strong", "muted"] as const)("applies the %s emphasis class", (emphasis) => {
    const { container } = render(<Divider emphasis={emphasis} />);

    expect(container.firstElementChild!.className).toContain(`gridra-divider--${emphasis}`);
  });
});

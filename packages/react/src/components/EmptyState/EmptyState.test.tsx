import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { EmptyState } from "./EmptyState";

afterEach(() => {
  cleanup();
});

describe("EmptyState", () => {
  it("renders heading and description", () => {
    render(
      <EmptyState
        description="No results found."
        title="Nothing here"
      />,
    );
    expect(screen.getByText("Nothing here")).toBeTruthy();
    expect(screen.getByText("No results found.")).toBeTruthy();
  });

  it("renders icon with aria-hidden", () => {
    render(<EmptyState icon={<span>🔍</span>} />);
    const wrapper = document.querySelector(
      ".gridra-empty-state__icon",
    );
    expect(wrapper).toBeTruthy();
    expect(wrapper!.getAttribute("aria-hidden")).toBe("true");
  });

  it("renders several actions in one actions area", () => {
    render(
      <EmptyState
        actions={
          <>
            <button type="button">Create</button>
            <button type="button">Learn more</button>
          </>
        }
      />,
    );
    expect(
      screen.getByRole("button", { name: "Create" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Learn more" }).parentElement?.className,
    ).toBe("gridra-empty-state__actions");
  });

  it("renders children in the body slot", () => {
    render(
      <EmptyState>
        <span>Extra detail</span>
      </EmptyState>,
    );
    expect(screen.getByText("Extra detail")).toBeTruthy();
  });

  it("applies size class", () => {
    const { container } = render(
      <EmptyState size="sm" />,
    );
    expect(container.firstElementChild!.className).toContain(
      "gridra-empty-state--sm",
    );
  });

  it("passes through className and data attributes", () => {
    const { container } = render(
      <EmptyState
        className="custom-empty"
        data-testid="empty"
      />,
    );
    const el = container.firstElementChild!;
    expect(el.className).toContain("custom-empty");
    expect(el.getAttribute("data-testid")).toBe("empty");
  });

  it("does not render actions container when actions are not provided", () => {
    const { container } = render(<EmptyState />);
    expect(
      container.querySelector(".gridra-empty-state__actions"),
    ).toBeNull();
  });
});

describe("EmptyState heading", () => {
  it("renders the title as a div unless headingLevel is given", () => {
    const { container, rerender } = render(<EmptyState title="Empty" />);
    const title = () => container.querySelector(".gridra-empty-state__heading")!;

    expect(title().tagName).toBe("DIV");

    for (const level of [1, 2, 3, 4, 5, 6] as const) {
      rerender(<EmptyState headingLevel={level} title="Empty" />);
      expect(title().tagName).toBe(`H${level}`);
      expect(screen.getByRole("heading", { level })).toBe(title());
      expect(title().className).toBe("gridra-empty-state__heading");
    }
  });

  it("accepts ReactNode titles", () => {
    render(<EmptyState title={<em>Rich title</em>} />);

    expect(screen.getByText("Rich title").parentElement?.className).toBe("gridra-empty-state__heading");
  });
});

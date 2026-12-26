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
        heading="Nothing here"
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

  it("renders primary and secondary action slots", () => {
    render(
      <EmptyState
        primaryAction={<button key="a">Create</button>}
        secondaryAction={<button key="b">Learn more</button>}
      />,
    );
    expect(
      screen.getByRole("button", { name: "Create" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Learn more" }),
    ).toBeTruthy();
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

  it("does not render actions container when neither action is provided", () => {
    const { container } = render(<EmptyState />);
    expect(
      container.querySelector(".gridra-empty-state__actions"),
    ).toBeNull();
  });
});

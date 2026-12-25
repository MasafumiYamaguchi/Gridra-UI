import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createRef } from "react";
import { GridraInput } from "../GridraInput";
import { GridraLabel } from "./GridraLabel";

afterEach(() => {
  cleanup();
});

describe("GridraLabel", () => {
  it("associates htmlFor with a control", () => {
    render(
      <>
        <GridraLabel htmlFor="name">Name</GridraLabel>
        <GridraInput id="name" />
      </>
    );

    expect(screen.getByLabelText("Name")).toBeTruthy();
  });

  it("supports custom className, data attributes, and ReactNode children", () => {
    render(
      <GridraLabel className="custom-label" data-testid="label">
        <span>Density</span>
      </GridraLabel>
    );
    const label = screen.getByTestId("label");

    expect(label.className).toContain("gridra-label");
    expect(label.className).toContain("custom-label");
    expect(screen.getByText("Density")).toBeTruthy();
  });

  it("does not associate with a control when htmlFor is omitted", () => {
    render(
      <>
        <GridraLabel>Name</GridraLabel>
        <GridraInput id="name" />
      </>
    );

    expect(screen.getByText("Name").getAttribute("for")).toBeNull();
    expect(screen.queryByLabelText("Name")).toBeNull();
  });

  it("forwards ref to the label element", () => {
    const ref = createRef<HTMLLabelElement>();
    render(<GridraLabel ref={ref}>Ref</GridraLabel>);

    expect(ref.current).toBe(screen.getByText("Ref"));
  });
});

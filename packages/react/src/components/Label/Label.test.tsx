import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createRef } from "react";
import { Input } from "../Input";
import { Label } from "./Label";

afterEach(() => {
  cleanup();
});

describe("Label", () => {
  it("associates htmlFor with a control", () => {
    render(
      <>
        <Label htmlFor="name">Name</Label>
        <Input id="name" />
      </>
    );

    expect(screen.getByLabelText("Name")).toBeTruthy();
  });

  it("supports custom className, data attributes, and ReactNode children", () => {
    render(
      <Label className="custom-label" data-testid="label">
        <span>Density</span>
      </Label>
    );
    const label = screen.getByTestId("label");

    expect(label.className).toContain("gridra-label");
    expect(label.className).toContain("custom-label");
    expect(screen.getByText("Density")).toBeTruthy();
  });

  it("does not associate with a control when htmlFor is omitted", () => {
    render(
      <>
        <Label>Name</Label>
        <Input id="name" />
      </>
    );

    expect(screen.getByText("Name").getAttribute("for")).toBeNull();
    expect(screen.queryByLabelText("Name")).toBeNull();
  });

  it("forwards ref to the label element", () => {
    const ref = createRef<HTMLLabelElement>();
    render(<Label ref={ref}>Ref</Label>);

    expect(ref.current).toBe(screen.getByText("Ref"));
  });
});

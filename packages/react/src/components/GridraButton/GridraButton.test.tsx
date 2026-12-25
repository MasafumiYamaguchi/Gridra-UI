import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createRef } from "react";
import { GridraButton } from "./GridraButton";

afterEach(() => {
  cleanup();
});

describe("GridraButton", () => {
  it("reports clicks", () => {
    const onClick = vi.fn();

    render(<GridraButton onClick={onClick}>Run</GridraButton>);
    fireEvent.click(screen.getByRole("button", { name: "Run" }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("supports disabled and pressed states", () => {
    const onClick = vi.fn();

    render(
      <GridraButton disabled onClick={onClick} pressed>
        Select
      </GridraButton>
    );
    const button = screen.getByRole("button", { name: "Select" });

    fireEvent.click(button);

    expect((button as HTMLButtonElement).disabled).toBe(true);
    expect(button.getAttribute("aria-pressed")).toBe("true");
    expect(button.className).toContain("gridra-button--pressed");
    expect(onClick).not.toHaveBeenCalled();
  });

  it("supports size, full width, and loading state", () => {
    const onClick = vi.fn();

    render(
      <GridraButton fullWidth loading onClick={onClick} size="lg">
        Save
      </GridraButton>
    );
    const button = screen.getByRole("button", { name: "Save" });

    fireEvent.click(button);

    expect(button.getAttribute("aria-busy")).toBe("true");
    expect((button as HTMLButtonElement).disabled).toBe(true);
    expect(button.className).toContain("gridra-button--lg");
    expect(button.className).toContain("gridra-button--full-width");
    expect(button.className).toContain("gridra-button--loading");
    expect(onClick).not.toHaveBeenCalled();
  });

  it("defaults to type button and preserves explicit type", () => {
    const { rerender } = render(<GridraButton>Run</GridraButton>);

    expect((screen.getByRole("button", { name: "Run" }) as HTMLButtonElement).type).toBe("button");

    rerender(<GridraButton type="submit">Run</GridraButton>);

    expect((screen.getByRole("button", { name: "Run" }) as HTMLButtonElement).type).toBe("submit");
  });

  it("forwards standard button attributes without adding pressed semantics by default", () => {
    render(
      <>
        <form id="settings" />
        <GridraButton
          aria-label="Save changes"
          className="custom-button"
          data-testid="save"
          form="settings"
          name="intent"
          value="save"
          variant="primary"
        >
          Save
        </GridraButton>
      </>,
    );
    const button = screen.getByTestId("save") as HTMLButtonElement;

    expect(button.getAttribute("aria-label")).toBe("Save changes");
    expect(button.getAttribute("aria-pressed")).toBeNull();
    expect(button.form?.id).toBe("settings");
    expect(button.name).toBe("intent");
    expect(button.value).toBe("save");
    expect(button.className).toContain("gridra-button--primary");
    expect(button.className).toContain("custom-button");
  });

  it("forwards ref to the button element", () => {
    const ref = createRef<HTMLButtonElement>();
    render(<GridraButton ref={ref}>Ref</GridraButton>);

    expect(ref.current).toBe(screen.getByRole("button", { name: "Ref" }));
  });
});

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createRef } from "react";
import { Kbd } from "./Kbd";

afterEach(() => {
  cleanup();
});

describe("Kbd", () => {
  it("renders a kbd element with default classes", () => {
    render(<Kbd>Esc</Kbd>);
    const key = screen.getByText("Esc");

    expect(key.tagName).toBe("KBD");
    expect(key.className).toContain("gridra-kbd");
    expect(key.className).toContain("gridra-kbd--md");
  });

  it("supports size, className, and passthrough attributes", () => {
    render(
      <Kbd
        aria-label="Command key"
        className="custom-kbd"
        data-testid="kbd"
        size="sm"
        style={{ minWidth: 24 }}
      >
        Cmd
      </Kbd>
    );
    const key = screen.getByTestId("kbd");

    expect(key.getAttribute("aria-label")).toBe("Command key");
    expect(key.className).toContain("custom-kbd");
    expect(key.className).toContain("gridra-kbd--sm");
    expect((key as HTMLElement).style.minWidth).toBe("24px");
  });

  it("does not add button or status semantics by default", () => {
    render(<Kbd>Tab</Kbd>);

    expect(screen.getByText("Tab").getAttribute("role")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("forwards ref to the kbd element", () => {
    const ref = createRef<HTMLElement>();
    render(<Kbd ref={ref}>Ref</Kbd>);

    expect(ref.current).toBe(screen.getByText("Ref"));
  });
});

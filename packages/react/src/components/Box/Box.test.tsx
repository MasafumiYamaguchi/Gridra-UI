import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createRef } from "react";
import { Box } from "./Box";

afterEach(() => {
  cleanup();
});

describe("Box", () => {
  it("renders children and defaults to div.gridra-box", () => {
    render(<Box>Content</Box>);
    const box = screen.getByText("Content");

    expect(box.tagName.toLowerCase()).toBe("div");
    expect(box.className).toContain("gridra-box");
  });

  it("changes tag with as prop", () => {
    render(<Box as="section">Section</Box>);
    const box = screen.getByText("Section");

    expect(box.tagName.toLowerCase()).toBe("section");
  });

  it("forwards className, id, aria-label, data-testid, and style", () => {
    render(
      <Box
        aria-label="box"
        className="custom-class"
        data-testid="my-box"
        id="box-id"
        style={{ color: "red" }}
      >
        Styled
      </Box>
    );
    const box = screen.getByTestId("my-box");

    expect(box.className).toContain("gridra-box");
    expect(box.className).toContain("custom-class");
    expect(box.id).toBe("box-id");
    expect(box.getAttribute("aria-label")).toBe("box");
    expect((box as HTMLElement).style.color).toBe("red");
  });

  it("applies padding classes", () => {
    render(<Box padding="md">Padding</Box>);
    const box = screen.getByText("Padding");

    expect(box.className).toContain("gridra-box--padding-md");
  });

  it("applies paddingX and paddingY classes", () => {
    render(
      <Box paddingX="sm" paddingY="lg">
        PaddingXY
      </Box>
    );
    const box = screen.getByText("PaddingXY");

    expect(box.className).toContain("gridra-box--padding-x-sm");
    expect(box.className).toContain("gridra-box--padding-y-lg");
  });

  it("applies surface class", () => {
    render(<Box surface="raised">Surface</Box>);
    const box = screen.getByText("Surface");

    expect(box.className).toContain("gridra-box--surface-raised");
  });

  it("applies border class", () => {
    render(<Box border="strong">Border</Box>);
    const box = screen.getByText("Border");

    expect(box.className).toContain("gridra-box--border-strong");
  });

  it("applies radius class", () => {
    render(<Box radius="md">Radius</Box>);
    const box = screen.getByText("Radius");

    expect(box.className).toContain("gridra-box--radius-md");
  });

  it("applies display class", () => {
    render(<Box display="flex">Display</Box>);
    const box = screen.getByText("Display");

    expect(box.className).toContain("gridra-box--display-flex");
  });

  it("applies gap class", () => {
    render(<Box gap="lg">Gap</Box>);
    const box = screen.getByText("Gap");

    expect(box.className).toContain("gridra-box--gap-lg");
  });

  it("applies scroll class", () => {
    render(<Box scroll="y">Scroll</Box>);
    const box = screen.getByText("Scroll");

    expect(box.className).toContain("gridra-box--scroll-y");
  });

  it("applies boolean modifier classes", () => {
    render(
      <Box
        fullHeight
        fullWidth
        minHeightZero
        minWidthZero
      >
        Modifiers
      </Box>
    );
    const box = screen.getByText("Modifiers");

    expect(box.className).toContain("gridra-box--full-width");
    expect(box.className).toContain("gridra-box--full-height");
    expect(box.className).toContain("gridra-box--min-width-zero");
    expect(box.className).toContain("gridra-box--min-height-zero");
  });

  it("supports width-constrained layout via style props", () => {
    render(
      <Box style={{ marginInline: "auto", maxWidth: 720 }}>
        Constrained
      </Box>
    );
    const box = screen.getByText("Constrained") as HTMLElement;

    expect(box.style.marginInline).toBe("auto");
    expect(box.style.maxWidth).toBe("720px");
  });

  it("forwards ref to the element chosen by as", () => {
    const ref = createRef<HTMLElement>();
    render(<Box as="section" ref={ref}>Ref</Box>);

    expect(ref.current).toBe(screen.getByText("Ref"));
  });
});

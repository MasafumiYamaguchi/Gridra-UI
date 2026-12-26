import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ResizeHandle } from "./ResizeHandle";
import { CanvasNode } from "../CanvasNode";

afterEach(() => {
  cleanup();
});

describe("ResizeHandle", () => {
  it("renders a decorative corner handle at the default position", () => {
    const { container } = render(<ResizeHandle />);
    const handle = container.querySelector(".gridra-resize-handle");

    expect(handle?.classList.contains("gridra-resize-handle--bottom-right")).toBe(true);
    expect(handle?.getAttribute("aria-hidden")).toBe("true");
    expect(handle?.querySelector(".gridra-resize-handle__corner")).not.toBeNull();
  });

  it("supports explicit resize handle positions", () => {
    const positions = ["right", "bottom", "inline"] as const;

    for (const position of positions) {
      const { container, unmount } = render(<ResizeHandle position={position} />);
      const handle = container.querySelector(".gridra-resize-handle");

      expect(handle?.classList.contains(`gridra-resize-handle--${position}`)).toBe(true);

      unmount();
    }
  });

  it("renders custom children as visible handle content", () => {
    render(<ResizeHandle position="inline">Resize</ResizeHandle>);

    const handle = screen.getByText("Resize");

    expect(handle.getAttribute("aria-hidden")).toBeNull();
    expect(handle.className).toContain("gridra-resize-handle--inline");
  });

  it("forwards pointer events to the handle element", () => {
    const onPointerDown = vi.fn();
    const { container } = render(<ResizeHandle onPointerDown={onPointerDown} />);
    const handle = container.querySelector(".gridra-resize-handle") as HTMLElement;

    fireEvent.pointerDown(handle);

    expect(onPointerDown).toHaveBeenCalledTimes(1);
  });

  it("can be inserted into a node handle slot", () => {
    const { container } = render(
      <CanvasNode
        id="demo"
        resizeHandle={<ResizeHandle />}
      >demo</CanvasNode>
    );
    const node = container.querySelector(".gridra-node");

    expect(node?.lastElementChild?.classList.contains("gridra-resize-handle")).toBe(true);
    expect(node?.querySelector(".gridra-node__label")?.textContent).toBe("demo");
  });
});

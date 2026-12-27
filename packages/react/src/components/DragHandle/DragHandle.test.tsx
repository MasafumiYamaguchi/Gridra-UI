import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DragHandle } from "./DragHandle";
import { CanvasNode } from "../CanvasNode";

afterEach(() => {
  cleanup();
});

describe("DragHandle", () => {
  it("renders a decorative grip at the default node corner", () => {
    const { container } = render(<DragHandle />);
    const handle = container.querySelector(".gridra-drag-handle");

    expect(handle?.classList.contains("gridra-drag-handle--top-left")).toBe(true);
    expect(handle?.getAttribute("aria-hidden")).toBe("true");
    expect(handle?.querySelector(".gridra-drag-handle__grip")).not.toBeNull();
  });

  it("supports explicit position and pointer events", () => {
    const onPointerDown = vi.fn();
    const { container } = render(
      <DragHandle onPointerDown={onPointerDown} position="bottom-right" />
    );
    const handle = container.querySelector(".gridra-drag-handle") as HTMLElement;

    fireEvent.pointerDown(handle);

    expect(handle.classList.contains("gridra-drag-handle--bottom-right")).toBe(true);
    expect(onPointerDown).toHaveBeenCalledTimes(1);
  });

  it("renders custom children as visible handle content", () => {
    render(<DragHandle position="inline">Move</DragHandle>);

    const handle = screen.getByText("Move");

    expect(handle.getAttribute("aria-hidden")).toBeNull();
    expect(handle.className).toContain("gridra-drag-handle--inline");
  });

  it("can be inserted into a node handle slot", () => {
    const { container } = render(
      <CanvasNode
        dragHandle={<DragHandle position="top-right" />}
        id="demo"
      >demo</CanvasNode>
    );
    const node = container.querySelector(".gridra-node");

    const slot = node?.querySelector(":scope > .gridra-node__drag");
    expect(slot?.querySelector(".gridra-drag-handle")).toBeTruthy();
    expect(slot?.previousElementSibling?.classList.contains("gridra-node__select")).toBe(true);
    expect(node?.querySelector(".gridra-node__label")?.textContent).toBe("demo");
  });
});

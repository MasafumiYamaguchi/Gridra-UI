import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CanvasNode } from "./CanvasNode";
import { ConnectionHandle } from "../ConnectionHandle";
import { DragHandle } from "../DragHandle";
import { ResizeHandle } from "../ResizeHandle";
afterEach(cleanup);
describe("CanvasNode", () => {
  it("puts className and style on the wrapper and button props and ref on the button", () => {
    const ref = createRef<HTMLButtonElement>();
    const click = vi.fn();
    render(<CanvasNode ref={ref} aria-pressed className="custom" onClick={click}
      style={{ gridColumn: "2 / span 3" }} dragHandle={<span>Drag</span>}
      resizeHandle={<span>Resize</span>} connectionHandles={<span>Connect</span>}>Title</CanvasNode>);
    const button = screen.getByRole("button");
    const wrapper = button.parentElement!;
    expect(ref.current).toBe(button);
    expect(button.getAttribute("aria-pressed")).toBe("true");
    expect(wrapper.className).toBe("gridra-node gridra-node--selected custom");
    expect(wrapper.style.gridColumn).toBe("2 / span 3");
    expect(button.className).toBe("gridra-node__select");
    expect(button.getAttribute("style")).toBeNull();
    expect(button.textContent).toBe("Title");
    // ハンドルは、ボタンの中ではなく後ろに並ぶ。
    expect(wrapper.textContent).toBe("TitleDragConnectResize");
    expect(button.getAttribute("type")).toBe("button");
    fireEvent.click(button);
    expect(click).toHaveBeenCalledOnce();
  });
  it("receives hover and context menu events over the handles too", () => {
    const enter = vi.fn();
    const menu = vi.fn();
    render(<CanvasNode onMouseEnter={enter} onContextMenu={menu}
      dragHandle={<DragHandle data-testid="handle" />}>A</CanvasNode>);
    fireEvent.mouseEnter(screen.getByRole("button").parentElement!);
    fireEvent.contextMenu(screen.getByTestId("handle"));
    expect(enter).toHaveBeenCalledOnce();
    expect(menu).toHaveBeenCalledOnce();
  });
  it("marks selection from aria-pressed", () => {
    const { container, rerender } = render(<CanvasNode aria-pressed="false">A</CanvasNode>);
    const wrapper = () => container.firstElementChild!;
    expect(wrapper().classList.contains("gridra-node--selected")).toBe(false);
    rerender(<CanvasNode aria-pressed="true">A</CanvasNode>);
    expect(wrapper().classList.contains("gridra-node--selected")).toBe(true);
  });
  it.each([{ disabled: true }, { "aria-disabled": true }])("disables operable handles with %o and leaves decorative ones", (props) => {
    render(<CanvasNode {...props}
      dragHandle={<DragHandle data-testid="operable" role="button" tabIndex={0} />}
      resizeHandle={<ResizeHandle data-testid="decorative" />}
      connectionHandles={<ConnectionHandle data-testid="port" role="button" tabIndex={0} />}>A</CanvasNode>);
    for (const id of ["operable", "port"]) {
      const handle = screen.getByTestId(id);
      expect(handle.getAttribute("aria-disabled")).toBe("true");
      expect(handle.getAttribute("tabindex")).toBe("-1");
      expect(handle.getAttribute("aria-hidden")).toBeNull();
    }
    expect(screen.getByTestId("decorative").getAttribute("aria-disabled")).toBeNull();
    expect(screen.getByTestId("decorative").getAttribute("aria-hidden")).toBe("true");
  });
  it("passes through standard id, disabled and type attributes", () => {
    const click = vi.fn();
    render(<CanvasNode id="standalone" disabled type="submit" onClick={click}>Submit</CanvasNode>);
    const button = screen.getByRole("button");
    expect(button.id).toBe("standalone");
    expect(button.getAttribute("type")).toBe("submit");
    fireEvent.click(button);
    expect(click).not.toHaveBeenCalled();
  });
});

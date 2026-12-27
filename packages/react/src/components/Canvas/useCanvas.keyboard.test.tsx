import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { StrictMode, useState, type ReactNode } from "react";
import { afterEach, describe, expect, it } from "vitest";
import type { CanvasData, CanvasLabels, CanvasNodeData } from "@gridra-ui/headless";
import { CanvasNode } from "../CanvasNode";
import { ConnectionHandle } from "../ConnectionHandle";
import { Dialog } from "../Dialog";
import { DragHandle } from "../DragHandle";
import { LabelsProvider } from "../LabelsProvider";
import { ResizeHandle } from "../ResizeHandle";
import { useCanvas } from "./useCanvas";

afterEach(cleanup);

const initial: CanvasData<CanvasNodeData & { label: string }> = {
  nodes: [
    { id: "a", label: "Source", cell: { column: 1, row: 1 } },
    { id: "b", label: "Target", cell: { column: 3, row: 3 } },
  ],
  connections: [], selectedIds: ["a"], selectedConnections: [],
};

function Example({ labels, disabled }: { labels?: Partial<CanvasLabels>; disabled?: string }) {
  const [state, setState] = useState(initial);
  const canvas = useCanvas({
    state, labels, onStateChange: setState, grid: { columns: 4, rows: 4 },
    interactions: { dragging: true, resizing: true, connecting: true },
  });
  return (
    <section {...canvas.getContainerProps({ "aria-label": "canvas" })}>
      {canvas.nodes.map((node) => (
        <CanvasNode
          key={node.id}
          {...canvas.getNodeProps(node.id)}
          connectionHandles={<>
            <ConnectionHandle kind="input" position="left" {...canvas.getConnectionHandleProps(node.id, "input")} />
            <ConnectionHandle {...canvas.getConnectionHandleProps(node.id, "output")} kind="output" />
          </>}
          disabled={node.id === disabled}
          dragHandle={<DragHandle {...canvas.getDragHandleProps(node.id)} />}
          resizeHandle={<ResizeHandle {...canvas.getResizeHandleProps(node.id)} />}
        >
          {node.label}
        </CanvasNode>
      ))}
    </section>
  );
}

const button = (name: string) => screen.getByRole("button", { name });
const column = (name: string) => button(name).parentElement!.style.gridColumn;
const key = (element: Element, value: string) => fireEvent.keyDown(element, { key: value });
const status = () => screen.getByRole("status").textContent;
function pick(name: string) {
  const handle = button(name);
  act(() => handle.focus());
  key(handle, "Enter");
  return handle;
}

describe("useCanvas with CanvasNode and handles", () => {
  it("names the handles, keeps one tab stop per unselected node and works in StrictMode", () => {
    render(<StrictMode><Example /></StrictMode>);
    for (const name of ["Move Source", "Resize Source", "Input Source", "Output Source"]) {
      expect(button(name).getAttribute("tabindex")).toBe("0");
      expect(button(name).getAttribute("aria-hidden")).toBeNull();
    }
    expect(button("Move Target").getAttribute("tabindex")).toBe("-1");
    expect(screen.getAllByRole("status")).toHaveLength(1);
    const handle = pick("Move Source");
    key(handle, "ArrowRight");
    key(handle, "Enter");
    expect(column("Source")).toBe("2 / span 1");
    expect(status()).toBe("Moved to column 2, row 1");
  });

  it("disables the handles of a disabled node", () => {
    render(<Example disabled="a" />);
    const handle = button("Move Source");
    expect(handle.getAttribute("aria-disabled")).toBe("true");
    expect(handle.getAttribute("tabindex")).toBe("-1");
    key(handle, "Enter");
    expect(handle.hasAttribute("data-gridra-canvas-picked")).toBe(false);
  });

  it("takes labels from LabelsProvider and lets the option win unless undefined", () => {
    render(
      <LabelsProvider labels={{ canvas: { move: "移動", resize: "大きさ", canceled: "取り消し" } }}>
        <Example labels={{ resize: "サイズ", move: undefined }} />
      </LabelsProvider>,
    );
    expect(button("サイズ Source")).toBeDefined();
    const handle = pick("移動 Source");
    key(handle, "Escape");
    expect(status()).toBe("取り消し");
  });

  it("cancels with Escape without closing a surrounding Dialog", () => {
    const wrap = (children: ReactNode) => (
      <Dialog defaultOpen title="Editor">{children}</Dialog>
    );
    render(wrap(<Example />));
    const handle = pick("Move Source");
    key(handle, "ArrowRight");
    key(handle, "Escape");
    expect(screen.queryByRole("dialog")).not.toBeNull();
    expect(column("Source")).toBe("1 / span 1");
    key(handle, "Escape");
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

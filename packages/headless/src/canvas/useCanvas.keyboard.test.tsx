import { act, cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { StrictMode, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useCanvas, type CanvasData, type UseCanvasOptions } from "../index";

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const initial: CanvasData = {
  nodes: [
    { id: "a", cell: { column: 1, row: 1 } },
    { id: "b", cell: { column: 3, row: 3 } },
    { id: "c", cell: { column: 4, row: 1 } },
  ],
  connections: [], selectedIds: [], selectedConnections: [],
};

interface FixtureProps {
  initialState?: CanvasData;
  /** trueなら、利用側が変更を受け入れない。 */
  reject?: boolean;
  onChange?: (next: CanvasData) => void;
  interactions?: UseCanvasOptions["interactions"];
  labels?: UseCanvasOptions["labels"];
  name?: string;
  /** ハンドルを描かないノード。 */
  hideHandles?: string;
  disabledNode?: string;
  disabled?: string;
}

function Fixture({ initialState = initial, reject = false, onChange, interactions,
  labels, name = "canvas", hideHandles, disabledNode, disabled }: FixtureProps) {
  const [state, setState] = useState(initialState);
  const canvas = useCanvas({
    state, labels, grid: { columns: 4, rows: 4 },
    interactions: { dragging: true, resizing: true, connecting: true, ...interactions },
    onStateChange: (next) => { onChange?.(next); if (!reject) setState(next); },
  });
  return (
    <section {...canvas.getContainerProps({ "aria-label": name })}>
      {canvas.nodes.map((node) => {
        const { style, ...buttonProps } = canvas.getNodeProps(node.id, { disabled: node.id === disabledNode });
        return (
          <div key={node.id} style={style}>
            <button {...buttonProps}>Node {node.id}</button>
            {hideHandles === node.id ? null : (
              <span aria-disabled={disabled === node.id || undefined}>
                <span data-testid={`${name}-move-${node.id}`} {...canvas.getDragHandleProps(node.id)} />
                <span data-testid={`${name}-resize-${node.id}`} {...canvas.getResizeHandleProps(node.id)} />
                <span data-testid={`${name}-input-${node.id}`} {...canvas.getConnectionHandleProps(node.id, "input")} />
                <span data-testid={`${name}-output-${node.id}`} {...canvas.getConnectionHandleProps(node.id, "output")} />
              </span>
            )}
          </div>
        );
      })}
    </section>
  );
}

const root = (name = "canvas") => screen.getByLabelText(name, { selector: "section" });
const part = (id: string, name = "canvas") => screen.getByTestId(`${name}-${id}`);
const node = (id: string, name = "canvas") =>
  root(name).querySelector(`[data-gridra-node-id="${id}"]`) as HTMLButtonElement;
const area = (id: string, name = "canvas") => {
  const { style } = node(id, name).parentElement!;
  return `${style.gridColumn}, ${style.gridRow}`;
};
const status = (name = "canvas") => root(name).querySelector('[role="status"]')?.textContent;
const focus = (element: HTMLElement) => act(() => element.focus());
const key = (element: Element, value: string, init: KeyboardEventInit = {}) =>
  fireEvent.keyDown(element, { key: value, ...init });
/** 400×400の4×4グリッドとして測らせる。 */
function size(element = root()) {
  Object.defineProperties(element, {
    clientWidth: { configurable: true, value: 400 }, clientHeight: { configurable: true, value: 400 },
    getBoundingClientRect: { configurable: true, value: () => ({ left: 0, top: 0, width: 400, height: 400 }) },
  });
  act(() => { window.dispatchEvent(new Event("resize")); });
}
function pointer(element: Element, type: string, x = 0, y = 0, values: Record<string, unknown> = {}) {
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.entries({ button: 0, pointerId: 1, clientX: x, clientY: y, ...values })
    .forEach(([name, value]) => Object.defineProperty(event, name, { value }));
  fireEvent(element, event);
  return event;
}
/** マウスで押した時のclick。detailがあるので、場所を持つ。 */
const press = (element: Element, x = 0, y = 0) => fireEvent.click(element, { detail: 1, clientX: x, clientY: y });
/** キーボードでつかむ。spanはEnterをhookが処理する。 */
const pick = (id: string, name = "canvas") => {
  const handle = part(id, name);
  focus(handle);
  key(handle, "Enter");
  return handle;
};
const setup = (props: FixtureProps = {}) => {
  const view = render(<Fixture {...props} />);
  size(root(props.name));
  return view;
};

describe("Canvas handles", () => {
  it("are named buttons that are tabbable only for selected nodes", () => {
    setup({ initialState: { ...initial, selectedIds: ["a"] } });
    const move = screen.getByRole("button", { name: "Move Node a" });
    expect(move).toBe(part("move-a"));
    expect(screen.getByRole("button", { name: "Resize Node a" })).toBe(part("resize-a"));
    expect(screen.getByRole("button", { name: "Input Node a" })).toBe(part("input-a"));
    expect(screen.getByRole("button", { name: "Output Node a" })).toBe(part("output-a"));
    expect(move.getAttribute("tabindex")).toBe("0");
    expect(part("move-b").getAttribute("tabindex")).toBe("-1");
  });

  it("stay undecorated when the interaction is not enabled", () => {
    setup({ interactions: { dragging: false } });
    expect(part("move-a").getAttribute("role")).toBeNull();
    expect(part("move-a").getAttribute("tabindex")).toBeNull();
    expect(part("resize-a").getAttribute("role")).toBe("button");
  });

  it("adds no status element when no interaction is enabled", () => {
    setup({ interactions: { dragging: false, resizing: false, connecting: false } });
    expect(root().querySelector('[role="status"]')).toBeNull();
  });
});

describe("Canvas move and resize without dragging", () => {
  it.each(["Enter", " "])("picks up with %j, moves by one Cell and confirms", (value) => {
    const onChange = vi.fn();
    setup({ onChange });
    const handle = part("move-a");
    focus(handle);
    expect(key(handle, value)).toBe(false);
    expect(handle.hasAttribute("data-gridra-canvas-picked")).toBe(true);
    expect(node("a").getAttribute("aria-pressed")).toBe("true");
    expect(status()).toContain("Moving from column 1, row 1");
    key(handle, "ArrowRight");
    key(handle, "ArrowDown");
    expect(area("a")).toBe("2 / span 1, 2 / span 1");
    expect(onChange.mock.calls.at(-1)![0].nodes[0].cell).toMatchObject({ column: 2, row: 2 });
    expect(status()).toBe("Column 2, row 2");
    key(handle, "Enter");
    expect(handle.hasAttribute("data-gridra-canvas-picked")).toBe(false);
    expect(status()).toBe("Moved to column 2, row 2");
    expect(area("a")).toBe("2 / span 1, 2 / span 1");
  });

  it("resizes by one Cell and restores the original on Escape", () => {
    setup();
    const handle = pick("resize-a");
    expect(status()).toContain("Resizing from 1 column by 1 row");
    key(handle, "ArrowRight");
    key(handle, "ArrowDown");
    key(handle, "ArrowDown");
    expect(area("a")).toBe("1 / span 2, 1 / span 3");
    expect(status()).toBe("2 columns by 3 rows");
    key(handle, "Escape");
    expect(area("a")).toBe("1 / span 1, 1 / span 1");
    expect(status()).toBe("Canceled");
    expect(document.activeElement).toBe(handle);
  });

  it("repeats the current place at an edge", () => {
    setup();
    const handle = pick("move-a");
    expect(key(handle, "ArrowLeft")).toBe(false);
    expect(status()).toBe("Column 1, row 1");
  });

  it("ignores arrows with modifiers and arrows before picking up", () => {
    setup();
    expect(key(part("move-a"), "ArrowRight")).toBe(true);
    const handle = pick("move-a");
    expect(key(handle, "ArrowRight", { altKey: true })).toBe(true);
    expect(area("a")).toBe("1 / span 1, 1 / span 1");
  });

  it("ignores repeated Enter and Space", () => {
    setup();
    const handle = part("move-a");
    focus(handle);
    expect(key(handle, "Enter", { repeat: true })).toBe(false);
    expect(handle.hasAttribute("data-gridra-canvas-picked")).toBe(false);
    key(handle, "Enter");
    key(handle, "Enter", { repeat: true });
    key(handle, " ", { repeat: true });
    expect(handle.hasAttribute("data-gridra-canvas-picked")).toBe(true);
  });

  it("confirms on Tab without preventing it", () => {
    setup();
    const handle = pick("move-a");
    key(handle, "ArrowRight");
    expect(key(handle, "Tab")).toBe(true);
    expect(status()).toBe("Moved to column 2, row 1");
    expect(handle.hasAttribute("data-gridra-canvas-picked")).toBe(false);
  });

  it("confirms when focus leaves the canvas", () => {
    render(<><Fixture /><button>outside</button></>);
    size();
    const handle = pick("move-a");
    act(() => screen.getByRole("button", { name: "outside" }).focus());
    expect(handle.hasAttribute("data-gridra-canvas-picked")).toBe(false);
    expect(status()).toBe("Moved to column 1, row 1");
  });

  it("keeps the handle when only the window loses focus", () => {
    setup();
    const handle = pick("move-a");
    fireEvent.blur(handle);
    expect(handle.hasAttribute("data-gridra-canvas-picked")).toBe(true);
  });

  it("puts the top-left corner in the pressed Cell without selecting what is under it", () => {
    const onChange = vi.fn();
    setup({ onChange });
    const handle = pick("move-a");
    press(node("b"), 250, 150);
    expect(area("a")).toBe("3 / span 1, 2 / span 1");
    expect(node("b").getAttribute("aria-pressed")).toBe("false");
    expect(status()).toBe("Moved to column 3, row 2");
    expect(document.activeElement).toBe(handle);
  });

  it("puts the bottom-right corner in the pressed Cell when resizing", () => {
    setup();
    pick("resize-a");
    press(root(), 250, 350);
    expect(area("a")).toBe("1 / span 3, 1 / span 4");
    expect(status()).toBe("Resized to 3 columns by 4 rows");
  });

  it("keeps focus on the picked handle when the canvas is pressed", () => {
    setup();
    pick("move-a");
    expect(pointer(root(), "pointerdown", 250, 150).defaultPrevented).toBe(true);
  });

  it("ends the operation and lets a click without a place through", () => {
    setup();
    const handle = pick("move-a");
    fireEvent.click(node("b"));
    expect(handle.hasAttribute("data-gridra-canvas-picked")).toBe(false);
    expect(node("b").getAttribute("aria-pressed")).toBe("true");
  });

  it("picks up on a tap, ignores its click and confirms on the second tap", () => {
    setup();
    const handle = part("move-a");
    pointer(handle, "pointerdown", 20, 20);
    pointer(root(), "pointerup", 22, 20);
    press(handle, 22, 20);
    expect(handle.hasAttribute("data-gridra-canvas-picked")).toBe(true);
    expect(status()).toContain("Moving from");
    pointer(handle, "pointerdown", 20, 20);
    pointer(root(), "pointerup", 20, 20);
    press(handle, 20, 20);
    expect(handle.hasAttribute("data-gridra-canvas-picked")).toBe(false);
    expect(status()).toBe("Moved to column 1, row 1");
  });

  it("drags a picked handle and restores the Cell from before picking up on Escape", () => {
    setup();
    const handle = pick("move-a");
    key(handle, "ArrowRight");
    pointer(handle, "pointerdown", 100, 0);
    pointer(root(), "pointermove", 200, 100);
    expect(area("a")).toBe("3 / span 1, 2 / span 1");
    key(handle, "Escape");
    expect(area("a")).toBe("1 / span 1, 1 / span 1");
  });

  it("does not treat the click after a drag as a new operation", () => {
    setup();
    const handle = part("move-a");
    pointer(handle, "pointerdown", 0, 0);
    pointer(root(), "pointermove", 100, 0);
    pointer(root(), "pointerup", 100, 0);
    press(handle, 100, 0);
    expect(handle.hasAttribute("data-gridra-canvas-picked")).toBe(false);
    expect(status()).toBe("Moved to column 2, row 1");
    // 次のclickは新しい操作になる。
    press(handle, 100, 0);
    expect(handle.hasAttribute("data-gridra-canvas-picked")).toBe(true);
  });

  it("cancels a pointer drag with Escape", () => {
    setup();
    pointer(part("move-a"), "pointerdown");
    pointer(root(), "pointermove", 100, 100);
    expect(area("a")).toBe("2 / span 1, 2 / span 1");
    expect(key(document.body, "Escape")).toBe(false);
    expect(area("a")).toBe("1 / span 1, 1 / span 1");
    pointer(root(), "pointermove", 200, 200);
    expect(area("a")).toBe("1 / span 1, 1 / span 1");
  });

  it("leaves Escape alone while idle", () => {
    setup();
    expect(key(document.body, "Escape")).toBe(true);
  });

  it("announces the real place when the caller rejects a change", () => {
    const onChange = vi.fn();
    setup({ reject: true, onChange });
    const handle = pick("move-a");
    key(handle, "ArrowRight");
    expect(onChange.mock.calls.at(-1)![0].nodes[0].cell.column).toBe(2);
    expect(area("a")).toBe("1 / span 1, 1 / span 1");
    expect(status()).toBe("Column 1, row 1");
    key(handle, "Enter");
    expect(status()).toBe("Column 1, row 1");
    pick("move-a");
    press(root(), 250, 150);
    expect(status()).toBe("Column 1, row 1");
    pick("output-a");
    press(part("input-b"));
    expect(status()).toBe("Cannot connect here");
  });

  it("asks for the original Cell on Escape even before a change is applied", () => {
    const onChange = vi.fn();
    setup({ reject: true, onChange });
    const handle = pick("move-a");
    key(handle, "ArrowRight");
    key(handle, "Escape");
    expect(onChange.mock.calls.at(-1)![0].nodes[0].cell).toEqual({ column: 1, row: 1 });
    expect(status()).toBe("Canceled");
  });

  it("starts with another handle instead of moving the picked node there", () => {
    setup();
    const first = pick("move-a");
    pointer(part("move-b"), "pointerdown", 250, 250);
    pointer(root(), "pointermove", 350, 250);
    pointer(root(), "pointerup", 350, 250);
    press(root(), 350, 250);
    expect(first.hasAttribute("data-gridra-canvas-picked")).toBe(false);
    expect(area("a")).toBe("1 / span 1, 1 / span 1");
    expect(area("b")).toBe("4 / span 1, 3 / span 1");
  });

  it("does not take a press dragged across Cells as a destination", () => {
    setup();
    const handle = pick("move-a");
    pointer(root(), "pointerdown", 50, 150);
    pointer(root(), "pointerup", 350, 350);
    press(root(), 350, 350);
    expect(area("a")).toBe("1 / span 1, 1 / span 1");
    expect(handle.hasAttribute("data-gridra-canvas-picked")).toBe(true);
  });

  it("takes the first press after a drag whose click never arrived", () => {
    setup();
    pointer(part("move-a"), "pointerdown");
    pointer(root(), "pointermove", 100, 0);
    key(document.body, "Escape");
    pick("move-a");
    pointer(root(), "pointerdown", 250, 150);
    press(root(), 250, 150);
    expect(area("a")).toBe("3 / span 1, 2 / span 1");
  });

  it("scrolls the handle into view after a key moves it", () => {
    setup();
    const handle = pick("move-a");
    const scrollIntoView = vi.fn();
    handle.scrollIntoView = scrollIntoView;
    key(handle, "ArrowLeft");
    expect(scrollIntoView).not.toHaveBeenCalled();
    key(handle, "ArrowRight");
    expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({ block: "nearest", inline: "nearest" });
  });

  it("does not operate handles next to a disabled node button and ends when it becomes disabled", () => {
    const view = setup({ disabledNode: "a" });
    const handle = part("move-a");
    expect(handle.getAttribute("aria-disabled")).toBe("true");
    expect(handle.tabIndex).toBe(-1);
    pick("move-a");
    expect(handle.hasAttribute("data-gridra-canvas-picked")).toBe(false);
    pick("move-b");
    view.rerender(<Fixture disabledNode="b" />);
    expect(part("move-b").hasAttribute("data-gridra-canvas-picked")).toBe(false);
  });

  it("ends without keeping the key handling when the handle is removed", () => {
    const view = setup();
    pick("move-a");
    view.rerender(<Fixture hideHandles="a" />);
    expect(key(document.body, "Escape")).toBe(true);
  });

  it("passes the arrow keys through screen readers only when the canvas can be edited", () => {
    const role = (interactions: UseCanvasOptions["interactions"], props = {}) =>
      renderHook(() => useCanvas({ state: initial, onStateChange: () => {}, interactions }))
        .result.current.getContainerProps(props).role;
    expect(role({ dragging: true })).toBe("application");
    expect(role({ resizing: true })).toBe("application");
    expect(role({ connecting: true })).toBe("application");
    expect(role({ dragging: true }, { role: "group" })).toBe("group");
    expect(role(undefined)).toBeUndefined();
  });

  it("ends when the node is removed by its owner", () => {
    function Removable() {
      const [state, setState] = useState(initial);
      const canvas = useCanvas({ state, onStateChange: setState, interactions: { dragging: true } });
      return (
        <section {...canvas.getContainerProps()}>
          <button onClick={() => setState({ ...state, nodes: [] })}>remove</button>
          {canvas.nodes.map((item) => (
            <span data-testid={`move-${item.id}`} key={item.id} {...canvas.getDragHandleProps(item.id)} />
          ))}
        </section>
      );
    }
    render(<Removable />);
    const handle = screen.getByTestId("move-a");
    focus(handle);
    key(handle, "Enter");
    fireEvent.click(screen.getByRole("button", { name: "remove" }));
    expect(key(document.body, "Escape")).toBe(true);
  });

  it("does not pick up inside a disabled area", () => {
    setup({ disabled: "a" });
    const handle = pick("move-a");
    expect(handle.hasAttribute("data-gridra-canvas-picked")).toBe(false);
  });

  it("uses the click of a native button and leaves its Enter to the browser", () => {
    function Native() {
      const [state, setState] = useState(initial);
      const canvas = useCanvas({ state, onStateChange: setState, interactions: { dragging: true } });
      return (
        <section {...canvas.getContainerProps()}>
          <button {...canvas.getDragHandleProps("a")}>handle</button>
        </section>
      );
    }
    render(<Native />);
    const handle = screen.getByRole("button");
    expect(key(handle, "Enter")).toBe(true);
    expect(key(handle, "Enter", { repeat: true })).toBe(false);
    expect(handle.hasAttribute("data-gridra-canvas-picked")).toBe(false);
    fireEvent.click(handle);
    expect(handle.hasAttribute("data-gridra-canvas-picked")).toBe(true);
  });

  it("works in StrictMode with a single status element", () => {
    render(<StrictMode><Fixture /></StrictMode>);
    size();
    expect(root().querySelectorAll('[role="status"]')).toHaveLength(1);
    const handle = pick("move-a");
    key(handle, "ArrowRight");
    key(handle, "Enter");
    expect(area("a")).toBe("2 / span 1, 1 / span 1");
    expect(status()).toBe("Moved to column 2, row 1");
  });

  it("ends the operation when another canvas is pressed", () => {
    render(<><Fixture name="one" /><Fixture name="two" /></>);
    size(root("one")); size(root("two"));
    const handle = pick("move-a", "one");
    pointer(part("move-a", "two"), "pointerdown");
    expect(handle.hasAttribute("data-gridra-canvas-picked")).toBe(false);
  });

  it("keeps two canvases apart", () => {
    render(<><Fixture name="one" /><Fixture name="two" /></>);
    size(root("one"));
    size(root("two"));
    expect(part("move-a", "one").id).not.toBe(part("move-a", "two").id);
    const first = pick("move-a", "one");
    key(first, "ArrowRight");
    expect(area("a", "two")).toBe("1 / span 1, 1 / span 1");
    const second = pick("move-a", "two");
    expect(first.hasAttribute("data-gridra-canvas-picked")).toBe(false);
    expect(second.hasAttribute("data-gridra-canvas-picked")).toBe(true);
    expect(status("one")).toBe("Moved to column 2, row 1");
  });

  it("merges labels and keeps the default for undefined", () => {
    setup({ labels: { move: "移動", resize: undefined, moved: (cell) => `${cell.column}列へ移動` } });
    expect(screen.getByRole("button", { name: "移動 Node a" })).toBe(part("move-a"));
    expect(screen.getByRole("button", { name: "Resize Node a" })).toBe(part("resize-a"));
    const handle = pick("move-a");
    key(handle, "Enter");
    expect(status()).toBe("1列へ移動");
  });
});

describe("Canvas connections without dragging", () => {
  const connected: CanvasData = { ...initial, connections: [{ sourceId: "a", targetId: "b" }] };

  it("cycles through the possible end points and connects with Enter", () => {
    const onChange = vi.fn();
    setup({ onChange, disabled: "c" });
    const source = pick("output-a");
    expect(status()).toContain("Connecting");
    expect(part("input-b").getAttribute("tabindex")).toBe("0");
    expect(part("output-b").getAttribute("tabindex")).toBe("-1");
    key(source, "ArrowRight");
    expect(document.activeElement).toBe(part("input-b"));
    key(part("input-b"), "ArrowDown");
    // 無効なノードと自分のノードは候補にしないので、同じ場所に戻る。
    expect(document.activeElement).toBe(part("input-b"));
    key(part("input-b"), "Enter");
    expect(onChange.mock.calls.at(-1)![0].connections).toEqual([{ sourceId: "a", targetId: "b" }]);
    expect(status()).toBe("Connected");
    expect(part("output-a").hasAttribute("data-gridra-canvas-picked")).toBe(false);
  });

  it("goes backwards through the end points", () => {
    setup();
    const source = pick("output-a");
    key(source, "ArrowLeft");
    expect(document.activeElement).toBe(part("input-c"));
    key(part("input-c"), "ArrowLeft");
    expect(document.activeElement).toBe(part("input-b"));
  });

  it("connects by pressing a node body", () => {
    const onChange = vi.fn();
    setup({ onChange });
    pick("input-b");
    press(node("a"));
    expect(onChange.mock.calls.at(-1)![0].connections).toEqual([{ sourceId: "a", targetId: "b" }]);
    expect(node("a").getAttribute("aria-pressed")).toBe("false");
  });

  it("does not connect to a node body without a usable end point", () => {
    const view = setup({ hideHandles: "b" });
    const source = pick("output-a");
    press(node("b"));
    expect(status()).toBe("Cannot connect here");
    view.rerender(<Fixture disabled="b" />);
    press(node("b"));
    expect(source.hasAttribute("data-gridra-canvas-picked")).toBe(true);
  });

  it("keeps choosing after a body that cannot be connected", () => {
    setup();
    const source = pick("output-a");
    press(node("a"));
    expect(status()).toBe("Cannot connect here");
    expect(source.hasAttribute("data-gridra-canvas-picked")).toBe(true);
  });

  it("says when already connected and removes it with Delete", () => {
    setup({ initialState: connected });
    const source = pick("output-a");
    key(source, "ArrowRight");
    expect(status()).toBe("Already connected. Press Delete to disconnect.");
    key(part("input-b"), "Enter");
    expect(source.hasAttribute("data-gridra-canvas-picked")).toBe(true);
    expect(key(part("input-b"), "Delete")).toBe(false);
    expect(status()).toBe("Disconnected");
    key(part("input-b"), "Enter");
    expect(status()).toBe("Connected");
  });

  it.each([
    ["Escape", () => key(document.activeElement!, "Escape")],
    ["empty space", () => press(root(), 150, 150)],
    ["the same handle", () => press(part("output-a"))],
  ])("cancels with %s", (_, cancel) => {
    const onChange = vi.fn();
    setup({ onChange });
    const source = pick("output-a");
    cancel();
    expect(source.hasAttribute("data-gridra-canvas-picked")).toBe(false);
    expect(status()).toBe("Canceled");
    expect(onChange.mock.calls.every(([next]) => next.connections.length === 0)).toBe(true);
  });

  it("cancels when focus leaves the canvas", () => {
    render(<><Fixture /><button>outside</button></>);
    size();
    pick("output-a");
    act(() => screen.getByRole("button", { name: "outside" }).focus());
    expect(status()).toBe("Canceled");
  });

  it("picks up on a tap and draws the preview to the mouse", () => {
    const onChange = vi.fn();
    setup({ onChange });
    const source = part("output-a");
    pointer(source, "pointerdown", 100, 50);
    pointer(source, "pointerup", 100, 50);
    press(source, 100, 50);
    expect(source.hasAttribute("data-gridra-canvas-picked")).toBe(true);
    pointer(root(), "pointermove", 200, 200, { pointerType: "mouse" });
    pointer(part("input-b"), "pointerdown", 200, 250);
    press(part("input-b"), 200, 250);
    expect(onChange.mock.calls.at(-1)![0].connections).toEqual([{ sourceId: "a", targetId: "b" }]);
  });
});

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { StrictMode, useState, type ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CommandPalette } from "../components/CommandPalette";
import { ContextMenu } from "../components/ContextMenu";
import { Dialog } from "../components/Dialog";
import { DropdownMenu } from "../components/DropdownMenu";
import { Popover } from "../components/Popover";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const items = [
  { id: "a", label: "Item A" },
  { id: "b", label: "Item B" },
  { id: "c", label: "Item C" },
];

const pressEscape = () =>
  fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });

describe("focus when an overlay is open from the first render", () => {
  const cases: { name: string; element: ReactNode; expected: () => Element }[] = [
    {
      name: "CommandPalette",
      element: <CommandPalette defaultOpen items={items} />,
      expected: () => screen.getByRole("textbox"),
    },
    {
      name: "controlled CommandPalette",
      element: <CommandPalette open items={items} />,
      expected: () => screen.getByRole("textbox"),
    },
    {
      name: "DropdownMenu",
      element: (
        <DropdownMenu defaultOpen items={items}>
          <button>Trigger</button>
        </DropdownMenu>
      ),
      expected: () => screen.getByRole("menuitem", { name: "Item A" }),
    },
    {
      name: "ContextMenu",
      element: (
        <ContextMenu defaultOpen items={items}>
          <button>Target</button>
        </ContextMenu>
      ),
      expected: () => screen.getByRole("menuitem", { name: "Item A" }),
    },
  ];

  it.each(cases)("moves into $name", ({ element, expected }) => {
    render(element);
    expect(document.activeElement).toBe(expected());
  });

  it.each(cases)("moves into $name in StrictMode", ({ element, expected }) => {
    render(<StrictMode>{element}</StrictMode>);
    expect(document.activeElement).toBe(expected());
  });

  it.each(cases)("moves into $name after hydration", ({ element, expected }) => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const container = document.createElement("div");
    container.innerHTML = renderToString(element);
    document.body.append(container);
    render(element, { container, hydrate: true });

    expect(document.activeElement).toBe(expected());
    expect(errors).not.toHaveBeenCalled();
  });

  it("places a ContextMenu inside the viewport", () => {
    render(
      <ContextMenu defaultOpen items={items}>
        <button>Target</button>
      </ContextMenu>,
    );
    const menu = screen.getByRole("menu");
    expect([menu.style.top, menu.style.left]).toEqual(["0px", "0px"]);
  });

  it("draws a nested dialog in front when both are open from the start", () => {
    render(
      <Dialog
        defaultOpen
        title="Outer"
        content={<Dialog defaultOpen title="Inner" content="Body" />}
      />,
    );
    const outer = screen.getByRole("dialog", { name: "Outer" });
    const inner = screen.getByRole("dialog", { name: "Inner" });
    expect(
      outer.compareDocumentPosition(inner) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    // 内側を閉じると、背後のページではなく外側のdialogへ戻る。
    pressEscape();
    expect(screen.queryByRole("dialog", { name: "Inner" })).toBeNull();
    expect(outer.contains(document.activeElement)).toBe(true);
  });
});

describe("focus after a modal closes", () => {
  it.each([
    { name: "normal", wrap: (node: ReactNode) => node },
    { name: "strict", wrap: (node: ReactNode) => <StrictMode>{node}</StrictMode> },
  ])("returns to the trigger when the content uses autoFocus ($name)", ({ wrap }) => {
    render(
      wrap(
        <Dialog title="Title" content={<input autoFocus />}>
          <button>Open</button>
        </Dialog>,
      ),
    );
    const trigger = screen.getByText("Open");
    trigger.focus();
    fireEvent.click(trigger);
    expect(screen.getByRole("dialog").contains(document.activeElement)).toBe(true);

    pressEscape();
    expect(document.activeElement).toBe(trigger);
  });

  it("returns to the trigger when nothing was focused before opening", () => {
    render(
      <Dialog title="Title" content="Body">
        <button>Open</button>
      </Dialog>,
    );
    // Safariはボタンを押してもfocusを移さないため、開く前のfocusがbodyになる。
    fireEvent.click(screen.getByText("Open"));
    pressEscape();
    expect(document.activeElement).toBe(screen.getByText("Open"));
  });
});

describe("active menu item", () => {
  it("starts from the last item when opened with ArrowUp", () => {
    render(
      <DropdownMenu items={items}>
        <button>Trigger</button>
      </DropdownMenu>,
    );
    fireEvent.keyDown(screen.getByText("Trigger"), { key: "ArrowUp" });
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Item C" }));
  });

  it("starts from the first item each time a controlled menu opens", () => {
    const view = (open: boolean) => (
      <DropdownMenu items={items} open={open}>
        <button>Trigger</button>
      </DropdownMenu>
    );
    const { rerender } = render(view(true));
    fireEvent.keyDown(document.activeElement!, { key: "End" });
    rerender(view(false));
    rerender(view(true));

    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Item A" }));
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Item B" }));
  });

  it("focuses the first item when a disabled open menu is enabled", () => {
    const view = (disabled: boolean) => (
      <DropdownMenu disabled={disabled} items={items} open>
        <button>Trigger</button>
      </DropdownMenu>
    );
    const { rerender } = render(view(true));
    rerender(view(false));
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Item A" }));
  });
});

describe("CommandPalette active item", () => {
  it("returns to the first result when the query changes or the palette reopens", () => {
    function Example() {
      const [open, setOpen] = useState(true);
      return (
        <>
          <button onClick={() => setOpen(true)}>Reopen</button>
          <CommandPalette items={items} onOpenChange={setOpen} open={open} />
        </>
      );
    }
    render(<Example />);
    const activeItem = () =>
      document.querySelector(".gridra-command-palette__item--active")?.textContent;

    fireEvent.keyDown(screen.getByRole("textbox"), { key: "End" });
    expect(activeItem()).toBe("Item C");
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "item" } });
    expect(activeItem()).toBe("Item A");

    fireEvent.keyDown(screen.getByRole("textbox"), { key: "End" });
    pressEscape();
    fireEvent.click(screen.getByText("Reopen"));
    expect(activeItem()).toBe("Item A");
  });
});

it("moves an open ContextMenu to the next right-clicked point", () => {
  render(
    <ContextMenu items={items}>
      <button>Target</button>
    </ContextMenu>,
  );
  const target = screen.getByText("Target");
  fireEvent.contextMenu(target, { clientX: 10, clientY: 20 });
  fireEvent.contextMenu(target, { clientX: 30, clientY: 40 });
  const { top, left } = screen.getByRole("menu").style;
  expect([top, left]).toEqual(["40px", "30px"]);
});

describe("placement on a narrow screen", () => {
  const rect = (left: number, top: number, width: number, height: number) =>
    ({ left, top, width, height, right: left + width, bottom: top + height }) as DOMRect;

  function openPopover(placement: "bottom" | "right", anchor: DOMRect, size: [number, number]) {
    vi.spyOn(window, "innerWidth", "get").mockReturnValue(375);
    vi.spyOn(window, "innerHeight", "get").mockReturnValue(640);
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.tagName === "BUTTON" ? anchor : rect(0, 0, ...size);
    });
    render(
      <Popover content="Content" defaultOpen placement={placement}>
        <button>Trigger</button>
      </Popover>,
    );
    const popover = screen.getByText("Content");
    return {
      className: popover.className,
      left: parseFloat(popover.style.left),
      top: parseFloat(popover.style.top),
    };
  }

  it("shifts away from the left and right edges without flipping", () => {
    expect(openPopover("bottom", rect(8, 100, 40, 30), [300, 80])).toMatchObject({
      className: expect.stringContaining("gridra-popover--bottom"),
      left: 0,
      top: 136,
    });
    cleanup();
    expect(openPopover("bottom", rect(330, 20, 40, 30), [300, 80])).toMatchObject({
      className: expect.stringContaining("gridra-popover--bottom"),
      left: 75,
      top: 56,
    });
  });

  it("moves below the trigger when neither the left nor the right side has room", () => {
    expect(openPopover("right", rect(150, 100, 80, 30), [300, 80])).toMatchObject({
      className: expect.stringContaining("gridra-popover--bottom"),
      left: 40,
      top: 136,
    });
  });
});

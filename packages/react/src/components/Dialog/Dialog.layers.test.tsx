import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef, type ReactNode } from "react";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { CommandPalette } from "../CommandPalette";
import { ContextMenu } from "../ContextMenu";
import { DropdownMenu } from "../DropdownMenu";
import { HoverCard } from "../HoverCard";
import { Popover } from "../Popover";
import { CueProvider, useToast } from "../Cue";
import { Tooltip } from "../Tooltip";
import { Dialog } from "./Dialog";

afterEach(cleanup);

const pressEscape = () =>
  fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
const items = [{ id: "a", label: "Item A" }];

describe("Dialog initial focus", () => {
  it.each([
    { name: "defaultOpen", props: { defaultOpen: true } },
    { name: "open", props: { open: true } },
  ])("moves focus inside when mounted with $name", ({ props }) => {
    render(<Dialog {...props} title="Title" content="Body" />);

    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Close dialog" }),
    );
  });

  it.each([
    { name: "defaultOpen", props: { defaultOpen: true } },
    { name: "open", props: { open: true } },
  ])("prefers initialFocusRef when mounted with $name", ({ props }) => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <Dialog
        {...props}
        title="Title"
        content={<button ref={ref}>OK</button>}
        initialFocusRef={ref}
      />,
    );

    expect(document.activeElement).toBe(ref.current);
  });

  it("falls back to the dialog itself when nothing inside is focusable", () => {
    render(
      <Dialog defaultOpen showCloseButton={false} title="Title" content="Body" />,
    );

    expect(document.activeElement).toBe(screen.getByRole("dialog"));
  });

  it("restores the focus that preceded an initially open dialog", () => {
    const view = (open: boolean) => (
      <>
        <button>Before</button>
        {open ? (
          <Dialog defaultOpen title="Title" content={<input autoFocus />} />
        ) : null}
      </>
    );
    const { rerender } = render(view(false));
    const before = screen.getByText("Before");
    before.focus();

    rerender(view(true));
    expect(screen.getByRole("dialog").contains(document.activeElement)).toBe(true);

    pressEscape();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(before);
  });
});

describe("Dialog nested overlays", () => {
  function renderInDialog(content: ReactNode) {
    const onOpenChange = vi.fn();
    render(
      <Dialog title="Outer" content={content} onOpenChange={onOpenChange}>
        <button>Open dialog</button>
      </Dialog>,
    );
    fireEvent.click(screen.getByText("Open dialog"));
    onOpenChange.mockClear();

    return onOpenChange;
  }

  const overlays: {
    name: string;
    content: ReactNode;
    open: () => void;
    find: () => Element | null;
  }[] = [
    {
      name: "Popover",
      content: (
        <Popover content="Inner overlay">
          <button>Target</button>
        </Popover>
      ),
      open: () => fireEvent.click(screen.getByText("Target")),
      find: () => screen.queryByText("Inner overlay"),
    },
    {
      name: "DropdownMenu",
      content: (
        <DropdownMenu items={items}>
          <button>Target</button>
        </DropdownMenu>
      ),
      open: () => fireEvent.click(screen.getByText("Target")),
      find: () => screen.queryByRole("menu"),
    },
    {
      name: "ContextMenu",
      content: (
        <ContextMenu items={items}>
          <button>Target</button>
        </ContextMenu>
      ),
      open: () => fireEvent.contextMenu(screen.getByText("Target")),
      find: () => screen.queryByRole("menu"),
    },
    {
      name: "HoverCard",
      content: (
        <HoverCard content="Inner overlay" defaultOpen>
          <button>Target</button>
        </HoverCard>
      ),
      open: () => {},
      find: () => screen.queryByText("Inner overlay"),
    },
    {
      name: "CommandPalette",
      content: <CommandPalette defaultOpen items={items} />,
      open: () => {},
      find: () => screen.queryByText("Item A"),
    },
    {
      name: "Dialog",
      content: (
        <Dialog title="Inner" content="Inner overlay">
          <button>Target</button>
        </Dialog>
      ),
      open: () => fireEvent.click(screen.getByText("Target")),
      find: () => screen.queryByText("Inner overlay"),
    },
  ];

  it.each(overlays)(
    "closes only the $name on the first Escape",
    ({ content, open, find }) => {
      const onOpenChange = renderInDialog(content);
      open();
      expect(find()).not.toBeNull();

      pressEscape();
      expect(find()).toBeNull();
      expect(screen.getByText("Outer")).toBeTruthy();
      expect(onOpenChange).not.toHaveBeenCalled();

      pressEscape();
      expect(screen.queryByText("Outer")).toBeNull();
      expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false, true);
    },
  );

  it("does not close the outer dialog behind one that ignores Escape", () => {
    const onOpenChange = renderInDialog(
      <Dialog closeOnEscape={false} title="Inner" content="Inner overlay">
        <button>Target</button>
      </Dialog>,
    );
    fireEvent.click(screen.getByText("Target"));

    pressEscape();
    expect(screen.getByText("Inner overlay")).toBeTruthy();
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it.each([
    { name: "ignores Escape", props: { closeOnEscape: false } },
    { name: "is disabled", props: { disabled: true } },
  ])("still closes the dialog when an open popover $name", ({ props }) => {
    const onOpenChange = renderInDialog(
      <Popover {...props} content="Inner overlay" open>
        <button>Target</button>
      </Popover>,
    );

    pressEscape();
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false, true);
  });
});

describe("Dialog stacking order", () => {
  // 重なり順はテーマのz-indexとPortalのDOM順で決まるため、実際のCSSを読み込んで両方を確かめる。
  const themeStyle = document.createElement("style");

  beforeAll(() => {
    themeStyle.textContent = readFileSync(
      resolve("../theme/src/base.css"),
      "utf8",
    );
    document.head.append(themeStyle);
  });

  afterAll(() => {
    themeStyle.remove();
  });

  /** body直下のPortalのうち、最前面に描画されるもの。z-indexが同じなら後のDOMが前面になる。 */
  function getFrontPortal() {
    const portals = Array.from(
      document.querySelectorAll<HTMLElement>("body > .gridra-portal-root"),
    );
    const zIndexOf = (element: HTMLElement) =>
      Number(getComputedStyle(element).zIndex);

    return portals.reduce((front, portal) =>
      zIndexOf(portal) >= zIndexOf(front) ? portal : front,
    );
  }

  const target = <button>Target</button>;
  const clickTarget = () => fireEvent.click(screen.getByText("Target"));

  it.each([
    {
      name: "Popover",
      content: <Popover content="Inner overlay">{target}</Popover>,
      open: clickTarget,
      className: "gridra-popover",
    },
    {
      name: "DropdownMenu",
      content: <DropdownMenu items={items}>{target}</DropdownMenu>,
      open: clickTarget,
      className: "gridra-dropdown-menu",
    },
    {
      name: "ContextMenu",
      content: <ContextMenu items={items}>{target}</ContextMenu>,
      open: () => fireEvent.contextMenu(screen.getByText("Target")),
      className: "gridra-context-menu",
    },
    {
      name: "HoverCard",
      content: (
        <HoverCard content="Inner overlay" defaultOpen>
          {target}
        </HoverCard>
      ),
      open: () => {},
      className: "gridra-hover-card",
    },
    {
      name: "Tooltip",
      content: (
        <Tooltip content="Inner overlay" defaultOpen>
          {target}
        </Tooltip>
      ),
      open: () => {},
      className: "gridra-tooltip",
    },
    {
      name: "CommandPalette",
      content: <CommandPalette defaultOpen items={items} />,
      open: () => {},
      className: "gridra-command-palette__backdrop",
    },
  ])("puts the $name opened inside in front", ({ content, open, className }) => {
    render(<Dialog defaultOpen title="Outer" content={content} />);
    open();

    expect(getFrontPortal().classList.contains(className)).toBe(true);
  });

  it("puts a nested dialog in front of the outer one", () => {
    render(
      <Dialog
        defaultOpen
        title="Outer"
        content={
          <Dialog title="Inner" content="Inner overlay">
            {target}
          </Dialog>
        }
      />,
    );
    clickTarget();

    expect(getFrontPortal().textContent).toContain("Inner overlay");
  });

  it("keeps a toast in front of overlays opened after it", () => {
    function ShowToast() {
      const { show } = useToast();

      return <button onClick={() => show("Saved")}>Show toast</button>;
    }
    render(
      <CueProvider>
        <Dialog
          defaultOpen
          title="Outer"
          content={
            <>
              <ShowToast />
              <Popover content="Inner overlay">{target}</Popover>
            </>
          }
        />
      </CueProvider>,
    );
    fireEvent.click(screen.getByText("Show toast"));
    clickTarget();

    expect(screen.getByText("Inner overlay")).toBeTruthy();
    expect(getFrontPortal().textContent).toBe("Saved");
  });

  it.each(["before", "after"])(
    "covers a popover that was already open when it is placed %s the dialog",
    (position) => {
      const popover = (
        <Popover content="Page overlay" defaultOpen>
          <button>Anchor</button>
        </Popover>
      );
      const view = (open: boolean) => (
        <>
          {position === "before" ? popover : null}
          <Dialog open={open} title="Dialog" content="Body" />
          {position === "after" ? popover : null}
        </>
      );
      const { rerender } = render(view(false));
      rerender(view(true));

      expect(screen.getByText("Page overlay")).toBeTruthy();
      expect(getFrontPortal().contains(screen.getByRole("dialog"))).toBe(true);
    },
  );

  it("closes a re-enabled popover first because it is drawn in front again", () => {
    const onPopoverChange = vi.fn();
    const onDialogChange = vi.fn();
    const view = (disabled: boolean, open: boolean) => (
      <>
        <Popover
          content="Page overlay"
          disabled={disabled}
          onOpenChange={onPopoverChange}
          open
        >
          <button>Anchor</button>
        </Popover>
        <Dialog
          onOpenChange={onDialogChange}
          open={open}
          title="Dialog"
          content="Body"
        />
      </>
    );
    // 先に開いていたPopoverを一度隠し、Dialogを開いた後に再び表示する。
    const { rerender } = render(view(false, false));
    rerender(view(true, true));
    rerender(view(false, true));

    expect(getFrontPortal().textContent).toBe("Page overlay");
    pressEscape();
    expect(onPopoverChange).toHaveBeenCalledExactlyOnceWith(false, true);
    expect(onDialogChange).not.toHaveBeenCalled();
  });
});

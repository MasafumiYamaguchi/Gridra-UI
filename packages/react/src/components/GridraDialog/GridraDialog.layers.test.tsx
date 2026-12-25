import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef, type ReactNode } from "react";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { GridraCommandPalette } from "../GridraCommandPalette";
import { GridraContextMenu } from "../GridraContextMenu";
import { GridraDropdownMenu } from "../GridraDropdownMenu";
import { GridraHoverCard } from "../GridraHoverCard";
import { GridraPopover } from "../GridraPopover";
import { GridraToastProvider, useToast } from "../GridraToast";
import { GridraTooltip } from "../GridraTooltip";
import { GridraDialog } from "./GridraDialog";

afterEach(cleanup);

const pressEscape = () =>
  fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
const items = [{ id: "a", label: "Item A" }];

describe("GridraDialog initial focus", () => {
  it.each([
    { name: "defaultOpen", props: { defaultOpen: true } },
    { name: "open", props: { open: true } },
  ])("moves focus inside when mounted with $name", ({ props }) => {
    render(<GridraDialog {...props} title="Title" content="Body" />);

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
      <GridraDialog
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
      <GridraDialog defaultOpen showCloseButton={false} title="Title" content="Body" />,
    );

    expect(document.activeElement).toBe(screen.getByRole("dialog"));
  });

  it("restores the focus that preceded an initially open dialog", () => {
    const view = (open: boolean) => (
      <>
        <button>Before</button>
        {open ? (
          <GridraDialog defaultOpen title="Title" content={<input autoFocus />} />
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

describe("GridraDialog nested overlays", () => {
  function renderInDialog(content: ReactNode) {
    const onOpenChange = vi.fn();
    render(
      <GridraDialog title="Outer" content={content} onOpenChange={onOpenChange}>
        <button>Open dialog</button>
      </GridraDialog>,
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
        <GridraPopover content="Inner overlay">
          <button>Target</button>
        </GridraPopover>
      ),
      open: () => fireEvent.click(screen.getByText("Target")),
      find: () => screen.queryByText("Inner overlay"),
    },
    {
      name: "DropdownMenu",
      content: (
        <GridraDropdownMenu items={items}>
          <button>Target</button>
        </GridraDropdownMenu>
      ),
      open: () => fireEvent.click(screen.getByText("Target")),
      find: () => screen.queryByRole("menu"),
    },
    {
      name: "ContextMenu",
      content: (
        <GridraContextMenu items={items}>
          <button>Target</button>
        </GridraContextMenu>
      ),
      open: () => fireEvent.contextMenu(screen.getByText("Target")),
      find: () => screen.queryByRole("menu"),
    },
    {
      name: "HoverCard",
      content: (
        <GridraHoverCard content="Inner overlay" defaultOpen>
          <button>Target</button>
        </GridraHoverCard>
      ),
      open: () => {},
      find: () => screen.queryByText("Inner overlay"),
    },
    {
      name: "CommandPalette",
      content: <GridraCommandPalette defaultOpen items={items} />,
      open: () => {},
      find: () => screen.queryByText("Item A"),
    },
    {
      name: "Dialog",
      content: (
        <GridraDialog title="Inner" content="Inner overlay">
          <button>Target</button>
        </GridraDialog>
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
      <GridraDialog closeOnEscape={false} title="Inner" content="Inner overlay">
        <button>Target</button>
      </GridraDialog>,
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
      <GridraPopover {...props} content="Inner overlay" open>
        <button>Target</button>
      </GridraPopover>,
    );

    pressEscape();
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false, true);
  });
});

describe("GridraDialog stacking order", () => {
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
      content: <GridraPopover content="Inner overlay">{target}</GridraPopover>,
      open: clickTarget,
      className: "gridra-popover",
    },
    {
      name: "DropdownMenu",
      content: <GridraDropdownMenu items={items}>{target}</GridraDropdownMenu>,
      open: clickTarget,
      className: "gridra-dropdown-menu",
    },
    {
      name: "ContextMenu",
      content: <GridraContextMenu items={items}>{target}</GridraContextMenu>,
      open: () => fireEvent.contextMenu(screen.getByText("Target")),
      className: "gridra-context-menu",
    },
    {
      name: "HoverCard",
      content: (
        <GridraHoverCard content="Inner overlay" defaultOpen>
          {target}
        </GridraHoverCard>
      ),
      open: () => {},
      className: "gridra-hover-card",
    },
    {
      name: "Tooltip",
      content: (
        <GridraTooltip content="Inner overlay" defaultOpen>
          {target}
        </GridraTooltip>
      ),
      open: () => {},
      className: "gridra-tooltip",
    },
    {
      name: "CommandPalette",
      content: <GridraCommandPalette defaultOpen items={items} />,
      open: () => {},
      className: "gridra-command-palette__backdrop",
    },
  ])("puts the $name opened inside in front", ({ content, open, className }) => {
    render(<GridraDialog defaultOpen title="Outer" content={content} />);
    open();

    expect(getFrontPortal().classList.contains(className)).toBe(true);
  });

  it("puts a nested dialog in front of the outer one", () => {
    render(
      <GridraDialog
        defaultOpen
        title="Outer"
        content={
          <GridraDialog title="Inner" content="Inner overlay">
            {target}
          </GridraDialog>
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
      <GridraToastProvider>
        <GridraDialog
          defaultOpen
          title="Outer"
          content={
            <>
              <ShowToast />
              <GridraPopover content="Inner overlay">{target}</GridraPopover>
            </>
          }
        />
      </GridraToastProvider>,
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
        <GridraPopover content="Page overlay" defaultOpen>
          <button>Anchor</button>
        </GridraPopover>
      );
      const view = (open: boolean) => (
        <>
          {position === "before" ? popover : null}
          <GridraDialog open={open} title="Dialog" content="Body" />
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
        <GridraPopover
          content="Page overlay"
          disabled={disabled}
          onOpenChange={onPopoverChange}
          open
        >
          <button>Anchor</button>
        </GridraPopover>
        <GridraDialog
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

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef, type ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GridraCommandPalette } from "../GridraCommandPalette";
import { GridraContextMenu } from "../GridraContextMenu";
import { GridraDropdownMenu } from "../GridraDropdownMenu";
import { GridraHoverCard } from "../GridraHoverCard";
import { GridraPopover } from "../GridraPopover";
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

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { GridraCommandPalette } from "../components/GridraCommandPalette";
import { GridraContextMenu } from "../components/GridraContextMenu";
import { GridraDialog } from "../components/GridraDialog";
import { GridraDropdownMenu } from "../components/GridraDropdownMenu";
import { GridraHoverCard } from "../components/GridraHoverCard";
import { GridraPopover } from "../components/GridraPopover";

afterEach(cleanup);

const items = [{ id: "a", label: "Item A" }];

/** 実際のクリックと同じく、pointerdownの後にclickを送る。 */
function press(element: Element) {
  fireEvent.pointerDown(element);
  fireEvent.click(element);
}

/** ブラウザ既定のTab移動はjsdomにないため、移動先を指定された場合だけfocusが変わる。 */
function pressTab(shiftKey = false) {
  return !fireEvent.keyDown(document.activeElement ?? document.body, {
    key: "Tab",
    shiftKey,
  });
}

describe("outside press with nested overlays", () => {
  const nested: { name: string; content: ReactNode; open: () => void; inside: string }[] = [
    {
      name: "Popover",
      content: (
        <GridraPopover content="Inner overlay">
          <button>Target</button>
        </GridraPopover>
      ),
      open: () => press(screen.getByText("Target")),
      inside: "Inner overlay",
    },
    {
      name: "DropdownMenu",
      content: (
        <GridraDropdownMenu closeOnAction={false} items={items}>
          <button>Target</button>
        </GridraDropdownMenu>
      ),
      open: () => press(screen.getByText("Target")),
      inside: "Item A",
    },
    {
      name: "ContextMenu",
      content: (
        <GridraContextMenu closeOnAction={false} items={items}>
          <button>Target</button>
        </GridraContextMenu>
      ),
      open: () => fireEvent.contextMenu(screen.getByText("Target")),
      inside: "Item A",
    },
    {
      name: "HoverCard",
      content: (
        <GridraHoverCard content="Inner overlay" defaultOpen>
          <button>Target</button>
        </GridraHoverCard>
      ),
      open: () => {},
      inside: "Inner overlay",
    },
    {
      name: "Dialog",
      content: (
        <GridraDialog title="Inner" content="Inner overlay">
          <button>Target</button>
        </GridraDialog>
      ),
      open: () => press(screen.getByText("Target")),
      inside: "Inner overlay",
    },
    {
      name: "CommandPalette",
      content: <GridraCommandPalette closeOnAction={false} defaultOpen items={items} />,
      open: () => {},
      inside: "Item A",
    },
  ];

  it.each(nested)(
    "keeps the outer popover open when the $name inside is pressed",
    ({ content, open, inside }) => {
      render(
        <GridraPopover
          defaultOpen
          content={
            <>
              <span>Outer overlay</span>
              {content}
            </>
          }
        >
          <button>Outer target</button>
        </GridraPopover>,
      );
      open();
      press(screen.getByText(inside));

      expect(screen.getByText(inside)).toBeTruthy();
      expect(screen.getByText("Outer overlay")).toBeTruthy();
    },
  );

  function renderNestedPopovers() {
    render(
      <>
        <button>Page</button>
        <GridraPopover
          defaultOpen
          content={
            <>
              <span>Outer overlay</span>
              <GridraPopover content="Inner overlay">
                <button>Target</button>
              </GridraPopover>
            </>
          }
        >
          <button>Outer target</button>
        </GridraPopover>
      </>,
    );
    press(screen.getByText("Target"));
    expect(screen.getByText("Inner overlay")).toBeTruthy();
  }

  it("closes only the inner popover when the outer one is pressed", () => {
    renderNestedPopovers();
    press(screen.getByText("Outer overlay"));

    expect(screen.queryByText("Inner overlay")).toBeNull();
    expect(screen.getByText("Outer overlay")).toBeTruthy();
  });

  it("closes both popovers when the page is pressed", () => {
    renderNestedPopovers();
    press(screen.getByText("Page"));

    expect(screen.queryByText("Inner overlay")).toBeNull();
    expect(screen.queryByText("Outer overlay")).toBeNull();
  });

  it.each([
    ["First", "Second"],
    ["Second", "First"],
  ])("closes an unrelated popover when the %s one is pressed", (pressed, other) => {
    render(
      <>
        <GridraPopover content="First overlay" defaultOpen>
          <button>First target</button>
        </GridraPopover>
        <GridraPopover content="Second overlay" defaultOpen>
          <button>Second target</button>
        </GridraPopover>
      </>,
    );
    press(screen.getByText(`${pressed} overlay`));

    expect(screen.getByText(`${pressed} overlay`)).toBeTruthy();
    expect(screen.queryByText(`${other} overlay`)).toBeNull();
  });
});

describe("Tab with nested overlays", () => {
  function renderNestedDialogs() {
    render(
      <GridraDialog
        defaultOpen
        title="Outer"
        content={
          <GridraDialog
            title="Inner"
            content={
              <>
                <button>Inner first</button>
                <button>Inner last</button>
              </>
            }
          >
            <button>Target</button>
          </GridraDialog>
        }
      />,
    );
    press(screen.getByText("Target"));

    return screen.getAllByRole("dialog")[1];
  }

  it("leaves Tab between elements of the inner dialog to the browser", () => {
    renderNestedDialogs();
    const middle = screen.getByText("Inner first");
    middle.focus();

    expect(pressTab()).toBe(false);
    expect(document.activeElement).toBe(middle);
    expect(pressTab(true)).toBe(false);
    expect(document.activeElement).toBe(middle);
  });

  it("wraps Tab inside the inner dialog", () => {
    const inner = renderNestedDialogs();
    const last = screen.getByText("Inner last");
    last.focus();

    expect(pressTab()).toBe(true);
    const first = document.activeElement;
    expect(inner.contains(first)).toBe(true);
    expect(first).not.toBe(last);

    expect(pressTab(true)).toBe(true);
    expect(document.activeElement).toBe(last);
  });

  it("returns Tab to the outer dialog after the inner one closes", () => {
    renderNestedDialogs();
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    const target = screen.getByText("Target");
    target.focus();

    expect(pressTab()).toBe(true);
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Close dialog" }),
    );
  });

  it("moves Tab through a popover opened inside the dialog", () => {
    render(
      <GridraDialog
        defaultOpen
        title="Outer"
        content={
          <GridraPopover
            content={
              <>
                <button>Popover first</button>
                <button>Popover last</button>
              </>
            }
          >
            <button>Target</button>
          </GridraPopover>
        }
      />,
    );
    const target = screen.getByText("Target");
    press(target);
    target.focus();

    // Popoverはbodyの末尾へPortalされるため、dialogの最後の要素の次に順番が回る。
    pressTab();
    expect(document.activeElement).toBe(screen.getByText("Popover first"));
    expect(pressTab()).toBe(false);

    screen.getByText("Popover last").focus();
    pressTab();
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Close dialog" }),
    );
    pressTab(true);
    expect(document.activeElement).toBe(screen.getByText("Popover last"));
  });

  it("does not move focus when the focused element handled Tab itself", () => {
    render(
      <GridraDialog
        defaultOpen
        title="Outer"
        content={
          <textarea aria-label="Code" onKeyDown={(event) => event.preventDefault()} />
        }
      />,
    );
    const editor = screen.getByLabelText("Code");
    editor.focus();
    pressTab();

    expect(document.activeElement).toBe(editor);
  });
});

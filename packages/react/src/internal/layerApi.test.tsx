import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { StrictMode, type CSSProperties } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  CommandPalette,
  ContextMenu,
  Dialog,
  DropdownMenu,
  HoverCard,
  Popover,
  Tooltip,
  type PopoverProps,
} from "../index";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const items = [{ id: "new", label: "New File" }];

type LayerProps = Pick<
  PopoverProps,
  "children" | "defaultOpen" | "onOpenChange" | "trigger"
>;

describe("Dialog actions", () => {
  it("renders actions after the body", () => {
    render(
      <Dialog actions={<button type="button">Save</button>} defaultOpen title="Title">
        Body
      </Dialog>,
    );

    const footer = document.querySelector(".gridra-dialog__actions")!;
    expect(footer.textContent).toBe("Save");
    expect(footer.previousElementSibling?.className).toBe("gridra-dialog__body");
  });

  it("does not announce the title and actions as page landmarks", () => {
    render(
      <Dialog actions={<button type="button">Save</button>} defaultOpen title="Title">
        Body
      </Dialog>,
    );

    expect(document.querySelector("[role=dialog] :is(header, footer)")).toBeNull();
  });

  it.each([undefined, null, false, true, "", []])("renders no actions for %j", (actions) => {
    render(
      <Dialog actions={actions} defaultOpen title="Title">
        Body
      </Dialog>,
    );

    expect(document.querySelector(".gridra-dialog__actions")).toBeNull();
  });
});

it("calls neither children nor actions of a Dialog on the server", () => {
  const content = vi.fn(() => null);
  const actions = vi.fn(() => null);

  renderToString(
    <Dialog actions={actions} defaultOpen title="Title">
      {content}
    </Dialog>,
  );

  expect(content).not.toHaveBeenCalled();
  expect(actions).not.toHaveBeenCalled();
});

// 中で開いたLayerはbodyへPortalされるため、親を閉じるとfocusのあった要素ごと消える。
describe.each([
  ["Popover", Popover],
  ["HoverCard", HoverCard],
])("%s closed from a nested layer", (_name, Outer) => {
  const openOuter = () => {
    vi.useFakeTimers();
    const outer = screen.getByRole("button", { name: "Outer" });
    act(() => outer.focus());
    fireEvent.click(outer);
    act(() => vi.runAllTimers());
    const inner = screen.getByRole("button", { name: "Inner" });
    act(() => inner.focus());
    fireEvent.click(inner);

    return outer;
  };

  it("returns focus to its trigger from a menu item", () => {
    render(
      <StrictMode>
        <Outer trigger={<button type="button">Outer</button>}>
          {({ close }) => (
            <DropdownMenu
              items={items.map((item) =>
                "type" in item ? item : { ...item, onSelect: close },
              )}
              trigger={<button type="button">Inner</button>}
            />
          )}
        </Outer>
      </StrictMode>,
    );
    const outer = openOuter();
    fireEvent.click(screen.getByRole("menuitem"));
    act(() => vi.runAllTimers());

    expect(screen.queryByRole("button", { name: "Inner" })).toBeNull();
    expect(document.activeElement).toBe(outer);
  });

  it("returns focus to its trigger from a dialog action", () => {
    render(
      <Outer trigger={<button type="button">Outer</button>}>
        {(outerLayer) => (
          <Dialog
            actions={({ close }) => (
              <button
                onClick={() => {
                  close();
                  outerLayer.close();
                }}
                type="button"
              >
                Yes
              </button>
            )}
            title="Title"
            trigger={<button type="button">Inner</button>}
          >
            Body
          </Dialog>
        )}
      </Outer>,
    );
    const outer = openOuter();
    const yes = screen.getByRole("button", { name: "Yes" });
    act(() => yes.focus());
    fireEvent.click(yes);
    act(() => vi.runAllTimers());

    expect(screen.queryByRole("button", { name: "Inner" })).toBeNull();
    expect(document.activeElement).toBe(outer);
  });

  it("keeps focus inside when a controlled parent leaves it open", () => {
    render(
      <Outer open trigger={<button type="button">Outer</button>}>
        {({ close }) => (
          <button onClick={close} type="button">
            Save
          </button>
        )}
      </Outer>,
    );
    const save = screen.getByRole("button", { name: "Save" });
    act(() => save.focus());
    fireEvent.click(save);

    expect(document.activeElement).toBe(save);
  });
});

describe.each([
  ["Dialog", (props: LayerProps) => <Dialog title="Title" {...props} />],
  ["Popover", (props: LayerProps) => <Popover {...props} />],
  ["HoverCard", (props: LayerProps) => <HoverCard {...props} />],
])("%s close kept after closing", (_name, renderLayer) => {
  it("does not notify again", () => {
    const onOpenChange = vi.fn();
    let kept: (() => void) | undefined;
    render(
      renderLayer({
        defaultOpen: true,
        onOpenChange,
        trigger: <button type="button">Open</button>,
        children: ({ close }) => {
          kept ??= close;

          return null;
        },
      }),
    );
    fireEvent.keyDown(document, { key: "Escape" });
    act(() => kept?.());

    expect(onOpenChange.mock.calls).toEqual([[false, true]]);
  });
});

describe("function children", () => {
  it("closes a Dialog from its body and actions, and returns focus to the trigger", () => {
    render(
      <Dialog
        actions={({ close }) => (
          <button onClick={close} type="button">
            Cancel
          </button>
        )}
        title="Title"
        trigger={<button type="button">Open</button>}
      >
        {({ close }) => (
          <button onClick={close} type="button">
            Done
          </button>
        )}
      </Dialog>,
    );
    const trigger = screen.getByRole("button", { name: "Open" });

    for (const name of ["Done", "Cancel"]) {
      trigger.focus();
      fireEvent.click(trigger);
      const button = screen.getByRole("button", { name });
      button.focus();
      fireEvent.click(button);

      expect(screen.queryByRole("dialog")).toBeNull();
      expect(document.activeElement).toBe(trigger);
    }
  });

  it("closes a Popover and returns focus to the trigger", () => {
    render(
      <Popover trigger={<button type="button">Open</button>}>
        {({ close }) => (
          <button onClick={close} type="button">
            Done
          </button>
        )}
      </Popover>,
    );
    const trigger = screen.getByRole("button", { name: "Open" });

    fireEvent.click(trigger);
    const done = screen.getByRole("button", { name: "Done" });
    done.focus();
    fireEvent.click(done);

    expect(screen.queryByRole("button", { name: "Done" })).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it.each([0, 120])(
    "keeps a HoverCard closed after close with openDelay %i",
    (openDelay) => {
      vi.useFakeTimers();
      render(
        <HoverCard openDelay={openDelay} trigger={<button type="button">Open</button>}>
          {({ close }) => (
            <button onClick={close} type="button">
              Done
            </button>
          )}
        </HoverCard>,
      );
      const trigger = screen.getByRole("button", { name: "Open" });

      fireEvent.mouseEnter(trigger);
      act(() => vi.advanceTimersByTime(openDelay));
      const done = screen.getByRole("button", { name: "Done" });
      act(() => done.focus());
      fireEvent.click(done);
      act(() => vi.runAllTimers());

      expect(screen.queryByRole("button", { name: "Done" })).toBeNull();
      expect(document.activeElement).toBe(trigger);
    },
  );
});

describe("CommandPalette trigger", () => {
  it("opens from the trigger, links it, and returns focus to it", () => {
    render(
      <CommandPalette items={items} trigger={<button type="button">Commands</button>} />,
    );
    const trigger = screen.getByRole("button", { name: "Commands" });
    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(trigger.getAttribute("aria-controls")).toBeNull();

    // Safariのようにクリックでfocusが移らなくても、triggerへ戻る。
    fireEvent.click(trigger);
    const dialog = screen.getByRole("dialog");
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(trigger.getAttribute("aria-controls")).toBe(dialog.id);

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it("links the trigger to a custom id", () => {
    render(
      <CommandPalette
        defaultOpen
        id="commands"
        items={items}
        trigger={<button type="button">Commands</button>}
      />,
    );

    expect(screen.getByRole("dialog").id).toBe("commands");
    expect(
      screen.getByText("Commands").getAttribute("aria-controls"),
    ).toBe("commands");
  });

  it("inherits the theme of the trigger", () => {
    render(
      <div className="gridra-theme-forest">
        <CommandPalette items={items} trigger={<button type="button">Commands</button>} />
      </div>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Commands" }));

    expect(document.querySelector(".gridra-command-palette__backdrop")?.className)
      .toContain("gridra-theme-forest");
  });

  it.each([
    [true, false],
    [false, true],
  ])("closeOnOutsidePress=%s leaves it open: %s", (closeOnOutsidePress, open) => {
    render(
      <CommandPalette closeOnOutsidePress={closeOnOutsidePress} defaultOpen items={items} />,
    );

    fireEvent.pointerDown(document.querySelector(".gridra-command-palette__backdrop")!);

    expect(screen.queryByRole("dialog") !== null).toBe(open);
  });
});

type LayerElement = (style: CSSProperties, triggerStyle: CSSProperties) => React.ReactElement;

const floating: [string, string, LayerElement][] = [
  [
    "Popover",
    "popover",
    (style, triggerStyle) => (
      <Popover open style={style} trigger={<button style={triggerStyle}>T</button>}>
        Content
      </Popover>
    ),
  ],
  [
    "Tooltip",
    "tooltip",
    (style, triggerStyle) => (
      <Tooltip content="Content" open style={style}>
        <button style={triggerStyle}>T</button>
      </Tooltip>
    ),
  ],
  [
    "HoverCard",
    "hover-card",
    (style, triggerStyle) => (
      <HoverCard open style={style} trigger={<button style={triggerStyle}>T</button>}>
        Content
      </HoverCard>
    ),
  ],
  [
    "DropdownMenu",
    "dropdown-menu",
    (style, triggerStyle) => (
      <DropdownMenu
        items={items}
        open
        style={style}
        trigger={<button style={triggerStyle}>T</button>}
      />
    ),
  ],
  [
    "ContextMenu",
    "dropdown-menu",
    (style, triggerStyle) => (
      <ContextMenu items={items} open style={style}>
        <button style={triggerStyle}>T</button>
      </ContextMenu>
    ),
  ],
];

describe.each(floating)("%s style", (_name, block, element) => {
  const variable = `--gridra-${block}-max-width`;
  const content = () =>
    document.querySelector<HTMLElement>(`.gridra-portal-root`)!;

  it("passes maxWidth through the CSS variable and other sizes inline", () => {
    render(element({ maxWidth: 320, minWidth: 100, height: "40vh" }, {}));

    expect(content().style.getPropertyValue(variable)).toBe("320px");
    expect(content().style.maxWidth).toBe("");
    expect(content().style.minWidth).toBe("100px");
    expect(content().style.height).toBe("40vh");
  });

  // 外側のLayerの大きさは、テーマの引き継ぎ経由で内側へ持ち込まない。
  it("does not inherit the max width of an outer layer", () => {
    render(element({}, { [variable]: "500px" } as CSSProperties));

    expect(content().style.getPropertyValue(variable)).toBe("");
  });

  it.each(["none", "max-content", "fit-content"])(
    "keeps the viewport limit for %s",
    (maxWidth) => {
      render(element({ maxWidth }, {}));

      expect(content().style.getPropertyValue(variable)).toBe("100vw");
    },
  );

  it("keeps a variable written explicitly in style", () => {
    render(
      element(
        { [variable]: "200px" } as CSSProperties,
        { [variable]: "500px" } as CSSProperties,
      ),
    );

    expect(content().style.getPropertyValue(variable)).toBe("200px");
  });
});

it("does not inherit the other sizes of an outer HoverCard", () => {
  const names = ["width", "min-width", "height", "min-height", "max-height"].map(
    (name) => `--gridra-hover-card-${name}`,
  );
  render(
    <HoverCard
      open
      trigger={
        <button style={Object.fromEntries(names.map((name) => [name, "500px"]))}>
          T
        </button>
      }
    >
      Content
    </HoverCard>,
  );
  const style = document.querySelector<HTMLElement>(".gridra-hover-card")!.style;

  expect(names.map((name) => style.getPropertyValue(name))).toEqual(names.map(() => ""));
});

describe.each([
  ["Popover", Popover],
  ["HoverCard", HoverCard],
])("%s closed by Escape", (_name, Layer) => {
  const open = (onOpenChange?: LayerProps["onOpenChange"]) => {
    vi.useFakeTimers();
    render(
      <StrictMode>
        <button type="button">Other</button>
        <Layer
          defaultOpen
          onOpenChange={onOpenChange}
          trigger={<button type="button">Open</button>}
        >
          <button type="button">Inside</button>
        </Layer>
      </StrictMode>,
    );
  };
  const button = (name: string) => screen.getByRole("button", { name });
  const pressEscape = () => {
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    act(() => vi.runAllTimers());
    expect(screen.queryByRole("button", { name: "Inside" })).toBeNull();
  };

  it("returns lost focus to the trigger without opening again", () => {
    const onOpenChange = vi.fn();
    open(onOpenChange);
    act(() => button("Inside").focus());
    pressEscape();

    expect(document.activeElement).toBe(button("Open"));
    expect(onOpenChange.mock.calls).toEqual([[false, true]]);
  });

  it("does not take focus that was outside", () => {
    open();
    act(() => button("Other").focus());
    pressEscape();

    expect(document.activeElement).toBe(button("Other"));
  });

  it("does not add focus when nothing was focused", () => {
    open();
    pressEscape();

    expect(document.activeElement).toBe(document.body);
  });
});

it("does not return focus when an outside press closes a Popover", () => {
  render(
    <Popover defaultOpen trigger={<button type="button">Open</button>}>
      <button type="button">Inside</button>
    </Popover>,
  );
  act(() => screen.getByRole("button", { name: "Inside" }).focus());
  fireEvent.pointerDown(document.body);

  expect(screen.queryByRole("button", { name: "Inside" })).toBeNull();
  expect(document.activeElement).toBe(document.body);
});

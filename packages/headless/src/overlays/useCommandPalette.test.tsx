import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useCommandPalette } from "./useCommandPalette";

afterEach(cleanup);

function Palette({
  action = () => {},
  controlled = false,
}: {
  action?: (id: string) => void;
  controlled?: boolean;
}) {
  const p = useCommandPalette({
    items: [
      { id: "a", label: "Alpha", onSelect: () => action("a") },
      {
        id: "off",
        label: "Offline",
        disabled: true,
        onSelect: () => action("off"),
      },
      {
        id: "b",
        label: "Beta",
        keywords: ["second"],
        onSelect: () => action("b"),
      },
    ],
    ...(controlled ? { query: "Alpha" } : {}),
  });

  return (
    <>
      <button onClick={() => p.setOpen(true)}>Open</button>
      {p.open ? (
        <div {...p.getContentProps()}>
          <h2 id={p.titleId}>Commands</h2>
          <input {...p.getInputProps({ "aria-label": "Search" })} />
          {p.filteredCommands.map((i) => (
            <button key={i.id} {...p.getItemProps(i.id)}>
              {i.label}
            </button>
          ))}
        </div>
      ) : null}
    </>
  );
}

it("searches metadata and executes using caller DOM", () => {
  const action = vi.fn();
  render(<Palette action={action} />);

  fireEvent.click(screen.getByText("Open"));
  fireEvent.change(screen.getByRole("textbox"), {
    target: { value: "second" },
  });

  expect(screen.queryByText("Alpha")).toBeNull();

  fireEvent.keyDown(screen.getByRole("dialog"), { key: "Enter" });

  expect(action).toHaveBeenCalledWith("b");
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("keeps controlled search and skips disabled commands", () => {
  const { rerender } = render(<Palette controlled />);

  fireEvent.click(screen.getByText("Open"));
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "Beta" } });

  expect(screen.getByRole("textbox").getAttribute("value")).toBe("Alpha");

  rerender(<Palette />);
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "" } });
  fireEvent.keyDown(screen.getByRole("dialog"), { key: "End" });

  expect(document.activeElement).toBe(screen.getByText("Beta"));

  fireEvent.keyDown(document, { key: "Escape" });

  expect(screen.queryByRole("dialog")).toBeNull();
});

function TriggerExample({ closeOnOutsidePress }: { closeOnOutsidePress?: boolean }) {
  const p = useCommandPalette({ items: [], closeOnOutsidePress, id: "palette" });

  return (
    <>
      <button {...p.getTriggerProps()}>Open</button>
      {p.open ? (
        <div data-testid="backdrop" {...p.getBackdropProps()}>
          <div {...p.getContentProps()}>
            <input {...p.getInputProps({ "aria-label": "Search" })} />
          </div>
        </div>
      ) : null}
    </>
  );
}

it("links the trigger to the content and returns focus to it", () => {
  render(<TriggerExample />);
  const trigger = screen.getByRole("button", { name: "Open" });

  expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");
  expect(trigger.getAttribute("aria-expanded")).toBe("false");

  fireEvent.click(trigger);

  expect(trigger.getAttribute("aria-controls")).toBe("palette");
  expect(screen.getByRole("dialog").id).toBe("palette");

  fireEvent.pointerDown(screen.getByTestId("backdrop"));

  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.activeElement).toBe(trigger);
});

it("ignores backdrop presses when closeOnOutsidePress is false", () => {
  render(<TriggerExample closeOnOutsidePress={false} />);

  fireEvent.click(screen.getByRole("button", { name: "Open" }));
  fireEvent.pointerDown(screen.getByTestId("backdrop"));

  expect(screen.getByRole("dialog")).toBeTruthy();
});

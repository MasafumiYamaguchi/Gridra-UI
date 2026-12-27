import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useDropdownMenu } from "./useDropdownMenu";

afterEach(cleanup);

function Menu({
  onSelect = () => {},
  cancel = false,
  disabled = false,
}: {
  onSelect?: (id: string) => void;
  cancel?: boolean;
  disabled?: boolean;
}) {
  const m = useDropdownMenu({
    items: [
      { id: "a", label: "A", onSelect: () => onSelect("a") },
      {
        id: "off",
        label: "Off",
        disabled: true,
        onSelect: () => onSelect("off"),
      },
      { id: "b", label: "B", onSelect: () => onSelect("b") },
    ],
    disabled,
  });

  return (
    <>
      <button
        {...m.getTriggerProps({
          onClick: cancel ? (e) => e.preventDefault() : undefined,
        })}
      >
        Open
      </button>
      {m.open ? (
        <div {...m.getContentProps()}>
          {["a", "off", "b"].map((id) => (
            <button key={id} {...m.getItemProps(id)}>
              {id}
            </button>
          ))}
        </div>
      ) : null}
    </>
  );
}

it("navigates inline items, skips disabled commands and restores focus", () => {
  const action = vi.fn();
  render(<Menu onSelect={action} />);
  const trigger = screen.getByText("Open");

  fireEvent.click(trigger);
  fireEvent.keyDown(screen.getByRole("menu"), { key: "ArrowDown" });

  expect(document.activeElement).toBe(screen.getByText("b"));

  fireEvent.keyDown(screen.getByRole("menu"), { key: "Enter" });

  expect(action).toHaveBeenCalledWith("b");
  expect(screen.queryByRole("menu")).toBeNull();
  expect(document.activeElement).toBe(trigger);
});

it("honors consumer cancellation and disabled triggers", () => {
  const { rerender } = render(<Menu cancel />);

  fireEvent.click(screen.getByText("Open"));

  expect(screen.queryByRole("menu")).toBeNull();

  rerender(<Menu disabled />);
  fireEvent.click(screen.getByText("Open"));

  expect(screen.queryByRole("menu")).toBeNull();
});

import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useNavMenu } from "../index";

afterEach(cleanup);

const items = [
  { id: "a", label: "A" },
  { id: "disabled", label: "Disabled", disabled: true },
  { id: "b", label: "B" },
];

it("activates caller-owned items and moves focus past disabled items", () => {
  function Example() {
    const menu = useNavMenu({ items, defaultValue: "a" });

    return (
      <nav {...menu.getRootProps()}>
        {items.map((item) => (
          <button key={item.id} {...menu.getItemProps(item.id)}>
            {item.label}
          </button>
        ))}
      </nav>
    );
  }
  render(<Example />);
  const firstButton = screen.getByRole("button", { name: "A" });
  firstButton.focus();

  fireEvent.keyDown(firstButton, { key: "ArrowDown" });

  expect(document.activeElement).toBe(
    screen.getByRole("button", { name: "B" }),
  );

  fireEvent.click(screen.getByRole("button", { name: "B" }));

  expect(
    screen.getByRole("button", { name: "B" }).getAttribute("aria-current"),
  ).toBe("page");
});

it("sanitizes invalid controlled ids and ignores disabled actions", () => {
  const onSelect = vi.fn();
  const onValueChange = vi.fn();
  const { result } = renderHook(() =>
    useNavMenu({
      items: items.map((item) => ({ ...item, onSelect })),
      value: "missing",
      onValueChange,
    }),
  );
  act(() => result.current.activate("disabled"));

  expect(onSelect).not.toHaveBeenCalled();

  act(() => result.current.activate("a"));

  expect(onValueChange).toHaveBeenCalledWith("a", undefined);
  expect(result.current.value).toBeUndefined();
});

it("leaves href items to the link without calling onSelect", () => {
  const onSelect = vi.fn();
  const onValueChange = vi.fn();
  function Example() {
    const menu = useNavMenu({
      items: [{ id: "docs", label: "Docs", href: "#docs", onSelect }],
      onValueChange,
    });

    return <a href="#docs" {...menu.getItemProps<HTMLAnchorElement>("docs")}>Docs</a>;
  }
  render(<Example />);

  fireEvent.click(screen.getByRole("link"));

  expect(onSelect).not.toHaveBeenCalled();
  expect(onValueChange).not.toHaveBeenCalled();
});

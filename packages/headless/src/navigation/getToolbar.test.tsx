import { expect, it, vi } from "vitest";
import { getToolbar } from "./getToolbar";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(cleanup);

it("dispatches enabled actions through native buttons", () => {
  const onSelect = vi.fn();
  const toolbar = getToolbar({
    items: [{ id: "save", label: "Save", pressed: true, onSelect }],
  });
  render(
    <div {...toolbar.rootProps}>
      <button {...toolbar.getItemProps("save")}>Save</button>
    </div>,
  );

  fireEvent.click(screen.getByRole("button"));

  expect(onSelect).toHaveBeenCalledOnce();
  expect(screen.getByRole("button").getAttribute("aria-pressed")).toBe("true");
});

it("blocks unknown, disabled and cancelled actions", () => {
  const onSelect = vi.fn();
  const toolbar = getToolbar({
    items: [
      { id: "off", label: "Off", disabled: true, onSelect },
      { id: "on", label: "On", onSelect },
    ],
  });
  render(
    <>
      <button {...toolbar.getItemProps("off")}>Off</button>
      <button {...toolbar.getItemProps("missing")}>Missing</button>
      <button
        {...toolbar.getItemProps("on", { onClick: (e) => e.preventDefault() })}
      >
        On
      </button>
    </>,
  );
  for (const button of screen.getAllByRole("button")) fireEvent.click(button);

  expect(onSelect).not.toHaveBeenCalled();
});

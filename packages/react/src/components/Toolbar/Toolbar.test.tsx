import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createRef } from "react";
import { Toolbar, ToolbarButton } from "./Toolbar";

afterEach(() => {
  cleanup();
});

describe("Toolbar", () => {
  it("routes action clicks through the button component", () => {
    const actions: string[] = [];

    render(
      <Toolbar
        items={[
          { id: "select", label: "Select", pressed: true, onSelect: () => actions.push("select") },
          { id: "pan", label: "Pan", onSelect: () => actions.push("pan") }
        ]}
      />
    );

    const select = screen.getByRole("button", { name: "Select" });
    fireEvent.click(screen.getByRole("button", { name: "Pan" }));

    expect(select.className).toContain("gridra-button");
    expect(select.getAttribute("aria-pressed")).toBe("true");
    expect(actions).toEqual(["pan"]);
  });

  it("passes key context to renderItem and avoids key warnings", () => {
    const contexts: Array<{ key: string }> = [];

    render(
      <Toolbar
        items={[
          { id: "select", label: "Select" },
          { id: "pan", label: "Pan" }
        ]}
        renderItem={(item, context) => {
          contexts.push(context);
          return <button type="button">{item.label}</button>;
        }}
      />
    );

    expect(contexts).toEqual([{ key: "select" }, { key: "pan" }]);
  });

  it("does not route disabled default actions", () => {
    const actions: string[] = [];

    render(
      <Toolbar
        items={[{ disabled: true, id: "delete", label: "Delete", onSelect: () => actions.push("delete") }]}
      />
    );

    const button = screen.getByRole("button", { name: "Delete" }) as HTMLButtonElement;
    fireEvent.click(button);

    expect(button.disabled).toBe(true);
    expect(actions).toEqual([]);
  });

  it("forwards toolbar attributes and renders custom children after items", () => {
    render(
      <Toolbar
        items={[{ id: "select", label: "Select" }]}
        aria-label="Canvas tools"
        className="custom-toolbar"
        data-testid="toolbar"
      >
        <span>Extra</span>
      </Toolbar>,
    );
    const toolbar = screen.getByRole("toolbar", { name: "Canvas tools" });

    expect(toolbar).toBe(screen.getByTestId("toolbar"));
    expect(toolbar.className).toContain("gridra-toolbar");
    expect(toolbar.className).toContain("custom-toolbar");
    expect(Array.from(toolbar.children).map((child) => child.textContent)).toEqual(["Select", "Extra"]);
  });

  it("does not call onSelect while rendering custom items", () => {
    const onSelect = vi.fn();

    render(
      <Toolbar
        items={[{ id: "select", label: "Select", onSelect }]}
        renderItem={(item) => <button type="button">{item.label}</button>}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Select" }));

    expect(onSelect).not.toHaveBeenCalled();
  });

  it("forwards ref from ToolbarButton to the button element", () => {
    const ref = createRef<HTMLButtonElement>();
    render(<ToolbarButton ref={ref}>Ref</ToolbarButton>);

    expect(ref.current).toBe(screen.getByRole("button", { name: "Ref" }));
  });

  it("calls the latest onSelect of an item once", () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = render(
      <Toolbar items={[{ id: "save", label: "Save", onSelect: first }]} />,
    );
    rerender(<Toolbar items={[{ id: "save", label: "Save", onSelect: second }]} />);

    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledOnce();
  });
});

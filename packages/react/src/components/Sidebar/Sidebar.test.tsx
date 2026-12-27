import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Sidebar } from "./Sidebar";

afterEach(() => {
  cleanup();
});

describe("Sidebar", () => {
  it("renders defaults for left open sidebar", () => {
    render(<Sidebar>Content</Sidebar>);
    const sidebar = screen.getByText("Content").closest(".gridra-sidebar") as HTMLElement;
    expect(sidebar.className).toContain("gridra-sidebar--left");
    expect(sidebar.className).toContain("gridra-sidebar--open");
    expect(sidebar.getAttribute("style")).toContain("--gridra-sidebar-width: 280px");
    expect(sidebar.getAttribute("aria-expanded")).toBe("true");
  });

  it("supports controlled open state", () => {
    render(
      <Sidebar open={false} resizable>
        Content
      </Sidebar>,
    );
    const sidebar = screen.getByText("Content").closest(".gridra-sidebar") as HTMLElement;
    expect(sidebar.className).toContain("gridra-sidebar--closed");
    expect(sidebar.getAttribute("style")).toContain("--gridra-sidebar-width: 0px");
    expect(sidebar.getAttribute("aria-expanded")).toBe("false");
  });

  it("uses defaultOpen for uncontrolled initial state", () => {
    render(
      <Sidebar defaultOpen={false}>
        Content
      </Sidebar>,
    );
    const sidebar = screen.getByText("Content").closest(".gridra-sidebar") as HTMLElement;
    expect(sidebar.className).toContain("gridra-sidebar--closed");
  });

  it("toggles open state by hamburger button in uncontrolled mode", () => {
    render(<Sidebar defaultOpen={false}>Content</Sidebar>);
    const sidebar = screen.getByText("Content").closest(".gridra-sidebar") as HTMLElement;
    const button = screen.getByRole("button", { name: "Open sidebar" });

    fireEvent.click(button);
    expect(sidebar.className).toContain("gridra-sidebar--open");
  });

  it("supports toggleSize and clamps numeric values to minimum", () => {
    const { rerender } = render(
      <Sidebar toggleSize={36}>
        Content
      </Sidebar>,
    );
    let sidebar = screen.getByText("Content").closest(".gridra-sidebar") as HTMLElement;
    expect(sidebar.getAttribute("style")).toContain("--gridra-sidebar-toggle-size: 36px");

    rerender(
      <Sidebar toggleSize={12}>
        Content
      </Sidebar>,
    );
    sidebar = screen.getByText("Content").closest(".gridra-sidebar") as HTMLElement;
    expect(sidebar.getAttribute("style")).toContain("--gridra-sidebar-toggle-size: 20px");
  });

  it("applies width and collapsedWidth", () => {
    render(
      <Sidebar collapsedWidth={64} open={false} width={360}>
        Content
      </Sidebar>,
    );
    const sidebar = screen.getByText("Content").closest(".gridra-sidebar") as HTMLElement;
    expect(sidebar.getAttribute("style")).toContain("--gridra-sidebar-width: 64px");
  });

  it("resizes by drag and clamps to min/max", () => {
    render(
      <Sidebar maxWidth={320} minWidth={200} resizable width={260}>
        Content
      </Sidebar>,
    );
    const sidebar = screen.getByText("Content").closest(".gridra-sidebar") as HTMLElement;
    const separator = screen.getByRole("separator");

    fireEvent.mouseDown(separator, { clientX: 100 });
    fireEvent.mouseMove(separator, { clientX: 300 });
    expect(sidebar.getAttribute("style")).toContain("--gridra-sidebar-width: 320px");

    fireEvent.mouseMove(separator, { clientX: -100 });
    expect(sidebar.getAttribute("style")).toContain("--gridra-sidebar-width: 200px");
    fireEvent.mouseUp(separator);
  });

  it("supports keyboard resizing and toggle", () => {
    const onOpenChange = vi.fn();
    render(
      <Sidebar
        defaultOpen={true}
        maxWidth={320}
        minWidth={200}
        onOpenChange={onOpenChange}
        resizable
        width={240}
      >
        Content
      </Sidebar>,
    );
    const sidebar = screen.getByText("Content").closest(".gridra-sidebar") as HTMLElement;
    const separator = screen.getByRole("separator");

    fireEvent.keyDown(separator, { key: "ArrowRight" });
    expect(sidebar.getAttribute("style")).toContain("--gridra-sidebar-width: 248px");

    fireEvent.keyDown(separator, { key: "Home" });
    expect(sidebar.getAttribute("style")).toContain("--gridra-sidebar-width: 200px");

    fireEvent.keyDown(separator, { key: "End" });
    expect(sidebar.getAttribute("style")).toContain("--gridra-sidebar-width: 320px");

    fireEvent.keyDown(separator, { key: "Enter" });
    expect(sidebar.className).toContain("gridra-sidebar--closed");
    expect(onOpenChange).toHaveBeenCalled();
  });
});

it("uses the shared toggle and links it to sidebar content", () => {
  const onOpenChange = vi.fn();
  const { rerender } = render(<Sidebar open={false} onOpenChange={onOpenChange}>Content</Sidebar>);
  const toggle = screen.getByRole("button", { name: "Open sidebar" });
  expect(toggle.classList.contains("gridra-sidebar-toggle")).toBe(true);
  expect(toggle.classList.contains("gridra-sidebar__toggle")).toBe(true);
  expect(document.getElementById(toggle.getAttribute("aria-controls")!)?.textContent).toBe("Content");
  fireEvent.click(toggle);
  expect(onOpenChange).toHaveBeenCalledWith(true, false);
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
  rerender(<Sidebar open onOpenChange={onOpenChange}>Content</Sidebar>);
  expect(toggle.getAttribute("aria-expanded")).toBe("true");
});

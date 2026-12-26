import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Dialog } from "./Dialog";

afterEach(() => {
  cleanup();
});

describe("Dialog", () => {
  it("opens dialog on trigger click via portal", () => {
    render(
      <Dialog title="Test Dialog" content="Dialog body">
        <button type="button">Open</button>
      </Dialog>,
    );
    const trigger = screen.getByRole("button", { name: "Open" });

    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.click(trigger);

    const dialog = screen.getByRole("dialog");

    expect(dialog).toBeDefined();
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(trigger.getAttribute("aria-controls")).toBe(dialog.id);
    expect(dialog.id).not.toBe("");
    expect(screen.getByText("Test Dialog")).toBeDefined();
    expect(screen.getByText("Dialog body")).toBeDefined();
  });

  it("carries standalone portal and theme classes into the portal backdrop", () => {
    render(
      <div className="gridra-theme-light">
        <Dialog title="Themed Dialog" content="Dialog body">
          <button type="button">Open</button>
        </Dialog>
      </div>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Open" }));

    const backdrop = document.querySelector(
      ".gridra-dialog__backdrop",
    ) as HTMLElement;

    expect(backdrop.className).toContain("gridra-portal-root");
    expect(backdrop.classList.contains("gridra-root")).toBe(false);
    expect(backdrop.className).toContain("gridra-theme-light");
  });

  it("renders title and description with correct IDs", () => {
    render(
      <Dialog
        content="Body"
        description="A description"
        open
        title="Title"
      />,
    );
    const dialog = screen.getByRole("dialog");
    const title = screen.getByText("Title");
    const desc = screen.getByText("A description");

    expect(dialog.getAttribute("aria-labelledby")).toBe(title.id);
    expect(dialog.getAttribute("aria-describedby")).toBe(desc.id);
  });

  it("closes on Escape key", () => {
    render(
      <Dialog content="Body" defaultOpen title="Dialog">
        <button type="button">Trigger</button>
      </Dialog>,
    );

    expect(screen.getByRole("dialog")).toBeDefined();

    fireEvent.keyDown(document, { key: "Escape" });

    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("does not close on Escape when closeOnEscape is false", () => {
    render(
      <Dialog closeOnEscape={false} content="Body" open title="Dialog">
        <button type="button">Trigger</button>
      </Dialog>,
    );

    fireEvent.keyDown(document, { key: "Escape" });

    expect(screen.getByRole("dialog")).toBeDefined();
  });

  it("closes on backdrop pointerdown", () => {
    render(
      <Dialog content="Body" defaultOpen title="Dialog">
        <button type="button">Trigger</button>
      </Dialog>,
    );
    const backdrop = document.querySelector(
      ".gridra-dialog__backdrop",
    ) as HTMLElement;

    fireEvent.pointerDown(backdrop);

    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("does not close on pointerdown inside dialog surface", () => {
    render(
      <Dialog content="Body" open title="Dialog">
        <button type="button">Trigger</button>
      </Dialog>,
    );
    const dialog = screen.getByRole("dialog");

    fireEvent.pointerDown(dialog);

    expect(screen.getByRole("dialog")).toBeDefined();
  });

  it("does not close on backdrop when closeOnBackdropPointerDown is false", () => {
    render(
      <Dialog
        closeOnBackdropPointerDown={false}
        content="Body"
        open
        title="Dialog"
      >
        <button type="button">Trigger</button>
      </Dialog>,
    );
    const backdrop = document.querySelector(
      ".gridra-dialog__backdrop",
    ) as HTMLElement;

    fireEvent.pointerDown(backdrop);

    expect(screen.getByRole("dialog")).toBeDefined();
  });

  it("close button closes dialog with correct label", () => {
    render(
      <Dialog
        closeLabel="Dismiss"
        content="Body"
        defaultOpen
        title="Dialog"
      >
        <button type="button">Trigger</button>
      </Dialog>,
    );
    const closeButton = screen.getByRole("button", { name: "Dismiss" });

    expect(closeButton).toBeDefined();

    fireEvent.click(closeButton);

    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("hides close button when showCloseButton is false", () => {
    render(
      <Dialog content="Body" open showCloseButton={false} title="Dialog">
        <button type="button">Trigger</button>
      </Dialog>,
    );

    expect(screen.queryByRole("button", { name: "Close dialog" })).toBeNull();
  });

  it("sets aria-haspopup and aria-expanded on trigger", () => {
    render(
      <Dialog content="Body" title="Dialog">
        <button type="button">Trigger</button>
      </Dialog>,
    );
    const trigger = screen.getByRole("button", { name: "Trigger" });

    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(trigger);

    expect(trigger.getAttribute("aria-expanded")).toBe("true");
  });

  it("supports controlled open state", () => {
    const onOpenChange = vi.fn();
    render(
      <Dialog
        content="Controlled"
        open={false}
        onOpenChange={onOpenChange}
        title="Dialog"
      >
        <button type="button">Trigger</button>
      </Dialog>,
    );
    const trigger = screen.getByRole("button", { name: "Trigger" });

    fireEvent.click(trigger);

    expect(onOpenChange).toHaveBeenCalledWith(true, false);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("composes with existing trigger onClick", () => {
    const existingClick = vi.fn();
    render(
      <Dialog content="Body" title="Dialog">
        <button
          type="button"
          onClick={existingClick as unknown as React.MouseEventHandler}
        >
          Trigger
        </button>
      </Dialog>,
    );
    const trigger = screen.getByRole("button", { name: "Trigger" });

    fireEvent.click(trigger);

    expect(existingClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("dialog")).toBeDefined();
  });

  it("renders with size class", () => {
    render(<Dialog content="Body" open size="lg" title="Dialog" />);
    const dialog = screen.getByRole("dialog");

    expect(dialog.className).toContain("gridra-dialog--lg");
  });

  it("renders without trigger element when children not provided", () => {
    render(<Dialog content="Body" open title="No Trigger Dialog" />);

    expect(screen.getByRole("dialog")).toBeDefined();
    expect(screen.getByText("No Trigger Dialog")).toBeDefined();
  });

  it("respects preventDefault on trigger onClick", () => {
    render(
      <Dialog content="Body" title="Blocked">
        <button onClick={(e) => e.preventDefault()} type="button">
          Open
        </button>
      </Dialog>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Open" }));

    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("does not crash during server render when controlled open", () => {
    expect(() =>
      renderToString(
        <Dialog content="Body" open title="Server Dialog" />,
      ),
    ).not.toThrow();
  });
});

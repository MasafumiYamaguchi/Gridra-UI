import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Popover } from "./Popover";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("Popover", () => {
  it("renders content on trigger click with default placement and size", () => {
    render(
      <Popover trigger={<button type="button">Trigger</button>}>
        Popover content
      </Popover>,
    );
    const trigger = screen.getByRole("button", { name: "Trigger" }) as HTMLElement;
    Object.defineProperty(trigger, "getBoundingClientRect", {
      value: () => ({
        top: 100,
        left: 100,
        width: 80,
        height: 32,
        right: 180,
        bottom: 132,
      }),
      configurable: true,
    });

    expect(screen.queryByText("Popover content")).toBeNull();

    fireEvent.click(trigger);
    const popover = screen.getByText("Popover content");
    expect(popover).toBeDefined();
    expect(popover.className).toContain("gridra-popover--bottom");
    expect(popover.className).toContain("gridra-popover--md");
  });

  it("closes on Escape key", () => {
    render(
      <Popover trigger={<button type="button">Trigger</button>}>
        Popover content
      </Popover>,
    );
    const trigger = screen.getByRole("button", { name: "Trigger" }) as HTMLElement;
    Object.defineProperty(trigger, "getBoundingClientRect", {
      value: () => ({
        top: 100,
        left: 100,
        width: 80,
        height: 32,
        right: 180,
        bottom: 132,
      }),
      configurable: true,
    });

    fireEvent.click(trigger);
    expect(screen.getByText("Popover content")).toBeDefined();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByText("Popover content")).toBeNull();
  });

  it("closes on outside pointerdown", () => {
    render(
      <Popover trigger={<button type="button">Trigger</button>}>
        Popover content
      </Popover>,
    );
    const trigger = screen.getByRole("button", { name: "Trigger" }) as HTMLElement;
    Object.defineProperty(trigger, "getBoundingClientRect", {
      value: () => ({
        top: 100,
        left: 100,
        width: 80,
        height: 32,
        right: 180,
        bottom: 132,
      }),
      configurable: true,
    });

    fireEvent.click(trigger);
    expect(screen.getByText("Popover content")).toBeDefined();

    const outside = document.createElement("div");
    document.body.appendChild(outside);
    fireEvent.pointerDown(outside);
    expect(screen.queryByText("Popover content")).toBeNull();

    outside.remove();
  });

  it("removes document listeners after closing", () => {
    const addSpy = vi.spyOn(document, "addEventListener");
    const removeSpy = vi.spyOn(document, "removeEventListener");

    render(
      <Popover defaultOpen trigger={<button type="button">Trigger</button>}>
        Popover content
      </Popover>,
    );

    const keydownCall = addSpy.mock.calls.find(([type]) => type === "keydown");
    const pointerdownCall = addSpy.mock.calls.find(([type]) => type === "pointerdown");

    expect(keydownCall).toBeDefined();
    expect(pointerdownCall).toBeDefined();

    fireEvent.keyDown(document, { key: "Escape" });

    expect(removeSpy).toHaveBeenCalledWith("keydown", keydownCall![1]);
    expect(removeSpy).toHaveBeenCalledWith("pointerdown", pointerdownCall![1], true);
  });

  it("does not close on pointerdown inside popover content", () => {
    render(
      <Popover trigger={<button type="button">Trigger</button>}>
        <span>Inside</span>
      </Popover>,
    );
    const trigger = screen.getByRole("button", { name: "Trigger" }) as HTMLElement;
    Object.defineProperty(trigger, "getBoundingClientRect", {
      value: () => ({
        top: 100,
        left: 100,
        width: 80,
        height: 32,
        right: 180,
        bottom: 132,
      }),
      configurable: true,
    });

    fireEvent.click(trigger);
    const popover = screen.getByText("Inside");
    fireEvent.pointerDown(popover);
    expect(screen.getByText("Inside")).toBeDefined();
  });

  it("supports controlled open state", () => {
    const onOpenChange = vi.fn();
    render(
      <Popover
        open={false}
        onOpenChange={onOpenChange}
        trigger={<button type="button">Trigger</button>}
      >
        Controlled
      </Popover>,
    );
    const trigger = screen.getByRole("button", { name: "Trigger" }) as HTMLElement;
    Object.defineProperty(trigger, "getBoundingClientRect", {
      value: () => ({
        top: 100,
        left: 100,
        width: 80,
        height: 32,
        right: 180,
        bottom: 132,
      }),
      configurable: true,
    });

    fireEvent.click(trigger);
    expect(onOpenChange).toHaveBeenCalledWith(true, false);
    expect(screen.queryByText("Controlled")).toBeNull();
  });

  it("does not open when disabled", () => {
    render(
      <Popover disabled trigger={<button type="button">Trigger</button>}>
        Disabled
      </Popover>,
    );
    const trigger = screen.getByRole("button", { name: "Trigger" });

    fireEvent.click(trigger);
    expect(screen.queryByText("Disabled")).toBeNull();
  });

  it("sets aria-expanded and aria-controls on trigger", () => {
    render(
      <Popover trigger={<button type="button">Trigger</button>}>
        Accessible
      </Popover>,
    );
    const trigger = screen.getByRole("button", { name: "Trigger" }) as HTMLElement;
    Object.defineProperty(trigger, "getBoundingClientRect", {
      value: () => ({
        top: 100,
        left: 100,
        width: 80,
        height: 32,
        right: 180,
        bottom: 132,
      }),
      configurable: true,
    });

    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(trigger.getAttribute("aria-controls")).toBeNull();

    fireEvent.click(trigger);
    const popover = screen.getByText("Accessible");
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(trigger.getAttribute("aria-controls")).toBe(popover.id);
  });

  it("composes with existing trigger onClick", () => {
    const existingClick = vi.fn();
    render(
      <Popover
        trigger={
          <button type="button" onClick={existingClick as unknown as React.MouseEventHandler}>
            Trigger
          </button>
        }
      >
        Composed
      </Popover>,
    );
    const trigger = screen.getByRole("button", { name: "Trigger" }) as HTMLElement;
    Object.defineProperty(trigger, "getBoundingClientRect", {
      value: () => ({
        top: 100,
        left: 100,
        width: 80,
        height: 32,
        right: 180,
        bottom: 132,
      }),
      configurable: true,
    });

    fireEvent.click(trigger);
    expect(existingClick).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Composed")).toBeDefined();
  });

  it("flips placement when out of viewport", () => {
    render(
      <Popover side="top" trigger={<button type="button">Trigger</button>}>
        Flipped
      </Popover>,
    );
    const trigger = screen.getByRole("button", { name: "Trigger" }) as HTMLElement;
    Object.defineProperty(trigger, "getBoundingClientRect", {
      value: () => ({
        top: 100,
        left: 100,
        width: 80,
        height: 32,
        right: 180,
        bottom: 132,
      }),
      configurable: true,
    });

    fireEvent.click(trigger);
    const popover = screen.getByText("Flipped");
    expect(popover.className).toContain("gridra-popover--top");

    Object.defineProperty(popover, "getBoundingClientRect", {
      value: () => ({
        top: -120,
        left: 100,
        width: 200,
        height: 200,
        right: 300,
        bottom: 80,
      }),
      configurable: true,
    });

    fireEvent(window, new Event("resize"));
    expect(popover.className).toContain("gridra-popover--bottom");
  });

  it("applies size class and maxWidth", () => {
    render(
      <Popover
        size="lg"
        style={{ maxWidth: 400 }}
        trigger={<button type="button">Trigger</button>}
      >
        Sized
      </Popover>,
    );
    const trigger = screen.getByRole("button", { name: "Trigger" }) as HTMLElement;
    Object.defineProperty(trigger, "getBoundingClientRect", {
      value: () => ({
        top: 100,
        left: 100,
        width: 80,
        height: 32,
        right: 180,
        bottom: 132,
      }),
      configurable: true,
    });

    fireEvent.click(trigger);
    const popover = screen.getByText("Sized");
    expect(popover.className).toContain("gridra-popover--lg");
    expect(popover.style.getPropertyValue("--gridra-popover-max-width")).toBe("400px");
  });

  it("respects preventDefault on trigger onClick", () => {
    render(
      <Popover
        trigger={
          <button
            onClick={(e) => e.preventDefault()}
            type="button"
          >
            Trigger
          </button>
        }
      >
        Blocked content
      </Popover>
    );

    const trigger = screen.getByRole("button", { name: "Trigger" }) as HTMLElement;
    fireEvent.click(trigger);
    expect(screen.queryByText("Blocked content")).toBeNull();
  });

  it("inherits a custom theme host theme and updates while open", () => {
    const { rerender } = render(
      <div className="gridra-theme-studio-blue">
        <Popover open trigger={<button type="button">Trigger</button>}>
          Themed popover
        </Popover>
      </div>,
    );

    expect(screen.getByText("Themed popover").className).toContain(
      "gridra-theme-studio-blue",
    );

    rerender(
      <div className="gridra-theme-ember">
        <Popover open trigger={<button type="button">Trigger</button>}>
          Themed popover
        </Popover>
      </div>,
    );

    const popover = screen.getByText("Themed popover");
    expect(popover.className).toContain("gridra-theme-ember");
    expect(popover.className).not.toContain("gridra-theme-studio-blue");
  });

  it("keeps portal themes isolated across multiple theme host instances", () => {
    render(
      <>
        <div className="gridra-theme-midnight">
          <Popover
            open
            trigger={<button type="button">Midnight trigger</button>}
          >
            Midnight popover
          </Popover>
        </div>
        <div className="gridra-theme-forest">
          <Popover open trigger={<button type="button">Forest trigger</button>}>
            Forest popover
          </Popover>
        </div>
      </>,
    );

    expect(screen.getByText("Midnight popover").className).toContain(
      "gridra-theme-midnight",
    );
    expect(screen.getByText("Forest popover").className).toContain(
      "gridra-theme-forest",
    );
  });

  it("keeps the default fallback isolated from another themed root", () => {
    render(
      <>
        <div>
          <Popover
            open
            trigger={<button type="button">Default trigger</button>}
          >
            Default popover
          </Popover>
        </div>
        <div className="gridra-theme-forest">
          <Popover open trigger={<button type="button">Themed trigger</button>}>
            Themed popover
          </Popover>
        </div>
      </>,
    );

    expect(screen.getByText("Default popover").className).not.toContain(
      "gridra-theme-forest",
    );
    expect(screen.getByText("Themed popover").className).toContain(
      "gridra-theme-forest",
    );
  });
});

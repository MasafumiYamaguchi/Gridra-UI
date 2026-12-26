import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SplitPane } from "./SplitPane";

afterEach(() => {
  cleanup();
});

describe("SplitPane", () => {
  it("renders default horizontal split with two panes", () => {
    render(
      <SplitPane>
        <div>Left</div>
        <div>Right</div>
      </SplitPane>,
    );

    const split = screen.getByText("Left").closest(".gridra-split-pane") as HTMLDivElement;
    expect(split.className).toContain("gridra-split-pane--horizontal");
    expect(split.getAttribute("style")).toContain("--gridra-split-pane-size: 50%");
    expect(split.getAttribute("style")).toContain("--gridra-split-pane-size-fr: 50fr");
    expect(split.getAttribute("style")).toContain("--gridra-split-pane-rest-fr: 50fr");
    expect(screen.getByRole("separator")).toBeTruthy();
  });

  it("supports vertical orientation", () => {
    render(
      <SplitPane orientation="vertical">
        <div>Top</div>
        <div>Bottom</div>
      </SplitPane>,
    );

    const split = screen.getByText("Top").closest(".gridra-split-pane") as HTMLDivElement;
    const separator = screen.getByRole("separator");
    expect(split.className).toContain("gridra-split-pane--vertical");
    expect(separator.getAttribute("aria-orientation")).toBe("vertical");
  });

  it("applies controlled size", () => {
    render(
      <SplitPane sizes={[64, 36]}>
        <div>A</div>
        <div>B</div>
      </SplitPane>,
    );

    const split = screen.getByText("A").closest(".gridra-split-pane") as HTMLDivElement;
    expect(split.getAttribute("style")).toContain("--gridra-split-pane-size: 64%");
  });

  it("clamps size by min and max", () => {
    render(
      <SplitPane defaultSizes={[2, 98]} maxSize={80} minSize={20}>
        <div>A</div>
        <div>B</div>
      </SplitPane>,
    );

    const split = screen.getByText("A").closest(".gridra-split-pane") as HTMLDivElement;
    expect(split.getAttribute("style")).toContain("--gridra-split-pane-size: 20%");
  });

  it("updates size by drag and emits onSizesChange", () => {
    const handleSizesChange = vi.fn();
    render(
      <SplitPane defaultSizes={[50, 50]} onSizesChange={handleSizesChange}>
        <div>A</div>
        <div>B</div>
      </SplitPane>,
    );

    const split = screen.getByText("A").closest(".gridra-split-pane") as HTMLDivElement;
    const separator = screen.getByRole("separator") as HTMLDivElement;

    Object.defineProperty(split, "getBoundingClientRect", {
      value: () => ({
        x: 0,
        y: 0,
        left: 0,
        top: 0,
        width: 200,
        height: 100,
        right: 200,
        bottom: 100,
        toJSON: () => ({}),
      }),
    });

    fireEvent.mouseDown(separator, { clientX: 120 });
    fireEvent.mouseMove(separator, { clientX: 140 });

    expect(handleSizesChange).toHaveBeenCalled();
    const style = split.getAttribute("style") ?? "";
    expect(style).toContain("--gridra-split-pane-size: 70%");
  });

  it("ignores pointer movement before dragging starts", () => {
    const handleSizesChange = vi.fn();
    render(
      <SplitPane defaultSizes={[50, 50]} onSizesChange={handleSizesChange}>
        <div>A</div>
        <div>B</div>
      </SplitPane>,
    );

    const split = screen.getByText("A").closest(".gridra-split-pane") as HTMLDivElement;
    const separator = screen.getByRole("separator") as HTMLDivElement;

    Object.defineProperty(split, "getBoundingClientRect", {
      value: () => ({
        x: 0,
        y: 0,
        left: 0,
        top: 0,
        width: 200,
        height: 100,
        right: 200,
        bottom: 100,
        toJSON: () => ({}),
      }),
    });

    fireEvent.mouseMove(separator, { clientX: 160 });

    expect(handleSizesChange).not.toHaveBeenCalled();
    expect(split.getAttribute("style")).toContain("--gridra-split-pane-size: 50%");
  });

  it("ignores drag math when the container has no measurable size", () => {
    const handleSizesChange = vi.fn();
    render(
      <SplitPane defaultSizes={[50, 50]} onSizesChange={handleSizesChange}>
        <div>A</div>
        <div>B</div>
      </SplitPane>,
    );

    const split = screen.getByText("A").closest(".gridra-split-pane") as HTMLDivElement;
    const separator = screen.getByRole("separator") as HTMLDivElement;

    Object.defineProperty(split, "getBoundingClientRect", {
      value: () => ({
        x: 0,
        y: 0,
        left: 0,
        top: 0,
        width: 0,
        height: 100,
        right: 0,
        bottom: 100,
        toJSON: () => ({}),
      }),
    });

    fireEvent.mouseDown(separator, { clientX: 10 });
    fireEvent.mouseMove(separator, { clientX: 20 });

    expect(handleSizesChange).not.toHaveBeenCalled();
    expect(split.getAttribute("style")).toContain("--gridra-split-pane-size: 50%");
  });

  it("updates size with keyboard arrows and Home/End", () => {
    const handleSizesChange = vi.fn();
    render(
      <SplitPane defaultSizes={[50, 50]} maxSize={90} minSize={10} onSizesChange={handleSizesChange}>
        <div>A</div>
        <div>B</div>
      </SplitPane>,
    );

    const split = screen.getByText("A").closest(".gridra-split-pane") as HTMLDivElement;
    const separator = screen.getByRole("separator") as HTMLDivElement;

    fireEvent.keyDown(separator, { key: "ArrowRight" });
    expect(split.getAttribute("style")).toContain("--gridra-split-pane-size: 52%");

    fireEvent.keyDown(separator, { key: "Home" });
    expect(split.getAttribute("style")).toContain("--gridra-split-pane-size: 10%");

    fireEvent.keyDown(separator, { key: "End" });
    expect(split.getAttribute("style")).toContain("--gridra-split-pane-size: 90%");
    expect(handleSizesChange).toHaveBeenCalled();
  });

  it("renders three panes with two separators", () => {
    render(
      <SplitPane defaultSizes={[20, 50, 30]}>
        <div>A</div>
        <div>B</div>
        <div>C</div>
      </SplitPane>,
    );

    const split = screen.getByText("A").closest(".gridra-split-pane") as HTMLDivElement;
    expect(split.className).toContain("gridra-split-pane--three");
    expect(screen.getAllByRole("separator")).toHaveLength(2);
    const style = split.getAttribute("style") ?? "";
    expect(style).toContain("--gridra-split-pane-size-a: 20%");
    expect(style).toContain("--gridra-split-pane-size-b: 50%");
    expect(style).toContain("--gridra-split-pane-size-c: 30%");
    expect(style).toContain("--gridra-split-pane-size-a-fr: 20fr");
    expect(style).toContain("--gridra-split-pane-size-b-fr: 50fr");
    expect(style).toContain("--gridra-split-pane-size-c-fr: 30fr");
  });

  it("applies controlled sizes in three-pane mode", () => {
    render(
      <SplitPane sizes={[25, 35, 40]}>
        <div>A</div>
        <div>B</div>
        <div>C</div>
      </SplitPane>,
    );
    const split = screen.getByText("A").closest(".gridra-split-pane") as HTMLDivElement;
    const style = split.getAttribute("style") ?? "";
    expect(style).toContain("--gridra-split-pane-size-a: 25%");
    expect(style).toContain("--gridra-split-pane-size-b: 35%");
    expect(style).toContain("--gridra-split-pane-size-c: 40%");
  });

  it("keeps skewed three-pane defaults within minSize", () => {
    render(
      <SplitPane defaultSizes={[98, 1, 1]} maxSize={90} minSize={10}>
        <div>A</div>
        <div>B</div>
        <div>C</div>
      </SplitPane>,
    );

    // separatorの値は先頭からの累積なので、[80, 10, 10]なら80と90になる。
    expect(
      screen
        .getAllByRole("separator")
        .map((separator) => separator.getAttribute("aria-valuenow")),
    ).toEqual(["80", "90"]);
  });

  it("updates adjacent panes through first separator drag in three-pane mode", () => {
    const handleSizesChange = vi.fn();
    render(
      <SplitPane defaultSizes={[30, 40, 30]} onSizesChange={handleSizesChange}>
        <div>A</div>
        <div>B</div>
        <div>C</div>
      </SplitPane>,
    );

    const split = screen.getByText("A").closest(".gridra-split-pane") as HTMLDivElement;
    const firstSeparator = screen.getAllByRole("separator")[0] as HTMLDivElement;
    Object.defineProperty(split, "getBoundingClientRect", {
      value: () => ({
        x: 0,
        y: 0,
        left: 0,
        top: 0,
        width: 200,
        height: 100,
        right: 200,
        bottom: 100,
        toJSON: () => ({}),
      }),
    });

    fireEvent.mouseDown(firstSeparator, { clientX: 80 });
    fireEvent.mouseMove(firstSeparator, { clientX: 100 });

    expect(handleSizesChange).toHaveBeenCalled();
    const style = split.getAttribute("style") ?? "";
    expect(style).toContain("--gridra-split-pane-size-a: 50%");
    expect(style).toContain("--gridra-split-pane-size-b: 20%");
    expect(style).toContain("--gridra-split-pane-size-c: 30%");
  });

  it("sanitizes NaN minSize and maxSize to safe defaults", () => {
    const { container } = render(
      <SplitPane minSize={NaN} maxSize={NaN} defaultSizes={[NaN, NaN]}>
        <div>A</div>
        <div>B</div>
      </SplitPane>
    );
    const style = (container.firstElementChild as HTMLElement).style;
    expect(style.getPropertyValue("--gridra-split-pane-size")).not.toBe("NaN%");
  });

  it("sanitizes Infinity minSize and defaultSizes", () => {
    const { container } = render(
      <SplitPane minSize={Infinity} defaultSizes={[Infinity, Infinity]}>
        <div>A</div>
        <div>B</div>
      </SplitPane>
    );
    const style = (container.firstElementChild as HTMLElement).style;
    expect(style.getPropertyValue("--gridra-split-pane-size")).not.toBe("Infinity%");
  });

  it("keeps keyboard resizing finite when constraints are invalid", () => {
    const handleSizesChange = vi.fn();
    render(
      <SplitPane minSize={Infinity} maxSize={NaN} defaultSizes={[50, 50]} onSizesChange={handleSizesChange}>
        <div>A</div>
        <div>B</div>
      </SplitPane>,
    );

    const separator = screen.getByRole("separator") as HTMLDivElement;
    fireEvent.keyDown(separator, { key: "Home" });
    fireEvent.keyDown(separator, { key: "End" });
    fireEvent.keyDown(separator, { key: "ArrowRight" });

    for (const [next] of handleSizesChange.mock.calls) {
      expect((next as number[]).every(Number.isFinite)).toBe(true);
    }
  });
});

describe("SplitPane resize contracts", () => {
  it("keeps the third pane stable and suppresses repeated boundary callbacks", () => {
    const onSizesChange = vi.fn();
    render(<SplitPane defaultSizes={[30, 40, 30]} onSizesChange={onSizesChange}>
      <div>A</div><div>B</div><div>C</div>
    </SplitPane>);
    const [first, second] = screen.getAllByRole("separator");
    first.focus();
    fireEvent.keyDown(first, { key: "End" });
    expect(onSizesChange).toHaveBeenLastCalledWith([60, 10, 30], [30, 40, 30]);
    fireEvent.keyDown(first, { key: "End" });
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(onSizesChange).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(first);
    fireEvent.keyDown(second, { key: "ArrowRight" });
    expect(onSizesChange).toHaveBeenLastCalledWith([60, 12, 28], [60, 10, 30]);
  });

  it("keeps controlled sizes unchanged until the owner accepts the update", () => {
    const onSizesChange = vi.fn();
    const panes = [<div key="a">A</div>, <div key="b">B</div>, <div key="c">C</div>];
    const { rerender } = render(<SplitPane sizes={[30, 40, 30]} onSizesChange={onSizesChange}>{panes}</SplitPane>);
    fireEvent.keyDown(screen.getAllByRole("separator")[0], { key: "ArrowRight" });
    expect(onSizesChange).toHaveBeenLastCalledWith([32, 38, 30], [30, 40, 30]);
    expect(screen.getAllByRole("separator")[0].getAttribute("aria-valuenow")).toBe("30");
    rerender(<SplitPane sizes={[32, 38, 30]} onSizesChange={onSizesChange}>{panes}</SplitPane>);
    expect(screen.getAllByRole("separator")[0].getAttribute("aria-valuenow")).toBe("32");
  });

  it.each(["pointerCancel", "lostPointerCapture", "pointerUp"] as const)("stops resizing after %s and allows a new drag", (endEvent) => {
    const onSizesChange = vi.fn();
    const { container } = render(<SplitPane onSizesChange={onSizesChange}><div>A</div><div>B</div></SplitPane>);
    const split = container.firstElementChild as HTMLElement;
    vi.spyOn(split, "getBoundingClientRect").mockReturnValue({ left: 0, top: 0, width: 200, height: 100 } as DOMRect);
    const separator = screen.getByRole("separator");
    fireEvent.mouseDown(separator, { clientX: 120 });
    fireEvent[endEvent](separator);
    fireEvent.mouseMove(separator, { clientX: 160 });
    expect(onSizesChange).toHaveBeenCalledTimes(1);
    expect(separator.getAttribute("aria-valuenow")).toBe("60");
    fireEvent.mouseDown(separator, { clientX: 140 });
    expect(onSizesChange).toHaveBeenLastCalledWith([70, 30], [60, 40]);
  });

  it("respects consumer keyboard cancellation", () => {
    const onSizesChange = vi.fn();
    render(<SplitPane onKeyDown={(event) => event.preventDefault()} onSizesChange={onSizesChange}><div>A</div><div>B</div></SplitPane>);
    fireEvent.keyDown(screen.getByRole("separator"), { key: "ArrowRight" });
    expect(onSizesChange).not.toHaveBeenCalled();
  });
});

describe("SplitPane two-pane sizes", () => {
  const panes = [<div key="a">A</div>, <div key="b">B</div>];
  const valueNow = () => screen.getByRole("separator").getAttribute("aria-valuenow");

  it("keeps controlled arrays until the owner accepts them and reports next and previous", () => {
    const onSizesChange = vi.fn();
    const { rerender } = render(<SplitPane sizes={[60, 40]} onSizesChange={onSizesChange}>{panes}</SplitPane>);
    fireEvent.keyDown(screen.getByRole("separator"), { key: "ArrowRight" });
    expect(onSizesChange).toHaveBeenLastCalledWith([62, 38], [60, 40]);
    expect(valueNow()).toBe("60");
    rerender(<SplitPane sizes={[62, 38]} onSizesChange={onSizesChange}>{panes}</SplitPane>);
    expect(valueNow()).toBe("62");
  });

  it("updates uncontrolled arrays", () => {
    const onSizesChange = vi.fn();
    render(<SplitPane defaultSizes={[60, 40]} onSizesChange={onSizesChange}>{panes}</SplitPane>);
    fireEvent.keyDown(screen.getByRole("separator"), { key: "ArrowLeft" });
    fireEvent.keyDown(screen.getByRole("separator"), { key: "ArrowLeft" });
    expect(onSizesChange).toHaveBeenLastCalledWith([56, 44], [58, 42]);
    expect(valueNow()).toBe("56");
  });

  it("applies min and max to the first pane only", () => {
    const { container } = render(<SplitPane minSize={20} maxSize={40}>{panes}</SplitPane>);
    fireEvent.keyDown(screen.getByRole("separator"), { key: "End" });
    expect(valueNow()).toBe("40");
    const style = (container.firstElementChild as HTMLElement).style;
    expect(style.getPropertyValue("--gridra-split-pane-rest-fr")).toBe("60fr");
  });

  it("uses the default sizes again when the pane count changes", () => {
    const three = [...panes, <div key="c">C</div>];
    const { container, rerender } = render(<SplitPane>{panes}</SplitPane>);
    const style = () => (container.firstElementChild as HTMLElement).getAttribute("style") ?? "";
    fireEvent.keyDown(screen.getByRole("separator"), { key: "ArrowRight" });
    rerender(<SplitPane>{three}</SplitPane>);
    expect(style()).toContain("--gridra-split-pane-size-a: 30%");
    expect(style()).toContain("--gridra-split-pane-size-c: 30%");
    expect(style()).not.toContain("undefined");
    fireEvent.keyDown(screen.getAllByRole("separator")[0], { key: "ArrowRight" });
    rerender(<SplitPane>{panes}</SplitPane>);
    expect(screen.getAllByRole("separator")).toHaveLength(1);
    expect(style()).toContain("--gridra-split-pane-size: 50%");
    expect(style()).not.toContain("undefined");
  });
});

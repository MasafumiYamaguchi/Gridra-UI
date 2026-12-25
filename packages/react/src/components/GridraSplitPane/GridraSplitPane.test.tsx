import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GridraSplitPane } from "./GridraSplitPane";

afterEach(() => {
  cleanup();
});

describe("GridraSplitPane", () => {
  it("renders default horizontal split with two panes", () => {
    render(
      <GridraSplitPane>
        <div>Left</div>
        <div>Right</div>
      </GridraSplitPane>,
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
      <GridraSplitPane orientation="vertical">
        <div>Top</div>
        <div>Bottom</div>
      </GridraSplitPane>,
    );

    const split = screen.getByText("Top").closest(".gridra-split-pane") as HTMLDivElement;
    const separator = screen.getByRole("separator");
    expect(split.className).toContain("gridra-split-pane--vertical");
    expect(separator.getAttribute("aria-orientation")).toBe("vertical");
  });

  it("applies controlled size", () => {
    render(
      <GridraSplitPane size={64}>
        <div>A</div>
        <div>B</div>
      </GridraSplitPane>,
    );

    const split = screen.getByText("A").closest(".gridra-split-pane") as HTMLDivElement;
    expect(split.getAttribute("style")).toContain("--gridra-split-pane-size: 64%");
  });

  it("clamps size by min and max", () => {
    render(
      <GridraSplitPane defaultSize={2} maxSize={80} minSize={20}>
        <div>A</div>
        <div>B</div>
      </GridraSplitPane>,
    );

    const split = screen.getByText("A").closest(".gridra-split-pane") as HTMLDivElement;
    expect(split.getAttribute("style")).toContain("--gridra-split-pane-size: 20%");
  });

  it("updates size by drag and emits onSizeChange", () => {
    const handleSizeChange = vi.fn();
    render(
      <GridraSplitPane defaultSize={50} onSizeChange={handleSizeChange}>
        <div>A</div>
        <div>B</div>
      </GridraSplitPane>,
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

    expect(handleSizeChange).toHaveBeenCalled();
    const style = split.getAttribute("style") ?? "";
    expect(style).toContain("--gridra-split-pane-size: 70%");
  });

  it("ignores pointer movement before dragging starts", () => {
    const handleSizeChange = vi.fn();
    render(
      <GridraSplitPane defaultSize={50} onSizeChange={handleSizeChange}>
        <div>A</div>
        <div>B</div>
      </GridraSplitPane>,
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

    expect(handleSizeChange).not.toHaveBeenCalled();
    expect(split.getAttribute("style")).toContain("--gridra-split-pane-size: 50%");
  });

  it("ignores drag math when the container has no measurable size", () => {
    const handleSizeChange = vi.fn();
    render(
      <GridraSplitPane defaultSize={50} onSizeChange={handleSizeChange}>
        <div>A</div>
        <div>B</div>
      </GridraSplitPane>,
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

    expect(handleSizeChange).not.toHaveBeenCalled();
    expect(split.getAttribute("style")).toContain("--gridra-split-pane-size: 50%");
  });

  it("updates size with keyboard arrows and Home/End", () => {
    const handleSizeChange = vi.fn();
    render(
      <GridraSplitPane defaultSize={50} maxSize={90} minSize={10} onSizeChange={handleSizeChange}>
        <div>A</div>
        <div>B</div>
      </GridraSplitPane>,
    );

    const split = screen.getByText("A").closest(".gridra-split-pane") as HTMLDivElement;
    const separator = screen.getByRole("separator") as HTMLDivElement;

    fireEvent.keyDown(separator, { key: "ArrowRight" });
    expect(split.getAttribute("style")).toContain("--gridra-split-pane-size: 52%");

    fireEvent.keyDown(separator, { key: "Home" });
    expect(split.getAttribute("style")).toContain("--gridra-split-pane-size: 10%");

    fireEvent.keyDown(separator, { key: "End" });
    expect(split.getAttribute("style")).toContain("--gridra-split-pane-size: 90%");
    expect(handleSizeChange).toHaveBeenCalled();
  });

  it("renders three panes with two separators", () => {
    render(
      <GridraSplitPane defaultSizes={[20, 50, 30]}>
        <div>A</div>
        <div>B</div>
        <div>C</div>
      </GridraSplitPane>,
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
      <GridraSplitPane sizes={[25, 35, 40]}>
        <div>A</div>
        <div>B</div>
        <div>C</div>
      </GridraSplitPane>,
    );
    const split = screen.getByText("A").closest(".gridra-split-pane") as HTMLDivElement;
    const style = split.getAttribute("style") ?? "";
    expect(style).toContain("--gridra-split-pane-size-a: 25%");
    expect(style).toContain("--gridra-split-pane-size-b: 35%");
    expect(style).toContain("--gridra-split-pane-size-c: 40%");
  });

  it("keeps skewed three-pane defaults within minSize", () => {
    render(
      <GridraSplitPane defaultSizes={[98, 1, 1]} maxSize={90} minSize={10}>
        <div>A</div>
        <div>B</div>
        <div>C</div>
      </GridraSplitPane>,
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
      <GridraSplitPane defaultSizes={[30, 40, 30]} onSizesChange={handleSizesChange}>
        <div>A</div>
        <div>B</div>
        <div>C</div>
      </GridraSplitPane>,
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
      <GridraSplitPane minSize={NaN} maxSize={NaN} defaultSize={NaN}>
        <div>A</div>
        <div>B</div>
      </GridraSplitPane>
    );
    const style = (container.firstElementChild as HTMLElement).style;
    expect(style.getPropertyValue("--gridra-split-pane-size")).not.toBe("NaN%");
  });

  it("sanitizes Infinity minSize and defaultSize", () => {
    const { container } = render(
      <GridraSplitPane minSize={Infinity} defaultSize={Infinity}>
        <div>A</div>
        <div>B</div>
      </GridraSplitPane>
    );
    const style = (container.firstElementChild as HTMLElement).style;
    expect(style.getPropertyValue("--gridra-split-pane-size")).not.toBe("Infinity%");
  });

  it("keeps keyboard resizing finite when constraints are invalid", () => {
    const handleSizeChange = vi.fn();
    render(
      <GridraSplitPane minSize={Infinity} maxSize={NaN} defaultSize={50} onSizeChange={handleSizeChange}>
        <div>A</div>
        <div>B</div>
      </GridraSplitPane>,
    );

    const separator = screen.getByRole("separator") as HTMLDivElement;
    fireEvent.keyDown(separator, { key: "Home" });
    fireEvent.keyDown(separator, { key: "End" });
    fireEvent.keyDown(separator, { key: "ArrowRight" });

    for (const [next] of handleSizeChange.mock.calls) {
      expect(Number.isFinite(next)).toBe(true);
    }
  });
});

describe("GridraSplitPane resize contracts", () => {
  it("keeps the third pane stable and suppresses repeated boundary callbacks", () => {
    const onSizesChange = vi.fn();
    render(<GridraSplitPane defaultSizes={[30, 40, 30]} onSizesChange={onSizesChange}>
      <div>A</div><div>B</div><div>C</div>
    </GridraSplitPane>);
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
    const { rerender } = render(<GridraSplitPane sizes={[30, 40, 30]} onSizesChange={onSizesChange}>{panes}</GridraSplitPane>);
    fireEvent.keyDown(screen.getAllByRole("separator")[0], { key: "ArrowRight" });
    expect(onSizesChange).toHaveBeenLastCalledWith([32, 38, 30], [30, 40, 30]);
    expect(screen.getAllByRole("separator")[0].getAttribute("aria-valuenow")).toBe("30");
    rerender(<GridraSplitPane sizes={[32, 38, 30]} onSizesChange={onSizesChange}>{panes}</GridraSplitPane>);
    expect(screen.getAllByRole("separator")[0].getAttribute("aria-valuenow")).toBe("32");
  });

  it.each(["pointerCancel", "lostPointerCapture", "pointerUp"] as const)("stops resizing after %s and allows a new drag", (endEvent) => {
    const onSizeChange = vi.fn();
    const { container } = render(<GridraSplitPane onSizeChange={onSizeChange}><div>A</div><div>B</div></GridraSplitPane>);
    const split = container.firstElementChild as HTMLElement;
    vi.spyOn(split, "getBoundingClientRect").mockReturnValue({ left: 0, top: 0, width: 200, height: 100 } as DOMRect);
    const separator = screen.getByRole("separator");
    fireEvent.mouseDown(separator, { clientX: 120 });
    fireEvent[endEvent](separator);
    fireEvent.mouseMove(separator, { clientX: 160 });
    expect(onSizeChange).toHaveBeenCalledTimes(1);
    expect(separator.getAttribute("aria-valuenow")).toBe("60");
    fireEvent.mouseDown(separator, { clientX: 140 });
    expect(onSizeChange).toHaveBeenLastCalledWith(70, 60);
  });

  it("respects consumer keyboard cancellation", () => {
    const onSizeChange = vi.fn();
    render(<GridraSplitPane onKeyDown={(event) => event.preventDefault()} onSizeChange={onSizeChange}><div>A</div><div>B</div></GridraSplitPane>);
    fireEvent.keyDown(screen.getByRole("separator"), { key: "ArrowRight" });
    expect(onSizeChange).not.toHaveBeenCalled();
  });
});

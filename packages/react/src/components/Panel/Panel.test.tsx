import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Panel } from "./Panel";

afterEach(() => {
  cleanup();
});

describe("Panel", () => {
  it("renders title, actions, children, and forwarded attributes", () => {
    render(
      <Panel
        aria-label="Inspector"
        className="custom-panel"
        data-testid="panel"
        title="Details"
        actions={<button type="button">Close</button>}
      >
        Body content
      </Panel>
    );
    const panel = screen.getByTestId("panel");

    expect(panel.tagName).toBe("ASIDE");
    expect(panel.className).toContain("gridra-panel");
    expect(panel.className).toContain("custom-panel");
    expect(screen.getByRole("heading", { name: "Details", level: 2 }).className).toContain(
      "gridra-panel__title"
    );
    expect(screen.getByRole("button", { name: "Close" }).parentElement?.className).toBe(
      "gridra-panel__actions"
    );
    expect(screen.getByText("Body content").className).toContain("gridra-panel__body");
  });

  it("omits the header wrapper when no title or actions are provided", () => {
    render(
      <Panel data-testid="panel">
        Plain body
      </Panel>
    );
    const panel = screen.getByTestId("panel");

    expect(panel.querySelector(".gridra-panel__header")).toBeNull();
    expect(screen.getByText("Plain body").className).toContain("gridra-panel__body");
  });

  it("renders actions without forcing a heading", () => {
    render(
      <Panel actions={<button type="button">Close</button>}>
        Body
      </Panel>,
    );

    expect(screen.getByRole("button", { name: "Close" })).toBeTruthy();
    expect(screen.queryByRole("heading")).toBeNull();
  });
});

describe("Panel heading", () => {
  it("renders the title as a h2 unless headingLevel is given", () => {
    const { container, rerender } = render(<Panel title="Tools">Body</Panel>);
    const title = () => container.querySelector(".gridra-panel__title")!;

    expect(title().tagName).toBe("H2");

    for (const level of [1, 2, 3, 4, 5, 6] as const) {
      rerender(<Panel headingLevel={level} title="Tools">Body</Panel>);
      expect(title().tagName).toBe(`H${level}`);
      expect(screen.getByRole("heading", { level })).toBe(title());
      expect(title().className).toBe("gridra-panel__title");
    }
  });

  it("accepts ReactNode titles", () => {
    render(<Panel title={<em>Rich title</em>} />);

    expect(screen.getByText("Rich title").parentElement?.className).toBe("gridra-panel__title");
  });
});

describe("Panel actions", () => {
  it("keeps several actions together in one wrapper", () => {
    render(
      <Panel title="Tools" actions={<><button type="button">A</button><button type="button">B</button></>} />,
    );
    const wrapper = screen.getByRole("button", { name: "A" }).parentElement!;

    expect(wrapper.className).toBe("gridra-panel__actions");
    expect(screen.getByRole("button", { name: "B" }).parentElement).toBe(wrapper);
  });
});

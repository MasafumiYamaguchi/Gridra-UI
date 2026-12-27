import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createRef } from "react";
import { Card } from "./Card";

afterEach(() => {
  cleanup();
});

describe("Card", () => {
  it("renders display slots with default classes", () => {
    render(
      <Card description="Card description" footer="Footer" title="Card title">
        Body
      </Card>
    );
    const card = screen.getByText("Card title").closest(".gridra-card");

    expect(card).not.toBeNull();
    expect(card?.className).toContain("gridra-card--surface");
    expect(card?.className).toContain("gridra-card--padding-md");
    expect(screen.getByText("Card description").className).toContain("gridra-card__description");
    expect(screen.getByText("Body").className).toContain("gridra-card__body");
    expect(screen.getByText("Footer").className).toContain("gridra-card__footer");
  });

  it("supports className, data, aria, style, surface, padding, media, and actions", () => {
    render(
      <Card
        actions={<span>Action slot</span>}
        aria-label="Card shell"
        className="custom-card"
        data-testid="card"
        media={<img alt="Preview" src="/preview.png" />}
        padding="lg"
        style={{ width: 320 }}
        surface="raised"
      >
        Content
      </Card>
    );
    const card = screen.getByTestId("card");

    expect(card.getAttribute("aria-label")).toBe("Card shell");
    expect(card.className).toContain("custom-card");
    expect(card.className).toContain("gridra-card--raised");
    expect(card.className).toContain("gridra-card--padding-lg");
    expect(card.className).toContain("gridra-card--with-media");
    expect((card as HTMLElement).style.width).toBe("320px");
    expect(screen.getByAltText("Preview").closest(".gridra-card__media")).not.toBeNull();
    expect(screen.getByText("Action slot").closest(".gridra-card__actions")).not.toBeNull();
  });

  it("does not add button or status semantics by default", () => {
    render(<Card>Passive card</Card>);

    expect(screen.getByText("Passive card").closest(".gridra-card")?.getAttribute("role")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("renders numeric zero children as body content", () => {
    render(<Card>{0}</Card>);

    expect(screen.getByText("0").className).toContain("gridra-card__body");
  });

  it("omits optional slot wrappers when their content is absent", () => {
    render(<Card data-testid="card" />);
    const card = screen.getByTestId("card");

    expect(card.querySelector(".gridra-card__media")).toBeNull();
    expect(card.querySelector(".gridra-card__header")).toBeNull();
    expect(card.querySelector(".gridra-card__body")).toBeNull();
    expect(card.querySelector(".gridra-card__footer")).toBeNull();
  });

  it("keeps header structure when only actions are provided", () => {
    render(<Card actions={<button type="button">Edit</button>} data-testid="card" />);
    const card = screen.getByTestId("card");

    expect(card.querySelector(".gridra-card__header")).not.toBeNull();
    expect(card.querySelector(".gridra-card__heading")).toBeNull();
    expect(screen.getByRole("button", { name: "Edit" }).closest(".gridra-card__actions")).not.toBeNull();
  });

  it("forwards ref to the root div", () => {
    const ref = createRef<HTMLDivElement>();
    render(<Card data-testid="ref" ref={ref}>Body</Card>);

    expect(ref.current).toBe(screen.getByTestId("ref"));
  });
});

describe("Card heading", () => {
  it("renders the title as a div unless headingLevel is given", () => {
    const { container, rerender } = render(<Card title="Pipeline" />);
    const title = () => container.querySelector(".gridra-card__heading")!;

    expect(title().tagName).toBe("DIV");

    for (const level of [1, 2, 3, 4, 5, 6] as const) {
      rerender(<Card headingLevel={level} title="Pipeline" />);
      expect(title().tagName).toBe(`H${level}`);
      expect(screen.getByRole("heading", { level })).toBe(title());
      expect(title().className).toBe("gridra-card__heading");
    }
  });

  it("accepts ReactNode titles", () => {
    render(<Card title={<em>Rich title</em>} />);

    expect(screen.getByText("Rich title").parentElement?.className).toBe("gridra-card__heading");
  });
});

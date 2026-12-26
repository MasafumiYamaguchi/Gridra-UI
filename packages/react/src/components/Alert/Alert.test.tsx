import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Alert } from "./Alert";

afterEach(() => {
  cleanup();
});

describe("Alert", () => {
  it("renders the default info status contract", () => {
    render(<Alert>Connection saved.</Alert>);
    const alert = screen.getByRole("status");

    expect(alert.className).toContain("gridra-alert");
    expect(alert.className).toContain("gridra-alert--info");
    expect(alert.textContent).toContain("Connection saved.");
  });

  it("uses alert semantics for danger tone", () => {
    render(<Alert tone="danger">Connection failed.</Alert>);
    const alert = screen.getByRole("alert");

    expect(alert.className).toContain("gridra-alert--danger");
  });

  it("lets an explicit role override the default tone role", () => {
    render(
      <Alert role="note" tone="danger">
        Destructive action disabled.
      </Alert>
    );

    expect(screen.getByRole("note").className).toContain("gridra-alert--danger");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("renders heading, icon, action, and body slots", () => {
    render(
      <Alert
        actions={<button type="button">Retry</button>}
        title="Sync interrupted"
        icon={<span data-testid="alert-icon">!</span>}
      >
        Check the source node and retry.
      </Alert>
    );
    const alert = screen.getByRole("status");

    expect(screen.getByText("Sync interrupted")).toBeTruthy();
    expect(screen.getByText("Check the source node and retry.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Retry" })).toBeTruthy();
    expect(screen.getByTestId("alert-icon")).toBeTruthy();
    expect(alert.querySelector(".gridra-alert__icon")?.getAttribute("aria-hidden")).toBe("true");
    expect(alert.className).toContain("gridra-alert--with-icon");
    expect(alert.className).toContain("gridra-alert--with-action");
  });

  it("passes through className, data attributes, and aria attributes", () => {
    render(
      <Alert
        aria-label="Canvas warning"
        className="custom-alert"
        data-testid="alert"
        tone="warning"
      >
        Snap guide unavailable.
      </Alert>
    );
    const alert = screen.getByTestId("alert");

    expect(alert.getAttribute("aria-label")).toBe("Canvas warning");
    expect(alert.className).toContain("gridra-alert--warning");
    expect(alert.className).toContain("custom-alert");
  });
});

describe("Alert heading", () => {
  it("renders the title as a div unless headingLevel is given", () => {
    const { container, rerender } = render(<Alert title="Sync" />);
    const title = () => container.querySelector(".gridra-alert__heading")!;

    expect(title().tagName).toBe("DIV");

    for (const level of [1, 2, 3, 4, 5, 6] as const) {
      rerender(<Alert headingLevel={level} title="Sync" />);
      expect(title().tagName).toBe(`H${level}`);
      expect(screen.getByRole("heading", { level })).toBe(title());
      expect(title().className).toBe("gridra-alert__heading");
    }
  });

  it("accepts ReactNode titles", () => {
    render(<Alert title={<em>Rich title</em>} />);

    expect(screen.getByText("Rich title").parentElement?.className).toBe("gridra-alert__heading");
  });
});

describe("Alert tones", () => {
  it.each(["neutral", "accent", "info", "success", "warning", "danger"] as const)("applies the %s tone class and role", (tone) => {
    const { container } = render(<Alert tone={tone}>Message</Alert>);
    const alert = container.firstElementChild!;

    expect(alert.className).toContain(`gridra-alert--${tone}`);
    expect(alert.getAttribute("role")).toBe(tone === "warning" || tone === "danger" ? "alert" : "status");
  });
});

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Spinner } from "./Spinner";

afterEach(() => {
  cleanup();
});

describe("Spinner", () => {
  it("renders the default status contract", () => {
    render(<Spinner />);
    const spinner = screen.getByRole("status", { name: "Loading" });

    expect(spinner.className).toContain("gridra-spinner");
    expect(spinner.className).toContain("gridra-spinner--md");
    expect(spinner.className).toContain("gridra-spinner--neutral");
    expect(spinner.className).toContain("gridra-spinner--normal");
    expect(spinner.querySelector(".gridra-spinner__track")?.getAttribute("aria-hidden")).toBe("true");
  });

  it("supports label, preset size, tone, speed, className, and attributes", () => {
    render(<Spinner className="custom-spinner" data-testid="spinner" label="Saving" size="lg" speed="fast" tone="accent" />);
    const spinner = screen.getByTestId("spinner");

    expect(spinner.getAttribute("aria-label")).toBe("Saving");
    expect(spinner.className).toContain("gridra-spinner--lg");
    expect(spinner.className).toContain("gridra-spinner--accent");
    expect(spinner.className).toContain("gridra-spinner--fast");
    expect(spinner.className).toContain("custom-spinner");
  });

  it("maps numeric and string custom sizes to a CSS variable", () => {
    const { rerender } = render(<Spinner label="Syncing" size={32} />);

    expect(screen.getByRole("status", { name: "Syncing" }).getAttribute("style")).toContain(
      "--gridra-spinner-size: 32px"
    );

    rerender(<Spinner label="Syncing" size="2rem" />);

    expect(screen.getByRole("status", { name: "Syncing" }).getAttribute("style")).toContain(
      "--gridra-spinner-size: 2rem"
    );
  });

  it("does not add a custom size variable for preset sizes", () => {
    render(<Spinner label="Loading" size="sm" />);
    const spinner = screen.getByRole("status", { name: "Loading" });

    expect(spinner.className).toContain("gridra-spinner--sm");
    expect(spinner.getAttribute("style") ?? "").not.toContain("--gridra-spinner-size");
  });
});

describe("Spinner tones", () => {
  it.each(["neutral", "accent", "info", "success", "warning", "danger"] as const)("applies the %s tone class", (tone) => {
    const { container } = render(<Spinner tone={tone} />);

    expect(container.firstElementChild!.className).toContain(`gridra-spinner--${tone}`);
  });

  it("defaults to neutral", () => {
    const { container } = render(<Spinner />);

    expect(container.firstElementChild!.className).toContain("gridra-spinner--neutral");
  });
});

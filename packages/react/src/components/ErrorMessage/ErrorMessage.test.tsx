import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ErrorMessage } from "./ErrorMessage";

afterEach(() => {
  cleanup();
});

describe("ErrorMessage", () => {
  it("renders children and default tone", () => {
    const { container } = render(
      <ErrorMessage>Required field</ErrorMessage>,
    );
    const el = container.firstElementChild as HTMLElement;
    expect(el.className).toContain("gridra-error-message");
    expect(el.className).toContain("gridra-error-message--danger");
    expect(screen.getByText("Required field")).toBeTruthy();
  });

  it("applies warning tone", () => {
    const { container } = render(
      <ErrorMessage tone="warning">
        Review this value
      </ErrorMessage>,
    );
    expect(container.firstElementChild!.className).toContain(
      "gridra-error-message--warning",
    );
  });

  it.each(["neutral", "accent", "info", "success", "warning", "danger"] as const)("applies the %s tone", (tone) => {
    const { container } = render(
      <ErrorMessage tone={tone}>Note</ErrorMessage>,
    );
    expect(container.firstElementChild!.className).toContain(
      `gridra-error-message--${tone}`,
    );
  });

  it("renders an icon slot with aria-hidden", () => {
    const { container } = render(
      <ErrorMessage icon={<span data-testid="icon">!</span>}>
        Oops
      </ErrorMessage>,
    );
    const iconWrapper = container.querySelector(
      ".gridra-error-message__icon",
    );
    expect(iconWrapper).toBeTruthy();
    expect(iconWrapper!.getAttribute("aria-hidden")).toBe("true");
    expect(screen.getByTestId("icon")).toBeTruthy();
  });

  it("does not auto-assign a role", () => {
    const { container } = render(
      <ErrorMessage>Error</ErrorMessage>,
    );
    expect(
      container.firstElementChild!.hasAttribute("role"),
    ).toBe(false);
  });

  it("allows role override", () => {
    const { container } = render(
      <ErrorMessage role="alert">
        Immediate error
      </ErrorMessage>,
    );
    expect(
      container.firstElementChild!.getAttribute("role"),
    ).toBe("alert");
  });

  it("passes through className and data attributes", () => {
    const { container } = render(
      <ErrorMessage className="custom-err" data-testid="err">
        Text
      </ErrorMessage>,
    );
    const el = container.firstElementChild!;
    expect(el.className).toContain("custom-err");
    expect(el.getAttribute("data-testid")).toBe("err");
  });
});

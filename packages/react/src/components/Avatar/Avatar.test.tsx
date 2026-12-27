import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createRef } from "react";
import { Avatar } from "./Avatar";

afterEach(() => {
  cleanup();
});

describe("Avatar", () => {
  it("renders image mode with alt text", () => {
    render(<Avatar alt="User" src="/user.png" />);
    const img = screen.getByAltText("User");

    expect(img.tagName.toLowerCase()).toBe("img");
    expect(img.className).toContain("gridra-avatar__image");
  });

  it("renders fallback text when no src is provided", () => {
    render(<Avatar fallback="JD" />);
    const root = document.querySelector(".gridra-avatar");
    const fallback = document.querySelector(".gridra-avatar__fallback");

    expect(root?.textContent).toBe("JD");
    expect(fallback).not.toBeNull();
  });

  it("applies size, shape, and monochrome classes", () => {
    render(<Avatar fallback="A" monochrome shape="circle" size="lg" />);
    const root = document.querySelector(".gridra-avatar");

    expect(root?.className).toContain("gridra-avatar--circle");
    expect(root?.className).toContain("gridra-avatar--lg");
    expect(root?.className).toContain("gridra-avatar--monochrome");
  });

  it("does not add redundant role or aria-label in image mode (alt is on the img)", () => {
    render(<Avatar alt="User" src="/user.png" />);
    const root = document.querySelector(".gridra-avatar");

    expect(root?.getAttribute("role")).toBeNull();
    expect(root?.getAttribute("aria-label")).toBeNull();
  });

  it("exposes an equivalent accessible name in fallback mode via alt", () => {
    render(<Avatar alt="User" fallback="JD" />);
    const root = document.querySelector(".gridra-avatar");

    expect(root?.getAttribute("aria-label")).toBe("User");
    expect(root?.getAttribute("role")).toBe("img");
  });

  it("exposes an accessible name in fallback mode via fallback text", () => {
    render(<Avatar fallback="JD" />);
    const root = document.querySelector(".gridra-avatar");

    expect(root?.getAttribute("aria-label")).toBe("JD");
    expect(root?.getAttribute("role")).toBe("img");
  });

  it("does not add role or aria-label when no accessible name is provided", () => {
    render(<Avatar />);
    const root = document.querySelector(".gridra-avatar");

    expect(root?.getAttribute("role")).toBeNull();
    expect(root?.getAttribute("aria-label")).toBeNull();
  });

  it("hides the fallback text from the accessibility tree", () => {
    render(<Avatar fallback="JD" />);
    const fallback = document.querySelector(".gridra-avatar__fallback");

    expect(fallback?.getAttribute("aria-hidden")).toBe("true");
  });

  it("forwards ref to the root span", () => {
    const ref = createRef<HTMLSpanElement>();
    render(<Avatar data-testid="ref" fallback="A" ref={ref} />);

    expect(ref.current).toBe(screen.getByTestId("ref"));
  });
});

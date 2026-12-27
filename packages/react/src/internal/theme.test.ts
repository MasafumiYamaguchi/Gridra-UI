import { afterEach, describe, expect, it } from "vitest";
import {
  getThemeClassName,
  getThemeClassNameFromClassName,
  getThemeClassNameFromName,
  removeThemeClassNames,
} from "./theme";

afterEach(() => {
  document.body.innerHTML = "";
  document.body.className = "";
  document.documentElement.className = "";
});

describe("theme helpers", () => {
  it("creates classes for built-in and custom kebab-case names", () => {
    expect(getThemeClassNameFromName("dark")).toBe("gridra-theme-dark");
    expect(getThemeClassNameFromName("studio-blue")).toBe(
      "gridra-theme-studio-blue",
    );
  });

  it("rejects names that cannot form one theme class", () => {
    expect(getThemeClassNameFromName("Studio Blue")).toBeUndefined();
    expect(getThemeClassNameFromName("studio_blue")).toBeUndefined();
  });

  it("finds any prefixed theme class in a className string", () => {
    expect(
      getThemeClassNameFromClassName(
        "custom gridra-theme-midnight another",
      ),
    ).toBe("gridra-theme-midnight");
  });

  it("removes only Gridra theme classes", () => {
    expect(
      removeThemeClassNames(
        "custom gridra-theme-light another gridra-theme-forest",
      ),
    ).toBe("custom another");
  });

  it("prefers the nearest custom theme ancestor", () => {
    document.body.innerHTML = `
      <div class="gridra-theme-forest">
        <div class="gridra-theme-studio-blue">
          <button id="anchor">Anchor</button>
        </div>
      </div>
    `;
    const anchor = document.querySelector("#anchor") as HTMLElement;

    expect(getThemeClassName(anchor)).toBe("gridra-theme-studio-blue");
  });

  it("does not adopt a theme from an unrelated subtree", () => {
    document.body.innerHTML = '<div class="gridra-theme-ember" />';

    expect(getThemeClassName()).toBeUndefined();
    document.documentElement.className = "gridra-theme-light";
    expect(getThemeClassName()).toBe("gridra-theme-light");
  });
});

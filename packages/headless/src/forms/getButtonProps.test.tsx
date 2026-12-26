import { expect, it } from "vitest";
import { getButtonProps } from "./getButtonProps";

it("locks loading buttons even when disabled is false", () => {
  expect(
    getButtonProps({ loading: true, disabled: false }),
  ).toMatchObject({
    disabled: true,
    "aria-busy": true,
    type: "button",
  });
});

it("exposes pressed state", () => {
  expect(getButtonProps({ pressed: true })).toMatchObject({
    "aria-pressed": true,
  });
});

it("preserves native attributes and explicit aria overrides", () => {
  expect(
    getButtonProps({ type: "submit", id: "save", "aria-busy": false }),
  ).toMatchObject({ type: "submit", id: "save", "aria-busy": false });
});

import { expect, it } from "vitest";
import { getIconButtonProps } from "./getIconButtonProps";

it("provides an accessible name and title from label", () => {
  expect(getIconButtonProps({ label: "Save" })).toMatchObject({
    "aria-label": "Save",
    title: "Save",
  });
});

it("shares the loading lock with the button", () => {
  expect(
    getIconButtonProps({ label: "Save", loading: true }),
  ).toMatchObject({ disabled: true, "aria-busy": true });
});

it("preserves explicit label and title overrides", () => {
  expect(
    getIconButtonProps({
      label: "Save",
      "aria-label": "Store",
      title: "Store document",
    }),
  ).toMatchObject({ "aria-label": "Store", title: "Store document" });
});

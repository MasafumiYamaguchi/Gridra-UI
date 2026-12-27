import { renderHook } from "@testing-library/react";
import { expect, it } from "vitest";
import { useField } from "./useField";

it("associates labels and gives errors precedence over descriptions", () => {
  const { result } = renderHook(() =>
    useField({ hasDescription: true, hasError: true, required: true }),
  );
  const f = result.current;

  expect(f.labelProps.htmlFor).toBe(f.controlBindings.id);
  expect(f.controlBindings["aria-describedby"]).toBe(f.errorProps.id);
  expect(f.controlBindings["aria-invalid"]).toBe(true);
  expect(f.controlBindings.required).toBe(true);
});

it("preserves explicit control state and deduplicates descriptions", () => {
  const { result } = renderHook(() =>
    useField({
      controlProps: {
        id: "x",
        disabled: false,
        "aria-invalid": false,
        "aria-describedby": "external x-field-description",
      },
      hasDescription: true,
      disabled: true,
      usesAriaRequired: true,
      required: true,
    }),
  );

  expect(result.current.controlBindings["aria-describedby"]).toBe(
    "external x-field-description",
  );
  expect(result.current.controlBindings.disabled).toBe(false);
  expect(result.current.controlBindings["aria-invalid"]).toBe(false);
  expect(result.current.controlBindings["aria-required"]).toBe(true);
});

it("returns ids and states under the new names", () => {
  const { result, rerender } = renderHook(
    (hasError: boolean) =>
      useField({ htmlFor: "name", hasDescription: true, hasError, disabled: true }),
    { initialProps: false },
  );

  expect(result.current).toMatchObject({
    controlId: "name",
    descriptionId: "name-field-description",
    errorId: "name-error",
    messageId: "name-field-description",
    disabled: true,
    required: false,
    invalid: false,
    descriptionProps: { id: "name-field-description" },
    errorProps: { id: "name-error" },
  });

  rerender(true);

  expect(result.current.messageId).toBe("name-error");
  expect(result.current.invalid).toBe(true);
});

import { createRef } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Field } from "./Field";
import { Input } from "../Input";
import { Select } from "../Select";
import { Textarea } from "../Textarea";
import { Switch } from "../Switch";
import { Checkbox } from "../Checkbox";

afterEach(cleanup);

describe("Field control composition", () => {
  it("automatically associates labels and passes field state to the control", () => {
    render(<Field label="Name" disabled required error="Required value"><Input /></Field>);
    const input = screen.getByRole("textbox", { name: "Name" }) as HTMLInputElement;
    expect(input.disabled).toBe(true);
    expect(input.required).toBe(true);
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.getAttribute("aria-describedby")).toBe(screen.getByText("Required value").closest(".gridra-field__error")?.id);
  });

  it("keeps generated ids stable and unique across fields", () => {
    const { rerender } = render(<>
      <Field label="First" description="First hint"><Input /></Field>
      <Field label="Second" description="Second hint"><Input /></Field>
    </>);
    const firstId = screen.getByLabelText("First").id;
    expect(firstId).toBeTruthy();
    expect(firstId).not.toBe(screen.getByLabelText("Second").id);
    rerender(<>
      <Field label="First" description="First hint"><Input defaultValue="Updated" /></Field>
      <Field label="Second" description="Second hint"><Input /></Field>
    </>);
    expect(screen.getByLabelText("First").id).toBe(firstId);
  });

  it("merges external descriptions and replaces generated description links when errors change", () => {
    const { rerender } = render(<>
      <span id="external">External description</span>
      <Field label="Name" description="Helpful"><Input aria-describedby="external external" /></Field>
    </>);
    const input = screen.getByLabelText("Name");
    const descriptionId = screen.getByText("Helpful").id;
    expect(input.getAttribute("aria-describedby")).toBe(`external ${descriptionId}`);
    rerender(<>
      <span id="external">External description</span>
      <Field label="Name" description="Helpful" error="Broken"><Input aria-describedby="external" /></Field>
    </>);
    const errorId = screen.getByText("Broken").closest(".gridra-field__error")?.id;
    expect(input.getAttribute("aria-describedby")).toBe(`external ${errorId}`);
    expect(screen.queryByText("Helpful")).toBeNull();
    rerender(<Field label="Name"><Input /></Field>);
    expect(screen.getByLabelText("Name").hasAttribute("aria-describedby")).toBe(false);
    expect(screen.getByLabelText("Name").hasAttribute("aria-invalid")).toBe(false);
  });

  it("preserves explicit control ids, states, ARIA, refs and change handlers", () => {
    const ref = createRef<HTMLInputElement>();
    const onChange = vi.fn();
    render(<Field label="Override" disabled required error="Broken">
      <Input id="explicit" disabled={false} required={false} invalid={false} aria-invalid="false" ref={ref} onChange={onChange} />
    </Field>);
    const input = screen.getByLabelText("Override") as HTMLInputElement;
    expect(input.id).toBe("explicit");
    expect(input.disabled).toBe(false);
    expect(input.required).toBe(false);
    expect(input.getAttribute("aria-invalid")).toBe("false");
    expect(ref.current).toBe(input);
    fireEvent.change(input, { target: { value: "Changed" } });
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("does not link a control whose id differs from htmlFor", () => {
    render(<Field label="Override" htmlFor="fallback" error="Broken"><Input aria-label="Own" id="explicit" /></Field>);
    const input = screen.getByRole("textbox", { name: "Own" });
    expect(input.id).toBe("explicit");
    expect(input.hasAttribute("aria-describedby")).toBe(false);
    expect(input.hasAttribute("aria-invalid")).toBe(false);
    expect(screen.getByText("Override").getAttribute("for")).toBe("fallback");
  });

  it("supports select, textarea, switches and native inputs without leaking invalid props", () => {
    render(<>
      <Field label="Mode" error="Choose mode"><Select defaultValue="a"><option value="a">A</option></Select></Field>
      <Field label="Notes" required><Textarea /></Field>
      <Field label="Enabled" required><Switch /></Field>
      <Field label="Native" htmlFor="native" error="Invalid native"><input id="native" aria-describedby="native-error" /></Field>
    </>);
    expect(screen.getByRole("combobox", { name: "Mode" }).getAttribute("aria-invalid")).toBe("true");
    expect((screen.getByRole("textbox", { name: "Notes" }) as HTMLTextAreaElement).required).toBe(true);
    expect(screen.getByRole("switch", { name: "Enabled" }).getAttribute("aria-required")).toBe("true");
    const native = screen.getByRole("textbox", { name: "Native" });
    expect(native.id).toBe("native");
    expect(document.getElementById(native.getAttribute("aria-describedby")!)?.textContent).toBe("Invalid native");
    // GRIDRA以外の入力欄には、属性を足さない。
    expect(native.hasAttribute("aria-invalid")).toBe(false);
    expect(native.hasAttribute("invalid")).toBe(false);
  });

  it("preserves the checkbox's own description alongside the field description", () => {
    render(<Field label="Accept" description="Field description"><Checkbox description="Control description" /></Field>);
    const checkbox = screen.getByRole("checkbox", { name: "Accept" });
    expect(checkbox.getAttribute("aria-describedby")?.split(" ")).toEqual([
      screen.getByText("Control description").id,
      screen.getByText("Field description").id,
    ]);
  });

  it("respects explicit string false for aria-required on switches", () => {
    const { container } = render(<Field label="Optional" required><Switch aria-required="false" /></Field>);
    expect(screen.getByRole("switch", { name: "Optional" }).getAttribute("aria-required")).toBe("false");
    expect(container.querySelector(".gridra-field__required")).toBeNull();
  });
});

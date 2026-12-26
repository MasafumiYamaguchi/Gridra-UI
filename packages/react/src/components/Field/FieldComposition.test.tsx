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
    render(<Field label="Name" disabled required error="Required value" control={<Input />} />);
    const input = screen.getByRole("textbox", { name: "Name" }) as HTMLInputElement;
    expect(input.disabled).toBe(true);
    expect(input.required).toBe(true);
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.getAttribute("aria-describedby")).toBe(screen.getByText("Required value").closest(".gridra-field__error")?.id);
  });

  it("keeps generated ids stable and unique across fields", () => {
    const { rerender } = render(<>
      <Field label="First" hint="First hint" control={<Input />} />
      <Field label="Second" hint="Second hint" control={<Input />} />
    </>);
    const firstId = screen.getByLabelText("First").id;
    expect(firstId).toBeTruthy();
    expect(firstId).not.toBe(screen.getByLabelText("Second").id);
    rerender(<>
      <Field label="First" hint="First hint" control={<Input defaultValue="Updated" />} />
      <Field label="Second" hint="Second hint" control={<Input />} />
    </>);
    expect(screen.getByLabelText("First").id).toBe(firstId);
  });

  it("merges external descriptions and replaces generated hint links when errors change", () => {
    const { rerender } = render(<>
      <span id="external">External description</span>
      <Field label="Name" hint="Helpful" control={<Input aria-describedby="external external" />} />
    </>);
    const input = screen.getByLabelText("Name");
    const hintId = screen.getByText("Helpful").id;
    expect(input.getAttribute("aria-describedby")).toBe(`external ${hintId}`);
    rerender(<>
      <span id="external">External description</span>
      <Field label="Name" hint="Helpful" error="Broken" control={<Input aria-describedby="external" />} />
    </>);
    const errorId = screen.getByText("Broken").closest(".gridra-field__error")?.id;
    expect(input.getAttribute("aria-describedby")).toBe(`external ${errorId}`);
    expect(screen.queryByText("Helpful")).toBeNull();
    rerender(<Field label="Name" control={<Input />} />);
    expect(screen.getByLabelText("Name").hasAttribute("aria-describedby")).toBe(false);
    expect(screen.getByLabelText("Name").hasAttribute("aria-invalid")).toBe(false);
  });

  it("preserves explicit control ids, states, ARIA, refs and change handlers", () => {
    const ref = createRef<HTMLInputElement>();
    const onChange = vi.fn();
    render(<Field label="Override" htmlFor="fallback" disabled required error="Broken"
      control={<Input id="explicit" disabled={false} required={false} invalid={false} aria-invalid="false" ref={ref} onChange={onChange} />} />);
    const input = screen.getByLabelText("Override") as HTMLInputElement;
    expect(input.id).toBe("explicit");
    expect(input.disabled).toBe(false);
    expect(input.required).toBe(false);
    expect(input.getAttribute("aria-invalid")).toBe("false");
    expect(ref.current).toBe(input);
    fireEvent.change(input, { target: { value: "Changed" } });
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("supports select, textarea, switches and native inputs without leaking invalid props", () => {
    render(<>
      <Field label="Mode" error="Choose mode" control={<Select defaultValue="a"><option value="a">A</option></Select>} />
      <Field label="Notes" required control={<Textarea />} />
      <Field label="Enabled" required control={<Switch />} />
      <Field label="Native" htmlFor="native" error="Invalid native" control={<input />} />
    </>);
    expect(screen.getByRole("combobox", { name: "Mode" }).getAttribute("aria-invalid")).toBe("true");
    expect((screen.getByRole("textbox", { name: "Notes" }) as HTMLTextAreaElement).required).toBe(true);
    expect(screen.getByRole("switch", { name: "Enabled" }).getAttribute("aria-required")).toBe("true");
    const native = screen.getByRole("textbox", { name: "Native" });
    expect(native.id).toBe("native");
    expect(native.getAttribute("aria-invalid")).toBe("true");
    expect(native.hasAttribute("invalid")).toBe(false);
  });

  it("preserves the checkbox's own description alongside the field hint", () => {
    render(<Field label="Accept" hint="Field hint" control={<Checkbox description="Control description" />} />);
    const checkbox = screen.getByRole("checkbox", { name: "Accept" });
    expect(checkbox.getAttribute("aria-describedby")?.split(" ")).toEqual([
      screen.getByText("Control description").id,
      screen.getByText("Field hint").id,
    ]);
  });

  it("respects explicit string false for aria-required on switches", () => {
    const { container } = render(<Field label="Optional" required control={<Switch aria-required="false" />} />);
    expect(screen.getByRole("switch", { name: "Optional" }).getAttribute("aria-required")).toBe("false");
    expect(container.querySelector(".gridra-field__required")).toBeNull();
  });
});

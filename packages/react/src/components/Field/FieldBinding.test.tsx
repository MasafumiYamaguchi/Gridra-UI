import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { StrictMode, Suspense, type ReactNode } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Checkbox } from "../Checkbox";
import { Dialog } from "../Dialog";
import { Input } from "../Input";
import { Pagination } from "../Pagination";
import { Popover } from "../Popover";
import { Radio } from "../Radio";
import { Select } from "../Select";
import { Slider } from "../Slider";
import { Switch } from "../Switch";
import { Textarea } from "../Textarea";
import { Field } from "./Field";

afterEach(cleanup);

const textbox = (name: string) => screen.getByRole("textbox", { name }) as HTMLInputElement;

describe("Field binding", () => {
  it("links a control wrapped in layout elements", () => {
    render(
      <Field label="Name" description="Help" required>
        <div><div><Input /></div></div>
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: "Name" });

    expect(input.getAttribute("aria-describedby")).toBe(screen.getByText("Help").id);
    expect((input as HTMLInputElement).required).toBe(true);
  });

  it.each([
    ["slider", <Slider />],
    ["slider", <Slider showValue />],
  ])("links a %s", (role, control) => {
    render(<Field label="Opacity" error="Bad">{control}</Field>);
    const slider = screen.getByRole(role, { name: "Opacity" });

    expect(slider.getAttribute("aria-invalid")).toBe("true");
    expect(slider.hasAttribute("invalid")).toBe(false);
  });

  it("links a radio", () => {
    render(<Field label="Compact" description="Dense"><Radio /></Field>);
    const radio = screen.getByRole("radio", { name: "Compact" });

    expect(radio.getAttribute("aria-describedby")).toBe(screen.getByText("Dense").id);
  });

  it("links neither of two controls, but still disables both", () => {
    render(
      <Field label="Contact" description="Help" error="Bad" disabled>
        <Input aria-label="Email" />
        <Checkbox label="Updates" />
      </Field>,
    );
    const controls = [textbox("Email"), screen.getByRole("checkbox", { name: "Updates" }) as HTMLInputElement];

    for (const control of controls) {
      expect(control.disabled).toBe(true);
      expect(control.hasAttribute("aria-describedby")).toBe(false);
      expect(control.hasAttribute("aria-invalid")).toBe(false);
    }
    expect(screen.getByText("Contact").hasAttribute("for")).toBe(false);
    expect(controls[0].id).not.toBe(controls[1].id);
  });

  it("links only the control named by htmlFor", () => {
    render(
      <Field label="Email" htmlFor="email" description="Help">
        <Input id="email" />
        <Checkbox label="Updates" />
      </Field>,
    );

    expect(textbox("Email").getAttribute("aria-describedby")).toBe(screen.getByText("Help").id);
    expect(screen.getByRole("checkbox", { name: "Updates" }).hasAttribute("aria-describedby")).toBe(false);
  });

  it.each([false, true])("relinks when a second control comes and goes (StrictMode: %s)", (strict) => {
    const view = (second: boolean) => {
      const field = (
        <Field label="Name" description="Help">
          <Input data-testid="first" />
          {second ? <Input aria-label="Second" /> : null}
        </Field>
      );
      return strict ? <StrictMode>{field}</StrictMode> : field;
    };
    const { rerender } = render(view(false));
    const first = screen.getByTestId("first") as HTMLInputElement;
    const label = screen.getByText("Name") as HTMLLabelElement;
    expect(label.control).toBe(first);

    rerender(view(true));
    expect(label.control).toBeNull();
    expect(first.hasAttribute("aria-describedby")).toBe(false);

    rerender(view(false));
    expect(label.control).toBe(first);
    expect(first.getAttribute("aria-describedby")).toBe(screen.getByText("Help").id);
  });

  it("follows later changes of the control's own id, required, and disabled", () => {
    const view = (id?: string, state?: boolean) => (
      <Field label="Name">
        <Input id={id} required={state} disabled={state} />
      </Field>
    );
    const { container, rerender } = render(view());
    const label = () => container.querySelector("label")!;

    rerender(view("later", true));
    expect(label().htmlFor).toBe("later");
    expect(container.querySelector(".gridra-field__required")).not.toBeNull();
    expect(container.querySelector(".gridra-field--disabled")).not.toBeNull();

    rerender(view("later", false));
    expect(container.querySelector(".gridra-field__required")).toBeNull();
    expect(container.querySelector(".gridra-field--disabled")).toBeNull();
  });

  it("links on the server and hydrates without warnings", async () => {
    const view = (
      <Field label="Name" description="Help" required>
        <Input />
      </Field>
    );
    const host = document.createElement("div");
    host.innerHTML = renderToString(view);
    document.body.append(host);
    const label = host.querySelector("label")!;
    const input = host.querySelector("input")!;

    expect(input.id).not.toBe("");
    expect(label.htmlFor).toBe(input.id);
    expect(input.getAttribute("aria-describedby")).toBe(host.querySelector(".gridra-field__hint")!.id);

    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const onRecoverableError = vi.fn();
    const root = await act(async () => hydrateRoot(host, view, { onRecoverableError }));

    expect(errors).not.toHaveBeenCalled();
    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(label.control).toBe(input);
    expect(input.required).toBe(true);

    act(() => root.unmount());
    errors.mockRestore();
    host.remove();
  });

  it.each([undefined, "contact"])("keeps server ids unique with several controls (htmlFor: %s)", async (htmlFor) => {
    const view = (
      <StrictMode>
        <Field label="Contact" description="Help" htmlFor={htmlFor} required>
          <Input aria-label="Email" />
          <Checkbox label="Updates" />
        </Field>
      </StrictMode>
    );
    const host = document.createElement("div");
    host.innerHTML = renderToString(view);
    document.body.append(host);
    const ids = [...host.querySelectorAll("[id]")].map((element) => element.id);
    expect(new Set(ids).size).toBe(ids.length);

    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const onRecoverableError = vi.fn();
    const root = await act(async () => hydrateRoot(host, view, { onRecoverableError }));

    expect(errors).not.toHaveBeenCalled();
    expect(onRecoverableError).not.toHaveBeenCalled();
    for (const input of host.querySelectorAll("input")) {
      expect(input.required).toBe(false);
      expect(input.hasAttribute("aria-describedby")).toBe(false);
    }

    act(() => root.unmount());
    errors.mockRestore();
    host.remove();
  });

  it("never borrows htmlFor for a control beside a native input", () => {
    render(
      <Field label="Phone" htmlFor="phone" required error="Bad">
        <Select aria-label="Country" />
        <input id="phone" />
      </Field>,
    );
    const country = screen.getByRole("combobox", { name: "Country" }) as HTMLSelectElement;

    expect((screen.getByText("Phone") as HTMLLabelElement).control).toBe(document.querySelector("input"));
    expect(country.id).toBe("");
    expect(country.required).toBe(false);
    expect(country.hasAttribute("aria-invalid")).toBe(false);
  });

  it("uses the state of a direct control in the server HTML", () => {
    const host = document.createElement("div");
    host.innerHTML = renderToString(<Field label="Email" description="Help"><Input id="email" required /></Field>);

    expect(host.querySelector("label")!.htmlFor).toBe("email");
    expect(host.querySelector(".gridra-field__required")).not.toBeNull();
    expect(host.querySelector("input")!.getAttribute("aria-describedby")).toBe(host.querySelector(".gridra-field__hint")!.id);
  });

  it.each<[string, ReactNode, number]>([
    ["one control", <Suspense fallback="..."><Input /></Suspense>, 1],
    ["a control outside", <><Input /><Suspense fallback="..."><b>icon</b></Suspense></>, 1],
    ["two controls", <Suspense fallback="..."><Input /><Checkbox /></Suspense>, 0],
  ])("hydrates a Suspense boundary with %s", async (_name, children, linked) => {
    const view = <Field label="Name" description="Help" error="Bad" required>{children}</Field>;
    const host = document.createElement("div");
    host.innerHTML = renderToString(view);
    document.body.append(host);
    const before = [...host.querySelectorAll("input")];
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const onRecoverableError = vi.fn();
    const root = await act(async () => hydrateRoot(host, view, { onRecoverableError }));

    expect(errors).not.toHaveBeenCalled();
    expect(onRecoverableError).not.toHaveBeenCalled();
    expect([...host.querySelectorAll("input")]).toEqual(before);
    expect(host.querySelectorAll("input[required][aria-invalid][aria-describedby]")).toHaveLength(linked);
    expect(host.querySelector("label")!.control).toBe(linked ? before[0] : null);

    act(() => root.unmount());
    errors.mockRestore();
    host.remove();
  });

  it("disables controls in a nested Field", () => {
    render(<Field label="Group" disabled><Field label="Inner"><Input /></Field></Field>);

    expect(textbox("Inner").disabled).toBe(true);
  });

  it("does not count hidden inputs", () => {
    render(<Field label="Name"><Input type="hidden" name="token" /><Input /></Field>);

    expect(textbox("Name")).toBeTruthy();
  });

  it("does not count the page size select inside a Pagination", () => {
    render(
      <Field label="Search">
        <Input />
        <Pagination totalItems={100} />
      </Field>,
    );

    expect(textbox("Search")).toBeTruthy();
    expect(screen.getByRole("combobox", { name: "Items per page" }).hasAttribute("required")).toBe(false);
  });

  it("leaves a native input to htmlFor and offers predictable ids", () => {
    render(
      <Field label="Native" htmlFor="native" description="Help">
        <input id="native" aria-describedby="native-field-description" />
      </Field>,
    );

    expect(screen.getByText("Help").id).toBe("native-field-description");
    expect(textbox("Native").id).toBe("native");
  });

  it.each<[string, ReactNode]>([
    ["Popover", <Popover defaultOpen trigger={<button type="button">Open</button>}><Input aria-label="Inner" /></Popover>],
    ["Dialog", <Dialog defaultOpen title="T" actions={<Input aria-label="Action" />}><Input aria-label="Inner" /></Dialog>],
  ])("does not link or disable inputs inside a %s", (_name, layer) => {
    render(
      <Field label="Outer" htmlFor="outer" disabled error="Bad">
        <input id="outer" />
        {layer}
      </Field>,
    );
    const inputs = screen.getAllByRole("textbox", { name: /Inner|Action/ }) as HTMLInputElement[];

    for (const input of inputs) {
      expect(input.disabled).toBe(false);
      expect(input.hasAttribute("aria-describedby")).toBe(false);
      expect(input.hasAttribute("aria-invalid")).toBe(false);
    }
  });

  it("joins a checkbox description and the field description with unique ids", () => {
    render(
      <Field label="Accept" description="Field help">
        <Checkbox id="accept" description="Own help" />
      </Field>,
    );
    const ids = screen.getByRole("checkbox", { name: "Accept" }).getAttribute("aria-describedby")!.split(" ");

    expect(ids).toEqual([screen.getByText("Own help").id, screen.getByText("Field help").id]);
    expect(new Set(ids).size).toBe(2);
  });
});

type Handlers = {
  onChange?: (event: { preventDefault: () => void }) => void;
  onValue?: (next: unknown) => void;
};

const changeControls: [string, (handlers: Handlers) => ReactNode, (element: HTMLElement) => void, unknown][] = [
  [
    "Input",
    ({ onChange, onValue }) => <Input data-testid="c" onChange={onChange} onValueChange={onValue} />,
    (element) => fireEvent.change(element, { target: { value: "abc" } }),
    "abc",
  ],
  [
    "Textarea",
    ({ onChange, onValue }) => <Textarea data-testid="c" onChange={onChange} onValueChange={onValue} />,
    (element) => fireEvent.change(element, { target: { value: "abc" } }),
    "abc",
  ],
  [
    "Select",
    ({ onChange, onValue }) => (
      <Select data-testid="c" onChange={onChange} onValueChange={onValue}>
        <option value="a">A</option>
        <option value="b">B</option>
      </Select>
    ),
    (element) => fireEvent.change(element, { target: { value: "b" } }),
    "b",
  ],
  [
    "Slider",
    ({ onChange, onValue }) => <Slider data-testid="c" onChange={onChange} onValueChange={onValue} />,
    (element) => fireEvent.change(element, { target: { value: "30" } }),
    30,
  ],
  [
    "Checkbox",
    ({ onChange, onValue }) => <Checkbox data-testid="c" onChange={onChange} onCheckedChange={onValue} />,
    (element) => fireEvent.click(element),
    true,
  ],
];

describe.each(changeControls)("%s value callback", (_name, renderControl, change, expected) => {
  it("receives only the value after onChange", () => {
    const calls: unknown[][] = [];
    render(renderControl({
      onChange: () => calls.push(["event"]),
      onValue: (...args: unknown[]) => calls.push(args),
    }));

    change(screen.getByTestId("c"));

    expect(calls).toEqual([["event"], [expected]]);
  });

  it("is skipped when onChange prevents the default", () => {
    const onValue = vi.fn();
    render(renderControl({ onChange: (event) => event.preventDefault(), onValue }));

    change(screen.getByTestId("c"));

    expect(onValue).not.toHaveBeenCalled();
  });

  it("works without onChange", () => {
    const onValue = vi.fn();
    render(renderControl({ onValue }));

    change(screen.getByTestId("c"));

    expect(onValue).toHaveBeenCalledWith(expected);
  });
});

it("does not report a checkbox change cancelled by onClick", () => {
  const onCheckedChange = vi.fn();
  render(<Checkbox onClick={(event) => event.preventDefault()} onCheckedChange={onCheckedChange} />);

  fireEvent.click(screen.getByRole("checkbox"));

  expect(onCheckedChange).not.toHaveBeenCalled();
});

describe("Switch state", () => {
  const toggle = () => screen.getByRole("switch");
  const checked = () => toggle().getAttribute("aria-checked");

  it("keeps its own state from defaultChecked", () => {
    const onCheckedChange = vi.fn();
    render(<Switch aria-label="S" defaultChecked onCheckedChange={onCheckedChange} />);
    expect(checked()).toBe("true");

    fireEvent.click(toggle());

    expect(checked()).toBe("false");
    expect(onCheckedChange.mock.calls).toEqual([[false]]);
  });

  it("toggles without any callback", () => {
    render(<Switch aria-label="S" />);
    fireEvent.click(toggle());
    expect(checked()).toBe("true");
  });

  it("waits for the owner when controlled", () => {
    const onCheckedChange = vi.fn();
    render(<Switch aria-label="S" checked={false} onCheckedChange={onCheckedChange} />);

    fireEvent.click(toggle());

    expect(checked()).toBe("false");
    expect(onCheckedChange.mock.calls).toEqual([[true]]);
  });

  it("does not change or notify when disabled or prevented", () => {
    const onCheckedChange = vi.fn();
    const { rerender } = render(<Switch aria-label="S" disabled onCheckedChange={onCheckedChange} />);
    fireEvent.click(toggle());

    rerender(<Switch aria-label="S" onClick={(event) => event.preventDefault()} onCheckedChange={onCheckedChange} />);
    fireEvent.click(toggle());

    expect(checked()).toBe("false");
    expect(onCheckedChange).not.toHaveBeenCalled();
  });
});

describe("ReactNode labels", () => {
  it.each([
    ["checkbox", <Checkbox label={<>Accept <strong>terms</strong></>} />],
    ["radio", <Radio label={<>Accept <strong>terms</strong></>} />],
    ["switch", <Switch label={<>Accept <strong>terms</strong></>} />],
  ])("names a %s with the rendered content", (role, control) => {
    render(control);
    expect(screen.getByRole(role, { name: "Accept terms" })).toBeTruthy();
  });
});

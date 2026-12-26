import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { MouseEvent } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Avatar } from "../Avatar";
import { Badge } from "../Badge";
import { Checkbox } from "../Checkbox";
import { Divider } from "../Divider";
import { Label } from "../Label";
import { Radio } from "../Radio";
import { Slider } from "../Slider";
import { Spinner } from "../Spinner";
import { Switch } from "../Switch";
import { Textarea } from "../Textarea";

afterEach(() => {
  cleanup();
});

describe("additional Gridra form controls", () => {
  it("renders textarea changes and invalid state", () => {
    const onChange = vi.fn();

    render(
      <Textarea
        aria-invalid="true"
        aria-label="Description"
        defaultValue="Draft"
        onChange={onChange}
      />
    );
    const textarea = screen.getByRole("textbox", { name: "Description" });

    fireEvent.change(textarea, { target: { value: "Updated" } });

    expect(textarea.getAttribute("aria-invalid")).toBe("true");
    expect((textarea as HTMLTextAreaElement).value).toBe("Updated");
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("supports textarea size class", () => {
    render(
      <Textarea
        aria-describedby="notes-hint"
        aria-label="Large notes"
        className="custom-textarea"
        disabled
        invalid
        name="notes"
        placeholder="Notes"
        required
        size="lg"
      />
    );
    const textarea = screen.getByRole("textbox", { name: "Large notes" });

    expect(textarea.className).toContain("gridra-textarea--lg");
    expect(textarea.className).toContain("custom-textarea");
    expect(textarea.getAttribute("aria-invalid")).toBe("true");
    expect(textarea.getAttribute("aria-describedby")).toBe("notes-hint");
    expect(textarea.getAttribute("name")).toBe("notes");
    expect(textarea.getAttribute("placeholder")).toBe("Notes");
    expect((textarea as HTMLTextAreaElement).disabled).toBe(true);
    expect((textarea as HTMLTextAreaElement).required).toBe(true);
  });

  it("omits textarea aria-invalid when invalid is false", () => {
    render(<Textarea aria-label="Notes" invalid={false} />);

    expect(screen.getByRole("textbox", { name: "Notes" }).hasAttribute("aria-invalid")).toBe(false);
  });

  it("supports checkbox and radio labels", () => {
    render(
      <>
        <Checkbox defaultChecked label="Snap" />
        <Radio label="Grid" name="mode" value="grid" />
      </>
    );

    expect((screen.getByRole("checkbox", { name: "Snap" }) as HTMLInputElement).checked).toBe(true);
    expect((screen.getByRole("radio", { name: "Grid" }) as HTMLInputElement).checked).toBe(false);
  });

  it("supports checkbox and radio description, size, and invalid state", () => {
    render(
      <>
        <Checkbox
          description="Aligns to grid"
          id="snap"
          invalid
          label="Snap"
          name="snap"
          size="lg"
          value="enabled"
        />
        <Radio
          description="Dense controls"
          id="compact"
          invalid
          label="Compact"
          name="density"
          size="sm"
          value="compact"
        />
      </>
    );
    const checkbox = screen.getByRole("checkbox", { name: "Snap" });
    const radio = screen.getByRole("radio", { name: "Compact" });
    const checkboxDescription = screen.getByText("Aligns to grid");
    const radioDescription = screen.getByText("Dense controls");

    expect(checkbox.getAttribute("aria-invalid")).toBe("true");
    expect(checkbox.getAttribute("aria-describedby")).toBe("snap-description");
    expect(checkboxDescription.id).toBe("snap-description");
    expect(checkboxDescription.getAttribute("aria-hidden")).toBe("true");
    expect(checkbox.getAttribute("name")).toBe("snap");
    expect(checkbox.getAttribute("value")).toBe("enabled");
    expect(checkbox.closest(".gridra-checkbox")?.className).toContain("gridra-checkbox--lg");
    expect(checkbox.closest(".gridra-checkbox")?.className).toContain("gridra-checkbox--invalid");
    expect(radio.getAttribute("aria-invalid")).toBe("true");
    expect(radio.getAttribute("aria-describedby")).toBe("compact-description");
    expect(radioDescription.id).toBe("compact-description");
    expect(radioDescription.getAttribute("aria-hidden")).toBe("true");
    expect(radio.getAttribute("value")).toBe("compact");
    expect(radio.closest(".gridra-radio")?.className).toContain("gridra-radio--sm");
    expect(checkboxDescription.className).toContain("gridra-checkbox__description");
    expect(radioDescription.className).toContain("gridra-radio__description");
  });

  it("supports accessible names without visible labels and native checked contracts", () => {
    const onCheckboxChange = vi.fn();
    const onRadioChange = vi.fn();

    render(
      <>
        <Checkbox aria-label="Snap" checked disabled onChange={onCheckboxChange} />
        <Radio aria-label="Grid" name="mode" onChange={onRadioChange} value="grid" />
      </>
    );
    const checkbox = screen.getByRole("checkbox", { name: "Snap" }) as HTMLInputElement;
    const radio = screen.getByRole("radio", { name: "Grid" }) as HTMLInputElement;

    fireEvent.click(radio);

    expect(checkbox.checked).toBe(true);
    expect(checkbox.disabled).toBe(true);
    expect(radio.checked).toBe(true);
    expect(onCheckboxChange).not.toHaveBeenCalled();
    expect(onRadioChange).toHaveBeenCalledTimes(1);
  });

  it("lets native radio groups enforce exclusive selection", () => {
    render(
      <>
        <Radio label="Select" name="tool" value="select" />
        <Radio label="Pan" name="tool" value="pan" />
      </>
    );
    const select = screen.getByRole("radio", { name: "Select" }) as HTMLInputElement;
    const pan = screen.getByRole("radio", { name: "Pan" }) as HTMLInputElement;

    fireEvent.click(select);
    fireEvent.click(pan);

    expect(select.checked).toBe(false);
    expect(pan.checked).toBe(true);
  });

  it("reports switch and slider interaction", () => {
    const onSwitchClick = vi.fn();
    const onSliderChange = vi.fn();

    render(
      <>
        <Switch checked label="Guides" onClick={onSwitchClick} />
        <Slider
          aria-label="Opacity"
          defaultValue="40"
          max={100}
          onChange={onSliderChange}
        />
      </>
    );

    const switchControl = screen.getByRole("switch", { name: "Guides" });
    const slider = screen.getByRole("slider", { name: "Opacity" });

    fireEvent.click(switchControl);
    fireEvent.change(slider, { target: { value: "75" } });

    expect(switchControl.getAttribute("aria-checked")).toBe("true");
    expect((slider as HTMLInputElement).value).toBe("75");
    expect(onSwitchClick).toHaveBeenCalledTimes(1);
    expect(onSliderChange).toHaveBeenCalledTimes(1);
  });

  it("syncs switch checked state, type, disabled behavior, and checked-change payloads", () => {
    const onCheckedChange = vi.fn();

    const { rerender } = render(
      <Switch checked={false} label="Preview" onCheckedChange={onCheckedChange} type="submit" />
    );
    const preview = screen.getByRole("switch", { name: "Preview" }) as HTMLButtonElement;

    fireEvent.click(preview);

    expect(preview.type).toBe("submit");
    expect(preview.getAttribute("aria-checked")).toBe("false");
    expect(preview.className).not.toContain("gridra-switch--checked");
    expect(onCheckedChange).toHaveBeenCalledWith(true);

    rerender(<Switch checked disabled label="Preview" onCheckedChange={onCheckedChange} />);

    fireEvent.click(screen.getByRole("switch", { name: "Preview" }));
    expect(screen.getByRole("switch", { name: "Preview" }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("switch", { name: "Preview" }).className).toContain("gridra-switch--checked");
    expect((screen.getByRole("switch", { name: "Preview" }) as HTMLButtonElement).type).toBe("button");
    expect(onCheckedChange).toHaveBeenCalledTimes(1);
  });

  it("reports switch checked changes and supports invalid description", () => {
    const onCheckedChange = vi.fn();
    const onPreventedClick = vi.fn((event: MouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
    });

    render(
      <>
        <Switch
          description="Shows temporary state"
          invalid
          label="Preview"
          onCheckedChange={onCheckedChange}
          size="lg"
        />
        <Switch checked label="Locked" onCheckedChange={onCheckedChange} onClick={onPreventedClick} />
      </>
    );

    const preview = screen.getByRole("switch", { name: "Preview Shows temporary state" });
    const locked = screen.getByRole("switch", { name: "Locked" });

    fireEvent.click(preview);
    fireEvent.click(locked);

    expect(preview.getAttribute("aria-invalid")).toBe("true");
    expect(preview.className).toContain("gridra-switch--lg");
    expect(preview.className).toContain("gridra-switch--invalid");
    expect(onCheckedChange).toHaveBeenCalledTimes(1);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(onPreventedClick).toHaveBeenCalledTimes(1);
  });

  it("renders slider value with a formatter", () => {
    render(
      <Slider
        aria-label="Opacity"
        defaultValue="40"
        showValue
        size="lg"
        valueFormatter={(value) => `${value}%`}
      />
    );
    const slider = screen.getByRole("slider", { name: "Opacity" });

    fireEvent.change(slider, { target: { value: "72" } });

    expect(slider.className).toContain("gridra-slider--lg");
    expect(screen.getByText("72%").className).toContain("gridra-slider-field__value");
  });

  it("derives slider display from min, controlled value, and native props", () => {
    const formatter = vi.fn((value: number) => `${value}px`);
    const { rerender } = render(
      <Slider
        aria-label="Width"
        disabled
        max={200}
        min={10}
        name="width"
        showValue
        step={5}
        value={25}
        valueFormatter={formatter}
      />
    );
    const slider = screen.getByRole("slider", { name: "Width" }) as HTMLInputElement;

    expect(screen.getByText("25px")).toBeTruthy();
    expect(formatter).toHaveBeenLastCalledWith(25);
    expect(slider.disabled).toBe(true);
    expect(slider.max).toBe("200");
    expect(slider.min).toBe("10");
    expect(slider.name).toBe("width");
    expect(slider.step).toBe("5");

    rerender(
      <Slider
        aria-label="Width"
        min={10}
        showValue
        value={40}
        valueFormatter={formatter}
      />
    );

    expect(screen.getByText("40px")).toBeTruthy();
    expect(formatter).toHaveBeenLastCalledWith(40);
  });

  it("uses min or zero as the initial slider display value and skips wrapper when hidden", () => {
    const { unmount } = render(<Slider aria-label="Columns" min={2} showValue />);

    expect(screen.getByText("2")).toBeTruthy();

    unmount();
    render(<Slider aria-label="Columns" showValue />);
    expect(screen.getByText("0")).toBeTruthy();

    cleanup();
    render(<Slider aria-label="Columns" />);
    expect(document.querySelector(".gridra-slider-field")).toBeNull();
  });
});

describe("additional Gridra display primitives", () => {
  it("renders label, badge, avatar, spinner, and divider contracts", () => {
    render(
      <>
        <Label htmlFor="density">Density</Label>
        <Badge shape="pill" size="sm" tone="success">Live</Badge>
        <Avatar fallback="AB" shape="circle" size="lg" />
        <Spinner label="Saving" />
        <Divider orientation="vertical" />
      </>
    );

    expect(screen.getByText("Density").className).toContain("gridra-label");
    expect(screen.getByText("Live").className).toContain("gridra-badge--success");
    expect(screen.getByText("Live").className).toContain("gridra-badge--pill");
    expect(screen.getByText("Live").className).toContain("gridra-badge--sm");
    expect(screen.getByText("AB").parentElement?.className).toContain("gridra-avatar--circle");
    expect(screen.getByText("AB").parentElement?.className).toContain("gridra-avatar--lg");
    expect(screen.getByRole("status", { name: "Saving" })).toBeTruthy();
    expect(screen.getByRole("separator").getAttribute("aria-orientation")).toBe("vertical");
  });

  it("supports spinner size, tone, speed, and divider options", () => {
    render(
      <>
        <Spinner label="Syncing" size={32} speed="fast" tone="accent" />
        <Divider inset spacing="lg" tone="strong" />
      </>
    );
    const spinner = screen.getByRole("status", { name: "Syncing" });
    const divider = screen.getByRole("separator");

    expect(spinner.className).toContain("gridra-spinner--accent");
    expect(spinner.className).toContain("gridra-spinner--fast");
    expect(spinner.getAttribute("style")).toContain("--gridra-spinner-size: 32px");
    expect(divider.className).toContain("gridra-divider--strong");
    expect(divider.className).toContain("gridra-divider--lg");
    expect(divider.className).toContain("gridra-divider--inset");
  });

  it("supports avatar image, custom size, and monochrome styling hooks", () => {
    render(
      <Avatar
        alt="Profile"
        monochrome
        shape="rounded"
        size={36}
        src="https://example.com/avatar.png"
      />
    );
    const image = screen.getByRole("img", { name: "Profile" });
    const avatar = image.parentElement;

    expect(image.getAttribute("src")).toBe("https://example.com/avatar.png");
    expect(avatar?.className).toContain("gridra-avatar--rounded");
    expect(avatar?.className).toContain("gridra-avatar--monochrome");
    expect(avatar?.getAttribute("style")).toContain("--gridra-avatar-size: 36px");
  });
});

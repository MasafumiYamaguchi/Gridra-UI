import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { componentDocs } from "./data";
import { ExampleCard } from "./preview";

vi.mock("./code-block", () => ({
  CodeBlock: ({ code }: { code: string }) => <pre>{code}</pre>,
}));

afterEach(cleanup);

function renderExample(name: string, title: string) {
  const example = componentDocs
    .find((doc) => doc.name === name)
    ?.examples.find((example) => example.title === title);
  if (!example) throw new Error(`Unknown example: ${name} / ${title}`);

  render(<ExampleCard example={example} number="1.1" theme="dark" />);

  return within(screen.getByRole("region", { name: `Live preview: ${title}` }));
}

describe.each(componentDocs)("$name live examples", (doc) => {
  it.each(doc.examples)("renders $title above its code", (example) => {
    expect(example.preview).toBeTruthy();

    render(<ExampleCard example={example} number="1.1" theme="dark" />);
    const stage = screen.getByRole("region", {
      name: `Live preview: ${example.title}`,
    });
    const content = stage.querySelector(".docs-example-content") ?? stage;

    expect(content.childElementCount).toBeGreaterThan(0);

    const code = screen.getByText(example.code, {
      exact: true,
      normalizer: (text) => text,
    });

    expect(
      stage.compareDocumentPosition(code) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
});

describe("interactive example scenes", () => {
  it("runs headless Toolbar through caller-owned DOM", () => {
    const preview = renderExample(
      "Toolbar",
      "Custom markup with headless hook",
    );

    fireEvent.click(preview.getByRole("button", { name: "Custom save" }));

    expect(preview.getByRole("status").textContent).toBe("save");
  });
  it("runs headless Input through caller-owned DOM", () => {
    const preview = renderExample(
      "Input",
      "Custom markup with headless hook",
    );
    const input = preview.getByRole("textbox", { name: "Custom input" });

    fireEvent.change(input, { target: { value: "Edited" } });

    expect((input as HTMLInputElement).value).toBe("Edited");
  });
  it("runs headless Minimap through caller-owned DOM", () => {
    const preview = renderExample(
      "Minimap",
      "Custom markup with headless hook",
    );

    expect(
      preview
        .getByRole("img", { name: "Custom minimap" })
        .querySelector("rect")
        ?.getAttribute("width"),
    ).toBe("50");
  });
  it("runs headless Avatar through caller-owned DOM", () => {
    const preview = renderExample(
      "Avatar",
      "Custom markup with headless hook",
    );

    expect(preview.getByRole("img", { name: "Ada Lovelace" }).textContent).toBe(
      "AL",
    );
  });
  it("runs headless Progress through caller-owned DOM", () => {
    const preview = renderExample(
      "Progress",
      "Custom markup with headless hook",
    );

    expect(preview.getByRole("progressbar").getAttribute("aria-valuenow")).toBe(
      "40",
    );
    expect(preview.getByText("50% complete")).toBeTruthy();
  });
  it("runs headless PropertiesPanel through caller-owned DOM", () => {
    const preview = renderExample(
      "PropertiesPanel",
      "Custom markup with headless hook",
    );
    const input = preview.getByRole("spinbutton", { name: "Custom count" });

    fireEvent.change(input, { target: { value: "4" } });

    expect((input as HTMLInputElement).value).toBe("4");
  });
  it("runs headless InspectorPanel through caller-owned DOM", () => {
    const preview = renderExample(
      "InspectorPanel",
      "Custom markup with headless hook",
    );
    const input = preview.getByRole("textbox", { name: "Custom node label" });

    fireEvent.change(input, { target: { value: "Renamed" } });

    expect((input as HTMLInputElement).value).toBe("Renamed");
  });
  it("runs headless Breadcrumb through caller-owned DOM", () => {
    const preview = renderExample(
      "Breadcrumb",
      "Custom markup with headless hook",
    );

    expect(
      preview.getByRole("link", { name: "Home" }).getAttribute("href"),
    ).toBe("#home");
    expect(preview.getByText("Current page").getAttribute("aria-current")).toBe(
      "page",
    );
  });
  it("runs headless IconButton through caller-owned DOM", () => {
    const preview = renderExample(
      "IconButton",
      "Custom markup with headless hook",
    );

    expect(
      preview
        .getByRole("button", { name: "Custom save" })
        .getAttribute("title"),
    ).toBe("Custom save");
  });
  it("runs headless Button through caller-owned DOM", () => {
    const preview = renderExample(
      "Button",
      "Custom markup with headless hook",
    );
    const button = preview.getByRole("button", { name: "Custom busy button" });

    expect(button.hasAttribute("disabled")).toBe(true);
    expect(button.getAttribute("aria-busy")).toBe("true");
  });
  it("runs headless Slider through caller-owned DOM", () => {
    const preview = renderExample(
      "Slider",
      "Custom markup with headless hook",
    );

    fireEvent.change(preview.getByRole("slider"), { target: { value: "60" } });

    expect(preview.getByText("60")).toBeTruthy();
  });
  it("runs headless Switch through caller-owned DOM", () => {
    const preview = renderExample(
      "Switch",
      "Custom markup with headless hook",
    );
    const button = preview.getByRole("switch", { name: "Custom switch" });

    fireEvent.click(button);

    expect(button.getAttribute("aria-checked")).toBe("true");
  });
  it("runs headless Radio through caller-owned DOM", () => {
    const preview = renderExample(
      "Radio",
      "Custom markup with headless hook",
    );
    const input = preview.getByRole("radio", { name: "Custom radio" });

    expect(input.getAttribute("aria-describedby")).toBe(
      preview.getByText("Custom description").id,
    );

    fireEvent.click(input);

    expect((input as HTMLInputElement).checked).toBe(true);
  });
  it("runs headless Checkbox through caller-owned DOM", () => {
    const preview = renderExample(
      "Checkbox",
      "Custom markup with headless hook",
    );
    const input = preview.getByRole("checkbox", { name: "Custom checkbox" });

    expect(input.getAttribute("aria-describedby")).toBe(
      preview.getByText("Custom description").id,
    );

    fireEvent.click(input);

    expect((input as HTMLInputElement).checked).toBe(true);
  });
  it("runs headless Field through caller-owned DOM", () => {
    const preview = renderExample(
      "Field",
      "Custom markup with headless hook",
    );
    const input = preview.getByRole("textbox", { name: "Custom field" });

    expect(input.getAttribute("aria-describedby")).toBe(
      preview.getByText("A helpful description").id,
    );
    expect(input.hasAttribute("required")).toBe(true);
  });
  it("runs headless Toast through caller-owned DOM", () => {
    const preview = renderExample(
      "Toast",
      "Custom markup with headless hook",
    );

    fireEvent.click(preview.getByRole("button", { name: "Show custom toast" }));

    expect(preview.getByRole("status").textContent).toContain(
      "Custom notification",
    );
  });
  it("runs headless CommandPalette through caller-owned DOM", () => {
    const preview = renderExample(
      "CommandPalette",
      "Custom markup with headless hook",
    );

    fireEvent.click(
      preview.getByRole("button", { name: "Open custom palette" }),
    );
    fireEvent.change(preview.getByRole("textbox"), {
      target: { value: "Second" },
    });

    expect(preview.queryByRole("button", { name: "First command" })).toBeNull();

    fireEvent.click(preview.getByRole("button", { name: "Second command" }));

    expect(preview.queryByRole("dialog")).toBeNull();
  });
  it("runs headless ContextMenu through caller-owned DOM", () => {
    const preview = renderExample(
      "ContextMenu",
      "Custom markup with headless hook",
    );

    fireEvent.contextMenu(
      preview.getByRole("button", { name: "Custom context target" }),
      { clientX: 20, clientY: 20 },
    );

    expect(preview.getByRole("menuitem", { name: "Action" })).toBeTruthy();

    fireEvent.click(preview.getByRole("menuitem", { name: "Action" }));

    expect(preview.queryByRole("menu")).toBeNull();
  });
  it("runs headless DropdownMenu through caller-owned DOM", () => {
    const preview = renderExample(
      "DropdownMenu",
      "Custom markup with headless hook",
    );

    fireEvent.click(preview.getByRole("button", { name: "Open custom menu" }));

    expect(preview.getByRole("menuitem", { name: "Action" })).toBeTruthy();

    fireEvent.click(preview.getByRole("menuitem", { name: "Action" }));

    expect(preview.queryByRole("menu")).toBeNull();
  });
  it("runs headless Dialog through caller-owned DOM", () => {
    const preview = renderExample(
      "Dialog",
      "Custom markup with headless hook",
    );

    fireEvent.click(
      preview.getByRole("button", { name: "Open custom dialog" }),
    );

    expect(preview.getByRole("dialog")).toBeTruthy();

    fireEvent.click(
      preview.getByRole("button", { name: "Close custom dialog" }),
    );

    expect(preview.queryByRole("dialog")).toBeNull();
  });
  it("runs headless HoverCard through caller-owned DOM", () => {
    const preview = renderExample(
      "HoverCard",
      "Custom markup with headless hook",
    );
    vi.useFakeTimers();

    fireEvent.focus(preview.getByRole("button", { name: "Custom hover card" }));
    fireEvent.blur(preview.getByRole("button", { name: "Custom hover card" }));

    vi.runAllTimers();

    expect(preview.queryByRole("dialog")).toBeNull();

    vi.useRealTimers();
  });
  it("runs headless Tooltip through caller-owned DOM", () => {
    const preview = renderExample(
      "Tooltip",
      "Custom markup with headless hook",
    );
    vi.useFakeTimers();

    fireEvent.focus(preview.getByRole("button", { name: "Custom help" }));
    fireEvent.blur(preview.getByRole("button", { name: "Custom help" }));

    vi.runAllTimers();

    expect(preview.queryByRole("tooltip")).toBeNull();

    vi.useRealTimers();
  });
  it("runs headless Popover through caller-owned DOM", () => {
    const preview = renderExample(
      "Popover",
      "Custom markup with headless hook",
    );

    fireEvent.click(
      preview.getByRole("button", { name: "Open custom popover" }),
    );

    expect(preview.getByText("Custom popover content")).toBeTruthy();

    fireEvent.keyDown(document, { key: "Escape" });

    expect(preview.queryByText("Custom popover content")).toBeNull();
  });
  it("runs headless SplitPane through caller-owned DOM", () => {
    const preview = renderExample(
      "SplitPane",
      "Custom markup with headless hook",
    );

    fireEvent.keyDown(preview.getByRole("separator"), { key: "ArrowRight" });

    expect(preview.getByRole("status").textContent).toBe("First pane 52%");
  });
  it("runs headless Sidebar through caller-owned DOM", () => {
    const preview = renderExample(
      "Sidebar",
      "Custom markup with headless hook",
    );
    const toggle = preview.getByRole("button", { name: "Toggle" });

    fireEvent.click(toggle);

    expect(toggle.getAttribute("aria-expanded")).toBe("false");
  });
  it("runs headless TreeView through caller-owned DOM", () => {
    const preview = renderExample(
      "TreeView",
      "Custom markup with headless hook",
    );

    fireEvent.click(preview.getByText("Parent"));

    expect(preview.getByText("Child")).toBeTruthy();
  });
  it("runs headless NavMenu through caller-owned DOM", () => {
    const preview = renderExample(
      "NavMenu",
      "Custom markup with headless hook",
    );
    const button = preview.getByRole("button", { name: "B" });

    fireEvent.click(button);

    expect(button.getAttribute("aria-current")).toBe("page");
  });
  it("runs headless Stepper through caller-owned DOM", () => {
    const preview = renderExample(
      "Stepper",
      "Custom markup with headless hook",
    );
    const first = preview.getByRole("button", { name: "First" });

    fireEvent.click(first);

    expect(first.getAttribute("aria-current")).toBe("step");
  });
  it("runs headless Pagination through caller-owned DOM", () => {
    const preview = renderExample(
      "Pagination",
      "Custom markup with headless hook",
    );

    fireEvent.click(preview.getByRole("button", { name: "Next" }));

    expect(preview.getByRole("status").textContent).toBe("Page 2");
  });
  it("runs headless SelectableGrid through caller-owned DOM", () => {
    const preview = renderExample(
      "SelectableGrid",
      "Custom markup with headless hook",
    );
    const button = preview.getByRole("gridcell", { name: "B" });

    fireEvent.click(button);

    expect(button.getAttribute("aria-selected")).toBe("true");
  });
  it("runs custom Accordion headings and panels with headless open state", () => {
    const preview = renderExample(
      "Accordion",
      "Custom markup with headless hook",
    );

    expect(preview.getByRole("region").textContent).toBe(
      "Custom general content",
    );

    fireEvent.click(preview.getByRole("button", { name: "Account" }));

    expect(preview.getByRole("region").textContent).toBe(
      "Custom account content",
    );

    fireEvent.click(preview.getByRole("button", { name: "Account" }));

    expect(preview.queryByRole("region")).toBeNull();

    fireEvent.keyDown(preview.getByRole("button", { name: "Account" }), {
      key: "Home",
    });

    expect(document.activeElement).toBe(
      preview.getByRole("button", { name: "General" }),
    );
    expect(
      preview.getByRole("article").querySelector(".gridra-accordion"),
    ).toBeNull();
  });
  it("runs the custom Tabs markup with headless selection and keyboard focus", () => {
    const preview = renderExample(
      "Tabs",
      "Custom markup with headless hook",
    );

    expect(preview.getByRole("tabpanel").textContent).toBe("Custom overview");

    fireEvent.click(preview.getByRole("tab", { name: "Details" }));

    expect(preview.getByRole("tabpanel").textContent).toBe("Custom details");

    fireEvent.keyDown(preview.getByRole("tablist"), { key: "Home" });

    expect(document.activeElement).toBe(
      preview.getByRole("tab", { name: "Overview" }),
    );
    expect(preview.getByRole("tabpanel").textContent).toBe("Custom overview");
    expect(
      preview.getByRole("article").querySelector(".gridra-tabs"),
    ).toBeNull();
  });
  it.each(["Portfolio history", "Horizontal milestones"])(
    "renders %s as a readable history with usable project links",
    (title) => {
      const preview = renderExample("Timeline", title);
      const history = within(
        preview.getByRole("list", { name: "ポートフォリオの活動履歴" }),
      );

      expect(history.getAllByRole("listitem")).toHaveLength(3);
      expect(history.getByText("2022年4月").getAttribute("datetime")).toBe(
        "2022-04",
      );
      expect(history.getByText("2024年から現在").tagName).toBe("SPAN");
      expect(
        history
          .getByRole("link", { name: "プロジェクトを見る" })
          .getAttribute("href"),
      ).toBe("https://example.com/projects");
      expect(history.queryByRole("button")).toBeNull();
      expect(history.queryByRole("progressbar")).toBeNull();
    },
  );

  it.each(["Cards", "Ruler", "Line", "Boxes"])(
    "lets both %s stepper examples navigate by click, advance and reset independently",
    (title) => {
      const preview = renderExample("Stepper", title);
      const variant = title.toLowerCase();
      const checkout = within(
        preview.getByRole("navigation", { name: `${variant} checkout steps` }),
      );
      const setup = within(
        preview.getByRole("navigation", { name: `${variant} setup steps` }),
      );
      const panel = within(
        preview.getByRole("region", { name: "Checkout panel" }),
      );

      expect(panel.getByRole("textbox", { name: "Payment card" })).toBeTruthy();

      fireEvent.click(checkout.getByRole("button", { name: /Confirm/ }));

      expect(
        checkout
          .getByRole("button", { name: /Confirm/ })
          .getAttribute("aria-current"),
      ).toBe("step");
      expect(panel.getByText("Order ready for confirmation.")).toBeTruthy();

      fireEvent.click(checkout.getByRole("button", { name: /Cart/ }));

      expect(
        checkout
          .getByRole("button", { name: /Cart/ })
          .getAttribute("aria-current"),
      ).toBe("step");
      expect(panel.getByRole("spinbutton", { name: "Quantity" })).toBeTruthy();
      expect(
        setup
          .getByRole("button", { name: /Profile/ })
          .getAttribute("aria-current"),
      ).toBe("step");

      fireEvent.click(setup.getByRole("button", { name: /Account/ }));
      fireEvent.click(
        preview.getByRole("button", { name: "Next checkout step" }),
      );

      expect(
        checkout
          .getByRole("button", { name: /Shipping/ })
          .getAttribute("aria-current"),
      ).toBe("step");
      expect(
        panel.getByRole("textbox", { name: "Shipping address" }),
      ).toBeTruthy();
      expect(panel.queryByRole("spinbutton", { name: "Quantity" })).toBeNull();

      fireEvent.click(
        preview.getByRole("button", { name: "Next checkout step" }),
      );
      fireEvent.click(
        preview.getByRole("button", { name: "Next checkout step" }),
      );

      expect(
        checkout
          .getByRole("button", { name: /Confirm/ })
          .getAttribute("aria-current"),
      ).toBe("step");
      expect(panel.getByText("Order ready for confirmation.")).toBeTruthy();
      expect(
        (
          preview.getByRole("button", {
            name: "Next checkout step",
          }) as HTMLButtonElement
        ).disabled,
      ).toBe(true);

      fireEvent.click(preview.getByRole("button", { name: "Next setup step" }));
      fireEvent.click(preview.getByRole("button", { name: "Next setup step" }));

      expect(
        setup
          .getByRole("button", { name: /Preferences/ })
          .getAttribute("aria-current"),
      ).toBe("step");
      expect(
        (
          preview.getByRole("button", {
            name: "Next setup step",
          }) as HTMLButtonElement
        ).disabled,
      ).toBe(true);
      expect(
        setup
          .getByRole("button", { name: /Review/ })
          .getAttribute("aria-current"),
      ).toBeNull();

      fireEvent.click(preview.getByRole("button", { name: "Reset steps" }));

      expect(
        checkout
          .getByRole("button", { name: /Payment/ })
          .getAttribute("aria-current"),
      ).toBe("step");
      expect(
        setup
          .getByRole("button", { name: /Profile/ })
          .getAttribute("aria-current"),
      ).toBe("step");
      expect(
        setup
          .getByRole("button", { name: /Review/ })
          .getAttribute("aria-disabled"),
      ).toBe("true");
    },
  );

  it("moves a node with the keyboard in the useCanvas example", () => {
    const preview = renderExample("useCanvas", "Keyboard and click-to-move");
    const handle = preview.getByRole("button", { name: "Move Source" });

    fireEvent.keyDown(handle, { key: "Enter" });
    fireEvent.keyDown(handle, { key: "ArrowRight" });

    expect(preview.getByRole("status").textContent).toBe("Column 2, row 1");
  });

  it("keeps the handle outside the node button in the custom useCanvas markup", () => {
    const preview = renderExample("useCanvas", "Custom markup with headless hook");
    const handle = preview.getByRole("button", { name: "Move Source" });

    expect(handle.closest("button")).toBeNull();
    expect(handle.parentElement?.style.gridColumn).toBe("1 / span 2");
  });

  it("keeps each Button example separate from the other variants", () => {
    const preview = renderExample("Button", "Sizes");

    expect(
      preview
        .getByRole("button", { name: "Small" })
        .classList.contains("gridra-button--sm"),
    ).toBe(true);
    expect(
      preview
        .getByRole("button", { name: "Large" })
        .classList.contains("gridra-button--lg"),
    ).toBe(true);
    expect(preview.queryByRole("button", { name: "Primary" })).toBeNull();
  });

  it("toggles the Switch example", () => {
    const preview = renderExample("Switch", "Switch with label");
    const toggle = preview.getByRole("switch", { name: /Preview/ });

    expect(toggle.getAttribute("aria-checked")).toBe("true");

    fireEvent.click(toggle);

    expect(toggle.getAttribute("aria-checked")).toBe("false");
  });

  it("opens the actual Dialog from its example trigger", () => {
    const preview = renderExample("Dialog", "Basic trigger dialog");

    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.click(preview.getByRole("button", { name: "Open Dialog" }));

    const dialog = screen.getByRole("dialog", { name: "Confirm" });

    expect(
      within(dialog).getByRole("button", { name: "Proceed" }),
    ).toBeTruthy();

    fireEvent.keyDown(dialog, { key: "Escape" });

    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("edits Inspector cell without dropping other coordinates", () => {
    const preview = renderExample(
      "InspectorPanel",
      "Editing a selected node",
    );
    const x = preview.getByTestId("inspector-x");

    fireEvent.change(x, { target: { value: "8" } });

    expect((x as HTMLInputElement).value).toBe("8");
    expect((preview.getByTestId("inspector-y") as HTMLInputElement).value).toBe(
      "2",
    );
    expect((preview.getByTestId("inspector-w") as HTMLInputElement).value).toBe(
      "3",
    );
  });

  it("edits Properties values", () => {
    const preview = renderExample(
      "PropertiesPanel",
      "Editing properties for a transform node",
    );
    const mode = preview.getByRole("combobox", { name: "Mode" });

    fireEvent.change(mode, { target: { value: "replace" } });

    expect((mode as HTMLSelectElement).value).toBe("replace");

    const intensity = preview.getByRole("spinbutton", { name: "Intensity" });

    fireEvent.change(intensity, { target: { value: "80" } });

    expect((intensity as HTMLInputElement).value).toBe("80");
  });

  it("switches a controlled Tab example", () => {
    const preview = renderExample("Tabs", "Controlled tabs");

    fireEvent.click(preview.getByRole("tab", { name: "Account" }));

    expect(preview.getByRole("tabpanel").textContent).toBe("Account settings");
  });

  it("shows the actual Toast only after activation", () => {
    const preview = renderExample("Toast", "Basic toast");

    expect(screen.queryByRole("status")).toBeNull();

    fireEvent.click(preview.getByRole("button", { name: "Show toast" }));

    expect(screen.getByRole("status").textContent).toBe(
      "File saved successfully",
    );
  });
});

describe("useDialogs documentation examples", () => {
  const click = (name: string) =>
    act(async () => void fireEvent.click(screen.getByRole("button", { name })));

  it.each([
    ["Basic confirm", "Publish page", "OK", "Published"],
    ["Basic confirm", "Publish page", "Cancel", "Canceled"],
    ["Custom markup with headless hook", "Ask to archive", "Yes", "Archived"],
  ])("returns the answer in %s (%s, %s)", async (title, trigger, answer, result) => {
    const preview = renderExample("useDialogs", title);

    await click(trigger);
    expect(screen.getByRole("alertdialog")).toBeTruthy();
    await click(answer);

    expect(preview.getByText(result)).toBeTruthy();
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("asks before deleting and reports it", async () => {
    renderExample("useDialogs", "Destructive confirm");

    await click("Delete project");
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Keep project" }),
    );
    await click("Delete");

    expect(screen.getByRole("status").textContent).toBe("Project deleted");
  });

  it("asks the queued questions one by one", async () => {
    const preview = renderExample("useDialogs", "Several confirms in a row");

    await click("Close all files");
    expect(screen.getByRole("alertdialog", { name: "Save notes.md?" })).toBeTruthy();
    await click("OK");
    expect(screen.getByRole("alertdialog", { name: "Save todo.md?" })).toBeTruthy();
    await click("Cancel");

    expect(preview.getByText("Saved: 1")).toBeTruthy();
  });

  it("shows the translated buttons", async () => {
    renderExample("useDialogs", "Japanese labels");

    await click("ファイルを削除");

    expect(screen.getByRole("button", { name: "はい" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "キャンセル" })).toBeTruthy();
  });
});

describe("SplitPane documentation examples", () => {
  it("feeds updated three-pane sizes back into the controlled preview", () => {
    const preview = renderExample(
      "SplitPane",
      "Three-pane controlled split",
    );
    const [first, second] = preview.getAllByRole("separator");

    fireEvent.keyDown(first, { key: "ArrowRight" });

    expect(first.getAttribute("aria-valuenow")).toBe("32");
    expect(second.getAttribute("aria-valuenow")).toBe("70");

    fireEvent.keyDown(second, { key: "ArrowLeft" });

    expect(second.getAttribute("aria-valuenow")).toBe("68");
  });
});

it("demonstrates the reusable sidebar toggle without changing disabled state", () => {
  const preview = renderExample(
    "Sidebar",
    "Standalone navigation toggle",
  );
  const toggle = preview.getByRole("button", { name: "Open sidebar" });

  fireEvent.click(toggle);

  expect(toggle.getAttribute("aria-expanded")).toBe("true");
  expect(preview.getByText("Navigation content").hidden).toBe(false);

  const disabled = preview.getByRole("button", {
    name: "Unavailable navigation",
  });

  fireEvent.click(disabled);

  expect(disabled.getAttribute("aria-expanded")).toBe("false");
});

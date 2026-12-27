// 操作したあとの状態。画面全体を撮る。
import { expect, type Locator, type Page } from "@playwright/test";
import { basePages, closePopups, headPages, hideDocsText, openDocs, settle, requirePage, shoot, side, skipOnBase, test } from "./helpers.ts";

interface State {
  id: string;
  /** ページ名。改名に備えて候補を並べる。 */
  page: string[];
  /** 操作する要素。最初に一致したものを使う。 */
  target: (page: Page) => Locator;
  /** 操作し、表示が変わるまで待つ。 */
  act: (target: Locator, page: Page) => Promise<void>;
}

const stages = (page: Page) => page.locator(".docs-detail .docs-preview__stage");
// 開いた表示は body 直下に出る。コード例の同じ文字列を拾わないように絞る。
const popupText = (text: string) => (page: Page) => page.locator("body > :not(#root)").getByText(text, { exact: true });
const button = (name: string) => (page: Page) => stages(page).getByRole("button", { name, exact: true }).first();
const clickThenShow = (shown: (page: Page) => Locator) => async (target: Locator, page: Page) => {
  await target.click();
  await expect(shown(page)).toBeVisible();
};
const hoverThenShow = (shown: (page: Page) => Locator) => async (target: Locator, page: Page) => {
  await target.hover();
  await expect(shown(page)).toBeVisible();
};

const states: State[] = [
  { id: "dialog", page: ["Dialog"], target: button("Open Dialog"), act: clickThenShow((page) => page.getByRole("dialog")) },
  { id: "dropdown-menu", page: ["DropdownMenu"], target: button("File"), act: clickThenShow((page) => page.getByRole("menu")) },
  { id: "popover", page: ["Popover"], target: button("Settings"), act: clickThenShow(popupText("Snap to grid")) },
  { id: "tooltip", page: ["Tooltip"], target: button("Hover me"), act: hoverThenShow((page) => page.getByRole("tooltip")) },
  { id: "hover-card", page: ["HoverCard"], target: button("Preview"), act: hoverThenShow(popupText("Fixed-width preview content")) },
  {
    id: "context-menu",
    page: ["ContextMenu"],
    target: (page) => stages(page).getByText("Right-click here"),
    act: async (target, page) => {
      await target.click({ button: "right" });
      await expect(page.getByRole("menu")).toBeVisible();
    },
  },
  { id: "command-palette", page: ["CommandPalette"], target: button("Open command palette"), act: clickThenShow((page) => page.getByRole("dialog")) },
  {
    id: "accordion",
    page: ["Accordion"],
    target: (page) => stages(page).getByRole("button", { name: "Account" }).first(),
    act: async (target) => {
      await target.click();
      await expect(target).toHaveAttribute("aria-expanded", "true");
    },
  },
  {
    id: "tabs",
    page: ["Tabs"],
    target: (page) => stages(page).getByRole("tab", { name: "Account" }).first(),
    act: async (target) => {
      await target.click();
      await expect(target).toHaveAttribute("aria-selected", "true");
    },
  },
  {
    id: "focus-ring",
    page: ["Button"],
    target: button("Primary"),
    act: async (target, page) => {
      // キー操作の直後のフォーカスは :focus-visible になる。
      await page.keyboard.press("Shift");
      await target.focus();
      await expect(target).toBeFocused();
    },
  },
  {
    id: "checkbox-toggled",
    page: ["Checkbox"],
    target: (page) => stages(page).getByRole("checkbox").first(),
    act: async (target) => {
      const before = await target.isChecked();
      // input は装飾の下にあるため、キーで切り替える。
      await target.press("Space");
      await expect(target).toBeChecked({ checked: !before });
    },
  },
  {
    id: "toast",
    page: ["Cue", "Toast"],
    target: button("Show toast"),
    act: clickThenShow((page) => page.locator(".gridra-toast")),
  },
  { id: "confirm", page: ["useDialogs"], target: button("Delete project"), act: clickThenShow((page) => page.getByRole("alertdialog")) },
  {
    id: "canvas-picked",
    page: ["useCanvas"],
    target: button("Move Source"),
    act: async (target) => {
      // ドラッグせずに押すと、つかんだ状態になる。
      await target.click();
      await expect(target).toHaveAttribute("data-gridra-canvas-picked", "");
    },
  },
];

for (const state of states) {
  test(`state ${state.id}`, async ({ page }) => {
    const known = side === "base" ? basePages : headPages;
    const name = state.page.find((candidate) => known.includes(candidate)) ?? state.page[0];
    requirePage(name);
    // 撮影中に自動で閉じないように、長いタイマーは動かさない。
    await page.addInitScript(() => {
      const original = window.setTimeout.bind(window);
      window.setTimeout = ((handler: TimerHandler, delay?: number, ...args: unknown[]) =>
        (delay ?? 0) >= 2000 ? 0 : original(handler, delay, ...args)) as typeof window.setTimeout;
    });
    await openDocs(page, name);
    await closePopups(page);
    await hideDocsText(page);
    const target = state.target(page);
    try {
      await target.evaluate((element) => element.scrollIntoView({ block: "center" }));
      await state.act(target, page);
    } catch (error) {
      // PR で例や表示名を変えると、基準側では同じ操作ができない。
      if (side === "base") skipOnBase(`${state.id} の操作ができません`);
      throw error;
    }
    await settle(page);
    await shoot(page, `state-${state.id}`);
  });
}

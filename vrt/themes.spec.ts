import { expect } from "@playwright/test";
import { openDocs, settle, requirePage, shootDocsPage, side, skipOnBase, test } from "./helpers.ts";

// dark は pages.spec.ts で全ページを撮る。他のテーマは代表ページだけを撮る。
const themes = ["light", "midnight", "forest", "ember"];
const themePages = ["Alert", "Badge", "Button", "Checkbox", "DescriptionList", "Dialog", "Input", "Panel", "Tabs"];

for (const theme of themes) {
  for (const name of themePages) {
    test(`theme ${theme} ${name}`, async ({ page }, info) => {
      test.skip(info.project.name !== "desktop", "テーマはデスクトップだけ");
      requirePage(name);
      await openDocs(page, name);
      const select = page.getByRole("combobox", { name: "Documentation theme" });
      if (side === "base" && await select.locator(`option[value="${theme}"]`).count() === 0) skipOnBase(`${theme} テーマがありません`);
      await select.selectOption(theme);
      await settle(page);
      await shootDocsPage(page, `theme-${theme}-${name}`);
    });
  }
}

test("theme list matches the header select", async ({ page }, info) => {
  test.skip(side !== "head" || info.project.name !== "desktop", "作業ツリー側で 1 回だけ確認する");
  await page.goto("/docs");
  const options = await page.getByRole("combobox", { name: "Documentation theme" }).locator("option")
    .evaluateAll((elements) => elements.map((element) => (element as HTMLOptionElement).value));
  expect(options).toEqual(["dark", ...themes]);
});

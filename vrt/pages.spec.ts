import { expect } from "@playwright/test";
import { allPages, basePages, headPages, openDocs, settle, shootDocsPage, side, test } from "./helpers.ts";

for (const name of allPages) {
  test(`docs ${name}`, async ({ page }) => {
    // 片方にしかないページは、run.mjs が「追加」「削除」として数える。
    test.skip(!(side === "base" ? basePages : headPages).includes(name), "このビルドにないページ");
    await openDocs(page, name);
    await shootDocsPage(page, name);
  });
}

// ソースから読んだ一覧に漏れがないことを、画面の一覧と突き合わせる。
test("docs page list matches the sidebar", async ({ page }, info) => {
  test.skip(side !== "head" || info.project.name !== "desktop", "作業ツリー側で 1 回だけ確認する");
  await page.goto("/docs");
  await settle(page);
  await page.getByRole("button", { name: "Expand all" }).click();
  const shown = await page.locator(".docs-sidebar .docs-tree-component").allTextContents();
  expect(shown.map((text) => text.trim()).sort()).toEqual([...headPages].sort());
});

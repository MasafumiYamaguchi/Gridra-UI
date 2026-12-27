// `/` のキャンバス。新旧どちらの API でも動くように、DOM と role だけで操作する。
import { expect, type Page } from "@playwright/test";
import { settle, shoot, test } from "./helpers.ts";

async function openCanvas(page: Page) {
  await page.goto("/");
  await expect(page.locator(".gridra-node").first()).toBeVisible();
  await expect(page.locator(".gridra-connection-line").first()).toBeAttached();
  await settle(page);
}

test("canvas initial", async ({ page }) => {
  await openCanvas(page);
  await shoot(page, "canvas-initial");
});

test.describe("canvas interactions", () => {
  test.beforeEach(({}, info) => {
    test.skip(info.project.name !== "desktop", "操作はデスクトップだけ");
  });

  test("canvas dragging", async ({ page }) => {
    await openCanvas(page);
    const handle = page.locator(".gridra-drag-handle").first();
    const box = await handle.boundingBox();
    const node = await page.locator(".gridra-node").first().boundingBox();
    expect(box && node).toBeTruthy();
    const x = box!.x + box!.width / 2;
    const y = box!.y + box!.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    // 1 行上へ動かし、他のノードと上端をそろえる。
    await page.mouse.move(x + node!.width / 4, y - node!.height / 2, { steps: 8 });
    await expect(page.locator(".gridra-snap-guide").first()).toBeAttached();
    await settle(page);
    await shoot(page, "canvas-dragging");
    await page.mouse.up();
  });

  test("canvas inspector width", async ({ page }) => {
    await openCanvas(page);
    const input = page.getByTestId("inspector-w");
    await input.fill("6");
    await input.press("Tab");
    await input.blur();
    await expect(input).toHaveValue("6");
    await input.scrollIntoViewIfNeeded();
    await settle(page);
    await shoot(page, "canvas-inspector-width");
  });

  test("canvas connection selected", async ({ page }) => {
    await openCanvas(page);
    // 曲線の中点を押す。
    const point = await page.locator(".gridra-connection-line").first().evaluate((element) => {
      const path = element as SVGPathElement;
      const middle = path.getPointAtLength(path.getTotalLength() / 2).matrixTransform(path.getScreenCTM()!);
      return { x: middle.x, y: middle.y };
    });
    await page.mouse.click(point.x, point.y);
    await expect(page.locator(".gridra-connection-line--selected")).toBeAttached();
    await page.mouse.move(0, 0);
    await settle(page);
    await shoot(page, "canvas-connection-selected");
  });
});

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { expect, test as base, type Locator, type Page } from "@playwright/test";
import { compare } from "./compare.ts";

export const side = process.env.VRT_SIDE === "base" ? "base" : "head";

const readList = (name: string): string[] => JSON.parse(process.env[name] ?? "[]") as string[];
export const basePages = readList("VRT_PAGES_BASE");
export const headPages = readList("VRT_PAGES_HEAD");
export const allPages = [...new Set([...basePages, ...headPages])].sort();

export const test = base.extend<{ guard: void }>({
  guard: [async ({ page }, use) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    // 外部への通信は結果が揺れるため止める。
    await page.route(/^https?:\/\/(?!127\.0\.0\.1[:/])/, (route) => route.abort());
    // 開くときの移動中に位置を測ると数 px ずれるため、アニメーションを止めておく。
    await page.addInitScript(() => {
      addEventListener("DOMContentLoaded", () => {
        const style = document.createElement("style");
        style.textContent = `*, *::before, *::after { animation: none !important; transition: none !important; }
          [data-vrt-hide="display"] { display: none !important; }
          [data-vrt-hide="visibility"], [data-vrt-hide="visibility"] * { visibility: hidden !important; }`;
        document.head.append(style);
      });
    });
    await use();
    expect(errors, "ページで例外が発生しました").toEqual([]);
  }, { auto: true }],
});

/** フォント・画像の読み込みと、描画 2 回分を待つ。 */
export async function settle(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(Array.from(document.images, (image) => image.decode().catch(() => undefined)));
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  });
}

/** 基準側で撮れない理由を残して飛ばす。作業ツリー側では「新規」の画像になる。 */
export function skipOnBase(reason: string): never {
  base.info().annotations.push({ type: "vrt-skip", description: reason });
  base.skip(true, reason);
  throw new Error(reason);
}

/** 操作やテーマの一覧に書いたページが、撮る側にあることを確かめる。 */
export function requirePage(name: string) {
  if (side === "base" ? basePages.includes(name) : headPages.includes(name)) return;
  if (side === "base") skipOnBase(`${name} のページがありません`);
  // 削除や改名をした PR の中で、一覧も直してもらう。
  throw new Error(`ページがありません: ${name}。vrt/ の一覧を更新してください。`);
}

export async function openDocs(page: Page, name: string) {
  await page.goto(`/docs#docs-${name}`);
  await expect(page.locator(".docs-detail__title")).toHaveText(name);
  await settle(page);
}

/** 文章の変更で位置が変わらないように、プレビュー以外を隠す。body 直下の Portal は残る。 */
export async function hideDocsText(page: Page) {
  await page.evaluate(() => {
    const stage = ".docs-preview__stage";
    const detail = document.querySelector(".docs-detail");
    if (!detail) throw new Error(".docs-detail がありません");
    const walk = (element: Element) => {
      for (const child of element.children) {
        if (child.matches(stage)) continue;
        if (child.querySelector(stage)) walk(child);
        else child.setAttribute("data-vrt-hide", "display");
      }
    };
    walk(detail);
    // 外側は幅を保つため、場所を残して隠す。
    for (let node: Element = detail; node.parentElement && !node.classList.contains("docs-root"); node = node.parentElement) {
      for (const sibling of node.parentElement.children) {
        if (sibling !== node) sibling.setAttribute("data-vrt-hide", "visibility");
      }
    }
  });
}

export function hasPopup(page: Page) {
  return page.evaluate(() => Array.from(document.body.children)
    .filter((element) => element.id !== "root" && element.tagName !== "SCRIPT")
    .some((element) => [element, ...element.querySelectorAll("*")].some((node) => {
      const box = node.getBoundingClientRect();
      // 読み上げ専用の1pxの領域は、画面に出ないので数えない。
      return box.width > 1 && box.height > 1 && getComputedStyle(node).visibility !== "hidden";
    })));
}

export async function closePopups(page: Page) {
  for (let count = 0; count < 5 && await hasPopup(page); count += 1) {
    await page.keyboard.press("Escape");
    await settle(page);
  }
  expect(await hasPopup(page), "開いたままの表示があります").toBe(false);
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.mouse.move(0, 0);
}

/** 続けて撮った 2 枚が同じになるまで撮り直す。 */
async function stableShot(target: Page | Locator) {
  const take = () => target.screenshot({ animations: "disabled", caret: "hide", scale: "css" });
  let previous = await take();
  for (let count = 0; count < 10; count += 1) {
    const next = await take();
    if (!compare(previous, next).different) return next;
    previous = next;
  }
  throw new Error("表示が安定しないため撮影できません");
}

/** 1 枚撮る。基準側は保存し、作業ツリー側は比べる。結果は annotation に残し、run.mjs が集計する。 */
export async function shoot(target: Page | Locator, name: string, title = "") {
  const info = base.info();
  const file = `${info.project.name}/${name}.png`;
  const note = (type: string) => info.annotations.push({ type, description: JSON.stringify({ file, title }) });
  const attach = (kind: string, body: Buffer) => info.attach(`${name}-${kind}.png`, { body, contentType: "image/png" });
  const path = join(process.env.VRT_OUT!, "snapshots", file);
  const actual = await stableShot(target);

  if (side === "base") {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, actual);
    note("vrt-shot");
    return;
  }
  if (!existsSync(path)) {
    await attach("actual", actual);
    note("vrt-new");
    return;
  }
  note("vrt-shot");
  const expected = readFileSync(path);
  const result = compare(expected, actual);
  if (!result.different) return;
  // この名前で添付すると、レポートで並べて見比べられる。
  await attach("expected", expected);
  await attach("actual", actual);
  if (result.image) await attach("diff", result.image);
  note("vrt-diff");
  expect.soft(result.different, `${file}: ${result.summary}`).toBe(false);
}

/** 本文のスクロール領域より高いプレビューは欠けるため、撮る間だけ画面を高くする。 */
async function withRoomFor(page: Page, stage: Locator, action: () => Promise<void>) {
  const size = page.viewportSize()!;
  const height = await stage.evaluate((element) => Math.ceil(element.getBoundingClientRect().height));
  const room = await page.locator(".docs-reader").evaluate((element) => element.clientHeight);
  if (height <= room) return action();
  await page.setViewportSize({ width: size.width, height: size.height + height - room });
  await settle(page);
  await action();
  await page.setViewportSize(size);
  await settle(page);
}

/** ページ内のプレビューをすべて撮る。開いている表示があれば、先に画面全体を撮って閉じる。 */
export async function shootDocsPage(page: Page, prefix: string) {
  await hideDocsText(page);
  await settle(page);
  if (await hasPopup(page)) {
    await shoot(page, `${prefix}-open`);
    await closePopups(page);
  }
  const stages = page.locator(".docs-detail .docs-preview__stage");
  const count = await stages.count();
  expect(count, "プレビューがありません").toBeGreaterThan(0);
  for (let index = 0; index < count; index += 1) {
    const stage = stages.nth(index);
    const title = await stage.evaluate((element) => element.closest(".docs-example")?.getAttribute("data-example-title") ?? "");
    await withRoomFor(page, stage, () => shoot(stage, `${prefix}-${String(index).padStart(2, "0")}`, title));
  }
}

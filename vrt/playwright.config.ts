import { join } from "node:path";
import { defineConfig } from "@playwright/test";

const out = process.env.VRT_OUT ?? "../.vrt";
const side = process.env.VRT_SIDE ?? "head";

export default defineConfig({
  testDir: ".",
  testMatch: "*.spec.ts",
  outputDir: join(out, "results", side),
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  // 手元では、ほかの作業を妨げないように同時に開く数を抑える。
  workers: process.env.CI ? "100%" : 4,
  timeout: 120_000,
  globalTimeout: 10 * 60_000,
  reporter: [
    ["line"],
    ["json", { outputFile: join(out, "results", `${side}.json`) }],
    ["html", { outputFolder: join(out, side === "head" ? "report" : "report-base"), open: "never" }],
  ],
  expect: { timeout: 10_000 },
  use: {
    baseURL: process.env.VRT_BASE_URL,
    channel: "chrome",
    launchOptions: {
      // 描画のたびに輪郭の画素が揺れないように、GPU と部分的な描き直しを使わない。
      args: ["--disable-gpu", "--disable-partial-raster", "--disable-skia-runtime-opts", "--force-color-profile=srgb"],
    },
    actionTimeout: 10_000,
    deviceScaleFactor: 1,
    colorScheme: "dark",
    locale: "en-US",
    timezoneId: "UTC",
    contextOptions: { reducedMotion: "reduce" },
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
    { name: "mobile", use: { viewport: { width: 375, height: 812 } } },
  ],
});

// 見た目の回帰テスト。基準コミットと作業ツリーを同じ端末で撮って比べる。
// 終了コード: 0 = 差分なし / 10 = 見た目の差分あり / それ以外 = ツールの失敗
// 1 は Node や npm 自身の失敗でも返るため、差分には使わない。
import { spawn } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { stripVTControlCharacters } from "node:util";
import { collectPageNames } from "./pages.mjs";
import { serve } from "./server.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, ".vrt");
const started = Date.now();

function parseArgs(args) {
  let base;
  const rest = [];
  for (let index = 0; index < args.length; index += 1) {
    if (args[index] === "--base") base = args[(index += 1)];
    else if (args[index].startsWith("--base=")) base = args[index].slice("--base=".length);
    else rest.push(args[index]);
  }
  if (!base) throw new Error("基準を指定してください: npm run vrt -- --base <git ref>");
  return { base, rest };
}

/** 引数は配列で渡し、シェルを通さない。出力は記録し、失敗時に末尾を出す。 */
function run(command, args, { cwd = root, env = process.env, log, inherit = false } = {}) {
  return new Promise((done, fail) => {
    const child = spawn(command, args, { cwd, env, stdio: inherit ? "inherit" : ["ignore", "pipe", "pipe"] });
    let output = "";
    child.stdout?.on("data", (chunk) => (output += chunk));
    child.stderr?.on("data", (chunk) => (output += chunk));
    child.on("error", fail);
    child.on("close", (code) => {
      if (log) writeFileSync(log, output);
      done({ code, output });
    });
  });
}

async function must(command, args, options) {
  const { code, output } = await run(command, args, options);
  if (code !== 0) throw new Error(`失敗しました (${code}): ${command} ${args.join(" ")}\n${output.slice(-4000)}`);
  return output;
}

// 親の npm run の設定を子の npm ci に引き継ぐと、作業ツリー側を対象にしてしまう。
const cleanEnv = Object.fromEntries(
  Object.entries(process.env).filter(([key]) => !/^(npm_|init_cwd$)/i.test(key)),
);

function npmCli() {
  const candidates = [
    process.env.npm_execpath,
    join(dirname(process.execPath), "node_modules/npm/bin/npm-cli.js"),
    join(dirname(process.execPath), "../lib/node_modules/npm/bin/npm-cli.js"),
  ];
  const found = candidates.find((path) => path && existsSync(path));
  if (!found) throw new Error("npm-cli.js が見つかりません");
  return found;
}

function viteBuild(repo, outDir, log) {
  const vite = join(repo, "node_modules/vite/bin/vite.js");
  return must(process.execPath, [vite, "build", "--outDir", outDir, "--emptyOutDir"], {
    cwd: join(repo, "apps/playground"),
    env: cleanEnv,
    log,
  });
}

/** 基準のビルドは 1 つ 100MB ほどあるため、最近使った 2 つだけ残す。 */
function pruneBases(current) {
  const parent = join(out, "base");
  if (!existsSync(parent)) return;
  const usedAt = (name) => {
    const marker = join(parent, name, "complete");
    return existsSync(marker) ? statSync(marker).mtimeMs : 0;
  };
  const others = readdirSync(parent).filter((name) => name !== current).sort((a, b) => usedAt(b) - usedAt(a));
  for (const name of others.slice(1)) rmSync(join(parent, name), { recursive: true, force: true });
}

async function buildBase(sha) {
  const dir = join(out, "base", sha);
  const repo = join(dir, "repo");
  const dist = join(dir, "dist");
  const marker = join(dir, "complete");
  if (existsSync(marker)) {
    writeFileSync(marker, sha);
    console.log("基準のビルドを再利用します。");
    return { repo, dist };
  }
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(repo, { recursive: true });
  const archive = join(dir, "source.tar");
  await must("git", ["archive", "--format=tar", `--output=${archive}`, sha]);
  // Windows では Git 同梱の tar が "C:" を接続先と解釈するため、OS 標準のものを使う。
  const tar = process.platform === "win32" ? join(process.env.SystemRoot ?? "C:\\Windows", "System32/tar.exe") : "tar";
  await must(tar, ["-xf", archive, "-C", repo]);
  rmSync(archive);
  // theme はワークスペースのリンクで解決されるため、基準側に専用の node_modules を入れる。
  await must(process.execPath, [npmCli(), "ci", "--no-audit", "--no-fund"], {
    cwd: repo,
    env: cleanEnv,
    log: join(out, "logs/base-install.log"),
  });
  await viteBuild(repo, dist, join(out, "logs/base-build.log"));
  writeFileSync(marker, sha);
  return { repo, dist };
}

async function playwright(side, url, pages, rest) {
  const json = join(out, `results/${side}.json`);
  const cli = join(root, "node_modules/@playwright/test/cli.js");
  const { code } = await run(process.execPath, [cli, "test", "-c", "vrt/playwright.config.ts", ...rest], {
    env: {
      ...process.env,
      VRT_SIDE: side,
      VRT_BASE_URL: url,
      VRT_OUT: out,
      VRT_PAGES_BASE: JSON.stringify(pages.base),
      VRT_PAGES_HEAD: JSON.stringify(pages.head),
    },
    inherit: true,
  });
  if (!existsSync(json)) throw new Error(`Playwright の結果がありません (${side})`);
  const result = readReport(JSON.parse(readFileSync(json, "utf8")));
  if (code !== 0 && !result.diffs.size && !result.failures.length) result.failures.push(`Playwright が ${code} で終了しました`);
  return result;
}

/** 要約用に、色の指定を除いた先頭の数行にする。 */
const brief = (message) => stripVTControlCharacters(message).split("\n").filter(Boolean).slice(0, 3).join(" ");

/** JSON レポートを、撮影した画像・差分・ツールの失敗に分ける。 */
function readReport(report) {
  const shots = new Map();
  const diffs = new Map();
  const added = new Map();
  const skipped = new Set();
  const failures = (report.errors ?? []).map((error) => brief(error.message));
  let ran = 0;
  const visit = (suite) => {
    for (const child of suite.suites ?? []) visit(child);
    for (const spec of suite.specs ?? []) {
      for (const test of spec.tests) {
        const result = test.results.at(-1);
        if (!result) continue;
        const annotations = result.annotations ?? test.annotations ?? [];
        for (const { type, description } of annotations) if (type === "vrt-skip") skipped.add(description);
        if (result.status === "skipped") continue;
        ran += 1;
        let diffCount = 0;
        for (const { type, description } of annotations) {
          if (!["vrt-shot", "vrt-new", "vrt-diff"].includes(type)) continue;
          const { file, title } = JSON.parse(description);
          if (type === "vrt-shot") shots.set(file, title);
          if (type === "vrt-new") added.set(file, title);
          if (type === "vrt-diff") {
            diffs.set(file, title);
            diffCount += 1;
          }
        }
        const errors = result.errors ?? [];
        // 画像の不一致だけで失敗した場合を除き、ツールの失敗とする。
        const onlyDiffs = result.status === "failed" && diffCount > 0 && errors.length === diffCount;
        if (result.status !== "passed" && !onlyDiffs) {
          failures.push(`[${test.projectName}] ${spec.title}: ${brief(errors[0]?.message ?? result.status)}`);
        }
      }
    }
  };
  for (const suite of report.suites ?? []) visit(suite);
  if (ran === 0 && skipped.size === 0) failures.push("実行されたテストがありません");
  return { shots, diffs, added, skipped, failures };
}

function snapshotFiles() {
  const dir = join(out, "snapshots");
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true })
    .map((path) => String(path).replaceAll("\\", "/"))
    .filter((path) => path.endsWith(".png"));
}

function finish(code, lines) {
  lines.push(`経過時間: ${Math.round((Date.now() - started) / 1000)} 秒`);
  console.log(`\n${lines.join("\n")}`);
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## VRT\n\n${lines.join("  \n")}\n`);
  }
  process.exitCode = code;
}

async function main() {
  const { base, rest } = parseArgs(process.argv.slice(2));
  const sha = (await must("git", ["rev-parse", "--verify", "--end-of-options", `${base}^{commit}`])).trim();
  console.log(`基準: ${base} (${sha})`);

  for (const entry of ["snapshots", "results", "report", "report-base", "head-dist", "logs"]) {
    rmSync(join(out, entry), { recursive: true, force: true });
  }
  mkdirSync(join(out, "logs"), { recursive: true });

  const headDist = join(out, "head-dist");
  // 片方が失敗しても、もう片方の子プロセスの終了を待つ。
  const builds = await Promise.allSettled([buildBase(sha), viteBuild(root, headDist, join(out, "logs/head-build.log"))]);
  const rejected = builds.find((build) => build.status === "rejected");
  if (rejected) throw rejected.reason;
  const built = builds[0].value;
  pruneBases(sha);

  const pages = { base: collectPageNames(built.repo), head: collectPageNames(root) };
  const servers = [await serve(built.dist), await serve(headDist)];
  try {
    const baseResult = await playwright("base", servers[0].url, pages, rest);
    if (baseResult.failures.length || baseResult.diffs.size) {
      finish(2, [`基準: ${sha}`, "基準側の撮影に失敗しました。", ...baseResult.failures.map((text) => `- ${text}`),
        `レポート: ${relative(root, join(out, "report-base/index.html"))}`]);
      return;
    }
    const head = await playwright("head", servers[1].url, pages, rest);

    const removed = snapshotFiles().filter((file) => !head.shots.has(file) && !head.added.has(file));
    // 対象を絞ったときは、ページ全体の増減を数えない。
    const removedPages = rest.length ? [] : pages.base.filter((name) => !pages.head.includes(name));
    const newPages = rest.length ? [] : pages.head.filter((name) => !pages.base.includes(name));
    const list = (heading, entries) => entries.length
      ? [`${heading} (${entries.length}):`, ...entries.sort().map((entry) => `- ${entry}`)]
      : [];
    const named = (map) => [...map].map(([file, title]) => (title ? `${file} (${title})` : file));
    const lines = [
      `基準: ${sha}`,
      `比較した画像: ${head.shots.size}`,
      ...list("差分", named(head.diffs)),
      ...list("新規", named(head.added)),
      ...list(head.failures.length ? "撮れなかった画像（失敗または削除）" : "削除", removed.map((file) => `${file}${baseResult.shots.get(file) ? ` (${baseResult.shots.get(file)})` : ""}`)),
      ...list("削除されたページ", removedPages),
      ...list("追加されたページ", newPages),
      ...list("基準側で撮れなかったもの", [...baseResult.skipped]),
      ...list("ツールの失敗", head.failures),
    ];
    const changed = head.diffs.size + head.added.size + removed.length + removedPages.length;
    let code = changed ? 10 : 0;
    if (head.failures.length) code = 2;
    lines.push({ 0: "見た目の差分はありません。", 10: "見た目の差分があります。", 2: "テストの実行に失敗しました。" }[code]);
    lines.push(`レポート: ${relative(root, join(out, "report/index.html"))}`);
    finish(code, lines);
  } finally {
    for (const server of servers) server.close();
  }
}

main().catch((error) => finish(2, ["ツールの失敗:", String(error?.message ?? error)]));

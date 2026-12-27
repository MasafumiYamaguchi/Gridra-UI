# Development Notes

## ドキュメントのバージョン

ドキュメントに表示するバージョンは、ルートの `package.json` の `version` を参照する。
Docs画面のヘッダーはこの値を直接読み込むため、次回の起動・ビルド時に反映される。
READMEは参照先へのリンクとし、バージョン番号を直接記載しない。
各公開パッケージの `package.json` と内部依存のバージョンは、リリース時に別途更新する。

## API整理の方針（1.0未満）

重複したコンポーネントや曖昧なAPIを整理する際は、破壊的変更を許容する。
旧APIとの互換性だけを理由に別名やラッパーを残さず、使い分けを減らす。
削除するAPIと移行先は、PRの説明と該当ドキュメントに明記する。
追加するコードの説明コメントは日本語で記述する。

0.4.0以降のAPI名と説明は[用語集](./GLOSSARY.md)に、役割・キー操作・フォーカスなどは
[アクセシビリティ方針](./ACCESSIBILITY.md)に従う。
変更の全体は[0.4.0 新旧API対応表](./API_REDESIGN_0.4.0.md)にまとめる。

## Testing Workflow

Codex should add or update tests together with implementation changes when the behavior is meaningful enough to verify.

When adding or changing functionality:

1. Codex implements the production code.
2. Codex adds focused tests for the changed behavior.
3. Codex runs the relevant test command.
4. Codex runs typecheck or build when the change affects exported APIs or application wiring.
5. Codex summarizes what was tested and any remaining risk.

Codex may add new test files or new test cases by default when adding a component or behavior.

Testing preferences:

- Keep tests focused on public behavior and stable DOM/API contracts.
- Put React component tests beside the component implementation, inside `packages/react/src/components/<ComponentName>`.
- Avoid over-testing implementation details that would make refactors noisy.
- Prefer adding narrow regression tests for interaction logic such as selection, dragging, resizing, and connections.
- If a test would require brittle browser geometry, explain the tradeoff and cover the stable part instead.

## Package boundaries

- `@gridra-ui/core`: framework-independent types and pure calculations.
- `@gridra-ui/headless`: React interaction/state hooks, ARIA bindings, and reusable DOM subscriptions. It must not import the styled React package or theme CSS, choose visual variants, or supply decorative markup.
- `@gridra-ui/react`: Gridra DOM composition, decorative elements, sizes/variants, and theme integration. Reuse headless behavior rather than maintaining a second implementation.
- `@gridra-ui/theme`: design tokens, component CSS, and named palettes.

Dependency direction is `react → headless → core`; theme CSS is explicitly imported by the consumer.
`@gridra-ui/core/internal` and `@gridra-ui/headless/internal` are for GRIDRA packages only and carry no compatibility guarantee.
Headless getters compose consumer handlers and refs. A consumer's `preventDefault()` cancels the added behavior.
CSS needed to express geometry or make a pointer operation work is structural; colors, typography, spacing presets, and decoration belong to the styled layer.
Keep existing component APIs and CSS contracts while moving behavior. Track unmigrated components explicitly in `COMPONENT_ROADMAP.md`; adding the package alone does not make every existing component headless.
Put headless tests beside their implementation in `packages/headless/src`. Verify caller-owned DOM without theme CSS as well as the existing styled integration tests.

## Effects

Use an effect only to synchronize with something outside React: DOM focus, document or window listeners, observers and timers. Component hooks should call a shared hook from `packages/headless/src/internal` instead of writing their own effect.

- `usePortalMounted`: whether an overlay may render into `document.body`. It stays `false` for the first commit so that nested overlays open from the start are drawn in the right order.
- `useModalFocus`: initial focus and focus restoration for modals. Pass whether the DOM is rendered, not only `open`.
- `useOverlayLayer`: stacking order, Escape, outside press and Tab for every overlay.
- `useFloatingPosition` / `useFloatingUpdates`: measuring and repositioning.
- `useTimer`: a delay that is cleared on unmount.

Do not copy props or derived values into state with an effect; it renders the stale value once. Calculate the value during render, or use `useStateWithReset` when user input must survive until a key changes.

## Canvas state contract

`useCanvas` is controlled-only: `state` and `onStateChange(next, previous)`.
The caller owns nodes with `cell`, connections and both selection arrays.
The hook owns only transient pointer operations and preview geometry.
Do not introduce a required canvas/root component or parallel cell/selection sources.
Visual nodes take ordinary button props and `aria-pressed`; getters supply the interaction bindings.

## Controlled State Contracts

Use controlled and uncontrolled APIs consistently when a component owns user-editable state.

- Prefer `value` / `defaultValue` / `onValueChange` for generic values.
- Prefer domain-specific names when they make the API clearer, such as `open` / `defaultOpen` / `onOpenChange`, `page` / `defaultPage` / `onPageChange`, or `expandedIds` / `defaultExpandedIds` / `onExpandedIdsChange`.
- Change callbacks should receive `(next, previous)` when the previous value is meaningful to consumers.
- Controlled props should be treated as the source of truth. Internal state should only update when the controlling prop is `undefined`.
- Do not fire change callbacks when the requested next value is equivalent to the current resolved value.
- Sanitize invalid, missing, disabled, or out-of-range values before rendering.
- When a component has both a raw prop value and a sanitized resolved value, emit callback `previous` values based on the public resolved behavior, not surprising internal fallback details.
- Keep sanitization in the component when it depends on component-specific data such as valid item ids, disabled items, page counts, or min/max ranges.
- Use `useControllableValue` for simple state contracts. Keep a local implementation only when resolved state needs component-specific fallback or validation before callback emission.

## Option Surface Guidelines

Treat option complexity as an API design problem, not only a typing problem.

- Start with the smallest prop surface that supports the primary use case.
- Prefer explicit domain props over generic `options` bags when the setting changes public behavior.
- Group settings into an object only when consumers naturally think about them as one concept, such as positioning, pagination, or formatting.
- Prefer composition slots or item metadata when the caller needs to customize rendered content, not just toggle a visual variant.
- Avoid adding booleans that can conflict with existing variants or modes; use a single discriminated mode when states are mutually exclusive.
- Document the recommended path before documenting every escape hatch.
- When an option affects controlled state, accessibility, layout, or event timing, add at least one focused test around that interaction.

Test case coverage should include both expected paths and failure or edge paths.

When adding or changing behavior, consider these test angles:

- Normal path: the intended user action or API call produces the expected visible result or state update.
- Invalid input: missing, malformed, unsupported, or out-of-range values are ignored, clamped, rejected, or surfaced in the documented way.
- Boundary values: minimum, maximum, empty, single-item, and repeated-item cases behave consistently.
- Disabled or unavailable state: interactions do nothing, preserve state, or expose the expected disabled affordance.
- Conflicting interactions: overlapping actions such as drag while selected, resize after selection, cancel during an operation, or repeated pointer events do not leave stale state behind.
- Regression cases: a previously fixed bug gets a focused test that would fail if the bug returns.
- Error recovery: failures leave the component or API in a stable state and allow the user to continue where applicable.

For each meaningful behavior change, Codex should decide whether at least one negative or edge-case test is useful. If not adding one, summarize why the normal-path coverage is sufficient.

## 文言

部品が画面に出す文言や読み上げる文言は、コンポーネントに直接書かず、`packages/react/src/internal/labels.ts` の `Labels` に追加して `useLabels` から受け取ってください。

## Component Test Checklist

Use this checklist when adding a component or refactoring shared component behavior.

- Root contract: stable root element, base class name, variant/size class names, and `className` passthrough.
- Attribute passthrough: relevant native props, `style`, `id`, `aria-*`, and `data-*` land on the intended element.
- Accessibility: role, label, description, current/selected/expanded/disabled state, and decorative `aria-hidden` behavior match the public contract.
- Controlled state: controlled props do not mutate internal state directly, uncontrolled defaults initialize once, and callbacks receive `(next, previous)` where promised.
- Disabled state: pointer, keyboard, and callback behavior are inert or constrained as documented.
- Keyboard interaction: arrow keys, Home/End, Enter/Space, Escape, Tab, and focus return are covered for interactive widgets where applicable.
- Boundary values: empty arrays, single item, duplicate ids, missing ids, invalid numbers, min/max, and clamped values behave predictably.
- Composition: custom render props, custom children, existing event handlers, and refs compose without stealing consumer behavior.
- Portal/floating behavior: open/close state, outside pointerdown, Escape, scroll/resize repositioning, and theme inheritance are covered when relevant.
- Spatial interaction: pointer capture, drag/resize cancellation, snap guides, selection modifiers, duplicate connection rejection, and callback emission are covered for canvas-like components.

## Local verification and documentation

依存関係はルートで `npm ci` を実行し、lockfile のバージョンを使います。
`npm run test` は core / React / theme の検証と playground のテストを実行します。
`npm run typecheck` は TypeScript project references 全体と `vrt/`、`npm run build` は
core / React の配布ファイルと Vite playground（コンポーネントドキュメント）をビルドします。
現在 lint スクリプトと Storybook はありません。
GitHub Actions は `ci.yml`（ビルド・テスト・型検査）と `vrt.yml`（見た目の比較）の 2 つです。
変更時は `git diff --check` も実行してください（静的 lint の代わりではありません）。

対象を絞る例:

```bash
npm --workspace @gridra-ui/react test -- SplitPane
npm --workspace @gridra-ui/playground test -- example-scenes
npm --workspace @gridra-ui/playground run build
```

SplitPane は `splitPaneSizing.ts` に純粋な割合計算を置き、コンポーネント側で
状態・DOM・入力イベントを扱います。ポインターとキーボードの更新は同じ関数を通し、
同じ割合への操作では通知しません。pointer cancel / capture 喪失でドラッグを終了します。
公開 exports、CSS class / custom property 名は変更しないでください。

ドキュメントの props / コード例は `apps/playground/src/componentDocs/data/components/`、
操作可能な例は `example-scenes.tsx` にあります。両方を同時に更新し、
`example-scenes.test.tsx` で操作を検証してください。README のクイックスタートは
`apps/playground/src/QuickStart.tsx` と揃え、通常の型検査とビルドで確認します。

## 見た目の回帰テスト（VRT）

基準コミットと作業ツリーの playground を同じ端末でビルドし、Chrome のスクリーンショットを
画素単位で比べます。基準画像はコミットしません。生成物はすべて `.vrt/` に出力します。
Chrome がインストールされている必要があります（Playwright のブラウザは取得しません）。

```bash
npm run vrt -- --base origin/release/0.4.0
npm run vrt -- --base HEAD --grep "docs Button"   # 対象を絞る
```

- 終了コードは 0 が差分なし、10 が差分あり、それ以外がツールの失敗です。
- 差分は `.vrt/report/index.html` で確認します。「新規」は基準にない画像、
  「削除」は作業ツリー側で撮られなくなった画像です。
- 意図した変更も差分になります。レポートを見て、意図どおりかを判断してください。
  画像名の番号はページ内の順番なので、例を途中に追加すると後ろの画像がずれます。
- しきい値は `vrt/compare.ts` にあり、値の根拠も書いています。誤検出が出たときは、
  先に差分画像で原因を調べてください。値を上げると、近い色の違いや角の丸みを見逃します。
- ドキュメントサイト自体（見出し、props の表、コード）と、表示例の中でスクロールしないと
  見えない部分は比べません。ダイアログなどを開いた状態は、ダークテーマだけで撮ります。
- CI では差分があってもジョブは成功し、警告とレポートを残します。
- PR の実画面スクリーンショット（次の節）の代わりにはなりません。

撮る状態を増やすとき:

- ドキュメントの例はすべて自動で撮ります。ページと例を追加するだけで対象になります。
- 操作後の状態は `vrt/states.spec.ts` の `states` に追加します。
- ダーク以外のテーマで撮るページは `vrt/themes.spec.ts` の `themePages` に追加します。
- `/` のキャンバスは `vrt/canvas.spec.ts` に追加します。

ページや要素は role と表示名で選びます。改名や削除をした PR では `vrt/` 側も更新してください。
基準側で同じ操作ができない場合は、その画像を「新規」として報告します。

## PR の実画面スクリーンショット（必須）

フロント変更（React コンポーネント、CSS・テーマ、レイアウト、操作状態、
playground / docs の表示等）を含む PR は、実ブラウザで撮影した画像を
**PR 本文に直接埋め込むことを必須**とします。
[PR テンプレート](.github/PULL_REQUEST_TEMPLATE.md) に従ってください。

- 同じページ・テーマ・画面幅で変更前後を比較し、撮影対象の両コミット SHA、
  ブラウザ、画面幅 × 高さ（CSS px）、状態を明記します。
- 影響するモバイル／デスクトップを掲載し、開閉、フォーカス、disabled 等、
  変更に関係する主要状態を含めます。新規画面で変更前が存在しない等の例外は理由を明記します。
- GitHub のネイティブ添付画像（`user-attachments`）を使い、
  レビュアーが GitHub 上で表示できることを確認します。
  PR 用画像や専用の撮影 README はリポジトリへコミットせず、撮影情報は PR 本文に記録します。
  ローカルパス、非公開 Library URL、画像へのリンクだけでは完了扱いにしません。
- public リポジトリ向けにアプリのみを撮影し、個人情報・ブラウザの認証情報等を含めません。
- UI に影響しない変更だけの場合は、スクリーンショット欄に具体的な理由付きで `N/A` と記載します。
- 取得やアップロードができない場合はチェックを未完了に保ち、不足する画像と
  具体的なブロッカーを PR 本文と作業報告に記載します。画像なし・閲覧未確認でチェックを付けず、
  スクリーンショット対応完了と報告しないでください。
- 後続コミットで UI が変わったら再撮影します。画像・説明だけを追加した場合は、
  撮影対象 SHA と最新 SHA の間に UI の変更がないことを明記して再利用できます。

これは作業者・レビュアーが守る必須のレビュー手順です。テンプレートだけで自動的に
強制される CI ゲートにはなりません。今回このための CI やブランチ保護条件は追加しません。

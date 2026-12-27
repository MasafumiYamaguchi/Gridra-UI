# GRIDRA UI

[English](README.md) | [日本語](README.ja.md)

GRIDRA UI は、高密度でパネル中心の GRIDRA らしいインターフェースを作るための React ファーストなコンポーネントライブラリです。

## ステータス

- 現在のバージョン: ルートの [package.json](./package.json) の `version` を参照してください。
- npm でパッケージを公開済みです。
- 現時点では、ローカルの npm workspaces モノレポとして構成されています。

## パッケージ

- [`@gridra-ui/react`](https://www.npmjs.com/package/@gridra-ui/react): React コンポーネントとインタラクション層。
- [`@gridra-ui/core`](https://www.npmjs.com/package/@gridra-ui/core): フレームワークに依存しないジオメトリ型とミニマップの計算。
- [`@gridra-ui/headless`](https://www.npmjs.com/package/@gridra-ui/headless): Reactの状態・操作Hook、ARIA属性、イベントとrefの合成。
- [`@gridra-ui/theme`](https://www.npmjs.com/package/@gridra-ui/theme): CSS 変数トークンと5つの組み込みテーマプリセット。
- `@gridra-ui/playground`: ローカル確認とコンポーネントドキュメント用の Vite アプリ。

## 導入

依存方向は`react → headless → core`です。`react`はGridraのデザインとDOMの組み立て、
`headless`は状態・操作・アクセシビリティを担当します。`headless`だけなら
`@gridra-ui/react`やテーマCSSを使わず、自前のマークアップとCSSに接続できます。
ネイティブ要素の意味や、配置・ポインター操作に必要な構造上の寸法指定は維持します。
`theme`はGridraのデザインCSSを提供します。既存の操作処理は`@gridra-ui/headless`へ分離しました。
[APIと全コンポーネントの対応表](./HEADLESS.md)を参照してください。

公開済みのランタイムパッケージを、次のように導入します。

```bash
npm install @gridra-ui/react @gridra-ui/theme
```

自前のマークアップとCSSで操作Hookだけを使う場合は、代わりにheadlessパッケージを導入します。

```bash
npm install @gridra-ui/headless
```

アプリケーション側では、テーマ CSS を明示的に import します。

```ts
import "@gridra-ui/theme/base.css";
import "@gridra-ui/theme/themes.css";
```

任意のDOMにclassを付けて、組み込みまたはカスタムテーマを選択します。

```tsx
<div className="gridra-theme-midnight">...</div>
```

`dark.css`や`light.css`など、個別プリセットのimportも引き続き利用できます。

## クイックスタート

React >=18.2 の既存アプリで、コンポーネントは公開パッケージのルートから import します。`@gridra-ui/core` はフレームワーク非依存のヘルパー用です。CSS の import には Vite などのバンドラーを使います。専用の Provider や Root は不要です。

```tsx
import { useState } from "react";
import { Slider, SplitPane } from "@gridra-ui/react";
import "@gridra-ui/theme/base.css";
import "@gridra-ui/theme/themes.css";

export default function App() {
  const [opacity, setOpacity] = useState(72);
  const [sizes, setSizes] = useState([30, 40, 30]);

  return (
    <div className="gridra-theme-midnight" style={{ height: 320 }}>
      <SplitPane sizes={sizes} onSizesChange={setSizes}>
        <div>Tools</div>
        <div>
          <Slider
            aria-label="Opacity"
            min={0}
            max={100}
            value={opacity}
            onChange={(event) => setOpacity(event.currentTarget.valueAsNumber)}
            showValue
            formatValue={(value) => `${value}%`}
          />
        </div>
        <div>Inspector</div>
      </SplitPane>
    </div>
  );
}
```

この例は [QuickStart.tsx](apps/playground/src/QuickStart.tsx) としても型検査・ビルドされます。`base.css` は部品のスタイルと既定トークン、`themes.css` は5つのテーマ class を提供します。class の指定だけでは CSS は読み込まれません。非制御にする場合は `sizes` と `onSizesChange` を `defaultSizes={[30, 40, 30]}` に置き換えます。2ペインでも同じ props を使い、pane と同じ数の要素を配列で渡します（例: `defaultSizes={[60, 40]}`）。default 系 props は初期値のみで、制御時は利用側で状態を更新して返してください。

## 入力欄と翻訳

`Field` の中に入力欄を置くと、IDを指定せずにラベル、説明かエラー、状態が結び付きます。

```tsx
<Field label="名前" description="チームに表示されます" required>
  <Input onValueChange={setName} />
</Field>
```

1つの Field に入力欄が2つ以上ある場合は、`id` が `htmlFor` と同じ1つだけが結び付きます。
部品が持つ文言は、何も指定しなければ英語です。`LabelsProvider` でまとめて翻訳できます。

```tsx
<LabelsProvider labels={{ dialog: { close: "閉じる" }, spinner: { loading: "読み込み中" } }}>
  <App />
</LabelsProvider>
```

## 親なしでの部品利用とノード操作

`base.css`の読み込みだけで、各部品に既定のトークンを適用します。
テーマclassは任意のDOMに付けられ、ページの寸法とレイアウトは利用側が指定します。

空間編集には`useCanvas({ state, onStateChange, grid, interactions })`を使います。
利用側が持つ状態は、場所を表す`cell`を含む`nodes`、`connections`、`selectedIds`、`selectedConnections`です。
Hookのgettersを自前のコンテナ、button、ハンドルに取り付け、同じコンテナ内に`overlayProps`を渡した`CanvasOverlay`を配置します。
コンテナに`aria-label`と寸法を指定し、ノードを均等なCSS Gridの直接の子要素に置きます。
Hookは要素を描画せず、入力状態も直接変更しません。

ハンドル付きのノードの例は[Headless API](./HEADLESS.md)を参照してください。
以前のバージョンから更新する場合は[移行ガイド](./MIGRATION.md)に沿って進めてください。

## 開発

依存関係をインストールします。

```bash
npm ci
```

playground を起動します。

```bash
npm run dev
```

チェックを実行します。

```bash
npm run test
npm run typecheck
npm run build
```

## アーキテクチャ

GRIDRA UI は npm workspaces を使ったモノレポです。React コンポーネントは描画とインタラクションに集中し、フレームワーク非依存のプリミティブやスタイルトークンは再利用しやすいように層を分けています。

```text
apps/playground
  @gridra-ui/react と @gridra-ui/theme を使うローカル確認・ドキュメント用アプリ

packages/react
  React コンポーネントとインタラクション層を export

packages/core
  フレームワーク非依存のジオメトリ型とミニマップの計算を提供

packages/theme
  カラートークン契約と5つの組み込みテーマプリセットを提供
```

主な依存方向は次の通りです。

```text
@gridra-ui/playground
  -> @gridra-ui/react
      -> @gridra-ui/core
  -> @gridra-ui/theme
```

`@gridra-ui/theme` は JavaScript 依存ではなく、明示的な CSS import として利用します。これにより、利用側アプリケーションが必要な視覚トークンだけを選べます。

## コンポーネント範囲

GRIDRA UI は、高密度なアプリケーション画面向けのプリミティブを含みます。

- 空間編集: canvas area、node、minimap、selection、drag/resize handle、connection handle、snap guide。
- パネルとレイアウト: panel、sidebar、split pane、stack/inline/cluster/grid layout utilities。
- コントロール: button、icon button、input、select、checkbox、radio、switch、slider、field、label。
- オーバーレイと操作: tooltip、popover、dialog、dropdown menu、context menu、command palette、hover card。
- ナビゲーションとフィードバック: tabs、breadcrumb、accordion、tree view、pagination、stepper、alert、toast、progress、skeleton、empty state。
- 時系列表示: ポートフォリオの経歴、実績、活動履歴を並べるtimeline。

現在の実装状況と今後の追加予定は [COMPONENT_ROADMAP.md](./COMPONENT_ROADMAP.md) を参照してください。

## スタイリングとテーマ

theme パッケージは、JavaScript ランタイムではなく CSS ファイルを公開します。

- `@gridra-ui/theme/base.css`: 基本クラススタイルと CSS 変数の契約。
- `@gridra-ui/theme/themes.css`: 実行時切り替え用の全組み込みテーマ。
- `@gridra-ui/theme/{dark,light,midnight,forest,ember}.css`: 個別プリセット。

利用側では任意のDOMの`gridra-theme-*` classでプリセットを選択するか、同じ必須トークンを持つ
`.gridra-theme-<name>`クラスを定義できます。完全な契約とカスタム例は
[THEMING.ja.md](./THEMING.ja.md)を参照してください。

## ドキュメント

playground には、ローカルのコンポーネントドキュメントと表示例があります。`npm run dev` を実行し、ターミナルに表示される Vite の URL を開いてください。

ドキュメント整備の計画は [DOCUMENTATION_BACKLOG.md](./DOCUMENTATION_BACKLOG.md) にあります。開発フロー、テスト方針、API 設計メモは [DEVELOPMENT_NOTES.md](./DEVELOPMENT_NOTES.md) を参照してください。

## 技術スタック

- TypeScript
- ワークスペース内では React 19 を使用し、`@gridra-ui/react` は peer dependency として React `>=18.2.0` を宣言
- TypeScript project references
- playground は Vite
- テストは Vitest、jsdom、Testing Library
- スタイリングは CSS 変数とテーマプリセット

## コンポーネントの選び方

新規コードでは、状態表示に `Badge`、メタデータのラベル表示に
`Badge variant="outline"` を使用してください。
1.0未満のAPI整理として、`GridraTag` と `GridraGrid` および関連する型を削除しました。
`GridraTag` は `Badge variant="outline"` へ移行してください。
ラベルのサイズ、文字の大小、はみ出し対策は維持されます。
`.gridra-tag*` のCSSセレクターはBadgeのセレクターへ、
`--gridra-tag-*` の上書き設定は `--gridra-badge-outline-*` へ変更してください。
項目の選択には `SelectableGrid`、レイアウトには `GridLayout` を使用してください。

`GridraInline`、`GridraInlineItem`、`GridraCluster` および関連する型も削除しました。
`.gridra-inline*` / `.gridra-cluster*` のCSSセレクターはStackのセレクターへ変更してください。
その他の既存のpropsは維持し、以下のように移行できます。

```tsx
// 横並び（旧GridraInline）
<Stack direction="horizontal" inline align="center" gap="sm" />
// 折り返し（旧GridraCluster）
<Stack direction="horizontal" wrap align="center" gap="sm" rowGap="md" />
// 残りの幅を埋める子要素（旧GridraInlineItem）
<StackItem grow />
```

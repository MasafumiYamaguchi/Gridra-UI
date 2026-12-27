# GRIDRA UI

[English](README.md) | [日本語](README.ja.md)

GRIDRA UI is a React-first component library for building dense, panel-based GRIDRA-style interfaces.

## Status

- Current version: see `version` in the root [package.json](./package.json).
- Packages are published on npm.
- The repository is currently organized as a local npm workspaces monorepo.

## Packages

- [`@gridra-ui/react`](https://www.npmjs.com/package/@gridra-ui/react): React components and interaction wiring.
- [`@gridra-ui/core`](https://www.npmjs.com/package/@gridra-ui/core): framework-independent geometry types and minimap calculations.
- [`@gridra-ui/headless`](https://www.npmjs.com/package/@gridra-ui/headless): React state and interaction hooks, accessibility bindings, and event/ref composition.
- [`@gridra-ui/theme`](https://www.npmjs.com/package/@gridra-ui/theme): CSS variable tokens and five built-in theme presets.
- `@gridra-ui/playground`: Vite app for local visual checks and component documentation.

## Installation

The package boundary is `react → headless → core`. `react` supplies the Gridra
design and DOM composition; `headless` can be used with your own markup and CSS,
without importing `@gridra-ui/react` or `@gridra-ui/theme`. Native element semantics and structural
interaction geometry may still be required. `theme` supplies the optional Gridra
design CSS. Existing interaction behavior has been separated into `@gridra-ui/headless`;
see [the complete API and coverage guide](./HEADLESS.md).

Install the published runtime packages with:

```bash
npm install @gridra-ui/react @gridra-ui/theme
```

To use only the unstyled hooks with your own markup and CSS, install the headless package instead:

```bash
npm install @gridra-ui/headless
```

Applications should import the theme CSS explicitly:

```ts
import "@gridra-ui/theme/base.css";
import "@gridra-ui/theme/themes.css";
```

Then select a built-in or custom theme at runtime:

```tsx
<div className="gridra-theme-midnight">...</div>
```

Individual preset imports such as `dark.css` and `light.css` remain available.

## Quick start

In an existing React application (React >=18.2), use the public package root for components. `@gridra-ui/core` contains framework-independent helpers, not React components. CSS imports require a bundler such as Vite. No provider or root wrapper is required.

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

This example is also compiled as [QuickStart.tsx](apps/playground/src/QuickStart.tsx). `base.css` is required for component styles and default tokens; `themes.css` adds the five theme classes. A theme class alone does not load CSS. For uncontrolled sizing, replace `sizes` and `onSizesChange` with `defaultSizes={[30, 40, 30]}`. Two-pane layouts use the same props, with one entry per pane (for example `defaultSizes={[60, 40]}`). Defaults initialize state once; controlled values must be updated by the owner.

## Forms and translation

Put a control inside `Field` to connect its label, description or error, and state without IDs:

```tsx
<Field label="Name" description="Shown to teammates" required>
  <Input onValueChange={setName} />
</Field>
```

With several controls in one Field, only the one whose `id` equals `htmlFor` is linked.
Built-in text is English by default; translate it once with `LabelsProvider`:

```tsx
<LabelsProvider labels={{ dialog: { close: "閉じる" }, spinner: { loading: "読み込み中" } }}>
  <App />
</LabelsProvider>
```

## Parent-free components and canvas interactions

Importing `base.css` gives components default tokens without wrapping the app.
Theme classes work on any DOM element. Layout and page sizing belong to your app.

Use `useCanvas({ state, onStateChange, grid, interactions })` for spatial editing.
The controlled state contains `nodes` (each with a `cell`), `connections`, `selectedIds`,
and `selectedConnections`. Spread its getters onto your own container, buttons and handles;
render `CanvasOverlay` with `overlayProps` inside the same container.
Give the container an `aria-label` and a definite size, and place nodes directly in its equal-cell grid.
The hook never renders elements or mutates input state.

See [Headless APIs](./HEADLESS.md) for a node with handles. To upgrade from an earlier version,
follow the [migration guide](./MIGRATION.md).

## Development

Install dependencies:

```bash
npm ci
```

Start the playground:

```bash
npm run dev
```

Run checks:

```bash
npm run test
npm run typecheck
npm run build
```

## Architecture

GRIDRA UI is organized as an npm workspaces monorepo. Runtime packages are kept layered so React components can focus on rendering and interaction while framework-neutral primitives and styling tokens remain reusable.

```text
apps/playground
  uses @gridra-ui/react + @gridra-ui/theme for local visual checks and docs

packages/react
  exports React components and interaction wiring

packages/core
  provides framework-independent geometry types and minimap calculations

packages/theme
  publishes the color token contract plus five built-in theme presets
```

The main dependency direction is:

```text
@gridra-ui/playground
  -> @gridra-ui/react
      -> @gridra-ui/core
  -> @gridra-ui/theme
```

`@gridra-ui/theme` is consumed through explicit CSS imports rather than a JavaScript dependency. This keeps visual tokens opt-in for application consumers.

## Component Surface

GRIDRA UI includes primitives for dense application surfaces:

- Spatial editing: canvas area, nodes, minimap, selection, drag/resize handles, connection handles, snap guides.
- Panels and layout: panels, sidebars, split panes, stack/inline/cluster/grid layout utilities.
- Controls: buttons, icon buttons, inputs, selects, checkboxes, radios, switches, sliders, fields, labels, translatable built-in text.
- Overlays and interaction: tooltips, popovers, dialogs, dropdown menus, context menus, command palettes, hover cards.
- Navigation and feedback: tabs, breadcrumbs, accordions, tree views, pagination, steppers, alerts, toasts, progress, skeletons, empty states.
- Chronological display: timeline for portfolio history, career milestones, and project activity.

See [COMPONENT_ROADMAP.md](./COMPONENT_ROADMAP.md) for the current component status and planned additions.

## Component Selection

For new code, use `Badge` for both status chips and metadata labels:

```tsx
<Badge>Active</Badge>
<Badge variant="outline">Production</Badge>
```

Breaking changes before 1.0: `GridraTag` and `GridraGrid`, including their
associated types, have been removed. Replace `GridraTag` with
`Badge variant="outline"`, and use `SelectableGrid` for item
selection or `GridLayout` for layout. Outline labels retain their sizing,
casing, and overflow constraints. Replace `.gridra-tag*` CSS selectors with
Badge selectors and `--gridra-tag-*` overrides with `--gridra-badge-outline-*`.

`GridraInline`, `GridraInlineItem`, and `GridraCluster`, including their types
and `.gridra-inline*` / `.gridra-cluster*` selectors, have also been removed.
Use Stack selectors and these replacements, retaining any other existing props:

```tsx
// 横並び（旧GridraInline）
<Stack direction="horizontal" inline align="center" gap="sm" />
// 折り返し（旧GridraCluster）
<Stack direction="horizontal" wrap align="center" gap="sm" rowGap="md" />
// 残りの幅を埋める子要素（旧GridraInlineItem）
<StackItem grow />
```

## Styling And Themes

The theme package exposes CSS files instead of requiring a JavaScript runtime:

- `@gridra-ui/theme/base.css`: base class styles and CSS variable contract.
- `@gridra-ui/theme/themes.css`: all built-in themes for runtime switching.
- `@gridra-ui/theme/{dark,light,midnight,forest,ember}.css`: individual presets.

Consumers can apply a `gridra-theme-*` class to any DOM element or define a
`.gridra-theme-<name>` class with the same required tokens. See
[THEMING.md](./THEMING.md) for the complete contract and a custom theme example.

## Documentation

The playground contains local component documentation and visual examples. Run `npm run dev` and open the Vite URL printed in the terminal.

Documentation planning lives in [DOCUMENTATION_BACKLOG.md](./DOCUMENTATION_BACKLOG.md). Development workflow, testing expectations, and API design notes live in [DEVELOPMENT_NOTES.md](./DEVELOPMENT_NOTES.md).

## Technology Stack

- TypeScript
- React 19 in the workspace, with `@gridra-ui/react` declaring React `>=18.2.0` as a peer dependency
- TypeScript project references
- Vite for the playground
- Vitest, jsdom, and Testing Library for tests
- CSS variables for styling and theme presets

# 0.4.0 新旧 API 対応表

0.3.1 の公開 API を、0.4.0 でどう変えるかの一覧。**2026-12-27 に内容を確定し、「実装の順番」に沿って実装している。**
用語は [GLOSSARY.md](./GLOSSARY.md)、操作と読み上げは [ACCESSIBILITY.md](./ACCESSIBILITY.md) に従う。

古い名前は残さない。リリース時に、この表を `MIGRATION.md` へ移す。

## 書き方の例

```tsx
// 0.3.1
<GridraDialog title="設定" content={<GridraField label="名前" control={<GridraInput />} />}>
  <GridraButton>設定</GridraButton>
</GridraDialog>

// 0.4.0
<Dialog trigger={<Button>設定</Button>} title="設定">
  <Field label="名前"><Input /></Field>
</Dialog>
```

```tsx
// 0.3.1
<GridraDropdownMenu
  items={[{ id: "delete", label: "削除" }]}
  onAction={(id) => { if (id === "delete") remove(); }}
>
  <GridraButton>操作</GridraButton>
</GridraDropdownMenu>

// 0.4.0
<DropdownMenu
  trigger={<Button>操作</Button>}
  items={[{ id: "delete", label: "削除", onSelect: remove }]}
/>
```

## 共通ルール

1. **名前から `Gridra` を外す。** `GridraButton` は `Button`、`useGridraTabs` は `useTabs`。例外は「名前の例外」にまとめる。
   CSS のクラス名 `gridra-*` と CSS 変数 `--gridra-*` は、ほかの CSS と衝突しないように残す。
2. **場所は `cell`、向きは `side`。** `placement` は使わない。
3. **`children` は中身。** Layer を開くボタンは `trigger` に渡す。
   既にある要素に付け足す Tooltip と ContextMenu だけは、対象を `children` で囲む。
4. **選ばれている項目は `value` / `defaultValue` / `onValueChange`。** 値は項目の `id`。
5. **項目を実行したときの処理は、項目の `onSelect` に書く。** `onAction(id)` は使わない。
6. **名前の付け方をそろえる。** まとまりの見出しは `title`、押すもの・入力欄・値の名前は `label`、補足は `description`、
   ボタンなどを置く場所は `actions`、項目がないときの表示は `empty`。
7. **`tone` はどの部品でも同じ6種類。** `neutral`、`accent`、`info`、`success`、`warning`、`danger`。
   `default` と `muted` は `neutral` にする。
8. **変更の通知は `(next, previous)` を受け取る。** ブラウザが値を持つ入力欄の `onValueChange` と `onCheckedChange` は `next` だけを受け取る。
9. **幅や高さだけの props は作らない。** `style` か `className` で指定する。

## 部品と props

「そのまま」の列にある props は、名前も意味も変えない。HTML の属性は今までどおり渡せる。

### Cell を使う部品

| 0.3.1 | 0.4.0 | 変わる props | そのまま |
| --- | --- | --- | --- |
| `GridraNode` | `CanvasNode` | props は変えず、HTML の構造を変える。`className` と `style` は外枠の `div`、`ref` とほかの属性は中の `button` に付く（「動きが変わるもの」を参照） | `connectionHandles` `dragHandle` `resizeHandle` |
| `GridraSelectionBox` | `SelectionBox` | `placement` → `cell`。`visible` は廃止し、表示しないときは描画しない | `rect` |
| `GridraSnapGuide` | `SnapGuide` | `placement` → `cell`。縦の線は `column` だけ、横の線は `row` だけでもよい（長さは1マス分。伸ばすときは `rowSpan` か `columnSpan` を指定する）。`active` と `visible` は廃止 | `orientation` `position` `start` `end` |
| `GridraSnapGuides` | `SnapGuides` | なし | `guides` |
| `GridraMinimap` | `Minimap` | `gridColumns` → `columns`、`gridRows` → `rows`、`nodes` の `placement` → `cell`。`showViewport` は廃止し、`viewport` を渡さなければ表示しない | `nodes` `selectedIds` `viewport` |
| `GridraInspectorPanel` | `InspectorPanel` | `selectedNode` → `node`、`onChange` → `onPatch`。場所の `x / y / w / h` → `cell` の `column / row / columnSpan / rowSpan`。`labels` を追加 | `onCommit` `disabled` |
| `GridraPropertiesPanel` | `PropertiesPanel` | `selectedNodeId` と `selectedNodeType` と `value` → `node={{ id, type, properties }}`、`onChange` → `onPatch`。`labels` を追加 | `schema` `disabled` |
| `GridraSelectableGrid` | `SelectableGrid` | `selectedId` → `value`、`defaultSelectedId` → `defaultValue`、`onSelectionChange` → `onValueChange`、`emptyState` → `empty`。`aria-label` などの `div` の属性を受け取る | `items` `columns` `className` `renderItem` |
| `GridraCanvasOverlay` | `CanvasOverlay` | なし | `width` `height` `segments` `previewPath` `selectionRect` `snapGuides` `gridLines` `onConnectionSelect` |
| `GridraDragHandle` | `DragHandle` | なし | `children` `position` |
| `GridraResizeHandle` | `ResizeHandle` | なし | `children` `position` |
| `GridraConnectionHandle` | `ConnectionHandle` | なし | `active` `children` `kind` `position` |

`useCanvas` では、`state.nodes` の `placement` が `cell` になる。ほかの `state`、`onStateChange`、`grid`、`interactions` は変えない。
ハンドルの名前と読み上げる文を変える `labels`（`CanvasLabels`）を追加する。

InspectorPanel と PropertiesPanel は同じ `node` を受け取る。Canvas の `state.nodes` の要素を、詰め替えずに両方へ渡せるようにするため。
`onPatch` は、変わった部分だけを `node` と同じ形で返す（例: `{ cell: { column: 3 } }`、`{ properties: { opacity: 80 } }`）。
PropertiesPanel が受け取る `node` の型は `PropertiesNode`。`type` か `properties` がない `node` では、編集できる項目がない表示になる。
InspectorPanel の `onPatch` が返す `label` は必ず文字列なので、型も `string` にする。

`getMinimap` も Minimap と同じ名前を受け取り、同じ名前で返す（`safeColumns` → `columns`、`safeRows` → `rows`、`nodes` の `placement` → `cell`）。

### Layer

Layer に共通の props は次のとおり。

| 0.3.1 | 0.4.0 |
| --- | --- |
| `children`（開くボタン） | `trigger` |
| `content` | `children` |
| `open` / `defaultOpen` / `onOpenChange` | そのまま |
| `placement` | `side` |
| `closeOnBackdropPointerDown`、`closeOnOutsidePointerDown` | `closeOnOutsidePress` |
| `closeOnAction` | `closeOnSelect` |
| `showDelay` / `hideDelay` | `openDelay` / `closeDelay` |
| `width` などの大きさ | `style` |

公開する `Side` は、ポップアップの4方向（`top`、`right`、`bottom`、`left`）とする。
Sidebar の `side` は `"left" | "right"` のまま変えず、専用の型も公開しない。必要なら `NonNullable<SidebarProps["side"]>` で取り出す。

`style` の `maxWidth` は、画面の幅より広くならないように抑える。0.3.1 の `maxWidth` と同じ動きにするため。

| 0.3.1 | 0.4.0 | 変わる props | そのまま |
| --- | --- | --- | --- |
| `GridraDialog` | `Dialog` | `children` → `trigger`、`content` → `children`、`closeOnBackdropPointerDown` → `closeOnOutsidePress`。`actions` を追加 | `title` `description` `open` `defaultOpen` `onOpenChange` `size` `closeLabel` `closeOnEscape` `showCloseButton` `initialFocusRef` |
| `GridraPopover` | `Popover` | `children` → `trigger`、`content` → `children`、`placement` → `side`、`closeOnOutsidePointerDown` → `closeOnOutsidePress`、`maxWidth` → `style` | `size` `open` `defaultOpen` `onOpenChange` `disabled` `closeOnEscape` |
| `GridraHoverCard` | `HoverCard` | `children` → `trigger`、`content` → `children`、`placement` → `side`、`showDelay` → `openDelay`、`hideDelay` → `closeDelay`、`width` `minWidth` `maxWidth` `height` `minHeight` `maxHeight` → `style` | `size` `open` `defaultOpen` `onOpenChange` `disabled` `closeOnEscape` |
| `GridraTooltip` | `Tooltip` | `placement` → `side`、`showDelay` → `openDelay`、`maxWidth` → `style` | `children` `content` `size` `open` `defaultOpen` `onOpenChange` `disabled` |
| `GridraDropdownMenu` | `DropdownMenu` | `children` → `trigger`、`onAction` → 項目の `onSelect`、`placement` → `side`、`closeOnOutsidePointerDown` → `closeOnOutsidePress`、`closeOnAction` → `closeOnSelect`、`minWidth` `maxWidth` → `style` | `items` `size` `open` `defaultOpen` `onOpenChange` `disabled` `closeOnEscape` |
| `GridraContextMenu` | `ContextMenu` | `onAction` → 項目の `onSelect`、`closeOnOutsidePointerDown` → `closeOnOutsidePress`、`closeOnAction` → `closeOnSelect`、`minWidth` `maxWidth` → `style` | `children` `items` `size` `open` `defaultOpen` `onOpenChange` `disabled` `closeOnEscape` |
| `GridraCommandPalette` | `CommandPalette` | `onAction` → 項目の `onSelect`、`closeOnAction` → `closeOnSelect`、`emptyLabel` → `empty`。`trigger` と `closeOnOutsidePress`、`labels`（閉じるボタンの名前 `close` だけ）を追加 | `theme` `items` `open` `defaultOpen` `onOpenChange` `placeholder` `title` `size` `query` `defaultQuery` `onQueryChange` `closeOnEscape` `showCloseButton` |

### Cue

| 0.3.1 | 0.4.0 | 変わるところ |
| --- | --- | --- |
| `GridraToastProvider` | `CueProvider` | 通知と確認の両方を受け持つ。`position` → `toastPosition`。`children` と `theme` はそのまま |
| `useToast()` の `show(message, options)` | 同じ | `role` → `tone`、`id` は廃止、`immediate` を追加。`duration` と `className` はそのまま |
| なし | `useDialogs()` の `confirm(options)` | `title`、`description`、`confirmLabel`、`cancelLabel`、`destructive`、`immediate` を受け取り、`Promise<boolean>` を返す |

待ち方は確定済みの方針から変えない。通知と確認は別々の列で待ち、待たせない指定は `immediate: true` だけとする。

通知:

- `duration` の既定は5000ミリ秒。`Infinity` なら閉じるまで残す。
- どの通知にも閉じるボタンがある。`role` は本文（`.gridra-toast__message`）に付き、`tone` のクラスは外側の `.gridra-toast` に付く。
- マウスを載せるかフォーカスしている間は時間を進めない。離れると残りの時間から再開する。
- `immediate: true` の通知は表示中の通知と入れ替わる。入れ替えられた通知は、その後でもう一度最初から表示する。消えかけの通知はもう出さない。
- フォーカスを持ったまま通知が消えたら、通知へ移る前の場所へ戻す。
- 通知を押しても、開いている Layer は閉じない。modal を開いていても Tab で届く。
- 長い通知は本文の中でスクロールし、閉じるボタンを画面内に残す。

確認:

- 呼んだ順に1件ずつ表示する。役割は `alertdialog`。
- 最初のフォーカスは確定のボタン。`destructive` なら取り消しのボタン。
- Escape と取り消しは `false`。外側を押しても何も起きない。
- ダブルクリックの2回目と、Enter の押し続けでは答えない。続けて出た確認に、読む前に答えてしまわないようにする。
- 長い本文は、フォーカスしてキーボードでスクロールできる。
- フォームの `action` や `startTransition` の中で呼んでも、すぐに表示する。
- `CueProvider` が消えると、答えていない確認はすべて `false` になる。
- 確認より後に開いた Dialog が手前にある間の呼び出し、`immediate: true`、確認の中に置いた部品からの呼び出しは待たない。
- `theme` は通知と確認の両方に効く。

### 選ぶ部品・移動する部品

| 0.3.1 | 0.4.0 | 変わる props | そのまま |
| --- | --- | --- | --- |
| `GridraTabs` | `Tabs` | `selectedId` → `value`、`defaultSelectedId` → `defaultValue`、`onSelectionChange` → `onValueChange` | `items` `size` `variant` `orientation` `activationMode` |
| `GridraAccordion` | `Accordion` | `type="multiple"` → `multiple`、項目の `title` → `label`。`value` `defaultValue` `onValueChange` は、常に `id` の配列にする | `items` `size` `variant` `collapsible` |
| `GridraMenu` | `NavMenu` | `activeId` → `value`、`defaultActiveId` → `defaultValue`、`onActiveIdChange` → `onValueChange`、`onAction` → 項目の `onSelect` | `items` `renderItem` `orientation` `size` |
| `GridraStepper` | `Stepper` | `currentId` → `value`、`defaultCurrentId` → `defaultValue`、`onStepChange` → `onValueChange` | `items` `orientation` `size` `variant` `disabled` `labels` |
| `GridraTreeView` | `TreeView` | `onItemClick` → `onValueChange`。`value` と `defaultValue` を追加、`emptyState` → `empty` | `items` `expandedIds` `defaultExpandedIds` `onExpandedIdsChange` `renderItem` `size` |
| `GridraToolbar` | `Toolbar` | `actions` → `items`、`onAction` → 項目の `onSelect`、`renderAction` → `renderItem` | なし |
| `GridraToolbarButton` | `ToolbarButton` | なし | `Button` と同じ |
| `GridraPagination` | `Pagination` | `labels` を追加 | `page` `defaultPage` `onPageChange` `pageSize` `defaultPageSize` `onPageSizeChange` `totalItems` `pageSizeOptions` `siblingCount` `boundaryCount` `disabled` `size` `showFirstLast` `showPageSize` `showSummary` |
| `GridraBreadcrumb` | `Breadcrumb` | `onHierarchyInvalid` と、項目の `parentId` は廃止 | `items` `size` `separator` `maxItems` |

Pagination は、ページと件数の2つの値を持つため、`value` ではなく `page` と `pageSize` を使い続ける。

### 入力する部品

| 0.3.1 | 0.4.0 | 変わる props | そのまま |
| --- | --- | --- | --- |
| `GridraField` | `Field` | `control` → `children`、`hint` → `description`。`errorId` と `hintId` は廃止し、自動で結び付ける | `disabled` `error` `htmlFor` `label` `orientation` `required` |
| `GridraInput` | `Input` | `label` は廃止し、`Field` を使う。`onValueChange` を追加 | `invalid` `size` |
| `GridraTextarea` | `Textarea` | `onValueChange` を追加 | `invalid` `size` |
| `GridraSelect` | `Select` | `onValueChange` を追加 | `invalid` `size` |
| `GridraSlider` | `Slider` | `valueFormatter` → `formatValue`。数値を受け取る `onValueChange` を追加 | `showValue` `size` |
| `GridraCheckbox` | `Checkbox` | `onCheckedChange`（`next` だけ）を追加。`label` に文字列以外も渡せる | `description` `invalid` `label` `size` |
| `GridraSwitch` | `Switch` | `defaultChecked` を追加。`onCheckedChange` は `next` だけを受け取る。`label` に文字列以外も渡せる | `checked` `description` `invalid` `label` `onCheckedChange` `size` |
| `GridraRadio` | `Radio` | `label` に文字列以外も渡せる | `description` `invalid` `label` `size` |
| `GridraLabel` | `Label` | なし | HTML の `label` と同じ |
| `GridraButton` | `Button` | なし | `fullWidth` `loading` `pressed` `size` `variant` |
| `GridraIconButton` | `IconButton` | なし | `loading` `label` `pressed` `size` `variant` |

`onChange` は HTML と同じイベントを受け取る。値だけ欲しいときに `onValueChange` を使う。
どちらも渡すと `onChange` が先に呼ばれ、そこで `preventDefault()` すると値の通知は呼ばれない。

`Field` は次の規則で入力欄と結び付く。対象は Input、Textarea、Select、Checkbox、Radio、Switch、Slider で、`Stack` などで囲んでもよい。

- `htmlFor` がなく、入力欄が1つなら、その入力欄を自動で結び付ける（ラベル、説明かエラー、必須、無効、エラー状態）。入力欄に書いた値が優先する。
- `htmlFor` があれば、`id` が同じ1つだけを結び付ける。`id` のない入力欄に `htmlFor` の値を補うことはしない。
- `htmlFor` がなく2つ以上なら、どれも結び付けない。あとから入力欄が増える時は、最初から `htmlFor` と `id` を指定する。`type="hidden"` は数えない。
- `Field` の `disabled` は、入れ子の `Field` も含めて、中のすべてに効く。
- GRIDRA 以外の入力欄は `htmlFor` を使う。`aria-describedby` には `${htmlFor}-field-description` か `${htmlFor}-error` を指定できる。
- Dialog、Popover、HoverCard の中身にある入力欄は、外側の `Field` と結び付けない。
- ラジオボタンのまとまりには、名前を付けた `role="radiogroup"` が別に必要になる。

### 画面を組む部品

| 0.3.1 | 0.4.0 | 変わる props | そのまま |
| --- | --- | --- | --- |
| `GridraPanel` | `Panel` | `heading` → `title`、`header` → `actions`。`headingLevel`（既定は2）を追加。見た目に影響していない `position` は廃止 | なし |
| `GridraSidebar` | `Sidebar` | なし | `side` `open` `defaultOpen` `onOpenChange` `width` `collapsedWidth` `resizable` `minWidth` `maxWidth` `toggleSize` |
| `GridraSidebarToggle` | `SidebarToggle` | `labels` を追加 | `open` `defaultOpen` `onOpenChange` |
| `GridraSplitPane` | `SplitPane` | `size` → `sizes`、`defaultSize` → `defaultSizes`、`onSizeChange` → `onSizesChange`。2分割でも配列で渡す | `orientation` `sizes` `defaultSizes` `minSize` `maxSize` `onSizesChange` |
| `GridraBox` | `Box` | なし | `as` `border` `display` `fullHeight` `fullWidth` `gap` `minHeightZero` `minWidthZero` `padding` `paddingX` `paddingY` `radius` `scroll` `surface` |
| `GridraStack` | `Stack` | なし | `align` `direction` `gap` `inline` `justify` `reverse` `rowGap` `separator` `wrap` |
| `GridraStackItem` | `StackItem` | なし | `grow` |
| `GridraGridLayout` | `GridLayout` | なし | `align` `columnGap` `columns` `gap` `justify` `minColumnWidth` `rowGap` |
| `GridraCard` | `Card` | `heading` → `title`。`headingLevel` を追加 | `actions` `description` `footer` `media` `padding` `surface` |
| `GridraDivider` | `Divider` | `tone` → `emphasis`。色の役割ではなく、線の強さを表すため | `inset` `orientation` `spacing` |

Sidebar の `width` は、開閉とリサイズの動きに使う値なので残す。

`headingLevel`（1〜6）を指定すると、`title` をその段階の見出し要素にする。見た目は変わらない。
Card、Alert、EmptyState は、指定しなければ今までどおり `div` にする。ページの目次に載せる見出しのときだけ指定する。

InspectorPanel と PropertiesPanel は、見出しと紛らわしいため HTML の `title` を受け取らない。見出しは `labels` で変える。

SplitPane の `sizes` と `defaultSizes` は、pane と同じ数の要素を持つ。数が違う配列は使わない。2分割の `minSize` と `maxSize` は、先頭の pane だけに掛かる。
pane の数が変わったら、既定の割合を使う。`useSplitPane` も同じで、割合は `sizes` だけを返す（`effectiveSizes` も廃止）。

### 表示する部品

| 0.3.1 | 0.4.0 | 変わる props | そのまま |
| --- | --- | --- | --- |
| `GridraAlert` | `Alert` | `heading` → `title`、`action` → `actions`。`headingLevel` を追加 | `icon` `tone` |
| `GridraEmptyState` | `EmptyState` | `heading` → `title`、`primaryAction` と `secondaryAction` → `actions`。`headingLevel` を追加 | `children` `description` `icon` `size` |
| `GridraBadge` | `Badge` | `tone` の `default` と `muted` → `neutral` | `shape` `size` `tone` `variant` |
| `GridraProgress` | `Progress` | `tone` の `default` → `accent`、`muted` → `neutral` | `label` `max` `size` `tone` `value` |
| `GridraSpinner` | `Spinner` | `tone` の `default` と `muted` → `neutral` | `label` `size` `speed` `tone` |
| `GridraStat` | `Stat` | `tone` の `default` と `muted` → `neutral` | `align` `description` `label` `size` `tone` `value` |
| `GridraStatusIndicator` | `StatusIndicator` | なし | `label` `pulse` `size` `tone` |
| `GridraErrorMessage` | `ErrorMessage` | `tone` の `muted` → `neutral` | `icon` `tone` |
| `GridraList` | `List` | `spacing` → `density` | `as` `dividers` `items` `marker` `size` |
| `GridraDescriptionList` | `DescriptionList` | 項目の `key` → `id`。`density` に `relaxed` を追加 | `density` `items` |
| `GridraTimeline` | `Timeline` | なし | `items` `orientation` `size` |
| `GridraAvatar` | `Avatar` | なし | `alt` `fallback` `monochrome` `shape` `src` `size` |
| `GridraSkeleton` | `Skeleton` | なし | `animated` `height` `rows` `size` `variant` `width` |
| `GridraKbd` | `Kbd` | なし | `size` |

Progress の `default` は、今も `accent` と同じ色なので `accent` にする。
`tone` を受け取る部品は、6種類すべてに対応する。型は `Tone` として公開する。`sm` `md` `lg` の大きさの型は `ComponentSize` として公開する。
Badge、Spinner、Stat の `muted` の見た目はなくなり、`neutral` になる。
`density` は `compact`、`normal`、`relaxed` に統一する。Skeleton の `width` と `height` は、部品の役割そのものなので残す。

## 名前の例外

次以外は、名前から `Gridra` を外すだけにする（例: `GridraTabsProps` → `TabsProps`、`UseGridraTabsOptions` → `UseTabsOptions`）。

| 0.3.1 | 0.4.0 | 理由 |
| --- | --- | --- |
| `GridraMenu` `GridraMenuProps` | `NavMenu` `NavMenuProps` | ページ移動用。操作用の DropdownMenu と区別する |
| `useGridraMenu` `UseGridraMenuOptions` | `useNavMenu` `UseNavMenuOptions` | 同上 |
| `GridraMenuItem` `GridraMenuCommandItem` | `NavMenuItem` `NavMenuCommandItem` | 同上 |
| `GridraMenuItemProps` `GridraMenuItemState` | `NavMenuItemProps` `NavMenuItemState` | 同上 |
| `GridraDropdownMenuItem` `GridraDropdownMenuCommandItem` | `MenuItem` `MenuCommandItem` | ContextMenu と共用する |
| `GridraDropdownMenuSeparatorItem` `GridraMenuSeparatorItem` `GridraCommandPaletteSeparatorItem` | `MenuSeparatorItem` | 同じ形なので1つにする |
| `GridraNode` `GridraNodeProps` | `CanvasNode` `CanvasNodeProps` | ブラウザに元からある `Node` と区別する |
| `GridraCanvasNode` | `CanvasNodeData` | 部品の `CanvasNode` と区別する |
| `GridraCanvasState` | `CanvasData` | ブラウザに元からある `CanvasState` と区別する |
| `GridraNodeConnection` | `CanvasConnection` | Canvas の型だと分かるようにする |
| `GridraConnectionSegment` | `CanvasConnectionSegment` | 同上 |
| `GridraSelectionMode` `GridraSelectionModifierKeys` | `CanvasSelectionMode` `CanvasSelectionModifierKeys` | 同上 |
| `GridraNodePlacement` `GridraMinimapPlacement` `GridraSelectionBoxPlacement` `GridraInspectorPlacement` | `Cell` | 場所を表す型を1つにする |
| `GridraSnapGuidePlacement` | `Partial<Cell>` | 線は列か行の片方だけで位置が決まる |
| `GridraPopoverPlacement` `GridraTooltipPlacement` `GridraHoverCardPlacement` `GridraDropdownMenuPlacement` | `Side` | 向きを表す型を1つにする |
| `GridraSnapGuideOrientation` `GridraMenuOrientation` `GridraTabsOrientation` `GridraSplitPaneOrientation` | `Orientation` | 同じ形なので1つにする |
| `GridraInspectorValue` | `InspectorNode` | `node` に渡す値 |
| `GridraNodePropertiesValue` `GridraNodePropertiesSchema` | `PropertiesValue` `PropertiesSchema` | 短くする |
| `GridraPropertyFieldSchema` | `PropertyField` | 短くする |
| `GridraToolbarAction` | `ToolbarItem` | `items` に合わせる |
| `GridraTabItem` | `TabsItem` | 部品名に合わせる |
| `GridraTabsItem` | `TabsItemState` | headless 用。react の `TabsItem` と区別する |
| `GridraTreeItem` | `TreeViewItem` | 部品名に合わせる |
| `GridraToastProvider` | `CueProvider` | 通知と確認を受け持つ |
| `GRIDRA_BUILT_IN_THEME_NAMES` | `BUILT_IN_THEME_NAMES` | 接頭辞を外す |

一括で置き換えるときは、`GridraMenuItem` を先に `NavMenuItem` へ変え、その後で `GridraDropdownMenuItem` を `MenuItem` へ変える。逆にすると混ざる。
`GridraCanvasNode`（`CanvasNodeData`）と headless の `GridraTabsItem`（`TabsItemState`）も、`Gridra` を外すだけだと別のものを指す名前になるので、先に変える。

### 公開をやめる名前

| 名前 | 代わり |
| --- | --- |
| 見た目の選択肢だけの型（`GridraButtonSize`、`GridraBadgeVariant` など） | `NonNullable<ButtonProps["size"]>` のように取り出す。`NonNullable` がないと `undefined` も含まれる。共通の `Tone`、`Side`、`Orientation`、`ComponentSize` は公開する |
| `GridraToastPosition` `GridraTabsActivationMode` `GridraAccordionType` | 同上 |
| `GridraAccordionValue` | `string[]` |
| `GridraId` `GridraSelectableItem` | `string`、`{ id: string }` |
| `GridraBreadcrumbHierarchyIssue` | なし。並び順を階層とする |
| `emptySelection` `selectGridraItem` `toggleGridraSelection` `GridraSelectionState` `GridraDragState` `GridraResizeState` `GridraChange` `GridraThemeTokens` `movePoint` `rectContainsPoint` | なし。リポジトリ内のどこからも使われていない |
| `clampIndex` `clampInt` `clampNumber` `formatCssLength` `formatCssLengthWithMin` `normalizeGridLine` `normalizeGridSpan` `parseCssPx` `resolveCssLengthToPx` `wrapIndex` | なし。`@gridra-ui/core/internal` へ移す |
| `useAncestorAttributes` `useControlDescriptionIds` `DEFAULT_SIDEBAR_MAX_WIDTH` `DEFAULT_SIDEBAR_MIN_WIDTH` `DEFAULT_SIDEBAR_OPEN_WIDTH` `DEFAULT_SPLIT_PANE_MAX_SIZE` `DEFAULT_SPLIT_PANE_MIN_SIZE` | なし。`@gridra-ui/headless/internal` へ移す |
| `DEFAULT_SPLIT_PANE_SIZE` | なし。headless の中だけで使う |
| `useClientLayoutEffect` `useDocumentEvent` `FOCUSABLE_SELECTOR` `getFocusableElements` | なし。headless の中だけで使う |

`internal` は GRIDRA UI のパッケージ同士で使う入口で、互換性を保証しない。

次の型は props の形と一緒に変えるため、1番目の PR では残し、4番目の PR で公開をやめる: `AccordionType`、`AccordionValue`、`BreadcrumbHierarchyIssue`。
`Cell` と `Side` にまとめる型も同じ理由で、それぞれ2番目と3番目の PR まで残す。

`composeHandlers`、`mergeRefs`、`useControllableValue`、`useFloatingPosition`、`resolveAriaInvalid`、`isCommand`、`QueuedToast`、`useToast` は同じ名前で公開し続ける。
`getMinimap` と関連する型は `@gridra-ui/core` から import する。headless からの再公開はやめる。

## headless の hook

名前は共通ルールに従う。受け取る props は、同じ名前の部品と同じように変える。
hook が返すまとまりを、試験導入中の用語で Rig と呼ぶ。**Rig はなくなる可能性が高い**ため、名前には使わない。

戻り値は次のようにそろえる。

1. 状態は、受け取る props と同じ名前で返す。
2. 開いた中身に付ける props は、どの Layer でも `getContentProps` で受け取る。
3. 開くボタンに付ける props は `getTriggerProps`、その要素の ref は `triggerRef`。

| hook | 変わる戻り値 |
| --- | --- |
| `useDialog` | `currentOpen` → `open`、`getDialogProps` → `getContentProps`、`dialogRef` → `contentRef` |
| `usePopover` `useTooltip` `useHoverCard` | `currentOpen` → `open`、`anchorRef` → `triggerRef`、`resolvedPlacement` → `resolvedSide` |
| `useFloatingPosition` | `resolvedPlacement` → `resolvedSide`。受け取る `placement` も `side` にする。`anchorRef` は、開くボタンとは限らないので変えない |
| `useDropdownMenu` | `currentOpen` → `open`、`resolvedPlacement` → `resolvedSide`、`getMenuProps` → `getContentProps`、`menuId` → `contentId`、`safeActiveIndex` → `activeIndex` |
| `useContextMenu` | `currentOpen` → `open`、`targetRef` → `triggerRef`、`getTargetProps` → `getTriggerProps`、`getMenuProps` → `getContentProps`、`menuId` → `contentId`、`safeActiveIndex` → `activeIndex` |
| `useCommandPalette` | `currentOpen` → `open`、`currentQuery` → `query`、`getDialogProps` → `getContentProps`、`safeActiveIndex` → `activeIndex` |
| `useTabs` | `selectedId` → `value`、`select` → `setValue` |
| `useAccordion` | `expandedIds` → `value` |
| `useNavMenu` | `safeActiveId` → `value`、`handleActivate` → `activate`、`isCommand` は返さず関数を直接使う |
| `useStepper` | `currentId` → `value`、`handleStepClick` → `setValue` |
| `useSelectableGrid` | `selectedId` → `value`、`select` → `setValue`。役割を付ける `getRootProps`、行を表す `rows` と `getRowProps` を追加。`getItemProps` は役割、`id`、`tabIndex`、キー操作も返す |
| `useTreeView` | `value` と `setValue` を追加。役割を付ける `getRootProps` を追加。`getRowProps` は `treeitem` の役割と状態も返し、`isFocused` は実際にフォーカスがある行だけ `true` |
| `usePagination` | `currentPage` → `page`、`currentPageSize` → `pageSize`、`goToPage` → `setPage`、`handlePageSizeChange` は廃止 |
| `useBreadcrumb` | `issues` と `hasInvalidHierarchy` は廃止 |
| `useSidebar` `useSidebarToggle` | `currentOpen` → `open`、`setCurrentOpen` → `setOpen` |
| `useSplitPane` | `currentSizes` → `sizes`、`currentSize` と `isThreePane` は廃止 |
| `useInspectorPanel` | `selectedNode` → `node`、`handleLabelChange` → `changeLabel`、`handlePlacementChange` → `changeCell` |
| `usePropertiesPanel` | `handleChange` → `changeValue` |
| `useField` | `resolvedHintId` → `descriptionId`、`resolvedErrorId` → `errorId`、`resolvedDisabled` → `disabled`、`resolvedRequired` → `required`、`resolvedInvalid` → `invalid`、`hintProps` → `descriptionProps`。受け取る `hasHint` は `hasDescription` にし、`hintId` と `errorId` は廃止。`messageId` を追加 |
| `getToolbar` | `getActionProps` → `getItemProps` |
| `useSlider` | `onValueChange` を受け取る。戻り値は変えない |
| `useToastQueue` | `getToastProps`、`getMessageProps`、`getCloseProps` を追加。`currentToast` は `{ id, message, options }` で、`options` の `id` と `role` は `id`（外側）と `tone` になる |
| `useDialogQueue`（新規） | `currentDialogs`、`confirm`、`settle`。`id` は `useDialog({ id })` に渡す。`DialogsContext`、`useDialogs` と合わせて公開する |
| `useCanvas` | `labels` を追加。`getNodeProps` は `id` も返し、ハンドルの getter は役割、名前、`tabIndex`、キー操作も返す。コンテナの props に `onClickCapture` と `onBlur` を追加 |
| `useCheckbox` `useRadio` `getAvatar` `getProgress` `getButtonProps` `getIconButtonProps` `getSwitchProps` | なし |

## 動きが変わるもの

名前だけでなく、動きも変わる点をまとめる。

| 対象 | 変わること | 理由 |
| --- | --- | --- |
| Canvas | 移動・サイズ変更・接続を、キーボードと、ドラッグしない操作でもできる | [Cell の操作](./ACCESSIBILITY.md#cell-の操作) |
| Canvas のハンドル | ドラッグせずに押すと、つかんだ状態になる。Escape はドラッグも取り消し、外側の Dialog は閉じない | ドラッグだけの操作をなくす |
| Canvas のハンドル | getter を渡すと `button` の役割と名前が付き、選んだノードのものと接続の終点だけが Tab で止まる。反応する範囲は 24px | キーボードと読み上げで使えるようにする |
| CanvasNode | 右クリックと hover のイベントは外枠で受け取る。それ以外は中のボタンに付き、ハンドルからは届かない | ハンドルがボタンの外に出るため |
| CanvasNode | 全体を `button` にするのをやめ、選ぶボタンと各ハンドルを並べる | ボタンの中には、キーボードで操作するハンドルを置けない |
| SelectableGrid | 役割を Grid パターンに合わせ、矢印キーで移動できる。Tab で止まるのは1か所だけになる | `aria-selected` の誤用を直す |
| TreeView | 選んだ項目を覚える。同じ項目を続けて押しても通知しない | 今は、どれを選んだかを利用側で管理する必要がある |
| TreeView | フォーカスする行が `treeitem` になり、Tab で入れる。Enter はクリックと同じ、Space は選ぶだけ | 役割とフォーカスが別の要素にあり、キーボードで選べなかった |
| Toast | 既定の表示時間を3秒から5秒にする。マウスを載せるかフォーカスすると止まる。閉じるボタンを付ける | 読む時間を確保する |
| Toast | `tone` が `warning` か `danger` なら、すぐに読み上げる | Alert と同じ規則にする |
| Toast | 通知を押しても Layer を閉じず、modal を開いていても Tab で届く | 通知の操作で、開いている画面が失われないようにする |
| Dialog | `role="alertdialog"` を指定できる（今までは `dialog` に戻していた） | 確認と同じ役割を、自分で組む画面でも使えるようにする |
| Dialog | 最初のフォーカスを `initialFocusRef`、`autoFocus`、最初の操作できる要素の順に選ぶ | 今は閉じるボタンが `autoFocus` より優先される |
| Popover、HoverCard | 中にフォーカスがある時に Escape で閉じると、フォーカスを `trigger` へ戻す | 今はフォーカスがページの先頭へ戻り、操作を続けられない |
| Field | 中に置いた GRIDRA の入力欄と自動で結び付く。それ以外の入力欄は `htmlFor` を使う | ID の管理をなくす |
| Dialog、Popover、HoverCard | `children` に `({ close }) => ...` を渡すと、中から閉じられる。Dialog の `actions` も同じ | `open` を自分で管理しなくても閉じられるようにする |

## 文言の翻訳

固定の英語をなくすため、文言を持つ部品は Stepper と同じ `labels` を受け取る。
使うたびに日本語を渡さなくて済むように、アプリ全体の文言を1回だけ指定できる `LabelsProvider` も用意する。
置かなければ今までどおり英語になる。

- `labels` は部品ごと、文言ごとに一部だけ指定できる。`undefined` は指定なしとして扱う。
- 優先順は、部品の元からある props（`aria-label`、`closeLabel`、`title`、`empty`、`placeholder`、`label`）、部品の `labels`、一番近い `LabelsProvider`、外側の `LabelsProvider`、英語の順。
- `labels` を受け取るのは Stepper、Pagination、CommandPalette（`close` だけ）、InspectorPanel、PropertiesPanel、SidebarToggle、`useCanvas`。
  `@gridra-ui/react` の `useCanvas` は `LabelsProvider` の `canvas` も使う。`@gridra-ui/headless` の `useCanvas` は `labels` だけを使う。
  Breadcrumb、Dialog、NavMenu、SelectableGrid、Spinner は `LabelsProvider` と元からある props で指定する。
- 通知と確認の文言は `cue`（`closeToast`、`confirm`、`cancel`）。`LabelsProvider` は `CueProvider` の外側に置く。確認のボタンは `confirmLabel` と `cancelLabel` でも変えられる。
- Pagination の件数を選ぶ欄には名前がなかったので、`pageSize`（英語は "Items per page"）を付ける。
- 文言の型は `Labels`、`StepperLabels`、`PaginationLabels` を公開する。

## 今回は変えないもの

- CSS のクラス名と CSS 変数。`tone` など、値の名前が変わるものだけ、末尾の名前が変わる。
- テーマの使い方と、テーマの種類。
- 表、日付の選択、ラジオボタンをまとめる部品。0.4.0 では追加しない。

## 実装の順番

動きを変える前に名前だけを変え、1つの PR に両方を混ぜない。

1. 名前の変更と、使われていないものの整理
2. Cell（`cell`、`Cell` 型、Canvas・Minimap・各パネル）
3. Layer（`trigger`、`children`、`side`）
4. 選択と実行（`value`、`onSelect`）
5. 入力する部品（Field の自動の結び付け、`onValueChange`、文言の翻訳）
6. 見出し・`tone` などの残り
7. Cue（`CueProvider`、`useDialogs`、Toast の改善）
8. Cell の操作（キーボード、ドラッグしない操作、読み上げ）

PR はまとめて 0.4.0 として公開する。途中の状態は npm に公開しない。

## 未決定の点

確定後のレビューで見つかった点。該当する PR を始める前に決め、上の表に反映する。

| 時期 | 決めること |
| --- | --- |
| 公開前 | CSS のクラス名が部品名と違うもの（`NavMenu` の `gridra-menu` など）を `MIGRATION.md` に載せる |
| 公開前 | 廃止した props のうち、型エラーにならずに動きが変わるものを `MIGRATION.md` で注意する。JavaScript で InspectorPanel と PropertiesPanel に `onChange` を残した場合と、SnapGuides の `guides` に `active` か `visible` を残した場合（隠していた線が表示される）。Dialog で `children` に開くボタンを残した場合も、ボタンが本文の中に入ってしまう。メニューに `onAction` を残した場合（何も実行されない）と、Accordion の `value` に文字列を渡した場合（何も開かない）。Input に `label`（何も表示されない）、Field に `control` か `hint`（描画されない）、Slider に `valueFormatter`（無視される）を残した場合も同じ。TypeScript でも型エラーにならない変化として、`children` に入力欄を置いた Field の `disabled` `required` `error` が入力欄にも効くこと、`checked` を渡さない Switch が自分で切り替わること、Field の説明の `id` の末尾が `-hint` から `-field-description` に変わること、Panel、Card、Alert、EmptyState に渡した文字列の `title` がツールチップではなく見出しとして表示されることも載せる。見出しなどの変更では、Panel、Card、Alert、EmptyState に `heading` を残す（見出しが出ない）、Panel の `header`、Alert の `action`、EmptyState の `primaryAction` と `secondaryAction` を残す（描画されない）、`tone` に `muted` か `default` を渡す（該当するスタイルがない）、SplitPane に `size` か `defaultSize` を残す（無視される）も、JavaScript ではエラーにならない。自作の CSS では、末尾が `--muted` か `--default` の `tone` のクラスと `gridra-panel--left` / `--right` がなくなる。`CueProvider` に `position` を残す（下に表示される）、`show` に `role` か `id` を渡す（無視される）も、JavaScript ではエラーにならない。CanvasNode の構造の変更もエラーにならない。`button.gridra-node` や `.gridra-node[aria-pressed]` を指すスタイルは効かなくなる。CanvasNode の `ref` は外枠ではなくボタンを指す。右クリックと hover 以外のイベントは、ハンドルからは届かなくなる。TreeView で Enter や Space を自分で処理していた場合は、2回動くので外す。TreeView の `aria-label` は外枠ではなくツリーの要素に付く。ハンドルをドラッグせずに押すと、つかんだ状態になる |

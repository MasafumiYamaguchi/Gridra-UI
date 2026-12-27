# Gridra UI migration guide

## Upgrading from 0.3.1 to 0.4.0

0.4.0 is a breaking release. Almost every exported name and many props change, and
there are no aliases for the old ones. Update all GRIDRA UI packages together.
React 18.2 or later is still required.

```tsx
// 0.3.1
<GridraDialog
  title="Settings"
  content={<GridraField label="Name" hint="Shown to teammates" control={<GridraInput />} />}
>
  <GridraButton>Open settings</GridraButton>
</GridraDialog>

// 0.4.0
<Dialog title="Settings" trigger={<Button>Open settings</Button>}>
  <Field label="Name" description="Shown to teammates">
    <Input />
  </Field>
</Dialog>
```

A practical order:

1. [Rename the imports](#rename-the-imports).
2. Fix the props that TypeScript reports, using [Components and props](#components-and-props).
3. Read [Changes without an error](#changes-without-an-error). TypeScript cannot report
   these, and JavaScript projects need the whole list.
4. Read [Behavior changes](#behavior-changes) and [CSS](#css) if you have tests or styles
   that depend on the markup.

The sections for earlier versions, further down this page, keep the names of their time.

### Rename the imports

Remove `Gridra` from the name: `GridraButton` is `Button`, `GridraTabsProps` is `TabsProps`,
`useGridraTabs` is `useTabs`. Some names would clash or were merged. Replace these first,
as whole words, then remove `Gridra` from the rest:

| 0.3.1 | 0.4.0 |
| --- | --- |
| `GridraMenu`, `GridraMenuProps` | `NavMenu`, `NavMenuProps` |
| `useGridraMenu`, `UseGridraMenuOptions` | `useNavMenu`, `UseNavMenuOptions` |
| `GridraMenuItem`, `GridraMenuCommandItem` | `NavMenuItem`, `NavMenuCommandItem` |
| `GridraMenuItemProps`, `GridraMenuItemState` | `NavMenuItemProps`, `NavMenuItemState` |
| `GridraDropdownMenuItem`, `GridraDropdownMenuCommandItem` | `MenuItem`, `MenuCommandItem` |
| `GridraMenuSeparatorItem`, `GridraDropdownMenuSeparatorItem`, `GridraCommandPaletteSeparatorItem` | `MenuSeparatorItem` |
| `GridraNode`, `GridraNodeProps` | `CanvasNode`, `CanvasNodeProps` |
| `GridraCanvasNode` | `CanvasNodeData` |
| `GridraCanvasState` | `CanvasData` |
| `GridraNodeConnection`, `GridraConnectionSegment` | `CanvasConnection`, `CanvasConnectionSegment` |
| `GridraSelectionMode`, `GridraSelectionModifierKeys` | `CanvasSelectionMode`, `CanvasSelectionModifierKeys` |
| `GridraNodePlacement`, `GridraMinimapPlacement`, `GridraSelectionBoxPlacement`, `GridraInspectorPlacement` | `Cell` |
| `GridraSnapGuidePlacement` | `Partial<Cell>` |
| `GridraPopoverPlacement`, `GridraTooltipPlacement`, `GridraHoverCardPlacement`, `GridraDropdownMenuPlacement` | `Side` |
| `GridraSnapGuideOrientation`, `GridraMenuOrientation`, `GridraTabsOrientation`, `GridraSplitPaneOrientation` | `Orientation` |
| `GridraInspectorValue` | `InspectorNode` |
| `GridraNodePropertiesValue`, `GridraNodePropertiesSchema` | `PropertiesValue`, `PropertiesSchema` |
| `GridraPropertyFieldSchema` | `PropertyField` |
| `GridraToolbarAction` | `ToolbarItem` |
| `GridraTabItem` | `TabsItem` |
| `GridraTabsItem` (`@gridra-ui/headless`) | `TabsItemState` |
| `GridraTreeItem` | `TreeViewItem` |
| `GridraToastProvider` | `CueProvider` |
| `GRIDRA_BUILT_IN_THEME_NAMES` | `BUILT_IN_THEME_NAMES` |

CSS classes (`gridra-*`), CSS variables (`--gridra-*`) and data attributes (`data-gridra-*`)
keep their prefix. Do not replace them.

### Exports that were removed

| 0.3.1 | Use instead |
| --- | --- |
| Option types such as `GridraButtonSize` or `GridraBadgeVariant` | `NonNullable<ButtonProps["size"]>`. The shared types `Tone`, `Side`, `Orientation` and `ComponentSize` are exported |
| `GridraToastPosition`, `GridraTabsActivationMode` | `NonNullable<CueProviderProps["toastPosition"]>`, `NonNullable<TabsProps["activationMode"]>` |
| `GridraAccordionType`, `GridraAccordionValue` | `boolean` (`multiple`), `string[]` |
| `GridraId`, `GridraSelectableItem` | `string`, `{ id: string }` |
| `GridraBreadcrumbHierarchyIssue` | None. The order of the items is the hierarchy |
| `getGridraMinimap` and its types from `@gridra-ui/headless` | `getMinimap` from `@gridra-ui/core` |

These had no replacement because they were internal helpers or unused. Copy the
implementation if you relied on one:

- `@gridra-ui/core`: `emptySelection`, `selectGridraItem`, `toggleGridraSelection`,
  `GridraSelectionState`, `GridraDragState`, `GridraResizeState`, `GridraChange`,
  `GridraThemeTokens`, `movePoint`, `rectContainsPoint`, `clampIndex`, `clampInt`,
  `clampNumber`, `formatCssLength`, `formatCssLengthWithMin`, `normalizeGridLine`,
  `normalizeGridSpan`, `parseCssPx`, `resolveCssLengthToPx`, `wrapIndex`
- `@gridra-ui/headless`: `useAncestorAttributes`, `useControlDescriptionIds`,
  `useClientLayoutEffect`, `useDocumentEvent`, `FOCUSABLE_SELECTOR`, `getFocusableElements`,
  and the `DEFAULT_SIDEBAR_*` and `DEFAULT_SPLIT_PANE_*` constants

The `@gridra-ui/core/internal` and `@gridra-ui/headless/internal` entry points are for the
GRIDRA UI packages themselves and can change in any release.

### Components and props

The same idea now has the same name in every component:

- `trigger` opens an overlay and `children` is its content.
- `cell` is a place on the grid and `side` is a direction. `placement` is gone.
- `value`, `defaultValue` and `onValueChange(next, previous)` hold the selected item. Native
  form controls receive only `next`.
- `onSelect` on an item runs it. `onAction(id)` is gone.
- `title` names a region, `label` names a control, `description` adds detail, `actions` holds
  buttons, and `empty` is shown when there are no items.

Components that are not listed only change their name.

#### Overlays

| Component | 0.3.1 | 0.4.0 |
| --- | --- | --- |
| Dialog, Popover, HoverCard | `children` (the trigger) | `trigger` |
| Dialog, Popover, HoverCard | `content` | `children` |
| DropdownMenu | `children` (the trigger) | `trigger` |
| Popover, HoverCard, Tooltip, DropdownMenu | `placement` | `side` |
| Dialog | `closeOnBackdropPointerDown` | `closeOnOutsidePress` |
| Popover, DropdownMenu, ContextMenu | `closeOnOutsidePointerDown` | `closeOnOutsidePress` |
| DropdownMenu, ContextMenu, CommandPalette | `closeOnAction` | `closeOnSelect` |
| DropdownMenu, ContextMenu, CommandPalette | `onAction` | `onSelect` on each item |
| Tooltip, HoverCard | `showDelay` | `openDelay` |
| HoverCard | `hideDelay` | `closeDelay` |
| Popover, Tooltip | `maxWidth` | `style` |
| DropdownMenu, ContextMenu | `minWidth`, `maxWidth` | `style` |
| HoverCard | `width`, `minWidth`, `maxWidth`, `height`, `minHeight`, `maxHeight` | `style` |
| CommandPalette | `emptyLabel` | `empty` |

Tooltip and ContextMenu still wrap their target in `children`, and Tooltip keeps `content`.

```tsx
<DropdownMenu
  trigger={<Button>File</Button>}
  items={[{ id: "delete", label: "Delete", destructive: true, onSelect: remove }]}
/>
```

`children` of Dialog, Popover and HoverCard, and `actions` of Dialog, also accept
`({ close }) => ...`, so you can close them from inside without controlling `open`.

#### Notifications

`CueProvider` replaces `GridraToastProvider`. Its `position` is now `toastPosition`.

| `useToast().show` option | 0.4.0 |
| --- | --- |
| `role` | `tone`. `warning` and `danger` use `role="alert"`, the others `role="status"` |
| `id` | Removed |

`CueProvider` also provides `useDialogs()`:

```tsx
const dialogs = useDialogs();

if (await dialogs.confirm({ title: "Delete this file?", destructive: true })) {
  remove();
}
```

#### Selection and navigation

| Component | 0.3.1 | 0.4.0 |
| --- | --- | --- |
| Tabs, SelectableGrid | `selectedId`, `defaultSelectedId`, `onSelectionChange` | `value`, `defaultValue`, `onValueChange` |
| NavMenu | `activeId`, `defaultActiveId`, `onActiveIdChange` | `value`, `defaultValue`, `onValueChange` |
| NavMenu | `onAction` | `onSelect` on each item |
| Stepper | `currentId`, `defaultCurrentId`, `onStepChange` | `value`, `defaultValue`, `onValueChange` |
| TreeView | `onItemClick` | `onValueChange` |
| SelectableGrid, TreeView | `emptyState` | `empty` |
| Accordion | `type="multiple"` | `multiple` |
| Accordion | `value` and `defaultValue` as a string or an array | Always an array of ids |
| Accordion | `title` of an item | `label` |
| Toolbar | `actions`, `renderAction` | `items`, `renderItem` |
| Toolbar | `onAction` | `onSelect` on each item |
| Breadcrumb | `onHierarchyInvalid`, `parentId` of an item | Removed |

#### Form controls

| Component | 0.3.1 | 0.4.0 |
| --- | --- | --- |
| Field | `control` | `children` |
| Field | `hint` | `description` |
| Field | `hintId`, `errorId` | Removed. The ids are linked for you |
| Input | `label` | Removed. Put the Input in a Field |
| Slider | `valueFormatter` | `formatValue` |

Input, Textarea, Select and Slider gain `onValueChange`, and Checkbox gains
`onCheckedChange`. They run after `onChange`, and not at all if it calls `preventDefault()`.

A Field with one GRIDRA control links its label, description or error, and state to it. With
several controls, set `htmlFor` on the Field and the same `id` on one control; without
`htmlFor`, none of them is linked. Other elements always need `htmlFor` and `id`, and only their
label is linked; set `aria-describedby`, `disabled` and the rest yourself.

#### Layout and headings

| Component | 0.3.1 | 0.4.0 |
| --- | --- | --- |
| Panel, Card, Alert, EmptyState | `heading` | `title` |
| Panel | `header` | `actions` |
| Panel | `position` | Removed. It had no visible effect |
| Alert | `action` | `actions` |
| EmptyState | `primaryAction`, `secondaryAction` | `actions` |
| SplitPane | `size={60}`, `defaultSize={60}` | `sizes={[60, 40]}`, `defaultSizes={[60, 40]}` |
| SplitPane | `onSizeChange` | `onSizesChange`. It receives arrays |
| List | `spacing` | `density` |
| Divider | `tone` | `emphasis` |
| DescriptionList | `key` of an item | `id` |

Set `headingLevel` (1 to 6) to render `title` as that heading element. By default, Panel
still uses `h2` and the others a `div`.

`tone` accepts `neutral`, `accent`, `info`, `success`, `warning` and `danger` everywhere:

| Component | 0.3.1 | 0.4.0 |
| --- | --- | --- |
| Badge, Spinner, Stat | `default`, `muted` | `neutral` |
| ErrorMessage | `muted` | `neutral` |
| Progress | `default` | `accent` |
| Progress | `muted` | `neutral` |

`neutral` looks like `default` did, so elements that used `muted` stand out more: Badge and Stat
use the text color, and Spinner the accent color.

#### Canvas and editors

| Component | 0.3.1 | 0.4.0 |
| --- | --- | --- |
| `useCanvas` | `placement` in `state.nodes` | `cell` |
| SelectionBox | `placement` | `cell` |
| SnapGuide | `placement` | `cell` |
| SelectionBox, SnapGuide | `visible` | Removed. Do not render it instead |
| SnapGuide | `active` | Removed. Do not render an inactive guide |
| Minimap, `getMinimap` | `gridColumns`, `gridRows` | `columns`, `rows` |
| Minimap, `getMinimap` | `placement` in `nodes` | `cell` |
| Minimap | `showViewport` | Removed. Omit `viewport` to hide it |
| InspectorPanel | `selectedNode`, `onChange` | `node`, `onPatch` |
| InspectorPanel | `placement: { x, y, w, h }` | `cell: { column, row, columnSpan, rowSpan }` |
| PropertiesPanel | `selectedNodeId`, `selectedNodeType`, `value` | `node={{ id, type, properties }}` |
| PropertiesPanel | `onChange(patch)` | `onPatch({ properties: patch })` |

Both panels accept an element of the canvas `state.nodes` as `node`, so you no longer need to
convert it. `getMinimap` returns `columns` and `rows` instead of `safeColumns` and `safeRows`.

### Changes without an error

These compile in TypeScript but behave differently:

- **`title` on Panel, Card, Alert and EmptyState** is now the visible heading. It used to be
  the browser tooltip.
- **Field** applies `disabled`, `required` and `error` to a control in `children`. In 0.3.1 only
  a control passed as `control` received them.
- **Switch** toggles by itself when `checked` is omitted.
- **TreeView** calls `onValueChange` only when the selection changes. `onItemClick` ran on
  every click, including a second click on the same item.
- **TreeView** handles Enter and Space. Remove your own handler for them, or the item runs twice.
- **CanvasNode** passes `ref` to the select button, not to the outer element.
- **SelectionBox, SnapGuide and SnapGuides** ignore `active` and `visible`. When these come from
  an object built elsewhere, a guide with `visible: false` or `active: false` is now drawn, so
  filter it out.

In JavaScript, props with an old name are not reported either. Search for these first,
because they turn a protection off or stop the page from rendering:

| Left in place | Result |
| --- | --- |
| `closeOnBackdropPointerDown={false}`, `closeOnOutsidePointerDown={false}` | Ignored. A press outside closes the overlay, and unsaved input can be lost |
| `closeOnAction={false}` | Ignored. The menu closes after each item |
| `placement` in the nodes of `useCanvas`, Minimap or InspectorPanel | Throws while rendering |
| `children` as the trigger of a Dialog, Popover, HoverCard or DropdownMenu | The trigger is not shown |

Other old names are usually ignored:

| Left in place | Result |
| --- | --- |
| `onAction`, `onItemClick` | Nothing runs |
| `selectedId`, `activeId`, `currentId` and their callbacks | The component starts from its default and does not notify you |
| `type="multiple"` on Accordion | Only one item opens at a time |
| `value` of an Accordion as a string | No item is open |
| `title` of an Accordion item | The header is blank |
| `actions` on Toolbar | The toolbar is empty |
| `selectedNode`, `selectedNodeId` on the panels | The panel shows its empty state |
| `showViewport={false}` on Minimap | The viewport is drawn |
| `emptyState`, `emptyLabel` | Not shown |
| `label` on Input, `control` or `hint` on Field | Not shown |
| `valueFormatter` on Slider | Ignored |
| `placement`, `showDelay`, `hideDelay`, and sizes such as `maxWidth` on overlays | Ignored |
| `heading`, `header`, `action`, `primaryAction`, `secondaryAction` | Not shown |
| `tone="muted"` or `tone="default"` | No matching style |
| `size` or `defaultSize` on SplitPane | Ignored |
| `position` on CueProvider | Ignored. Toasts appear at the bottom |
| `role` or `id` in `show()` | Ignored |
| `onChange` on InspectorPanel or PropertiesPanel | Receives browser events instead of a patch |

### Behavior changes

**Dialog, Popover and HoverCard**

- A Dialog focuses `initialFocusRef`, then an element with `autoFocus`, then the first
  element that can be operated. The close button used to come before `autoFocus`.
- Closing a Popover or HoverCard with Escape returns focus to the trigger when focus was
  inside it.
- `maxWidth` in `style` cannot exceed the width of the screen. This also applies to Tooltip,
  DropdownMenu and ContextMenu, but not to Dialog.

**Toasts**

- They stay for 5 seconds instead of 3, pause while hovered or focused, and have a close
  button. `duration: Infinity` keeps one until it is closed.
- Pressing a toast does not close open overlays, and Tab reaches it while a Dialog is open.
- `role` and the text are on `.gridra-toast__message`, not on `.gridra-toast`.
- For about a second, the text of a toast with `role="status"` is also in a hidden element at
  the end of `body`, which screen readers announce. Tests that search the whole page by text
  can find it twice; search by role instead.

**Canvas**

- Pressing a handle without dragging, or Enter or Space on it, now picks it up. Arrow keys or
  a press on the destination then move, resize or connect, Enter confirms and Escape cancels.
- Escape also cancels a drag, and does not close a Dialog around the canvas.
- The container has `role="application"` when moving, resizing or connecting is enabled, so that
  screen readers pass the arrow keys to it. Name it with `aria-label` in `getContainerProps`.
- Handles have a `button` role and a name. Only the handles of a selected node and the
  available end points are in the Tab order.
- CanvasNode is no longer one `button`. It is a `div` with a select button and the handles
  next to each other. `className` and `style` go to the `div`; `ref` and other attributes go
  to the button. Context menu and hover events also fire over the handles; other events from
  the handles no longer reach your node handlers.

**SelectableGrid and TreeView**

- SelectableGrid uses the ARIA grid pattern: one Tab stop, then arrow keys, Home and End.
- TreeView remembers the selected item and marks it. The focused row is now the `treeitem`.
  Enter acts like a click and Space only selects.
- `aria-label` on TreeView names the tree itself, not the outer element.

**Labels**

- The page size control of Pagination is now named "Items per page".
- Built-in text stays in English. Translate it once with
  [`LabelsProvider`](./README.md#forms-and-translation), or per component with `labels`.

### CSS

Class names keep the names of 0.3.1, so some differ from the component:

| Component | Class |
| --- | --- |
| `NavMenu` | `gridra-menu` |
| `CanvasNode` | `gridra-node` |
| `SelectableGrid` | `gridra-grid` |

Update custom styles that use these selectors:

| 0.3.1 | 0.4.0 |
| --- | --- |
| `button.gridra-node` | `.gridra-node` for the frame, `.gridra-node__select` for the button |
| `.gridra-node[aria-pressed="true"]` | `.gridra-node--selected` |
| `.gridra-node:focus-visible`, `.gridra-node:disabled` | The same state on `.gridra-node__select` |
| `.gridra-node > .gridra-node__label` | `.gridra-node__select > .gridra-node__label` |
| `.gridra-node > .gridra-drag-handle` | `.gridra-node__drag > .gridra-drag-handle` |
| `.gridra-tree-view__item[aria-expanded]`, `.gridra-tree-view__item[role="treeitem"]` | The same attribute on `.gridra-tree-view__row` |
| `.gridra-badge--muted`, `.gridra-spinner--muted`, `.gridra-stat--muted`, `.gridra-error-message--muted`, `.gridra-progress--muted` | The same class with `--neutral` |
| `.gridra-badge--default`, `.gridra-spinner--default`, `.gridra-stat--default` | The same class with `--neutral` |
| `.gridra-progress--default` | `.gridra-progress--accent` |
| `.gridra-panel--left`, `.gridra-panel--right` | Removed. Add your own class |
| `header` elements in Dialog and CommandPalette | `.gridra-dialog__header`, `.gridra-command-palette__header` |
| `.gridra-tree-view__group` | Removed |

The id of a Field description now ends in `-field-description` instead of `-hint`.

### Headless hooks

Options change in the same way as the props of the matching component. State is returned under
the name of its option, every overlay returns `getTriggerProps` and `getContentProps`, and the
trigger ref is `triggerRef`.

| Hook | 0.3.1 | 0.4.0 |
| --- | --- | --- |
| `useDialog` | `currentOpen`, `dialogRef`, `getDialogProps` | `open`, `contentRef`, `getContentProps` |
| `usePopover`, `useTooltip`, `useHoverCard` | `currentOpen`, `anchorRef`, `resolvedPlacement` | `open`, `triggerRef`, `resolvedSide` |
| `useFloatingPosition` | `placement`, `resolvedPlacement` | `side`, `resolvedSide` |
| `useDropdownMenu` | `currentOpen`, `menuId`, `resolvedPlacement`, `safeActiveIndex`, `getMenuProps` | `open`, `contentId`, `resolvedSide`, `activeIndex`, `getContentProps` |
| `useContextMenu` | `currentOpen`, `targetRef`, `menuId`, `safeActiveIndex`, `getTargetProps`, `getMenuProps` | `open`, `triggerRef`, `contentId`, `activeIndex`, `getTriggerProps`, `getContentProps` |
| `useCommandPalette` | `currentOpen`, `currentQuery`, `safeActiveIndex`, `getDialogProps` | `open`, `query`, `activeIndex`, `getContentProps` |
| `useTabs`, `useSelectableGrid` | `selectedId`, `select` | `value`, `setValue` |
| `useAccordion` | `expandedIds` | `value` |
| `useNavMenu` | `safeActiveId`, `handleActivate`, `isCommand` | `value`, `activate`, and the exported `isCommand` function |
| `useStepper` | `currentId`, `handleStepClick` | `value`, `setValue` |
| `usePagination` | `currentPage`, `currentPageSize`, `goToPage`, `handlePageSizeChange` | `page`, `pageSize`, `setPage`; the last one is removed |
| `useBreadcrumb` | `issues`, `hasInvalidHierarchy` | Removed |
| `useSidebar`, `useSidebarToggle` | `currentOpen`, `setCurrentOpen` | `open`, `setOpen` |
| `useSplitPane` | `currentSizes`, `effectiveSizes`, `currentSize`, `isThreePane` | `sizes`; the last two are removed |
| `useInspectorPanel` | `selectedNode`, `handleLabelChange`, `handlePlacementChange` | `node`, `changeLabel`, `changeCell` |
| `usePropertiesPanel` | `handleChange` | `changeValue` |
| `useField` | `hasHint` option | `hasDescription` |
| `useField` | `resolvedHintId`, `resolvedErrorId`, `hintProps` | `descriptionId`, `errorId`, `descriptionProps` |
| `useField` | `resolvedDisabled`, `resolvedRequired`, `resolvedInvalid` | `disabled`, `required`, `invalid` |
| `getToolbar` | `getActionProps` | `getItemProps` |

Some hooks need changes to your markup:

- `useSelectableGrid`: spread `getRootProps` on the container and `getItemProps` on flat buttons.
  Then render one empty element for each entry of `rows` with `getRowProps`. Do not wrap the
  items in the rows.
- `useTreeView`: spread `getRootProps` on the tree. `getRowProps` now returns the `treeitem`
  role and state, so remove your own.
- `useCanvas`: handles need their own elements next to the select button, not inside it. Put
  `style` from `getNodeProps` on a wrapper and its other props on the button. The handle getters
  also return a role, a name, `tabIndex` and keyboard handlers.
- `useToastQueue`: spread `getToastProps`, `getMessageProps` and `getCloseProps` to pause and
  close toasts. `currentToast.id` moved out of `options`. The first two include a `ref`; if you
  need your own, pass it to the getter. Without the `ref` of `getMessageProps`, `role="status"`
  messages are not announced.

See [HEADLESS.md](./HEADLESS.md) for the full contract of each hook.

## Upgrading from 0.3.0 to 0.3.1

No exports or props are removed. Update the packages together.

- Popovers, dropdown menus, hover cards and tooltips stay inside the left and right
  edges of the screen. They shift along the trigger instead of flipping to the
  opposite side, and flip only when that side has more room. With `placement="left"`
  or `"right"`, they move below or above the trigger when neither side has room.
- Their width comes from the content (`width: max-content`) and is limited to the
  screen width. It no longer shrinks near the right edge of the screen. Set `width` in
  your own CSS if you relied on the previous sizing.
- `GridraCommandPalette`, `GridraDropdownMenu` and `GridraContextMenu` move focus
  inside when they are open from the first render.
- ArrowUp on a closed `GridraDropdownMenu` trigger opens the menu at its last item.
- `GridraDialog` returns focus to its trigger when the content uses `autoFocus`, or
  when nothing was focused before it opened.
- `onHierarchyInvalid` in `useGridraBreadcrumb` runs when the reported problems
  change, not each time `items` or the callback is a new reference.
- `ref` reaches the DOM element on React 18 as well as React 19. On React 18,
  0.3.0 dropped it with a `Function components cannot be given refs` warning, so a
  `GridraPopover`, `GridraDropdownMenu`, `GridraHoverCard` or `GridraTooltip` with
  `GridraButton` as its trigger was placed off screen. You can remove a plain `<button>`
  or wrapper element added to work around this.
  - Buttons: `GridraButton`, `GridraIconButton`, `GridraToolbarButton`
  - Form controls: `GridraInput`, `GridraTextarea`, `GridraSelect`, `GridraCheckbox`,
    `GridraRadio`, `GridraSwitch`, `GridraSlider`. The `ref` points to the native control,
    not to the surrounding label or field.
  - Display components: `GridraAvatar`, `GridraBadge`, `GridraBox`, `GridraCard`,
    `GridraKbd`, `GridraLabel`, `GridraStatusIndicator`

  Other components still need a native element around them to be used as a trigger on
  React 18, except `GridraNode` and `GridraSidebarToggle`, which already accepted `ref`.

## Upgrading from 0.2.0 to 0.3.0

No exports, props or theme CSS selectors were removed from `@gridra-ui/react`,
`@gridra-ui/core` or `@gridra-ui/theme`. Update the packages together; `react` now
depends on the new `@gridra-ui/headless` package, which npm installs for you.

### Stepper navigation

Enabled pending steps in `GridraStepper` can now be clicked to move forward.
In 0.2.0 they were inactive and only completed steps could be selected. To keep
the previous rule, control `currentId` and ignore forward requests:

```tsx
<GridraStepper
  items={steps}
  currentId={currentId}
  onStepChange={(next, previous) => {
    const indexOf = (id: string) => steps.findIndex((step) => step.id === id);
    if (indexOf(next) < indexOf(previous)) setCurrentId(next);
  }}
/>
```

Pending steps are still announced as available with this approach. Set
`disabled: true` on an item to lock it and announce it as unavailable.
See [Stepper designs](#stepper-designs) for the complete behavior.

### Overlay and split pane fixes

- Escape closes only the front overlay. Previously, one press also closed the
  `GridraDialog` behind an open popover, menu, hover card, command palette or
  nested dialog. A front dialog with `closeOnEscape={false}` keeps the overlays
  behind it open; other overlays with that setting pass Escape to the next one.
- Overlays now stack in the order they open. Previously, popovers, dropdown menus,
  hover cards and tooltips opened inside a `GridraDialog` were drawn under its
  backdrop and could not be clicked. All of these overlays, along with dialogs,
  context menus and command palettes, now share `z-index: 100`; toasts stay in front
  at `1000`. In 0.2.0 popovers and hover cards used `20`, dropdown menus `50` and
  tooltips `10`, so review page elements with a `z-index` between those values
  and `100`. If you override the `z-index` of one overlay, give the others the
  same value to keep the drawing order and the Escape order aligned.
- Pressing an overlay opened from inside a `GridraPopover`, dropdown menu or context
  menu no longer closes the outer one. Pressing inside a dialog or command palette
  also leaves the overlays behind it open.
- Tab moves normally inside a nested `GridraDialog` instead of returning to its first
  element each time. Popovers and other overlays in front of a dialog are now part of
  its Tab order, after the last element of the dialog. The dialog and command palette
  leave focus alone when your key handler calls `preventDefault` on Tab.
- `GridraDialog` moves focus inside when it is open from the first render.
- Three-pane `GridraSplitPane` sizes stay within `minSize` and `maxSize`. If the
  limits cannot add up to 100%, for example `minSize={40}`, the panes are split evenly.

### Headless package

The "Headless" sections below describe the new hooks. They are optional: the
styled components keep their existing imports.

## Upgrading from 0.1.0 to 0.2.0

This is a breaking API change before 1.0. There are no compatibility wrappers.
The former `GridraRoot` and `GridraCanvasArea` exports have been removed.
See [Styles and themes](#styles-and-themes), [Stepper designs](#stepper-designs),
[Flex layouts](#flex-layouts) and
[Controlled canvas state](#controlled-canvas-state) for replacements.

## Headless Accordion

`GridraAccordion` keeps its existing import, props and CSS classes. Its behavior
now comes from `useGridraAccordion` in `@gridra-ui/headless`. The hook accepts
item metadata (`id`, optional `disabled`, plus your own fields), the single or
multiple mode, controlled/default values and the collapsible setting. It returns
`items`, `expandedIds`, `isExpanded`, `toggle`, `getTriggerProps` and `getPanelProps`.
Render native buttons in your own heading elements. Getters supply ARIA
relationships and keyboard focus handling, compose custom handlers and refs,
and mark closed panels with `hidden` if you keep them mounted.

The first occurrence of a duplicate id is retained and rendered once. Change
callbacks use the currently valid open ids as `previous`, excluding removed,
disabled or duplicate ids. A malformed default value resolves to no open panel.

## Headless Tabs

`GridraTabs` keeps its existing import, props and CSS classes. Its behavior now
comes from `useGridraTabs` in `@gridra-ui/headless`. The hook accepts item metadata
(`id`, optional `disabled`, plus your own fields), selection, orientation and
activation mode. It returns `items`, `selectedId`, `selectedItem`, `select`,
`getTabListProps`, `getTabProps` and `getPanelProps`.
Render native buttons for tabs; the hook supplies ARIA relationships and roving
focus. Pass custom handlers and refs into getters to compose them. Panels can
be unmounted or kept in the DOM using the returned `hidden` attribute.

The first occurrence of a duplicate id is retained. Selecting a removed or
disabled id is ignored. Change callbacks use the resolved current selection as
`previous`, including after an uncontrolled item's removal.

## Headless Canvas

`useGridraCanvas` and its interaction types now live in `@gridra-ui/headless`.
Imports from `@gridra-ui/react` still re-export the same implementation.
The controlled state contract and prop getters are unchanged. For a custom
design, import the hook directly and render your own container, buttons,
handles and overlay. No theme CSS is required for the hook; its grid placement
and pointer styles express structural geometry.
`GridraCanvasOverlay`, `GridraNode` and the decorated handles stay in
`@gridra-ui/react` and use the existing theme CSS.

```tsx
import { useGridraCanvas, type GridraCanvasState } from "@gridra-ui/headless";
import { GridraCanvasOverlay } from "@gridra-ui/react";
```

## Styles and themes

Keep importing `@gridra-ui/theme/base.css` and the palettes you need.
Components work without a Root. Apply `gridra-theme-*` classes to ordinary DOM
for scoped colors; your CSS owns page sizing, layout and padding.
The old root, shell, main and canvas-area CSS classes are removed.

Anchored portals inherit the anchor's Gridra tokens, including inline overrides,
and track ancestor class/style changes. Anchorless `GridraToastProvider` and
`GridraCommandPalette` accept `theme="forest"`; omission inherits body/html.
Themes elsewhere in the document are never used as fallback.

## Stepper designs

`GridraStepper` has a breaking visual change: the former rounded marker design
has been removed. Omitting `variant` now renders square `boxes`. Choose
`variant="cards"`, `"ruler"`, `"line"`, or `"boxes"` explicitly; each supports
both orientations and the existing sizes. No variant restores the former design.

```tsx
<GridraStepper variant="boxes" items={steps} currentId={currentId}
  onStepChange={setCurrentId} />
```

Enabled steps now accept clicks in either direction, including pending steps.
Uncontrolled steppers update their current step; controlled steppers only notify
`onStepChange(nextId, previousId)` and wait for the parent's `currentId` update.
Clicking the current step does not notify. To require validation, control
`currentId` and accept or reject navigation in `onStepChange`. Explicitly disabled
items are locked, even before the current position, and cannot be current or
completed. Connectors describe the interval traversed, so an interval before the
current position remains filled even when its starting item is locked. Line uses
the same traversed-interval rule for its strokes; the item itself remains locked.
Ruler ticks also indicate reached positions along the axis, including locked
items before the current position; they do not announce item completion.

Unavailable steps now remain keyboard-focusable. They use `aria-disabled="true"`
without the native `disabled` attribute, and have no activation handler. This
lets Tab users read their number, label, and locked status. Update any custom
`:disabled` step-button styles to `[aria-disabled="true"]`.

Update custom CSS for the new variant layouts and square markers. Root modifiers
`.gridra-stepper--horizontal`, `--vertical`, `--sm`, `--md`, and `--lg` remain.
New root variant modifiers are `--cards`, `--ruler`, `--line`, and `--boxes`;
global disabling adds `.gridra-stepper--disabled`. Item and button state modifiers
include `--completed`, `--current`, `--pending`, `--locked`, and `--disabled`.
Items also have `--traversed` to color intervals before the current position
without announcing locked items as completed.
The `.gridra-stepper__connector--completed`, `--current`, `--pending`, and
`--disabled` classes remain, and future locked intervals use `--locked`.
Line and ruler hide connector elements and
draw their own axes. Marker geometry, text sizes, and spacing have changed, so
existing marker and connector overrides need review.

With multiple items, ruler percentage measures first-to-last position (0% to
100%), rather than completed work. A single current item is the terminal
position, so it reports 100%; no enabled current item reports 0%.
Horizontal and vertical rulers use the same value. `aria-labelledby`, when
provided, names the nav; the ruler appends `labels.progress` through a separate
label reference. Otherwise its name derives from `aria-label` and that suffix.
Give simultaneous steppers distinct labels. Step buttons announce their number,
label, description, and completed or locked state once, independently of the
variant's decorative markers. Global disabling preserves pending/locked visual
differences without multiplying parent and child opacity.

Use `labels: Partial<GridraStepperLabels>` to translate generated navigation and
status text, including `position(step, total)` and `summary(percentage, position)`
callbacks for ruler text. English remains the default. Cards and line preserve
minimum column widths and scroll inside the component for long horizontal
sequences. Set `--gridra-stepper-column-width` to adjust those minimum widths.

## Flex layouts

Use `GridraStack` for both inline rows and wrapping groups. `GridraInline`,
`GridraInlineItem`, `GridraCluster`, their types, and the old
`.gridra-inline*` / `.gridra-cluster*` CSS selectors have been removed.
Keep the other layout props and migrate as follows:

```tsx
// 横並び（旧GridraInline）
<GridraStack direction="horizontal" inline align="center" gap="sm" />
// 折り返し（旧GridraCluster）
<GridraStack direction="horizontal" wrap align="center" gap="sm" rowGap="md" />
// 残りの幅を埋める子要素（旧GridraInlineItem）
<GridraStackItem grow />
```

Replace custom inline/cluster CSS selectors with their Stack equivalents,
including `.gridra-stack__separator` and `.gridra-stack-item--grow`.

## Controlled canvas state

Use one `GridraCanvasState<TNode>` containing `nodes`, `connections`,
`selectedIds`, and `selectedConnections`. Each node owns its `placement`.
Remove the separate placement map, single-selection state, `default*` props,
render callback and per-operation callbacks. The selected node is
`state.selectedIds[0] ?? null`. Store history or reject edits in `onStateChange`.
The hook no longer returns `selectedId`. `GridraCanvasNode` requires only `id`
and `placement`; define display fields such as `label` in your own node type.
The getter returns connection handle attributes directly; the
`GridraConnectionHandleAttributes` export has been removed.

```tsx
import { useState } from "react";
import {
  useGridraCanvas, GridraCanvasOverlay, GridraNode, GridraDragHandle,
  type GridraCanvasNode, type GridraCanvasState,
} from "@gridra-ui/react";

type EditorNode = GridraCanvasNode & { label: string };

function Editor() {
  const [state, setState] = useState<GridraCanvasState<EditorNode>>({
    nodes: [{ id: "first", label: "First", placement: { column: 1, row: 1 } }],
    connections: [], selectedIds: [], selectedConnections: [],
  });
  const canvas = useGridraCanvas({
    state, onStateChange: setState,
    grid: { columns: 12, rows: 6 },
    interactions: { dragging: true },
  });
  return (
    <section {...canvas.getContainerProps({ style: { height: 360, padding: 10, gap: 10 } })}>
      {canvas.nodes.map(node => (
        <GridraNode key={node.id} {...canvas.getNodeProps(node.id)}
          dragHandle={<GridraDragHandle {...canvas.getDragHandleProps(node.id)} />}>
          {node.label}
        </GridraNode>
      ))}
      <GridraCanvasOverlay {...canvas.overlayProps} />
    </section>
  );
}
```

Plain buttons can replace `GridraNode` without changing the hook.
The node's required `id`, `placement`, `selected`, and domain `onSelect` props are
removed; use ordinary DOM props, `aria-pressed`, and the existing visual slots.
`GridraNodePlacement` remains the shared grid-coordinate type.
Use `GridraCanvasSnapGuide` for overlay guide data; the redundant `NodeSnapGuide`
type alias has been removed.

The hook sets a relative, equal-cell CSS grid on your container. Give it a definite
size and put nodes directly inside it. Padding, gaps and scroll are supported;
XY layout, transforms, zoom and unequal tracks are outside this API's contract.
Default grid size is 12 × 6. Range selection is enabled by default; dragging,
resizing and connecting are opt-in.

## Handle and overlay bindings

- `getResizeHandleProps(id)` starts resizing; enable `interactions.resizing`.
- `getConnectionHandleProps(id, "input" | "output")` starts/finishes connections;
  enable `interactions.connecting`. The visual handle's `kind`/`position` are separate.
- `getContainerProps(props?)` composes container events and ref.
- `getNodeProps(id, props?)` composes button click, ref, selection and placement.
- Pass your handlers, styles and refs into getters. Spreading another handler
  afterward replaces the composed handler. `preventDefault()` skips the hook handler.
- `overlayProps` contains container-content pixel dimensions, paths, selection
  rectangle, snap guides, dashed `gridLines` during dragging/resizing, and a
  connection-selection callback. Custom renderers can consume the same data
  without using `GridraCanvasOverlay`.
- Set `--gridra-connection-line-width` on your container for stroke width.

Selection modes remain `replace`, `additive`, and `toggle`. Configure range
modifiers in `interactions.selectionModifierKeys`. Connections reject identical
endpoints, same-kind endpoints and duplicate edges. Delete/Backspace deletes
selected connections when focus is outside text-editing controls.

Pointer cancellation, lost capture, node removal and unmount end transient operations.
Cancellation stops further edits; already accepted moves remain in caller state.
Multiple hook instances have isolated containers, even with matching node IDs.

## Headless GridraSelectableGrid

Import `useGridraSelectableGrid` from `@gridra-ui/headless` for custom markup. The existing
`GridraSelectableGrid` export keeps the Gridra design and delegates to the same behavior.
The component documentation includes a live custom-markup example.

## Headless GridraPagination

Import `useGridraPagination` from `@gridra-ui/headless` for custom markup. The existing
`GridraPagination` export keeps the Gridra design and delegates to the same behavior.
The component documentation includes a live custom-markup example.
`useGridraPagination` returns state and handlers only, without prop getters. `aria-current`, `aria-label` and `disabled` stay in the markup you render.

## Headless GridraStepper

Import `useGridraStepper` from `@gridra-ui/headless` for custom markup. The existing
`GridraStepper` export keeps the Gridra design and delegates to the same behavior.
The component documentation includes a live custom-markup example.

## Headless GridraMenu

Import `useGridraMenu` from `@gridra-ui/headless` for custom markup. The existing
`GridraMenu` export keeps the Gridra design and delegates to the same behavior.
The component documentation includes a live custom-markup example.

## Headless GridraTreeView

Import `useGridraTreeView` from `@gridra-ui/headless` for custom markup. The existing
`GridraTreeView` export keeps the Gridra design and delegates to the same behavior.
The component documentation includes a live custom-markup example.

`getRowProps(item, props)` returns the focusable row bindings (roving `tabIndex`, click,
and keyboard handlers) and derives whether the item is a branch from `item.children`.
The caller places `role="treeitem"`, `aria-level`, and `aria-expanded` on the element that
represents the tree item, because that element depends on the markup. Use
`isExpanded(id)` and `isFocused(id)` to read the state for those attributes and styles.

## Headless GridraSidebarToggle

Import `useGridraSidebarToggle` from `@gridra-ui/headless` for custom markup. The existing
`GridraSidebarToggle` export keeps the Gridra design and delegates to the same behavior.
State, handlers and semantic bindings are available without theme CSS.

## Headless GridraSidebar

Import `useGridraSidebar` from `@gridra-ui/headless` for custom markup. The existing
`GridraSidebar` export keeps the Gridra design and delegates to the same behavior.
The component documentation includes a live custom-markup example.

## Headless GridraSplitPane

Import `useGridraSplitPane` from `@gridra-ui/headless` for custom markup. The existing
`GridraSplitPane` export keeps the Gridra design and delegates to the same behavior.
The component documentation includes a live custom-markup example.

## Headless GridraPopover

Import `useGridraPopover` from `@gridra-ui/headless` for custom markup. The existing
`GridraPopover` export keeps the Gridra design and delegates to the same behavior.
The component documentation includes a live custom-markup example.

`useGridraPopover` does not return `popoverRef`, `popoverId`, or `coords`. Spread
`getContentProps()` on the floating element instead; it supplies the `id`, the ref, and the
structural `position: fixed` / `top` / `left` style. `GridraPopover` uses the same getter, so the
floating element now also carries an inline `position: fixed` that overrides `style.position`.

`@gridra-ui/headless` exports `useFloatingPosition` and `useDocumentEvent` by name only. Their
option/result types (`UseFloatingPositionOptions`, `UseFloatingPositionResult`) are not exported.

## Headless GridraTooltip

Import `useGridraTooltip` from `@gridra-ui/headless` for custom markup. The existing
`GridraTooltip` export keeps the Gridra design and delegates to the same behavior.
The component documentation includes a live custom-markup example.

`useGridraTooltip` does not return `tooltipRef`, `tooltipId`, or `coords`. Spread
`getContentProps()` on the tooltip element instead; it supplies the `id`, `role="tooltip"`, the
ref, and the structural `position: fixed` / `top` / `left` style. `GridraTooltip` uses the same
getter, so the tooltip element now also carries an inline `position: fixed` that overrides
`style.position`. The default `showDelay` (120 ms) is defined only by `useGridraTooltip`.

## Headless GridraHoverCard

Import `useGridraHoverCard` from `@gridra-ui/headless` for custom markup. The existing
`GridraHoverCard` export keeps the Gridra design and delegates to the same behavior.
The component documentation includes a live custom-markup example.

`useGridraHoverCard` does not return `cardRef`, `cardId`, `coords`, `handleCardBlur`,
`cancelHide`, or `startHide`. Spread `getContentProps()` on the card element instead; it supplies
the `id`, `role="dialog"`, the ref, the card's hover/focus handlers, and the structural
`position: fixed` / `top` / `left` style. `GridraHoverCard` uses the same getter, so the card
element now also carries an inline `position: fixed` that overrides `style.position`. The default
`showDelay` and `hideDelay` (120 ms each) are defined only by `useGridraHoverCard`.

## Headless GridraDialog

Import `useGridraDialog` from `@gridra-ui/headless` for custom markup. The existing
`GridraDialog` export keeps the Gridra design and delegates to the same behavior.
The component documentation includes a live custom-markup example.

Render the backdrop and close button with `getBackdropProps()` and `getCloseProps()`.
`useGridraDialog` no longer returns `handleBackdropPointerDown`; spread `getBackdropProps()`
on the backdrop element instead. Pass `id` to `useGridraDialog` to set the dialog id; the
trigger's `aria-controls` uses the same id. An `id` passed directly to `getDialogProps()` is
no longer overwritten. `GridraDialog` keeps an `id` prop on the dialog element.

## Headless GridraDropdownMenu

Import `useGridraDropdownMenu` from `@gridra-ui/headless` for custom markup. The existing
`GridraDropdownMenu` export keeps the Gridra design and delegates to the same behavior.
The component documentation includes a live custom-markup example.

Render the menu element with `getMenuProps()`. `useGridraDropdownMenu` no longer returns
`menuRef`, `handleMenuKeyDown` or `isCommand`; `getMenuProps()` attaches the ref and the
keyboard handler. Import `isCommand` from `@gridra-ui/headless` as a standalone function
to tell command items from separators. The item types (`GridraDropdownMenuItem`,
`GridraDropdownMenuCommandItem`, `GridraDropdownMenuSeparatorItem`) are still exported
from both packages. A consumer `onKeyDown` on `GridraDropdownMenu` now runs before the
menu keyboard handling instead of being replaced by it; call `preventDefault()` in it to
skip the built-in handling. The menu element also gets an inline `position: fixed`, which
matches the theme CSS.

## Headless GridraContextMenu

Import `useGridraContextMenu` from `@gridra-ui/headless` for custom markup. The existing
`GridraContextMenu` export keeps the Gridra design and delegates to the same behavior.
The component documentation includes a live custom-markup example.

Render the menu element with `getMenuProps()`; it attaches the `id`, `role="menu"`, the ref,
the keyboard handler, and the structural `position: fixed` / `top` / `left` style.
`useGridraContextMenu` does not return `menuRef`, `handleMenuKeyDown`, or `isCommand`; import
`isCommand` from `@gridra-ui/headless`. The item types are shared with `GridraDropdownMenu`, and
`GridraContextMenu` uses the same menu keyboard handling and Escape / outside-pointerdown dismissal.

Behavior changes in `GridraContextMenu`:

- The target gets `aria-controls` pointing to the menu while the menu is open.
- The menu element carries an inline `position: fixed`, which matches the theme CSS and overrides
  `style.position`. A consumer `onKeyDown` on the menu runs before the menu keyboard handling
  instead of being replaced by it; call `preventDefault()` in it to skip the built-in handling.
- The menu position is also recalculated when the menu element resizes (via `ResizeObserver`
  where available), and a recalculation that yields the same coordinates no longer re-renders.
  Because of this, changing `size`, `minWidth`, or `maxWidth` no longer triggers the
  recalculation directly. Without `ResizeObserver`, the menu is repositioned on the next window
  resize or scroll.

## Headless GridraCommandPalette

Import `useGridraCommandPalette` from `@gridra-ui/headless` for custom markup. The existing
`GridraCommandPalette` export keeps the Gridra design and delegates to the same behavior.
The component documentation includes a live custom-markup example.

Render the backdrop with `getBackdropProps()`. `useGridraCommandPalette` does not return
`dialogRef`, `inputRef`, `listRef`, `handleKeyDown`, `handleBackdropPointerDown`, or `setQuery`;
`getDialogProps()` and `getInputProps()` attach the refs and handlers, and the query is changed
through `getInputProps()` or the controlled `query` option. `setOpen` is still returned for
opening the palette from custom markup.

## Headless GridraToast

Import `useGridraToastQueue` from `@gridra-ui/headless` for custom markup. The existing
`GridraToast` export keeps the Gridra design and delegates to the same behavior.
The component documentation includes a live custom-markup example.
`useToast` and `GridraToastContext` are also exported from `@gridra-ui/headless` so that a
custom provider can supply the same `show` function that `useToast()` reads. `dismiss()` does
nothing while no toast is visible.

## Headless GridraField

Import `useGridraField` from `@gridra-ui/headless` for custom markup. The existing
`GridraField` export keeps the Gridra design and delegates to the same behavior.
The component documentation includes a live custom-markup example.
Spread `controlBindings` onto the control, and `labelProps` / `hintProps` / `errorProps` onto the
label, hint and error elements. The `controlProps` option carries the control's own explicit props;
the resolved output is named `controlBindings` so the two are not confused.

## Headless GridraCheckbox

Import `useGridraCheckbox` from `@gridra-ui/headless` for custom markup. The existing
`GridraCheckbox` export keeps the Gridra design and delegates to the same behavior.
The component documentation includes a live custom-markup example.

## Headless GridraRadio

Import `useGridraRadio` from `@gridra-ui/headless` for custom markup. The existing
`GridraRadio` export keeps the Gridra design and delegates to the same behavior.
The component documentation includes a live custom-markup example.

## Headless GridraSwitch

Import `getGridraSwitchProps` from `@gridra-ui/headless` for custom markup. The existing
`GridraSwitch` export keeps the Gridra design and delegates to the same behavior.
The component documentation includes a live custom-markup example.

## Headless GridraSlider

Import `useGridraSlider` from `@gridra-ui/headless` for custom markup. The existing
`GridraSlider` export keeps the Gridra design and delegates to the same behavior.
The component documentation includes a live custom-markup example.

## Headless GridraButton

Import `getGridraButtonProps` from `@gridra-ui/headless` for custom markup. The existing
`GridraButton` export keeps the Gridra design and delegates to the same behavior.
The component documentation includes a live custom-markup example.

## Headless GridraIconButton

Import `getGridraIconButtonProps` from `@gridra-ui/headless` for custom markup. The existing
`GridraIconButton` export keeps the Gridra design and delegates to the same behavior.
The component documentation includes a live custom-markup example.

## Headless GridraBreadcrumb

Import `useGridraBreadcrumb` from `@gridra-ui/headless` for custom markup. The existing
`GridraBreadcrumb` export keeps the Gridra design and delegates to the same behavior.
The component documentation includes a live custom-markup example.

`visibleItems` is typed as `GridraBreadcrumbVisibleEntry[]`, a discriminated union exported from
`@gridra-ui/headless`: `{ type: "item"; item; index }` or `{ type: "ellipsis"; index }`. Check
`entry.type === "item"` before reading `entry.item`; the ellipsis entry has no `item` and its
`index` is `-1`.

## Headless GridraInspectorPanel

Import `useGridraInspectorPanel` from `@gridra-ui/headless` for custom markup. The existing
`GridraInspectorPanel` export keeps the Gridra design and delegates to the same behavior.
The component documentation includes a live custom-markup example.

`useGridraInspectorPanel` also returns `selectedNode`, the `selectedNode` option normalized to
`GridraInspectorValue | null` (`undefined` becomes `null`). Read the selected value from it after
checking `selectedNode != null`, instead of re-reading the option with a non-null assertion.

## Headless GridraPropertiesPanel

Import `useGridraPropertiesPanel` from `@gridra-ui/headless` for custom markup. The existing
`GridraPropertiesPanel` export keeps the Gridra design and delegates to the same behavior.
The component documentation includes a live custom-markup example.

## Headless GridraProgress

Import `getGridraProgress` from `@gridra-ui/headless` for custom markup. The existing
`GridraProgress` export keeps the Gridra design and delegates to the same behavior.
The component documentation includes a live custom-markup example.

## Headless GridraAvatar

Import `getGridraAvatar` from `@gridra-ui/headless` for custom markup. The existing
`GridraAvatar` export keeps the Gridra design and delegates to the same behavior.
The component documentation includes a live custom-markup example.

## Headless GridraMinimap

Import `getGridraMinimap` from `@gridra-ui/headless` for custom markup. The existing
`GridraMinimap` export keeps the Gridra design and delegates to the same behavior.
The component documentation includes a live custom-markup example.

## Headless GridraInput

Import `useControlDescriptionIds` from `@gridra-ui/headless` for custom markup. The existing
`GridraInput` export keeps the Gridra design and delegates to the same behavior.
The component documentation includes a live custom-markup example.

## Headless GridraToolbar

Import `getGridraToolbar` from `@gridra-ui/headless` for custom markup. The existing
`GridraToolbar` export keeps the Gridra design and delegates to the same behavior.
The component documentation includes a live custom-markup example.

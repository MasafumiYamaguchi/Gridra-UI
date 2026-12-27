# Component Implementation Notes

Detailed implementation notes split out from [COMPONENT_ROADMAP.md](./COMPONENT_ROADMAP.md). Keep the roadmap focused on priority order; keep component-level behavior, deferred details, and research keywords here.

## Component Notes

### SelectionBox

Current status: implemented.

Implemented:

- Visual selection frame component exported from `@gridra-ui/react`.
- Supports pixel-based positioning with `rect`.
- Supports grid-based positioning with `cell`; omitted spans default to 1.
- Renders nothing when neither `rect` nor `cell` is given.
- `CanvasOverlay` renders the rectangle supplied by the hook during pointer drag.
- `useCanvas` calculates the drag rectangle from pointer start/current positions.
- `useCanvas` hit tests nodes inside the selection rectangle.
- `useCanvas` uses controlled `state.selectedIds` and `onStateChange(next, previous)`.
- The playground demonstrates range selection by dragging on the canvas background.

Not implemented yet:

- Keyboard-only range selection.

Additive/toggle modes and configurable Shift, Meta, or Control modifiers are implemented.

Current data flow:

```text
external rect or cell, or canvas hook operation state
  -> SelectionBox
  -> visual selection frame
```

Interactive data flow:

```text
pointer down
  -> capture origin point
  -> pointer move
  -> derive selection rect
  -> hit test canvas items
  -> update selected ids
  -> render SelectionBox
```

### CanvasNode

Current status: implemented.

Implemented:

- A `div.gridra-node` holds `button.gridra-node__select` and the handle slots as siblings, because controls inside a button cannot be operated with the keyboard.
- `className` and `style` go to the `div`; `ref` and the other button props go to the button. `aria-pressed` adds `gridra-node--selected`.
- A pseudo element behind the content makes the whole node pressable. Handle hit areas also sit behind the handles, so they never cover a neighbouring handle.
- Context menu and hover handlers are attached to the `div`, so that they include the handles.
- A disabled node marks handles that have a role as `aria-disabled`.

### DragHandle

Current status: implemented.

Implemented:

- Decorative grip component exported from `@gridra-ui/react`.
- Supports corner and inline position classes.
- Forwards span attributes and pointer handlers so consumers can attach drag behavior.
- `CanvasNode` exposes a `dragHandle` slot.
- `useCanvas` enables moving through `interactions.dragging` and `getDragHandleProps`.
- Keyboard and click-to-move: Enter, Space or a click without dragging picks up; arrows move by one Cell; Escape restores.
- With the getter the handle is a named button; without it, it is decorative. The hit area is 24px.
- `cell` belongs to each node in controlled `state.nodes`.
- `useCanvas` emits updated nodes through `onStateChange(next, previous)`.
- The playground can toggle node dragging from the toolbar.

Not implemented yet:

- Multi-node dragging.

Current data flow:

```text
handle pointer down
  -> capture node id and origin cell
  -> pointer move
  -> convert pointer delta to grid-cell delta
  -> normalize cell inside grid bounds
  -> notify next nodes with cell
  -> render moved node
```

### ResizeHandle

Current status: implemented.

Implemented:

- Resize handle component exported from `@gridra-ui/react`.
- Supports right, bottom, bottom-right, and inline position classes.
- `CanvasNode` exposes a `resizeHandle` slot.
- `useCanvas` enables resizing through `interactions.resizing` and `getResizeHandleProps`.
- Keyboard and click-to-resize follow the same steps as moving; a pressed Cell becomes the bottom-right corner.
- Resizing updates `columnSpan` and `rowSpan` in each node `cell`.
- Resizing emits `onStateChange(next, previous)`.
- The playground can toggle node resizing from the toolbar.

Not implemented yet:

- Left/top resizing that changes both origin and span.
- Multi-node resizing.
- Min/max span constraints beyond grid bounds.

Current data flow:

```text
resize handle pointer down
  -> capture node id and origin cell
  -> pointer move
  -> convert pointer delta to grid-span delta
  -> normalize span inside grid bounds
  -> notify next nodes with cell
  -> render resized node
```

### ConnectionHandle

Current status: implemented.

Implemented:

- Connection handle component exported from `@gridra-ui/react`.
- Supports top, right, bottom, left, and inline position classes.
- Supports input and output handle variants.
- Supports active visual state.
- `CanvasNode` exposes a `connectionHandles` slot.
- The caller attaches `getConnectionHandleProps` to handles and enables `interactions.connecting`.
- A picked handle cycles through end points with the arrows and connects with Enter or a click. Delete removes an existing connection.
- Results are announced in a hidden `role="status"` element inside the container, from the state after the caller accepted or rejected the change.
- Connections belong to controlled `state.connections`.
- Accepted connection changes emit `onStateChange(next, previous)`; previews remain transient.
- `CanvasOverlay` renders hook-provided connection paths.
- `--gridra-connection-line-width` configures connection stroke width.
- Connection lines can be clicked to highlight them.
- Range selection can highlight multiple connection lines.
- Highlighted connection lines can be deleted with Delete or Backspace.
- Highlighted connection lines clear when the canvas background or another node action is used.
- The playground can toggle node connection handles from the toolbar.

Not implemented yet:

- Validation rules for allowed source/target pairs.

Current data flow:

```text
output handle pointer down
  -> capture source node id
  -> input handle pointer up
  -> derive target node id
  -> notify next connections
  -> render connection path
  -> emit next controlled state
```

### SnapGuide

Current status: implemented.

Implemented:

- Visual snap guide component exported from `@gridra-ui/react`.
- Supports vertical and horizontal guide orientation.
- Supports pixel-based `position`, `start`, and `end` positioning for absolute overlays.
- Supports grid-based `cell` for guide rendering inside grid containers. A vertical guide needs only `column`, a horizontal one only `row`. The line is one cell long unless `rowSpan` or `columnSpan` is given.
- Renders nothing when neither `cell` nor `position` is given.
- `CanvasOverlay` renders hook-provided drag guides.
- `CanvasOverlay` renders hook-provided resize guides.

Not implemented yet:

- Multi-guide rendering helper.
- Snap candidate matching against other nodes or grid landmarks.

Current data flow:

```text
snap candidate from interaction logic
  -> orientation plus pixel position or cell
  -> SnapGuide
  -> visual alignment line
```

### InspectorPanel

Current status: implemented.

Implemented:

- Controlled inspector panel component exported from `@gridra-ui/react`.
- Supports selected-node editing for `label` and `cell` (`column`, `row`, `columnSpan`, `rowSpan`; shown as X, Y, W, H) in v1.
- Shows a built-in empty state when no node is selected.
- Emits partial updates through `onPatch` so parent state owns normalization and persistence.
- Supports optional `onCommit` callback from Enter key in the label field.
- The playground integrates the inspector in the side panel and syncs edits with canvas state.

Not implemented yet:

- Multi-node editing.
- Node-type-specific properties (belongs to `Properties Panel`).
- Connection editing from inspector.

Current data flow:

```text
canvas selection change
  -> parent resolves selected node
  -> InspectorPanel receives node
  -> user edits fields
  -> onPatch emits patch
  -> parent normalizes and updates node label/cell state
  -> caller re-renders updated node
```

### PropertiesPanel

Current status: implemented.

Implemented:

- Controlled properties panel component exported from `@gridra-ui/react`.
- Schema-driven rendering by node type with field kinds: `text`, `number`, `select`, and `toggle`.
- Emits partial updates through `onPatch` so parent state owns normalization and persistence.
- Shows a built-in empty state when the node, its `type` or `properties`, or the schema is missing.
- Playground side panel integrates `PropertiesPanel` below `InspectorPanel`.
- Playground keeps `properties` on each canvas node, passes the same node to both panels, and switches field sets by node type.
- Canvas node labels reflect key property values so edits are visible in the main surface.

Not implemented yet:

- Multi-node property editing.
- Cross-field validation rules and dependent-field behavior.
- Node-type-specific custom editors beyond the base schema field kinds.

Current data flow:

```text
canvas selection change
  -> parent resolves selected node
  -> PropertiesPanel receives node ({ id, type, properties }) and schema
  -> user edits a property field
  -> onPatch emits { properties } with the changed key
  -> parent merges patch into the node's properties
  -> caller re-renders node with updated visible property detail
```

### SplitPane

Current status: implemented.

Implemented:

- Two-pane split layout component exported from `@gridra-ui/react`.
- Three-pane layout mode integrated from the Resizable Panel Group requirement.
- Supports `horizontal` and `vertical` orientations.
- Supports controlled and uncontrolled pane sizes using percent (`sizes` / `defaultSizes`), with one entry per pane for both two and three panes.
- Supports `minSize` and `maxSize` constraints in percent. With two panes they limit the first pane only.
- Resizes via pointer drag using pointer capture to continue tracking outside the handle bounds.
- Exposes keyboard resizing on separator (`Arrow` keys, `Home`, `End`).
- Playground includes an orientation toggle and live size readout demo.

Not implemented yet:

- Collapsible panes.
- Pixel-based sizing.
- Built-in persistence.
- Nested split-pane orchestration helpers.
- Four-or-more-pane orchestration as first-class API.

Current data flow:

```text
pointer drag or keyboard input on separator
  -> derive next percent size
  -> clamp with min/max and 0-100 bounds
  -> update internal state (or controlled value via onSizesChange)
  -> CSS variable --gridra-split-pane-size updates
  -> pane layout reflows
```

### Sidebar

Current status: implemented.

Implemented:

- App-shell sidebar component exported from `@gridra-ui/react`.
- Supports `left`/`right` side placement.
- Supports controlled/uncontrolled open state (`open` / `defaultOpen` / `onOpenChange`).
- Supports `width` and `collapsedWidth` based open/closed sizing.
- Optional `resizable` mode with `minWidth` / `maxWidth` constraints.
- Resizable separator supports pointer drag and keyboard control (`ArrowLeft/ArrowRight`, `Home`, `End`).
- Root exposes open state through `aria-expanded`.
- Playground includes a live sidebar demo (side toggle, open toggle, resizable toggle).

Not implemented yet:

- Overlay drawer behavior, backdrop, and focus trap.
- Breakpoint-aware mode switching (desktop sidebar vs mobile drawer).
- Built-in persistence for width/open state.

Decision note:

- Do not add `Drawer` as a near-term component just because `Sidebar` exists.
- `Sidebar` remains the app-shell layout primitive: persistent side regions, layout reflow, optional resize.
- A future `Drawer` should only be added when there is a concrete temporary overlay or mobile use case.
- If added, `Drawer` should follow `Dialog` overlay responsibilities: portal, backdrop, Escape dismissal, focus trap, and focus restore.
- Drawer resizing should stay out of scope; persistent/resizable side panels remain `Sidebar` responsibility.

Current data flow:

```text
open/defaultOpen and width props
  -> resolve active sidebar width (open or collapsed)
  -> optional separator drag/keyboard updates width in resizable mode
  -> optional open state toggles
  -> CSS variable --gridra-sidebar-width updates
  -> shell layout reflows
```

### Tooltip

Current status: implemented.

Implemented:

- Lightweight tooltip component exported from `@gridra-ui/react`.
- Supports `side` (`top` / `right` / `bottom` / `left`).
- Supports controlled/uncontrolled open state (`open` / `defaultOpen` / `onOpenChange`).
- Opens by `hover` and `focus`, closes on `mouseleave` and `blur`.
- Supports configurable `openDelay`.
- Supports `size` tokens (`sm` / `md` / `lg`); custom sizes come from `style`, and `maxWidth` never exceeds the viewport.
- Flips to the opposite side when the requested side lacks room, and shifts along the anchor to stay inside the viewport.

Not implemented yet:

- Start/end aligned placements.
- Arrow rendering.
- Collision strategy beyond flipping, shifting, and stacking left/right placements vertically on narrow screens.
- Interactive tooltip content.

Current data flow:

```text
anchor hover/focus
  -> optional openDelay timer
  -> open state update (internal or controlled callback)
  -> measure anchor + tooltip rect
  -> compute placement, optional flip, and shift into the viewport
   -> render tooltip with fixed coordinates
```

### Popover

Current status: implemented.

Implemented:

- Renders via a portal with inherited Gridra theme context.

- Click-triggered non-modal overlay component exported from `@gridra-ui/react`.
- Supports `side` (`top` / `right` / `bottom` / `left`).
- Supports controlled/uncontrolled open state (`open` / `defaultOpen` / `onOpenChange`).
- Opens on trigger click, closes on Escape key or outside pointerdown (both configurable).
- Supports `size` tokens (`sm` / `md` / `lg`); custom sizes come from `style`, and `maxWidth` never exceeds the viewport.
- Opened by the `trigger` element; `children` may be a function receiving `close`, which returns focus to the trigger.
- Flips to the opposite side when the requested side lacks room, and shifts along the anchor to stay inside the viewport.
- Wires `aria-expanded` and `aria-controls` on the trigger.
- Composes with existing trigger `onClick` and `ref` without breaking them.

Not implemented yet:

- Focus trap and automatic focus management.
- Arrow rendering.
- Start/end aligned placements.
- Modal/backdrop behavior.
- Nested popover coordination.
- Arrow-key item navigation (out of scope for this component).

Current data flow:

```text
trigger click
  -> open state update (internal or controlled callback)
  -> measure anchor + popover rect
  -> compute placement, optional flip, and shift into the viewport
  -> render popover with fixed coordinates
  -> outside pointerdown / Escape key
  -> close
```

### Dialog

Current status: implemented.

Implemented:

- Modal dialog component exported from `@gridra-ui/react`.
- Renders into `document.body` via `createPortal` — first portal-based component.
- Optional `trigger` element with `aria-haspopup="dialog"` and `aria-expanded`.
- `role="dialog"` (or `alertdialog` when passed as `role`), `aria-modal="true"`, `aria-labelledby` to title, `aria-describedby` to optional description.
- Supports controlled/uncontrolled open state (`open` / `defaultOpen` / `onOpenChange`).
- Backdrop with optional pointer-down dismissal (`closeOnOutsidePress`).
- Body content is `children`; optional `actions` render in a footer. Both may be functions receiving `close`.
- Escape key dismissal (`closeOnEscape`).
- Close button with configurable accessible label (`showCloseButton`, `closeLabel`).
- Focus trap: `Tab` and `Shift+Tab` cycle through focusable elements inside the dialog.
- Focus restore: returns focus to the previously focused element or trigger on close.
- Initial focus: `initialFocusRef`, then an element with `autoFocus`, then the first focusable element.
- Size variants: `sm` (360px), `md` (480px), `lg` (640px), `fullscreen`.

Not implemented yet:

- Body scroll locking.
- Nested dialog orchestration.
- Compound component parts (header, body).
- Animated open/close transitions.

Current data flow:

```text
trigger click / open prop
  -> document.body portal render
  -> backdrop + dialog surface visible
  -> initial focus moved into dialog
  -> Tab focus trap active
  -> Escape / backdrop click / close button
  -> close
   -> focus restored to trigger
```

### Toast and confirm (Cue)

Current status: implemented.

- `CueProvider` provides `useToast()` and `useDialogs()`. Toasts and confirms wait in separate FIFO queues (`useToastQueue`, `useDialogQueue`).
- The toast timer pauses while hovered or focused and resumes with the remaining time. A duration above the `setTimeout` limit, including `Infinity`, starts no timer.
- A toast registers as a front region: a press on it is not an outside press, and the modal Tab loop includes it. It takes no part in stacking order or Escape.
- A confirm is an `alertdialog` drawn with the Dialog classes. A call skips the queue when a modal opened after the current confirm is in front, so that the modal's flow is not blocked behind it.
- Both queues render through `useSyncState` (`useSyncExternalStore`). With `useState`, a confirm awaited inside a form action or an async transition would never appear, because React holds the update until the action ends.
- A confirm ignores the second click of a double click and repeated Enter keydowns.

### DropdownMenu

Current status: implemented.

Implemented:

- Renders via a portal with inherited Gridra theme context.

- Command dropdown menu component exported from `@gridra-ui/react`.
- Items-based API with command items (`id`, `label`, `disabled?`, `destructive?`, `onSelect?`) and separator items (`{ type: "separator" }`).
- Trigger receives `aria-haspopup="menu"`, `aria-expanded`, and `aria-controls`.
- Menu root uses `role="menu"`; items use `role="menuitem"`; separators use `role="separator"`.
- Supports controlled/uncontrolled open state (`open` / `defaultOpen` / `onOpenChange`).
- Fixed positioning engine shared with `Popover` with viewport collision flip.
- Full keyboard navigation: `ArrowDown`/`ArrowUp` cycle enabled items, `Home`/`End` jump to first/last, `Enter`/`Space` activate, `Escape` closes, `Tab` closes.
- Trigger keyboard: `ArrowDown`/`Enter`/`Space` open menu, `ArrowUp` opens and focuses last item.
- Disabled items are rendered, skipped by keyboard, and never invoke `onSelect`.
- Destructive items receive visual accent treatment.
- Supports `size` tokens (`sm`/`md`/`lg`); custom sizes come from `style`.
- Outside pointer-down and Escape close (configurable). `closeOnSelect` controls auto-close on activation.

Not implemented yet:

- Checkbox, radio, submenu, or typeahead items.
- Nested menu coordination.
- Context menu trigger mode.

Current data flow:

```text
trigger click / ArrowDown
  -> open menu
  -> compute fixed position near trigger
  -> focus first enabled menuitem
  -> arrow keys move active item
  -> Enter/Space/click selects item
  -> item.onSelect()
  -> close (or stay open if closeOnSelect=false)
```

### ContextMenu

Current status: implemented.

Implemented:

- Right-click / keyboard context menu component exported from `@gridra-ui/react`.
- Wraps a target element and composes with existing `onContextMenu`, `onKeyDown`, and `ref`.
- Reuses `MenuItem` type — same command/separator item model.
- Opens on native `contextmenu` event with `preventDefault()` to suppress browser menu.
- Opens on `ContextMenu` key or `Shift+F10` keyboard triggers.
- Fixed positioning at pointer coordinates for mouse, near target bottom-left for keyboard.
- Viewport clamping keeps the menu fully inside the screen.
- Reuses `DropdownMenu` CSS classes for visual consistency.
- Full keyboard navigation: `ArrowDown`/`ArrowUp`, `Home`/`End`, `Enter`/`Space`, `Escape`, `Tab`.
- WAI-ARIA: `role="menu"`, `role="menuitem"`, `role="separator"`, `aria-haspopup="menu"`, `aria-expanded`.
- Supports controlled/uncontrolled open state, `disabled`, `closeOnSelect`, `closeOnEscape`, `closeOnOutsidePress`.
- Size tokens (`sm`/`md`/`lg`); custom sizes come from `style`.

Not implemented yet:

- Coordinate-controlled API (no `position` prop).
- Arbitrary context payload (`onSelect` receives no payload).
- Checkbox, radio, or submenu items.

Current data flow:

```text
pointer contextmenu / ContextMenu key / Shift+F10
  -> prevent native menu
  -> capture pointer coordinate or target position
  -> open menu with viewport-clamped fixed position
  -> focus first enabled menuitem
  -> keyboard/click activates command
  -> item.onSelect()
  -> close (or stay open if closeOnSelect=false)
```

### CommandPalette

Current status: implemented.

Implemented:

- Modal command palette component exported from `@gridra-ui/react`.
- Portal-based rendering with backdrop — same overlay strategy as `Dialog`.
- Search input focused on open; filters commands by case-insensitive substring across plain string/number `label` and `description` values, plus `group` and `keywords`.
- Group rendering: items with `group` are shown under compact group labels (no caller pre-sort required).
- Item type extends DropdownMenu's command model with `description?`, `group?`, and `keywords?`.
- Supports controlled/uncontrolled `open` and `query` state (`open`/`defaultOpen`/`onOpenChange`, `query`/`defaultQuery`/`onQueryChange`).
- Full keyboard navigation: `ArrowDown`/`ArrowUp`, `Home`/`End`, `Enter` to activate, `Escape` to close, and modal `Tab` focus trapping.
- Disabled commands are rendered, skipped by keyboard, and never invoke `onSelect`.
- `closeOnSelect` (default true), `closeOnEscape`, `closeOnOutsidePress`, close button.
- Optional `trigger`, which provides the theme and receives focus on close.
- Size variants: `sm` (400px), `md` (560px), `lg` (720px).
- Configurable `title`, `placeholder`, `empty`.
- Focus restores to the previously focused element on close.
- Query resets on close in uncontrolled mode.
- JSX labels/descriptions should provide searchable terms through `keywords`.

Not implemented yet:

- Global hotkey registration (apps control `open` externally).
- Fuzzy ranking or weighted search.
- Nested pages, async loading, recent commands, checkbox/radio commands, or custom item rendering.
- Separator items rendered in the filtered list (accepted in items but not separately rendered in v1).

Current data flow:

```text
open
  -> portal modal surface with backdrop
  -> focus search input
  -> query filters commands (plain label/desc text, group, keywords)
  -> arrow keys move active result through enabled matches
  -> Enter/click activates command
  -> item.onSelect()
   -> close by default
```

### HoverCard

Current status: implemented.

Implemented:

- Renders via a portal with inherited Gridra theme context.

- Interactive hover card component exported from `@gridra-ui/react`.
- Opens on `mouseenter` and `focus` after configurable `openDelay`.
- Closes after `closeDelay` on `mouseleave` / `blur` from both trigger and card.
- Interactive: pointer move from trigger to card cancels the hide timer.
- Escape key closes immediately.
- Fixed positioning with viewport collision flip — same engine as `Tooltip` and `Popover`.
- Supports controlled/uncontrolled open state, `disabled`, `side`, and `size` tokens (`sm`/`md`/`lg`).
- Sizes come from `style` (`width`, `height`, and so on); `maxWidth` never exceeds the viewport.
- `children` may be a function receiving `close`, which returns focus to the `trigger`.
- ARIA: trigger has `aria-expanded` and `aria-controls` while open.
- Composes with existing trigger `onMouseEnter`, `onMouseLeave`, `onFocus`, `onBlur`, and `ref`.

Not implemented yet:

- Arrow rendering.
- Start/end aligned placements.
- Touch device-specific behavior.

Current data flow:

```text
trigger mouseenter/focus
  -> openDelay timer
  -> open
  -> fixed-position card near trigger
  -> card mouseenter cancels hide
  -> trigger/card mouseleave
  -> closeDelay timer
   -> close
```

### Tabs

Current status: implemented.

Implemented:

- Tabbed content switching component exported from `@gridra-ui/react`.
- Items-based API: `{ id, label, content, disabled? }`.
- Controlled/uncontrolled selection via `value` / `defaultValue` / `onValueChange`.
- Default selection falls back to the first enabled item.
- Disabled tabs are non-interactive (`disabled`, `aria-disabled="true"`), skipped by keyboard and click.
- ARIA tab pattern: `role="tablist"` with `aria-orientation`, `role="tab"` with `aria-controls`/`aria-selected`, `role="tabpanel"` with `aria-labelledby`.
- Roving tabindex keyboard navigation: `ArrowLeft`/`ArrowRight` (horizontal), `ArrowUp`/`ArrowDown` (vertical), `Home`/`End`.
- Two activation modes: `automatic` (focus selects), `manual` (`Enter`/`Space` selects).
- Two visual variants: `line` (accent underline) and `boxed` (bordered box).
- Three sizes: `sm`, `md`, `lg`.
- Only the active panel is rendered.

Not implemented yet:

- Compound (children-as-tabs) API.
- Lazy loading or caching of panel content.
- Closable tabs, reorderable tabs, nested tabs.
- Responsive overflow menu for the tab list.

Current data flow:

```text
click / keyboard arrow / Home / End
  -> roving tabindex moves focus within enabled tabs
  -> automatic mode: selection updates on focus move
  -> manual mode: Enter/Space triggers selection
  -> onValueChange(next, previous)
  -> panel content swaps to selected tab
```

### Field

- Gridra controls register with the surrounding Field through context, so wrapped controls are linked too.
- One control is linked automatically; with several, only the one whose `id` equals `htmlFor`.
- Dialog, Popover, and HoverCard content is shielded from the outer Field.

### LabelsProvider

- English defaults and label types live in `packages/react/src/internal/labels.ts`.
- Priority: own prop, then the component's `labels`, then providers from nearest to outermost, then English.

### SelectableGrid

Current status: implemented.

Implemented:

- Follows the APG grid pattern. Items are flat `button` elements with `role="gridcell"`, so changing the column count never remounts them.
- Each row is a separate empty `role="row"` element that owns its cells through `aria-owns`. It is absolutely positioned so that it takes no grid track.
- Rows are measured from the layout (a new row starts when a cell is below the previous one or its left edge does not advance; mirrored in right-to-left), after render, when the root or first cell is resized, and on focus. Before measuring, one row owns every cell.
- One Tab stop: last focused cell, otherwise the selected one, otherwise the first enabled one. Arrow keys, Home/End and Ctrl+Home/End move focus without selecting.

### TreeView

Current status: implemented.

Implemented:

- The focusable row is the `treeitem`; `li` elements are `role="none"` and the tree is rendered flat with `aria-level`, `aria-setsize` and `aria-posinset`.
- One Tab stop: last focused row, otherwise the selected one, otherwise the first enabled one.
- Enter acts like a click (select and toggle), Space only selects. Key events from controls inside a row are ignored; their clicks still bubble to the row.

### Pagination

Current status: implemented.

Implemented:

- Button-based pagination component exported from `@gridra-ui/react`.
- Controlled/uncontrolled behavior for both `page` and `pageSize`.
- Props: `page`, `defaultPage`, `onPageChange`, `pageSize`, `defaultPageSize`, `onPageSizeChange`, `totalItems`, `pageSizeOptions`, `siblingCount`, `boundaryCount`, `size`, `showFirstLast`, `showPageSize`, `showSummary`, `disabled`.
- Pure utility functions in `paginationUtils.ts`: `normalizeTotalItems`, `normalizePageSize`, `normalizePage`, `normalizePageSizeOptions`, `normalizeSiblingOrBoundaryCount`, `generatePages`.
- Numeric input is normalized before rendering: pages clamp to the valid range, invalid totals become 0, invalid page sizes fall back to 25, and decimals are floored.
- Page range generation with siblingCount/boundaryCount-aware ellipsis.
- `pageSize` change automatically resets `page` to 1.
- Rendered as `nav` with `aria-label="Pagination"`, page buttons use `aria-current="page"`.
- First/Previous/Next/Last buttons disable at boundaries.
- `disabled` prop disables all buttons and the page size select.
- `totalItems=0` renders gracefully with page 1, disabled boundaries, and "No items" summary.
- Page size selector includes current value even if outside `pageSizeOptions`.
- All generated text, including the name of the page size selector, is customizable through `labels` or `LabelsProvider`.

Not implemented yet:

- Link-based pagination (for SEO/URL-driven navigation).
- Compact variant without page numbers.
- Infinite scroll or load-more pattern integration.

Current data flow:

```text
totalItems + pageSize
  -> pageCount = Math.max(1, ceil(totalItems / pageSize))
  -> page clamped to [1, pageCount]
  -> generatePages(page, pageCount, siblingCount, boundaryCount)
  -> buttons + ellipsis rendered

user click page button
  -> setPage(nextPage)
  -> clamp to [1, pageCount]
  -> onPageChange(clamped, previousPage)

user change pageSize select
  -> setPageSize(nextSize)
  -> onPageSizeChange(nextSize, previousSize)
  -> setPage(1) (page resets to first)
```

### Stepper

Current status: implemented.

Implemented:

- Linear step indicator component exported from `@gridra-ui/react`.
- Items-based API: `{ id, label, description?, disabled? }`.
- Controlled/uncontrolled current step via `value` / `defaultValue` / `onValueChange`.
- Variants: cards, ruler, line, and boxes (default). The previous rounded design is removed; see MIGRATION.md.
- Step states: completed (enabled and before current), current, pending (enabled and after current), locked (explicit disabled).
- Completed steps are clickable buttons for backtracking; current step has `aria-current="step"`. Unavailable steps use aria-disabled without native disabled, stay focusable, and have no activation handler.
- Per-step `disabled` and global `disabled` prop.
- Rendered as `nav` with `aria-label="Progress"` and `ol > li` structure.
- Each step has a marker/state header, label, and optional nonempty description.
- Cards and boxes show connectors; line and ruler draw their own axes. Connector completed/current/pending/disabled classes remain.
- A connector before the current position is filled even if its starting step is locked. Ruler ticks indicate reached positions; locked items remain locked and are never announced as completed.
- Every button announces its step number and completed/locked status independently of decorative markers.
- Ruler appends a localized progress suffix to the nav's aria-labelledby references, otherwise its name derives from aria-label and that suffix. Visual/announced percentages and tick positions share positionOf(index); a single current item is 100%.
- Vertical ruler endpoints and major ticks align with step centers; minor ticks subdivide each interval.
- Global disabled styling uses direct button opacity (completed/current 0.6, pending 0.5, locked 0.4) without a dimmed ancestor.
- Traversed item classes color line intervals across locked steps without marking those items completed.
- All generated labels and ruler formatters are customizable through Partial<StepperLabels>.
- Cards and line preserve minimum horizontal column widths in a local scroll area.
- Docs renders StepperExample directly, switches checkout panels via value, and generates code examples from that same source module.
- Horizontal and vertical orientations, three sizes (sm/md/lg).
- Unknown, empty, or disabled value falls back to the first enabled step.
- If no enabled step exists, no step receives `aria-current` and all step buttons are disabled.

Not implemented yet:

- Step content panel switching (managed by parent in v1).
- Branching, non-linear, or skipped step states.
- Error state or custom icon rendering.
- Step completion animation.

Current data flow:

```text
items + value
  -> value falls back to the first enabled step
  -> currentIndex = findIndex(items, value), or -1 when no enabled step exists
  -> for each item at index i:
       item.disabled    -> locked (disabled, never completed)
       i < currentIndex -> completed (clickable unless globally disabled)
       i == currentIndex -> current (aria-current="step", no callback)
       i > currentIndex  -> pending (disabled, no callback)
       no current         -> disabled, no callback

user click completed step
  -> canGoBack computed with render state; handler attached only when true
  -> setValue(id)
  -> if controlled: onValueChange(id, previous)
  -> if uncontrolled: update internal value + onValueChange(id, previous)
```

### Minimap

Current status: implemented.

Implemented:

- Visual minimap component exported from `@gridra-ui/react`.
- Renders normalized node rectangles from each node's `cell`.
- Highlights selected nodes via `selectedIds`.
- Supports optional viewport rectangle overlay.
- Uses grid-based background lines derived from `columns` and `rows`.
- Playground side panel includes a minimap preview tied to current canvas nodes.

Not implemented yet:

- Interactive pan/zoom control from minimap.
- Connection line preview in minimap.
- Bidirectional viewport sync with canvas scroll/zoom.

Current data flow:

```text
nodes + grid dimensions + selection ids
  -> normalize cells to percent coordinates
  -> render minimap node rectangles
  -> optional viewport rect overlay
```

### GridraContainer

Current status: integrated into `Box` (API removed).

Integrated rationale:

- Responsibility overlapped with `Box` + standard style props.
- Reduced cognitive load by avoiding near-duplicate layout primitives.
- Width-constrained patterns now documented as `Box` recipes (`maxWidth` + `marginInline`).

Current data flow:

```text
Box props + style (maxWidth/marginInline)
  -> standard box rendering
  -> constrained-width wrapper behavior when needed
```

### Stack

Current status: the single flex layout primitive.

- Owns vertical/horizontal direction, inline display, wrapping, and rowGap.
- Renders separators between non-empty direct children; fragments are not expanded.
- Exports StackItem with grow. Growing/distribution needs available width.
- GridraInline, GridraInlineItem, and GridraCluster and their associated types
  have been removed before 1.0. See the Stack examples for migration recipes.
- Legacy inline/cluster CSS selectors have been removed; use stack selectors.

### Timeline

Current status: implemented.

- Read-only chronological display, separate from Stepper workflow state.
- Items require stable unique `id` and `title`; `description` accepts rich React content.
- `date` is caller-formatted display text; `dateTime` is a machine-readable HTML time value.
- Date ranges and undated entries work without inventing a timestamp.
- Supplied order is preserved; sorting and date formatting belong to the caller.
- Vertical by default, with horizontal local scrolling and sm/md/lg sizes.
- Native ordered-list semantics with decorative square markers and connectors.
- Entries add no buttons, progress state, selection, or disabled behavior.
- Long descriptions wrap, links retain native behavior, and the final entry has no trailing connector.
- Docs includes portfolio history, horizontal milestones, and an undated sequence.

## Animation Integration Notes

### GSAP Integration

Current status: not started.

Goal:

- Let consumers animate Gridra surfaces with GSAP without making GSAP a required runtime dependency.
- Prioritize examples and small helper patterns before adding a public adapter package.
- Keep imperative animation ownership outside core components; components should expose stable refs, class names, data attributes, and state callbacks.

Candidate integration surfaces:

- Overlay enter/exit transitions for `Popover`, `HoverCard`, `Tooltip`, `Dialog`, and menu surfaces.
- Canvas editing feedback such as node move/resize emphasis, connection line draw-in, and snap guide pulse.
- Playground demos that show `gsap.context()` cleanup with component refs.

Not implemented yet:

- A dedicated `@gridra-ui/gsap` package.
- Built-in timeline props on core components.
- Animation lifecycle callbacks beyond existing open/close and interaction callbacks.

Design constraints:

- GSAP must remain an optional peer/example dependency, not a dependency of `@gridra-ui/react`.
- Integration examples must include cleanup to avoid leaked tweens/timelines.
- Animation should respect disabled/reduced-motion decisions made by the host app.

### Framer Motion Integration

Current status: not started.

Goal:

- Make Gridra components easy to wrap with Framer Motion while preserving accessibility and controlled state contracts.
- Prefer composition through `motion(...)`, `as`/wrapper patterns, and stable class names over adding motion-specific props to every component.
- Document recommended variants for overlays, panels, nodes, and command surfaces.

Candidate integration surfaces:

- Presence-based overlay transitions with `AnimatePresence` for hover cards, popovers, dialogs, and command palette.
- Motion-enhanced nodes and panels for layout transitions in canvas/workspace UIs.
- Playground examples that show controlled `open` state paired with `AnimatePresence`.

Not implemented yet:

- A dedicated `@gridra-ui/framer-motion` package.
- Motion component exports such as `MotionBox`.
- Built-in `initial` / `animate` / `exit` props on Gridra components.

Design constraints:

- Framer Motion must remain optional and should not be imported by `@gridra-ui/react`.
- Wrappers must preserve refs and ARIA attributes from the underlying Gridra component.
- Exit animations must not break focus restore, Escape handling, or outside-click behavior for overlays.

## Theme And Color System Notes

Current status: implemented.

Existing state:

- `@gridra-ui/theme` exports structural `base.css`, a five-theme aggregate, and individual named theme files.
- Dark, Light, Midnight, Forest, and Ember implement the same 35-token color contract.
- Theme classes on ordinary DOM elements select built-in or custom palettes without remounting.
- Portals copy inherited Gridra tokens from the anchor and observe ancestor class/style changes.
- The playground and component docs expose the five built-in themes through selectors.

Goal:

- Keep palette values in dedicated color files so they can be authored independently from component layout CSS.
- Keep custom themes compatible by requiring the documented 35-token contract and `gridra-theme-<name>` class pattern.
- Keep `base.css` responsible for structure, spacing, typography, component behavior, and the Dark fallback import.

Implemented file structure:

- `packages/theme/src/colors/dark.css`
- `packages/theme/src/colors/light.css`
- `packages/theme/src/colors/{midnight,forest,ember}.css`
- `packages/theme/src/themes.css`
- Keep compatibility exports for `@gridra-ui/theme/dark.css` and `@gridra-ui/theme/light.css`.

Theme selection patterns:

- Apply `gridra-theme-dark`, `gridra-theme-light`, `gridra-theme-midnight`, `gridra-theme-forest`, `gridra-theme-ember`, or a custom class to ordinary DOM.
- Anchorless Toast and CommandPalette accept an optional `theme` name and otherwise inherit document tokens.
- App-level state controls selection in the playground; persistence remains application-owned.

Intentionally not implemented:

- A public React theme provider or JavaScript token object API.
- Runtime token editors, local storage persistence, or URL synchronization.

Design constraints:

- Color theme files must pass the automated 35-token contract validation.
- New color themes should not change component sizing, spacing, typography, or interaction behavior.
- Theme switching must not require remounting components.
- Avoid hard-coded component colors in `base.css`; promote repeated literals into tokens over time.

## Debug And Research Keywords

- WAI-ARIA Authoring Practices
- React controlled vs uncontrolled components
- Roving tabindex
- Focus trap
- Portal layering
- CSS custom properties design tokens
- Pointer Events API
- ResizeObserver
- IntersectionObserver
- Virtualized list accessibility

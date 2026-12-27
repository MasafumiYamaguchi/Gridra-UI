# Changelog

All notable changes to `@gridra-ui/core`, `@gridra-ui/headless`, `@gridra-ui/react` and
`@gridra-ui/theme`. The four packages share one version number.
For step-by-step instructions, see the [migration guide](./MIGRATION.md).

## 0.4.0 (unreleased)

The whole API was redesigned so that the same idea has the same name in every component.
There are no aliases for the old names. See
[Upgrading from 0.3.1 to 0.4.0](./MIGRATION.md#upgrading-from-031-to-040).

### Breaking changes

- **Names:** components, hooks and types no longer start with `Gridra`. `GridraMenu` is now
  `NavMenu`, `GridraNode` is `CanvasNode` and `GridraToastProvider` is `CueProvider`.
- **Overlays:** `trigger` is the element that opens them and `children` is the content, except
  in Tooltip and ContextMenu, which still wrap their target. `placement` is now `side`.
- **Grid positions:** every component uses `cell`. InspectorPanel and PropertiesPanel accept a
  canvas node as it is.
- **Selection:** `value`, `defaultValue` and `onValueChange` replace names such as `selectedId`
  and `onStepChange`.
- **Menus and toolbars:** each item has its own `onSelect`. `onAction` is removed.
- **Field:** the control goes in `children`, at any depth, and is linked to the label,
  description, error and state. `hint` is now `description`. Input no longer has a `label`.
- **Headings and tones:** Panel, Card, Alert and EmptyState use `title` and `actions`. `tone`
  has the same six values everywhere; `default` and `muted` are removed.
- **SplitPane:** sizes are always arrays.
- **CanvasNode:** the select button and the handles are now separate elements. Custom CSS and
  refs may need changes.
- **Exports:** option types such as `GridraButtonSize`, unused types and internal helpers are
  no longer exported.

### Added

- `useDialogs().confirm()` asks for confirmation and returns a `Promise<boolean>`. Calls wait
  for each other without any setup.
- Canvas nodes can be moved, resized and connected with the keyboard, and with presses instead
  of dragging. The result is announced to screen readers.
- SelectableGrid can be operated with the arrow keys and is a single Tab stop.
- TreeView remembers the selected item. Enter acts like a click and Space selects.
- `LabelsProvider` translates the built-in text of the whole app in one place.
- `onValueChange` on Input, Textarea, Select and Slider, `onCheckedChange` on Checkbox and
  `defaultChecked` on Switch.
- `actions` on Dialog, and `({ close }) => ...` as the content of Dialog, Popover and HoverCard.
- `trigger` and `closeOnOutsidePress` on CommandPalette.
- `headingLevel` on Panel, Card, Alert and EmptyState.
- `tone` and `immediate` for toasts, and `relaxed` density for DescriptionList.
- `useDialogQueue`, `useDialogs` and `DialogsContext` in `@gridra-ui/headless`.

### Changed

- Toasts stay for 5 seconds instead of 3, pause while hovered or focused, and have a close
  button.
- Toasts with the `warning` or `danger` tone are announced immediately.
- The canvas container has `role="application"` when nodes can be moved, resized or connected.
- Pressing a toast no longer closes open overlays, and Tab reaches it from an open Dialog.
- Dialog accepts `role="alertdialog"`.
- Pressing a canvas handle without dragging picks it up, and Escape cancels a drag.
- Badge, Spinner and Stat that used the `muted` tone stand out more with `neutral`.
- `aria-label` on TreeView names the tree itself instead of the outer element.

### Fixed

- `autoFocus` inside a Dialog is respected instead of focusing the close button.
- Closing a Popover or HoverCard with Escape returns focus to its trigger.
- TreeView can be reached with Tab.
- NVDA announces toasts that are not warnings or errors.
- The title area of Dialog and CommandPalette is no longer announced as a page banner.
- The close button of a Dialog with a description is at the top right again.
- Toasts are no longer limited to half of the screen width on mobile.
- The page size control of Pagination has an accessible name.

### Known limitations

- Several canvas nodes cannot be selected with the keyboard yet.
- Screen readers were checked only with NVDA and Chrome on Windows. In NVDA's browse mode, an
  editable canvas is read as one application; press Tab to reach its nodes.
- Items with the same `id` break keyboard navigation in TreeView and SelectableGrid.
- Some text colors are below a contrast ratio of 4.5 in some themes, for example the `info`
  Badge in the `forest` theme.

## Earlier versions

- [0.3.1](https://github.com/MasafumiYamaguchi/Gridra-UI/releases/tag/v0.3.1)
- [0.3.0](https://github.com/MasafumiYamaguchi/Gridra-UI/releases/tag/v0.3.0)
- [0.2.0](https://github.com/MasafumiYamaguchi/Gridra-UI/releases/tag/v0.2.0)

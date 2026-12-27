# Headless and styled APIs

Gridra has four public workspace packages.

| Package | Responsibility | Runtime dependencies |
| --- | --- | --- |
| `@gridra-ui/core` | Framework-independent geometry types and minimap layout | None |
| `@gridra-ui/headless` | React state, input handling, focus, lifecycle and semantic bindings | React peer and core |
| `@gridra-ui/react` | Gridra markup, component composition, variants and portal theme inheritance | React, React DOM, headless and core |
| `@gridra-ui/theme` | Gridra CSS and design tokens | None |

Use headless APIs with your own native elements and CSS. No Gridra provider,
styled component or theme stylesheet is required. The hooks return data and
prop getters; the caller renders the elements and decides whether to use a portal.
Floating and canvas bindings include structural positioning styles. Those
styles express geometry, not Gridra colors, spacing presets or visual variants.

Give floating elements a width that does not depend on their position, such as
`width: max-content` with a `max-width`. With `width: auto` the browser shrinks them
near the right edge of the screen, and the hook measures the shrunken size.

## Migrated behavior and models

| Styled API | Headless API |
| --- | --- |
| Canvas / CanvasOverlay | `useCanvas` |
| Tabs | `useTabs` |
| Accordion | `useAccordion` |
| SelectableGrid | `useSelectableGrid` |
| Pagination | `usePagination` |
| Stepper | `useStepper` |
| NavMenu | `useNavMenu` |
| TreeView | `useTreeView` |
| SidebarToggle | `useSidebarToggle` |
| Sidebar | `useSidebar` |
| SplitPane | `useSplitPane` |
| Popover | `usePopover` |
| Tooltip | `useTooltip` |
| HoverCard | `useHoverCard` |
| Dialog | `useDialog` |
| DropdownMenu | `useDropdownMenu` |
| ContextMenu | `useContextMenu` |
| CommandPalette | `useCommandPalette` |
| CueProvider / useToast | `useToastQueue` |
| CueProvider / useDialogs | `useDialogQueue` |
| Field | `useField` |
| Checkbox | `useCheckbox` |
| Radio | `useRadio` |
| Switch | `getSwitchProps` |
| Slider | `useSlider` |
| Button | `getButtonProps` |
| IconButton | `getIconButtonProps` |
| Breadcrumb | `useBreadcrumb` |
| InspectorPanel | `useInspectorPanel` |
| PropertiesPanel | `usePropertiesPanel` |
| Progress | `getProgress` |
| Avatar | `getAvatar` |
| Minimap | `getMinimap` (from `@gridra-ui/core`) |
| Input | `useField` (for custom markup) |
| Toolbar | `getToolbar` |

`getMinimap` is provided by `@gridra-ui/core`; headless does not re-export it, so add
`@gridra-ui/core` to your own dependencies when you use it. It returns
percentage rectangles suitable for custom SVG or HTML. `ToolbarButton`
composes the same button behavior as `Button`.

Avatar exposes image/fallback selection and accessible names. It does not add
image loading or failure recovery.

Toast exposes `useToastQueue`, `ToastContext` and `useToast`; custom providers can
render notifications without Gridra CSS. Spread `getToastProps` on the frame
(it pauses the timer while hovered or focused and keeps the frame usable above
overlays), `getMessageProps` (including its `ref`) on the announced text and `getCloseProps` on the close
button, and key the frame by `currentToast.id`. The styled provider supplies its
150 ms exit transition, while the queue's default exit duration is zero. Toast's
`className` option is passed through as consumer metadata without selecting a design.
The hook announces `role="status"` messages through a hidden live region that it adds to
`document.body`, because a status that appears together with its text may not be read.

Confirm dialogs expose `useDialogQueue`, `DialogsContext` and `useDialogs`. Render
every entry of `currentDialogs`, pass its `id` to `useDialog({ id })` and report the
answer with `settle(id, confirmed)`. Use `getContentProps({ role: "alertdialog" })`
and `closeOnOutsidePress: false` to match the styled provider.

`useSelectableGrid` implements the grid pattern. Spread `getRootProps` on the
container and `getItemProps` on flat native buttons, then render one empty element
per entry of `rows` with `getRowProps`. Name the root with `aria-label` or
`aria-labelledby`.

`useTreeView` puts the `treeitem` role on the element that receives
`getRowProps`; do not wrap it in another element with that role.

`useCanvas` also moves, resizes and connects with the keyboard and without
dragging. A plain `<button {...getNodeProps(id)}>` is enough for selection. A
handle cannot be operated inside a button, so with handles put `style` from
`getNodeProps` on a wrapper, the other props on a button, and the handles next to
that button:

```tsx
const { style, ...buttonProps } = canvas.getNodeProps(node.id);

return (
  <div style={style}>
    <button {...buttonProps}>{node.label}</button>
    <span {...canvas.getDragHandleProps(node.id)}>Move</span>
  </div>
);
```

When moving, resizing or connecting is enabled, the container gets
`role="application"` so that screen readers pass the arrow keys to the handles.
Name it with `aria-label` or `aria-labelledby`, and keep other content such as
long text outside it. Pass your own `role` to replace it.

The hook adds a hidden `role="status"` element inside the container for
announcements. Pass `labels` to translate handle names and messages; this hook
does not read `LabelsProvider`.

## Components that remain styled

Every existing component was checked for owned state, events, subscriptions,
validation, focus and data-model work. A separate headless wrapper is not useful
when there is only native semantics or decorative markup.

| Existing APIs | Why they remain in react |
| --- | --- |
| Select, Textarea | Native select/textarea own editing and keyboard behavior; `resolveAriaInvalid` comes from headless. Use native elements and that helper for a custom design. |
| Label | Native label semantics; generated associations are handled by headless Field/Input helpers. |
| LabelsProvider | Supplies the text of the styled components. Headless APIs render no built-in text. |
| CanvasNode, DragHandle, ResizeHandle, ConnectionHandle | Visual elements and slots; canvas selection, pointer capture, dragging, resizing and connection behavior live in `useCanvas`. |
| SelectionBox, SnapGuide, SnapGuides | Render supplied rectangle/guide geometry; CSS conversion and decorative visibility remain presentation work. Snap detection is in the canvas hook. |
| Box, GridLayout, Stack, StackItem | Layout element selection, CSS properties and separator composition; no owned interaction state. |
| Panel, Card, EmptyState | Content/title/actions slots and visual framing; applications own actions and visibility. |
| List, DescriptionList, Timeline | Native list/time markup and content composition; no filtering, editing or selection state. |
| Alert | Visual notification surface with a default role inferred from its design tone; applications may override the role. Queue and dismissal live in headless Toast. |
| Badge, Divider, Kbd, ErrorMessage, Skeleton, Spinner, Stat, StatusIndicator | Native/static semantics and decoration. CSS animations, sizes, labels and content formatting do not need independent state hooks. |

Theme utilities and portal theme observation stay in react; headless does not know
any Gridra theme class or token.
Unimplemented roadmap items such as Table/DataTable and date pickers are not
created by this migration.

## Composition contracts

- Use the native element type accepted by a getter. Native button/input semantics
  remain part of the contract; these APIs do not make arbitrary divs behave like buttons.
- Put existing event handlers and refs into getters. Handlers run first and
  `preventDefault()` cancels the added interaction. Keep the returned ref attached.
- Keep generated ids on the trigger, label, panel or description they identify.
  Render titles/descriptions matching the returned ARIA relationships.
- Controlled values remain caller-owned. Change callbacks keep existing public
  signatures; state APIs with a meaningful previous value emit `(next, previous)`.
  Native form events and existing single-value callbacks keep their signatures.
- Retain the returned geometry styles for floating/canvas elements, or reproduce
  the equivalent coordinate system in your own renderer.
- Naming tells you the return shape. `getXxxProps` (for example
  `getButtonProps`, `getSwitchProps`) returns props to spread onto a
  single element. `getXxx` / `useXxx` (for example `getProgress`,
  `getToolbar`, `useTabs`) returns a model that holds `rootProps`
  and/or getters such as `getItemProps`, plus the derived state.
- Stateful hooks always run unconditionally. Render returned state; do not copy
  it into a competing local state source.

The playground includes custom-markup examples beside the styled examples.
`MIGRATION.md` records individual import paths. Existing styled props and CSS
classes remain available.

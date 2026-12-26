# Component Roadmap

This file tracks the component surface for Gridra UI before adding more features.
Use it as the shared memory for what exists, what comes next, and what should wait.

Before changing implementation or tests, read [DEVELOPMENT_NOTES.md](./DEVELOPMENT_NOTES.md).

## Status Legend

- `[x]` Implemented enough to export from `@gridra-ui/react`
- `[~]` Partially implemented or needs design/API hardening
- `[ ]` Not started

## Headless Package Separation

Keep the public packages focused: `core` owns pure calculations, `headless` owns
React behavior and accessibility, `react` composes the Gridra design, and `theme`
owns CSS. Headless hooks are usable without Gridra components or theme CSS.
Migrate one component per PR after the shared package foundation; do not add
Radix or another behavior library as part of this separation.

- [x] Package foundation, shared controllable state, DOM subscriptions, event/ref composition, and pure numeric helpers.
- [x] Canvas: move the existing controlled hook and geometry out of the styled package.
- [x] Tabs: expose state, keyboard/focus handling, and ARIA prop getters.
- [x] Accordion: expose state, keyboard/focus handling, and ARIA prop getters.
- [x] Collections: Tree View, persistent Menu, Selectable Grid, Pagination, and Stepper.
- [x] Overlays: Dialog, Popover, Tooltip, Hover Card, Dropdown Menu, Context Menu, and Command Palette.
- [x] Layout interactions: Split Pane, Sidebar, and Sidebar Toggle.
- [x] Feedback/forms: Toast lifecycle, Avatar semantics, Progress and control/field attribute associations.
- [x] Breadcrumb, inspector/property editing, Toolbar action bindings and Minimap layout.

All existing components have been audited. See [the complete API/coverage matrix](./HEADLESS.md).

Presentational/native components such as Box, Card, Badge, Input, and Textarea
stay in the styled package. Extract reusable behavior only where it exists;
do not create a matching headless component for every styled component.

- [x] SelectableGrid: useSelectableGrid and styled integration.

- [x] Pagination: usePagination and styled integration.

- [x] Stepper: useStepper and styled integration.

- [x] NavMenu: useNavMenu and styled integration.

- [x] TreeView: useTreeView and styled integration.

- [x] SidebarToggle: useSidebarToggle and styled integration.

- [x] Sidebar: useSidebar and styled integration.

- [x] SplitPane: useSplitPane and styled integration.

- [x] Popover: usePopover and styled integration.

- [x] Tooltip: useTooltip and styled integration.

- [x] HoverCard: useHoverCard and styled integration.

- [x] Dialog: useDialog and styled integration.

- [x] DropdownMenu: useDropdownMenu and styled integration.

- [x] ContextMenu: useContextMenu and styled integration.

- [x] CommandPalette: useCommandPalette and styled integration.

- [x] Toast: useToastQueue and styled integration.

- [x] Field: useField and styled integration.

- [x] Checkbox: useCheckbox and styled integration.

- [x] Radio: useRadio and styled integration.

- [x] Switch: getSwitchProps and styled integration.

- [x] Slider: useSlider and styled integration.

- [x] Button: getButtonProps and styled integration.

- [x] IconButton: getIconButtonProps and styled integration.

- [x] Breadcrumb: useBreadcrumb and styled integration.

- [x] InspectorPanel: useInspectorPanel and styled integration.

- [x] PropertiesPanel: usePropertiesPanel and styled integration.

- [x] Progress: getProgress and styled integration.

- [x] Avatar: getAvatar and styled integration.

- [x] Minimap: getMinimap and styled integration.

- [x] Input: native input with styled integration; useField covers custom markup.

- [x] Toolbar: getToolbar and styled integration.

## Current Implemented Surface

- [x] Parent-free CSS tokens and scoped theme classes
- [x] `useCanvas` and `CanvasOverlay`
- [x] `SelectableGrid` (`GridraGrid` has been removed)
- [x] `Panel`
- [x] `CanvasNode`
- [x] `Minimap`
- [x] `InspectorPanel`
- [x] `PropertiesPanel`
- [x] `SelectionBox`
- [x] `DragHandle`
- [x] `ResizeHandle`
- [x] `ConnectionHandle`
- [x] `SnapGuide`
- [x] `Toolbar`
- [x] `Tooltip`
- [x] `Popover`
- [x] `Dialog`
- [x] `DropdownMenu`
- [x] `ContextMenu`
- [x] `CommandPalette`
- [x] `HoverCard`
- [x] `Avatar`
- [x] `Badge`
- [x] `Button`
- [x] `Checkbox`
- [x] `Divider`
- [x] `Field`
- [x] `IconButton`
- [x] `Input`
- [x] `Label`
- [x] `LabelsProvider`
- [x] `NavMenu`
- [x] `Radio`
- [x] `Select`
- [x] `Slider`
- [x] `Sidebar`
- [x] `Spinner`
- [x] `Switch`
- [x] `Textarea`
- [x] `Box`
- [x] `GridLayout`
- [x] `Stack`
- [x] `SplitPane`
- [x] `Accordion`
- [x] `Breadcrumb`
- [x] `Tabs`
- [x] `TreeView`
- [x] `Timeline`

## Priority 1: Gridra Core

These components define the library's identity as a dense, panel-based spatial UI toolkit.

- [x] Root / Provider
- [x] Canvas Area / Viewport Base
- [x] Grid
- [x] Panel
- [x] Node
- [x] Selection Box
- [x] Drag Handle
- [x] Resize Handle
- [x] Connection Handle
- [x] Snap Guide
- [x] Minimap
- [x] Inspector Panel
- [x] Properties Panel

## Priority 2: Basic Controls

These should stay small, predictable, and useful both inside Gridra components and in consumer apps.

- [x] Button
- [x] Icon Button
- [x] Input
- [x] Select
- [x] Textarea
- [x] Checkbox
- [x] Radio
- [x] Switch
- [x] Slider
- [x] Field
- [x] Label
- [x] Badge
- [x] Avatar
- [x] Spinner / Loader
- [x] Divider

## Priority 3: Layout

Layout components should support dense application surfaces rather than marketing-style pages.

- [x] Box
- [x] Stack
- [x] Inline
- [x] Cluster
- [x] Grid Layout
- [x] Container (Integrated into `Box`)
- [x] Split Pane
- [x] Resizable Panel Group (Integrated into `SplitPane` three-pane mode)
- [x] Sidebar
- [x] Header (Out of scope as library component; compose with `Box` / `Stack`)
- [x] Footer (Out of scope as library component; compose with `Box` / `Stack`)

## Priority 4: Overlays And Interaction

These need careful keyboard, focus, and layering behavior before they are considered stable.

- [x] Tooltip
- [x] Popover
- [x] Dialog / Modal
- [ ] Drawer (Deferred until a concrete overlay/mobile use case appears)
- [x] Dropdown Menu
- [x] Context Menu
- [x] Command Palette
- [x] Hover Card

## Priority 5: Navigation

Useful once the playground and documentation need more structure.

- [x] Tabs
- [x] Breadcrumb
- [x] Accordion
- [x] Tree View
- [x] NavMenu
- [x] Pagination
- [x] Stepper

## Priority 6: Feedback

These communicate async state, validation, and empty/error states.

- [x] Alert
- [x] Toast
- [x] Progress
- [x] Skeleton
- [x] Empty State
- [x] Error Message
- [x] Status Indicator

## Priority 7: Data Display

Keep these display-first at the beginning. Add stateful variants only when a real use case appears.
Remaining unchecked items are deferred for now while Priority 8 and Priority 9 settle animation and theme foundations first.

- [x] Card
- [x] List
- [ ] Table
- [ ] Data Table
- [x] Description List
- [x] Stat
- [x] Tag
- [ ] Code Block
- [x] Kbd
- [x] Timeline (read-only portfolio history; separate from Stepper workflow state)

## Priority 8: Animation Integrations

These should keep animation libraries optional. Gridra UI should expose stable DOM, refs, and state hooks first, then provide thin integration examples or adapters where they reduce boilerplate.

- [ ] GSAP integration
- [ ] Framer Motion integration

## Priority 9: Theme And Color System

Theme work should make colors easier to author, swap, and document without forcing consumers to edit component CSS.

- [x] Dedicated color token files
- [x] Named color theme exports
- [x] Runtime theme selection API/pattern
- [x] Playground theme selector

## Priority 10: Advanced Controls

These are useful but should wait until the lower-level primitives, animation boundaries, and theme/color system are stable.

- [ ] Combobox
- [ ] Autocomplete
- [ ] Date Picker
- [ ] Time Picker
- [ ] Color Picker
- [ ] File Upload
- [ ] Virtual List
- [ ] Rich Text Editor
- [ ] Code Editor
- [ ] Calendar

## Refactor Pass Before Priority 7

These tasks should reduce repeated implementation patterns before the component surface grows into data display and advanced controls.

1. [x] Overlay shared behavior: inventory repeated overlay behavior and extract the smallest useful shared pieces now: floating position and document event subscription. Leave portal theme inheritance and menu focus extraction for a later pass when another overlay needs them.
2. [x] Class name composition: add a small internal helper and migrate repeated conditional class joins where it lowers noise.
3. [x] Controlled state contracts: review value/defaultValue/onChange behavior and align controllable components around a documented pattern.
4. [x] CanvasArea boundaries: separate the next refactor candidates for pointer normalization, selection, node drag/resize, connection handling, and visual derivation.
5. [x] Test checklist: define the common behavior checks expected for new components and meaningful refactors.
6. [x] Docs data migration: plan the remaining migration to usage, avoid, compositions, accessibility, notes, and states fields.

## Future API Simplification

Track option complexity as a design risk before adding more option-heavy components.

1. [ ] Option surface audit: identify components where variants, booleans, item metadata, callback props, and nested option objects are starting to compete or duplicate intent.
2. [ ] Primary path rule: keep the common use case available through a small, readable prop surface before adding advanced configuration.
3. [ ] Preset and composition split: decide when repeated option combinations should become named variants, examples, compound composition, or data-driven item contracts instead of more props.
4. [ ] Advanced options boundary: group advanced settings only when they travel together conceptually; avoid generic `options` bags that hide the public API.
5. [ ] Documentation check: explain recommended usage and avoid cases before listing every prop, so readers can choose the simple path first.
6. [ ] Test strategy check: cover representative option interactions and boundaries without locking every possible combination.

## Future Interaction Refactors

Keep interaction extraction small enough that component-specific accessibility behavior stays readable.

1. [ ] Shared item helpers first: before extracting keyboard behavior, add small internal helpers for repeated command-item derivation such as filtering command items, filtering enabled items, mapping enabled ids, and resolving a bounded active index. Keep these helpers pure and data-only so `DropdownMenu`, `ContextMenu`, and `CommandPalette` can share the same item preparation rules without sharing DOM or focus behavior.
2. [ ] Shared boundary helpers: centralize simple index boundary logic such as clamp and wrap in internal pure functions. Use clamp where the component should stay at the nearest valid item, and wrap where menu-style arrow navigation should cycle from end to start.
3. [ ] ID-based navigation resolver: extract only the shared item-switching decision for command-like components. The helper should accept enabled item ids, the current id or index, the requested key/action, and a boundary mode such as clamp or wrap, then return the next id/index plus whether the key was handled.
4. [x] Share DOM effects only after the behavior is proven identical. Mounting, modal focus, layering (Escape, outside press, Tab), positioning and timers now live in `packages/headless/src/internal`; see "Effects" in `DEVELOPMENT_NOTES.md`. Keep `preventDefault`, `stopPropagation`, key handling and action dispatch inside each component.
5. [ ] Cover the helpers and resolver with pure tests first: include empty lists, single item, first/last boundaries, disabled items already filtered out, enabled-id derivation, clamp behavior for `CommandPalette`, and wrap behavior for menu-style components.

## Suggested Implementation Order

1. Harden the current exported components and ensure their APIs feel consistent.
2. Add missing basic controls that the Gridra-specific components will need internally.
3. Add spatial editing components such as selection, handles, resize, snap, and inspector panels.
4. Add overlays only after focus management and portal strategy are decided.
5. Add data display once concrete product examples exist in the playground.
6. Add animation integrations after component DOM contracts, refs, and open/close state APIs are stable.
7. Split and document theme color tokens before adding many additional visual variants.
8. Add advanced controls after lower-level primitives, animation guidance, and theme/color decisions are stable.

## Related Documents

- [COMPONENT_IMPLEMENTATION_NOTES.md](./COMPONENT_IMPLEMENTATION_NOTES.md): detailed component, animation, theme, naming, and research notes.
- [COMPONENT_REVIEW_FIXES.md](./COMPONENT_REVIEW_FIXES.md): fixed component-review findings and design cautions.
- [DOCUMENTATION_BACKLOG.md](./DOCUMENTATION_BACKLOG.md): documentation experience backlog.

## Component Simplification

Prefer one entry point per task. Before 1.0, remove redundant APIs instead of
maintaining aliases and wrappers. Document breaking changes and migration paths.

- Flex layouts: `Stack` owns vertical/horizontal, inline display, wrapping,
  independent rowGap, separators, and `StackItem grow`. `GridraInline`,
  `GridraInlineItem`, and `GridraCluster`, their types, and legacy CSS selectors
  have been removed. Migrate to Stack and StackItem.
- Item selection and layout: keep `SelectableGrid` and `GridLayout`
  separate; the old `GridraGrid` name and its types have been removed.
- Form composition: consolidate label, hint/error association, and field state
  through `Field` while preserving custom-control escape hatches.
- Editor panels: share field rendering and numeric parsing. Inspector and
  Properties already accept the canvas node (`cell`, `properties`) as is.
- Surfaces: make Panel a content surface, Sidebar the app-shell region, and Card
  the media/description/footer surface. Simplify contracts and document migrations
  rather than preserving a redundant sidebar role on Panel.
- Navigation: `NavMenu` is persistent navigation (`nav`/list and links).
  DropdownMenu and ContextMenu are command menus (`role=menu`). Share command
  metadata and keyboard helpers without treating navigation and actions as one widget.
- Overlay and button internals: share modal focus handling and button state
  rendering while retaining the useful purpose-specific public APIs.

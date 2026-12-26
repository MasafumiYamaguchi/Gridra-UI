import {
  getToolbar,
  useAccordion,
  useNavMenu,
  usePagination,
  useSelectableGrid,
  useStepper,
  useTabs,
  useTreeView,
} from "@gridra-ui/headless";
import {
  Accordion,
  Breadcrumb,
  CommandPalette,
  ContextMenu,
  DropdownMenu,
  NavMenu,
  SelectableGrid,
  Stepper,
  Tabs,
  Toolbar,
  TreeView,
} from "@gridra-ui/react";
import { expect, it } from "vitest";

const trigger = <button type="button">Open</button>;
const noop = () => {};

// 型検査で確かめるため、要素は作るだけで描画しない。
it("rejects the old selection prop names at compile time", () => {
  const elements = [
    // @ts-expect-error 項目のonSelectを使う。
    <DropdownMenu items={[]} onAction={noop} trigger={trigger} />,
    // @ts-expect-error 項目のonSelectを使う。
    <ContextMenu items={[]} onAction={noop}>{trigger}</ContextMenu>,
    // @ts-expect-error 項目のonSelectを使う。
    <CommandPalette items={[]} onAction={noop} />,
    // @ts-expect-error 部品のonSelectではなく、項目のonSelectを使う。
    <DropdownMenu items={[]} onSelect={noop} trigger={trigger} />,
    // @ts-expect-error 部品のonSelectではなく、項目のonSelectを使う。
    <ContextMenu items={[]} onSelect={noop}>{trigger}</ContextMenu>,
    // @ts-expect-error 部品のonSelectではなく、項目のonSelectを使う。
    <CommandPalette items={[]} onSelect={noop} />,
    // @ts-expect-error 部品のonSelectではなく、項目のonSelectを使う。
    <NavMenu items={[]} onSelect={noop} />,
    // @ts-expect-error 部品のonSelectではなく、項目のonSelectを使う。
    <Toolbar onSelect={noop} />,
    // @ts-expect-error 項目のonSelectを使う。
    <NavMenu items={[]} onAction={noop} />,
    // @ts-expect-error valueを使う。
    <NavMenu activeId="a" items={[]} />,
    // @ts-expect-error defaultValueを使う。
    <NavMenu defaultActiveId="a" items={[]} />,
    // @ts-expect-error onValueChangeを使う。
    <NavMenu items={[]} onActiveIdChange={noop} />,
    // @ts-expect-error itemsを使う。
    <Toolbar actions={[]} />,
    // @ts-expect-error 項目のonSelectを使う。
    <Toolbar onAction={noop} />,
    // @ts-expect-error renderItemを使う。
    <Toolbar renderAction={() => null} />,
    // @ts-expect-error valueを使う。
    <Tabs items={[]} selectedId="a" />,
    // @ts-expect-error defaultValueを使う。
    <Tabs defaultSelectedId="a" items={[]} />,
    // @ts-expect-error onValueChangeを使う。
    <Tabs items={[]} onSelectionChange={noop} />,
    // @ts-expect-error valueを使う。
    <SelectableGrid items={[]} selectedId="a" />,
    // @ts-expect-error defaultValueを使う。
    <SelectableGrid defaultSelectedId="a" items={[]} />,
    // @ts-expect-error onValueChangeを使う。
    <SelectableGrid items={[]} onSelectionChange={noop} />,
    // @ts-expect-error emptyを使う。
    <SelectableGrid emptyState="None" items={[]} />,
    // @ts-expect-error multipleを使う。
    <Accordion items={[]} type="multiple" />,
    // @ts-expect-error valueは常に配列。
    <Accordion items={[]} value="a" />,
    // @ts-expect-error 項目の見出しはlabel。
    <Accordion items={[{ id: "a", title: "A", label: "A", content: null }]} />,
    // @ts-expect-error valueを使う。
    <Stepper currentId="a" items={[]} />,
    // @ts-expect-error defaultValueを使う。
    <Stepper defaultCurrentId="a" items={[]} />,
    // @ts-expect-error onValueChangeを使う。
    <Stepper items={[]} onStepChange={noop} />,
    // @ts-expect-error onValueChangeを使う。
    <TreeView items={[]} onItemClick={noop} />,
    // @ts-expect-error emptyを使う。
    <TreeView emptyState="None" items={[]} />,
    // @ts-expect-error 階層の検証は廃止した。
    <Breadcrumb items={[]} onHierarchyInvalid={noop} />,
    // @ts-expect-error parentIdは廃止した。並び順が階層になる。
    <Breadcrumb items={[{ id: "a", label: "A", parentId: "root" }]} />,
  ];

  expect(elements).toHaveLength(32);
});

// hookは呼び出さず、型だけを確かめる。
function useOldHookNames() {
  // @ts-expect-error valueを使う。
  useTabs({ items: [], selectedId: "a" });
  // @ts-expect-error valueを使う。
  useSelectableGrid({ items: [], selectedId: "a" });
  // @ts-expect-error multipleを使う。
  useAccordion({ items: [], type: "multiple" });
  // @ts-expect-error valueを使う。
  useStepper({ items: [], currentId: "a" });
  // @ts-expect-error valueを使う。
  useNavMenu({ items: [], activeId: "a" });
  // @ts-expect-error onValueChangeを使う。
  useTreeView({ items: [], onItemClick: noop });
  // @ts-expect-error itemsを使う。
  getToolbar({ actions: [] });
  // @ts-expect-error setValueを使う。
  useTabs({ items: [] }).select("a");
  // @ts-expect-error valueを使う。
  useAccordion({ items: [] }).expandedIds.includes("a");
  // @ts-expect-error activateを使う。
  useNavMenu({ items: [] }).handleActivate("a");
  // @ts-expect-error setValueを使う。
  useStepper({ items: [] }).handleStepClick("a");
  // @ts-expect-error pageを使う。
  String(usePagination().currentPage);
  // @ts-expect-error setPageを使う。
  usePagination().goToPage(1);
  // @ts-expect-error selectのonChangeからsetPageSizeを呼ぶ。
  String(usePagination().handlePageSizeChange);
  // @ts-expect-error getItemPropsを使う。
  getToolbar().getActionProps("a");
}

it("keeps the hook type checks out of the runtime", () => {
  expect(useOldHookNames).toBeTypeOf("function");
});

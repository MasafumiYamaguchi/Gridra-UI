import { useSidebar, useSidebarToggle, useSplitPane } from "@gridra-ui/headless";
import {
  Alert,
  Badge,
  Card,
  DescriptionList,
  Divider,
  EmptyState,
  InspectorPanel,
  List,
  Panel,
  PropertiesPanel,
  SplitPane,
  type ComponentSize,
  type Tone,
} from "@gridra-ui/react";
import { expect, it } from "vitest";

// 型検査で確かめるため、要素は作るだけで描画しない。
it("rejects the old display prop names at compile time", () => {
  const elements = [
    // @ts-expect-error titleを使う。
    <Panel heading="Tools" />,
    // @ts-expect-error actionsを使う。
    <Panel header={<span />} />,
    // @ts-expect-error positionは廃止。
    <Panel position="right" />,
    // @ts-expect-error titleを使う。
    <Card heading="Pipeline" />,
    // @ts-expect-error titleを使う。
    <Alert heading="Sync" />,
    // @ts-expect-error actionsを使う。
    <Alert action={<span />} />,
    // @ts-expect-error titleを使う。
    <EmptyState heading="Empty" />,
    // @ts-expect-error actionsを使う。
    <EmptyState primaryAction={<span />} />,
    // @ts-expect-error actionsを使う。
    <EmptyState secondaryAction={<span />} />,
    // @ts-expect-error 見出しはlabelsで指定する。
    <InspectorPanel title="Inspector" />,
    // @ts-expect-error 見出しはlabelsで指定する。
    <PropertiesPanel title="Properties" />,
    // @ts-expect-error neutralを使う。
    <Badge tone="muted" />,
    // @ts-expect-error neutralを使う。
    <Badge tone="default" />,
    // @ts-expect-error emphasisを使う。
    <Divider tone="strong" />,
    // @ts-expect-error densityを使う。
    <List spacing="compact" />,
    // @ts-expect-error idを使う。
    <DescriptionList items={[{ key: "a", term: "A", description: "B" }]} />,
    // @ts-expect-error sizesを使う。
    <SplitPane size={60} />,
    // @ts-expect-error defaultSizesを使う。
    <SplitPane defaultSize={60} />,
    // @ts-expect-error onSizesChangeを使う。
    <SplitPane onSizeChange={() => {}} />,
  ];

  expect(elements).toHaveLength(19);
});

it("publishes the shared tone and size types", () => {
  const tones: Tone[] = ["neutral", "accent", "info", "success", "warning", "danger"];
  const sizes: ComponentSize[] = ["sm", "md", "lg"];

  expect([tones.length, sizes.length]).toEqual([6, 3]);
});

// 型検査で確かめるため、呼び出さない。
function useOldHookNames() {
  const sidebar = useSidebar();
  const toggle = useSidebarToggle();
  // @ts-expect-error sizesを使う。
  useSplitPane({ size: 50 });
  // @ts-expect-error defaultSizesを使う。
  useSplitPane({ defaultSize: 50 });
  const split = useSplitPane();

  return [
    // @ts-expect-error openを使う。
    sidebar.currentOpen,
    // @ts-expect-error setOpenを使う。
    sidebar.setCurrentOpen,
    // @ts-expect-error openを使う。
    toggle.currentOpen,
    // @ts-expect-error setOpenを使う。
    toggle.setCurrentOpen,
    // @ts-expect-error sizesを使う。
    split.effectiveSizes,
    // @ts-expect-error sizesを使う。
    split.currentSizes,
    // @ts-expect-error sizesを使う。
    split.currentSize,
    // @ts-expect-error paneCountを使う。
    split.isThreePane,
    sidebar.open,
    sidebar.setOpen,
    toggle.open,
    toggle.setOpen,
    split.sizes,
  ];
}

it("keeps the old hook names out of the types", () => {
  expect(useOldHookNames).toBeTypeOf("function");
});

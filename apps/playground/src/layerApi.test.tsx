import {
  CommandPalette,
  ContextMenu,
  Dialog,
  DropdownMenu,
  HoverCard,
  Popover,
  Tooltip,
  type Side,
} from "@gridra-ui/react";
import { expect, it } from "vitest";

const trigger = <button type="button">Open</button>;

// 型検査で確かめるため、要素は作るだけで描画しない。
it("rejects the old Layer prop names at compile time", () => {
  const elements = [
    // @ts-expect-error 中身はchildren。HTMLのcontent属性としても受け取らない。
    <Dialog content="Body" title="Title">Body</Dialog>,
    // @ts-expect-error closeOnOutsidePressを使う。
    <Dialog closeOnBackdropPointerDown={false} title="Title">Body</Dialog>,
    // @ts-expect-error 中身はchildren。
    <Popover content="Body" trigger={trigger}>Body</Popover>,
    // @ts-expect-error sideを使う。
    <Popover placement="top" trigger={trigger}>Body</Popover>,
    // @ts-expect-error styleで指定する。
    <Popover maxWidth={320} trigger={trigger}>Body</Popover>,
    // @ts-expect-error triggerは必須。
    <Popover>Body</Popover>,
    // @ts-expect-error openDelayを使う。
    <HoverCard showDelay={0} trigger={trigger}>Body</HoverCard>,
    // @ts-expect-error closeDelayを使う。
    <HoverCard hideDelay={0} trigger={trigger}>Body</HoverCard>,
    // @ts-expect-error styleで指定する。
    <HoverCard width="320px" trigger={trigger}>Body</HoverCard>,
    // @ts-expect-error sideを使う。
    <Tooltip content="Hint" placement="top">{trigger}</Tooltip>,
    // @ts-expect-error triggerで渡し、childrenは受け取らない。
    <DropdownMenu items={[]} trigger={trigger}>{trigger}</DropdownMenu>,
    // @ts-expect-error closeOnSelectを使う。
    <DropdownMenu closeOnAction={false} items={[]} trigger={trigger} />,
    // @ts-expect-error styleで指定する。
    <ContextMenu items={[]} minWidth={200}>{trigger}</ContextMenu>,
    // @ts-expect-error emptyを使う。
    <CommandPalette emptyLabel="None" items={[]} />,
    // @ts-expect-error childrenは受け取らない。
    <CommandPalette items={[]}>Body</CommandPalette>,
  ];
  const side: Side = "left";

  expect([...elements, side]).toHaveLength(16);
});

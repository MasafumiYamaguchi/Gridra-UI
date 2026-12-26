import type { ReactNode } from "react";

/* DropdownMenuとContextMenuが共有するitem定義。どちらのhookからも参照するため、特定のhookのファイルに置かない。 */

export type MenuCommandItem = {
  id: string;
  label: ReactNode;
  disabled?: boolean;
  destructive?: boolean;
  /** 項目を実行した時の処理。 */
  onSelect?: () => void;
};

// separatorは操作対象ではないため、idなしでも描画できる。
export type MenuSeparatorItem = {
  type: "separator";
  id?: string;
};

export type MenuItem =
  MenuCommandItem | MenuSeparatorItem;

/**
 * separator以外の実行できるitemかを判定する。
 * 描画時にseparatorとcommandを分岐させるため、hookの返り値ではなく純関数として公開する。
 */
export function isCommand<TItem extends object>(
  item: TItem,
): item is Exclude<TItem, { type: "separator" }> {
  return !("type" in item) || item.type !== "separator";
}

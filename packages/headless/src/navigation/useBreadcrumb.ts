import {
  useMemo,
  type ReactNode,
  type HTMLAttributes,
  type AnchorHTMLAttributes,
} from "react";

export interface BreadcrumbItem {
  id: string;
  label: ReactNode;
  href?: string;
  current?: boolean;
  disabled?: boolean;
}

/** 表示用エントリ。省略記号のindexは-1で、元のitemとは対応しない。 */
export type BreadcrumbVisibleEntry =
  | { type: "item"; item: BreadcrumbItem; index: number }
  | { type: "ellipsis"; index: number };

export interface UseBreadcrumbOptions {
  items: BreadcrumbItem[];
  maxItems?: number;
}

/** 省略表示と各項目の状態を返す。 */
export function useBreadcrumb({ items, maxItems }: UseBreadcrumbOptions) {
  // maxItemsは小数を切り捨て、有限でない値は無視する。省略表示には先頭・省略記号・末尾1件の最低3件が必要なため下限は3。
  const effectiveMaxItems =
    maxItems != null && Number.isFinite(maxItems)
      ? Math.max(3, Math.floor(maxItems))
      : undefined;

  // 省略表示でも現在地の文脈を失わないよう、先頭と末尾側のitemは必ず残す。
  const visibleItems = useMemo((): BreadcrumbVisibleEntry[] => {
    if (effectiveMaxItems == null || items.length <= effectiveMaxItems) {
      return items.map((item, i) => ({ type: "item", item, index: i }));
    }

    const result: BreadcrumbVisibleEntry[] = [];

    result.push({ type: "item", item: items[0], index: 0 });

    result.push({ type: "ellipsis", index: -1 }); // 省略を表すエントリを追加

    const tailCount = effectiveMaxItems - 2;
    const tailStart = items.length - tailCount;
    for (let i = tailStart; i < items.length; i++) {
      result.push({ type: "item", item: items[i], index: i });
    }

    return result;
  }, [items, effectiveMaxItems]);

  const getItemState = (item: BreadcrumbItem) => ({
    canNavigate: Boolean(item.href) && !item.current && !item.disabled,
    currentProps: {
      "aria-current": item.current ? "page" : undefined,
    } satisfies HTMLAttributes<HTMLElement>,
    linkProps: {
      href: item.href,
    } satisfies AnchorHTMLAttributes<HTMLAnchorElement>,
  });

  return { visibleItems, getItemState };
}

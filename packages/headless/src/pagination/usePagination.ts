import {
  useCallback,
  useMemo,
  useState,
} from "react";
import {
  DEFAULT_PAGE,
  DEFAULT_PAGE_SIZE,
  generatePages,
  normalizePage,
  normalizePageSize,
  normalizePageSizeOptions,
  normalizeSiblingOrBoundaryCount,
  normalizeTotalItems,
} from "./paginationUtils.js";

export interface UsePaginationOptions {
  page?: number;
  defaultPage?: number;
  onPageChange?: (next: number, previous: number) => void;
  pageSize?: number;
  defaultPageSize?: number;
  onPageSizeChange?: (next: number, previous: number) => void;
  totalItems?: number;
  pageSizeOptions?: number[];
  siblingCount?: number;
  boundaryCount?: number;
  disabled?: boolean;
}

// 現在ページの左右に常に表示するページ番号の数。
const DEFAULT_SIBLING_COUNT = 1;

// 先頭・末尾に常に表示するページ番号の数。
const DEFAULT_BOUNDARY_COUNT = 1;

/** ページ計算と更新規則を共有し、ナビゲーションの描画は利用側が決める。 */
export function usePagination({
  page: pageProp,
  defaultPage: defaultPageProp,
  onPageChange,
  pageSize: pageSizeProp,
  defaultPageSize: defaultPageSizeProp,
  onPageSizeChange,
  totalItems: totalItemsRaw,
  pageSizeOptions: pageSizeOptionsRaw,
  siblingCount: siblingCountRaw,
  boundaryCount: boundaryCountRaw,
  disabled = false,
}: UsePaginationOptions = {}) {
  // 外部入力を先に正規化し、以降のページ計算を有限の正数だけで行う。
  const totalItems = normalizeTotalItems(totalItemsRaw);
  const pageSizeOptions = normalizePageSizeOptions(pageSizeOptionsRaw);
  const siblingCount = normalizeSiblingOrBoundaryCount(
    siblingCountRaw,
    DEFAULT_SIBLING_COUNT,
  );
  const boundaryCount = normalizeSiblingOrBoundaryCount(
    boundaryCountRaw,
    DEFAULT_BOUNDARY_COUNT,
  );

  const [uncontrolledPageSize, setUncontrolledPageSize] = useState(() =>
    normalizePageSize(defaultPageSizeProp ?? DEFAULT_PAGE_SIZE),
  );
  // propが渡された場合はcontrolled、未指定なら内部stateを現在値として使う。
  const rawPageSize = pageSizeProp ?? uncontrolledPageSize;
  const pageSize = normalizePageSize(rawPageSize);

  const pageCount = Math.max(1, Math.ceil(totalItems / pageSize));

  const [uncontrolledPage, setUncontrolledPage] = useState(() =>
    normalizePage(defaultPageProp ?? DEFAULT_PAGE, pageCount),
  );
  // 総件数やページサイズが変わった場合も、現在ページを有効範囲へ収める。
  const rawPage = pageProp ?? uncontrolledPage;
  const page = normalizePage(rawPage, pageCount);

  const isFirstPage = page <= 1;
  const isLastPage = page >= pageCount;

  const setPageSize = useCallback(
    (size: number) => {
      if (disabled) return;

      const nextSize = normalizePageSize(size);
      if (Object.is(nextSize, pageSize)) return;

      if (pageSizeProp === undefined) {
        setUncontrolledPageSize(nextSize);
      }

      onPageSizeChange?.(nextSize, pageSize);

      // ページサイズ変更後の項目範囲を予測しやすくするため、ページは先頭へ戻す。
      if (page !== 1) {
        if (pageProp === undefined) {
          setUncontrolledPage(1);
        }

        onPageChange?.(1, page);
      }
    },
    [
      page,
      pageSize,
      disabled,
      onPageChange,
      onPageSizeChange,
      pageProp,
      pageSizeProp,
    ],
  );

  const setPage = useCallback(
    (nextPage: number) => {
      if (disabled) return;

      const next = normalizePage(nextPage, pageCount);
      if (Object.is(next, page)) return;

      if (pageProp === undefined) {
        setUncontrolledPage(next);
      }

      onPageChange?.(next, page);
    },
    [page, disabled, onPageChange, pageCount, pageProp],
  );

  // 全ページを並べず、境界・兄弟ページとellipsisからなる表示列を生成する。
  const pages = useMemo(
    () => generatePages(page, pageCount, siblingCount, boundaryCount),
    [page, pageCount, siblingCount, boundaryCount],
  );

  const startItem =
    totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, totalItems);

  // controlledな値が候補にない場合も、selectの現在値として表示できるよう補完する。
  const pageSizeOptionValues = pageSizeOptions.includes(pageSize)
    ? pageSizeOptions
    : [...pageSizeOptions, pageSize].sort((a, b) => a - b);

  return {
    page,
    pageSize,
    totalItems,
    pageCount,
    isFirstPage,
    isLastPage,
    setPageSize,
    setPage,
    pages,
    startItem,
    endItem,
    pageSizeOptionValues,
  };
}

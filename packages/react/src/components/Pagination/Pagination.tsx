import type { HTMLAttributes } from "react";
import {
  usePagination,
  type UsePaginationOptions,
  type ComponentSize,
} from "@gridra-ui/headless";
import { FieldContext } from "@gridra-ui/headless/internal";
import { cx } from "../../internal/classNames.js";
import { mergeLabels, useLabels, type PaginationLabels } from "../../internal/labels.js";
import { Select } from "../Select/index.js";

export type { PaginationLabels } from "../../internal/labels.js";

type PaginationSize = ComponentSize;

export interface PaginationProps
  extends HTMLAttributes<HTMLElement>, UsePaginationOptions {
  size?: PaginationSize;
  showFirstLast?: boolean;
  showPageSize?: boolean;
  showSummary?: boolean;
  labels?: Partial<PaginationLabels>;
}

export function Pagination({
  "aria-label": ariaLabel,
  className,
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
  size = "md",
  showFirstLast = true,
  showPageSize = true,
  showSummary = true,
  disabled = false,
  labels,
  ...props
}: PaginationProps) {
  const text = mergeLabels(useLabels().pagination, labels);
  const {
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
  } = usePagination({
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
    disabled,
  });
  const rootClassName = cx(
    "gridra-pagination",
    `gridra-pagination--${size}`,
    className,
  );
  const isPrevDisabled = isFirstPage || disabled;
  const isNextDisabled = isLastPage || disabled;

  return (
    <nav {...props} aria-label={ariaLabel ?? text.navigation} className={rootClassName}>
      <div className="gridra-pagination__controls">
        {showFirstLast ? (
          <button
            aria-label={text.firstPage}
            className={cx("gridra-pagination__button", isPrevDisabled && "gridra-pagination__button--disabled")}
            disabled={isPrevDisabled}
            onClick={() => setPage(1)}
            type="button"
          >
            {"\u00AB"}
          </button>
        ) : null}

        <button
          aria-label={text.previousPage}
          className={cx("gridra-pagination__button", isPrevDisabled && "gridra-pagination__button--disabled")}
          disabled={isPrevDisabled}
          onClick={() => setPage(page - 1)}
          type="button"
        >
          {"\u2039"}
        </button>

        {pages.map((item, index) => {
          if (item === "ellipsis") {
            return (
              <span
                key={`ellipsis-${index}`}
                aria-hidden="true"
                className="gridra-pagination__ellipsis"
              >
                {"\u2026"}
              </span>
            );
          }

          const isCurrent = item === page;

          return (
            <button
              key={item}
              aria-current={isCurrent ? "page" : undefined}
              aria-label={text.page(item)}
              className={cx("gridra-pagination__button", isCurrent && "gridra-pagination__button--active", disabled && "gridra-pagination__button--disabled")}
              disabled={disabled}
              onClick={() => setPage(item)}
              type="button"
            >
              {item}
            </button>
          );
        })}

        <button
          aria-label={text.nextPage}
          className={cx("gridra-pagination__button", isNextDisabled && "gridra-pagination__button--disabled")}
          disabled={isNextDisabled}
          onClick={() => setPage(page + 1)}
          type="button"
        >
          {"\u203A"}
        </button>

        {showFirstLast ? (
          <button
            aria-label={text.lastPage}
            className={cx("gridra-pagination__button", isNextDisabled && "gridra-pagination__button--disabled")}
            disabled={isNextDisabled}
            onClick={() => setPage(pageCount)}
            type="button"
          >
            {"\u00BB"}
          </button>
        ) : null}
      </div>

      {showPageSize || showSummary ? (
        <div className="gridra-pagination__info">
          {showPageSize ? (
            <div className="gridra-pagination__page-size">
              {/* 外側のFieldに置かれても、件数の欄をFieldの入力欄として数えない。 */}
              <FieldContext.Provider value={null}>
                <Select
                  aria-label={text.pageSize}
                  className="gridra-pagination__select"
                  disabled={disabled}
                  onChange={(event) => setPageSize(Number(event.target.value))}
                  size={size}
                  value={pageSize}
                >
                  {pageSizeOptionValues.map((opt) => (
                    <option key={opt} value={opt}>
                      {text.pageSizeOption(opt)}
                    </option>
                  ))}
                </Select>
              </FieldContext.Provider>
            </div>
          ) : null}

          {showSummary ? (
            <span className="gridra-pagination__summary">
              {totalItems === 0
                ? text.empty
                : text.summary(startItem, endItem, totalItems)}
            </span>
          ) : null}
        </div>
      ) : null}
    </nav>
  );
}

/* 部品の文言の型、英語の既定値、LabelsProviderから受け取る仕組み。 */
import type { CanvasLabels } from "@gridra-ui/headless";
import { defaultCanvasLabels } from "@gridra-ui/headless/internal";
import { createContext, useContext } from "react";

export interface StepperLabels {
  navigation: string;
  progress: string;
  completed: string;
  locked: string;
  lockedStatus: string;
  step: string;
  active: string;
  now: string;
  start: string;
  end: string;
  noCurrentStep: string;
  position: (step: number, total: number) => string;
  summary: (percentage: number, position: string) => string;
}

export interface PaginationLabels {
  navigation: string;
  firstPage: string;
  previousPage: string;
  nextPage: string;
  lastPage: string;
  page: (page: number) => string;
  /** 1ページの件数を選ぶselectの名前。 */
  pageSize: string;
  pageSizeOption: (size: number) => string;
  summary: (start: number, end: number, total: number) => string;
  empty: string;
}

export interface Labels {
  breadcrumb: { navigation: string };
  /** useCanvasのハンドルの名前と、読み上げる文。 */
  canvas: CanvasLabels;
  commandPalette: { title: string; placeholder: string; empty: string; close: string };
  /** CueProviderが出す通知と確認。 */
  cue: { closeToast: string; confirm: string; cancel: string };
  dialog: { close: string };
  inspectorPanel: {
    title: string;
    label: string;
    column: string;
    row: string;
    columnSpan: string;
    rowSpan: string;
    empty: string;
  };
  navMenu: { navigation: string };
  pagination: PaginationLabels;
  propertiesPanel: { title: string; empty: string };
  selectableGrid: { empty: string };
  sidebarToggle: { open: string; close: string };
  spinner: { loading: string };
  stepper: StepperLabels;
}

export const defaultLabels: Labels = {
  breadcrumb: { navigation: "Breadcrumb" },
  canvas: defaultCanvasLabels,
  commandPalette: {
    title: "Command Palette",
    placeholder: "Search commands...",
    empty: "No commands found.",
    close: "Close",
  },
  cue: { closeToast: "Close notification", confirm: "OK", cancel: "Cancel" },
  dialog: { close: "Close dialog" },
  inspectorPanel: {
    title: "Inspector",
    label: "Label",
    column: "X",
    row: "Y",
    columnSpan: "W",
    rowSpan: "H",
    empty: "No node selected",
  },
  navMenu: { navigation: "Menu" },
  pagination: {
    navigation: "Pagination",
    firstPage: "First page",
    previousPage: "Previous page",
    nextPage: "Next page",
    lastPage: "Last page",
    page: (page) => `Page ${page}`,
    pageSize: "Items per page",
    pageSizeOption: (size) => `${size} / page`,
    summary: (start, end, total) => `${start}\u2013${end} of ${total}`,
    empty: "No items",
  },
  propertiesPanel: { title: "Properties", empty: "No properties available" },
  selectableGrid: { empty: "No items" },
  sidebarToggle: { open: "Open sidebar", close: "Close sidebar" },
  spinner: { loading: "Loading" },
  stepper: {
    navigation: "Progress",
    progress: "step progress",
    completed: "Completed:",
    locked: "Locked:",
    lockedStatus: "LOCKED",
    step: "STEP",
    active: "ACTIVE",
    now: "NOW",
    start: "START",
    end: "END",
    noCurrentStep: "No current step",
    position: (step, total) => `Step ${step} of ${total}`,
    summary: (percentage, position) => `${percentage}% · ${position.toUpperCase()}`,
  },
};

/** undefinedの値は「指定なし」として扱い、元の文言を残す。 */
export function mergeLabels<T extends object>(base: T, override: Partial<T> | undefined): T {
  if (!override) return base;

  const merged = { ...base };
  for (const key of Object.keys(override) as (keyof T)[]) {
    const value = override[key];
    if (value !== undefined) merged[key] = value;
  }

  return merged;
}

export const LabelsContext = createContext<Labels>(defaultLabels);

export function useLabels(): Labels {
  return useContext(LabelsContext);
}

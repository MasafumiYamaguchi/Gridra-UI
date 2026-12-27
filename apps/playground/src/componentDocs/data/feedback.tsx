import type { ComponentDoc } from "../types";
import { alertDoc } from "./components/alert";
import { errorMessageDoc, statusIndicatorDoc } from "./components/error-status";
import { emptyStateDoc, skeletonDoc } from "./components/skeleton-empty";
import { progressDoc } from "./components/progress";
import { toastDoc } from "./components/toast";

export const feedbackDocs: ComponentDoc[] = [
  alertDoc,
  errorMessageDoc,
  emptyStateDoc,
  progressDoc,
  skeletonDoc,
  statusIndicatorDoc,
  toastDoc,
];

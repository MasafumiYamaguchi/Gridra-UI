import type { CanvasSelectionMode } from "./types.js";
import type { PointerEvent } from "react";

export function getSelectionMode(
  event: PointerEvent<HTMLElement>,
  fallbackMode: CanvasSelectionMode,
  modifierKeys?: { additive?: "Shift"; toggle?: "Meta" | "Control" },
): CanvasSelectionMode {
  if (modifierKeys?.additive === "Shift" && event.shiftKey) {
    return "additive";
  }

  if (modifierKeys?.toggle === "Meta" && event.metaKey) {
    return "toggle";
  }

  if (modifierKeys?.toggle === "Control" && event.ctrlKey) {
    return "toggle";
  }

  return fallbackMode;
}

export function mergeSelectedIds(
  mode: CanvasSelectionMode,
  currentSelectedIds: string[],
  hitSelectedIds: string[],
): string[] {
  if (mode === "replace") {
    return hitSelectedIds;
  }

  const currentSet = new Set(currentSelectedIds);

  if (mode === "additive") {
    return Array.from(new Set([...currentSelectedIds, ...hitSelectedIds]));
  }

  hitSelectedIds.forEach((id) => {
    if (currentSet.has(id)) {
      currentSet.delete(id);
    } else {
      currentSet.add(id);
    }
  });

  return currentSelectedIds
    .filter((id) => currentSet.has(id))
    .concat(
      hitSelectedIds.filter(
        (id) => currentSet.has(id) && !currentSelectedIds.includes(id),
      ),
    );
}

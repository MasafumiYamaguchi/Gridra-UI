import { useState, type ReactNode, type ButtonHTMLAttributes } from "react";
import { composeHandlers } from "../internal/composeHandlers.js";

export interface GridraStepperItem {
  id: string;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
}

export interface UseGridraStepperOptions {
  items: GridraStepperItem[];
  currentId?: string;
  defaultCurrentId?: string;
  disabled?: boolean;
  onStepChange?: (nextId: string, previousId: string) => void;
}

/** 手順の状態と前後への移動を共有し、表示・進捗文言・入力検証は利用側が担当する。 */
export function useGridraStepper({
  items,
  currentId: currentIdProp,
  defaultCurrentId,
  disabled = false,
  onStepChange,
}: UseGridraStepperOptions) {
  const [internalCurrentId, setInternalCurrentId] = useState(
    () => defaultCurrentId ?? "",
  );
  const rawCurrentId = currentIdProp ?? internalCurrentId;
  // 現在のstepは有効な手順だけが対象。指定が無効なら先頭の有効な手順へ寄せる。
  const isRawCurrentEnabled = items.some(
    (item) => item.id === rawCurrentId && !item.disabled,
  );
  const firstEnabledItem = items.find((item) => !item.disabled);
  const currentId = isRawCurrentEnabled
    ? rawCurrentId
    : (firstEnabledItem?.id ?? null);
  const currentIndex =
    currentId == null ? -1 : items.findIndex((item) => item.id === currentId);

  const positionOf = (index: number) => {
    if (index < 0) return 0;
    if (items.length === 1) return 100;

    return (index / (items.length - 1)) * 100;
  };

  const progress = positionOf(currentIndex);
  const hasCurrent = currentIndex >= 0;
  const steps = items.map((item, index) => {
    const locked = Boolean(item.disabled);
    const isBeforeCurrent = hasCurrent && index < currentIndex;
    const isAfterCurrent = !hasCurrent || index > currentIndex;
    const completed = isBeforeCurrent && !locked;
    const current = index === currentIndex;
    const pending = isAfterCurrent && !locked;
    // pendingは未到達を表す表示状態。明示的に無効化しない限り、先の手順もクリックで選べる。
    const buttonDisabled = disabled || locked || !hasCurrent;

    // 接続線などの描画用の派生値は、見た目を持つ利用側で組み立てる。
    return {
      item,
      index,
      locked,
      completed,
      current,
      pending,
      buttonDisabled,
    };
  });

  const handleStepClick = (id: string) => {
    if (
      currentId == null ||
      id === currentId ||
      !steps.some((step) => step.item.id === id && !step.buttonDisabled)
    )
      return;

    // uncontrolledでは内部状態を更新し、controlledでは親への通知だけを行う。
    if (currentIdProp === undefined) setInternalCurrentId(id);

    onStepChange?.(id, currentId);
  };

  const getStepProps = (
    id: string,
    props: ButtonHTMLAttributes<HTMLButtonElement> = {},
  ): ButtonHTMLAttributes<HTMLButtonElement> => {
    const step = steps.find((step) => step.item.id === id);

    return {
      ...props,
      type: "button",
      "aria-current": step?.current ? "step" : undefined,
      "aria-disabled": !step || step.buttonDisabled || undefined,
      onClick: composeHandlers(props.onClick, () => handleStepClick(id)),
    };
  };

  return {
    currentId,
    currentIndex,
    progress,
    steps,
    positionOf,
    handleStepClick,
    getStepProps,
  };
}

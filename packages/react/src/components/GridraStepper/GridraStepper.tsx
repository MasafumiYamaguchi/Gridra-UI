import { useGridraStepper, type GridraStepperItem } from "@gridra-ui/headless";
import { useId, type CSSProperties, type HTMLAttributes } from "react";
import { cx } from "../../internal/classNames.js";

export type { GridraStepperItem } from "@gridra-ui/headless";

export type GridraStepperOrientation = "horizontal" | "vertical";

export type GridraStepperSize = "sm" | "md" | "lg";

export type GridraStepperVariant = "cards" | "ruler" | "line" | "boxes";

export interface GridraStepperLabels {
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

const defaultLabels: GridraStepperLabels = {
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
  summary: (percentage, position) =>
    `${percentage}% · ${position.toUpperCase()}`,
};

export interface GridraStepperProps extends HTMLAttributes<HTMLElement> {
  items: GridraStepperItem[];
  currentId?: string;
  defaultCurrentId?: string;
  onStepChange?: (nextId: string, previousId: string) => void;
  orientation?: GridraStepperOrientation;
  size?: GridraStepperSize;
  variant?: GridraStepperVariant;
  disabled?: boolean;
  labels?: Partial<GridraStepperLabels>;
}

function CheckMark() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="12"
      height="12"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d="m3 8 3 3 7-7" />
    </svg>
  );
}

type GridraStepperConnectorState = "completed" | "current" | "pending" | "locked";

function getConnectorState({
  traversed,
  current,
  pending,
}: {
  traversed: boolean;
  current: boolean;
  pending: boolean;
}): GridraStepperConnectorState {
  if (traversed) return "completed";
  if (current) return "current";
  if (pending) return "pending";

  return "locked";
}

export function GridraStepper({
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  className,
  currentId: currentIdProp,
  defaultCurrentId,
  disabled = false,
  items,
  labels,
  onStepChange,
  orientation = "horizontal",
  size = "md",
  style,
  variant = "boxes",
  ...props
}: GridraStepperProps) {
  const text = { ...defaultLabels, ...labels };
  const navLabel = ariaLabel ?? text.navigation;
  const progressLabelId = useId();
  const { currentIndex, progress, steps, positionOf, getStepProps } =
    useGridraStepper({
      items,
      currentId: currentIdProp,
      defaultCurrentId,
      disabled,
      onStepChange,
    });
  const positionText =
    currentIndex < 0
      ? text.noCurrentStep
      : text.position(currentIndex + 1, items.length);
  const rootClassName = cx(
    "gridra-stepper",
    `gridra-stepper--${orientation}`,
    `gridra-stepper--${size}`,
    `gridra-stepper--${variant}`,
    disabled && "gridra-stepper--disabled",
    className,
  );
  const rootStyle = {
    ...style,
    "--gridra-stepper-count": Math.max(1, items.length),
    "--gridra-stepper-progress": `${progress}%`,
    "--gridra-stepper-tick-gap": `${100 / Math.max(1, (items.length - 1) * 14)}%`,
  } as CSSProperties;

  // 状態表示は locked > completed > current の優先順で決める。current の文言だけ variant で変える。
  const renderStatus = ({
    locked,
    completed,
    current,
  }: {
    locked: boolean;
    completed: boolean;
    current: boolean;
  }) => {
    if (locked) return text.lockedStatus;
    if (completed) return <CheckMark />;
    if (current) return variant === "cards" ? text.active : text.now;

    return null;
  };

  return (
    <nav
      {...props}
      aria-label={navLabel}
      aria-labelledby={ariaLabelledBy}
      className={rootClassName}
      style={rootStyle}
    >
      <ol className="gridra-stepper__list">
        {steps.map(
          ({
            item,
            index,
            locked,
            completed,
            current,
            pending,
            buttonDisabled,
          }) => {
            // 接続線は現在位置までの区間を塗るため、開始側が locked でも通過済みとして扱う。
            const traversed = index < currentIndex;
            const connectorState = getConnectorState({
              traversed,
              current,
              pending,
            });
            const stateClasses = [
              completed && "completed",
              current && "current",
              pending && "pending",
              locked && "locked",
              buttonDisabled && "disabled",
            ];
            const itemClassName = cx(
              "gridra-stepper__item",
              ...stateClasses.map((state) => state && `gridra-stepper__item--${state}`),
              traversed && "gridra-stepper__item--traversed",
            );
            const buttonClassName = cx(
              "gridra-stepper__button",
              ...stateClasses.map((state) => state && `gridra-stepper__button--${state}`),
            );
            const number = String(index + 1).padStart(2, "0");

            return (
              <li key={item.id} className={itemClassName}>
                <button {...getStepProps(item.id)} className={buttonClassName}>
                  {completed && (
                    <span className="gridra-stepper__sr-only">
                      {text.completed}{" "}
                    </span>
                  )}
                  {locked && (
                    <span className="gridra-stepper__sr-only">
                      {text.locked}{" "}
                    </span>
                  )}
                  <span className="gridra-stepper__sr-only">{index + 1} </span>
                  {variant === "boxes" ? (
                    <span className="gridra-stepper__marker" aria-hidden="true">
                      {completed ? <CheckMark /> : index + 1}
                    </span>
                  ) : (
                    <span className="gridra-stepper__meta" aria-hidden="true">
                      <span className="gridra-stepper__marker">
                        {variant === "cards"
                          ? `${text.step} ${number}`
                          : number}
                      </span>
                      <span className="gridra-stepper__status">
                        {renderStatus({ locked, completed, current })}
                      </span>
                    </span>
                  )}
                  <span className="gridra-stepper__content">
                    <span className="gridra-stepper__label">{item.label}</span>
                    {item.description != null &&
                      item.description !== "" &&
                      typeof item.description !== "boolean" && (
                        <span className="gridra-stepper__description">
                          {item.description}
                        </span>
                      )}
                  </span>
                </button>
                {index < items.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={cx(
                      "gridra-stepper__connector",
                      `gridra-stepper__connector--${connectorState}`,
                      buttonDisabled && "gridra-stepper__connector--disabled",
                    )}
                  />
                )}
              </li>
            );
          },
        )}
      </ol>
      {variant === "ruler" && items.length > 0 && (
        <>
          <span id={progressLabelId} hidden>
            {text.progress}
          </span>
          <div
            className="gridra-stepper__ruler"
            role="progressbar"
            aria-labelledby={
              ariaLabelledBy
                ? `${ariaLabelledBy} ${progressLabelId}`
                : undefined
            }
            aria-label={`${navLabel} ${text.progress}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
            aria-valuetext={positionText}
          >
            <span className="gridra-stepper__ruler-track" aria-hidden="true" />
            {steps.map(({ item, index }) => (
              <span
                key={item.id}
                className={`gridra-stepper__ruler-tick${index <= currentIndex ? " gridra-stepper__ruler-tick--reached" : ""}`}
                aria-hidden="true"
                style={{
                  [orientation === "horizontal" ? "left" : "top"]:
                    `${positionOf(index)}%`,
                }}
              />
            ))}
            {currentIndex >= 0 && (
              <span
                className="gridra-stepper__ruler-thumb"
                aria-hidden="true"
              />
            )}
          </div>
          {orientation === "horizontal" && (
            <div className="gridra-stepper__summary" aria-hidden="true">
              <span>{text.start}</span>
              <span>{text.summary(Math.round(progress), positionText)}</span>
              <span>{text.end}</span>
            </div>
          )}
        </>
      )}
    </nav>
  );
}

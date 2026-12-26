import { useToastQueue, ToastContext } from "@gridra-ui/headless";
import { cx } from "../../internal/classNames.js";
import type { ThemeName } from "../../theme.js";
import { createPortal } from "react-dom";
import type { ReactNode } from "react";
import { usePortalTheme } from "../../internal/portalTheme.js";

type ToastPosition = "top" | "bottom";

// packages/theme/src/base.css の .gridra-toast--exiting にある gridra-toast-out / gridra-toast-out-top の
// アニメーション時間 (150ms) と揃え、退出アニメーションの完了後に次の Toast へ進める。
const EXIT_ANIMATION_DURATION = 150;

export type {
  ToastOptions,
  ToastContextValue,
} from "@gridra-ui/headless";

export { useToast } from "@gridra-ui/headless";

export interface CueProviderProps {
  children: ReactNode;
  position?: ToastPosition;
  theme?: ThemeName;
}

export function CueProvider({
  children,
  position = "bottom",
  theme,
}: CueProviderProps) {
  const { currentToast, exiting, show } = useToastQueue({
    exitDuration: EXIT_ANIMATION_DURATION,
  });
  const portalTheme = usePortalTheme(
    undefined,
    theme,
    currentToast !== null,
  );
  const viewportClassName = cx(
    "gridra-portal-root",
    "gridra-toast__portal",
    portalTheme.className,
    "gridra-toast__viewport",
    position === "top" && "gridra-toast__viewport--top",
  );

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      {/* アプリのレイアウトに影響させないため、表示中のToastだけをbody直下へPortalする。 */}
      {currentToast &&
        createPortal(
          <div className={viewportClassName} style={portalTheme.style}>
            <div
              className={cx("gridra-toast", exiting && "gridra-toast--exiting", currentToast.options.className)}
              role={currentToast.options.role}
            >
              {currentToast.message}
            </div>
          </div>,
          document.body,
        )}
    </ToastContext.Provider>
  );
}

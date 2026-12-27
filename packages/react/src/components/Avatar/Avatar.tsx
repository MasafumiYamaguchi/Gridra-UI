import { getAvatar } from "@gridra-ui/headless";
import { forwardRef, type CSSProperties, type HTMLAttributes } from "react";
import { cx } from "../../internal/classNames.js";

type AvatarSize = "sm" | "md" | "lg" | number | string;

type AvatarShape = "square" | "rounded" | "circle";

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  alt?: string;
  fallback?: string;
  monochrome?: boolean;
  shape?: AvatarShape;
  src?: string;
  size?: AvatarSize;
}

export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar({
  alt = "",
  className,
  fallback,
  monochrome = false,
  shape = "square",
  size = "md",
  src,
  style,
  ...props
}, ref) {
  const avatarClassName = cx(
    "gridra-avatar",
    `gridra-avatar--${shape}`,
    typeof size === "string" && isPresetSize(size)
      ? `gridra-avatar--${size}`
      : null,
    monochrome ? "gridra-avatar--monochrome" : null,
    className,
  );
  const avatarStyle = {
    ...style,
    ...getCustomSizeStyle(size),
  } as CSSProperties;
  const avatar = getAvatar({ src, alt, fallback });

  return (
    <span
      className={avatarClassName}
      style={avatarStyle}
      {...avatar.rootProps}
      {...props}
      ref={ref}
    >
      {avatar.hasImage ? (
        <img {...avatar.imageProps} className="gridra-avatar__image" />
      ) : (
        <span className="gridra-avatar__fallback" {...avatar.fallbackProps}>
          {avatar.fallbackText}
        </span>
      )}
    </span>
  );
});

function isPresetSize(size: string): size is "sm" | "md" | "lg" {
  return size === "sm" || size === "md" || size === "lg";
}

// プリセット以外のサイズはCSS変数に逃がし、classの組み合わせ数を増やさない。
function getCustomSizeStyle(size: AvatarSize): CSSProperties | undefined {
  if (typeof size === "string" && isPresetSize(size)) {
    return undefined;
  }

  const normalizedSize = typeof size === "number" ? `${size}px` : size;

  return {
    "--gridra-avatar-size": normalizedSize,
  } as CSSProperties;
}

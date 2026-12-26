import type { HTMLAttributes } from "react";
import { cx } from "../../internal/classNames.js";
import { SnapGuide, type SnapGuideProps } from "./SnapGuide.js";

export interface SnapGuidesProps extends HTMLAttributes<HTMLDivElement> {
  guides: SnapGuideProps[];
}

export function SnapGuides({
  className,
  guides,
  ...props
}: SnapGuidesProps) {
  const snapGuidesClassName = cx("gridra-snap-guides", className);

  return (
    <div className={snapGuidesClassName} {...props}>
      {/* 単一ガイドへpropsを委譲し、複数のスナップ候補を同じレイヤーに重ねる。 */}
      {guides.map((guide, index) => (
        <SnapGuide
          key={`${guide.orientation ?? "vertical"}-${guide.position ?? "placement"}-${guide.start ?? 0}-${guide.end ?? "full"}-${index}`}
          {...guide}
        />
      ))}
    </div>
  );
}

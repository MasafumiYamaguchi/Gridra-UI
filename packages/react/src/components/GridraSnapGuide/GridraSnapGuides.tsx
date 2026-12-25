import type { HTMLAttributes } from "react";
import { cx } from "../../internal/classNames.js";
import { GridraSnapGuide, type GridraSnapGuideProps } from "./GridraSnapGuide.js";

export interface GridraSnapGuidesProps extends HTMLAttributes<HTMLDivElement> {
  guides: GridraSnapGuideProps[];
}

export function GridraSnapGuides({
  className,
  guides,
  ...props
}: GridraSnapGuidesProps) {
  const snapGuidesClassName = cx("gridra-snap-guides", className);

  return (
    <div className={snapGuidesClassName} {...props}>
      {/* 単一ガイドへpropsを委譲し、複数のスナップ候補を同じレイヤーに重ねる。 */}
      {guides.map((guide, index) => (
        <GridraSnapGuide
          key={`${guide.orientation ?? "vertical"}-${guide.position ?? "placement"}-${guide.start ?? 0}-${guide.end ?? "full"}-${index}`}
          {...guide}
        />
      ))}
    </div>
  );
}

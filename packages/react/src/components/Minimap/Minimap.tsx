import {
  getMinimap,
  type MinimapNode,
  type MinimapViewport,
} from "@gridra-ui/core";
import type { CSSProperties, HTMLAttributes } from "react";
import { cx } from "../../internal/classNames.js";

export type { MinimapNode, MinimapViewport };

export interface MinimapProps extends HTMLAttributes<HTMLDivElement> {
  gridColumns?: number;
  gridRows?: number;
  nodes?: MinimapNode[];
  selectedIds?: string[];
  viewport?: MinimapViewport;
  showViewport?: boolean;
}

export function Minimap({
  className,
  gridColumns = 12,
  gridRows = 6,
  nodes = [],
  selectedIds = [],
  showViewport = true,
  style,
  viewport,
  ...props
}: MinimapProps) {
  const minimap = getMinimap({
    gridColumns,
    gridRows,
    nodes,
    selectedIds,
    viewport,
  });
  const { safeColumns, safeRows } = minimap;

  return (
    <div
      className={cx("gridra-minimap", className)}
      style={
        {
          ...style,
          "--gridra-minimap-columns": safeColumns.toString(),
          "--gridra-minimap-rows": safeRows.toString(),
        } as CSSProperties
      }
      {...props}
    >
      <div className="gridra-minimap__surface" aria-hidden="true">
        {minimap.nodes.map((node) => {
          return (
            <div
              key={node.id}
              className={cx("gridra-minimap__node", node.selected && "gridra-minimap__node--selected")}
              data-gridra-minimap-node-id={node.id}
              style={{
                // 1始まりのグリッド座標を、ミニマップ内の割合へ変換する。
                left: `${node.rect.left}%`,
                top: `${node.rect.top}%`,
                width: `${node.rect.width}%`,
                height: `${node.rect.height}%`,
              }}
            />
          );
        })}
        {showViewport && minimap.viewport ? (
          <div
            className="gridra-minimap__viewport"
            style={{
              // viewportもグリッドの範囲内へ制限してから割合へ変換する。
              left: `${minimap.viewport.left}%`,
              top: `${minimap.viewport.top}%`,
              width: `${minimap.viewport.width}%`,
              height: `${minimap.viewport.height}%`,
            }}
          />
        ) : null}
      </div>
    </div>
  );
}

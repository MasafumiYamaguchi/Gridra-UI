export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Rect extends Point, Size {}

export type Orientation = "vertical" | "horizontal";

export type Side = "top" | "right" | "bottom" | "left";

export type Tone =
  | "neutral"
  | "accent"
  | "info"
  | "success"
  | "warning"
  | "danger";

export type ComponentSize = "sm" | "md" | "lg";

// Nodeのネイティブ ESM でも読み込めるよう、相対importには拡張子を付ける。
export * from "./cell.js";
export * from "./minimap.js";

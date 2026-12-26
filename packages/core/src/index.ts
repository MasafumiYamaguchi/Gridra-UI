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

// Nodeのネイティブ ESM でも読み込めるよう、相対importには拡張子を付ける。
export * from "./cell.js";
export * from "./minimap.js";

import type { Cell, CanvasLabels } from "./types.js";

const count = (value: number | undefined, unit: string) =>
  `${value ?? 1} ${unit}${(value ?? 1) === 1 ? "" : "s"}`;
const position = ({ column, row }: Cell) => `column ${column}, row ${row}`;
const size = ({ columnSpan, rowSpan }: Cell) =>
  `${count(columnSpan, "column")} by ${count(rowSpan, "row")}`;

export const defaultCanvasLabels: CanvasLabels = {
  move: "Move",
  resize: "Resize",
  input: "Input",
  output: "Output",
  moving: (cell) =>
    `Moving from ${position(cell)}. Use the arrow keys or press a destination. Enter to confirm, Escape to cancel.`,
  resizing: (cell) =>
    `Resizing from ${size(cell)}. Use the arrow keys or press a new corner. Enter to confirm, Escape to cancel.`,
  connecting:
    "Connecting. Use the arrow keys to choose an end point. Enter to connect, Escape to cancel.",
  position: (cell) => `Column ${cell.column}, row ${cell.row}`,
  size,
  moved: (cell) => `Moved to ${position(cell)}`,
  resized: (cell) => `Resized to ${size(cell)}`,
  connected: "Connected",
  disconnected: "Disconnected",
  alreadyConnected: "Already connected. Press Delete to disconnect.",
  cannotConnect: "Cannot connect here",
  canceled: "Canceled",
};

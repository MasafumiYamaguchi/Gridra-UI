import type { Point } from "@gridra-ui/core";
import type { Cell } from "./types.js";
import type { ConnectionHandleKind } from "./types.js";

type PointerState = { pointerId: number; origin: Point; point: Point };
export type Operation = PointerState & (
  | { type: "range" }
  | { type: "drag" | "resize"; id: string; cell: Cell }
  | { type: "connect"; id: string; kind: ConnectionHandleKind }
);

export type OperationRequest =
  | { type: "range" }
  | { type: "drag" | "resize"; id: string }
  | { type: "connect"; id: string; kind: ConnectionHandleKind };

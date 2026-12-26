import type { ConnectionHandleKind } from "./types.js";
import type { CanvasConnection } from "./types.js";

export function createNodeConnection(
  originId: string,
  originKind: ConnectionHandleKind,
  targetId: string,
  targetKind: ConnectionHandleKind,
): CanvasConnection | null {
  if (originId === targetId || originKind === targetKind) {
    return null;
  }

  if (originKind === "output" && targetKind === "input") {
    return { sourceId: originId, targetId };
  }

  return { sourceId: targetId, targetId: originId };
}

export function connectionsEqual(first: CanvasConnection, second: CanvasConnection): boolean {
  return first.sourceId === second.sourceId && first.targetId === second.targetId;
}

export function hasConnection(connections: CanvasConnection[], next: CanvasConnection): boolean {
  return connections.some((connection) => connectionsEqual(connection, next));
}

export function getConnectionKey(connection: CanvasConnection): string {
  return JSON.stringify([connection.sourceId, connection.targetId]);
}

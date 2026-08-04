import type { Edge, Node } from "../types.js";

export type GraphEvent =
  | { type: "node:added"; node: Node }
  | { type: "node:updated"; node: Node }
  | { type: "node:deleted"; id: string }
  | { type: "edge:added"; edge: Edge }
  | { type: "edge:updated"; edge: Edge }
  | { type: "edge:deleted"; id: string };

export interface GraphObserver {
  handle(event: GraphEvent): void;
}

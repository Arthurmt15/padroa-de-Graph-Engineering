import fs from "node:fs";
import path from "node:path";
import type { Edge, Node } from "../types.js";

export interface GraphState {
  nodes: Node[];
  edges: Edge[];
}

export interface GraphStorage {
  load(): GraphState;
  save(state: GraphState): void;
}

export class InMemoryStorage implements GraphStorage {
  private state: GraphState = { nodes: [], edges: [] };

  load(): GraphState {
    return this.state;
  }

  save(state: GraphState): void {
    this.state = { nodes: [...state.nodes], edges: [...state.edges] };
  }
}

export class JsonFileStorage implements GraphStorage {
  constructor(private readonly filePath: string) {}

  load(): GraphState {
    try {
      return JSON.parse(fs.readFileSync(this.filePath, "utf8")) as GraphState;
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
      return { nodes: [], edges: [] };
    }
  }

  save(state: GraphState): void {
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    fs.writeFileSync(this.filePath, JSON.stringify(state, null, 2));
  }
}

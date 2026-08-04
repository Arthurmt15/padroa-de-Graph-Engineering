import { EdgeBuilder } from "./builders/edgeBuilder.js";
import { NodeBuilder } from "./builders/nodeBuilder.js";
import type { GraphEvent, GraphObserver } from "./observers/graphObserver.js";
import type { GraphState, GraphStorage } from "./storage/graphStorage.js";
import { InMemoryStorage } from "./storage/graphStorage.js";
import type { Edge, Node, Properties } from "./types.js";

export interface GraphRepository {
  addNode(input: { label: string; properties?: Properties }): Node;
  getNode(id: string): Node | null;
  getNodes(): Node[];
  updateNode(id: string, input: { label?: string; properties?: Properties }): Node | null;
  deleteNode(id: string): boolean;
  addEdge(input: {
    source: string;
    target: string;
    label?: string;
    properties?: Properties;
  }): Edge | null;
  getEdge(id: string): Edge | null;
  getEdges(): Edge[];
  getEdgesOfNode(id: string): Edge[];
  updateEdge(id: string, input: { label?: string; properties?: Properties }): Edge | null;
  deleteEdge(id: string): boolean;
  neighbors(id: string): Node[];
}

export class Graph implements GraphRepository {
  protected nodes = new Map<string, Node>();
  protected edges = new Map<string, Edge>();
  private readonly observers = new Set<GraphObserver>();

  constructor(private readonly storage: GraphStorage = new InMemoryStorage()) {
    const state = this.storage.load();
    for (const node of state.nodes) this.nodes.set(node.id, node);
    for (const edge of state.edges) this.edges.set(edge.id, edge);
  }

  subscribe(observer: GraphObserver): () => void {
    this.observers.add(observer);
    return () => {
      this.observers.delete(observer);
    };
  }

  private notify(event: GraphEvent): void {
    for (const observer of this.observers) observer.handle(event);
  }

  getState(): GraphState {
    return { nodes: this.getNodes(), edges: this.getEdges() };
  }

  addNode({ label, properties = {} }: { label: string; properties?: Properties }): Node {
    const node = NodeBuilder.create().withLabel(label).withProperties(properties).build();
    this.nodes.set(node.id, node);
    this.notify({ type: "node:added", node });
    return node;
  }

  getNode(id: string): Node | null {
    return this.nodes.get(id) ?? null;
  }

  getNodes(): Node[] {
    return Array.from(this.nodes.values());
  }

  updateNode(
    id: string,
    { label, properties }: { label?: string; properties?: Properties },
  ): Node | null {
    const node = this.nodes.get(id);
    if (!node) return null;
    if (label !== undefined) node.label = label;
    if (properties !== undefined) node.properties = { ...node.properties, ...properties };
    this.notify({ type: "node:updated", node });
    return node;
  }

  deleteNode(id: string): boolean {
    if (!this.nodes.delete(id)) return false;
    for (const [edgeId, edge] of this.edges) {
      if (edge.source === id || edge.target === id) {
        this.edges.delete(edgeId);
        this.notify({ type: "edge:deleted", id: edgeId });
      }
    }
    this.notify({ type: "node:deleted", id });
    return true;
  }

  addEdge({
    source,
    target,
    label = "RELATES_TO",
    properties = {},
  }: {
    source: string;
    target: string;
    label?: string;
    properties?: Properties;
  }): Edge | null {
    if (!this.nodes.has(source) || !this.nodes.has(target)) return null;
    const edge = EdgeBuilder.create()
      .withSource(source)
      .withTarget(target)
      .withLabel(label)
      .withProperties(properties)
      .build();
    this.edges.set(edge.id, edge);
    this.notify({ type: "edge:added", edge });
    return edge;
  }

  getEdge(id: string): Edge | null {
    return this.edges.get(id) ?? null;
  }

  getEdges(): Edge[] {
    return Array.from(this.edges.values());
  }

  getEdgesOfNode(id: string): Edge[] {
    return Array.from(this.edges.values()).filter(
      (edge) => edge.source === id || edge.target === id,
    );
  }

  updateEdge(
    id: string,
    { label, properties }: { label?: string; properties?: Properties },
  ): Edge | null {
    const edge = this.edges.get(id);
    if (!edge) return null;
    if (label !== undefined) edge.label = label;
    if (properties !== undefined) edge.properties = { ...edge.properties, ...properties };
    this.notify({ type: "edge:updated", edge });
    return edge;
  }

  deleteEdge(id: string): boolean {
    if (!this.edges.delete(id)) return false;
    this.notify({ type: "edge:deleted", id });
    return true;
  }

  neighbors(id: string): Node[] {
    return Array.from(this.edges.values())
      .filter((edge) => edge.source === id || edge.target === id)
      .map((edge) => this.nodes.get(edge.source === id ? edge.target : edge.source))
      .filter((node): node is Node => node !== undefined);
  }
}

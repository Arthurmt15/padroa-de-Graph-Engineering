import type { GraphRepository } from "../graph.js";
import type { Edge, Node, Paginated } from "../types.js";
import { paginationSchema } from "../validation/schemas.js";
import { EdgeCrudService } from "./edgeCrudService.js";
import { NodeCrudService } from "./nodeCrudService.js";

export class GraphService {
  private readonly nodes: NodeCrudService;
  private readonly edges: EdgeCrudService;

  constructor(private readonly repo: GraphRepository) {
    this.nodes = new NodeCrudService(repo);
    this.edges = new EdgeCrudService(repo);
  }

  createNode(input: unknown): Node {
    return this.nodes.create(input);
  }

  getNode(id: string): Node {
    return this.nodes.get(id);
  }

  getNodeDetails(id: string): Node & { edges: Edge[] } {
    return { ...this.nodes.get(id), edges: this.repo.getEdgesOfNode(id) };
  }

  getNeighbors(id: string): Node[] {
    this.nodes.get(id);
    return this.repo.neighbors(id);
  }

  listNodes(input: unknown): Paginated<Node> {
    return this.paginate(this.repo.getNodes(), input);
  }

  updateNode(id: string, input: unknown): Node {
    return this.nodes.update(id, input);
  }

  deleteNode(id: string): void {
    this.nodes.delete(id);
  }

  createEdge(input: unknown): Edge {
    return this.edges.create(input);
  }

  getEdge(id: string): Edge {
    return this.edges.get(id);
  }

  listEdges(input: unknown): Paginated<Edge> {
    return this.paginate(this.repo.getEdges(), input);
  }

  updateEdge(id: string, input: unknown): Edge {
    return this.edges.update(id, input);
  }

  deleteEdge(id: string): void {
    this.edges.delete(id);
  }

  private paginate<T>(items: T[], input: unknown): Paginated<T> {
    const { limit, offset } = paginationSchema.parse(input);
    return {
      data: items.slice(offset, offset + limit),
      total: items.length,
      limit,
      offset,
    };
  }
}

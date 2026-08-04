import type { GraphRepository } from "../graph.js";
import type { Edge } from "../types.js";
import { createEdgeSchema, updateEdgeSchema } from "../validation/schemas.js";
import { CrudService } from "./crudService.js";

type CreateEdgeInput = {
  source: string;
  target: string;
  label: string;
  properties?: Record<string, unknown>;
};
type UpdateEdgeInput = { label?: string; properties?: Record<string, unknown> };

export class EdgeCrudService extends CrudService<Edge, CreateEdgeInput, UpdateEdgeInput> {
  protected readonly notFoundMessage = "aresta não encontrada";
  protected readonly createErrorMessage = "source ou target não existem";

  constructor(private readonly repo: GraphRepository) {
    super();
  }

  protected validateCreate(input: unknown): CreateEdgeInput {
    return createEdgeSchema.parse(input);
  }

  protected validateUpdate(input: unknown): UpdateEdgeInput {
    return updateEdgeSchema.parse(input);
  }

  protected createEntity(input: CreateEdgeInput): Edge | null {
    return this.repo.addEdge(input);
  }

  protected getEntity(id: string): Edge | null {
    return this.repo.getEdge(id);
  }

  protected updateEntity(id: string, input: UpdateEdgeInput): Edge | null {
    return this.repo.updateEdge(id, input);
  }

  protected deleteEntity(id: string): boolean {
    return this.repo.deleteEdge(id);
  }
}

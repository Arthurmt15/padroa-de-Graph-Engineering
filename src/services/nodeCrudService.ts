import type { GraphRepository } from "../graph.js";
import type { Node } from "../types.js";
import { createNodeSchema, updateNodeSchema } from "../validation/schemas.js";
import { CrudService } from "./crudService.js";

type CreateNodeInput = { label: string; properties?: Record<string, unknown> };
type UpdateNodeInput = { label?: string; properties?: Record<string, unknown> };

export class NodeCrudService extends CrudService<Node, CreateNodeInput, UpdateNodeInput> {
  protected readonly notFoundMessage = "nó não encontrado";
  protected readonly createErrorMessage = "não foi possível criar o nó";

  constructor(private readonly repo: GraphRepository) {
    super();
  }

  protected validateCreate(input: unknown): CreateNodeInput {
    return createNodeSchema.parse(input);
  }

  protected validateUpdate(input: unknown): UpdateNodeInput {
    return updateNodeSchema.parse(input);
  }

  protected createEntity(input: CreateNodeInput): Node | null {
    return this.repo.addNode(input);
  }

  protected getEntity(id: string): Node | null {
    return this.repo.getNode(id);
  }

  protected updateEntity(id: string, input: UpdateNodeInput): Node | null {
    return this.repo.updateNode(id, input);
  }

  protected deleteEntity(id: string): boolean {
    return this.repo.deleteNode(id);
  }
}

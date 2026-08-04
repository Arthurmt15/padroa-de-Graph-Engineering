import { AppError } from "../errors.js";

export abstract class CrudService<TEntity, TCreateInput, TUpdateInput> {
  protected abstract readonly notFoundMessage: string;
  protected abstract readonly createErrorMessage: string;

  protected abstract validateCreate(input: unknown): TCreateInput;
  protected abstract validateUpdate(input: unknown): TUpdateInput;
  protected abstract createEntity(input: TCreateInput): TEntity | null;
  protected abstract getEntity(id: string): TEntity | null;
  protected abstract updateEntity(id: string, input: TUpdateInput): TEntity | null;
  protected abstract deleteEntity(id: string): boolean;

  create(input: unknown): TEntity {
    const data = this.validateCreate(input);
    const entity = this.createEntity(data);
    if (!entity) throw new AppError(400, this.createErrorMessage);
    return entity;
  }

  get(id: string): TEntity {
    const entity = this.getEntity(id);
    if (!entity) throw new AppError(404, this.notFoundMessage);
    return entity;
  }

  update(id: string, input: unknown): TEntity {
    const data = this.validateUpdate(input);
    const entity = this.updateEntity(id, data);
    if (!entity) throw new AppError(404, this.notFoundMessage);
    return entity;
  }

  delete(id: string): void {
    if (!this.deleteEntity(id)) throw new AppError(404, this.notFoundMessage);
  }
}

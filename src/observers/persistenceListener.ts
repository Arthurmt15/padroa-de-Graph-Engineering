import type { GraphEvent, GraphObserver } from "./graphObserver.js";
import type { GraphState, GraphStorage } from "../storage/graphStorage.js";

export class PersistenceListener implements GraphObserver {
  constructor(
    private readonly storage: GraphStorage,
    private readonly getState: () => GraphState,
  ) {}

  handle(_event: GraphEvent): void {
    this.storage.save(this.getState());
  }
}

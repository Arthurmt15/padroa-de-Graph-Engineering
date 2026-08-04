import { describe, expect, it } from "vitest";
import { EdgeBuilder } from "../src/builders/edgeBuilder.js";
import { NodeBuilder } from "../src/builders/nodeBuilder.js";
import { Graph } from "../src/graph.js";
import { PersistenceListener } from "../src/observers/persistenceListener.js";
import { InMemoryStorage, JsonFileStorage } from "../src/storage/graphStorage.js";

describe("Builder", () => {
  it("NodeBuilder constrói um nó com propriedades", () => {
    const node = NodeBuilder.create()
      .withLabel("Pessoa")
      .withProperty("nome", "Arthur")
      .withProperty("idade", 30)
      .build();

    expect(node.label).toBe("Pessoa");
    expect(node.properties).toEqual({ nome: "Arthur", idade: 30 });
    expect(node.id).toBeDefined();
  });

  it("EdgeBuilder constrói uma aresta com label padrão", () => {
    const edge = EdgeBuilder.create().withSource("a").withTarget("b").build();

    expect(edge.source).toBe("a");
    expect(edge.target).toBe("b");
    expect(edge.label).toBe("RELATES_TO");
  });
});

describe("Observer", () => {
  it("notifica observadores de mutações e permite cancelar assinatura", () => {
    const events: string[] = [];
    const graph = new Graph();
    const unsubscribe = graph.subscribe({ handle: (event) => events.push(event.type) });

    const a = graph.addNode({ label: "A" });
    const b = graph.addNode({ label: "B" });
    graph.addEdge({ source: a.id, target: b.id });
    graph.updateNode(a.id, { label: "B" });
    graph.deleteNode(a.id);

    expect(events).toEqual([
      "node:added",
      "node:added",
      "edge:added",
      "node:updated",
      "edge:deleted",
      "node:deleted",
    ]);

    unsubscribe();
    graph.addNode({ label: "C" });
    expect(events).toHaveLength(6);
  });

  it("dispara eventos de deleção em cascata", () => {
    const events: string[] = [];
    const graph = new Graph();
    graph.subscribe({ handle: (event) => events.push(event.type) });

    const a = graph.addNode({ label: "A" });
    const b = graph.addNode({ label: "B" });
    graph.addEdge({ source: a.id, target: b.id });
    graph.deleteNode(a.id);

    expect(events).toEqual(["node:added", "node:added", "edge:added", "edge:deleted", "node:deleted"]);
  });
});

describe("Strategy", () => {
  it("InMemoryStorage mantém o estado entre recargas", () => {
    const storage = new InMemoryStorage();
    const graph = new Graph(storage);
    graph.subscribe(new PersistenceListener(storage, () => graph.getState()));

    graph.addNode({ label: "A" });

    const reloaded = new Graph(storage);
    expect(reloaded.getNodes()).toHaveLength(1);
    expect(reloaded.getNodes()[0]?.label).toBe("A");
  });

  it("JsonFileStorage não persiste quando não há listener", () => {
    const graph = new Graph(new JsonFileStorage("inexistente.json"));
    graph.addNode({ label: "A" });
    expect(graph.getNodes()).toHaveLength(1);
  });
});

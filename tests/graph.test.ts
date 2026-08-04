import { describe, expect, it } from "vitest";
import { Graph } from "../src/graph.js";

describe("Graph", () => {
  it("cria e recupera um nó", () => {
    const graph = new Graph();
    const node = graph.addNode({ label: "Pessoa", properties: { nome: "Arthur" } });
    expect(graph.getNode(node.id)).toEqual(node);
    expect(graph.getNode("inexistente")).toBeNull();
  });

  it("atualiza label e mescla propriedades", () => {
    const graph = new Graph();
    const node = graph.addNode({ label: "Pessoa", properties: { a: 1 } });
    graph.updateNode(node.id, { label: "Cliente", properties: { b: 2 } });
    expect(graph.getNode(node.id)).toMatchObject({
      label: "Cliente",
      properties: { a: 1, b: 2 },
    });
  });

  it("deleta arestas em cascata ao remover um nó", () => {
    const graph = new Graph();
    const a = graph.addNode({ label: "A" });
    const b = graph.addNode({ label: "B" });
    const edge = graph.addEdge({ source: a.id, target: b.id, label: "LIGA" });
    expect(edge).not.toBeNull();
    expect(graph.getEdges()).toHaveLength(1);

    graph.deleteNode(a.id);

    expect(graph.getNode(a.id)).toBeNull();
    expect(graph.getEdge(edge!.id)).toBeNull();
    expect(graph.getEdges()).toHaveLength(0);
  });

  it("retorna os vizinhos de um nó", () => {
    const graph = new Graph();
    const a = graph.addNode({ label: "A" });
    const b = graph.addNode({ label: "B" });
    const c = graph.addNode({ label: "C" });
    graph.addEdge({ source: a.id, target: b.id, label: "LIGA" });
    graph.addEdge({ source: c.id, target: a.id, label: "LIGA" });

    const neighborIds = graph.neighbors(a.id).map((node) => node.id);
    expect(neighborIds).toContain(b.id);
    expect(neighborIds).toContain(c.id);
    expect(neighborIds).toHaveLength(2);
  });

  it("rejeita aresta com nó inexistente", () => {
    const graph = new Graph();
    const a = graph.addNode({ label: "A" });
    expect(graph.addEdge({ source: a.id, target: "inexistente" })).toBeNull();
    expect(graph.addEdge({ source: "x", target: "y" })).toBeNull();
  });

  it("atualiza e deleta arestas", () => {
    const graph = new Graph();
    const a = graph.addNode({ label: "A" });
    const b = graph.addNode({ label: "B" });
    const edge = graph.addEdge({ source: a.id, target: b.id, label: "RELATES_TO" })!;

    graph.updateEdge(edge.id, { label: "TRABALHA_EM" });
    expect(graph.getEdge(edge.id)?.label).toBe("TRABALHA_EM");

    graph.deleteEdge(edge.id);
    expect(graph.getEdge(edge.id)).toBeNull();
  });
});

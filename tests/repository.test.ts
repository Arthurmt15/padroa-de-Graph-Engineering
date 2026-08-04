import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { Graph } from "../src/graph.js";
import { PersistenceListener } from "../src/observers/persistenceListener.js";
import { JsonFileStorage } from "../src/storage/graphStorage.js";

const tempFiles: string[] = [];

function makeTempFile() {
  const file = path.join(os.tmpdir(), `graph-test-${crypto.randomUUID()}.json`);
  tempFiles.push(file);
  return file;
}

function makeJsonRepository(file: string) {
  const storage = new JsonFileStorage(file);
  const graph = new Graph(storage);
  graph.subscribe(new PersistenceListener(storage, () => graph.getState()));
  return graph;
}

afterEach(() => {
  for (const file of tempFiles.splice(0)) {
    fs.rmSync(file, { force: true });
  }
});

describe("Graph com armazenamento em arquivo JSON (Strategy + Observer)", () => {
  it("persiste e recarrega nós e arestas", () => {
    const file = makeTempFile();
    const repo = makeJsonRepository(file);
    const a = repo.addNode({ label: "A" });
    const b = repo.addNode({ label: "B" });
    const edge = repo.addEdge({ source: a.id, target: b.id, label: "LIGA" });

    const reloaded = makeJsonRepository(file);
    expect(reloaded.getNodes()).toHaveLength(2);
    expect(reloaded.getEdge(edge!.id)?.label).toBe("LIGA");
    expect(reloaded.getNode(a.id)?.label).toBe("A");
  });

  it("persiste atualizações e deleções", () => {
    const file = makeTempFile();
    const repo = makeJsonRepository(file);
    const a = repo.addNode({ label: "A" });
    repo.updateNode(a.id, { label: "Novo" });
    repo.deleteNode(a.id);

    const reloaded = makeJsonRepository(file);
    expect(reloaded.getNodes()).toHaveLength(0);
  });

  it("inicia vazio quando o arquivo não existe", () => {
    const repo = makeJsonRepository(makeTempFile());
    expect(repo.getNodes()).toHaveLength(0);
    expect(repo.getEdges()).toHaveLength(0);
  });
});

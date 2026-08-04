import { describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { Graph } from "../src/graph.js";

function makeApp() {
  return createApp(new Graph());
}

describe("API de nós", () => {
  it("ciclo completo de CRUD de um nó", async () => {
    const app = makeApp();

    const created = await request(app)
      .post("/nodes")
      .send({ label: "Pessoa", properties: { nome: "Arthur" } });
    expect(created.status).toBe(201);
    expect(created.body.id).toBeDefined();
    expect(created.body.label).toBe("Pessoa");

    const id = created.body.id;

    const list = await request(app).get("/nodes");
    expect(list.status).toBe(200);
    expect(list.body.total).toBe(1);
    expect(list.body.data[0].label).toBe("Pessoa");

    const one = await request(app).get(`/nodes/${id}`);
    expect(one.status).toBe(200);
    expect(one.body.edges).toEqual([]);

    const updated = await request(app).patch(`/nodes/${id}`).send({ label: "Cliente" });
    expect(updated.status).toBe(200);
    expect(updated.body.label).toBe("Cliente");

    const deleted = await request(app).delete(`/nodes/${id}`);
    expect(deleted.status).toBe(204);

    const gone = await request(app).get(`/nodes/${id}`);
    expect(gone.status).toBe(404);
  });

  it("retorna 404 para nó inexistente", async () => {
    const res = await request(makeApp()).get("/nodes/nao-existe");
    expect(res.status).toBe(404);
  });

  it("valida body inválido", async () => {
    const res = await request(makeApp()).post("/nodes").send({});
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("validação falhou");
    expect(res.body.issues.length).toBeGreaterThan(0);
  });

  it("valida patch sem campos", async () => {
    const app = makeApp();
    const created = await request(app).post("/nodes").send({ label: "Pessoa" });
    const res = await request(app).patch(`/nodes/${created.body.id}`).send({});
    expect(res.status).toBe(400);
  });

  it("lista vizinhos de um nó", async () => {
    const app = makeApp();
    const a = await request(app).post("/nodes").send({ label: "A" });
    const b = await request(app).post("/nodes").send({ label: "B" });
    await request(app).post("/edges").send({ source: a.body.id, target: b.body.id, label: "LIGA" });

    const res = await request(app).get(`/nodes/${a.body.id}/neighbors`);
    expect(res.status).toBe(200);
    expect(res.body.map((node: { label: string }) => node.label)).toEqual(["B"]);
  });

  it("pagina a listagem de nós", async () => {
    const app = makeApp();
    for (let i = 0; i < 5; i++) {
      await request(app)
        .post("/nodes")
        .send({ label: `nó ${i}` });
    }
    const res = await request(app).get("/nodes?limit=2&offset=1");
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.total).toBe(5);
    expect(res.body.limit).toBe(2);
    expect(res.body.offset).toBe(1);
  });
});

describe("API de arestas", () => {
  it("ciclo completo de CRUD de uma aresta", async () => {
    const app = makeApp();
    const a = await request(app).post("/nodes").send({ label: "A" });
    const b = await request(app).post("/nodes").send({ label: "B" });

    const created = await request(app)
      .post("/edges")
      .send({ source: a.body.id, target: b.body.id, label: "LIGA" });
    expect(created.status).toBe(201);
    expect(created.body.label).toBe("LIGA");

    const id = created.body.id;

    const updated = await request(app).patch(`/edges/${id}`).send({ label: "CONECTA" });
    expect(updated.status).toBe(200);
    expect(updated.body.label).toBe("CONECTA");

    const deleted = await request(app).delete(`/edges/${id}`);
    expect(deleted.status).toBe(204);
  });

  it("usa label padrão quando não informado", async () => {
    const app = makeApp();
    const a = await request(app).post("/nodes").send({ label: "A" });
    const b = await request(app).post("/nodes").send({ label: "B" });
    const created = await request(app)
      .post("/edges")
      .send({ source: a.body.id, target: b.body.id });
    expect(created.status).toBe(201);
    expect(created.body.label).toBe("RELATES_TO");
  });

  it("rejeita aresta com nó inexistente", async () => {
    const res = await request(makeApp()).post("/edges").send({ source: "x", target: "y" });
    expect(res.status).toBe(400);
  });

  it("rejeita self-loop", async () => {
    const app = makeApp();
    const a = await request(app).post("/nodes").send({ label: "A" });
    const res = await request(app).post("/edges").send({ source: a.body.id, target: a.body.id });
    expect(res.status).toBe(400);
  });

  it("remove arestas em cascata ao deletar um nó", async () => {
    const app = makeApp();
    const a = await request(app).post("/nodes").send({ label: "A" });
    const b = await request(app).post("/nodes").send({ label: "B" });
    await request(app).post("/edges").send({ source: a.body.id, target: b.body.id });

    await request(app).delete(`/nodes/${a.body.id}`);

    const edges = await request(app).get("/edges");
    expect(edges.body.total).toBe(0);
  });
});

describe("Geral", () => {
  it("expõe healthcheck", async () => {
    const res = await request(makeApp()).get("/healthz");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });

  it("retorna 404 para rota desconhecida", async () => {
    const res = await request(makeApp()).get("/nao-existe");
    expect(res.status).toBe(404);
  });

  it("serve o frontend na raiz", async () => {
    const res = await request(makeApp()).get("/");
    expect(res.status).toBe(200);
    expect(res.text).toContain("Graph CRUD");
  });

  it("aplica proteções de segurança (helmet)", async () => {
    const res = await request(makeApp()).get("/healthz");
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
  });
});

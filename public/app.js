const api = {
  async request(path, options = {}) {
    const res = await fetch(path, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
    if (res.status === 204) return null;
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Erro na requisição");
    return data;
  },
  getNodes: () => api.request("/nodes"),
  createNode: (body) => api.request("/nodes", { method: "POST", body: JSON.stringify(body) }),
  updateNode: (id, body) =>
    api.request(`/nodes/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  deleteNode: (id) => api.request(`/nodes/${id}`, { method: "DELETE" }),
  neighbors: (id) => api.request(`/nodes/${id}/neighbors`),
  getEdges: () => api.request("/edges"),
  createEdge: (body) => api.request("/edges", { method: "POST", body: JSON.stringify(body) }),
  updateEdge: (id, body) =>
    api.request(`/edges/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  deleteEdge: (id) => api.request(`/edges/${id}`, { method: "DELETE" }),
};

const nodeList = document.getElementById("node-list");
const edgeList = document.getElementById("edge-list");
const nodeCount = document.getElementById("node-count");
const edgeCount = document.getElementById("edge-count");
const edgeSource = document.getElementById("edge-source");
const edgeTarget = document.getElementById("edge-target");
const dialog = document.getElementById("neighbor-dialog");

function shortId(id) {
  return id.slice(0, 8);
}

function propsToText(node) {
  const props = Object.entries(node.properties || {});
  return props.length ? props.map(([k, v]) => `${k}: ${v}`).join(", ") : node.label;
}

function renderNode(node) {
  const li = document.createElement("li");
  const info = document.createElement("div");
  info.className = "info";
  info.innerHTML = `<strong>${escapeHtml(node.label)}</strong><span>${escapeHtml(
    propsToText(node),
  )}</span>`;

  const actions = document.createElement("div");
  actions.className = "actions";

  const editBtn = document.createElement("button");
  editBtn.className = "edit";
  editBtn.textContent = "Editar";
  editBtn.onclick = () => editNode(node);

  const neighborsBtn = document.createElement("button");
  neighborsBtn.className = "neighbors";
  neighborsBtn.textContent = "Vizinhos";
  neighborsBtn.onclick = () => showNeighbors(node);

  const delBtn = document.createElement("button");
  delBtn.className = "delete";
  delBtn.textContent = "Excluir";
  delBtn.onclick = async () => {
    await api.deleteNode(node.id);
    refresh();
  };

  actions.append(editBtn, neighborsBtn, delBtn);
  li.append(info, actions);
  nodeList.appendChild(li);
}

function renderEdge(edge) {
  const li = document.createElement("li");
  const info = document.createElement("div");
  info.className = "info";
  info.innerHTML = `<strong>${escapeHtml(
    edge.label,
  )}</strong><span>${shortId(edge.source)} → ${shortId(edge.target)}</span>`;

  const actions = document.createElement("div");
  actions.className = "actions";

  const delBtn = document.createElement("button");
  delBtn.className = "delete";
  delBtn.textContent = "Excluir";
  delBtn.onclick = async () => {
    await api.deleteEdge(edge.id);
    refresh();
  };

  actions.appendChild(delBtn);
  li.append(info, actions);
  edgeList.appendChild(li);
}

function fillEdgeSelects(nodes) {
  edgeSource.innerHTML = "";
  edgeTarget.innerHTML = "";
  for (const node of nodes) {
    for (const select of [edgeSource, edgeTarget]) {
      const opt = document.createElement("option");
      opt.value = node.id;
      opt.textContent = `${node.label} (${shortId(node.id)})`;
      select.appendChild(opt);
    }
  }
  edgeTarget.value = nodes[1]?.id ?? "";
}

async function refresh() {
  const [nodes, edges] = await Promise.all([api.getNodes(), api.getEdges()]);
  nodeCount.textContent = `(${nodes.length})`;
  edgeCount.textContent = `(${edges.length})`;

  nodeList.innerHTML = "";
  edgeList.innerHTML = "";

  if (!nodes.length) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "Nenhum nó ainda";
    nodeList.appendChild(empty);
  }
  if (!edges.length) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "Nenhuma aresta ainda";
    edgeList.appendChild(empty);
  }

  nodes.forEach(renderNode);
  edges.forEach(renderEdge);
  fillEdgeSelects(nodes);
}

async function editNode(node) {
  const label = prompt("Novo label:", node.label);
  if (label === null) return;
  let properties = node.properties;
  const propsPrompt = prompt(
    "Propriedades JSON (deixe vazio para manter):",
    JSON.stringify(node.properties || {}),
  );
  if (propsPrompt !== null && propsPrompt.trim()) {
    try {
      properties = JSON.parse(propsPrompt);
    } catch {
      alert("JSON inválido, mantendo propriedades atuais.");
    }
  }
  await api.updateNode(node.id, { label, properties });
  refresh();
}

async function showNeighbors(node) {
  const neighbors = await api.neighbors(node.id);
  const title = document.getElementById("neighbor-title");
  const list = document.getElementById("neighbor-list");
  title.textContent = `Vizinhos de ${node.label}`;
  list.innerHTML = "";
  if (!neighbors.length) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "Nenhum vizinho";
    list.appendChild(empty);
  }
  neighbors.forEach((n) => {
    const li = document.createElement("li");
    li.innerHTML = `<div class="info"><strong>${escapeHtml(
      n.label,
    )}</strong><span>${escapeHtml(propsToText(n))}</span></div>`;
    list.appendChild(li);
  });
  dialog.showModal();
}

function escapeHtml(str) {
  return String(str).replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[c],
  );
}

document.getElementById("node-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const label = document.getElementById("node-label").value.trim();
  const propsRaw = document.getElementById("node-props").value.trim();
  let properties = {};
  if (propsRaw) {
    try {
      properties = JSON.parse(propsRaw);
    } catch {
      alert("Propriedades devem ser JSON válido.");
      return;
    }
  }
  await api.createNode({ label, properties });
  e.target.reset();
  refresh();
});

document.getElementById("edge-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const source = edgeSource.value;
  const target = edgeTarget.value;
  if (source === target) {
    alert("source e target devem ser diferentes.");
    return;
  }
  await api.createEdge({
    source,
    target,
    label: document.getElementById("edge-label").value.trim() || "RELATES_TO",
  });
  e.target.reset();
  refresh();
});

refresh();

"use strict";
const endpoints = {
  ws01: [
    "WORKSTATION-01",
    "WS-01",
    49,
    37,
    "Normal",
    "Estação do Financeiro. Consulta documentos autorizados durante o turno.",
  ],
  ws07: [
    "WORKSTATION-07",
    "WS-07",
    49,
    113,
    "Suspeito",
    "Administração. Aumento de tráfego a partir de 09:14.",
  ],
  ws04: [
    "WORKSTATION-04",
    "WS-04",
    49,
    189,
    "Normal",
    "Estação corporativa com autenticação de rotina.",
  ],
  files: [
    "FILE SERVER",
    "ARQUIVOS",
    294,
    37,
    "Operacional",
    "Armazena documentos e registra os pedidos de acesso.",
  ],
  auth: [
    "AUTH SERVER",
    "AUTH",
    294,
    119,
    "Operacional",
    "Valida a identidade das contas corporativas.",
  ],
  backup: [
    "BACKUP SERVER",
    "BACKUP",
    294,
    202,
    "Operacional",
    "Mantém cópias de recuperação. Sem alerta associado neste intervalo.",
  ],
  firewall: [
    "FIREWALL",
    "FIREWALL",
    167,
    239,
    "Ativo",
    "Aplica as políticas de tráfego entre segmentos.",
  ],
};
const connections = {
  A: {
    path: "M83 37 H259",
    x: 168,
    y: 37,
    src: "ws01",
    dst: "files",
    time: "09:10",
    kind: "Acesso autorizado a documentos.",
    status: "Normal",
    volume: "1,2 MB",
    count: "1 consulta",
  },
  B: {
    path: "M83 113 H114 L211 57 H259",
    x: 162,
    y: 86,
    src: "ws07",
    dst: "files",
    time: "09:14",
    kind: "Tentativas repetidas de acesso a recursos fora do perfil habitual.",
    status: "Suspeito",
    volume: "4,8 MB",
    count: "18 tentativas",
  },
  C: {
    path: "M83 189 H119 L215 119 H259",
    x: 164,
    y: 156,
    src: "ws04",
    dst: "auth",
    time: "09:16",
    kind: "Autenticação corporativa autorizada.",
    status: "Normal",
    volume: "8 KB",
    count: "1 autenticação",
  },
};
function networkDiagram(mode = "inspect", focus = "") {
  const interactive = mode === "inspect",
    isolated = ["isolate", "defend", "complete"].includes(mode),
    off = mode === "outage";
  function selectable(id, label) {
    return interactive
      ? 'role="button" tabindex="0" aria-label="' +
          label +
          '" aria-pressed="' +
          (id === focus) +
          '" data-do="net-inspect-' +
          id +
          '"'
      : "";
  }
  const canAnimate = !preferences.reduced && !off;
  const wires = Object.entries(connections)
    .map(([id, e]) => {
      const risk = id === "B",
        cut = risk && isolated,
        cls = cut ? "cut" : risk ? "risk" : "";
      const dot = (delay) =>
        '<circle class="packet" r="2.3"><animateMotion dur="2.6s" begin="' +
        delay +
        's" repeatCount="indefinite" path="' +
        e.path +
        '"/></circle>';
      return (
        '<g class="net-edge ' +
        cls +
        " " +
        (focus === id ? "picked" : "") +
        '" ' +
        selectable(id, "Conexão " + id) +
        "><title>Evento " +
        id +
        " · " +
        e.status +
        '</title><path class="route" d="' +
        e.path +
        '"/><path class="hit" d="' +
        e.path +
        '"/>' +
        (!cut && canAnimate
          ? dot(0) + (risk && mode === "ignore" ? dot(-0.8) + dot(-1.6) : "")
          : "") +
        '<rect x="' +
        (e.x - 12) +
        '" y="' +
        (e.y - 10) +
        '" width="24" height="20" rx="4"/><text x="' +
        e.x +
        '" y="' +
        (e.y + 4) +
        '">' +
        (cut ? "×" : id + (risk ? "!" : "")) +
        "</text></g>"
      );
    })
    .join("");
  const nodes = Object.entries(endpoints)
    .map(([id, [name, short, x, y]]) => {
      const ws = id.startsWith("ws"),
        protectedNode =
          mode === "defend" &&
          [...net.controls].some((i) => defenses[i][2] === id);
      const symbol = off
        ? "×"
        : id === "ws07"
          ? isolated
            ? "⊘"
            : "!"
          : protectedNode
            ? "✓"
            : "";
      const icon = ws
        ? '<path d="M-9 -13 h18 v10 h-18z M0 -3 v3 m-6 0 h12"/>'
        : id === "firewall"
          ? '<path d="M-11 -13 h22 v14 h-22z M-11 -6 h22 m-14 -7 v7 m8 0 v7"/>'
          : '<path d="M-9 -14 h18 v6 h-18z M-9 -5 h18 v6 h-18z m3 -3 h2"/>';
      return (
        '<g transform="translate(' +
        x +
        " " +
        y +
        ')" class="net-node ' +
        (id === "ws07" ? "suspect " : "") +
        (protectedNode ? "protected " : "") +
        (focus === id ? "picked" : "") +
        '" ' +
        selectable(id, name) +
        "><title>" +
        name +
        "</title>" +
        (isolated && id === "ws07"
          ? '<ellipse class="ring" rx="43" ry="30"/>'
          : "") +
        '<rect x="-34" y="-21" width="68" height="43" rx="5"/>' +
        icon +
        '<text y="15">' +
        short +
        '</text><text class="status-glyph" x="24" y="-7">' +
        symbol +
        "</text></g>"
      );
    })
    .join("");
  return (
    '<svg class="net-diagram mode-' +
    mode +
    '" viewBox="0 0 344 270" ' +
    (interactive ? 'role="group"' : 'role="img"') +
    ' aria-label="Mapa de sete dispositivos da rede corporativa"><g class="topology"><path class="infra" d="M49 211 V239 H132 M201 239 H260 L294 225 M294 60 V94 M294 142 V178"/>' +
    wires +
    nodes +
    "</g></svg>"
  );
}
function networkMap(focus = "B") {
  const e = connections[focus],
    node = endpoints[focus];
  const detail = e
    ? "<h3>Evento " +
      focus +
      " · " +
      e.time +
      "</h3><p>" +
      endpoints[e.src][0] +
      " → " +
      endpoints[e.dst][0] +
      "</p><p>" +
      e.kind +
      " " +
      e.count +
      " · " +
      e.volume +
      " · " +
      e.status +
      ".</p>" +
      btn(
        "net-mark-" + focus,
        net.marked.has(focus)
          ? "Desmarcar evento " + focus
          : "Marcar evento " + focus,
      )
    : "<h3>" + node[0] + "</h3><p>" + node[4] + " · " + node[5] + "</p>";
  const body =
    "<p>Inspecione os dispositivos e as conexões A, B e C. Compare os registros e marque o evento que deve ser investigado primeiro.</p>" +
    networkDiagram("inspect", focus) +
    '<div class="net-detail">' +
    detail +
    '</div><p class="net-selection" role="status">Eventos marcados: ' +
    ([...net.marked].join(", ") || "nenhum") +
    ".</p>" +
    btn("net-analyze", "Confirmar análise", true) +
    back();
  show("net-map", "MAPA DE REDE / 09:10–09:16", "Conexões corporativas", body);
}

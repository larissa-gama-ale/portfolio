"use strict";
const networkTerminals = [
  {
    id: "ws07",
    name: "WORKSTATION-07",
    x: 104,
    y: 182,
    action: "[E] INSPECIONAR DISPOSITIVO",
  },
  {
    id: "access",
    name: "Auditoria de acesso",
    x: 404,
    y: 249,
    action: "Consultar auditoria",
  },
  {
    ...socMap.terminal,
    name: "Monitor de rede",
    action: "Abrir monitor de rede",
  },
];
const equipmentWalls = [
  { x: 441, y: 97, w: 3, h: 45 },
  { x: 486, y: 151, w: 61, h: 4 },
];
const networkObstacles = [...socProps, ...equipmentWalls];
const netProof = {
  ws07: [
    "Alerta de segurança",
    "09:14 · O sensor de proteção da WORKSTATION-07 registrou um comportamento incomum no início do aumento de tráfego.",
  ],
  access: [
    "Tentativas de acesso",
    "09:14 · O servidor de arquivos negou pedidos da estação a pastas fora das permissões do setor administrativo.",
  ],
  rafael: [
    "Processo desconhecido",
    "09:13 · Rafael: “Um processo não reconhecido foi iniciado pouco antes do pico. A equipe ainda está verificando sua origem.”",
  ],
};
const defenses = [
  [
    "FIREWALL RULE REVIEW",
    "Revisar regras limita os fluxos permitidos entre dispositivos e serviços.",
    "firewall",
  ],
  [
    "NETWORK SEGMENTATION",
    "Separar setores restringe comunicações desnecessárias entre a administração e os servidores.",
    "files",
  ],
  [
    "ENDPOINT MONITORING",
    "Acompanhar as estações ajuda a identificar novos comportamentos suspeitos.",
    "ws01",
  ],
];
const netChoices = [
  [
    "Continuar monitorando sem iniciar a resposta.",
    "Novas tentativas chegam ao servidor. Com três indícios independentes, adiar a resposta prolonga a exposição.",
  ],
  [
    "Interromper todos os sistemas e servidores.",
    "O Financeiro perde os arquivos e os funcionários não conseguem autenticar. A interrupção ultrapassa o dispositivo investigado.",
  ],
  [
    "Acionar a resposta e isolar a estação conforme autorização e política da organização.",
    "A equipe autorizou o isolamento lógico da estação. O servidor de arquivos, a autenticação e o backup seguem operacionais.",
  ],
];
const netObjectives = {
  rafael: "Converse com Rafael sobre a origem do alerta.",
  device: "Localize a WORKSTATION-07 no setor administrativo.",
  map: "Compare as conexões e marque o evento prioritário.",
  collect: "Reúna pistas na estação, no terminal de auditoria e com Rafael.",
  decide: "Apresente as evidências a Camila.",
  defend: "Reforce a proteção com Rafael.",
  complete: "Investigação concluída. Consulte a conquista no diário.",
};
class NetworkMission {
  constructor() {
    this.active = false;
    this.reset();
  }
  reset() {
    this.stage = "rafael";
    this.proof = new Set();
    this.controls = new Set();
    this.visited = new Set();
    this.marked = new Set();
    this.history = [];
    this.awards = {
      locate: 0,
      event: 0,
      evidence: 0,
      action: 0,
      prevention: 0,
    };
    this.reward = null;
  }
  get points() {
    return {
      evidence: this.awards.event + this.awards.evidence,
      security: this.awards.locate + this.awards.action,
      resilience: this.awards.prevention,
    };
  }
  get total() {
    return Object.values(this.points).reduce((a, b) => a + b, 0);
  }
  get accumulated() {
    return scores.total;
  }
  target() {
    const next = {
      rafael: "rafael",
      device: "ws07",
      map: "ws07",
      collect: Object.keys(netProof).find((id) => !this.proof.has(id)),
      decide: "camila",
      defend: "rafael",
    }[this.stage];
    return [...networkTerminals, ...socMap.staff].find((t) => t.id === next);
  }
  analyze() {
    if (this.stage !== "map") return false;
    if (this.marked.size !== 1 || !this.marked.has("B")) {
      this.history.push("Seleção de eventos reavaliada.");
      return false;
    }
    this.awards.event = this.history.length ? 15 : 20;
    this.stage = "collect";
    return true;
  }
  collect(id) {
    if (this.stage !== "collect" || !netProof[id]) return;
    this.proof.add(id);
    this.awards.evidence = Math.floor((20 * this.proof.size) / 3);
    if (this.proof.size === 3) this.stage = "decide";
  }
  decide(index) {
    if (this.stage !== "decide" || !netChoices[index]) return;
    const retried = this.history.some((h) =>
      netChoices.slice(0, 2).some((c) => c[0] === h),
    );
    this.history.push(netChoices[index][0]);
    if (index === 2) {
      this.awards.action = retried ? 20 : 25;
      this.stage = "defend";
    }
  }
  activate(index) {
    if (this.stage !== "defend" || !defenses[index]) return;
    this.controls.add(index);
    this.awards.prevention = this.controls.size * 5;
  }
  finish() {
    if (this.stage !== "defend" || this.controls.size !== 3) return false;
    this.reward = "NETWORK DEFENDER — LEVEL 03";
    this.stage = "complete";
    return true;
  }
}
const net = new NetworkMission();
function prepareNetworkRoom() {
  office.background.setTint(0xe9edf2);
  if (!office.networkLabels) {
    office.networkLabels = office.add.container(0, 0).setDepth(3);
    const tag = (x, y, text) =>
      office.networkLabels.add(
        office.add.text(x, y, text, {
          font: "7px monospace",
          color: "#d9e0e9",
          backgroundColor: "#20252d",
          padding: { x: 2, y: 1 },
        }),
      );
    tag(64, 146, "ADM / WS-07");
    tag(383, 211, "AUDITORIA");
    tag(467, 83, "SERVIDORES");
    const partition = office.add.graphics();
    for (const wall of equipmentWalls) {
      partition
        .fillStyle(0x525f72)
        .fillRect(wall.x, wall.y, wall.w, wall.h)
        .lineStyle(1, 0x9ca9ba)
        .strokeRect(wall.x, wall.y, wall.w, wall.h);
    }
    office.networkLabels.add(partition);
    const door = office.add.graphics();
    door
      .fillStyle(0x252a33)
      .fillRect(523, 55, 22, 40)
      .fillStyle(0x6c7c92)
      .fillRect(525, 57, 8, 35)
      .fillRect(535, 57, 8, 35)
      .fillStyle(0x71cbb5)
      .fillRect(539, 72, 3, 2);
    office.networkLabels.add(door);
  }
  if (!preferences.reduced) office.cameras.main.fadeIn(350, 7, 17, 31);
}

"use strict";
const finalObjects = {
  board: {
    id: "board",
    name: "Painel de evidências",
    action: "Consultar painel de evidências",
    x: 280,
    y: 131,
  },
  analysis: {
    id: "analysis",
    name: "Mesa de análise",
    action: "Analisar evidências",
    x: 105,
    y: 181,
  },
  desk: {
    id: "desk",
    name: "Terminal de redação",
    action: "Elaborar relatório",
    x: 404,
    y: 248,
  },
  meetingDoor: {
    id: "meetingDoor",
    name: "Sala de reunião",
    action: "Entrar na reunião",
    x: 335,
    y: 286,
  },
  table: {
    id: "table",
    name: "Apresentação",
    action: "Apresentar à equipe",
    x: 290,
    y: 226,
  },
  monitor: { ...socMap.terminal, action: "Ver apresentação final" },
};
const finalActors = officeMap.staff.map((p) => ({ ...p }));
const finalMap = { ...socMap, staff: finalActors, start: { x: 220, y: 265 } };
const meetingTable = { x: 207, y: 172, w: 153, h: 50 };
const meetingObstacles = [...socProps, meetingTable];
function finalTerminals() {
  if (finale.room === "soc") return [finalObjects.monitor];
  if (finale.room === "meeting") return [finalObjects.table];
  return [
    finalObjects.board,
    finalObjects.analysis,
    finalObjects.desk,
    finalObjects.meetingDoor,
  ];
}
function finalTarget() {
  const id = {
    gather: "board",
    timeline: "board",
    hypothesis: "camila",
    correlation: "analysis",
    impact: "analysis",
    report: "desk",
    meeting: "meetingDoor",
    present: "table",
    ending: "camila",
    complete: "monitor",
  }[finale.stage];
  return [...finalMap.staff, ...finalTerminals()].find((t) => t.id === id);
}
function finalRoom(room) {
  finale.room = room;
  const scene = office;
  scene.crisisEffects?.setVisible(false);
  scene.networkLabels?.setVisible(false);
  scene.background.setTexture("soc-room").clearTint();
  scene.signal.setVisible(room === "soc").setFillStyle(0x50e3a4);
  scene.caseArt?.destroy(true);
  scene.caseArt = scene.add.container(0, 0).setDepth(2);
  const g = scene.add.graphics();
  scene.caseArt.add(g);
  const rect = (x, y, w, h, col) => g.fillStyle(col).fillRect(x, y, w, h);
  const label = (x, y, value, color = "#dde3eb") =>
    scene.caseArt.add(
      scene.add.text(x, y, value, {
        font: "bold 7px monospace",
        color,
        backgroundColor: "#242932",
        padding: { x: 2, y: 1 },
      }),
    );
  if (room !== "soc") {
    rect(32, 55, 510, 38, 0x21252e);
    rect(38, 57, 498, 31, 0x313844);
    label(
      48,
      62,
      room === "meeting"
        ? "NEXUS TECH   /   BRIEFING"
        : "DIGITAL FORENSICS   /   DOSSIÊ DO TURNO",
    );
    for (let i = 0; i < 5; i++) {
      rect(231 + i * 49, 59, 30, 23, 0x1b1f26);
      rect(234 + i * 49, 62, 18, 2, 0xaab6c5);
      for (let j = 0; j < 3; j++)
        rect(234 + i * 49, 67 + j * 4, 10 + (((i + j) * 3) % 12), 1, 0x929fb2);
    }
  }
  if (room === "investigation") {
    label(213, 111, "EVIDÊNCIAS / LINHA DO TEMPO");
    label(64, 150, "AUDITORIA");
    label(379, 215, "RELATÓRIO");
    label(310, 300, "REUNIÃO >");
    for (let i = 0; i < 3; i++) {
      rect(380 + i * 5, 245 - i * 3, 10, 5, 0xcad4e0);
      rect(381 + i * 5, 246 - i * 3, 6, 1, 0x6d7d93);
    }
  }
  if (room === "meeting") {
    rect(209, 179, 155, 51, 0x262c35);
    rect(207, 172, 153, 50, 0x765f56);
    rect(207, 172, 153, 44, 0xae8a72);
    rect(208, 172, 151, 2, 0xd1b095);
    for (const x of [228, 277, 326]) {
      rect(x, 180, 17, 9, 0x2d343e);
      rect(x + 2, 181, 13, 5, 0xacb7c7);
      rect(x, 208, 12, 5, 0xced2bf);
    }
  }
  const pos =
    room === "meeting"
      ? {
          camila: [238, 162],
          rafael: [286, 162],
          marina: [338, 162],
          daniel: [379, 207],
        }
      : {
          camila: [144, 208],
          rafael: [455, 163],
          marina: [174, 180],
          daniel: [433, 276],
        };
  for (const n of finalActors) {
    [n.x, n.y] = pos[n.id];
    n.sprite = officeMap.staff.find((p) => p.id === n.id).sprite;
    n.sprite.setVisible(true).setPosition(n.x, n.y).setDepth(n.y);
  }
  scene.resetPlayer();
  if (room === "soc") scene.player.setPosition(175, 208);
  scene.fit();
  if (!preferences.reduced) scene.cameras.main.fadeIn(320, 7, 17, 31);
  $(".location").textContent = {
    investigation: "◆  SOC / INVESTIGAÇÃO DIGITAL",
    meeting: "◆  SOC / SALA DE REUNIÃO",
    soc: "◆  CENTRAL SOC / OPERAÇÃO NORMAL",
  }[room];
  $("#world").setAttribute("aria-label", $(".location").textContent);
}

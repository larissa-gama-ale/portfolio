"use strict";
function networkCall(selected=false) {
  if (!selected&&(soc.stage !== "complete" || net.active)) return;
  office.background.setTint(0xe9edf2);
  tones.play("alert");
  show(
    "net-call",
    "NETWORK ANOMALY DETECTED",
    "Operação Firewall",
    '<div class="soc-alert"><b>!</b> SOURCE: WORKSTATION-07<br>STATUS: INVESTIGATION REQUIRED</div><blockquote>“Analista, temos uma nova situação. Uma das estações de trabalho começou a estabelecer conexões incomuns com outros dispositivos da empresa.”</blockquote><p>Camila: “Precisamos descobrir se existe uma ameaça e impedir que ela afete outros sistemas.”</p>' +
      btn(selected?"resume":"net-start", "Investigue a estação de trabalho 07 →", true),
  );
}
function netStart() {

  net.active = true;
  net.reset();
  prepareNetworkRoom();
  office.networkLabels.setVisible(true);
  office.resetPlayer();
  $(".objective strong").textContent = "MISSÃO 03";
  $(".location").textContent = "◆  CENTRAL SOC / MONITORAMENTO";
  $("#world").setAttribute(
    "aria-label",
    "Central de monitoramento com estação administrativa, auditoria e sala de equipamentos.",
  );
  resume();
}
function diagnostic() {
  if (net.stage === "device") {
    net.awards.locate = 20;
    net.stage = "map";
    refresh();
  }
  show(
    "net-device",
    "DIAGNÓSTICO LOCAL",
    "WORKSTATION-07",
    '<dl class="soc-readout"><dt>DEPARTMENT</dt><dd>ADMINISTRATION</dd><dt>STATUS</dt><dd>WARNING</dd><dt>NETWORK ACTIVITY</dt><dd>UNUSUAL</dd><dt>LAST SECURITY EVENT</dt><dd>09:14</dd></dl><div class="traffic-bars" aria-hidden="true">' +
      [14, 17, 13, 18, 21, 25, 24, 34, 54, 76, 94, 88]
        .map((h) => '<i style="height:' + h + '%"></i>')
        .join("") +
      "</div><p>O volume de tráfego aumentou às 09:14. Compare os destinos com a atividade habitual.</p>" +
      btn("net-map", "ANALISAR CONEXÕES", true) +
      back(),
  );
}
function networkDecision() {
  show(
    "net-decision",
    "CAMILA / CONTENÇÃO",
    "Qual deve ser nossa próxima ação?",
    '<p>Temos indícios suficientes para tratar essa estação como potencialmente comprometida.</p><div class="choices">' +
      netChoices.map(([label], i) => btn("net-choice-" + i, label)).join("") +
      "</div>" +
      back(),
  );
}
function netDefense(selected) {
  const controls = defenses
    .map(
      ([label], i) =>
        '<button data-do="net-control-' +
        i +
        '" aria-pressed="' +
        net.controls.has(i) +
        '">' +
        (net.controls.has(i) ? "✓ " : "＋ ") +
        label +
        "</button>",
    )
    .join("");
  show(
    "net-defend",
    "RAFAEL / DEFESA EM PROFUNDIDADE",
    "Fortalecer a rede",
    "<p>“Conseguimos reduzir o risco imediato, mas precisamos melhorar a proteção para evitar incidentes semelhantes.”</p>" +
      networkDiagram("defend") +
      "<p>Controles aplicados: " +
      net.controls.size +
      '/3. Cada ✓ identifica um ponto reforçado.</p><div class="choices">' +
      controls +
      '</div><p role="status">' +
      (defenses[selected]?.[1] ||
        "Aplique os controles para ver onde cada um atua.") +
      "</p><p>Essas medidas reduzem riscos e precisam ser revisadas com o tempo.</p>" +
      (net.controls.size === 3
        ? btn("net-finish", "Concluir operação", true)
        : "") +
      back(),
    selected !== undefined ? "net-control-" + selected : undefined,
  );
}
function netReport() {
  show(
    "net-complete",
    "MISSION 03 COMPLETED",
    "NETWORK THREAT CONTAINED",
    '<blockquote>Camila: “Excelente trabalho! Você identificou uma atividade suspeita, investigou evidências e ajudou a equipe a conter o incidente.”</blockquote><p>Agora você entende por que monitoramento, segmentação e resposta a incidentes são tão importantes para proteger uma organização.</p><h3>O que você aprendeu?</h3><ul><li><b>Monitoramento de rede.</b> Ajuda a identificar atividades inesperadas.</li><li><b>Investigação.</b> Reúne evidências para orientar decisões.</li><li><b>Contenção.</b> Limita o impacto do incidente.</li><li><b>Defesa em profundidade.</b> Combina controles com funções diferentes.</li></ul><div class="total"><b>' +
      net.total +
      "/100</b><span>" +
      net.reward +
      "</span></div><p>Pontuação acumulada: " +
      net.accumulated +
      '/500.</p><h3>NEXT MISSION — FILES UNDER ATTACK</h3><p>Um dos servidores da empresa começou a apresentar arquivos inacessíveis. A equipe suspeita de um incidente de ransomware.</p><div class="soc-alert">OPERAÇÃO BLACKOUT · CANAL DO SOC</div>' +
      (blackout.active?btn("crisis-journal","Voltar à Missão 04",true):btn("crisis-start","Acompanhar o painel do SOC →",true)) + btn("net-journal", "Consultar histórico") +
      btn("exit", "Voltar ao portfólio"),
  );
}
function netJournal() {
  const list = (entries) =>
    entries.map((text) => "<li>" + text + "</li>").join("");
  const a = net.awards;
  show(
    "net-journal",
    "DIÁRIO DO ANALISTA / MISSÃO 03",
    "Operação Firewall",
    "<p>" +
      netObjectives[net.stage] +
      "</p><h3>Evidências · " +
      net.proof.size +
      "/3</h3><ul>" +
      list([...net.proof].map((id) => netProof[id].join(" · "))) +
      "</ul><h3>Decisões</h3><ul>" +
      list(net.history) +
      "</ul><p>Localização " +
      a.locate +
      "/20 · Conexão " +
      a.event +
      "/20 · Evidências " +
      a.evidence +
      "/20 · Contenção " +
      a.action +
      "/25 · Prevenção " +
      a.prevention +
      "/15.</p><p>Reavaliar a prioridade ou a contenção custa cinco pontos uma única vez por etapa.</p><h3>Histórico do turno</h3><p>Missão 01 · "+(scores.best.get(1)?.score??0)+"/100<br>Missão 02 · " +
      (scores.best.get(2)?.score??0) +
      "/100<br>Missão 03 · " +
      net.total +
      "/100" +
      (net.reward ? " · " + net.reward : "") +
      "</p><p>Total: " +
      net.accumulated +
      "/500</p>" +
      btn("soc-journal", "Consultar Missão 02") +
      (net.reward ? btn("net-report", "Rever conclusão") : "") +
      back(),
  );
}
function interactNetwork(id) {
  if (id === "rafael" && net.stage === "rafael")
    return show(
      "net-source",
      "SUPORTE DE TI",
      "Rafael",
      "<blockquote>“Identificamos tráfego incomum vindo da estação WORKSTATION-07. Ela pertence ao setor administrativo. Precisamos verificar os registros antes de tomar qualquer decisão.”</blockquote>" +
        btn("net-locate", "Localizar a WORKSTATION-07", true),
    );
  if (id === "ws07" && ["device", "map"].includes(net.stage))
    return diagnostic();
  if (id === "monitor" && net.stage === "map") return networkMap("ws07");
  if (net.stage === "collect" && netProof[id])
    return show(
      "net-proof",
      "INVESTIGAÇÃO / " + netProof[id][0],
      netProof[id][0],
      "<p>" +
        netProof[id][1] +
        "</p>" +
        (net.proof.has(id)
          ? "<p>Registrada no diário.</p>" + back()
          : btn("net-save-" + id, "Adicionar ao diário", true) + back()),
    );
  if (id === "camila" && net.stage === "decide") return networkDecision();
  if (id === "rafael" && net.stage === "defend") return netDefense();
  if (net.stage === "complete" && id === "monitor") return netReport();
  const target = [...networkTerminals, ...socMap.staff].find(
    (t) => t.id === id,
  );
  show(
    "net-info",
    "CENTRAL DE MONITORAMENTO",
    target.name,
    "<p>" + netObjectives[net.stage] + "</p>" + back(),
  );
}
function networkAction(action) {
  if (action === "call") return networkCall();
  if (action === "start" && !net.active && soc.stage === "complete")
    return netStart();
  if (!net.active) return;
  if (action === "journal") return netJournal();
  if (action === "report" && net.reward) return netReport();
  if (action === "locate" && net.stage === "rafael") {
    net.stage = "device";
    return resume();
  }
  if (net.stage === "map") {
    if (action === "map") return networkMap("ws07");
    const [verb, id] = action.split("-");
    if (verb === "inspect" && (endpoints[id] || connections[id])) {
      if (connections[id]) net.visited.add(id);
      networkMap(id);
      content
        .querySelector('[data-do="net-inspect-' + id + '"]')
        .focus({ preventScroll: true });
      return;
    }
    if (verb === "mark" && connections[id]) {
      if (net.marked.has(id)) net.marked.delete(id);
      else net.marked.add(id);
      networkMap(id);
      content
        .querySelector('[data-do="net-mark-' + id + '"]')
        .focus({ preventScroll: true });
      return;
    }
    if (action === "analyze") {
      if (net.visited.size < 3) {
        $(".net-selection").textContent =
          "Inspecione A, B e C no mapa para comparar as três atividades.";
        return;
      }
      if (!net.analyze()) {
        $(".net-selection").textContent =
          "Compare o perfil habitual de cada origem com o destino. Marque apenas o evento prioritário.";
        return;
      }
      tones.play("decision");
      refresh();
      return show(
        "net-pattern",
        "SUSPICIOUS CONNECTION IDENTIFIED",
        "Investigue a estação",
        "<blockquote>Camila: “Boa investigação! Esse comportamento não corresponde ao padrão esperado para a estação. Precisamos verificar se o dispositivo foi comprometido.”</blockquote><p>Um fluxo incomum pode ter uma explicação legítima. Reúna as três evidências antes de decidir.</p>" +
          btn("resume", "Coletar evidências →", true),
      );
    }
  }
  if (action.startsWith("save-") && net.stage === "collect") {
    net.collect(action.slice(5));
    tones.play("interact");
    refresh();
    if (net.stage === "decide")
      return show(
        "net-collected",
        "EVIDENCE COLLECTION COMPLETE",
        "Três evidências registradas",
        "<p>O alerta do endpoint, as negativas de acesso e o depoimento de Rafael já estão no diário.</p>" +
          btn("resume", "Encontrar Camila →", true),
      );
    return resume();
  }
  if (action === "retry" && net.stage === "decide") return networkDecision();
  if (action.startsWith("choice-") && net.stage === "decide") {
    const index = Number(action.slice(7));
    net.decide(index);
    refresh();
    tones.play(index === 2 ? "complete" : "alert");
    const mode = ["ignore", "outage", "isolate"][index];
    return show(
      "net-" + mode,
      index === 2
        ? "ENDPOINT ISOLATED · NETWORK CONTAINMENT SUCCESSFUL"
        : "CONSEQUÊNCIA SIMULADA",
      [
        "Novas tentativas de acesso",
        "Serviços interrompidos",
        "THREAT CONTAINED",
      ][index],
      networkDiagram(mode) +
        "<p>" +
        netChoices[index][1] +
        "</p>" +
        (index === 2
          ? "<h3>CRITICAL SYSTEMS PROTECTED</h3>" +
            btn("resume", "Encontrar Rafael →", true)
          : btn("net-retry", "Reavaliar resposta", true)),
    );
  }
  if (action.startsWith("control-") && net.stage === "defend") {
    const i = Number(action.slice(8));
    net.activate(i);
    tones.play("interact");
    refresh();
    return netDefense(i);
  }
  if (action === "finish" && net.finish()) {
    refresh();
    tones.play("complete");
    return netReport();
  }
}
document.addEventListener("keydown", (event) => {
  const node = event.target.closest?.('.net-diagram [role="button"]');
  if (node && ["Enter", " "].includes(event.key)) {
    event.preventDefault();
    networkAction(node.dataset.do.slice(4));
  }
});

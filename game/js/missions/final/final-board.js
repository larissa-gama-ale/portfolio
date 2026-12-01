"use strict";
const fb = (key, label, primary = false) => btn("final-" + key, label, primary);
const finalHint = () => '<p id="final-hint" role="status"></p>';
function feedbackFinal(key, msg) {
  if (key) finale.retries.add(key);
  $("#final-hint").textContent = msg;
  tones.play("alert");
}
function finalGather(id) {
  const entries = turnEvidence(),
    entry = entries.find((c) => c[0] === id);
  show(
    "final-gather",
    "ARQUIVO DO TURNO",
    "Reunir evidências",
    '<p>Abra os cinco dossiês para conferir a fonte e o que a equipe observou.</p><div class="case-files">' +
      entries
        .map(([k, title]) =>
          fb("read-" + k, (finale.seen.has(k) ? "✓ " : "＋ ") + title),
        )
        .join("") +
      "</div>" +
      (entry
        ? '<article class="case-exhibit"><small>' +
          entry[2] +
          "</small><h3>" +
          entry[3] +
          "</h3><p>" +
          entry[4] +
          "</p></article>"
        : "") +
      (finale.seen.size === 5
        ? fb("open-board", "Montar linha do tempo →", true)
        : "") +
      back(),
    id ? "final-read-" + id : undefined,
  );
}
function finalTimeline(focus) {
  const entries = turnEvidence(),
    get = (id) => entries.find((c) => c[0] === id);
  const cards = ["D", "E", "B", "A", "C"]
    .map((id) => {
      const c = get(id);
      return (
        '<button draggable="true" data-card="' +
        id +
        '" data-do="final-pick-' +
        id +
        '" aria-pressed="' +
        (finale.selected === id) +
        '"><b>' +
        c[1] +
        "</b><small>" +
        c[2] +
        "</small></button>"
      );
    })
    .join("");
  const slots = finale.slots
    .map(
      (id, i) =>
        '<button data-slot="' +
        i +
        '" data-do="final-slot-' +
        i +
        '"><b>' +
        String(i + 1).padStart(2, "0") +
        "</b> " +
        (id ? get(id)[1] : "Posicionar aqui") +
        "</button>",
    )
    .join("");
  show(
    "final-board",
    "PAINEL DE INVESTIGAÇÃO",
    "Reconstruir a linha do tempo",
    '<p>Organize os marcos na ordem em que a equipe os investigou. O primeiro e-mail não tem horário preciso. Os horários dos logs descrevem os eventos registrados.</p><div class="board-evidence">' +
      cards +
      '</div><p>Arraste um cartão ou selecione-o e escolha uma posição.</p><div class="time-slots">' +
      slots +
      "</div>" +
      fb("check-time", "Verificar sequência", true) +
      finalHint() +
      back(),
    focus,
  );
}
function finalHypotheses() {
  show(
    "final-hyp",
    "CAMILA / INTERPRETAÇÃO",
    "O que podemos concluir?",
    '<div class="choices">' +
      finalCopy.hypotheses.map((s, i) => fb("hyp-" + i, s)).join("") +
      "</div>" +
      finalHint() +
      back(),
  );
}
function finalCorrelation() {
  show(
    "final-link",
    "AUDITORIA / REGISTRO ADICIONAL",
    "Compare os identificadores",
    '<div class="case-exhibit"><small>09:14 · MONITOR DE REDE</small><p>Origem: WORKSTATION-07<br>Destino: FILE SERVER · <b>NX-FS-02</b><br>Evento: acesso negado.</p></div><div class="case-exhibit"><small>09:29 · AUDITORIA DO SERVIDOR</small><p>Ativo: <b>NX-FS-02</b><br>Evento: escritas nos documentos compartilhados.<br>Origem dessas escritas: ainda desconhecida.</p></div><p>Qual relação este extrato de inventário sustenta?</p><div class="choices">' +
      finalCopy.correlations.map((s, i) => fb("link-" + i, s)).join("") +
      "</div>" +
      finalHint() +
      back(),
  );
}
function finalImpact() {
  const text = finalCopy;
  show(
    "final-impact",
    "ANÁLISE / IMPACTO",
    "Classificar as consequências",
    "<p>Confidencialidade protege contra acesso indevido. Integridade protege contra alterações indevidas. Disponibilidade permite utilizar os serviços quando necessários.</p>" +
      text.impactEvents
        .map(
          (s, i) =>
            '<label class="field-final">' +
            s +
            '<select data-impact="' +
            i +
            '"><option value="">Escolha o impacto principal</option>' +
            text.impactTypes
              .map(
                (t) =>
                  "<option " +
                  (finale.impacts[i] === t ? "selected" : "") +
                  ">" +
                  t +
                  "</option>",
              )
              .join("") +
            "</select></label>",
        )
        .join("") +
      fb("check-impact", "Registrar impactos", true) +
      finalHint() +
      back(),
  );
}
function finalDraft() {
  const fields = finalCopy.fields
    .map(
      ([field, options], i) =>
        '<label class="field-final">' +
        field +
        '<select data-answer="' +
        i +
        '"><option value="">Selecione uma conclusão</option>' +
        options
          .map(
            (s, k) =>
              '<option value="' +
              k +
              '" ' +
              (finale.answers[i] === String(k) ? "selected" : "") +
              ">" +
              s +
              "</option>",
          )
          .join("") +
        "</select></label>",
    )
    .join("");
  const rec = finalCopy.recommendations
    .map(
      (s, i) =>
        '<label class="case-record"><input type="checkbox" data-prevent="' +
        i +
        '" ' +
        (finale.prevention.has(i) ? "checked" : "") +
        ">" +
        s +
        "</label>",
    )
    .join("");
  show(
    "final-draft",
    "RELATÓRIO DE INCIDENTE",
    "Preparar a apresentação",
    "<p>Em cada campo, escolha uma conclusão que os registros sustentam. Selecione pelo menos duas recomendações para a empresa.</p>" +
      fields +
      "<h3>RECOMMENDATIONS</h3>" +
      rec +
      fb("file", "Gerar relatório", true) +
      finalHint() +
      back(),
  );
}
function compiledReport() {
  return (
    '<dl class="report-final">' +
    finale.report
      .map(([field, value]) => "<dt>" + field + "</dt><dd>" + value + "</dd>")
      .join("") +
    "</dl>"
  );
}
function boardActions(action) {
  const [verb, id] = action.split("-"),
    i = Number(id);
  if (
    verb === "read" &&
    finale.stage === "gather" &&
    turnEvidence().some((c) => c[0] === id)
  ) {
    finale.seen.add(id);
    return finalGather(id);
  }
  if (
    action === "open-board" &&
    finale.stage === "gather" &&
    finale.seen.size === 5
  ) {
    finale.stage = "timeline";
    refresh();
    return finalTimeline();
  }
  if (finale.stage === "timeline") {
    if (verb === "pick") {
      finale.selected = id;
      return finalTimeline("final-pick-" + id);
    }
    if (verb === "slot") {
      if (!finale.selected)
        return feedbackFinal(
          null,
          "Selecione primeiro um cartão de evidência.",
        );
      finale.place(finale.selected, i);
      return finalTimeline("final-slot-" + i);
    }
    if (action === "check-time") {
      if (finale.slots.includes(null))
        return feedbackFinal(
          null,
          "Preencha as cinco posições antes de conferir.",
        );
      if (finale.slots.join("") !== "ABCDE")
        return feedbackFinal(
          "timeline",
          "Compare o início do turno, o login, o tráfego das 09:14 e a primeira indisponibilidade. A recuperação vem após a contenção.",
        );
      return finalMilestone(
        "timeline",
        20,
        "hypothesis",
        "TIMELINE RECONSTRUCTED",
        "Excelente! Agora conseguimos visualizar a sequência dos acontecimentos.",
      );
    }
  }
  if (verb === "hyp" && finale.stage === "hypothesis") {
    if (i !== 1)
      return feedbackFinal(
        "correlation",
        "A sequência justifica investigar relações. Os horários não identificam um atacante comum nem descartam a possibilidade de ligação.",
      );
    finale.stage = "correlation";
    refresh();
    return show(
      "final-lead",
      "NOVA EVIDÊNCIA",
      "Extrato de inventário disponível",
      "<p>Rafael localizou os identificadores dos ativos nos dois registros. Confira a correspondência no terminal de auditoria.</p>" +
        back(),
    );
  }
  if (verb === "link" && finale.stage === "correlation") {
    if (i !== 1)
      return feedbackFinal(
        "correlation",
        "Compare o campo de ativo nos dois registros. A origem das escritas posteriores permanece desconhecida.",
      );
    return finalMilestone(
      "correlation",
      20,
      "impact",
      "CORRELATION IDENTIFIED",
      "O mesmo ativo recebeu as tentativas de acesso e registrou escritas posteriores. O identificador confirma o servidor envolvido. A causa das escritas continua em investigação.",
    );
  }
  if (action === "check-impact" && finale.stage === "impact") {
    const wrong = finale.impacts.findIndex(
      (v, k) => v !== finalCopy.impactTypes[k],
    );
    if (wrong !== -1)
      return feedbackFinal(
        finale.impacts.includes("") ? null : "impact",
        [
          "No primeiro caso, considere quem poderia ver os dados.",
          "No segundo caso, os documentos sofreram alterações indevidas.",
          "No terceiro caso, a equipe não conseguia usar os documentos.",
        ][wrong],
      );
    return finalMilestone(
      "impact",
      20,
      "report",
      "Impacto registrado",
      "Um mesmo incidente pode afetar mais de uma dimensão. A extração de dados continua sem confirmação.",
    );
  }
  if (action === "file" && finale.stage === "report") {
    if (finale.answers.includes(""))
      return feedbackFinal(null, "Preencha os cinco campos de conclusão.");
    if (finale.answers.includes("2"))
      return feedbackFinal(
        "report",
        "Revise as conclusões sobre autoria, comprometimento, resgate e risco residual. Cada afirmação precisa de uma evidência.",
      );
    if (finale.prevention.size < 2)
      return feedbackFinal(
        null,
        "Escolha duas ou mais recomendações para o plano preventivo.",
      );
    finale.report = finalCopy.fields.map(([field, options], k) => [
      field,
      options[Number(finale.answers[k])],
    ]);
    finale.report.push([
      "RECOMMENDATIONS",
      [...finale.prevention]
        .map((k) => finalCopy.recommendations[k])
        .join(" · "),
    ]);
    finale.award("report", 25);
    finale.award("recommend", 15);
    finale.stage = "meeting";
    refresh();
    return show(
      "final-preview",
      "RELATÓRIO CONSOLIDADO",
      "Pronto para a reunião",
      compiledReport() +
        fb("revise", "Revisar escolhas") +
        btn("resume", "Ir à sala de reunião", true),
    );
  }
  if (action === "revise" && finale.stage === "meeting") {
    finale.stage = "report";
    refresh();
    return finalDraft();
  }
}
document.addEventListener("change", (e) => {
  if (!finale.active) return;
  const t = e.target;
  if (t.matches("[data-impact]"))
    finale.impacts[Number(t.dataset.impact)] = t.value;
  if (t.matches("[data-answer]"))
    finale.answers[Number(t.dataset.answer)] = t.value;
  if (t.matches("[data-prevent]")) {
    const i = Number(t.dataset.prevent);
    if (t.checked) finale.prevention.add(i);
    else finale.prevention.delete(i);
  }
});
document.addEventListener("dragstart", (e) => {
  const card = e.target.closest("[data-card]");
  if (card) e.dataTransfer.setData("text/plain", card.dataset.card);
});
document.addEventListener("dragover", (e) => {
  if (e.target.closest("[data-slot]")) e.preventDefault();
});
document.addEventListener("drop", (e) => {
  const slot = e.target.closest("[data-slot]");
  if (slot && finale.active && finale.stage === "timeline") {
    e.preventDefault();
    finale.place(
      e.dataTransfer.getData("text/plain"),
      Number(slot.dataset.slot),
    );
    finalTimeline("final-slot-" + slot.dataset.slot);
  }
});

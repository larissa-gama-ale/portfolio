"use strict";
function finalStart() {

  finale.active = true;
  finale.reset();
  finalRoom("investigation");
  $(".objective strong").textContent = "MISSÃO 05";
  refresh();
  show(
    "final-brief",
    "CAMILA / THE FINAL INVESTIGATION",
    "O último alerta",
    finalCopy.briefing.map((t) => "<p>" + t + "</p>").join("") +
      btn("resume", "Reconstrua a linha do tempo →", true),
  );
}
function finalMilestone(key, points, next, title, message) {
  finale.award(key, points);
  finale.stage = next;
  refresh();
  tones.play("decision");
  show(
    "final-step",
    "INVESTIGAÇÃO / EVIDÊNCIA REGISTRADA",
    title,
    "<p>" + message + "</p><p>" + finalCopy.objectives[next] + "</p>" + back(),
  );
}
function caseMeeting() {
  show(
    "final-meeting",
    "CAMILA / REUNIÃO DE ENCERRAMENTO",
    "Apresentar o relatório",
    "<blockquote>“Chegou o momento de apresentar nossas conclusões.”</blockquote>" +
      compiledReport() +
      fb("present", "Apresentar à equipe", true),
  );
}
function finalJournal() {
  show(
    "final-history",
    "DIÁRIO DO ANALISTA",
    "Investigação final",
    "<p>" +
      finalCopy.objectives[finale.stage] +
      "</p><p>Dossiês reunidos: " +
      finale.seen.size +
      "/5. Missão 05: " +
      finale.total +
      "/100. Total do turno: " +
      finale.accumulated +
      "/500.</p>" +
      (finale.report ? compiledReport() : "") +
      (B.active ? cb("journal", "Consultar Missão 04") : btn("missions","Ver resultados por missão")) +
      (finale.stage === "complete"
        ? fb("reveal", "Ver apresentação de Larissa", true)
        : "") +
      back(),
  );
}
function finalSpeech() {
  const lines = finalCopy.dialogue;
  show(
    "final-speech",
    "CENTRAL SOC / FIM DO TURNO",
    "Camila",
    "<blockquote>“" +
      lines[finale.speech] +
      "”</blockquote>" +
      fb(
        "next-line",
        finale.speech === lines.length - 1
          ? "Olhar para o monitor →"
          : "Continuar",
        true,
      ),
  );
}
function finalAward() {
  finale.stage = "complete";
  refresh();
  tones.play("complete");
  if (!preferences.reduced) {
    const camera = office.cameras.main;
    camera.stopFollow();
    camera.pan(275, 98, 850, "Sine.easeInOut");
    camera.zoomTo(camera.zoom * 1.15, 850);
  }
  scoreOutcome();
}
function destination(key, label) {
  const value = finalLinks[key];
  if (!value) return "<button disabled>" + label + "</button>";
  try {
    const url = new URL(value);
    if (url.protocol === "https:")
      return (
        '<a class="portfolio-link" target="_blank" rel="noopener noreferrer" href="' +
        url.href.replace(/"/g, "%22") +
        '">' +
        label +
        " ↗</a>"
      );
  } catch {}
  return "<button disabled>" + label + "</button>";
}
function revealAnalyst() {
  show(
    "final-profile",
    "BEHIND THE MISSION",
    "LARISSA GAMA ALECRIM",
    '<div class="future-professional">MEET THE FUTURE CYBERSECURITY PROFESSIONAL</div><div class="profile-role">COMPUTER SCIENCE | CYBERSECURITY</div>' +
      finalCopy.profile.map((t) => "<p>" + t + "</p>").join("") +
      '<div class="profile-actions">' +
      // target="_top": o jogo roda em iframe na home; o portfólio deve abrir na janela inteira
      '<a class="portfolio-link profile-main" href="./portfolio" target="_top">CONHEÇA A LARISSA<span aria-hidden="true">→</span></a>' +
      destination("github", "GITHUB") +
      destination("blog", "BLOG CYBERLARY") +
      destination("linkedin", "LINKEDIN") +
      fb("campaign", "JOGAR NOVAMENTE") +
      "</div>" +
      "<p>"+scores.best.size+"/5 missões concluídas · " +
      finale.accumulated +
      "/500</p>" +
      fb("replay", "REPLAY MISSIONS") +
      btn("exit", "Voltar à página inicial"),
  );
}
function interactFinal(id) {
  if (finale.stage === "ending" && id === "camila") return finalSpeech();
  if (finale.stage === "complete" && id === "monitor") return revealAnalyst();
  if (id === "board" && finale.stage === "gather") return finalGather();
  if (id === "board" && finale.stage === "timeline") return finalTimeline();
  if (id === "camila" && finale.stage === "hypothesis")
    return finalHypotheses();
  if (id === "analysis" && finale.stage === "correlation")
    return finalCorrelation();
  if (id === "analysis" && finale.stage === "impact") return finalImpact();
  if (id === "desk" && finale.stage === "report") return finalDraft();
  if (id === "meetingDoor" && finale.stage === "meeting") {
    finale.stage = "present";
    finalRoom("meeting");
    refresh();
    return;
  }
  if (id === "table" && finale.stage === "present") return caseMeeting();
  const actor = [...finalMap.staff, ...finalTerminals()].find(
    (o) => o.id === id,
  );
  show(
    "final-talk",
    "NEXUS TECH / INVESTIGAÇÃO",
    actor.name,
    "<p>" + finalCopy.objectives[finale.stage] + "</p>" + back(),
  );
}
function finalAction(action) {
  if (action === "start" && !finale.active) return finalStart();
  if (!finale.active && !["reveal","bio","replay","campaign","again"].includes(action)) return;
  if (action === "journal") return finalJournal();
  if (action === "present" && finale.stage === "present") {
    const r = finalCopy.reactions;
    return show(
      "final-approved",
      "REUNIÃO / NEXUS TECH",
      "FINAL REPORT APPROVED",
      "<p><b>Camila</b> · " +
        r[0] +
        "</p><p><b>Rafael</b> · " +
        r[1] +
        " Vou acompanhar o plano: " +
        finale.report[5][1] +
        ".</p><p><b>Daniel</b> · " +
        r[2] +
        " O registro de sistemas afetados será usado na continuidade operacional.</p><p><b>Marina</b> · " +
        r[3] +
        "</p>" +
        fb("soc", "Voltar à central SOC →", true),
    );
  }
  if (action === "soc" && finale.stage === "present") {
    finale.stage = "ending";
    finalRoom("soc");
    const camila = finalMap.staff.find((n) => n.id === "camila");
    camila.x = 159;
    if (preferences.reduced) camila.sprite.x = 159;
    else office.tweens.add({ targets: camila.sprite, x: 159, duration: 700 });
    refresh();
    finale.speech = 0;
    return finalSpeech();
  }
  if (action === "next-line" && finale.stage === "ending") {
    if (finale.speech < finalCopy.dialogue.length - 1) {
      finale.speech++;
      return finalSpeech();
    }
    return finalAward();
  }
  {
    if (action === "reveal") return revealAnalyst();
    if (action === "bio")
      return show(
        "final-bio",
        "MEET THE FUTURE CYBERSECURITY PROFESSIONAL",
        "Larissa Gama Alecrim",
        "<p>Estudante de Ciência da Computação na Universidade Veiga de Almeida, Larissa tem interesse em operações de segurança, análise de ameaças e resposta a incidentes.</p><p>Conquistou o 2º lugar como aluna destaque na GloboSec Week 2026.</p>" +
          destination("linkedin", "LINKEDIN") +
          fb("reveal", "Voltar à apresentação") +
          btn("exit", "Página inicial"),
      );
    if (action === "replay") return selectMenu();
    if (action === "campaign") return selectMission(1);
    if (action === "again") return selectMission(5);
  }
  return boardActions(action);
}

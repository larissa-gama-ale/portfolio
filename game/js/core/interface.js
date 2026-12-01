"use strict";
const $ = (selector) => document.querySelector(selector);
const panel = $("#panel"),
  content = $("#content");
let screen = "",
  returnFocus = null;
const btn = (action, label, primary = false) =>
  '<button data-do="' +
  action +
  '" class="' +
  (primary ? "primary" : "") +
  '">' +
  label +
  "</button>";
const back = () => btn("resume", soc.active?"Voltar à central":"Voltar ao escritório");
function show(key, kicker, title, body, focusAction) {
  office.stop();
  if (!panel.open) returnFocus = document.activeElement;
  screen = key;
  content.dataset.screen=key;
  content.innerHTML =
    '<div class="sheet-top"><small>' +
    kicker +
    '</small><span aria-hidden="true">N╱</span></div><h2 id="panel-title" tabindex="-1">' +
    title +
    "</h2>" +
    body;
  if(["intro","pause","complete","soc-complete","net-complete","crisis-complete"].includes(key)){
    content.insertAdjacentHTML("beforeend",btn("missions","SELECIONAR MISSÃO")+btn("portfolio","EXPLORAR PORTFÓLIO")+(scores.won?btn("show-award","MISSION ACCOMPLISHED · Ver conquista final",true):""));
  }
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
  (focusAction
    ? content.querySelector('[data-do="' + focusAction + '"]')
    : $("#panel-title")
  )?.focus({ preventScroll: true });
}
function refresh() {
  recordCompletion();
  if(finale.active)$("#incident-status").hidden=true;else updateIncidentHUD();
  const points = finale.active?finale.points:blackout.active?blackout.points:net.active?net.points:soc.active?soc.points:run.points;
  $("#objective").textContent = finale.active?finalCopy.objectives[finale.stage]:blackout.active?phases[blackout.phase][1]:net.active?netObjectives[net.stage]:soc.active?socObjectives[soc.stage]:run.stage==="complete"?"Novo chamado no monitor do Financeiro.":mission.objectives[run.stage];
  for (const [key, value] of Object.entries(points))
    $("#" + key).textContent = value + "/" + (finale.active?{security:45,evidence:40,resilience:15}[key]:blackout.active?{security:40,evidence:40,resilience:20}[key]:net.active?{security:45,evidence:40,resilience:15}[key]:soc.active?{security:50,evidence:30,resilience:20}[key]:(key === "resilience" ? 20 : 40));
  $("#guide").disabled = !office.target();
  office.refreshTarget();
}
function resume() {
  panel.close();
  screen = "";
  refresh();
  const previous =
    returnFocus?.isConnected &&
    !returnFocus.disabled &&
    returnFocus !== document.body
      ? returnFocus
      : null;
  (previous || ($("#interact").disabled ? $("#guide") : $("#interact"))).focus({
    preventScroll: true,
  });
}
function intro() {
  show(
    "intro",
    "NEXUS TECH — SECURITY OPERATIONS CENTER",
    "Operation Blackout",
    '<div class="shift"><strong>08:42 AM</strong><span>MONDAY<br>SYSTEM STATUS: NORMAL</span></div><p>Bem-vindo à Nexus Tech. Você é o novo analista de segurança. Sua missão é monitorar os sistemas, investigar atividades suspeitas e proteger os dados da organização.</p>' +
      btn("tutorial", "Iniciar turno →", true) +
      btn("exit", "Voltar ao portfólio"),
  );
}
const controls =
  "<ul><li><strong>Movimento.</strong> Use WASD, setas ou arraste o dedo no cenário. “Ir ao objetivo” caminha até a próxima interação.</li><li><strong>Conversa e investigação.</strong> Aproxime-se de uma pessoa ou computador. Pressione E ou toque no botão de interação.</li><li><strong>Evidências.</strong> Selecione trechos da mensagem para registrar pistas. Consulte o objetivo, as evidências e os conceitos em Diário.</li></ul>";
function tutorial(first) {
  show(
    first ? "tutorial" : "help",
    "GUIA DO ANALISTA",
    "Como jogar",
    (finale.active?"<p>Use E ou o botão de interação. Na linha do tempo, arraste um cartão ou selecione-o e escolha uma posição. Todos os controles também funcionam com Tab e Enter.</p>":blackout.active?"<p>Caminhe com as setas, WASD ou arrastando o dedo no cenário. Use E ou o botão de interação junto ao objetivo. No painel, selecione os equipamentos e confirme sua decisão. O diário reúne as evidências e os resultados.</p>":net.active?'<p>Use WASD, setas ou arraste o dedo no cenário para caminhar. Aproxime-se do alvo e use E ou o botão de interação. “Ir ao objetivo” também percorre a sala.</p><p>No mapa, toque nos dispositivos e nas conexões A, B e C. Pelo teclado, use Tab para selecionar e Enter ou espaço para inspecionar. Marque o evento prioritário e confirme sua análise.</p>':controls) + (first ? btn("start", "Entrar no escritório →", true) : back()),
  );
}
function journal(previous=false) {
  if(finale.active && previous!==true)return finalJournal();
  if(blackout.active && previous!==true)return crisisJournal();
  if(net.active && previous!==true)return netJournal();
  if(soc.active && previous!==true)return socJournal();
  const entries = mission.clues
    .filter((c) => run.found.has(c.id))
    .map((c) => "<li><b>" + c.label + "</b> · " + c.note + "</li>")
    .join("");
  const decisions = run.history
    .map((d) => "<li>" + d.label + " <strong>" + d.result + ".</strong></li>")
    .join("");
  show(
    "journal",
    "DIÁRIO DO ANALISTA",
    "O e-mail suspeito",
    "<p>" +
      mission.objectives[run.stage] +
      "</p><h3>Evidências · " +
      run.found.size +
      "/5</h3>" +
      (entries
        ? "<ol>" + entries + "</ol>"
        : "<p>Nenhuma pista registrada.</p>") +
      "<h3>Aprendizagem</h3><p>" +
      (run.stage === "complete"
        ? mission.lessons
        : "Inspecione o e-mail e compare o remetente com o diretório oficial.") +
      "</p>" +
      (decisions
        ? "<h3>Decisões registradas</h3><ol>" + decisions + "</ol>"
        : "") +
      "<details><summary>Critérios de pontuação · até 100 pontos</summary><p>Cada pista única vale 8 pontos de evidência (40). A primeira decisão define os pontos de segurança e resiliência: reportar vale 40 + 20; ignorar, 25 + 15; fornecer a senha simulada, 10 + 5. As tentativas ficam no diário. O tempo não afeta a nota.</p></details>" +
      (soc.active?btn("soc-journal","Voltar ao diário do SOC"):back()),
  );
}
function settings() {
  show(
    "settings",
    "PREFERÊNCIAS",
    "Configurações",
    '<label><input id="sound" type="checkbox" ' +
      (preferences.sound ? "checked" : "") +
      '> Ativar efeitos sonoros</label><label><input id="motion" type="checkbox" ' +
      (preferences.reduced ? "checked" : "") +
      "> Reduzir animações</label>" +
      btn("controls", "Consultar controles") +
      btn("restart", "Reiniciar missão") +
      back(),
  );
}
function inspectEmail() {
  const clues = mission.clues
    .map(
      (c) =>
        '<button class="clue" data-do="clue-' +
        c.id +
        '" aria-pressed="' +
        run.found.has(c.id) +
        '"><small>' +
        c.label +
        (run.found.has(c.id) ? " · MARCADO" : "") +
        "</small><span>" +
        c.text +
        "</span></button>",
    )
    .join("");
  show(
    "mail",
    "FINANCEIRO / CAIXA DE ENTRADA",
    "Mensagem para Marina",
    '<p>Marque os cinco sinais que merecem verificação. No diretório interno, o Financeiro usa <b>nexus-tech.example</b>.</p><div class="mail">' +
      clues +
      '</div><p id="clue-note" role="status">Selecione um elemento para inspecioná-lo.</p><div class="mail-foot"><strong id="count">' +
      run.found.size +
      '/5 pistas</strong><button class="primary" data-do="decide" ' +
      (run.found.size === 5 ? "" : "disabled") +
      ">Escolher resposta →</button></div>" +
      back(),
  );
}
function decisions() {
  show(
    "decisions",
    "MISSÃO 01 / RESPOSTA",
    "O que você orienta Marina a fazer?",
    '<p>As pistas já estão no diário. Escolha uma conduta para a situação.</p><div class="choices">' +
      mission.decisions.map((d) => btn("choice-" + d.id, d.label)).join("") +
      "</div>" +
      btn("mail", "Reexaminar mensagem"),
  );
}
function choose(id) {
  const result = run.decide(id);
  if (!result) return;
  refresh();
  tones.play(run.stage === "complete" ? "complete" : "decision");
  if (run.stage === "complete") {
    show(
      "complete",
      "MISSÃO 01 CONCLUÍDA · THREAT REPORTED",
      result.result,
      "<p>" +
        result.note +
        "</p><p>" +
        mission.lessons +
        '</p><div class="total"><b>'+Object.values(run.points).reduce((a,b)=>a+b,0)+' / 100</b><span>Segurança '+run.points.security+' · Evidências '+run.points.evidence+' · Resiliência '+run.points.resilience+'</span></div>' +
        btn("soc-call","Atender chamado do SOC →",true) + btn("journal", "Consultar diário") +
        btn("restart", "Jogar novamente") +
        btn("exit", "Voltar ao portfólio"),
    );
  } else {
    show(
      "feedback",
      "CONSEQUÊNCIA SIMULADA",
      result.result,
      "<p>" +
        result.note +
        "</p><p>Sua tentativa foi registrada no diário. Reavalie a decisão com Marina.</p>" +
        btn("decide", "Tentar outra resposta", true) +
        btn("mail", "Reexaminar pistas"),
    );
  }
}
function interact() {
  if (panel.open) return;
  const near = office.nearest();
  if (!near) return;
  office.gesture(near.id);
  tones.play(near.id === "marina" ? "alert" : "interact");
  if (!soc.active && near.id === "computer" && run.stage === "computer") {
    inspectEmail();
    return;
  }
  if(finale.active)return interactFinal(near.id);
  if(blackout.active)return interactCrisis(near.id);
  if(net.active)return interactNetwork(near.id);
  if(soc.active)return interactSOC(near.id);
  if(near.id==="computer" && run.stage==="complete")return socCall();
  const lines = {
    marina:
      run.stage === "marina"
        ? "Você pode verificar esta mensagem? Ela diz que preciso confirmar minha senha imediatamente."
        : run.stage === "complete"
          ? "Obrigada por conferir com o Financeiro. Já avisei meus colegas."
          : "A mensagem está aberta na minha estação, logo à direita. O ramal oficial está no diretório.",
    rafael:
      "Sou do Suporte de TI. Se precisar confirmar a origem de uma mensagem, use o contato do diretório interno.",
    daniel:
      "O Financeiro precisa continuar trabalhando com segurança. Me avise se houver impacto na operação.",
    camila:
      run.stage === "complete"
        ? "Recebi seu relato. Vamos procurar mensagens semelhantes e orientar o Financeiro."
        : "Sou a Camila, da Segurança. Comece ouvindo a Marina. Registre o que você observar antes de escolher uma resposta.",
  };
  show(
    "talk",
    "CONVERSA / " +
      {
        marina: "FINANCEIRO",
        rafael: "SUPORTE DE TI",
        daniel: "OPERAÇÕES",
        camila: "GESTÃO DE SEGURANÇA",
      }[near.id],
    near.name,
    "<blockquote>“" +
      lines[near.id] +
      "”</blockquote>" +
      (near.id === "marina" && run.stage === "marina"
        ? btn("accept", "Vou investigar →", true)
        : back()),
  );
}
function exitGame() {
  if (window.parent !== window) window.parent.postMessage("blackout:exit", "*");
  else location.assign("./");
}
function act(action) {
  if(action==="missions")return selectMenu();
  if(action==="leave-menu")return leaveMenu();
  if(action.startsWith("play-"))return selectMission(Number(action.slice(5)));
  if(action==="portfolio")return revealAnalyst();
  if(action==="show-award")return showVictory();
  if(action.startsWith("final-"))return finalAction(action.slice(6));
  if(action.startsWith("crisis-"))return crisisAction(action.slice(7));
  if(action.startsWith("net-"))return networkAction(action.slice(4));
  if(action.startsWith("soc-"))return socAction(action.slice(4));
  if (action.startsWith("clue-")) {
    const id = action.slice(5),
      clue = mission.clues.find((c) => c.id === id);
    run.inspect(id);
    refresh();
    tones.play("interact");
    const button = content.querySelector('[data-do="' + action + '"]');
    button.setAttribute("aria-pressed", "true");
    button.querySelector("small").textContent = clue.label + " · MARCADO";
    $("#clue-note").textContent = clue.note;
    $("#count").textContent = run.found.size + "/5 pistas";
    content.querySelector('[data-do="decide"]').disabled = run.found.size !== 5;
    return;
  }
  if (action.startsWith("choice-")) {
    choose(action.slice(7));
    return;
  }
  switch (action) {
    case "tutorial":
      tutorial(true);
      break;
    case "start":
      run.start();
      resume();
      break;
    case "accept":
      run.talk();
      resume();
      break;
    case "decide":
      if (run.found.size === 5) decisions();
      break;
    case "mail":
      inspectEmail();
      break;
    case "settings":
      settings();
      break;
    case "controls":
      tutorial(false);
      break;
    case "resume":
      resume();
      break;
    case "journal":
      journal();
      break;
    case "restart":
      show(
        "restart",
        finale.active?"MISSÃO 05":blackout.active?"MISSÃO 04":net.active?"MISSÃO 03":soc.active?"MISSÃO 02":"MISSÃO 01",
        "Reiniciar investigação?",
        "<p>As pistas e decisões desta rodada serão apagadas.</p>" +
          btn("reset", "Reiniciar agora", true) +
          back(),
      );
      break;
    case "reset":
      if(finale.active){finalStart();break;}
      if(blackout.active){crisisStart();break;}
      if(net.active){netStart();break;}
      if(soc.active){office.enterSOC();resume();break;}
      run.reset();
      office.resetPlayer();
      refresh();
      intro();
      break;
    case "exit":
      exitGame();
      break;
  }
}
content.addEventListener("click", (event) => {
  const button = event.target.closest("[data-do]");
  if (button) act(button.dataset.do);
});
function applyMotion() {
  document.body.classList.toggle("reduced", preferences.reduced);
}
systemMotion.addEventListener("change", (event) => {
  preferences.reduced = event.matches;
  applyMotion();
  if (screen === "settings") settings();
});
content.addEventListener("change", (event) => {
  if (event.target.id === "sound") {
    preferences.sound = event.target.checked;
    tones.play("decision");
  }
  if (event.target.id === "motion") {
    preferences.reduced = event.target.checked;
    applyMotion();
  }
});
function pause() {
  show(
    "pause",
    "TURNO SUSPENSO",
    "Missão pausada",
    "<p>Seu progresso está guardado nesta sessão.</p>" +
      btn("resume", "Continuar", true) +
      btn("exit", "Voltar ao portfólio"),
  );
}
panel.addEventListener("cancel", (event) => {
  event.preventDefault();
  if (!soc.active && run.stage === "intro") intro();
  else resume();
});
$("#choose-mission").onclick=selectMenu;
$("#journal").onclick = journal;
$("#help").onclick = () => tutorial(false);
$("#settings").onclick = settings;
$("#pause").onclick = pause;
$("#exit").onclick = () =>
  show(
    "exit",
    "PORTFÓLIO",
    "Encerrar o turno?",
    "<p>Sair encerra esta rodada. Você pode iniciar uma nova missão pela página inicial.</p>" +
      btn("exit", "Sair para o portfólio", true) +
      back(),
  );
$("#guide").onclick = () => office.guide();
$("#interact").onclick = interact;
const directions = {
  ArrowUp: "up",
  KeyW: "up",
  ArrowDown: "down",
  KeyS: "down",
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
};
window.addEventListener("keydown", (event) => {
  if (panel.open || event.ctrlKey || event.metaKey || event.altKey) return;
  if (directions[event.code]) {
    event.preventDefault();
    office.held.add(directions[event.code]);
  }
  if (event.code === "KeyE" && !event.repeat) {
    event.preventDefault();
    interact();
  }
  if (event.code === "Escape") {
    event.preventDefault();
    pause();
  }
});
window.addEventListener("keyup", (event) =>
  office.held.delete(directions[event.code]),
);
window.addEventListener("blur", () => office.stop());
document.addEventListener("visibilitychange", () => {
  if (document.hidden && !panel.open && office.player) pause();
});
// Joystick invisível: tocar no cenário define o centro; deslizar o dedo move o
// personagem nessa direção (qualquer ângulo, mesma velocidade do teclado).
// Só responde a toque/caneta: o mouse no desktop continua sem efeito.
const touchDevice =
  navigator.maxTouchPoints > 0 || matchMedia("(any-pointer: coarse)").matches;
document.documentElement.classList.toggle("touch", touchDevice);
const stick = { id: null, x: 0, y: 0 };
const STICK_DEAD = 12; // px ignorados (toques curtos, tremidas)
const STICK_RANGE = 60; // além disso, o centro acompanha o dedo
const world = $("#world");
function releaseStick() {
  stick.id = null;
  office.stick.x = office.stick.y = 0;
}
world.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "mouse" || stick.id !== null || panel.open) return;
  event.preventDefault();
  stick.id = event.pointerId;
  stick.x = event.clientX;
  stick.y = event.clientY;
  try {
    world.setPointerCapture(event.pointerId);
  } catch {}
});
world.addEventListener("pointermove", (event) => {
  if (event.pointerId !== stick.id || panel.open) return;
  let dx = event.clientX - stick.x,
    dy = event.clientY - stick.y;
  const distance = Math.hypot(dx, dy);
  if (distance > STICK_RANGE) {
    stick.x = event.clientX - (dx / distance) * STICK_RANGE;
    stick.y = event.clientY - (dy / distance) * STICK_RANGE;
  }
  if (distance < STICK_DEAD) dx = dy = 0;
  office.stick.x = dx ? dx / distance : 0;
  office.stick.y = dy ? dy / distance : 0;
});
for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
  world.addEventListener(type, (event) => {
    if (event.pointerId === stick.id) releaseStick();
  });
world.addEventListener("contextmenu", (event) => {
  if (touchDevice) event.preventDefault();
});
function ready() {
  applyMotion();
  refresh();
  intro();
}
if (office.player) ready();
else window.addEventListener("office-ready", ready, { once: true });

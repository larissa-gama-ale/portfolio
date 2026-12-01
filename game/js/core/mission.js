"use strict";
const mission = {
  objectives: {
    intro: "Apresente-se ao Financeiro.",
    marina: "Converse com Marina, no Financeiro.",
    computer: "Investigue a mensagem no computador de Marina.",
    complete: "Missão concluída. Consulte seu diário de investigação.",
  },
  clues: [
    {
      id: "sender",
      label: "Remetente",
      text: "Financeiro",
      note: "O nome exibido pode ser escolhido pelo remetente. Confirme a identidade por um contato já conhecido.",
    },
    {
      id: "domain",
      label: "Domínio",
      text: "financeiro@nexus-tech-suporte.example",
      note: "O domínio oficial da empresa fictícia é nexus-tech.example. O sufixo “-suporte” identifica outro domínio.",
    },
    {
      id: "urgency",
      label: "Assunto",
      text: "URGENTE — Sua conta será bloqueada!",
      note: "A ameaça de bloqueio imediato pressiona você a agir antes de verificar a mensagem.",
    },
    {
      id: "password",
      label: "Mensagem",
      text: "Identificamos um problema com sua conta corporativa. Confirme suas credenciais imediatamente para evitar o bloqueio.",
      note: "Pedir credenciais por um link inesperado é um sinal de engenharia social.",
    },
    {
      id: "link",
      label: "Destino do botão",
      text: "VERIFICAR CONTA",
      note: "Destino simulado: acesso-nexus.example/validar. O endereço é diferente do portal corporativo conhecido.",
    },
  ],
  decisions: [
    {
      id: "submit",
      label: "Acessar o link e inserir a senha.",
      result: "Credenciais em risco",
      note: "Na simulação, a página falsa poderia capturar a senha. Feche a mensagem e procure o Financeiro pelo diretório oficial.",
    },
    {
      id: "ignore",
      label: "Ignorar o e-mail e seguir trabalhando.",
      result: "Campanha sem aviso",
      note: "Marina evitou uma exposição imediata, mas a equipe continua sem saber da mensagem. Reportar permite procurar outros destinatários.",
    },
    {
      id: "report",
      label: "Verificar por canal oficial e reportar, mantendo o link fechado.",
      result: "PHISHING IDENTIFIED",
      note: "O Financeiro confirmou por um ramal conhecido que não enviou a mensagem. O SOC recebeu o relato e pode orientar os demais funcionários.",
    },
  ],
  lessons:
    "Engenharia social explora confiança e pressão. Profissionais de segurança analisam os sinais em conjunto, verificam a origem e orientam quem recebeu a mensagem.",
};
class MissionState {
  constructor() {
    this.reset();
  }
  reset() {
    this.stage = "intro";
    this.found = new Set();
    this.history = [];
  }
  start() {
    if (this.stage === "intro") this.stage = "marina";
  }
  talk() {
    if (this.stage === "marina") this.stage = "computer";
  }
  inspect(id) {
    if (
      this.stage === "computer" &&
      mission.clues.some((clue) => clue.id === id)
    )
      this.found.add(id);
  }
  decide(id) {
    const choice = mission.decisions.find((option) => option.id === id);
    if (
      this.stage !== "computer" ||
      this.found.size !== mission.clues.length ||
      !choice
    )
      return;
    this.history.push(choice);
    if (id === "report") this.stage = "complete";
    return choice;
  }
  get points() {
    return {
      security: this.stage === "complete" ? ({submit:10,ignore:25,report:40}[this.history[0].id]) : 0,
      evidence: this.found.size * 8,
      resilience: this.stage === "complete" ? ({submit:5,ignore:15,report:20}[this.history[0].id]) : 0,
    };
  }
}
const run = new MissionState();
const systemMotion = matchMedia("(prefers-reduced-motion: reduce)");
const preferences = { reduced: systemMotion.matches, sound: false };
class AudioManager {
  play(cue) {
    if (!preferences.sound) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    this.context ??= new Audio();
    const context = this.context;
    if (context.state !== "running") {
      context.resume().catch(() => {});
    }
    const notes = {
      step: 120,
      interact: 420,
      alert: 290,
      decision: 510,
      complete: 760,
    };
    const oscillator = context.createOscillator(),
      gain = context.createGain();
    oscillator.frequency.value = notes[cue];
    oscillator.type = "sine";
    gain.gain.setValueAtTime(
      cue === "step" ? 0.015 : 0.045,
      context.currentTime,
    );
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.12);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.13);
  }
}
const tones = new AudioManager();

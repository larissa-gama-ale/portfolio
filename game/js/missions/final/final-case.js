"use strict";
// Portuguese narrative and editable portfolio destinations.
const finalLinks = {
  linkedin: "https://www.linkedin.com/in/larissa-gama-alecrim/",
  github: "https://github.com/larissa-gama-ale",
  blog: "https://cyberlary.blogspot.com/",
};
const finalCopy = {
  briefing: [
    "Conseguimos conter as ameaças e recuperar os serviços, mas ainda não terminamos nosso trabalho.",
    "Precisamos reconstruir os acontecimentos, identificar possíveis relações e preparar um relatório para a empresa.",
    "Uma investigação de segurança não termina quando os sistemas voltam a funcionar.",
  ],
  objectives: {
    gather: "Reúna os cinco dossiês no painel principal.",
    timeline: "Reconstitua a sequência no painel de linha do tempo.",
    hypothesis: "Discuta as hipóteses com Camila.",
    correlation: "Compare os dois registros no terminal de auditoria.",
    impact: "Classifique os impactos na mesa de análise.",
    report: "Prepare o relatório no terminal de redação.",
    meeting: "Entre na sala de reunião para apresentar o relatório.",
    present: "Apresente as conclusões à equipe.",
    ending: "Encontre Camila na central SOC.",
    complete: "Acesse o encerramento no monitor principal.",
  },
  hypotheses: [
    "Todos os incidentes foram necessariamente causados pelo mesmo atacante.",
    "Alguns eventos podem estar relacionados. Precisamos de evidências adicionais.",
    "Nenhum dos eventos merece investigação.",
  ],
  correlations: [
    "A WS-07 causou a alteração dos arquivos.",
    "Os dois registros se referem ao mesmo servidor de arquivos.",
    "O remetente do e-mail usou a conta admin.",
  ],
  impactTypes: ["Confidencialidade", "Integridade", "Disponibilidade"],
  impactEvents: [
    "Tentativa de consultar dados sensíveis pela sessão administrativa. A exposição é possível, sem confirmação de extração.",
    "Alterações não autorizadas confirmadas pela equipe no servidor de arquivos.",
    "Documentos inacessíveis e faturamento temporariamente interrompido.",
  ],
  recommendations: [
    "Treinamento de conscientização",
    "Autenticação multifator",
    "Monitoramento de segurança",
    "Segmentação de rede",
    "Gestão de vulnerabilidades",
    "Backups testados",
    "Plano de resposta a incidentes",
  ],
  dialogue: [
    "Você chegou até aqui.",
    "Investigou mensagens suspeitas, analisou registros, protegeu a rede e ajudou a recuperar sistemas.",
    "Mas existe algo ainda mais importante. A cibersegurança não protege apenas computadores.",
    "Ela protege pessoas, informações, serviços e a confiança de quem depende da tecnologia.",
    "Por trás de cada sistema protegido, existem profissionais que estudam, investigam e trabalham para reduzir riscos.",
  ],
  profile: [
    "Durante esta experiência, você conheceu alguns dos desafios enfrentados por profissionais de cibersegurança.",
    "É nessa área que Larissa Gama Alecrim está construindo sua trajetória acadêmica e profissional.",
    "Estudante de Ciência da Computação, Larissa desenvolve conhecimentos relacionados à proteção de sistemas, investigação de ameaças e operações de segurança.",
  ],
  reactions: [
    "Uma boa investigação precisa distinguir fatos confirmados de hipóteses.",
    "Com essas informações, podemos melhorar nossos controles técnicos.",
    "Agora conseguimos compreender melhor os impactos para a empresa.",
    "Também entendemos como nossas atitudes podem ajudar a prevenir incidentes.",
  ],
  fields: [
    [
      "INCIDENT SUMMARY",
      [
        "A equipe investigou quatro alertas e restabeleceu os serviços.",
        "Houve incidentes de autenticação, rede e arquivos, além do phishing reportado.",
        "Um único atacante foi confirmado em todos os incidentes.",
      ],
    ],
    [
      "EVIDENCE",
      [
        "Logs de admin e relato do administrador.",
        "Auditoria do servidor e cinco fontes preservadas no laboratório.",
        "Coincidência de horário comprova autoria.",
      ],
    ],
    [
      "AFFECTED SYSTEMS",
      [
        "Servidor de arquivos alterado e Financeiro indisponível por dependência.",
        "Conta administrativa sob investigação e WS-07 isolada.",
        "Todos os servidores foram comprometidos.",
      ],
    ],
    [
      "RESPONSE ACTIONS",
      [
        "Preservação de registros e contenção autorizada.",
        "Backup B validado e recuperação por dependências.",
        "Pagamento de resgate efetuado para recuperar os dados.",
      ],
    ],
    [
      "REMAINING RISKS",
      [
        "Autoria e relação causal entre os incidentes continuam em aberto.",
        "É preciso acompanhar novos alertas e conciliar alterações posteriores ao backup.",
        "Toda possibilidade de recorrência foi eliminada.",
      ],
    ],
  ],
};
function turnEvidence() {
  return [
    [
      "A",
      "Phishing",
      "Início do turno",
      "Marina · Financeiro",
      mission.clues.length +
        " sinais registrados. O Financeiro confirmou que não enviou o e-mail.",
    ],
    [
      "B",
      "Autenticação",
      "08:42:10–08:42:18",
      "admin · servidor de autenticação",
      "Três falhas e um sucesso. " +
        (4 + rafaelEvidence.length) +
        " registros e observações reunidos na Missão 02.",
    ],
    [
      "C",
      "Rede",
      "09:14",
      "WORKSTATION-07 → FILE SERVER",
      Object.keys(netProof).length +
        " evidências reunidas. O acesso fora do perfil foi investigado e a estação isolada.",
    ],
    [
      "D",
      "Ransomware",
      "09:31 · primeira falha relatada",
      "Financeiro · FILE SERVER",
      "O servidor sofreu alterações não autorizadas. " +
        incidentClues.length +
        " observações registradas na estação de Marina.",
    ],
    [
      "E",
      "Recuperação",
      "Após a contenção",
      "Laboratório · backup B",
      records.length +
        " fontes preservadas e " +
        restoreSteps.length +
        " serviços ou grupos validados na retomada.",
    ],
  ];
}
class FinalInvestigation {
  constructor() {
    this.active = false;
    this.reset();
  }
  reset() {
    this.stage = "gather";
    this.room = "investigation";
    this.seen = new Set();
    this.slots = Array(5).fill(null);
    this.selected = null;
    this.impacts = ["", "", ""];
    this.answers = Array(5).fill("");
    this.prevention = new Set();
    this.retries = new Set();
    this.awards = {};
    this.speech = 0;
    this.report = null;
  }
  award(key, max) {
    this.awards[key] = max - (this.retries.has(key) ? 5 : 0);
  }
  get points() {
    return {
      evidence: (this.awards.timeline || 0) + (this.awards.correlation || 0),
      security: (this.awards.impact || 0) + (this.awards.report || 0),
      resilience: this.awards.recommend || 0,
    };
  }
  get totals() {
    return scores.metrics;
  }
  get total() {
    return Object.values(this.points).reduce((a, b) => a + b, 0);
  }
  get accumulated() {
    return scores.total;
  }
  place(card, index) {
    if (!this.seen.has(card) || index < 0 || index > 4) return;
    const old = this.slots.indexOf(card);
    if (old >= 0) this.slots[old] = this.slots[index];
    this.slots[index] = card;
    this.selected = null;
  }
}
const finale = new FinalInvestigation();

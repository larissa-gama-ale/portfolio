"use strict";
const authEvents = [
  ["08:42:10","LOGIN FAILED","admin","203.0.113.25"],
  ["08:42:12","LOGIN FAILED","admin","203.0.113.25"],
  ["08:42:14","LOGIN FAILED","admin","203.0.113.25"],
  ["08:42:18","LOGIN SUCCESS","admin","203.0.113.25"],
  ["08:43:02","LOGIN SUCCESS","marina","192.0.2.18"],
  ["08:43:15","LOGIN FAILED","suporte","198.51.100.14"]
];
const socObjectives = {
  alert:"Investigue a atividade suspeita no monitor principal.",
  logs:"Selecione os eventos relacionados no monitor principal.",
  hypothesis:"Interprete os indícios com Camila pelo monitor.",
  rafael:"Converse com Rafael junto aos servidores.",
  response:"Leve as evidências a Camila e decida como responder.",
  prevention:"Planeje com Camila como reduzir o risco de novos acessos.",
  complete:"Investigação concluída. O relatório está no diário."
};
const rafaelEvidence=[
  "O administrador não reconhece o acesso.",
  "A sessão administrativa continua ativa no momento da verificação.",
  "Houve uma tentativa de consultar informações sensíveis. A consulta não comprova que dados foram extraídos."
];
const safeguards=[
  ["Autenticação multifator","Exigir um segundo fator reduz o risco de uso de uma senha exposta."],
  ["Monitoramento de autenticações","Alertar sobre sequências incomuns permite investigar mais cedo."],
  ["Políticas de acesso e proteção de credenciais","Revisar privilégios e proteger credenciais reduz a exposição das contas."]
];
const hypotheses=[
  ["Uma atualização normal do sistema.","Os registros mostram autenticações. Eles não indicam a instalação de uma atualização."],
  ["Uma possível tentativa de acesso indevido à conta administrativa.",""],
  ["Uma falha física no monitor.","O monitor exibe eventos registrados pelo servidor. Uma falha na tela não explicaria a sequência."]
];
const responses=[
  ["Ignorar o alerta porque o login foi bem-sucedido.","Sessão ainda ativa","A sessão continua a solicitar acesso. Uma autenticação bem-sucedida não identifica, por si só, quem usou a conta."],
  ["Desligar imediatamente todos os servidores da empresa.","Serviços indisponíveis","Na simulação, o Financeiro e o atendimento perdem acesso aos sistemas. A interrupção afeta serviços que não apresentavam indícios de comprometimento."],
  ["Acionar a resposta a incidentes, preservar os registros e aplicar contenção autorizada à sessão suspeita.","Sessão contida","A equipe preservou os logs, encerrou a sessão com autorização e iniciou a investigação da conta. Os demais serviços seguem disponíveis."]
];
class SocInvestigation {
  constructor(){this.active=false;this.reset()}
  reset(){
    this.stage="alert";this.selected=new Set();this.measures=new Set();
    this.awards={logs:0,hypothesis:0,response:0,prevention:0};
    this.evidence=new Set();this.history=[];
  }
  get points(){return {security:this.awards.hypothesis+this.awards.response,evidence:this.awards.logs,resilience:this.awards.prevention}}
  get total(){return Object.values(this.awards).reduce((a,b)=>a+b,0)}
  analyze(){
    if(this.stage!=="logs")return false;
    if(!authEvents.every((row,i)=>this.selected.has(i)===(row[2]==="admin")))return false;
    this.awards.logs=30;this.stage="hypothesis";
    for(const i of [...this.selected].sort())this.evidence.add(authEvents[i].join(" · "));
    return true;
  }
  choose(stage,index){
    const options=stage==="hypothesis"?hypotheses:responses;
    if(this.stage!==stage||!options[index])return false;
    const correct=index===(stage==="hypothesis"?1:2);
    const priorError=this.history.some(a=>a.stage===stage&&!a.correct);
    this.history.push({stage,label:options[index][0],correct});
    if(correct){
      this.awards[stage]=(stage==="hypothesis"?20:30)-(priorError?5:0);
      this.stage=stage==="hypothesis"?"rafael":"prevention";
    }
    return correct;
  }
  recordInterview(){
    if(this.stage!=="rafael")return;
    rafaelEvidence.forEach(item=>this.evidence.add(item));this.stage="response";
  }
  finish(){
    if(this.stage!=="prevention"||this.measures.size!==safeguards.length)return false;
    this.awards.prevention=20;this.stage="complete";return true;
  }
}
const soc=new SocInvestigation();

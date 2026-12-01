"use strict";
const blockedFiles=["relatorio_financeiro.pdf","planejamento_2026.xlsx","contratos_clientes.docx","apresentacao_comercial.pptx"];
const incidentClues=[
 ["Mensagem apresentada","Uma nota exige pagamento pela liberação dos documentos. Não há garantia de recuperação."],
 ["Horário do problema","09:31 · Primeira falha de abertura relatada por Marina."],
 ["Arquivos afetados",blockedFiles.join(" · ")],
 ["Alertas registrados","O sensor do servidor registrou alterações simultâneas nos documentos compartilhados."],
 ["Estado do dispositivo","O computador de Marina responde. O problema ocorre ao acessar a pasta compartilhada."]
];
const incidentSystems={
 ws:["WORKSTATION-07","Sob investigação","O endpoint isolado na operação anterior continua sob análise.","Isolamento anterior mantido.","O setor administrativo usa uma estação alternativa.","Não há vínculo confirmado com a extorsão."],
 files:["FILE SERVER","Arquivos indisponíveis","Alterações de arquivos e nota de extorsão no próprio servidor.","Autenticação corporativa.","Documentos compartilhados não abrem.","A equipe confirmou alteração não autorizada no servidor. Escopo ainda em investigação."],
 auth:["AUTH SERVER","Operacional","Logins de verificação bem-sucedidos.","Diretório de identidades.","Sustenta o acesso aos serviços.","Sem indicadores de comprometimento observados."],
 backup:["BACKUP SERVER","Integridade não verificada","O catálogo responde. As cópias ainda exigem validação.","Repositório de cópias.","Recuperação depende de uma cópia utilizável.","Disponibilidade do catálogo não comprova a integridade das cópias."],
 finance:["FINANCIAL SYSTEM","Indisponível","O aplicativo não consegue consultar os documentos.","FILE SERVER e AUTH SERVER.","Faturamento interrompido.","Falha por dependência. Nenhum sinal local de comprometimento confirmado."],
 email:["EMAIL SERVER","Operacional","Mensagens de teste entregues.","AUTH SERVER.","Canal disponível para coordenar a resposta.","Sem alerta neste intervalo."]
};
const records=[
 ["Registros de autenticação","Diretório corporativo","09:28","Sessões ativas próximas do incidente.","Permitem comparar identidades e horários."],
 ["Alertas de proteção de endpoints","Sensor do servidor","09:30","Série de alterações incomuns em documentos.","Localiza o primeiro alerta técnico."],
 ["Primeira indisponibilidade","Chamado do Financeiro","09:31","Primeira falha percebida por Marina.","Delimita o impacto observado."],
 ["Mensagem de resgate","Pasta compartilhada","09:32","Nota de extorsão registrada pela equipe.","Documenta a exigência sem interagir com o emissor."],
 ["Eventos de acesso ao servidor","Auditoria do FILE SERVER","09:29","Escritas em vários documentos compartilhados.","Ajuda a avaliar o alcance da alteração."]
];
const copies={
 A:["Hoje · 08:30","Integridade não verificada","Menor janela de perda. Ficou acessível no ambiente investigado. O início exato do incidente é desconhecido."],
 B:["Ontem · 23:00","Verificação inicial aprovada","Cópia segregada. Alterações posteriores às 23:00 precisam ser conciliadas com o Financeiro. Requer teste isolado."],
 C:["Há sete dias","Verificada · desatualizada","Cópia segregada de contingência. Usá-la pode exigir reconstruir uma semana de trabalho."]
};
const restoreSteps=[
 ["Autenticação","Validar o serviço existente e o acesso no ambiente limpo."],
 ["Servidor de arquivos","Restaurar a pasta compartilhada e verificar permissões e leitura."],
 ["Sistema financeiro","Reconectar o aplicativo e conferir documentos com o Financeiro."],
 ["Estações afetadas","Reconectar estações saneadas após verificar os serviços corporativos."]
];
const phases={
 intro:["monitor","Acompanhe o painel de monitoramento."],marina:["marina","Investigue o incidente. Converse com Marina."],
 inspect:["financepc","Examine o computador do Financeiro."],daniel:["daniel","Verifique com Daniel o impacto no atendimento."],
 impact:["monitor","Investigue o alcance no painel de infraestrutura."],response:["camila","Defina a prioridade com Camila."],
 contain:["monitor","Solicite a contenção proporcional e autorizada."],preserve:["audit","Preserve os registros no terminal de auditoria."],
 rafael:["rafael","Avalie com Rafael as opções de recuperação."],door:["door","Entre na sala de servidores."],
 backup:["vault","Compare as cópias de segurança."],validate:["vault","Valide a cópia no ambiente isolado."],
 recover:["vault","Recupere os serviços conforme suas dependências."],return:["exitRoom","Retorne à central para o encerramento."],
 complete:["camila","Consulte o relatório final com Camila."]
};
class BlackoutMission{
 constructor(){this.active=false;this.reset()}
 reset(){this.phase="intro";this.serverRoom=false;this.clues=new Set();this.inspected=new Set();this.selected=new Set();this.saved=new Set();this.compared=new Set();this.errors=new Set();this.history=[];this.awards={};this.restored=0;this.validated=false;this.safe=false;this.authorized=false;this.contained=false;this.impact="Financeiro interrompido";this.security="Em investigação";this.reward=null}
 award(key,max){this.awards[key]=max-(this.errors.has(key)?Math.min(5,max):0)}
 mistake(key,message){this.errors.add(key);this.history.push(message);return message}
 get points(){const a=this.awards;return {security:(a.response||0)+(a.contain||0),evidence:(a.inspect||0)+(a.impact||0)+(a.preserve||0),resilience:(a.backup||0)+(a.recover||0)}}
 get total(){return Object.values(this.points).reduce((a,b)=>a+b,0)}
 get accumulated(){return scores.total}
 next(phase){this.phase=phase;refresh()}
}
const blackout=new BlackoutMission();


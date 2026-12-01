"use strict";
function socCall(selected=false){
  if(!selected&&(run.stage!=="complete"||soc.active))return;
  tones.play("alert");
  show("soc-call","SECURITY ALERT — SUSPICIOUS LOGIN ACTIVITY","Invasão silenciosa",
    '<div class="soc-alert"><b>!</b> INVESTIGUE A ATIVIDADE SUSPEITA.</div><blockquote>“Analista, precisamos da sua ajuda novamente. Nosso sistema detectou várias tentativas de acesso à conta administrativa. Uma delas foi bem-sucedida. Precisamos descobrir o que aconteceu.”<br><small>Camila · Gestão de Segurança</small></blockquote>'+btn(selected?"resume":"soc-enter","Entrar na central SOC →",true));
}
function socMonitor(){
  if(soc.stage==="logs")return socLogs();
  if(soc.stage==="hypothesis")return socHypothesis();
  if(soc.stage==="complete")return socReport();
  if(soc.stage!=="alert")return show("soc-monitor","MONITOR PRINCIPAL","Investigação em andamento","<p>"+socObjectives[soc.stage]+"</p>"+back());
  show("soc-monitor","SECURITY ALERT / 08:42","Monitor de autenticação",
    '<div class="soc-alert"><b>!</b> SUSPICIOUS LOGIN ATTEMPTS DETECTED</div><dl class="soc-readout"><dt>SYSTEM</dt><dd>AUTHENTICATION SERVER</dd><dt>STATUS</dt><dd>WARNING</dd><dt>ALERT LEVEL</dt><dd>HIGH</dd><dt>TIME</dt><dd>08:42</dd></dl><p>O servidor registra cada tentativa de entrar em uma conta. Compare os eventos para investigar o alerta.</p>'+btn("soc-logs","VIEW SECURITY LOGS",true)+back());
}
function socLogs(){
  const rows=authEvents.map(([time,event,user,ip],i)=>'<label class="soc-log"><input type="checkbox" data-log="'+i+'" '+(soc.selected.has(i)?"checked":"")+'><span><time>'+time+'</time><b>'+event+'</b><span>Conta · '+user+'</span><span>IP · '+ip+'</span></span></label>').join("");
  show("soc-logs","SIEM / SERVIDOR DE AUTENTICAÇÃO","Analisar logs",
    '<p>Um log registra um acontecimento. Selecione os eventos que formam uma sequência relacionada. FAILED indica falha e SUCCESS indica sucesso.</p><fieldset class="log-list"><legend>Eventos de autenticação</legend>'+rows+'</fieldset><p class="soc-hint" id="soc-hint" role="status"></p>'+btn("soc-analyze","ANALISAR EVIDÊNCIAS",true)+back());
}
function socHypothesis(){
  show("soc-hypothesis","CAMILA / INVESTIGAÇÃO","O que esses eventos podem indicar?",
    '<div class="soc-pattern">08:42:10 → 08:42:18<br>3 falhas · 1 sucesso · conta admin</div><div class="choices">'+hypotheses.map(([label],i)=>btn("soc-hyp-"+i,label)).join("")+'</div>'+back());
}
function socResponse(){
  show("soc-response","CAMILA / RESPOSTA AO INCIDENTE","Qual deve ser nossa próxima ação?",
    '<p>A sessão está ativa. O administrador não reconhece o acesso e houve uma tentativa de consultar informações sensíveis.</p><div class="choices">'+responses.map(([label],i)=>btn("soc-res-"+i,label)).join("")+'</div>'+back());
}
function socPrevention(){
  const measures=safeguards.map(([label,note],i)=>'<label class="measure"><input type="checkbox" data-measure="'+i+'" '+(soc.measures.has(i)?"checked":"")+'><span><b>'+label+'</b><small>'+note+'</small></span></label>').join("");
  show("soc-prevention","CAMILA / PLANO PREVENTIVO","Reforçar a proteção",
    '<blockquote>“Além de responder ao incidente, precisamos reduzir a possibilidade de novos acessos indevidos.”</blockquote><p>Monte um plano que proteja o login, detecte padrões suspeitos e limite o acesso. As medidas se complementam e reduzem riscos, sem garantir proteção absoluta.</p>'+measures+'<p id="soc-hint" role="status"></p>'+btn("soc-finish","Registrar plano preventivo",true)+back());
}
function socReport(){
  show("soc-complete","MISSION 02 COMPLETED","SUSPICIOUS ACCESS INVESTIGATED",
    '<blockquote>“Excelente trabalho! Você identificou comportamentos suspeitos, analisou evidências e ajudou a equipe a responder a um possível comprometimento de conta.”<br><small>Camila · Gestão de Segurança</small></blockquote><h3>O que você aprendeu?</h3><ul><li><b>Análise de logs.</b> Registros ajudam a reconstruir acontecimentos nos sistemas.</li><li><b>Monitoramento.</b> Analistas identificam comportamentos que merecem investigação.</li><li><b>Resposta a incidentes.</b> A equipe verifica o risco, preserva evidências e coordena a contenção.</li><li><b>Prevenção.</b> Controles reduzem a probabilidade e o impacto de novos incidentes.</li></ul><p>Esse é um exemplo simplificado do trabalho realizado por profissionais de operações de segurança (SOC).</p><div class="total"><b>'+soc.total+' / 100</b><span>SECURITY INVESTIGATOR — LEVEL 02</span></div><h3>NEXT MISSION: PROTEJA A REDE</h3><p>Uma estação de trabalho começou a estabelecer conexões inesperadas. A equipe precisa investigar o que está acontecendo.</p><div>'+(net.active?btn("net-journal","Voltar à Missão 03",true):btn("net-call","Atender alerta de rede →",true))+btn("soc-journal","Consultar diário")+btn("exit","Voltar ao portfólio")+'</div>');
}
function socJournal(){
  const items=arr=>arr.map(item=>"<li>"+item+"</li>").join("");
  const a=soc.awards;
  show("soc-journal","DIÁRIO DO ANALISTA / MISSÃO 02","Invasão silenciosa",
    "<p>"+socObjectives[soc.stage]+"</p><h3>Evidências · "+soc.evidence.size+"</h3>"+(soc.evidence.size?"<ol>"+items([...soc.evidence])+"</ol>":"<p>As evidências serão registradas após a análise.</p>")+
    "<h3>Decisões registradas</h3>"+(soc.history.length?"<ol>"+items(soc.history.map(h=>h.label+" — "+(h.correct?"Adotada.":"Reavaliada.")))+"</ol>":"<p>Nenhuma decisão registrada.</p>")+
    "<h3>Pontuação · "+soc.total+"/100</h3><p>Registros "+a.logs+"/30 · Interpretação "+a.hypothesis+"/20 · Resposta "+a.response+"/30 · Prevenção "+a.prevention+"/20.</p><p>Reavaliar uma hipótese ou resposta concede cinco pontos a menos nessa etapa. Revisar a seleção de registros e medidas é livre.</p>"+
    (soc.stage==="complete"?btn("soc-report","Rever conclusão"):"")+btn("soc-previous","Consultar Missão 01")+back());
}
function interactSOC(id){
  if(id==="monitor")return socMonitor();
  if(id==="rafael"&&soc.stage==="rafael"){
    return show("soc-interview","SUPORTE DE TI","Rafael",'<blockquote>“Verificamos que o administrador responsável não reconhece esse acesso. A sessão continua ativa e o sistema registrou uma tentativa de consultar informações sensíveis.”</blockquote>'+btn("soc-record","Registrar depoimento",true)+back());
  }
  if(id==="camila"&&soc.stage==="response")return socResponse();
  if(id==="camila"&&soc.stage==="prevention")return socPrevention();
  const name=socMap.staff.find(n=>n.id===id).name;
  const line=id==="camila"?socObjectives[soc.stage]:id==="daniel"?"Estou acompanhando os serviços da empresa. Uma interrupção geral também afetaria quem está trabalhando normalmente.":soc.evidence.has(rafaelEvidence[0])?"Meu depoimento já está no diário. A equipe vai preservar os registros para investigar o alcance da sessão.":"Eu verifico o contexto com os responsáveis pelas contas. Comece comparando os horários, as contas e as origens no monitor.";
  show("soc-talk","CENTRAL SOC / EQUIPE",name,"<blockquote>“"+line+"”</blockquote>"+back());
}
function socAction(action){
  if(action==="call")return socCall();
  if(action==="enter"&&run.stage==="complete"&&!soc.active){
    office.enterSOC();$(".objective strong").textContent="MISSÃO 02";$(".location").textContent="◆  ANDAR 02  /  CENTRAL SOC";
    $("#world").setAttribute("aria-label","Central SOC da Nexus Tech. Use as setas, arraste no cenário ou Ir ao objetivo.");return resume();
  }
  if(!soc.active)return;
  if(action==="previous")return journal(true);
  if(action==="journal")return socJournal();
  if(action==="report"&&soc.stage==="complete")return socReport();
  if(action==="logs"&&soc.stage==="alert"){soc.stage="logs";refresh();return socLogs()}
  if(action==="analyze"&&soc.stage==="logs"){
    if(!soc.analyze()){
      $("#soc-hint").textContent="Observe a frequência das tentativas e procure uma sequência com a mesma conta e origem. Inclua apenas eventos ligados a esse padrão.";return;
    }
    refresh();tones.play("decision");return socHypothesis();
  }
  if(action.startsWith("hyp-")&&soc.stage==="hypothesis"){
    const index=Number(action.slice(4));
    if(!soc.choose("hypothesis",index))return show("soc-rethink","CAMILA / REAVALIAÇÃO","Reveja a hipótese","<p>"+hypotheses[index][1]+"</p>"+btn("soc-retry-hyp","Reavaliar hipótese",true));
    refresh();return show("soc-pattern","CAMILA / CORRELAÇÃO","SUSPICIOUS PATTERN IDENTIFIED",'<blockquote>“Boa análise! Várias tentativas de autenticação seguidas por um acesso bem-sucedido merecem investigação. Agora precisamos verificar se o acesso foi legítimo.”</blockquote><p>Três falhas com dois segundos de intervalo e um sucesso quatro segundos depois são indícios. Os logs, sozinhos, não confirmam uma invasão nem ligam o acesso ao e-mail de Marina.</p>'+btn("resume","Procurar Rafael →",true));
  }
  if(action==="retry-hyp"&&soc.stage==="hypothesis")return socHypothesis();
  if(action==="record"&&soc.stage==="rafael"){soc.recordInterview();tones.play("interact");return resume()}
  if(action.startsWith("res-")&&soc.stage==="response"){
    const index=Number(action.slice(4)),choice=responses[index],ok=soc.choose("response",index);
    refresh();tones.play(ok?"decision":"alert");
    return show("soc-outcome","RESPOSTA / SIMULAÇÃO",choice[1],'<div class="soc-pattern '+(ok?"contained":"")+'">'+(ok?"SESSÃO ENCERRADA · SERVIÇOS ATIVOS":index===0?"SESSÃO ATIVA · CONSULTA EM ANDAMENTO":"SERVIDORES OFFLINE · SERVIÇOS INTERROMPIDOS")+'</div><p>'+choice[2]+'</p>'+btn(ok?"soc-prevent":"soc-retry-res",ok?"Planejar prevenção →":"Reavaliar resposta",true));
  }
  if(action==="retry-res"&&soc.stage==="response")return socResponse();
  if(action==="prevent"&&soc.stage==="prevention")return socPrevention();
  if(action==="finish"&&soc.stage==="prevention"){
    if(!soc.finish()){$("#soc-hint").textContent="Revise as três frentes do plano: login, monitoramento e privilégios.";return}
    refresh();tones.play("complete");return socReport();
  }
}
// Native checkboxes expose selection to touch, keyboard and assistive technology.
document.addEventListener("change",event=>{
  const input=event.target;
  const set=soc.stage==="logs"&&input.hasAttribute("data-log")?soc.selected:soc.stage==="prevention"&&input.hasAttribute("data-measure")?soc.measures:null;
  if(!set)return;
  const id=Number(input.dataset.log??input.dataset.measure);
  if(input.checked)set.add(id);else set.delete(id);
});

"use strict";
function incidentResponse(){
 show("crisis-response","CAMILA / PRIMEIRA RESPOSTA","Qual deve ser nossa prioridade?",
 '<p>Temos indícios de ransomware e o Financeiro está parado. Como proteger a investigação e a continuidade?</p><div class="choices">'+cb("pay","Efetuar imediatamente o pagamento solicitado.")+cb("reboot","Reiniciar todos os equipamentos.")+cb("activate","Acionar a equipe, preservar evidências e executar contenção autorizada.")+'</div>'+back());
}
function finalCrisis(){
 show("crisis-complete","MISSION 04 COMPLETED","OPERATION BLACKOUT — RECOVERY SUCCESSFUL",
 '<blockquote>Camila: “Excelente trabalho, analista. Você ajudou a equipe a investigar um incidente grave, preservar evidências, conter os riscos e recuperar sistemas importantes.”</blockquote><p>A proteção da organização também envolve preparação, resposta e recuperação.</p><h3>O que você aprendeu?</h3><dl class="case-details"><dt>Ransomware</dt><dd>Ameaça que pode tornar arquivos ou sistemas inacessíveis e envolver extorsão.</dd><dt>Resposta a incidentes</dt><dd>Trabalho coordenado para investigar, conter e tratar eventos de segurança.</dd><dt>Preservação de evidências</dt><dd>Registro da origem e proteção da integridade das informações.</dd><dt>Backup</dt><dd>Cópia de segurança que precisa ser testada antes da restauração.</dd><dt>Continuidade de negócios</dt><dd>Planejamento para manter ou restabelecer atividades essenciais.</dd></dl><div class="total"><b>'+B.total+'/100</b><span>'+B.reward+'</span></div><p>Total do turno: '+B.accumulated+'/500.</p>'+cb("teaser","Receber relatório de Camila →",true)+cb("journal","Consultar diário"));
}
function crisisJournal(){
 const list=a=>a.map(t=>"<li>"+t+"</li>").join("");
 show("crisis-journal","DIÁRIO / MISSÃO 04","O sequestro dos dados","<p>"+phases[B.phase][1]+"</p><h3>Observações do Financeiro</h3><ul>"+list([...B.clues].map(i=>incidentClues[i].join(" · ")))+"</ul><h3>Dossiê preservado</h3><ul>"+list(B.awards.preserve?[...B.saved].map(i=>records[i].slice(0,3).join(" · ")):[])+"</ul><h3>Decisões do turno</h3><ul>"+list(B.history)+"</ul><p>Incidente "+(B.awards.inspect||0)+"/15 · Impacto "+(B.awards.impact||0)+"/15 · Resposta "+(B.awards.response||0)+"/20 · Contenção "+(B.awards.contain||0)+"/20 · Evidências "+(B.awards.preserve||0)+"/10 · Backup "+(B.awards.backup||0)+"/10 · Recuperação "+(B.awards.recover||0)+"/10.</p><p>Uma decisão reavaliada reduz cinco pontos uma única vez na etapa. Revisar informações é livre.</p><div class='total'><b>"+B.accumulated+"/500</b><span>"+(B.reward||"Investigação em andamento")+"</span></div>"+(net.active?btn("net-journal","Ver histórico das missões anteriores"):btn("missions","Ver resultados por missão"))+back());
}
function interactCrisis(id){
 const phase=B.phase;
 if(phase==="intro")return briefCrisis();
 if(id==="marina"&&phase==="marina")return show("crisis-marina","FINANCEIRO","Marina",'<blockquote>“Estava trabalhando normalmente quando alguns documentos pararam de abrir. Depois apareceu uma mensagem dizendo que os arquivos tinham sido bloqueados. Conseguiremos recuperar nossos documentos?”</blockquote>'+cb("listen","Examinar a estação",true));
 if(id==="financepc"&&phase==="inspect")return stationFiles();
 if(id==="daniel"&&phase==="daniel")return show("crisis-impact","OPERAÇÕES","Daniel",'<blockquote>“Precisamos desses sistemas para continuar atendendo nossos clientes. O faturamento parou quando o sistema perdeu acesso aos documentos. O e-mail ainda funciona.”</blockquote><p>Camila: “Precisamos entender quais sistemas foram afetados antes de definir nossa resposta.”</p>'+cb("survey","Ir ao painel de infraestrutura",true));
 if(id==="monitor"&&["impact","contain"].includes(phase))return infrastructure();
 if(id==="camila"&&phase==="response")return incidentResponse();
 if(id==="audit"&&phase==="preserve")return preservePanel();
 if(id==="rafael"&&phase==="rafael")return show("crisis-it","SUPORTE / CONTINGÊNCIA","Rafael",'<blockquote>“Temos cópias de segurança disponíveis, mas precisamos verificar quais podem ser utilizadas. O laboratório permite testá-las longe da produção.”</blockquote>'+cb("lab","Acessar o laboratório",true));
 if(id==="door"&&phase==="door"){B.phase="backup";setupCrisisRoom(true);refresh();return}
 if(id==="vault"){
  if(phase==="backup")return backupPanel();if(phase==="validate")return validationPanel();if(phase==="recover")return recoveryPanel();
 }
 if(id==="exitRoom"&&phase==="return"){
   B.phase="complete";B.reward="INCIDENT RESPONDER — LEVEL 04";setupCrisisRoom(false);
   office.player.setPosition(168,204);const camila=crisisMap.staff.find(n=>n.id==="camila");
   if(!preferences.reduced)office.tweens.add({targets:camila.sprite,x:150,duration:550,onComplete:()=>{camila.x=150}});else{camila.x=150;camila.sprite.x=150}
   tones.play("complete");refresh();return finalCrisis();
 }
 if(phase==="complete"&&["monitor","camila"].includes(id))return finalCrisis();
 const lines={camila:"Nosso trabalho não termina quando a ameaça é contida. Também precisamos ajudar a organização a se recuperar.",marina:"Estou reunindo os documentos que precisaremos conferir depois da restauração.",daniel:"Vou orientar a equipe sobre os serviços que ainda estão disponíveis.",rafael:"Estamos verificando os backups. Precisamos garantir que a recuperação seja segura."};
 const target=[...office.map.staff,...crisisTargets()].find(n=>n.id===id);
 show("crisis-info","NEXUS TECH / OPERAÇÕES",target.name,(lines[id]?"<blockquote>"+lines[id]+"</blockquote>":"")+"<p>"+phases[phase][1]+"</p>"+back());
}
function crisisAction(action){
 if(action==="start"&&!B.active&&net.stage==="complete")return crisisStart();
 if(!B.active)return;
 const p=B.phase;
 if(action==="journal")return crisisJournal();
 if(action==="teaser"&&p==="complete")return show("crisis-teaser","CENTRAL SOC / RELATÓRIO RECEBIDO","FINAL INVESTIGATION REQUIRED",'<blockquote>Camila: “Conseguimos recuperar os sistemas, mas ainda precisamos entender como esses incidentes aconteceram. Alguns eventos podem estar relacionados. Outros talvez sejam independentes. Precisamos reconstruir a linha do tempo e identificar o que realmente sabemos.”</blockquote><div class="soc-alert">MISSION 05 — THE FINAL INVESTIGATION</div>'+(finale.active?fb("journal","Diário da investigação final"):fb("start","Iniciar investigação final →",true))+cb("journal","Consultar histórico")+btn("exit","Voltar ao portfólio"));
 if(action==="listen"&&p==="marina"){B.next("inspect");return resume()}
 if(action.startsWith("clue-")&&p==="inspect"){
   const i=Number(action.slice(5));B.clues.add(i);const button=content.querySelector('[data-do="crisis-'+action+'"]');button.textContent="✓ "+incidentClues[i][0];button.setAttribute("aria-pressed","true");$("#clue-detail").textContent=incidentClues[i][1];return;
 }
 if(action==="files-done"&&p==="inspect"){if(B.clues.size!==5)return warnCrisis("Registre os cinco elementos da estação.");B.award("inspect",15);B.next("daniel");return resume()}
 if(action==="survey"&&p==="daniel"){B.next("impact");return resume()}
 if(["impact","contain"].includes(p)){
   const [verb,id]=action.split("-");
   if(verb==="system"&&incidentSystems[id]){B.inspected.add(id);return infrastructure(id)}
   if(verb==="mark"&&incidentSystems[id]){if(B.selected.has(id))B.selected.delete(id);else B.selected.add(id);return infrastructure(id)}
   if(action==="apply")return evaluateScope();
 }
 if(p==="response"){
  if(["pay","reboot"].includes(action)){
   B.impact=action==="pay"?"Extorsão sem recuperação":"Serviços interrompidos";
   const msg=B.mistake("response",action==="pay"?"O pagamento não garante a recuperação, pode incentivar novas extorsões e não substitui a investigação.":"Reinícios indiscriminados derrubam serviços essenciais e podem perder registros voláteis.");refresh();
   return show("crisis-consequence","CONSEQUÊNCIA SIMULADA",B.impact,"<p>"+msg+"</p>"+cb("retry","Reavaliar prioridade",true));
  }
  if(action==="retry")return incidentResponse();
  if(action==="activate"){B.history.push("Plano de resposta ativado. Preservação inicial autorizada.");B.security="Resposta ativada";B.impact="Financeiro interrompido";B.award("response",20);B.next("contain");return show("crisis-activate","EQUIPE MOBILIZADA","INCIDENT RESPONSE ACTIVATED","<p>A equipe registrou o estado inicial e reservou cópias dos registros antes da contenção. Execute o isolamento aprovado no painel.</p>"+btn("resume","Abrir objetivo de contenção",true))}
 }
 if(action==="seal"&&p==="preserve"){
  if(B.saved.size!==5)return warnCrisis("O dossiê precisa incluir as cinco fontes para documentar a sequência e o alcance.");
  B.award("preserve",10);B.history.push("Cinco cópias identificadas, com origem, horário e integridade registrados.");B.next("rafael");
  return show("crisis-seal","DOSSIÊ / INTEGRIDADE REGISTRADA","EVIDENCE PRESERVATION COMPLETE","<p>As cópias foram identificadas e protegidas contra alteração. Registrar a custódia permite verificar quem teve acesso e comparar a integridade depois.</p>"+btn("resume","Encontrar Rafael",true));
 }
 if(action==="lab"&&p==="rafael"){B.next("door");return resume()}
 if(p==="backup"){
   const [verb,id]=action.split("-");
   if(verb==="copy"&&copies[id]){B.compared.add(id);return backupPanel(id)}
   if(verb==="evaluate"&&copies[id]){
     if(B.compared.size!==3)return warnCrisis("Compare a exposição e a perda potencial das três cópias.");
     if(id!=="B")return warnCrisis(B.mistake("backup",id==="A"?"A é recente, mas sua integridade e exposição são incertas. Compare com a cópia segregada da noite anterior.":"C preserva uma alternativa, mas perde até sete dias de trabalho. Existe uma cópia segregada mais recente com verificação inicial."));
     B.next("validate");return validationPanel();
   }
 }
 if(p==="validate"&&action==="validate"){
  show("crisis-test","LABORATÓRIO / BACKUP B","Verificação em ambiente isolado",'<ol class="lab-tests"><li>✓ Integridade: aprovada.</li><li>✓ Indicadores conhecidos de comprometimento: verificação concluída.</li><li>✓ Compatibilidade: aprovada.</li><li>✓ Autorização para recuperação: concedida.</li></ol><p>Verificações simplificadas para fins educativos. A ausência de indicadores conhecidos não elimina todo o risco.</p>'+cb("authorize","Registrar validação e autorização",true));
  return;
 }
 if(p==="validate"&&action==="authorize"&&screen==="crisis-test"){B.validated=true;B.authorized=true;B.award("backup",10);B.history.push("Backup B testado no laboratório e liberado pela equipe.");B.next("recover");return recoveryPanel()}
 if(p==="recover"&&action.startsWith("restore-"))return performRestore(Number(action.slice(8)));
}


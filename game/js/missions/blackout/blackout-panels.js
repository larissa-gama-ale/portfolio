"use strict";
const B=blackout;
const cb=(key,label,primary=false)=>btn("crisis-"+key,label,primary);
const hint=()=>'<p id="crisis-hint" role="status"></p>';
function warnCrisis(message){$("#crisis-hint").textContent=message;tones.play("alert");updateIncidentHUD()}
function updateIncidentHUD(){
 const hud=$("#incident-status");hud.hidden=!B.active;if(!B.active)return;
 hud.innerHTML=["SECURITY STATUS","OPERATIONAL IMPACT","RECOVERY PROGRESS"].map((label,i)=>'<span>'+label+'<b>'+[B.security,B.impact,(B.restored*25)+"%"][i]+'</b></span>').join("");
}
function stationFiles(){
 const rows=blockedFiles.map(name=>'<li><b>×</b> '+name+' <small>Indisponível</small></li>').join("");
 const clues=incidentClues.map(([label],i)=>cb("clue-"+i,(B.clues.has(i)?"✓ ":"＋ ")+label)).join("");
 show("crisis-files","FILES UNAVAILABLE","Estação do Financeiro",'<div class="soc-alert">POSSIBLE ENCRYPTION DETECTED</div><ul class="blocked-files">'+rows+'</ul><div class="choices">'+clues+'</div><p id="clue-detail" role="status">Examine os cinco elementos para registrar o chamado.</p>'+cb("files-done","Encerrar inspeção",true)+hint()+back());
}
function systemDiagram(focus){
 const nodes=Object.entries(incidentSystems).map(([id,s])=>{
 const flag=B.selected.has(id)?"✓ ":id==="files"?"! ":"";
 return '<button class="asset asset-'+id+'" data-do="crisis-system-'+id+'" aria-pressed="'+(id===focus)+'">'+flag+s[0]+'<small>'+s[1]+'</small></button>'}).join("");
 return '<div class="infra-map"><svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M25 16H75V50H25V84H75 M25 16V50 M25 50L75 84"/></svg>'+nodes+'</div>';
}
function infrastructure(id){
 const containment=B.phase==="contain",s=incidentSystems[id];
 const ds=s?'<h3>'+s[0]+'</h3><dl class="case-details">'+["Estado","Alerta","Dependências","Impacto","Evidência"].map((key,i)=>'<dt>'+key+'</dt><dd>'+s[i+1]+'</dd>').join("")+'</dl>'+cb("mark-"+id,B.selected.has(id)?"Remover da seleção":containment?"Solicitar isolamento":"Priorizar investigação"):'<p>Toque em um sistema para inspecionar os registros.</p>';
 show("crisis-infra",containment?"RESPOSTA AUTORIZADA / ISOLAMENTO":"CAMILA / ALCANCE DO INCIDENTE",containment?"Conter a ameaça":"Mapa de infraestrutura",
 "<p>"+(containment?"Isole apenas sistemas com comprometimento confirmado. A WS-07 já estava isolada. O e-mail mantém a equipe em contato.":"Inspecione os seis sistemas. Priorize a origem confirmada da alteração e o serviço essencial que depende dela para avaliar o impacto.")+"</p>"+systemDiagram(id)+'<div class="net-detail">'+ds+'</div><p>Selecionados: '+([...B.selected].map(k=>incidentSystems[k][0]).join(", ")||"nenhum")+'</p>'+cb("apply",containment?"Executar contenção autorizada":"Confirmar prioridades",true)+hint()+back());
}
function evaluateScope(){
 const contain=B.phase==="contain";
 if(!contain&&B.inspected.size!==6)return warnCrisis("Confira alertas e dependências nos seis sistemas antes de definir o alcance.");
 if(!B.selected.has("files")){
   B.security="Risco de continuidade";return warnCrisis(B.mistake(B.phase,"O servidor com alterações confirmadas permaneceu fora da seleção. A atividade pode continuar."));
 }
 if(contain&&B.selected.size>1){
   const extra=[...B.selected].find(id=>id!=="files");
   const impact={auth:"O isolamento da autenticação impede novos logins.",email:"Sem e-mail, a equipe perde um canal de coordenação.",backup:"O laboratório perde acesso às cópias.",finance:"Isolar o Financeiro prolonga a interrupção causada pela dependência.",ws:"A WS-07 já está isolada. Repetir a medida não contém o servidor."}[extra];
   B.impact="Revisar isolamento";return warnCrisis(B.mistake("contain",impact+" Revise o escopo antes de confirmar."));
 }
 if(!contain&&(B.selected.size!==2||!B.selected.has("finance")))return warnCrisis(B.mistake("impact","Compare o servidor que alterou arquivos com o serviço cujo atendimento ficou indisponível."));
 B.selected.clear();
 if(!contain){B.award("impact",15);B.next("response");return resume()}
 B.contained=true;B.award("contain",20);B.security="Contido";B.impact="Financeiro em contingência";B.next("preserve");tones.play("decision");
 show("crisis-contained","CONTAINMENT SUCCESSFUL","FURTHER IMPACT REDUCED",'<div class="case-chain"><b>FILE SERVER</b><i>⊘</i><span>Isolamento autorizado</span></div><p>A equipe restringiu o servidor afetado. Autenticação e e-mail seguem disponíveis. A contenção limita a exposição. Ainda é preciso investigar a causa e sanear o ambiente.</p>'+btn("resume","Ir ao terminal de auditoria",true));
}
function preservePanel(){
 const items=records.map(([name,origin,time,description,relevance],i)=>'<label class="case-record"><input type="checkbox" data-record="'+i+'" '+(B.saved.has(i)?"checked":"")+'><span><b>'+name+'</b><small>'+origin+' · '+time+'</small>'+description+' '+relevance+'</span></label>').join("");
 show("crisis-evidence","AUDITORIA / CÓPIAS DE INVESTIGAÇÃO","Preservar evidências",'<p>Selecione as cinco fontes para o dossiê. Para cada cópia, registre a origem, o horário e quem a preservou.</p>'+items+cb("seal","Preservar dossiê",true)+hint()+back());
}
function backupPanel(id){
 const c=copies[id];
 const card=c?'<div class="net-detail"><h3>BACKUP '+id+'</h3><p>'+c[1]+'</p><p>'+c[2]+'</p></div>'+cb("evaluate-"+id,"Avaliar backup "+id+" primeiro",true):"";
 show("crisis-backup","LABORATÓRIO / COFRE DE CÓPIAS","Escolher ponto de recuperação",'<p>Prioridade operacional: restabelecer os documentos para retomar o faturamento. Compare as três gerações e estime o retrabalho.</p><div class="copy-list">'+Object.entries(copies).map(([k,v])=>cb("copy-"+k,'<b>BACKUP '+k+'</b><small>'+v[0]+'</small><span>'+(B.compared.has(k)?"✓ Inspecionada":"Inspecionar")+'</span>')).join("")+'</div>'+card+hint()+back());
}
function validationPanel(){
 show("crisis-validation","BACKUP B / LABORATÓRIO","Validar backup em ambiente isolado",'<p>O repositório está protegido. Monte a cópia no laboratório e teste integridade, indicadores conhecidos e compatibilidade antes de solicitar autorização.</p>'+cb("validate","Iniciar verificação isolada",true)+back());
}
function recoveryPanel(){
 const nodes=restoreSteps.map(([label,note],i)=>'<button data-do="crisis-restore-'+i+'" '+(i<B.restored?"disabled":"")+'><b>'+["01","02","03","04"][i]+' · '+label+'</b><small>'+(i<B.restored?"✓ Disponível":note)+'</small></button>').join('<span aria-hidden="true">↓</span>');
 show("crisis-recover","CONTINUIDADE / RETORNO CONTROLADO","Recuperar os serviços",
 '<p>O serviço de autenticação continuou operacional. Valide-o primeiro no ambiente de recuperação. Cada etapa abaixo depende da anterior.</p><div class="case-checks"><span>✓ Backup B validado</span><span>✓ Autorização concedida</span><label><input id="clean-env" type="checkbox" '+(B.safe?"checked":"")+'> Confirmar o destino saneado e segregado atestado pela equipe.</label></div><div class="restore-chain">'+nodes+'</div>'+hint()+back());
}
function performRestore(i){
 if(!B.safe||!B.validated||!B.authorized)return warnCrisis("Confira o ambiente seguro, a cópia validada e a autorização antes de continuar.");
 if(i!==B.restored)return warnCrisis(B.mistake("recover","Dependência pendente: conclua primeiro "+restoreSteps[B.restored][0]+". O progresso anterior foi preservado."));
 B.restored++;tones.play("decision");B.impact=["","Acesso validado","Documentos disponíveis","Financeiro disponível","Serviços disponíveis"][B.restored];crisisLighting();refresh();
 if(B.restored<4)return recoveryPanel();
 B.award("recover",10);B.security="Monitoramento";B.next("return");
 show("crisis-restored","SYSTEM RECOVERY COMPLETED","SERVICES RESTORED",'<p>Os documentos de teste abrem, o Financeiro validou o atendimento e as estações saneadas retomaram o acesso. A equipe vai conciliar os dados posteriores às 23:00 e monitorar novos alertas.</p><p>Em incidentes reais, a recuperação requer validações adicionais e acompanhamento contínuo.</p>'+btn("resume","Retornar pelo acesso ao SOC",true));
}
document.addEventListener("change",e=>{
 if(!B.active)return;
 if(B.phase==="preserve"&&e.target.matches("[data-record]")){
 const i=Number(e.target.dataset.record);if(e.target.checked)B.saved.add(i);else B.saved.delete(i);
 }
 if(B.phase==="recover"&&e.target.id==="clean-env")B.safe=e.target.checked;
});


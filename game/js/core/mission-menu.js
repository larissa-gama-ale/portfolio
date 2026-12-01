"use strict";
const missionTitles=["PHISHING ALERT","SILENT INTRUSION","OPERATION FIREWALL","OPERATION BLACKOUT","THE FINAL INVESTIGATION"];
class SessionScores {
  constructor(){this.best=new Map()}
  record(id,points){
    if(!Number.isInteger(id)||id<1||id>5)return;
    let remaining=100;
    const result={};
    for(const key of ["security","evidence","resilience"]){
      const value=Number.isFinite(points[key])?Math.round(points[key]):0;
      result[key]=Math.max(0,Math.min(remaining,value));remaining-=result[key];
    }
    const score=100-remaining;
    if(!this.best.has(id)||score>this.best.get(id).score)this.best.set(id,{score,...result});
  }
  get total(){return [...this.best.values()].reduce((sum,r)=>sum+r.score,0)}
  get won(){return this.best.size===5&&this.total>=400}
  get metrics(){const total={security:0,evidence:0,resilience:0};for(const row of this.best.values())for(const key of Object.keys(total))total[key]+=row[key];return total}
}
const scores=new SessionScores();
function recordCompletion(){
 const states=[run,soc,net,B,finale];
 const id=finale.active?5:B.active?4:net.active?3:soc.active?2:1;
 const state=states[id-1];
 if((state.phase??state.stage)==="complete")scores.record(id,state.points);
}
function selectMenu(){
 const rows=missionTitles.map((title,i)=>btn("play-"+(i+1),'<b>'+String(i+1).padStart(2,"0")+' — '+title+'</b><small>'+(scores.best.has(i+1)?'✓ Melhor resultado: '+scores.best.get(i+1).score+'/100':'Disponível · 0/100')+'</small>')).join("");
 show("mission-menu","OPERATION BLACKOUT","Selecionar missão",'<p>Escolha uma missão para começar uma nova tentativa. Seu melhor resultado de cada missão vale para este turno.</p><div class="mission-list">'+rows+'</div><p>'+scores.best.size+'/5 concluídas · '+scores.total+'/500 pontos. Conquista final: cinco missões e pelo menos 400 pontos.</p>'+(scores.won?btn("show-award","Ver conquista final",true):"")+btn("portfolio","EXPLORAR PORTFÓLIO")+btn("leave-menu","Voltar"));
}
function leaveMenu(){if(!soc.active&&run.stage==="intro")return intro();return resume()}
function selectMission(id){
 if(!Number.isInteger(id)||id<1||id>5)return;
 office.stop();office.tweens.killAll();office.cameras.main.resetFX();
 office.networkLabels?.setVisible(false);office.crisisEffects?.setVisible(false);office.caseArt?.setVisible(false);office.signal?.setVisible(false);
 finale.active=false;B.active=false;net.active=false;soc.active=false;
 if(id===1){
  run.reset();office.background.setTexture("office").clearTint();
  for(const n of officeMap.staff)n.sprite.setVisible(true).setPosition(n.x,n.y).setDepth(n.y);
  office.resetPlayer();office.fit();$(".objective strong").textContent="MISSÃO 01";$(".location").textContent="◆  ANDAR 01 / FINANCEIRO";
  $("#world").setAttribute("aria-label","Escritório da Nexus Tech.");refresh();return intro();
 }
 soc.active=true;office.showSOC();
 if(id===2){soc.reset();$(".objective strong").textContent="MISSÃO 02";$(".location").textContent="◆  ANDAR 02 / CENTRAL SOC";$("#world").setAttribute("aria-label","Central SOC da Nexus Tech.");refresh();return socCall(true)}
 if(id===3){netStart();return networkCall(true)}
 if(id===4)return crisisStart();
 return finalStart();
}
function scoreOutcome(){
 const missing=Math.max(0,400-scores.total),missions=5-scores.best.size;
 if(scores.won)return showVictory();
 show("score-outcome","INVESTIGAÇÃO CONCLUÍDA","VOCÊ AINDA PODE MELHORAR SUA PONTUAÇÃO!",
 '<p>'+scores.total+'/500 pontos · '+scores.best.size+'/5 missões concluídas.</p><p>'+(missing?'Faltam '+missing+' pontos para chegar a 400.':'Você já alcançou 400 pontos.')+' '+(missions?'Missões que faltam concluir: '+missions+'.':'Todas as missões foram concluídas.')+'</p>'+btn("missions","SELECIONAR MISSÃO",true)+btn("play-5","TENTAR NOVAMENTE")+btn("portfolio","EXPLORAR PORTFÓLIO"));
}
function showVictory(){
 if(!scores.won)return selectMenu();
 const m=scores.metrics;
 show("final-award","MISSION ACCOMPLISHED","CYBER DEFENDER — GAME COMPLETED",'<div class="case-medal"><b>V</b><span>5 MISSIONS COMPLETED</span></div><p>Conquista fictícia do jogo.</p><div class="total"><b>'+scores.total+'/500</b><span>FINAL SECURITY SCORE</span></div><p>Segurança '+m.security+'/220 · Evidências '+m.evidence+'/190 · Resiliência '+m.resilience+'/90.</p>'+btn("portfolio","BEHIND THE MISSION →",true)+btn("missions","SELECIONAR MISSÃO"));
 const heading=$("#panel-title");setTimeout(()=>{if(panel.open&&heading.isConnected&&screen==="final-award")revealAnalyst()},10000);
}


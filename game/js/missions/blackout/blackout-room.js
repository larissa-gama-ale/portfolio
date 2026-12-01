"use strict";
const crisisMarina={...officeMap.staff.find(n=>n.id==="marina"),x:174,y:191};
const crisisMap={...socMap,staff:[...socMap.staff.map(n=>({...n})),crisisMarina],start:{x:276,y:155}};
const vaultRacks=[
 {x:65,y:119,w:114,h:32},{x:65,y:202,w:114,h:32},{x:390,y:119,w:114,h:32},{x:390,y:202,w:114,h:32},
 {x:248,y:120,w:80,h:30}
];
const vaultMap={...socMap,start:{x:226,y:276},staff:[]};
const crisisTerminals=[
 {...socMap.terminal,action:"Inspecionar infraestrutura"},
 {id:"financepc",name:"Financeiro",action:"Examinar arquivos",x:102,y:183},
 {id:"audit",name:"Auditoria",action:"Preservar registros",x:399,y:248},
 {id:"door",name:"Sala de servidores",action:"Acessar sala de servidores",x:455,y:141}
];
const vaultTerminals=[
 {id:"vault",name:"Console de recuperação",action:"Abrir console de recuperação",x:288,y:151},
 {id:"exitRoom",name:"Saída para o SOC",action:"Voltar à central SOC",x:226,y:302}
];
function crisisTargets(){return blackout.serverRoom?vaultTerminals:crisisTerminals}
function crisisTarget(){return [...office.map.staff,...crisisTargets()].find(n=>n.id===phases[blackout.phase][0])}
function paintVault(){
 if(office.textures.exists("recovery-room"))return;
 const t=office.textures.createCanvas("recovery-room",576,344),c=t.context;
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 const label=(x,y,text,color)=>{c.fillStyle=color;c.font="bold 8px monospace";c.fillText(text,x,y)};
 rect(0,0,576,344,"#14161c");rect(21,48,534,278,"#1f232b");rect(26,51,524,269,"#5a697d");rect(28,95,520,222,"#323945");
 for(let x=32;x<546;x+=16)rect(x,96,1,218,"#364d60");
 for(let y=96;y<317;y+=16)rect(28,y,520,1,"#364d60");
 rect(30,57,516,35,"#292f38");rect(156,61,264,24,"#1b1f26");label(172,76,"NEXUS  /  DATA RECOVERY LAB","#d4dce6");
 for(const r of vaultRacks.slice(0,4)){
   rect(r.x+4,r.y+6,r.w,r.h,"#222730");
   for(let i=0;i<5;i++){const x=r.x+i*23;rect(x,r.y-10,21,42,"#1a1e25");rect(x+1,r.y-11,19,4,"#a0acbd");
   for(let j=0;j<6;j++){rect(x+2,r.y-4+j*5,17,4,"#344c60");rect(x+4,r.y-3+j*5,2,1,j%3?"#71d5b6":"#e8606b");rect(x+10,r.y-3+j*5,7,1,"#7c8b9f")}}
 }
 rect(248,119,80,31,"#7a889d");rect(248,146,80,5,"#3d4654");rect(257,108,61,29,"#232730");rect(260,111,55,21,"#2f3742");label(265,124,"BACKUP","#99dcca");
 rect(264,139,36,4,"#333b47");label(204,261,"<  SOC","#cbd5e1");rect(187,305,80,12,"#6f7e94");t.refresh();
}
function setupCrisisRoom(server){
 blackout.serverRoom=server;
 if(server)paintVault();
 office.background.setTexture(server?"recovery-room":"soc-room").clearTint();
 office.networkLabels?.setVisible(false);office.signal?.setVisible(!server);
 for(const n of officeMap.staff)n.sprite.setVisible(false);
 if(!server)for(const n of crisisMap.staff){
   n.sprite=officeMap.staff.find(p=>p.id===n.id).sprite;
   n.sprite.setPosition(n.x,n.y).setDepth(n.y).setVisible(true);
 }
 office.crisisEffects?.destroy(true);office.crisisEffects=office.add.container(0,0).setDepth(2);
 office.crisisLights=[];
 if(!server){
  for(const [x,y] of [[64,147],[215,96],[385,213],[467,95]]){
    const light=office.add.text(x,y,"!",{font:"bold 8px monospace",color:"#ffd7c7",backgroundColor:"#883b48",padding:{x:2,y:0}});
    office.crisisEffects.add(light);office.crisisLights.push(light);
  }
 }
 office.resetPlayer();office.fit();crisisLighting();
 $(".location").textContent=server?"◆  LABORATÓRIO / RECUPERAÇÃO":"◆  CENTRAL SOC / CONTINUIDADE";
 $("#world").setAttribute("aria-label",server?"Sala de servidores. O console de recuperação fica no centro.":"Central SOC, Financeiro e painel de infraestrutura.");
}
function crisisLighting(){
 const normal=blackout.phase==="complete"||blackout.restored===4;
 const alarm=blackout.phase!=="intro"||blackout.elapsed>=1100;
 office.crisisLights?.forEach((light,i)=>light.setVisible(alarm&&!normal&&i>=blackout.restored));
 if(!blackout.serverRoom)office.signal?.setFillStyle(normal?0x50e3a4:alarm?0xf16d7a:0xa0adbe).setAlpha(1);
}
function crisisTick(delta){
 if(blackout.phase!=="intro"||document.querySelector("#panel").open)return;
 blackout.elapsed+=Math.min(delta,80);
 const level=blackout.elapsed>=2200?2:blackout.elapsed>=1100?1:0;
 if(level!==blackout.level){blackout.level=level;crisisLighting();tones.play("alert");$("#objective").textContent=["Sistemas operacionais. Acompanhe o monitor.","WARNING — FILE ACCESS FAILURE","MULTIPLE SYSTEMS AFFECTED"][level]}
 if(blackout.elapsed>=3300||preferences.reduced)briefCrisis();
}
function crisisStart(){

 blackout.active=true;blackout.reset();blackout.elapsed=0;blackout.level=0;
 $(".objective strong").textContent="MISSÃO 04";setupCrisisRoom(false);resume();
}
function briefCrisis(){
 blackout.next("marina");crisisLighting();tones.play("alert");
 show("crisis-brief","CRITICAL INCIDENT DETECTED","POSSIBLE RANSOMWARE ACTIVITY",
 '<div class="soc-alert">WARNING — FILE ACCESS FAILURE<br>MULTIPLE SYSTEMS AFFECTED</div><blockquote>Camila: “Alguns funcionários não conseguem acessar documentos importantes. Um dos servidores apresenta sinais de comprometimento e recebemos uma mensagem exigindo pagamento.”</blockquote><p>Precisamos agir com cuidado. Uma decisão precipitada pode prejudicar a investigação e interromper serviços essenciais.</p>'+btn("resume","Investigue o incidente →",true));
}


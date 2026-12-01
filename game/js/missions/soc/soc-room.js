"use strict";
const socMap={
  ...officeMap,start:{x:222,y:285},
  terminal:{id:"monitor",name:"Monitor principal",x:270,y:129},
  staff:officeMap.staff.filter(n=>["camila","rafael","daniel"].includes(n.id)).map(n=>({
    ...n,...({camila:{x:123,y:203},rafael:{x:458,y:164},daniel:{x:440,y:267}}[n.id])
  }))
};
const socDesks=[{x:64,y:154,w:85,h:29},{x:213,y:102,w:114,h:28},{x:384,y:220,w:90,h:30}];
const socProps=[...socDesks,{x:466,y:98,w:60,h:47},{x:49,y:256,w:66,h:29}];
function paintSOC(scene){
  if(scene.textures.exists("soc-room"))return;
  const texture=scene.textures.createCanvas("soc-room",576,344),c=texture.context;
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  const label=(x,y,value,color,size=7)=>{c.font="bold "+size+"px monospace";c.fillStyle=color;c.fillText(value,x,y)};
  function wire(points,color){c.strokeStyle=color;c.lineWidth=1;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x+.5,y+.5):c.moveTo(x+.5,y+.5));c.stroke()}
  rect(0,0,576,344,"#14161c");
  for(let y=5;y<344;y+=14)for(let x=5;x<576;x+=14)rect(x,y,1,1,"#2c323c");
  rect(20,51,538,277,"#0e1014");rect(24,47,528,275,"#58667a");rect(28,95,520,222,"#323945");
  for(let y=95;y<317;y+=16)for(let x=28;x<548;x+=16){rect(x,y,Math.min(15,548-x),1,"#3c4553");rect(x,y,1,Math.min(15,317-y),"#3b4451")}
  rect(28,50,520,48,"#2a303a");rect(28,52,520,3,"#8f9caf");rect(28,93,520,3,"#94a1b3");
  for(const [x,w] of [[40,118],[167,180],[356,178]]){
    rect(x,58,w,32,"#14171c");rect(x+2,60,w-4,28,"#262b34");
    for(let i=8;i<w-5;i+=12)rect(x+i,62,1,24,"#2e353f");
  }
  label(45,68,"AUTH / TELEMETRY","#cad4e0");wire([[45,81],[62,81],[66,75],[71,84],[76,77],[84,80],[110,80],[115,72],[120,82],[140,78]],"#e8606b");
  label(175,69,"SECURITY OPERATIONS CENTER","#dfe5ed",9);label(175,83,"NEXUS TECH   //   AUTHENTICATION","#afbbca");
  const nodes=[[365,79],[398,69],[424,80],[455,66],[478,78],[510,71],[524,81]];
  wire(nodes,"#9ba8b9");wire([nodes[1],nodes[4],nodes[5]],"#77869b");for(const [x,y] of nodes)rect(x-1,y-1,3,3,"#cbd5e1");
  rect(30,213,345,2,"#5f6e84");rect(30,210,345,1,"#404a58");
  for(let x=170;x<348;x+=20)rect(x,211,7,1,"#9aa7b8");
  for(const [x,y,text] of [[40,230,"OPERACOES"],[450,199,"INFRA"],[203,302,"ENTRADA"]])label(x,y,text,"#919fb1");
  for(const [i,d] of socDesks.entries()){
    const {x,y,w,h}=d;rect(x+3,y+6,w,h,"#232730");rect(x,y,w,h,"#344b60");rect(x,y,w,h-4,"#627788");rect(x,y,w,2,"#acb8c8");
    for(let j=0;j<2;j++){
      const u=x+7+j*(w/2-1);rect(u,y-9,32,22,"#1e222a");rect(u+2,y-7,28,16,"#2c323c");
      rect(u+4,y-5,15,2,i===1?"#f19099":"#c2ccd9");
      for(let k=0;k<8;k++)rect(u+4+k*3,y+5-(k*7%9),2,k*7%9+1,k%2?"#97a4b6":"#aab6c6");
      rect(u+13,y+13,5,3,"#303742");rect(u+9,y+16,14,2,"#2a303a");
    }
    rect(x+9,y+20,26,5,"#2a303b");rect(x+11,y+21,21,1,"#98a5b7");rect(x+w-18,y+20,5,4,"#37404c");
  }
  for(let i=0;i<3;i++){const x=466+i*20;rect(x,92,18,53,"#1f232b");rect(x+1,92,16,3,"#929fb2");for(let j=0;j<7;j++){rect(x+2,98+j*6,14,4,"#3c4553");rect(x+4,99+j*6,2,1,j%3?"#66d4b1":"#e98696");rect(x+8,99+j*6,5,1,"#72899a")}}
  rect(49,256,66,29,"#232730");rect(49,255,66,22,"#69788f");for(let i=0;i<3;i++){rect(52+i*21,259,16,14,"#3e4856");rect(57+i*21,261,6,2,"#a1adbe")}
  rect(186,304,81,13,"#232730");texture.refresh();
}

// Orthographic projection of the Natural Earth land mask.
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const rad = Math.PI / 180;
const tilt = 18 * rad;
function project(lon, lat) {
  const a = (lon + 18) * rad, b = lat * rad;
  const x = Math.cos(b) * Math.sin(a);
  const y = Math.sin(b) * Math.cos(tilt) - Math.cos(b) * Math.cos(a) * Math.sin(tilt);
  const z = Math.sin(b) * Math.sin(tilt) + Math.cos(b) * Math.cos(a) * Math.cos(tilt);
  return [300 + 184*x, 247 - 184*y, z];
}
function circle(x,y,r,fill) {
  ctx.beginPath(); ctx.arc(x,y,r,0,2*Math.PI);
  if(fill) ctx.fill(); else ctx.stroke();
}
function line(points) {
  ctx.beginPath();
  points.forEach(([x,y],i)=>i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
  ctx.stroke();
}
function drawGlobe() {
  const width = canvas.clientWidth;
  if (!width) return;
  const scale = width * Math.min(devicePixelRatio,2) / 600;
  canvas.width = Math.round(600*scale); canvas.height = Math.round(500*scale);
  ctx.setTransform(scale,0,0,scale,0,0);
  ctx.strokeStyle='#313844'; ctx.lineWidth=.7;
  line([[15,247],[585,247]]); line([[300,10],[300,483]]);
  for(const radius of [201,218]) circle(300,247,radius,false);
  for(let degree=0;degree<360;degree+=2){
    const a=degree*rad, major=degree%10===0;
    const r=major?225:220;
    ctx.strokeStyle=major?'#8694a8':'#39414e';
    line([[300+218*Math.cos(a),247+218*Math.sin(a)],[300+r*Math.cos(a),247+r*Math.sin(a)]]);
  }
  const water=ctx.createRadialGradient(253,202,14,300,247,185);
  water.addColorStop(0,'#232730'); water.addColorStop(.8,'#1c2027');water.addColorStop(1,'#191d23');
  ctx.fillStyle=water;circle(300,247,184,true);
  ctx.strokeStyle='#546174'; circle(300,247,184,false);
  function grid(points){let last;for(const p of points){if(last && last[2]>0 && p[2]>0)line([last,p]);last=p}}
  ctx.strokeStyle='#353d49';ctx.lineWidth=.6;
  for(let lon=-180;lon<180;lon+=20)grid(Array.from({length:91},(_,i)=>project(lon,i*2-90)));
  for(let lat=-75;lat<=75;lat+=15)grid(Array.from({length:181},(_,i)=>project(i*2-180,lat)));
  landRows.forEach((row,j)=>{
    for(let i=0;i<row.length;i++){
      if(row[i]!=='1')continue;
      const [x,y,z]=project(i*360/row.length-180,-85+j*1.5);
      if(z<=0)continue;
      ctx.fillStyle='rgba(184,195,210,'+(.34+.53*z)+')';
      circle(x,y,1.15,true);
    }
  });
  const nodes=[project(-74,41),project(-43,-22),project(2,49),project(31,-26),project(-1,7)];
  ctx.strokeStyle='#c92b3b';ctx.lineWidth=1.3;
  for(const [a,b,bend] of [[0,2,67],[0,1,34],[1,2,59],[2,3,37],[1,4,30]]){
    const [x,y]=nodes[a],[u,v]=nodes[b];
    ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo((x+u)/2+bend*.44,(y+v)/2-bend,u,v);ctx.stroke();
  }
  for(const [x,y] of nodes){
    ctx.fillStyle='#c92b3b22';circle(x,y,10,true);ctx.strokeStyle='#c92b3b99';circle(x,y,6,false);
    ctx.fillStyle='#e8606b';circle(x,y,3,true);
  }
  ctx.fillStyle='#c4cfdb';ctx.font='10px monospace';ctx.fillText('N',297,15);
  ctx.fillText('W',54,251);ctx.fillText('E',539,251);
  ctx.strokeStyle='#8b99ac';
  for(const [x,y,s,t] of [[36,47,1,1],[564,47,-1,1],[36,450,1,-1],[564,450,-1,-1]])
    line([[x+11*s,y],[x,y],[x,y+11*t]]);
}
new ResizeObserver(drawGlobe).observe(canvas);

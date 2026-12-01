const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const missionWindow = document.querySelector('#mission-window');
document.querySelector('[data-action="portfolio"]').addEventListener('click', () => {
  window.location.href = './portfolio';
});
document.querySelector('[data-action="mission"]').addEventListener('click', () => {
  if (missionWindow.open) return;
  const frame = document.createElement('iframe');
  frame.title = 'Operation Blackout — escritório da Nexus Tech';
  frame.src = './game';
  missionWindow.replaceChildren(frame);
  missionWindow.showModal();
  frame.focus();
});
window.addEventListener('message', event => {
  if (event.source === missionWindow.querySelector('iframe')?.contentWindow && event.data === 'blackout:exit') {
    missionWindow.close();
  }
});
missionWindow.addEventListener('close', () => {
  missionWindow.replaceChildren();
  document.querySelector('[data-action="mission"]').focus();
});
if (window.gsap) {
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const boot = document.createElement('div');
    boot.className = 'boot-overlay';
    boot.setAttribute('aria-hidden','true');
    const panel = document.querySelector('.terminal').cloneNode(true);
    panel.removeAttribute('aria-labelledby');
    panel.querySelector('h2').removeAttribute('id');
    boot.append(panel); document.body.append(boot);
    const reveal = gsap.timeline();
    reveal.from(panel.querySelectorAll('li'),{opacity:0,stagger:.52,duration:.16})
      .to(boot,{opacity:0,duration:.25,delay:.17,onComplete:()=>boot.remove()})
      .from('h1 span',{opacity:0,x:-12,stagger:.1,duration:.38},'-=.13')
      .from('.role,.intro,.buttons',{opacity:0,y:5,stagger:.06,duration:.25},'<');
    gsap.to('.light,.cursor',{opacity:.45,repeat:3,yoyo:true,duration:1.15});
    const handlers = new AbortController();
    const options = {signal:handlers.signal};
    const name = document.querySelector('h1');
    function glitch(){
      gsap.fromTo(name,{x:2,textShadow:'-2px 0 #bac5d3, 2px 0 #c92b3b'},
        {x:0,textShadow:'0px 0 transparent, 0px 0 transparent',duration:.19,overwrite:true});
    }
    name.addEventListener('pointerenter',glitch,options);
    name.addEventListener('pointerdown',glitch,options);
    document.querySelectorAll('button').forEach(button=>{
      function move(y){gsap.to(button,{y,duration:.15,overwrite:true})}
      button.addEventListener('pointerenter',()=>move(-2),options);
      button.addEventListener('pointerdown',()=>move(1),options);
      for(const event of ['pointerleave','pointerup','pointercancel'])
        button.addEventListener(event,()=>move(0),options);
    });
    return ()=>{handlers.abort();boot.remove();gsap.killTweensOf('button,h1,#notice');gsap.set('button,h1,#notice',{clearProps:'transform,textShadow,opacity'})};
  });
}

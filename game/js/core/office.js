"use strict";
class OfficeScene extends Phaser.Scene {
  constructor() {
    super("Office");
    this.direction = "down";
    this.held = new Set();
    // Direção do joystick de toque (interface.js); {0,0} = parado.
    this.stick = { x: 0, y: 0 };
    this.path = [];
    this.elapsed = 0;
    this.lastStep = 0;
  }
  create() {
    paintOffice(this);
    this.background=this.add.image(0, 0, "office").setOrigin(0);
    this.doors = [186, 230].map((x) => {
      const pane = this.add.graphics().setPosition(x, 304);
      pane
        .fillStyle(0x8291a5)
        .fillRect(0, 0, 37, 13)
        .fillStyle(0x5e6d82)
        .fillRect(2, 2, 33, 8)
        .fillStyle(0xcad4e0)
        .fillRect(3, 1, 30, 1);
      return pane;
    });
    this.doorOffset = 0;
    for (const person of officeMap.staff) {
      makePerson(this, person.id, person.coat, person.skin, person.hair);
      person.sprite = this.add
        .sprite(person.x, person.y, person.id, "down0")
        .setOrigin(0.5, 1)
        .setDepth(person.y);
    }
    makePerson(this, "analyst", "#4aa8ab", "#cd9877", "#353243");
    this.player = this.add
      .sprite(officeMap.start.x, officeMap.start.y, "analyst", "down0")
      .setOrigin(0.5, 1);
    this.marker = document.querySelector("#target-label");
    this.events.on("postupdate", () => this.positionLabel());
    this.reaction = this.add
      .text(0, 0, "!", { font: "bold 12px monospace", color: "#e8606b" })
      .setDepth(410)
      .setVisible(false);
    this.viewport = document.querySelector("#world");
    this.resizeObserver = new ResizeObserver(() => this.fit());
    this.resizeObserver.observe(this.viewport);
    window.addEventListener("resize", () => this.fit());
    this.fit();
    this.resetPlayer();
    window.dispatchEvent(new Event("office-ready"));
  }
  get map(){if(finale.active)return finalMap;if(blackout.active)return blackout.serverRoom?vaultMap:crisisMap;return soc.active?socMap:officeMap}
  enterSOC(){
    soc.active=true;soc.reset();this.showSOC();
  }
  showSOC(){
    paintSOC(this);this.background.setTexture("soc-room").clearTint();
    for(const n of officeMap.staff)n.sprite.setVisible(false);
    for(const n of socMap.staff){
      n.sprite=officeMap.staff.find(person=>person.id===n.id).sprite;
      n.sprite.setPosition(n.x,n.y).setDepth(n.y).setVisible(true);
    }
    this.signal??=this.add.rectangle(318,103,5,3,0xf16d7a);
    this.signal.setVisible(true);
    this.resetPlayer();this.fit();
    if(!preferences.reduced)this.cameras.main.fadeIn(300,7,17,31);
  }
  fit() {
    const {clientWidth, clientHeight} = this.viewport;
    if (!clientWidth || !clientHeight) return;
    const density = window.devicePixelRatio || 1;
    const desired = Math.max(1.65, Math.min(clientWidth / officeMap.width, clientHeight / officeMap.height));
    this.displayScale = Math.max(1, Math.round(desired * density)) / density;
    const width = Math.ceil(clientWidth / this.displayScale);
    const height = Math.ceil(clientHeight / this.displayScale);
    if (this.scale.width !== width || this.scale.height !== height) this.scale.resize(width, height);
    const canvas = this.game.canvas;
    canvas.style.width = width * this.displayScale + "px";
    canvas.style.height = height * this.displayScale + "px";
    this.game.context.imageSmoothingEnabled = false;
    const visibleWidth = Math.max(officeMap.width, width);
    const visibleHeight = Math.max(officeMap.height, height);
    this.cameras.main
      .setZoom(1)
      .setBounds(
        (officeMap.width - visibleWidth) / 2,
        (officeMap.height - visibleHeight) / 2,
        visibleWidth,
        visibleHeight,
      );
    this.cameras.main.startFollow(this.player, true, 1, 1);
  }
  resetPlayer() {
    this.player
      .setPosition(this.map.start.x, this.map.start.y)
      .setFrame("down0");
    this.direction = "down";
    this.stop();
    this.refreshTarget();
  }
  stop() {
    this.held.clear();
    this.stick.x = this.stick.y = 0;
    this.path = [];
  }
  target() {
    if(finale.active)return finalTarget();
    if(blackout.active)return crisisTarget();
    if(net.active)return net.target();
    if(soc.active){if(soc.stage==="complete")return null;
      if(["alert","logs","hypothesis"].includes(soc.stage))return socMap.terminal;
      return socMap.staff.find(n=>n.id===(soc.stage==="rafael"?"rafael":"camila"));}
    if(run.stage==="complete")return officeMap.terminal;
    return run.stage === "marina"
      ? officeMap.staff[0]
      : run.stage === "computer"
        ? officeMap.terminal
        : null;
  }
  nearest() {
    const targets = [...this.map.staff];
    if(finale.active){targets.push(...finalTerminals());const next=finalTarget();if(next&&Math.hypot(next.x-this.player.x,next.y-this.player.y)<24)return next;}
    else if(blackout.active){targets.push(...crisisTargets());const next=crisisTarget();if(next&&Math.hypot(next.x-this.player.x,next.y-this.player.y)<24)return next;}
    else if(net.active){targets.push(...networkTerminals);const next=net.target();if(next&&Math.hypot(next.x-this.player.x,next.y-this.player.y)<24)return next;}
    else if (soc.active || ["computer","complete"].includes(run.stage)) targets.push(this.map.terminal);
    return targets
      .map((t) => ({
        t,
        d: Math.hypot(t.x - this.player.x, t.y - this.player.y),
      }))
      .filter((p) => p.d < 30)
      .sort((a, b) => a.d - b.d)[0]?.t;
  }
  refreshTarget() {
    const target = this.target(),
      near = this.nearest();
    this.labelTarget = target;
    this.marker.hidden = !target;
    if (target) {
      const label = target.id === "computer" ? (run.stage === "complete" ? "! SOC" : "▾ E-MAIL") : "▾ " + target.name.toUpperCase();
      if (this.marker.textContent !== label) this.marker.textContent = label;
    }
    const button = document.querySelector("#interact");
    const title = near?.action || (near
      ? near.id === "computer"
        ? (run.stage==="complete"?"Receber chamado do SOC":"Investigar e-mail")
        : near.id==="monitor"?"[E] ANALISAR ALERTA"
        : "Conversar · " + near.name
      : "Interagir · E");
    if (button.textContent !== title) {
      button.textContent = title;
      document.querySelector("#nearby").textContent = near
        ? "Ao alcance. " + title + "."
        : "";
    }
    button.disabled = !near;
  }
  positionLabel() {
    if (!this.labelTarget) return;
    const camera = this.cameras.main;
    const {x,y} = this.labelTarget;
    this.marker.style.left = Math.round((x-camera.worldView.x)*camera.zoom*this.displayScale)+"px";
    this.marker.style.top = Math.round((y-32-camera.worldView.y)*camera.zoom*this.displayScale)+"px";
  }
  clearAt(x, y) {
    const f = this.map.floor;
    if (x < f.x + 5 || x > f.x + f.w - 5 || y < f.y + 4 || y > f.y + f.h - 3)
      return false;
    if (
      (finale.active?(finale.room==="meeting"?meetingObstacles:socProps):blackout.active&&blackout.serverRoom?vaultRacks:net.active?networkObstacles:soc.active?socProps:props).some(
        (p) =>
          x + 4 > p.x && x - 4 < p.x + p.w && y + 1 > p.y && y - 4 < p.y + p.h,
      )
    )
      return false;
    return !this.map.staff.some(
      (n) => Math.abs(n.x - x) < 10 && Math.abs(n.y - y) < 7,
    );
  }
  // Walk to an accessible approach tile using the same collision rules as manual movement.
  guide() {
    const target = this.target();
    if (!target) return;
    const step = 4,
      start = { x: this.player.x, y: this.player.y, parent: null },
      queue = [start],
      seen = new Set();
    for (let i = 0; i < queue.length; i++) {
      const p = queue[i];
      if (Math.hypot(p.x - target.x, p.y - target.y) < 23) {
        const path = [];
        for (let n = p; n.parent; n = n.parent) path.push(n);
        this.path = path.reverse();
        return;
      }
      for (const [dx, dy] of [
        [step, 0],
        [-step, 0],
        [0, step],
        [0, -step],
      ]) {
        const x = p.x + dx,
          y = p.y + dy,
          key = Math.round(x) + "," + Math.round(y);
        if (seen.has(key) || !this.clearAt(x, y)) continue;
        seen.add(key);
        queue.push({ x, y, parent: p });
      }
    }
  }
  gesture(type) {
    if (preferences.reduced) return;
    this.effectUntil = this.time.now + 420;
    this.player.setFrame(type === "computer" ? "up1" : "down1");
    if (type !== "computer")
      this.reaction
        .setPosition(this.player.x + 7, this.player.y - 36)
        .setVisible(true);
  }
  update(time, delta) {
    if (!this.player) return;
    if (time > this.effectUntil) this.reaction.setVisible(false);
    if(blackout.active){crisisTick(delta)}
    else if(this.signal){
      const contained=net.active?["defend","complete"].includes(net.stage):["prevention","complete"].includes(soc.stage);
      this.signal.setFillStyle(contained?0x50e3a4:0xf16d7a).setAlpha(preferences.reduced||contained?1:.72+.24*Math.sin(time/750));
    }
    if (document.querySelector("#panel").open) return;
    const horizontal =
      Number(this.held.has("right")) - Number(this.held.has("left"));
    const vertical =
      Number(this.held.has("down")) - Number(this.held.has("up"));
    let dx = horizontal,
      dy = vertical;
    // Teclado tem prioridade; sem tecla, vale o joystick de toque.
    if (!dx && !dy) {
      dx = this.stick.x;
      dy = this.stick.y;
    }
    if (dx || dy) this.path = [];
    else if (this.path.length) {
      dx = this.path[0].x - this.player.x;
      dy = this.path[0].y - this.player.y;
    }
    const length = Math.hypot(dx, dy);
    if (length) {
      const distance = Math.min(delta, 35) * 0.092;
      const stride = this.path.length ? Math.min(distance, length) : distance;
      const x = this.player.x + (dx / length) * stride,
        y = this.player.y + (dy / length) * stride;
      if (this.clearAt(x, this.player.y)) this.player.x = x;
      if (this.clearAt(this.player.x, y)) this.player.y = y;
      if (this.path.length && length <= distance + 0.001) this.path.shift();
      this.direction =
        Math.abs(dx) > Math.abs(dy)
          ? dx < 0
            ? "left"
            : "right"
          : dy < 0
            ? "up"
            : "down";
      this.elapsed += delta;
      if (time - this.lastStep > 320) {
        tones.play("step");
        this.lastStep = time;
      }
    }
    if (!(time < this.effectUntil))
      this.player.setFrame(
        this.direction +
          (length && !preferences.reduced
            ? Math.floor(this.elapsed / 110) % 4
            : 0),
      );
    this.player.setDepth(this.player.y);
    const open = Math.abs(this.player.x - 226) < 42 && this.player.y > 275;
    const opening = open ? 25 : 0;
    this.doorOffset = preferences.reduced
      ? opening
      : Phaser.Math.Linear(this.doorOffset, opening, Math.min(1, delta / 110));
    this.doors[0].x = 186 - this.doorOffset;
    this.doors[1].x = 230 + this.doorOffset;
    for (const [index, n] of this.map.staff.entries()) {
      n.sprite.setY(
        n.y + (preferences.reduced ? 0 : Math.floor(time / 950 + index) % 2),
      );
    }
    this.refreshTarget();
  }
}
const office = new OfficeScene();
const engine = new Phaser.Game({
  type: Phaser.CANVAS,
  parent: "world",
  backgroundColor: "#14161c",
  pixelArt: true,
  roundPixels: true,
  scale: { mode: Phaser.Scale.NONE, width: officeMap.width, height: officeMap.height },
  audio: { noAudio: true },
  input: { keyboard: false, mouse: false, touch: false },
  banner: false,
  scene: [office],
});

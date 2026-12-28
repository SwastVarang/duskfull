#!/usr/bin/env node
/*
 * DUSKFALL bundle builder
 * ------------------------------------------------------------------
 * Rebuilds `assets/index-4934a88.js` from the pristine original
 * (`assets/index-4934a88.js.original`) in one deterministic pass.
 *
 * Usage:  node tools/build-bundle.js
 *
 * Every patch asserts that its anchor exists exactly once in the
 * original bundle, and the result is syntax-checked as an ES module
 * before anything is written. If any anchor is missing the build
 * aborts and leaves the existing bundle untouched.
 */
const fs = require("fs");
const path = require("path");
const os = require("os");
const { execFileSync } = require("child_process");

const ROOT = path.join(__dirname, "..");
const SRC = path.join(ROOT, "assets", "index-4934a88.js.original");
const OUT = path.join(ROOT, "assets", "index-4934a88.js");

if (!fs.existsSync(SRC)) {
  console.error("Missing pristine source bundle: " + SRC);
  process.exit(1);
}

let c = fs.readFileSync(SRC, "utf8");
const originalLength = c.length;
let applied = 0;

function mustFind(label, find) {
  const i = c.indexOf(find);
  if (i === -1) throw new Error(`[${label}] anchor not found: ${JSON.stringify(find.slice(0, 90))}`);
  if (c.indexOf(find, i + 1) !== -1) throw new Error(`[${label}] anchor is not unique: ${JSON.stringify(find.slice(0, 90))}`);
  return i;
}
function replaceOnce(label, find, repl) {
  const i = mustFind(label, find);
  c = c.slice(0, i) + repl + c.slice(i + find.length);
  applied++;
}
function insertBefore(label, find, text) {
  replaceOnce(label, find, text + find);
}

/* ================================================================== */
/* 1. NEW WEAPONS: DATA + POWER SLIDERS + ICONS                        */
/* ================================================================== */
console.log("[1] weapon definitions, power sliders, icons");

const NEW_WEAPON_DEFS =
  ',{id:"thermite",category:"elements",name:"Thermite Charge",shortName:"Thermite",accent:"#ff6a33",trigger:"target",unlockDollars:18e6,description:"Clings & burns through steel at 2500°C"}' +
  ',{id:"shockwave",category:"elements",name:"Seismic Charge",shortName:"Quake",accent:"#ff9a4d",trigger:"target",unlockDollars:9e7,description:"Ground-hugging shock pulse buckles blocks"}' +
  ',{id:"emp",category:"scifi",name:"EMP Blast",shortName:"EMP",accent:"#ffe14d",trigger:"target",unlockDollars:26e7,description:"Fries steel blocks & drops aircraft"}' +
  ',{id:"flood",category:"elements",name:"Flood Gate",shortName:"Flood",accent:"#4aa8ff",trigger:"hold",unlockDollars:34e7,description:"Hold & drag to raise water — steam lava"}';
insertBefore("weapon defs", "],Pe=Object.fromEntries(dt.map", NEW_WEAPON_DEFS);

replaceOnce(
  "power slider configs",
  'case"droneswarm":case"meteorshower":return Ce;',
  'case"droneswarm":case"meteorshower":return Ce;' +
    'case"thermite":return bt("HEAT",function(t){return Math.round(1200+t*1800)+"\\u00b0C"},[{label:"1.4k",value:20},{label:"2.1k",value:150},{label:"2.6k",value:700},{label:"3k",value:2e3}]);' +
    'case"shockwave":return bt("MAG",function(t){return"M"+(4.2+t*3.8).toFixed(1)},[{label:"M4.7",value:20},{label:"M6.0",value:120},{label:"M6.9",value:450},{label:"M8.0",value:2e3}]);' +
    'case"emp":return ze;' +
    'case"flood":return bt("DEPTH",function(t){return(.6+t*2.4).toFixed(1)+" m"},[{label:"0.8m",value:15},{label:"1.6m",value:90},{label:"2.4m",value:500},{label:"3.0m",value:2e3}]);'
);

const NEW_ICONS =
  'je.thermite=\'<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><rect x="1.6" y="21.2" width="28.8" height="8.8" rx="1.9" fill="#5b6688"/><rect x="1.6" y="21.2" width="28.8" height="2.3" rx="1" fill="#9da9cc"/><rect x="1.6" y="27.4" width="28.8" height="2.6" rx="1" fill="#3f496b"/><path d="M11 30h10l-1.8-8.6h-6.4z" fill="#ff7a22"/><path d="M12.8 30h6.4l-1.3-7.6h-3.8z" fill="#ffe27a"/><path d="M14.4 30h3.2l-.9-6.4h-1.4z" fill="#ffffff"/><g transform="rotate(-22 16 8.6)"><rect x="9.4" y="1.2" width="13.2" height="11.6" rx="2.8" fill="#3a2b36"/><rect x="10.8" y="2.6" width="10.4" height="8.8" rx="2" fill="#e03a2f"/><rect x="10.8" y="5.2" width="10.4" height="1.8" fill="#ffd48f"/><rect x="10.8" y="2.6" width="3.6" height="8.8" rx="1.8" fill="#ff8b7a" opacity=".7"/><rect x="14.2" y="11.4" width="3.6" height="2.6" rx=".8" fill="#2a1e2a"/></g><path d="M17.8 13.6l-4.6 8.4h8.6z" fill="#ff9a2e" opacity=".8"/><path d="M17.4 15.2l-2.8 6h5.2z" fill="#fff3b8"/><circle cx="4.2" cy="17.2" r="1.7" fill="#ffc247"/><circle cx="27.8" cy="16.2" r="1.5" fill="#ffd45c"/><circle cx="8" cy="12.2" r="1.2" fill="#ffe38a"/><circle cx="25.2" cy="10.6" r="1.2" fill="#ffb03a"/><circle cx="21.6" cy="9.6" r="1" fill="#ffe38a"/><path d="M4 12.8l.5 1.4 1.4.5-1.4.5-.5 1.4-.5-1.4-1.4-.5 1.4-.5z" fill="#fff0b8"/></svg>\';' +
  'je.shockwave=\'<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><path d="M29.6 25.8c-.4-3.8-1.6-6.6-3.6-9" stroke="#ff9a4d" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M26.6 22.2c-.7-1.8-1.7-3.2-3-4.2" stroke="#ffd27a" stroke-width="1.9" fill="none" stroke-linecap="round"/><path d="M2 24.6c.3-2.6 1.1-4.8 2.4-6.6" stroke="#ff9a4d" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".9"/><path d="M1.4 26.4h12.2l2.6 2.5-2.3 2.8H1.4z" fill="#6e6486"/><path d="M30.6 26.4H18.4l-2.6 2.5 2.3 2.8h12.5z" fill="#7d7297"/><path d="M1.4 26.4h11.2v1.8H1.4z" fill="#a89dc5"/><path d="M19.4 26.4h11.2v1.8H19.4z" fill="#a89dc5"/><path d="M14.9 26.6l1.3 4.7 1.3-4.7z" fill="#22122e"/><path d="M15.7 27.4l.5 2.5.5-2.5z" fill="#ff9a2e"/><g transform="rotate(-21 9.4 14.6)"><rect x="4.3" y="3.2" width="10.2" height="20.2" rx="1.5" fill="#8f9bc0"/><rect x="4.3" y="3.2" width="10.2" height="2.5" rx="1" fill="#bfc9e6"/><rect x="4.3" y="3.2" width="2.6" height="20.2" rx="1" fill="#a7b3d4"/><rect x="8" y="7.6" width="2.5" height="2.8" fill="#ffd67a"/><rect x="11.4" y="7.6" width="1.8" height="2.8" fill="#ffd67a"/><rect x="8" y="12" width="2.5" height="2.8" fill="#ff9b5e"/><rect x="11.4" y="12" width="1.8" height="2.8" fill="#ffd67a"/><rect x="8" y="16.4" width="2.5" height="2.8" fill="#ffd67a"/><rect x="11.4" y="16.4" width="1.8" height="2.8" fill="#ffd67a"/></g><g transform="rotate(32 25.8 21.8)"><rect x="22.2" y="13.6" width="7.2" height="11.4" rx="1.3" fill="#6f7a9c"/><rect x="22.2" y="13.6" width="7.2" height="2" rx=".8" fill="#98a4c8"/><rect x="23.7" y="17" width="2" height="2.3" fill="#ffd67a"/><rect x="26.1" y="17" width="2" height="2.3" fill="#ff9b5e"/></g><path d="M15.2 24.6l1.6-2.6 1.8 2.6z" fill="#ff8a2e"/><circle cx="16.9" cy="23.4" r="1.3" fill="#ffe27a"/></svg>\';' +
  'je.emp=\'<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><path d="M11 2.4v4.4M16 2.4v4.4M21 2.4v4.4M11 25.2v4.4M16 25.2v4.4M21 25.2v4.4M2.4 11h4.4M2.4 16h4.4M2.4 21h4.4M25.2 11h4.4M25.2 16h4.4M25.2 21h4.4" stroke="#ffd23d" stroke-width="2.2" stroke-linecap="round"/><rect x="7.4" y="7.4" width="17.2" height="17.2" rx="2.8" fill="#242a4a"/><rect x="7.4" y="7.4" width="17.2" height="17.2" rx="2.8" fill="none" stroke="#ffe14d" stroke-width="2.2"/><path d="M18.4 6.4L10.4 16.8h4.9l-1.9 8.8 8.4-10.8h-4.9z" fill="#ffe14d"/><path d="M17.8 9.2L13 15.4h3.7l-1.2 5.4 4.8-6.2h-3.4z" fill="#fffbe0"/></svg>\';' +
  'je.flood=\'<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><path d="M10.6 11.4c3.2-.6 7 1 10.6 4.2 3 2.6 6 2.8 8.6.6-.2 3.8-1.4 7.2-4.4 9-3.4 2-7.6.8-11.2 0L10.6 25z" fill="#2e86ec"/><path d="M10.6 14c2.6.8 4.8 2 7.4 4 2.8 2.2 5.6 2.8 8.4 1.8-1 2.4-3.2 3.6-6.2 2.8-3.2-.9-5.6-3-9.6-3.8z" fill="#6db6ff" opacity=".9"/><path d="M1 3.4h15.4a1.6 1.6 0 0 1 1.6 1.6v3.4l-4.4 2.6V9H6.4v21.4H1z" fill="#9a93b3"/><path d="M1 3.4h3.8v27H1z" fill="#c0b9d6"/><path d="M6.4 10.2h6.8v3.4H6.4z" fill="#514b66"/><path d="M11.2 13.2c.7 3 .7 5.6.2 8.4-.4 2.2-.4 4.2 0 6.8h4.2c-.6-2.6-.6-4.6.2-7 1-3 1-5.8-.6-8.2z" fill="#48a0f5"/><path d="M13 14.6c.5 2.2.5 3.8.1 5.6" stroke="#d6efff" stroke-width="1.4" fill="none" stroke-linecap="round"/><ellipse cx="21" cy="29.4" rx="9.6" ry="1.8" fill="#2b7fe6"/><ellipse cx="20.2" cy="28.9" rx="6.2" ry="1" fill="#7cc0ff" opacity=".7"/><path d="M11 11.6c3.4-.8 7.2.8 10.6 3.8 3.2 2.8 6.6 2.8 8.8.2" stroke="#e8f6ff" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M27.4 15.2c1.6.8 3 .6 4-1.4" stroke="#e8f6ff" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="28.2" cy="7.4" r="1.9" fill="#c9e9ff"/><circle cx="24.2" cy="5.2" r="1.4" fill="#8fd0ff"/><circle cx="29.8" cy="11.8" r="1.2" fill="#8fd0ff"/></svg>\';';
insertBefore("weapon icons", "function Wt(t,a,e){", NEW_ICONS);

/* ================================================================== */
/* 2. WEAPONS CONTROLLER: STATE, TRIGGER, UPDATE, MECHANICS            */
/* ================================================================== */
console.log("[2] new weapon mechanics (thermite, seismic, emp, flood)");

replaceOnce(
  "state init",
  'L(this,"projectiles",[]),L(this,"dynamites",[])',
  'L(this,"projectiles",[]),L(this,"floodLevels",[]),L(this,"thermites",[]),L(this,"dynamites",[])'
);
replaceOnce(
  "state clear",
  "this.lavaPools.length=0,this.tsunamis.length=0",
  "this.lavaPools.length=0,this.floodLevels.length=0,this.thermites.length=0,this.tsunamis.length=0"
);
replaceOnce(
  "trigger cases",
  'case"droneswarm":this.launchDroneSwarm(o,r)}}fireRailgun',
  'case"droneswarm":this.launchDroneSwarm(o,r);break;' +
    'case"thermite":this.throwThermite(o,r);break;' +
    'case"shockwave":this.fireShockwave(o,r);break;' +
    'case"emp":this.fireEMP(o,r);break;' +
    'case"flood":this.laser.active=!0,this.laser.kind="flood",this.laser.targetX=o,this.laser.targetY=r,this.paintFlood(o,r);break' +
    "}}fireRailgun"
);
replaceOnce(
  "update tick",
  "this.updateMushrooms(t);let a=this.tornadoes.length>0",
  "this.updateMushrooms(t),this.updateFloods(t),this.updateThermites(t);let a=this.tornadoes.length>0"
);
replaceOnce(
  "updateLaser flood branch",
  'if(a.kind==="acid"){this.paintAcid(a.targetX,a.targetY);return}',
  'if(a.kind==="acid"){this.paintAcid(a.targetX,a.targetY);return}if(a.kind==="flood"){this.paintFlood(a.targetX,a.targetY);return}'
);
replaceOnce(
  "thermite detonation",
  ')):t.kind==="nuke_bomb"&&(this.audio.playNuke()',
  ')):t.kind==="thermite"?(' +
    "this.audio.playExplosion(.55)," +
    "this.world.addShake(4)," +
    'this.particles.emitShockwave(t.x,t.y,120,"#ffb347",.32,6,.18),' +
    'this.particles.addPopup(t.x,Math.max(110,t.y-36),"THERMITE!","#ffb347",1.05),' +
    "this.thermites.push({x:Math.max(50,Math.min(H-50,t.x)),y:Math.max(60,Math.min(770,t.y)),age:0,life:3.6,radius:112*Math.min(2.2,Math.max(.5,this.blastMultiplier))})" +
    '):t.kind==="nuke_bomb"&&(this.audio.playNuke()'
);
replaceOnce(
  "mode switch releases hold",
  'd=D,Q.blastMultiplier=1,d==="challenges"',
  'd=D,Q.releaseHold(),Q.blastMultiplier=1,d==="challenges"'
);

const NEW_WEAPON_METHODS = `
paintFlood(t, a) {
  let x = Math.max(110, Math.min(H - 110, t));
  let existing = this.floodLevels.find(function (p) { return Math.abs(p.x - x) < Math.max(160, 90 + p.level); });
  if (existing) { existing.hold = 0.34; existing.x += (x - existing.x) * 0.05; return; }
  if (this.floodLevels.length >= 3) return;
  let maxLevel = Math.min(360, 140 + this.blastMultiplier * 70);
  this.floodLevels.push({ x: x, level: 0, maxLevel: maxLevel, rate: 110, hold: 0.34, age: 0, steamCd: 0, phase: Math.random() * 6 });
  this.particles.addPopup(x, Math.max(120, Math.min(680, a) - 40), "FLOOD GATE!", "#6cc0ff", 1.05);
}
updateFloods(t) {
  let world = this.world;
  let blocks = null;
  for (let i = this.floodLevels.length - 1; i >= 0; i--) {
    let pool = this.floodLevels[i];
    pool.age += t;
    if (pool.hold > 0) { pool.hold -= t; pool.level = Math.min(pool.maxLevel, pool.level + pool.rate * t); }
    else { pool.level = Math.max(0, pool.level - 34 * t); }
    if (pool.level <= 0.2 && pool.hold <= 0) { this.floodLevels.splice(i, 1); continue; }
    if (pool.level < 2) continue;
    if (!blocks) blocks = world.blocks.slice();
    let surface = 776 - pool.level;
    let half = 120 + pool.level;
    let left = pool.x - half;
    let right = pool.x + half;
    if (Math.random() < t * 16) {
      this.particles.spawn({
        kind: "spark",
        x: pool.x + (Math.random() - 0.5) * half * 1.9,
        y: surface + Math.sin(pool.age * 2.2 + pool.phase) * 2,
        vx: (Math.random() - 0.5) * 40,
        vy: -36 - Math.random() * 44,
        size: 2.4,
        endSize: 0.7,
        life: 0.34,
        color: "#d6ecff",
        alpha: 0.8,
        gravity: 240,
        drag: 0.97
      });
    }
    pool.steamCd = Math.max(0, pool.steamCd - t);
    for (let h = this.lavaPools.length - 1; h >= 0; h--) {
      let lava = this.lavaPools[h];
      if (Math.abs(lava.x - pool.x) < half + lava.w * 0.5 && lava.y >= surface - 10 && lava.temp > 0.03) {
        lava.temp = Math.max(0, lava.temp - t * (2 + Math.random() * 1.4));
        if (Math.random() < t * 34) {
          this.particles.spawn({
            kind: "smoke",
            x: lava.x + (Math.random() - 0.5) * lava.w,
            y: Math.max(130, Math.min(lava.y, surface + 8)),
            vx: (Math.random() - 0.5) * 46,
            vy: -90 - Math.random() * 120,
            size: 18 + Math.random() * 16,
            endSize: 64 + Math.random() * 40,
            life: 1.1 + Math.random() * 0.6,
            color: "#e8f3ff",
            alpha: 0.55,
            gravity: -60,
            drag: 0.95
          });
        }
        if (pool.steamCd <= 0 && lava.temp < 0.5) {
          pool.steamCd = 1.1;
          this.particles.addPopup(lava.x, Math.max(140, surface - 30), "STEAM!", "#e6f3ff", 0.95);
        }
      }
    }
    for (let k = 0; k < blocks.length; k++) {
      let b = blocks[k];
      let pos = b.body.position;
      if (pos.x < left || pos.x > right || pos.y < surface - 2) continue;
      if (world.blocks.indexOf(b) === -1) continue;
      let depth = Math.min(1, (pos.y - surface) / (pool.level + 20));
      if (depth <= 0.01) continue;
      let buoy = b.isDebris ? 1.75 : 1;
      O.default.Sleeping.set(b.body, false);
      if (b.burning > 0 || b.heat > 0) {
        b.burning = 0;
        b.heat = Math.max(0, b.heat - t * (4 + depth * 6));
      }
      let rel = (pool.x - pos.x) / half;
      let wave = Math.sin(pool.age * 2.6 + pos.y * 0.02 + b.id * 0.9);
      let fx = (wave * 0.035 + rel * 0.05) * depth * buoy * b.body.mass;
      let fy = -0.034 * depth * buoy * b.body.mass;
      O.default.Body.applyForce(b.body, pos, { x: fx, y: fy });
      let drag = 1 - 1.4 * depth * t;
      O.default.Body.setVelocity(b.body, { x: b.body.velocity.x * drag, y: b.body.velocity.y * drag });
      if (b.material === "glass" || b.isDebris) world.damageBlock(b, 34 * depth * t, pool.x, pos.y, false);
      else if (b.frozen > 0) world.damageBlock(b, 20 * depth * t, pool.x, pos.y, false);
      else if (depth > 0.35) world.damageBlock(b, 7 * depth * t, pool.x, pos.y, false);
    }
    if (pool.level > 18) {
      for (let v of world.vehicles) {
        if (v.alive && Math.abs(v.x - pool.x) < half - 12) {
          v.alive = false;
          v.vx = (v.x >= pool.x ? 1 : -1) * (150 + Math.random() * 120);
          v.vy = -160;
          v.angVel = (v.x >= pool.x ? 1 : -1) * 6;
          v.respawnTimer = 6 + Math.random() * 3;
        }
      }
    }
  }
}
updateThermites(t) {
  for (let i = this.projectiles.length - 1; i >= 0; i--) {
    let p = this.projectiles[i];
    if (p.kind !== "thermite") continue;
    let speed = Math.hypot(p.vx, p.vy);
    if (p.age >= p.maxAge || Math.hypot(p.x - p.targetX, p.y - p.targetY) <= Math.max(24, speed * t * 1.2)) {
      this.detonateProjectile(p);
      this.projectiles.splice(i, 1);
    }
  }
  for (let i = this.thermites.length - 1; i >= 0; i--) {
    let e = this.thermites[i];
    e.age += t;
    if (e.age >= e.life) {
      this.thermites.splice(i, 1);
      if (this.lavaPools.length >= 30) this.lavaPools.shift();
      this.lavaPools.push({ x: Math.max(60, Math.min(H - 60, e.x)), y: 772, w: 58, h: 12, vx: 0, temp: 0.9 });
      this.particles.emitShockwave(e.x, e.y, 130, "#ffb347", 0.36, 6, 0.2);
      this.audio.playExplosion(0.5);
      this.world.addShake(5);
      continue;
    }
    if (Math.random() < 0.6) {
      this.particles.spawn({
        kind: "fire",
        x: e.x + (Math.random() - 0.5) * e.radius * 1.1,
        y: e.y + (Math.random() - 0.5) * e.radius * 0.8,
        vx: (Math.random() - 0.5) * 130,
        vy: -90 - Math.random() * 170,
        size: 12 + Math.random() * 16,
        endSize: 4,
        life: 0.3 + Math.random() * 0.4,
        color: Math.random() > 0.5 ? "#ff7a2a" : "#ffe27a",
        alpha: 0.9,
        gravity: -140,
        drag: 0.94
      });
    }
    if (Math.random() < 0.32) {
      this.particles.spawn({
        kind: "spark",
        x: e.x + (Math.random() - 0.5) * e.radius,
        y: e.y + (Math.random() - 0.5) * e.radius * 0.7,
        vx: (Math.random() - 0.5) * 380,
        vy: -100 - Math.random() * 260,
        size: 2.6 + Math.random() * 2,
        endSize: 0.5,
        life: 0.3 + Math.random() * 0.3,
        color: "#fff1a8",
        gravity: 640,
        drag: 0.98
      });
    }
    let mult = Math.min(2.2, Math.max(0.5, this.blastMultiplier));
    let reach = e.radius * 1.4;
    let snapshot = this.world.blocks.slice();
    for (let b of snapshot) {
      let d = Math.hypot(b.body.position.x - e.x, b.body.position.y - e.y);
      if (d > reach) continue;
      let w = 1 - d / reach;
      let base = b.material === "steel" ? 150 : b.material === "concrete" ? 95 : 70;
      b.heat = Math.min(1, b.heat + 3 * t);
      b.frozen = Math.max(0, b.frozen - t * 3);
      b.burning = Math.max(b.burning, 5);
      b.scorch = Math.min(1, b.scorch + 1.8 * t);
      this.world.damageBlock(b, base * w * mult * t, e.x, e.y, false);
    }
  }
}
throwThermite(t, a) {
  this.audio.playMissileLaunch();
  let startX = -46, startY = -46;
  let targetY = Math.max(120, Math.min(770, a));
  let dx = t - startX, dy = targetY - startY;
  let dist = Math.hypot(dx, dy) || 1;
  this.projectiles.push({
    kind: "thermite",
    x: startX,
    y: startY,
    vx: (dx / dist) * 1180,
    vy: (dy / dist) * 1180,
    targetX: t,
    targetY: targetY,
    age: 0,
    maxAge: dist / 1180 + 0.02,
    radius: 7,
    angle: Math.atan2(dy, dx)
  });
}
fireShockwave(t, a) {
  this.audio.playExplosion(1.35);
  let x = Math.max(70, Math.min(H - 70, t));
  let y = Math.max(180, Math.min(760, a));
  let mult = Math.min(2.2, Math.max(0.55, this.blastMultiplier));
  let reach = 380 * mult;
  this.world.applyBlast({ x: x, y: y, radius: 150 * mult, force: 125 * mult, damage: 34 * mult, shake: 22, hitStop: 0.045, color: "#ff9a4d", isBig: true, isDeep: true });
  this.particles.emitShockwave(x, Math.min(772, y + 24), reach * 0.86, "#ffb066", 0.62, 16, 0.12);
  this.particles.emitShockwave(x, Math.min(772, y + 24), reach * 0.56, "#ffe0b0", 0.44, 8, 0.14);
  this.particles.addDecal(x, 778, 280 * mult, 0.95);
  this.particles.addPopup(x, Math.max(140, y - 70), "SEISMIC!", "#ffb066", 1.2);
  this.world.wakeRadius(x, 776, reach * 0.8);
  for (let b of this.world.blocks) {
    let dx = b.body.position.x - x;
    let dy = b.body.position.y - y;
    let d = Math.hypot(dx, dy * 0.55);
    if (d < reach && d > 8) {
      let w = 1 - d / reach;
      O.default.Sleeping.set(b.body, false);
      O.default.Body.applyForce(b.body, b.body.position, { x: (dx / d) * w * w * 0.03 * b.body.mass, y: -w * w * 0.034 * b.body.mass });
      if (b.frozen > 0) this.world.damageBlock(b, 34 * w, x, y, false);
    }
  }
  for (let i = 0; i < 3; i++) {
    let off = (Math.random() > 0.5 ? 1 : -1) * (70 + Math.random() * reach * 0.7);
    this.particles.spawn({
      kind: "dust",
      x: x + off,
      y: 770 - Math.random() * 14,
      vx: Math.sign(off) * (90 + Math.random() * 180),
      vy: -40 - Math.random() * 110,
      size: 18 + Math.random() * 22,
      endSize: 56 + Math.random() * 40,
      life: 0.7 + Math.random() * 0.7,
      color: ["#5c4e61", "#3d3345", "#4a3d52"][Math.floor(Math.random() * 3)],
      alpha: 0.5,
      gravity: 40,
      drag: 0.94
    });
  }
  for (let i = 0; i < 14; i++) {
    this.particles.spawn({
      kind: "spark",
      x: x + (Math.random() - 0.5) * 40,
      y: y,
      vx: (Math.random() - 0.5) * 520,
      vy: -120 - Math.random() * 260,
      size: 3,
      endSize: 0.6,
      life: 0.3 + Math.random() * 0.35,
      color: "#ffd27a",
      gravity: 700,
      drag: 0.98
    });
  }
}
fireEMP(t, a) {
  this.audio.playLightning();
  let x = Math.max(60, Math.min(H - 60, t));
  let y = Math.max(80, Math.min(776, a));
  let mult = Math.min(1.9, Math.max(0.6, this.blastMultiplier));
  let radius = 360 * mult;
  let power = Math.min(1.5, Math.max(0.6, this.blastMultiplier));
  this.world.addShake(11);
  this.world.camera.flashAlpha = Math.max(this.world.camera.flashAlpha, 0.3);
  this.world.camera.flashColor = "#fff2a8";
  this.particles.emitShockwave(x, y, radius, "#ffe14d", 0.55, 10, 0.1);
  this.particles.emitShockwave(x, y, radius * 0.55, "#fff7c2", 0.32, 5, 0.16);
  this.particles.addPopup(x, Math.max(120, y - 60), "EMP!", "#ffe14d", 1.15);
  let hit = [];
  for (let b of this.world.blocks.slice()) {
    let d = Math.hypot(b.body.position.x - x, b.body.position.y - y);
    if (d >= radius) continue;
    O.default.Sleeping.set(b.body, false);
    hit.push(b);
    let falloff = 1 - (d / radius) * 0.6;
    if (b.material === "steel") this.world.damageBlock(b, (b.maxHp * 0.42 + 20) * falloff * power * (b.frozen > 0 ? 2.2 : 1), x, y, false);
    else if (b.material === "glass") this.world.damageBlock(b, 36 * falloff * power * (b.frozen > 0 ? 1.8 : 1), x, y, false);
    else this.world.damageBlock(b, 8 * falloff * power, x, y, false);
    if (Math.random() < 0.4) {
      this.particles.spawn({
        kind: "spark",
        x: b.body.position.x + (Math.random() - 0.5) * b.width,
        y: b.body.position.y + (Math.random() - 0.5) * b.height,
        vx: (Math.random() - 0.5) * 320,
        vy: (Math.random() - 0.5) * 320,
        size: 2 + Math.random() * 2,
        endSize: 0.5,
        life: 0.3 + Math.random() * 0.35,
        color: Math.random() > 0.5 ? "#fff3a0" : "#ffd83d",
        gravity: 120,
        drag: 0.96
      });
    }
  }
  let arcs = hit.filter((b) => this.world.blocks.indexOf(b) !== -1);
  if (hit.some((b) => b.frozen > 0)) this.particles.addPopup(x, Math.max(120, y - 96), "CHAIN REACTION!", "#aee6ff", 1.15);
  for (let i = 0; i < Math.min(6, arcs.length); i++) {
    let b = arcs[Math.floor(Math.random() * arcs.length)];
    let tx = b.body.position.x, ty = b.body.position.y;
    let pts = [{ x: x, y: y }];
    for (let k = 1; k <= 4; k++) {
      let f = k / 5;
      pts.push({ x: x + (tx - x) * f + (Math.random() - 0.5) * 38, y: y + (ty - y) * f + (Math.random() - 0.5) * 38 });
    }
    pts.push({ x: tx, y: ty });
    this.bolts.push({ points: pts, branches: [], age: 0, life: 0.26 + Math.random() * 0.12 });
  }
  for (let craft of this.world.crafts) {
    if (craft.alive && craft.state === "flying" && Math.hypot(craft.x - x, craft.y - y) < radius) {
      craft.hp = Math.min(craft.hp, 1);
      this.world.damageCraft(craft, 10, 0);
    }
  }
  let vehR = radius * (y > 620 ? 0.85 : 0.4);
  for (let v of this.world.vehicles) {
    if (v.alive && Math.abs(v.x - x) < vehR) {
      v.alive = false;
      v.vx = (v.x >= x ? 1 : -1) * (160 + Math.random() * 160);
      v.vy = -150;
      v.angVel = (v.x >= x ? 1 : -1) * 7;
      v.respawnTimer = 7 + Math.random() * 3;
    }
  }
  for (let i = 0; i < 18; i++) {
    let ang = Math.random() * Math.PI * 2;
    let d = 40 + Math.random() * radius * 0.7;
    this.particles.spawn({
      kind: "spark",
      x: x + Math.cos(ang) * d,
      y: y + Math.sin(ang) * d * 0.7,
      vx: Math.cos(ang) * 140,
      vy: Math.sin(ang) * 140 - 30,
      size: 2.5,
      endSize: 0.5,
      life: 0.28 + Math.random() * 0.3,
      color: "#ffe866",
      gravity: 80,
      drag: 0.95
    });
  }
}
`;
insertBefore("weapon methods", "update(t){this.updateProjectiles(t),this.updateDynamite(t)", NEW_WEAPON_METHODS);

/* ================================================================== */
/* 3. RENDERER: NEW WEAPON VISUALS + ENHANCED FX                       */
/* ================================================================== */
console.log("[3] renderer visuals");

replaceOnce(
  "thermite projectile draw",
  'else if(e.kind==="bomber_bomb")',
  'else if(e.kind==="thermite")(t.fillStyle="#ff5a2a",t.fillRect(-9,-4,18,8),t.fillStyle="#fff0c8",t.fillRect(-4,-4,5,8),t.fillStyle="#ffe27a",t.beginPath(),t.arc(10,0,5,0,Math.PI*2),t.fill());else if(e.kind==="bomber_bomb")'
);

replaceOnce(
  "preview radius",
  "lava:34,tornado:115}[t]??0)",
  "lava:34,tornado:115,thermite:110,shockwave:170,emp:360,flood:150}[t]??0)"
);

const NEW_DRAW_METHODS = `
dfDebrisTint(a, r) {
  let cache = this._dfTint || (this._dfTint = {});
  let v = a.id % 3, k = a.material + v;
  if (cache[k]) return cache[k];
  let P = {
    concrete: [["#dcb287", "#ffd2a0"], ["#e3ba8a", "#ffdcb0"], ["#d3a276", "#ffc98f"]],
    steel: [["#6d84ad", "#ffc27a"], ["#768fb8", "#ffd093"], ["#647da3", "#f2b06a"]],
    glass: [["#5ea6dd", "#b4eeff"], ["#4f97d4", "#a2e4ff"], ["#6db1e2", "#c4f4ff"]],
    fuel: [["#d96a68", "#ff9b70"], ["#cf5f60", "#ff8f60"], ["#e0786d", "#ffa67e"]]
  };
  let c = (P[a.material] || P.concrete)[v];
  cache[k] = Object.assign({}, r, { baseColor: c[0], rimColor: c[1] });
  return cache[k];
}
dfDebrisStreak(t, a) {
  let vx = a.body.velocity.x, vy = a.body.velocity.y, sp = Math.hypot(vx, vy);
  if (sp < 6) return;
  let u = a.body.position, k = Math.min(1, (sp - 6) / 15), len = Math.min(54, 10 + sp * 1.6);
  t.save();
  t.translate(u.x, u.y);
  t.rotate(Math.atan2(vy, vx));
  t.fillStyle = a.material === "glass" ? "rgba(150,220,255," + (0.22 * k).toFixed(3) + ")" : "rgba(200,178,224," + (0.15 * k).toFixed(3) + ")";
  t.beginPath();
  t.moveTo(Math.min(a.width * 0.3, 10), -a.height * 0.34);
  t.lineTo(-len, -a.height * 0.06);
  t.lineTo(-len, a.height * 0.06);
  t.lineTo(Math.min(a.width * 0.3, 10), a.height * 0.34);
  t.closePath();
  t.fill();
  t.restore();
}
dfDebrisClip(t, a) {
  if (a.polyVerts && a.polyVerts.length >= 3) return;
  let h = (a.id * 2654435761) >>> 0;
  let s1 = (h & 1023) / 1023, s2 = ((h >>> 10) & 1023) / 1023, s3 = ((h >>> 20) & 1023) / 1023;
  let l = a.width * 0.5, i = a.height * 0.5, m = Math.min(l, i);
  if (m < 3) return;
  let c1 = Math.min(l * 0.55, m * (0.34 + 0.4 * s1)), c2 = Math.min(i * 0.55, m * (0.28 + 0.38 * s2));
  t.beginPath();
  if (s3 > 0.5) {
    t.moveTo(-l, -i); t.lineTo(l - c1, -i); t.lineTo(l, -i + c2); t.lineTo(l, i); t.lineTo(-l + c2, i); t.lineTo(-l, i - c1);
  } else {
    t.moveTo(-l + c1, -i); t.lineTo(l, -i); t.lineTo(l, i - c2); t.lineTo(l - c1, i); t.lineTo(-l, i); t.lineTo(-l, -i + c2);
  }
  t.closePath();
  t.clip();
  t.strokeStyle = "rgba(255,228,205,0.26)";
  t.lineWidth = 1.2;
  t.beginPath();
  if (s3 > 0.5) {
    t.moveTo(l - c1, -i); t.lineTo(l, -i + c2);
    t.moveTo(-l + c2, i); t.lineTo(-l, i - c1);
  } else {
    t.moveTo(-l + c1, -i); t.lineTo(-l, -i + c2);
    t.moveTo(l, i - c2); t.lineTo(l - c1, i);
  }
  t.stroke();
}
dfBlockDamage(t, a, l, i, e) {
  let flash = a._dfHit || 0;
  if (flash > 0.02) {
    t.fillStyle = "rgba(255,236,205," + (flash * 0.46).toFixed(3) + ")";
    t.fillRect(-l, -i, a.width, a.height);
    t.strokeStyle = "rgba(255,214,150," + (flash * 0.85).toFixed(3) + ")";
    t.lineWidth = 1.5;
    t.strokeRect(-l + 0.75, -i + 0.75, a.width - 1.5, a.height - 1.5);
  }
  let hpK = Math.max(0, Math.min(1, a.hp / a.maxHp));
  let dmg = 1 - hpK;
  let minD = a.isDebris ? 0.3 : 0.16;
  if (dmg < minD) return;
  let glass = a.material === "glass";
  let hot = a.heat > 0.25 || a.burning > 0 || flash > 0.25;
  let q = ((a.id + 7) * 2654435761) >>> 0;
  let rnd = function () { q = (q * 1664525 + 1013904223) >>> 0; return q / 4294967296; };
  let nC = dmg > 0.66 ? 3 : dmg > 0.36 ? 2 : 1;
  if (a.isDebris) nC = Math.min(nC, 2);
  let pale = glass ? "rgba(214,250,255,0.85)" : a.material === "steel" ? "rgba(170,190,230,0.62)" : "rgba(222,198,230,0.52)";
  let dark = glass ? "rgba(10,24,44,0.55)" : "rgba(8,5,14,0.9)";
  if (dmg > 0.42 && !glass) {
    let cx = rnd() > 0.5 ? 1 : -1, cy = rnd() > 0.5 ? 1 : -1;
    let cw = l * (0.26 + 0.26 * rnd()), ch = i * (0.26 + 0.3 * rnd());
    let px = cx * l, py = cy * i;
    t.fillStyle = "rgba(12,8,20,0.9)";
    t.beginPath();
    t.moveTo(px, py);
    t.lineTo(px - cx * cw, py);
    t.lineTo(px, py - cy * ch);
    t.closePath();
    t.fill();
    t.strokeStyle = "rgba(225,200,236,0.34)";
    t.lineWidth = 1.2;
    t.beginPath();
    t.moveTo(px - cx * cw, py);
    t.lineTo(px, py - cy * ch);
    t.stroke();
  }
  let lwD = glass ? 0 : Math.max(1.4, Math.min(2.6, l * 0.055));
  let lwP = Math.max(1, Math.min(1.6, l * 0.036));
  for (let c = 0; c < nC; c++) {
    let side = ((rnd() * 4) | 0), u0 = rnd() * 2 - 1;
    let p0 = side === 0 ? [-u0 * l, -i * 0.94] : side === 1 ? [l * 0.94, u0 * i] : side === 2 ? [u0 * l, i * 0.94] : [-l * 0.94, u0 * i];
    let endSide = (side + 2) % 4, u1 = rnd() * 2 - 1;
    let p1 = endSide === 0 ? [-u1 * l, -i * 0.94] : endSide === 1 ? [l * 0.94, u1 * i] : endSide === 2 ? [u1 * l, i * 0.94] : [-l * 0.94, u1 * i];
    let reach = c === 0 ? Math.min(1, 0.5 + dmg * 0.62 + rnd() * 0.12) : 0.42 + rnd() * 0.34;
    let ex = p0[0] + (p1[0] - p0[0]) * reach, ey = p0[1] + (p1[1] - p0[1]) * reach;
    let mx = (p0[0] + ex) * 0.5 + (rnd() - 0.5) * l * 0.8, my = (p0[1] + ey) * 0.5 + (rnd() - 0.5) * i * 0.8;
    mx = Math.max(-l * 0.88, Math.min(l * 0.88, mx));
    my = Math.max(-i * 0.88, Math.min(i * 0.88, my));
    let ax = p0[0] + (mx - p0[0]) * 0.5 + (rnd() - 0.5) * l * 0.34, ay = p0[1] + (my - p0[1]) * 0.5 + (rnd() - 0.5) * i * 0.34;
    let bx = ex + (mx - ex) * 0.5 + (rnd() - 0.5) * l * 0.34, by = ey + (my - ey) * 0.5 + (rnd() - 0.5) * i * 0.34;
    ax = Math.max(-l, Math.min(l, ax)); ay = Math.max(-i, Math.min(i, ay));
    bx = Math.max(-l, Math.min(l, bx)); by = Math.max(-i, Math.min(i, by));
    let brx = mx + (rnd() - 0.5) * l * 0.9, bry = my + (rnd() - 0.5) * i * 0.9;
    brx = Math.max(-l * 0.92, Math.min(l * 0.92, brx)); bry = Math.max(-i * 0.92, Math.min(i * 0.92, bry));
    let trace = function () {
      t.beginPath();
      t.moveTo(p0[0], p0[1]); t.lineTo(ax, ay); t.lineTo(mx, my); t.lineTo(bx, by); t.lineTo(ex, ey);
      t.moveTo(mx, my); t.lineTo(brx, bry);
    };
    t.lineJoin = "round"; t.lineCap = "round";
    if (!glass) {
      t.strokeStyle = dark; t.lineWidth = lwD;
      trace(); t.stroke();
    }
    t.strokeStyle = pale; t.lineWidth = lwP;
    t.save(); t.translate(glass ? 0 : 0.7, glass ? 0 : 0.8);
    trace(); t.stroke();
    t.restore();
    if (hot) {
      t.strokeStyle = "rgba(255,146,64," + (0.42 + 0.3 * Math.sin(e * 9 + a.id + c)).toFixed(3) + ")";
      t.lineWidth = lwP + 0.7;
      trace(); t.stroke();
    }
  }
  if (dmg > 0.58 && !glass) {
    let s = rnd() > 0.5 ? 1 : -1, ry = (rnd() * 1.1 - 0.55) * i;
    t.strokeStyle = a.material === "steel" ? "#9fb0d8" : "#ff9c6e";
    t.lineWidth = 1.4; t.lineCap = "round";
    t.beginPath();
    t.moveTo(s * (l - 1), ry);
    t.lineTo(s * (l + 5 + rnd() * 4), ry - 3 - rnd() * 3);
    t.moveTo(s * (l - 1), ry + 5);
    t.lineTo(s * (l + 4 + rnd() * 4), ry + 6 + rnd() * 3);
    t.stroke();
  }
}
drawFloods(t, a) {
  let time = performance.now() * 0.001;
  for (let pool of a.floodLevels) {
    if (pool.level < 0.8) continue;
    let surface = 776 - pool.level;
    let half = 120 + pool.level;
    let left = pool.x - half;
    let right = pool.x + half;
    let alpha = Math.max(0, Math.min(1, pool.level / 22));
    let seg = 18;
    t.save();
    t.globalAlpha = alpha;
    t.beginPath();
    t.moveTo(left, 824);
    t.lineTo(left, surface + 8);
    for (let i = 0; i <= seg; i++) {
      let x = left + (i / seg) * (right - left);
      let y = surface + Math.sin(time * 2.2 + x * 0.018 + pool.phase) * 3.2 + Math.sin(time * 3.4 + x * 0.037 + pool.phase) * 1.7;
      t.lineTo(x, y);
    }
    t.lineTo(right, 824);
    t.closePath();
    let grad = t.createLinearGradient(0, surface, 0, 824);
    grad.addColorStop(0, "rgba(140,208,255,0.82)");
    grad.addColorStop(0.12, "rgba(58,140,230,0.72)");
    grad.addColorStop(0.55, "rgba(22,72,160,0.8)");
    grad.addColorStop(1, "rgba(8,26,74,0.92)");
    t.fillStyle = grad;
    t.fill();
    t.strokeStyle = "rgba(228,246,255,0.9)";
    t.lineWidth = 3;
    t.lineCap = "round";
    t.beginPath();
    for (let i = 0; i <= seg; i++) {
      let x = left + (i / seg) * (right - left);
      let y = surface + Math.sin(time * 2.2 + x * 0.018 + pool.phase) * 3.2 + Math.sin(time * 3.4 + x * 0.037 + pool.phase) * 1.7;
      if (i === 0) t.moveTo(x, y); else t.lineTo(x, y);
    }
    t.stroke();
    t.strokeStyle = "rgba(160,214,255,0.26)";
    t.lineWidth = 2;
    for (let row = 1; row <= 2; row++) {
      let inset = half * 0.14 * row;
      let base = surface + pool.level * 0.2 * row;
      t.beginPath();
      for (let i = 0; i <= seg; i++) {
        let x = left + inset + (i / seg) * (right - left - 2 * inset);
        let y = base + Math.sin(time * 1.7 + x * 0.02 + row + pool.phase) * 2.4;
        if (i === 0) t.moveTo(x, y); else t.lineTo(x, y);
      }
      t.stroke();
    }
    t.fillStyle = "rgba(236,249,255,0.5)";
    for (let i = 0; i < 9; i++) {
      let x = left + (((i * 0.173 + Math.floor(time * 0.6 + i) * 0.37) % 1)) * (right - left);
      let y = surface + 7 + Math.sin(time * 2.2 + x * 0.018 + pool.phase) * 3 + (i % 3) * 13;
      if (y < surface + pool.level - 5) t.fillRect(x, y, 10 + (i % 4) * 5, 1.8);
    }
    t.restore();
  }
}
drawThermites(t, a) {
  for (let e of a.thermites) {
    let k = 1 - Math.max(0, Math.min(1, e.age / e.life));
    let rad = e.radius * (1.12 - 0.12 * k);
    let wob = Math.sin(e.age * 38) * 4;
    t.save();
    t.globalCompositeOperation = "lighter";
    let g = t.createRadialGradient(e.x, e.y, 4, e.x, e.y, rad + wob);
    g.addColorStop(0, "rgba(255,246,200,0.95)");
    g.addColorStop(0.35, "rgba(255,150,60,0.55)");
    g.addColorStop(1, "rgba(255,90,30,0)");
    t.fillStyle = g;
    t.beginPath();
    t.arc(e.x, e.y, rad + wob, 0, Math.PI * 2);
    t.fill();
    t.restore();
    t.save();
    t.globalAlpha = 0.55 + 0.25 * Math.sin(e.age * 24);
    t.strokeStyle = "#ffe6a8";
    t.lineWidth = 2.5;
    t.beginPath();
    t.arc(e.x, e.y, rad * 0.72 + wob, 0, Math.PI * 2);
    t.stroke();
    t.restore();
  }
}
`;
insertBefore("renderer flood/thermite draw", "drawLavaPools(t,a){for(let e of a.lavaPools)", NEW_DRAW_METHODS);

replaceOnce(
  "render pipeline hook",
  "this.drawLavaPools(p,e),this.drawTsunamis(p,e),",
  "this.drawLavaPools(p,e),this.drawThermites(p,e),this.drawFloods(p,e),this.drawTsunamis(p,e),"
);

const ORIGINAL_DRAW_SHOCKWAVES =
  'drawShockwaves(t,a){for(let e of a.shockwaves){if(!e.active)continue;let o=e.age/e.life,r=1-o;t.save(),t.globalAlpha=r,t.strokeStyle=e.color,t.lineWidth=Math.max(1.5,e.lineWidth*(1-o*.65)),t.beginPath(),t.arc(e.x,e.y,e.radius,0,Math.PI*2),t.stroke(),e.fillAlpha>.01&&(t.fillStyle=e.color,t.globalAlpha=r*e.fillAlpha,t.beginPath(),t.arc(e.x,e.y,e.radius,0,Math.PI*2),t.fill()),t.restore()}}';
const ENHANCED_DRAW_SHOCKWAVES =
  'drawShockwaves(t,a){for(let e of a.shockwaves){if(!e.active)continue;let o=e.age/e.life,r=1-o;t.save(),t.globalCompositeOperation="lighter",t.globalAlpha=r*.32,t.strokeStyle=e.color,t.lineWidth=Math.max(3,e.lineWidth*3),t.beginPath(),t.arc(e.x,e.y,e.radius,0,Math.PI*2),t.stroke(),t.globalCompositeOperation="source-over",t.globalAlpha=r,t.strokeStyle=e.color,t.lineWidth=Math.max(1.5,e.lineWidth*(1-o*.65)),t.beginPath(),t.arc(e.x,e.y,e.radius,0,Math.PI*2),t.stroke(),t.globalAlpha=r*.72,t.strokeStyle="#ffffff",t.lineWidth=Math.max(1,e.lineWidth*.3),t.beginPath(),t.arc(e.x,e.y,e.radius*.9,0,Math.PI*2),t.stroke(),e.fillAlpha>.01&&(t.fillStyle=e.color,t.globalAlpha=r*e.fillAlpha,t.beginPath(),t.arc(e.x,e.y,e.radius,0,Math.PI*2),t.fill()),t.restore()}}';
replaceOnce("shockwave draw", ORIGINAL_DRAW_SHOCKWAVES, ENHANCED_DRAW_SHOCKWAVES);

replaceOnce(
  "fire particle glow",
  'e.kind==="fire"?t.drawImage(this.sprites.fire,e.x-r*.65,e.y-r*.65,r*1.3,r*1.3)',
  'e.kind==="fire"?(a.qualityScale>.6&&(t.globalAlpha=u*.3,t.globalCompositeOperation="lighter",t.drawImage(this.sprites.glowAmber,e.x-r*1.2,e.y-r*1.2,r*2.4,r*2.4),t.globalCompositeOperation="source-over",t.globalAlpha=u),t.drawImage(this.sprites.fire,e.x-r*.65,e.y-r*.65,r*1.3,r*1.3))'
);

/* ================================================================== */
/* 4. VISUAL + FEEL POLISH                                             */
/* ================================================================== */
console.log("[4] sky, windows, particle counts, debris capacity");

replaceOnce(
  "sky gradient",
  "v.addColorStop(0,k.skyTop),v.addColorStop(.55,k.skyUpper),v.addColorStop(.84,k.skyMid),v.addColorStop(1,k.skyLow)",
  "v.addColorStop(0,k.skyTop),v.addColorStop(.32,k.skyUpper),v.addColorStop(.58,k.skyMid),v.addColorStop(.82,k.skyLow),v.addColorStop(1,k.horizonGlow)"
);
replaceOnce(
  "window colours",
  "t.fillStyle=m%3==0?r.windowAltColor:r.windowLitColor",
  't.fillStyle=m%3==0?r.windowAltColor:m%9===1?"#ffefb8":m%11===2?"#ffc37a":r.windowLitColor'
);
replaceOnce(
  "explosion particle counts",
  "i=Math.max(3,Math.round((r?24:14)*u*l)),h=Math.max(3,Math.round((r?20:11)*u*l)),n=Math.max(3,Math.round((r?20:12)*u*l)),c=Math.max(2,Math.round((r?14:6)*u*l));",
  "i=Math.max(4,Math.round((r?30:18)*u*l)),h=Math.max(4,Math.round((r?24:14)*u*l)),n=Math.max(4,Math.round((r?24:15)*u*l)),c=Math.max(3,Math.round((r?18:9)*u*l));"
);
replaceOnce(
  "debris capacity",
  "for(;this.debrisQueue.length>=260;)",
  "for(;this.debrisQueue.length>=340;)"
);

/* ================================================================== */
/* 4b. DESTRUCTION FX: cracks, chipped debris, dust, craters           */
/* ================================================================== */
console.log("[4b] destruction fx (cracks, chipped debris, dust clouds, craters)");

replaceOnce(
  "debris draw hooks",
  'if(t.save(),t.globalAlpha=Math.max(0,Math.min(1,a.alpha)),t.translate(u.x,u.y),t.rotate(a.body.angle),',
  'if(t.save(),t.globalAlpha=Math.max(0,Math.min(1,a.alpha)),a.isDebris&&(this.dfDebrisStreak(t,a),r=this.dfDebrisTint(a,r)),t.translate(u.x,u.y),t.rotate(a.body.angle),'
);
replaceOnce(
  "debris clip hook",
  't.closePath(),t.fillStyle=r.baseColor,t.fill(),this.textures.concrete&&(t.fillStyle=this.textures.concrete,t.fill()),t.strokeStyle="rgba(255, 198, 150, 0.25)",t.lineWidth=1,t.stroke(),t.restore();return}if(t.fillStyle=a.role==="cooling"?"#3a3245":r.baseColor,',
  't.closePath(),t.fillStyle=r.baseColor,t.fill(),this.textures.concrete&&(t.fillStyle=this.textures.concrete,t.fill()),t.strokeStyle="rgba(255, 198, 150, 0.25)",t.lineWidth=1,t.stroke(),t.restore();return}a.isDebris&&this.dfDebrisClip(t,a);if(t.fillStyle=a.role==="cooling"?"#3a3245":r.baseColor,'
);
replaceOnce(
  "block crack replacement",
  'let h=1-a.hp/a.maxHp;h>.22&&!a.isDebris&&(t.strokeStyle=a.material==="glass"?"rgba(200, 250, 255, 0.8)":"rgba(8, 5, 12, 0.82)",t.lineWidth=1.5,t.beginPath(),t.moveTo(-l*.35,-i*.8),t.lineTo(0,0),t.lineTo(l*.45,i*.7),h>.5&&(t.moveTo(0,0),t.lineTo(-l*.5,i*.5)),t.stroke(),h>.45&&a.material!=="glass"&&(t.strokeStyle="#ff9c6e",t.lineWidth=1.2,t.beginPath(),t.moveTo(l-1,-i*.4),t.lineTo(l+6,-i*.32),t.moveTo(l-1,i*.2),t.lineTo(l+5,i*.3),t.stroke())),t.restore()}',
  'this.dfBlockDamage(t,a,l,i,e),t.restore()}'
);

replaceOnce(
  "rubble piles",
  'for(let r of a.rubblePiles)t.fillStyle=r.color,t.beginPath(),t.moveTo(r.x-r.w*.5,778),t.lineTo(r.x-r.w*.25,776-r.h),t.lineTo(r.x+r.w*.2,776-r.h*.85),t.lineTo(r.x+r.w*.5,778),t.closePath(),t.fill();',
  'for(let r of a.rubblePiles)t.fillStyle="rgba(10, 6, 16, 0.36)",t.beginPath(),t.ellipse(r.x,777.4,r.w*.54,r.h*.2+1.4,0,0,Math.PI*2),t.fill(),t.fillStyle=r.color,t.beginPath(),t.moveTo(r.x-r.w*.5,778),t.lineTo(r.x-r.w*.4,776-r.h*.5),t.lineTo(r.x-r.w*.2,776-r.h),t.lineTo(r.x+r.w*.02,776-r.h*.72),t.lineTo(r.x+r.w*.24,776-r.h*.94),t.lineTo(r.x+r.w*.44,776-r.h*.42),t.lineTo(r.x+r.w*.5,778),t.closePath(),t.fill(),t.fillStyle="rgba(255, 206, 168, 0.2)",t.beginPath(),t.moveTo(r.x-r.w*.2,776-r.h),t.lineTo(r.x+r.w*.02,776-r.h*.72),t.lineTo(r.x-r.w*.04,776-r.h*.4),t.lineTo(r.x-r.w*.28,776-r.h*.62),t.closePath(),t.fill(),t.fillStyle="rgba(10, 6, 18, 0.32)",t.beginPath(),t.moveTo(r.x+r.w*.24,776-r.h*.94),t.lineTo(r.x+r.w*.44,776-r.h*.42),t.lineTo(r.x+r.w*.5,778),t.lineTo(r.x+r.w*.1,778),t.closePath(),t.fill();'
);

replaceOnce(
  "demolition dust",
  'emitDemolitionDust(t,a,e=1){let o=Math.round(7*Math.max(.5,Math.min(2.2,e)));for(let r=0;r<o;r++)this.particles.spawn({kind:"dust",x:t+(Math.random()-.5)*65*e,y:a+(Math.random()-.5)*26*e,vx:(Math.random()-.5)*110*e,vy:-22-Math.random()*55*e,size:(18+Math.random()*20)*e,endSize:(62+Math.random()*44)*e,life:1.5+Math.random()*1.6,color:Math.random()>.45?"#5c4e61":"#3d3345",alpha:.46,gravity:-8,drag:.94})}',
  'emitDemolitionDust(t,a,e=1){let o=Math.round(9*Math.max(.5,Math.min(2.2,e)));for(let r=0;r<o;r++){let s=r<3;this.particles.spawn({kind:"dust",x:t+(Math.random()-.5)*(s?36:90)*e,y:a+(Math.random()-.5)*(s?18:32)*e,vx:(Math.random()-.5)*(s?185:135)*e,vy:(s?-68:-24)-Math.random()*72*e,size:(s?11:19+Math.random()*22)*e,endSize:(s?50:72+Math.random()*52)*e,life:1.45+Math.random()*1.75,color:s?"#7c6c84":Math.random()>.42?"#5c4e61":"#3d3345",alpha:s?.38:.5,gravity:-9,drag:.94})}if(Math.random()<.55){let s=this.particles;for(let r=0;r<3;r++)s.spawn({kind:"shard",x:t+(Math.random()-.5)*74*e,y:a+(Math.random()-.5)*30*e,vx:(Math.random()-.5)*250*e,vy:-70-Math.random()*150*e,size:4+Math.random()*5,endSize:2.5,life:.65+Math.random()*.55,color:Math.random()>.4?"#ffb878":"#d9c7e6",alpha:.82,gravity:430,drag:.99,rotSpeed:(Math.random()-.5)*16})}}'
);

replaceOnce(
  "crater decals",
  'drawDecals(t,a){for(let e of a.decals)if(e.active){if(t.save(),t.fillStyle=`rgba(10, 6, 14, ${e.alpha})`,t.beginPath(),t.ellipse(e.x,e.y+4,e.w*.5,e.h*.5,0,0,Math.PI*2),t.fill(),e.glow>.02){let o=t.createRadialGradient(e.x,e.y+2,2,e.x,e.y+2,e.w*.42);o.addColorStop(0,`rgba(255, 140, 56, ${e.glow*.45})`),o.addColorStop(1,"rgba(255, 90, 30, 0)"),t.fillStyle=o,t.beginPath(),t.ellipse(e.x,e.y+2,e.w*.42,e.h*.8,0,0,Math.PI*2),t.fill()}t.restore()}}',
  'drawDecals(t,a){for(let j=0;j<a.decals.length;j++){let e=a.decals[j];if(!e.active)continue;t.save(),t.fillStyle="rgba(26, 14, 30, "+(e.alpha*.34).toFixed(3)+")",t.beginPath(),t.ellipse(e.x,e.y+4,e.w*.58,e.h*.66,0,0,Math.PI*2),t.fill(),t.fillStyle="rgba(10, 6, 14, "+e.alpha.toFixed(3)+")",t.beginPath(),t.ellipse(e.x,e.y+4,e.w*.5,e.h*.5,0,0,Math.PI*2),t.fill(),t.fillStyle="rgba(4, 2, 8, "+(e.alpha*.55).toFixed(3)+")",t.beginPath(),t.ellipse(e.x,e.y+5,e.w*.3,e.h*.28,0,0,Math.PI*2),t.fill(),t.strokeStyle="rgba(214, 186, 204, "+(e.alpha*.16).toFixed(3)+")",t.lineWidth=1.4,t.beginPath(),t.ellipse(e.x,e.y+3,e.w*.5,e.h*.5,0,Math.PI*1.08,Math.PI*1.92),t.stroke();if(e.glow>.02){let o=t.createRadialGradient(e.x,e.y+2,2,e.x,e.y+2,e.w*.42);o.addColorStop(0,"rgba(255, 140, 56, "+(e.glow*.45).toFixed(3)+")"),o.addColorStop(1,"rgba(255, 90, 30, 0)"),t.fillStyle=o,t.beginPath(),t.ellipse(e.x,e.y+2,e.w*.42,e.h*.8,0,0,Math.PI*2),t.fill();if(e.glow>.1){let q=(j*7919+e.w*13)|0;for(let k=0;k<6;k++){q=(q*1664525+1013904223)>>>0;let fx=((q&1023)/1023-.5)*e.w*.62;q=(q*1664525+1013904223)>>>0;let fy=((q&1023)/1023-.5)*e.h*.5;t.fillStyle="rgba(255, "+(150+((q>>>10)&63))+", 70, "+Math.min(.85,e.glow*(.5+((q>>>16)&255)/420)*(.65+.35*Math.sin(a.time*7+k))).toFixed(3)+")",t.beginPath(),t.arc(e.x+fx,e.y+4+fy,1+((q>>>24)&3)*.6,0,Math.PI*2),t.fill()}}}t.restore()}}'
);

replaceOnce("particle pool init", "Array.from({length:680}", "Array.from({length:960}");
replaceOnce("particle pool wrap", "this.pCursor=(this.pCursor+1)%680", "this.pCursor=(this.pCursor+1)%960");

replaceOnce(
  "damage flash set",
  'damageBlock(t,a,e,o,r){if(this.blocks.indexOf(t)===-1)return;let u=Vt[t.material],l=t.frozen>.2?2.4:1,i=a*u.damageScale*l;if(t.hp-=i,',
  'damageBlock(t,a,e,o,r){if(this.blocks.indexOf(t)===-1)return;let u=Vt[t.material],l=t.frozen>.2?2.4:1,i=a*u.damageScale*l;if(i>2&&(t._dfHit=Math.max(t._dfHit||0,Math.min(1,.4+i*.04))),t.hp-=i,'
);

replaceOnce(
  "shatter shard bursts",
  't.material==="glass"?(this.audio.playGlassShatter(),this.particles.emitShards(u.x,u.y,"#9beeff",14,!0)):t.material==="steel"?(this.audio.playSteelClang(),this.particles.emitShards(u.x,u.y,"#ffd88a",9,!0)):this.particles.emitShards(u.x,u.y,"#56496b",9,!1),',
  't.material==="glass"?(this.audio.playGlassShatter(),this.particles.emitShards(u.x,u.y,"#9beeff",20,!0),this.particles.emitShards(u.x,u.y,"#e2f9ff",8,!0)):t.material==="steel"?(this.audio.playSteelClang(),this.particles.emitShards(u.x,u.y,"#ffd88a",13,!0),this.particles.emitShards(u.x,u.y,"#9fb0d8",7,!0)):(this.particles.emitShards(u.x,u.y,"#56496b",11,!1),this.particles.emitShards(u.x,u.y,"#7d6f96",6,!0),this.particles.emitShards(u.x,u.y,"#3d3350",4,!0)),'
);

replaceOnce(
  "shatter dust size",
  '!t.isDebris&&t.material!=="glass"&&this.emitDemolitionDust(u.x,u.y,.72),t.role==="dam"',
  '!t.isDebris&&t.material!=="glass"&&this.emitDemolitionDust(u.x,u.y,t.width*t.height>900?1.15:.82),t.role==="dam"'
);

replaceOnce(
  "step physics fx",
  'let n=e[h];if(n.age+=t,n.heat>0&&(n.heat=Math.max(0,n.heat-t*.22)),!n.isDebris&&n.buildingId>0){',
  'let n=e[h];if(n.age+=t,n._dfHit>0&&(n._dfHit=Math.max(0,n._dfHit-t*4.5)),n.heat>0&&(n.heat=Math.max(0,n.heat-t*.22)),!n.isDebris&&n.buildingId>0){'
);

replaceOnce(
  "step physics tilt dust",
  'if(g>.34&&Math.abs(n.body.velocity.y)<1.1&&n.floorIndex>=1&&!n.body.isSleeping&&Math.random()<.09){this.damageBlock(n,n.maxHp*.62,n.body.position.x,n.body.position.y,!0),this.particles.emitShards(n.body.position.x,n.body.position.y,"#ffb870",4,!0);continue}',
  'if(g>.34&&Math.abs(n.body.velocity.y)<1.1&&n.floorIndex>=1&&!n.body.isSleeping&&Math.random()<.09){this.damageBlock(n,n.maxHp*.62,n.body.position.x,n.body.position.y,!0),this.particles.emitShards(n.body.position.x,n.body.position.y,"#ffb870",4,!0),Math.random()<.35&&this.emitDemolitionDust(n.body.position.x,n.body.position.y,.5);continue}'
);

replaceOnce(
  "step physics debris trail",
  'if(n.isDebris){let c=Math.hypot(n.body.velocity.x,n.body.velocity.y);this.gravityMode!=="zero"&&(c<.7||n.body.isSleeping)&&(n.settledTime+=t);',
  'if(n.isDebris){let c=Math.hypot(n.body.velocity.x,n.body.velocity.y);c>8&&Math.random()<t*5&&this.particles.spawn({kind:"dust",x:n.body.position.x+(Math.random()-.5)*n.width*.6,y:n.body.position.y+(Math.random()-.5)*n.height*.6,vx:-n.body.velocity.x*.12+(Math.random()-.5)*20,vy:-n.body.velocity.y*.12-12,size:5+Math.random()*6,endSize:20+Math.random()*16,life:.4+Math.random()*.4,color:n.material==="glass"?"#9fd8f2":n.material==="steel"?"#8a8fa8":"#6a5d78",alpha:.28,gravity:-18,drag:.93}),this.gravityMode!=="zero"&&(c<.7||n.body.isSleeping)&&(n.settledTime+=t);'
);

replaceOnce(
  "shard particle shape",
  'e.kind==="shard"?(t.fillStyle=e.color,t.translate(e.x,e.y),t.rotate(e.rotation),t.fillRect(-r*.5,-r*.3,r,r*.6)):',
  'e.kind==="shard"?(t.fillStyle=e.color,t.translate(e.x,e.y),t.rotate(e.rotation),t.beginPath(),t.moveTo(-r*.5,-r*.28),t.lineTo(r*.42,-r*.36),t.lineTo(r*.5,r*.24),t.lineTo(-r*.36,r*.34),t.closePath(),t.fill(),t.fillStyle="rgba(255,236,214,0.42)",t.fillRect(-r*.34,-r*.26,r*.5,Math.max(1,r*.12))):'
);

/* ================================================================== */
/* 5. RUNTIME HOOKS FOR THE ENHANCEMENT LAYER (enhance.js)             */
/* ================================================================== */
console.log("[5] runtime hooks for enhance.js");

replaceOnce(
  "blast hook",
  "applyBlast(t){let{x:a,y:e,radius:o,force:r,damage:u,shake:l,hitStop:i,color:h,isBig:n,isNuclear:c,isElectric:g,isDeep:d}=t;",
  "applyBlast(t){let{x:a,y:e,radius:o,force:r,damage:u,shake:l,hitStop:i,color:h,isBig:n,isNuclear:c,isElectric:g,isDeep:d}=t;try{let _df=window.__DUSKFALL__;_df&&_df.onBlast&&_df.onBlast(a,e,o,{big:!!(n||c),nuclear:!!c,electric:!!g})}catch(err){};"
);
replaceOnce(
  "frame hook",
  "Q.blastMultiplier,b||!N?0:(N.dockEl?N.dockEl.offsetHeight:0)+8);let W=yt[F];",
  "Q.blastMultiplier,b||!N?0:(N.dockEl?N.dockEl.offsetHeight:0)+8);" +
    "try{let _df=window.__DUSKFALL__;_df&&_df.onFrame&&_df.onFrame({cam:ct,zoom:$.camera.zoom,shakeX:$.camera.shakeX,shakeY:$.camera.shakeY,roll:$.camera.roll,viewW:St,viewH:Tt,dock:b||!N?0:(N.dockEl?N.dockEl.offsetHeight:0)+8,destructionPct:$.destructionPct,threatLevel:$.threatLevel,combo:$.combo,paused:y,frozen:s,slowMo:m,hitStop:$.camera.hitStopTimer>0,weapon:c,mode:d,toy:U.activeToy,time:$.time,sky:p,preset:$.preset,screenshot:b,fps:Xt,dollars:$.damageDollars,floods:Q.floodLevels,thermites:Q.thermites})}catch(err){}" +
    "let W=yt[F];"
);

/* ================================================================== */
/* 6. STORYBOOK ART DIRECTION (kid-premium look, no Lego slabs)        */
/* ================================================================== */
console.log("[6] storybook art direction (palettes, facades, scenery, decor)");

// 6a. Material palettes (Vt) — matte warm plaster / storybook glass & steel
//     instead of near-black plum slabs. Used by fractured blocks + debris.
replaceOnce("vt concrete base", 'baseColor:"#2a2439"', 'baseColor:"#dcab7d"');
replaceOnce("vt concrete trim", 'trimColor:"#443a59"', 'trimColor:"#b08e64"');
replaceOnce("vt concrete shard", 'shardColor:"#564c69"', 'shardColor:"#a98b6b"');
replaceOnce("vt glass base", 'baseColor:"#274663"', 'baseColor:"#7ab8e8"');
replaceOnce("vt glass trim", 'trimColor:"#518ab0"', 'trimColor:"#6fa8cf"');
replaceOnce("vt glass shard", 'shardColor:"#96eeff"', 'shardColor:"#bee9ff"');
replaceOnce("vt steel base", 'baseColor:"#1d2130"', 'baseColor:"#7e93bd"');
replaceOnce("vt steel trim", 'trimColor:"#525875"', 'trimColor:"#6e7b9e"');
replaceOnce("vt steel shard", 'shardColor:"#7680a1"', 'shardColor:"#9aa7c4"');
replaceOnce("vt fuel base", 'baseColor:"#662834"', 'baseColor:"#d95f66"');
replaceOnce("vt fuel trim", 'trimColor:"#b53f4b"', 'trimColor:"#e0786f"');
replaceOnce("vt fuel shard", 'shardColor:"#eb5f50"', 'shardColor:"#f0917f"');

// 6b. Sky themes — matte storybook magic-hour instead of purple AI wash.
replaceOnce("day skyTop", 'skyTop:"#245aa8"', 'skyTop:"#2f6fd0"');
replaceOnce("day skyUpper", 'skyUpper:"#4a8cd4"', 'skyUpper:"#5ea9e6"');
replaceOnce("day skyMid", 'skyMid:"#8bc3eb"', 'skyMid:"#9fd3f5"');
replaceOnce("day skyLow", 'skyLow:"#cbe5f7"', 'skyLow:"#d8f2fd"');
replaceOnce("dusk skyTop", 'skyTop:"#140c29"', 'skyTop:"#1d2b63"');
replaceOnce("dusk skyUpper", 'skyUpper:"#2d1845"', 'skyUpper:"#6d3b8a"');
replaceOnce("dusk skyMid", 'skyMid:"#7d2f56"', 'skyMid:"#d94f70"');
replaceOnce("dusk skyLow", 'skyLow:"#d96254"', 'skyLow:"#ff8a4a"');
replaceOnce("dusk horizon", 'horizonGlow:"#ffbc6b"', 'horizonGlow:"#ffc46b"');
replaceOnce("dusk cloudTop", 'cloudTop:"#4f2954"', 'cloudTop:"#7a4a86"');
replaceOnce("dusk cloudMid", 'cloudMid:"#c95c63"', 'cloudMid:"#f28b82"');
replaceOnce("night skyTop", 'skyTop:"#050614"', 'skyTop:"#0a1030"');
replaceOnce("night skyUpper", 'skyUpper:"#0b0e29"', 'skyUpper:"#17205c"');
replaceOnce("night skyMid", 'skyMid:"#15193d"', 'skyMid:"#28337a"');
replaceOnce("night skyLow", 'skyLow:"#24224a"', 'skyLow:"#3d3483"');
replaceOnce("night horizon", 'horizonGlow:"#3c2e5e"', 'horizonGlow:"#5b4b9e"');
replaceOnce("night cloudTop", 'cloudTop:"#121633"', 'cloudTop:"#1d2450"');
replaceOnce("night cloudMid", 'cloudMid:"#1e2348"', 'cloudMid:"#333d75"');
replaceOnce("night cloudRim", 'cloudRim:"#5c669e"', 'cloudRim:"#93a5e8"');

// 6c. Intact-building facades (Xe.get): per-building seeded matte candy
//     palette (cream/peach/rose/sage/sky/butter) chosen before the gradient,
//     all six gradient-stop triples now read from DFC[0..2].
insertBefore(
  "facade palette pick",
  "let C=d.createLinearGradient(M,S,M+x,S);",
  'let DFC=(()=>{let P=[["#f7e3b0","#eed09a","#f3dcb2"],["#f9dcae","#f2c184","#f6cf9c"],["#f6d3c4","#eeb09c","#f2c3ae"],["#d9e8c4","#c2d6a4","#cfdfae"],["#d0e4f4","#b6d3ec","#c4ddef"],["#faeec0","#f2dc96","#f6e7ae"]],D=[["#f2d5a0","#e3b57e","#ebc48d"],["#f5b183","#ec8f5f","#f09e6e"],["#ef9db0","#e07a92","#e88ca2"],["#9dc08f","#7da56d","#8db27e"],["#7fa8d9","#5d8cc0","#7099cb"],["#f7dc8a","#eec25e","#f2d074"]],N=[["#4a3a63","#3a2d52","#44365c"],["#54405c","#42324e","#4c3a56"],["#3f4a68","#323c5a","#39445f"]];if(m)return b?["#7fbfe9","#a9dcf7","#d5f0fc"]:k?["#24405f","#31567e","#406c99"]:["#4a7fb5","#6ea3d4","#9cc8ec"];let i=((t.id*2654435761)>>>0)%6;return k?N[((t.id*31)>>>0)%3]:b?P[i]:D[i]})();'
);
const FACADE_STOPS = [
  ['addColorStop(0,"#5a8ab8")', "addColorStop(0,DFC[0])"],
  ['addColorStop(.55,"#79acd4")', "addColorStop(.55,DFC[1])"],
  ['addColorStop(1,"#a9d2ed")', "addColorStop(1,DFC[2])"],
  ['addColorStop(0,"#0f1b2e")', "addColorStop(0,DFC[0])"],
  ['addColorStop(.55,"#192d4a")', "addColorStop(.55,DFC[1])"],
  ['addColorStop(1,"#264469")', "addColorStop(1,DFC[2])"],
  ['addColorStop(0,"#1e3652")', "addColorStop(0,DFC[0])"],
  ['addColorStop(.55,"#335a7d")', "addColorStop(.55,DFC[1])"],
  ['addColorStop(1,"#58829e")', "addColorStop(1,DFC[2])"],
  ['addColorStop(0,"#b8b0a8")', "addColorStop(0,DFC[0])"],
  ['addColorStop(.6,"#d4cdc4")', "addColorStop(.6,DFC[1])"],
  ['addColorStop(1,"#eae3d8")', "addColorStop(1,DFC[2])"],
  ['addColorStop(0,"#141321")', "addColorStop(0,DFC[0])"],
  ['addColorStop(.6,"#1f1d30")', "addColorStop(.6,DFC[1])"],
  ['addColorStop(1,"#2e2b45")', "addColorStop(1,DFC[2])"],
  ['addColorStop(0,"#231e33")', "addColorStop(0,DFC[0])"],
  ['addColorStop(.62,"#352b44")', "addColorStop(.62,DFC[1])"],
  ['addColorStop(1,"#4d3a4f")', "addColorStop(1,DFC[2])"]
];
for (const [find, repl] of FACADE_STOPS) replaceOnce("facade stop " + find, find, repl);

// Facade windows: bigger, more often lit, rounded corners; arched doors.
replaceOnce(
  "facade window size",
  "let I=Math.max(2,Math.floor((x-16)/11)),z=(x-16)/I,_=S+P*.27,G=Math.max(4,Math.min(10,P*.25))",
  "let I=Math.max(2,Math.floor((x-16)/13)),z=(x-16)/I,_=S+P*.24,G=Math.max(5,Math.min(13,P*.32))"
);
replaceOnce(
  "facade window lit",
  'B()<(k?.56:.42)?(d.fillStyle=B()>.24?"#ffd98f":"#a8e4ff"',
  'B()<(k?.62:.5)?(d.fillStyle=B()>.22?"#ffe6a8":"#aee6ff"'
);
replaceOnce(
  "facade lit window rounded",
  "d.globalAlpha=k?.88:.68,d.fillRect(F,_,j,G),d.globalAlpha=1",
  "d.globalAlpha=k?.88:.68,d.beginPath(),d.roundRect?d.roundRect(F,_,j,G,Math.min(3,j*.3)):d.rect(F,_,j,G),d.fill(),d.globalAlpha=1"
);
replaceOnce(
  "facade dark window rounded",
  'd.fillStyle="rgba(8, 10, 20, 0.45)",d.fillRect(F,_,j,G)',
  'd.fillStyle="rgba(8, 10, 20, 0.45)",d.beginPath(),d.roundRect?d.roundRect(F,_,j,G,Math.min(3,j*.3)):d.rect(F,_,j,G),d.fill()'
);
replaceOnce(
  "facade day window rounded",
  'd.fillStyle=m?"rgba(220, 242, 255, 0.35)":"#5f7e9c",d.fillRect(F,_,j,G)',
  'd.fillStyle=m?"rgba(220, 242, 255, 0.35)":"#5f7e9c",d.beginPath(),d.roundRect?d.roundRect(F,_,j,G,Math.min(3,j*.3)):d.rect(F,_,j,G),d.fill()'
);
replaceOnce(
  "facade arched door",
  "d.fillRect(M+j*F-6,S+P-21,12,21)",
  "d.beginPath(),d.moveTo(M+j*F-6,S+P),d.lineTo(M+j*F-6,S+P-13),d.arc(M+j*F,S+P-13,6,Math.PI,0),d.lineTo(M+j*F+6,S+P),d.closePath(),d.fill()"
);

// 6d. Fractured single blocks: bigger rounded windows to match facades.
replaceOnce(
  "block window size",
  "d=Math.max(4,c*.54),p=Math.max(4,g*.52)",
  "d=Math.max(5,c*.66),p=Math.max(5,g*.6)"
);
replaceOnce(
  "block window rounded",
  "t.fillRect(y,b,d,p)}t.globalAlpha=Math.max(0,Math.min(1,a.alpha))}",
  "t.beginPath(),t.roundRect?t.roundRect(y,b,d,p,Math.min(3,d*.3)):t.rect(y,b,d,p),t.fill()}t.globalAlpha=Math.max(0,Math.min(1,a.alpha))}"
);

// 6e. Scenery colour lift (sky-aware, preserves per-map hue), flat outlined
//     clouds, warm pavement/trees, rolling hills, lamps + building decor.
replaceOnce(
  "ground fill storybook",
  '?"#0b1836":b.groundColor,p.fillRect(0,R,r,',
  '?"#0b1836":this.dfGroundColor(b,k),p.fillRect(0,R,r,'
);
replaceOnce(
  "far skyline lift",
  'h==="day"?"#95b4d4":b.farCityColor',
  'h==="day"?"#95b4d4":this.dfLayer(b.farCityColor,k)'
);
replaceOnce(
  "mid skyline lift",
  'h==="day"?"#7092b8":b.midCityColor',
  'h==="day"?"#7092b8":this.dfLayer(b.midCityColor,k,.5)'
);
replaceOnce(
  "near skyline lift",
  'h==="day"?"#4f7096":b.nearCityColor',
  'h==="day"?"#4f7096":this.dfLayer(b.nearCityColor,k,.42)'
);
insertBefore(
  "hills layer",
  "this.drawParallaxSkyline(p,this.farSkyline[t.preset],",
  "this.dfHills(p,t,k,h),"
);
replaceOnce(
  "road colour storybook",
  "(t.fillStyle=a.roadColor,t.fillRect(l.x,778,l.w+.5,44)",
  "(t.fillStyle=this.dfLayer(a.roadColor,e,.45),t.fillRect(l.x,778,l.w+.5,44)"
);
replaceOnce(
  "sidewalk warm",
  't.fillStyle="#473a5a",t.fillRect(-1200,773,r+1200,5)',
  't.fillStyle=this.dfLayer("#7a5f52",e,.35),t.fillRect(-1200,773,r+1200,5)'
);
replaceOnce(
  "tree trunk warm",
  't.fillStyle="#2d1e2b",t.fillRect(l.x-2.5,776-l.h*.65,5,l.h*.65)',
  't.fillStyle="#7a5240",t.fillRect(l.x-2.5,776-l.h*.65,5,l.h*.65)'
);
replaceOnce(
  "tree tints storybook",
  't.fillStyle=e.isNight?"#1b3538":l.tint===0?"#2b4739":l.tint===1?"#3b4e38":"#4a4732"',
  't.fillStyle=e.isNight?"#26484a":l.tint===0?"#4e7a4e":l.tint===1?"#6b9a5e":"#8aa653"'
);
replaceOnce(
  "clouds flat fill",
  "let r=o.y+o.h*.3,u=t.createLinearGradient(o.x,o.y-o.h*1.1,o.x,r);u.addColorStop(0,e.cloudTop),u.addColorStop(.65,e.cloudMid),u.addColorStop(1,e.cloudRim),t.fillStyle=u,",
  "let r=o.y+o.h*.3;t.fillStyle=e.cloudMid,"
);
replaceOnce(
  "cloud rim outline",
  "t.lineTo(o.x-o.w*.48,r),t.closePath(),t.fill(),t.restore()}}drawBirds",
  "t.lineTo(o.x-o.w*.48,r),t.closePath(),t.fill(),t.globalAlpha*=.55,t.strokeStyle=e.cloudRim,t.lineWidth=2.5,t.stroke(),t.restore()}}drawBirds"
);
replaceOnce(
  "post-block decor calls",
  "this.drawBlocks(p,t,k);for(let w of t.blocks)",
  "this.drawBlocks(p,t,k),this.dfBuildingDecor(p,t,k),this.dfStreetLamps(p,t,k);for(let w of t.blocks)"
);
replaceOnce(
  "vehicle body rounder",
  "t.roundRect(-o.w*.5,-o.h*.5,o.w,o.h,3.5)",
  "t.roundRect(-o.w*.5,-o.h*.5,o.w,o.h,7)"
);
replaceOnce(
  "vehicle wheels bigger",
  "t.arc(-o.w*.3,o.h*.48,3.2,0,Math.PI*2),t.arc(o.w*.3,o.h*.48,3.2,0,Math.PI*2)",
  "t.arc(-o.w*.3,o.h*.48,4.4,0,Math.PI*2),t.arc(o.w*.3,o.h*.48,4.4,0,Math.PI*2)"
);

const STORY_METHODS = `
dfMix(hex, target, amt) {
  let parse = function (h) { h = h.replace("#", ""); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
  let a = parse(hex), b = parse(target);
  return "rgb(" + a.map(function (v, i) { return Math.round(v + (b[i] - v) * amt); }).join(",") + ")";
}
dfLayer(hex, theme, amt) {
  if (amt === undefined) amt = 0.55;
  if (!hex || hex[0] !== "#") return hex;
  return theme && theme.isNight ? this.dfMix(hex, "#252b4a", 0.4) : this.dfMix(hex, "#ffb877", amt);
}
dfGroundColor(b, theme) {
  if (!b || !b.groundColor) return "#6b4c3e";
  return theme && theme.isNight ? this.dfMix(b.groundColor, "#1e2038", 0.45) : this.dfMix(b.groundColor, "#9c7460", 0.55);
}
dfHills(t, a, e, o) {
  let night = e && e.isNight, day = o === "day";
  let h1 = night ? "#232850" : day ? "#a9c8a4" : "#8fae87";
  let h2 = night ? "#1b1f3e" : day ? "#8fb573" : "#77916b";
  let seed = 7, s = "" + a.preset;
  for (let i = 0; i < s.length; i++) seed += s.charCodeAt(i) * 31;
  let rnd = function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  let band = function (base, amp, color) {
    let pts = [], hs = [];
    for (let x = -160; x <= 1760; x += 160) { pts.push(x); hs.push(base + rnd() * amp); }
    t.save();
    t.fillStyle = color;
    t.beginPath();
    t.moveTo(-160, 782);
    t.lineTo(pts[0], hs[0]);
    for (let i = 1; i < pts.length - 1; i++) {
      let mx = (pts[i] + pts[i + 1]) / 2, my = (hs[i] + hs[i + 1]) / 2;
      t.quadraticCurveTo(pts[i], hs[i], mx, my);
    }
    t.lineTo(pts[pts.length - 1], hs[hs.length - 1]);
    t.lineTo(1760, 782);
    t.closePath();
    t.fill();
    t.restore();
  };
  band(596, 112, h1);
  band(664, 84, h2);
}
dfBuildingDecor(t, a, e) {
  let byId = new Map();
  for (let b of a.blocks) {
    if (b.buildingId > 0 && !b.isDebris) {
      let l = byId.get(b.buildingId);
      if (l) l.push(b); else byId.set(b.buildingId, [b]);
    }
  }
  t.save();
  for (let bld of a.buildings) {
    if (bld.fractured) continue;
    let st = bld.style;
    if (st === "bridge" || st === "silo" || st === "cooling" || st === "dam" || st === "canyon") continue;
    let bs = byId.get(bld.id);
    if (!bs || !bs.length) continue;
    let top = 1e9, left = 1e9, right = -1e9;
    for (let b of bs) {
      top = Math.min(top, b.initY - b.height * 0.5);
      left = Math.min(left, b.initX - b.width * 0.5);
      right = Math.max(right, b.initX + b.width * 0.5);
    }
    let w = right - left, cx = (left + right) / 2;
    if (bld.id % 4 === 1 && bld.id % 3 !== 0 && top < 728) {
      let cols = ["#6fa85e", "#87bd6b", "#5e9a52"], fl = ["#f28bb4", "#ffcf5c", "#fff3dc"];
      let n = Math.max(2, Math.floor(w / 46));
      for (let i = 0; i < n; i++) {
        let x = n === 1 ? cx : left + 18 + i * ((w - 36) / (n - 1));
        let r = 10 + ((bld.id * 7 + i * 13) % 6);
        t.fillStyle = cols[(bld.id + i) % 3];
        t.beginPath();
        t.arc(x, top - 5, r, 0, Math.PI * 2);
        t.arc(x + r * 0.7, top - 3, r * 0.66, 0, Math.PI * 2);
        t.arc(x - r * 0.7, top - 3, r * 0.6, 0, Math.PI * 2);
        t.fill();
        t.fillStyle = fl[(bld.id + i * 2) % 3];
        t.beginPath();
        t.arc(x - 4, top - 12, 2.4, 0, Math.PI * 2);
        t.arc(x + 5, top - 9, 2.4, 0, Math.PI * 2);
        t.arc(x, top - 15, 2.4, 0, Math.PI * 2);
        t.fill();
      }
    }
    if (bld.id % 3 === 0 && top < 728 && w > 60) {
      let y0 = top - 13, sag = 16, cols = ["#ff7a59", "#ffc94d", "#4fb3a9", "#f28bb4", "#7fb2e5"];
      t.strokeStyle = "rgba(90,58,44,0.75)";
      t.lineWidth = 2;
      t.beginPath();
      t.moveTo(left + 2, y0);
      t.quadraticCurveTo(cx, y0 + sag * 2, right - 2, y0);
      t.stroke();
      let n = Math.max(4, Math.floor(w / 22));
      for (let i = 0; i < n; i++) {
        let f = (i + 0.5) / n;
        let x = (1 - f) * (1 - f) * (left + 2) + 2 * (1 - f) * f * cx + f * f * (right - 2);
        let y = (1 - f) * (1 - f) * y0 + 2 * (1 - f) * f * (y0 + sag * 2) + f * f * y0;
        t.fillStyle = cols[(bld.id + i) % 5];
        t.beginPath();
        t.moveTo(x - 7, y);
        t.lineTo(x + 7, y);
        t.lineTo(x, y + 13);
        t.closePath();
        t.fill();
      }
    }
    if (bld.id % 3 === 1) {
      let aw = Math.min(72, w * 0.5), x0 = cx - aw / 2, y0 = 736, y1 = 750;
      let seg = 6, sw = aw / seg;
      for (let i = 0; i < seg; i++) {
        t.fillStyle = i % 2 ? "#fff3dc" : "#f2785c";
        t.beginPath();
        t.moveTo(x0 + i * sw, y0);
        t.lineTo(x0 + (i + 1) * sw, y0);
        t.lineTo(x0 + (i + 1) * sw + 3, y1);
        t.lineTo(x0 + i * sw + 3, y1);
        t.closePath();
        t.fill();
        t.beginPath();
        t.arc(x0 + i * sw + sw / 2 + 3, y1, sw / 2, 0, Math.PI * 2);
        t.fill();
      }
    }
  }
  t.restore();
}
dfStreetLamps(t, a, e) {
  let night = e && e.isNight, lit = night || (e && e.ambientLight <= 0.85);
  let seed = 7, s = "" + a.preset;
  for (let i = 0; i < s.length; i++) seed += s.charCodeAt(i) * 17;
  let rnd = function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed; };
  t.save();
  for (let x = 64; x < 1580; x += 196) {
    let lx = x + (rnd() % 48) - 24;
    t.strokeStyle = night ? "#2e2a44" : "#7a5240";
    t.lineWidth = 4;
    t.beginPath();
    t.moveTo(lx, 778);
    t.lineTo(lx, 714);
    t.quadraticCurveTo(lx, 700, lx + 16, 700);
    t.stroke();
    if (lit) {
      let g = t.createRadialGradient(lx + 19, 702, 2, lx + 19, 702, 30);
      g.addColorStop(0, "rgba(255,214,140,0.55)");
      g.addColorStop(1, "rgba(255,214,140,0)");
      t.fillStyle = g;
      t.beginPath();
      t.arc(lx + 19, 702, 30, 0, Math.PI * 2);
      t.fill();
    }
    t.fillStyle = "#ffe9b0";
    t.beginPath();
    t.arc(lx + 19, 702, 5, 0, Math.PI * 2);
    t.fill();
    t.fillStyle = night ? "#241f3a" : "#6b4a3a";
    t.fillRect(lx - 7, 772, 14, 6);
  }
  let cols = ["#f28bb4", "#ffcf5c", "#ffffff", "#ff8a70"];
  for (let x = 40; x < 1600; x += 54) {
    let fx = x + (rnd() % 30) - 15;
    t.strokeStyle = night ? "#2c4a3e" : "#5e8a52";
    t.lineWidth = 2;
    t.beginPath();
    t.moveTo(fx, 776);
    t.lineTo(fx - 3, 768);
    t.moveTo(fx + 3, 776);
    t.lineTo(fx + 5, 769);
    t.stroke();
    if (rnd() % 3 === 0) {
      t.fillStyle = cols[seed % 4];
      t.beginPath();
      t.arc(fx, 765, 2.4, 0, Math.PI * 2);
      t.fill();
    }
  }
  t.restore();
}
`;
insertBefore("storybook draw methods", "drawLavaPools(t,a){for(let e of a.lavaPools)", STORY_METHODS);

/* ================================================================== */
/* 7. MORE TOYS: PARTY ROCKETS & FIX-IT WAND                           */
/* ================================================================== */
console.log("[7] party rockets + fix-it wand (defs, icons, triggers, fx)");

replaceOnce(
  "fireworks+repair defs",
  "],Pe=Object.fromEntries(dt.map",
  ',{id:"fireworks",category:"explosives",name:"Party Rockets",shortName:"Party",accent:"#ff5e8a",trigger:"target",unlockDollars:6e7,description:"Seven rockets burst into colour over the rooftops"}' +
  ',{id:"repair",category:"elements",name:"Fix-It Wand",shortName:"Fix",accent:"#7be495",trigger:"target",unlockDollars:9e7,description:"Magic sparkles mend blocks & douse fires"}' +
  "],Pe=Object.fromEntries(dt.map"
);

insertBefore(
  "fireworks+repair icons",
  "function Wt(t,a,e){",
  'je.fireworks=\'<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><path d="M16 2v3M10 3.5l1.6 2.6M22 3.5l-1.6 2.6M7 8l2.8 1M25 8l-2.8 1" stroke="#ffd166" stroke-width="1.8" stroke-linecap="round"/><circle cx="9" cy="5" r="1.3" fill="#5ee7ff"/><circle cx="23" cy="5" r="1.3" fill="#b78bff"/><circle cx="16" cy="3" r="1.3" fill="#ffcf5c"/><path d="M16 8c2.4 2.8 3.6 5.6 3.6 9.2L16 21l-3.6-3.8C12.4 13.6 13.6 10.8 16 8z" fill="#ff5e8a"/><circle cx="16" cy="14.5" r="2.1" fill="#fff3dc"/><path d="M12.5 17.5l-2.8 4.2h3.4l.6-2.6zM19.5 17.5l2.8 4.2h-3.4l-.6-2.6z" fill="#ffb35c"/><path d="M14.6 21h2.8l-.7 5h-1.4z" fill="#8a5a3b"/></svg>\';' +
  'je.repair=\'<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><path d="M7 25L19 13" stroke="#8a5a3b" stroke-width="3.4" stroke-linecap="round"/><path d="M21.5 4l1.7 3.8 4.1.4-3.1 2.7.9 4-3.6-2.1-3.6 2.1.9-4-3.1-2.7 4.1-.4z" fill="#ffcf5c" stroke="#c98a2b" stroke-width="1.2" stroke-linejoin="round"/><path d="M8 6v4M6 8h4M24 22v4M22 24h4" stroke="#7be495" stroke-width="2" stroke-linecap="round"/><circle cx="27" cy="10" r="1.6" fill="#7be495"/><circle cx="6" cy="15" r="1.6" fill="#a8ffb0"/></svg>\';'
);

replaceOnce(
  "fireworks+repair triggers",
  "break}}fireRailgun",
  'case"fireworks":this.throwFireworks(o,r);break;case"repair":this.castRepair(o,r);break}}fireRailgun'
);

replaceOnce(
  "fireworks+repair power sliders",
  'case"emp":return ze;',
  'case"emp":return ze;' +
    'case"repair":return ze;' +
    'case"fireworks":return bt("SHOW",function(t){return(6+t*8)|0+" rockets"},[{label:"7",value:20},{label:"9",value:150},{label:"11",value:700},{label:"14",value:2e3}]);'
);

replaceOnce(
  "firework detonation",
  ':t.kind==="nuke_bomb"&&(this.audio.playNuke()',
  ':t.kind==="firework"?(' +
    "this.audio.playExplosion(.35)," +
    'this.world.applyBlast({x:t.x,y:t.y,radius:68*Math.min(2,Math.max(.5,this.blastMultiplier)),force:38,damage:26,shake:5,hitStop:.02,color:t.burstColor||"#ff5e8a"}),' +
    'this.particles.emitShockwave(t.x,t.y,110,t.burstColor||"#ff5e8a",.45,8,.12),' +
    'this.particles.addPopup(t.x,Math.max(110,t.y-40),["POP!","BANG!","OOOH!","AHHH!"][(Math.random()*4)|0],t.burstColor||"#ff5e8a",1),' +
    "this.fwBurst(t)" +
    '):t.kind==="nuke_bomb"&&(this.audio.playNuke()'
);

replaceOnce(
  "firework projectile draw",
  'else if(e.kind==="bomber_bomb")',
  'else if(e.kind==="firework")(t.fillStyle=e.burstColor||"#ff5e8a",t.beginPath(),t.arc(0,0,6,0,Math.PI*2),t.fill(),t.fillStyle="#fff6e9",t.fillRect(-2,-2,4,4));else if(e.kind==="bomber_bomb")'
);

replaceOnce(
  "fireworks+repair preview radius",
  "emp:360,flood:150}[t]??0)",
  "emp:360,flood:150,fireworks:130,repair:230}[t]??0)"
);

const PARTY_METHODS = `
throwFireworks(t, a) {
  this.audio.playMissileLaunch();
  let cols = ["#ff5e8a", "#ffb35c", "#5ee7ff", "#b78bff", "#7be495", "#ffcf5c", "#ff7a59"];
  let cx = Math.max(120, Math.min(H - 120, t));
  let cy = Math.max(140, Math.min(720, a));
  for (let i = 0; i < 7; i++) {
    let ang = (i / 7) * Math.PI * 2 + Math.random() * 0.5;
    let rad = 60 + Math.random() * 170;
    let tx = Math.max(60, Math.min(H - 60, cx + Math.cos(ang) * rad));
    let ty = Math.max(110, Math.min(740, cy + Math.sin(ang) * rad * 0.7));
    let sx = 120 + i * 170 + Math.random() * 60;
    let sy = 830;
    let dx = tx - sx, dy = ty - sy;
    let dist = Math.hypot(dx, dy) || 1;
    let speed = 680 + Math.random() * 380;
    this.projectiles.push({
      kind: "firework",
      x: sx, y: sy,
      vx: (dx / dist) * speed, vy: (dy / dist) * speed,
      targetX: tx, targetY: ty,
      age: 0, maxAge: dist / speed + 0.02,
      radius: 6, angle: Math.atan2(dy, dx),
      burstColor: cols[i % cols.length]
    });
  }
}
fwBurst(p) {
  for (let i = 0; i < 30; i++) {
    let a = Math.random() * Math.PI * 2;
    let sp = 120 + Math.random() * 300;
    this.particles.spawn({
      kind: "spark", x: p.x, y: p.y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
      size: 3.2, endSize: 0.6, life: 0.5 + Math.random() * 0.6,
      color: Math.random() < 0.72 ? p.burstColor : "#fff3dc",
      gravity: 260, drag: 0.96
    });
  }
  for (let i = 0; i < 5; i++) {
    this.particles.spawn({
      kind: "dust",
      x: p.x + (Math.random() - 0.5) * 50, y: p.y + (Math.random() - 0.5) * 30,
      vx: (Math.random() - 0.5) * 90, vy: -30 - Math.random() * 50,
      size: 12 + Math.random() * 12, endSize: 40 + Math.random() * 30,
      life: 0.6 + Math.random() * 0.5, color: p.burstColor, alpha: 0.4,
      gravity: -20, drag: 0.95
    });
  }
}
castRepair(t, a) {
  let x = Math.max(70, Math.min(H - 70, t));
  let y = Math.max(90, Math.min(776, a));
  let mult = Math.min(2.2, Math.max(0.55, this.blastMultiplier));
  let reach = 235 * mult;
  this.audio.playLightning();
  this.particles.emitShockwave(x, y, reach * 0.8, "#7be495", 0.5, 10, 0.1);
  this.particles.addPopup(x, Math.max(120, y - 60), "FIXED!", "#7be495", 1.1);
  let fixed = 0;
  for (let b of this.world.blocks.slice()) {
    if (b.isDebris) continue;
    let d = Math.hypot(b.body.position.x - x, b.body.position.y - y);
    if (d > reach) continue;
    let wasBurning = b.burning > 0;
    if (b.hp < b.maxHp) { b.hp = Math.min(b.maxHp, b.hp + b.maxHp * 0.45); fixed++; }
    b.burning = 0;
    b.scorch = Math.max(0, b.scorch - 0.7);
    b.heat = 0;
    if (wasBurning && Math.random() < 0.5) {
      this.particles.spawn({ kind: "smoke", x: b.body.position.x, y: b.body.position.y - 6, vx: (Math.random() - 0.5) * 40, vy: -70 - Math.random() * 60, size: 14, endSize: 44, life: 0.9, color: "#eef6ff", alpha: 0.5, gravity: -50, drag: 0.95 });
    }
    if (Math.random() < 0.4) {
      this.particles.spawn({ kind: "spark", x: b.body.position.x + (Math.random() - 0.5) * b.width, y: b.body.position.y + (Math.random() - 0.5) * b.height, vx: (Math.random() - 0.5) * 50, vy: -60 - Math.random() * 80, size: 2.6, endSize: 0.6, life: 0.5 + Math.random() * 0.4, color: Math.random() > 0.45 ? "#a8ffb0" : "#ffe9a8", gravity: -120, drag: 0.97 });
    }
  }
  if (fixed === 0) this.particles.addPopup(x, Math.max(120, y - 92), "ALL NEW!", "#ffe9a8", 1.0);
}
`;
insertBefore("party/repair methods", "update(t){this.updateProjectiles(t),this.updateDynamite(t)", PARTY_METHODS);

/* ================================================================== */
/* 8. DETAILED-REALISM PASS: painterly facades + shaded blocks         */
/* ================================================================== */
console.log("[8] facade detail (frames, reflections, signs, railings) + block shading");

// 8a. Xe facade painter: new detail method on the cache class, called at the
//     end of each floor's painting (cached sprite, so cost is one-time).
insertBefore(
  "facade detail method",
  "get(t,a,e){e!==this.lastSky&&(this.cache.clear(),this.lastSky=e);",
  `dfFacadeDetail(d,M,S,x,P,v,nf,t,m,b,k,B,I,z,ug,G){
  d.save();
  d.beginPath(); d.rect(M,S,x,P); d.clip();
  if(m){
    d.fillStyle=b?"rgba(255,255,255,0.20)":k?"rgba(140,190,255,0.10)":"rgba(255,220,190,0.14)";
    d.beginPath(); d.moveTo(M+x*.18,S+P); d.lineTo(M+x*.48,S); d.lineTo(M+x*.66,S); d.lineTo(M+x*.36,S+P); d.closePath(); d.fill();
    d.fillStyle="rgba(255,255,255,0.10)";
    d.beginPath(); d.moveTo(M+x*.55,S+P); d.lineTo(M+x*.8,S); d.lineTo(M+x*.9,S); d.lineTo(M+x*.65,S+P); d.closePath(); d.fill();
  } else {
    d.fillStyle=b?"rgba(255,255,255,0.07)":"rgba(255,230,200,0.05)";
    d.beginPath(); d.moveTo(M+x*.1,S+P); d.lineTo(M+x*.34,S); d.lineTo(M+x*.5,S); d.lineTo(M+x*.26,S+P); d.closePath(); d.fill();
  }
  d.fillStyle="rgba(30,20,35,0.06)";
  for(let y=S+6;y<S+P-2;y+=7) d.fillRect(M,y,x,1);
  d.fillStyle="rgba(255,255,255,0.05)";
  for(let i=0;i<7;i++) d.fillRect(M+B()*x,S+B()*P,2,1.4);
  let ao=d.createLinearGradient(0,S+P-9,0,S+P);
  ao.addColorStop(0,"rgba(15,8,20,0)"); ao.addColorStop(1,"rgba(15,8,20,0.20)");
  d.fillStyle=ao; d.fillRect(M,S+P-9,x,9);
  d.restore();
  d.strokeStyle="rgba(25,16,30,0.28)"; d.lineWidth=1;
  for(let vi=0;vi<I;vi++){
    let F=M+8+vi*z, j=Math.max(4,z*.58);
    d.beginPath();
    if(typeof d.roundRect==="function") d.roundRect(F,ug,j,G,2); else d.rect(F,ug,j,G);
    d.stroke();
  }
  if(v>0 && B()>.6 && x>54){
    let ax=M+10+B()*(x-40), ay=S+P-13;
    d.fillStyle=b?"#9aa3ab":"#6e6878"; d.fillRect(ax,ay,17,11);
    d.strokeStyle="rgba(20,14,28,0.4)"; d.strokeRect(ax+.5,ay+.5,16,10);
    d.fillStyle="rgba(20,14,28,0.35)";
    d.beginPath(); d.arc(ax+8,ay+5.5,3.4,0,Math.PI*2); d.fill();
  }
  if(t.id%3===0 && B()>.5){
    let px=M+x-6;
    d.strokeStyle="rgba(25,16,30,0.35)"; d.lineWidth=2.4;
    d.beginPath(); d.moveTo(px,S+2); d.lineTo(px,S+P-2); d.stroke();
    d.fillStyle="rgba(25,16,30,0.35)";
    d.fillRect(px-2,S+P*.4,4,2); d.fillRect(px-2,S+P*.75,4,2);
  }
  if(v===nf-1){
    d.fillStyle="rgba(25,16,30,0.4)";
    for(let rx=M+3;rx<M+x-3;rx+=9) d.fillRect(rx,S-8,2,6);
    d.fillRect(M,S-9,x,2);
  }
  if(v===0 && t.id%3===0 && x>70){
    let sw=Math.min(x*.62,130), sx=M+(x-sw)/2, sy=S+3;
    let cols=["#ff6b6b","#2ec4b6","#ffb35c","#7b61ff"];
    d.fillStyle=cols[Math.floor(B()*cols.length)];
    d.beginPath();
    if(typeof d.roundRect==="function") d.roundRect(sx,sy,sw,15,5); else d.rect(sx,sy,sw,15);
    d.fill();
    d.fillStyle="rgba(255,255,255,0.92)";
    let nb=3+Math.floor(B()*3);
    for(let i=0;i<nb;i++) d.fillRect(sx+10+i*((sw-20)/nb),sy+5,(sw-20)/nb-5,5);
    d.fillStyle="#ffe9b0";
    for(let lx=sx+8;lx<sx+sw-4;lx+=16){ d.beginPath(); d.arc(lx,sy+18,1.8,0,Math.PI*2); d.fill(); }
  }
}
`
);
replaceOnce(
  "facade detail hook",
  "d.fillRect(M+x-2,S,2,P)}let R={front:g",
  "d.fillRect(M+x-2,S,2,P),this.dfFacadeDetail(d,M,S,x,P,v,s.length,t,m,b,k,B,I,z,_,G)}let R={front:g"
);

// 8b. Fractured blocks: bevel + material texture + outline definition.
replaceOnce(
  "block shade hook",
  "t.globalAlpha=Math.max(0,Math.min(1,a.alpha))}if(a.scorch>.05&&",
  "t.globalAlpha=Math.max(0,Math.min(1,a.alpha))}this.dfBlockShade(t,a,l,i,e);if(a.scorch>.05&&"
);

const BLOCK_SHADE_METHOD = `
dfBlockShade(t, a, l, i, e) {
  t.save();
  t.fillStyle = "rgba(255,255,255,0.16)";
  t.fillRect(-l, -i, a.width, 2);
  t.fillStyle = "rgba(20,10,25,0.13)";
  t.fillRect(-l, i - 3, a.width, 3);
  t.fillStyle = "rgba(255,255,255,0.07)";
  t.fillRect(-l, -i, 2, a.height);
  t.strokeStyle = "rgba(22,13,30,0.32)";
  t.lineWidth = 1;
  t.strokeRect(-l + 0.5, -i + 0.5, a.width - 1, a.height - 1);
  let h = (a.id * 2654435761) >>> 0;
  let rnd = function () { h = (h * 1664525 + 1013904223) >>> 0; return h / 4294967296; };
  if (a.material === "concrete") {
    t.fillStyle = "rgba(60,40,30,0.10)";
    for (let n = 0; n < 5; n++) t.fillRect(-l + rnd() * a.width, -i + rnd() * a.height, 2 + rnd() * 3, 1.4);
    t.fillStyle = "rgba(255,255,255,0.08)";
    for (let n = 0; n < 3; n++) t.fillRect(-l + rnd() * a.width, -i + rnd() * a.height, 2, 1.4);
  } else if (a.material === "steel") {
    t.fillStyle = "rgba(255,255,255,0.10)";
    t.fillRect(-l, -i + a.height * 0.32, a.width, 1.4);
    t.fillRect(-l, -i + a.height * 0.66, a.width, 1.4);
    t.fillStyle = "rgba(15,20,35,0.16)";
    t.fillRect(-l, -i + a.height * 0.32 + 1.4, a.width, 1.2);
  } else if (a.material === "glass") {
    t.fillStyle = "rgba(255,255,255,0.14)";
    t.beginPath();
    t.moveTo(-l + 3, i); t.lineTo(l * 0.1, -i); t.lineTo(l * 0.42, -i); t.lineTo(-l + 12, i);
    t.closePath(); t.fill();
    t.fillStyle = "rgba(120,190,240,0.10)";
    t.fillRect(-l, i - 6, a.width, 6);
  } else if (a.material === "fuel") {
    t.fillStyle = "rgba(30,8,12,0.18)";
    t.fillRect(-l, i - 5, a.width, 5);
  }
  t.restore();
}
`;
insertBefore("block shade method", "drawLavaPools(t,a){for(let e of a.lavaPools)", BLOCK_SHADE_METHOD);

/* ================================================================== */
/* 9. DURABILITY REWORK: buildings should bruise, crack, then fall —   */
/*    not evaporate. HP tiers up, global damage tempered, impact and  */
/*    tilt-cascade tuned down, fire/lava given time to matter.        */
/* ================================================================== */
console.log("[9] durability rework (HP tiers, impact/tilt/fire/lava tuning, facade damage)");

// 9a. Material HP tiers + brittleness (Vt). Glass stays fragile, less absurd.
replaceOnce("hp concrete", "density:.0046,friction:.92,restitution:.02,maxHp:86", "density:.0046,friction:.92,restitution:.02,maxHp:150");
replaceOnce("hp glass", "density:.0019,friction:.52,restitution:.12,maxHp:26", "density:.0019,friction:.52,restitution:.12,maxHp:48");
replaceOnce("hp steel", "density:.0085,friction:.88,restitution:.03,maxHp:185", "density:.0085,friction:.88,restitution:.03,maxHp:320");
replaceOnce("hp fuel", "density:.0048,friction:.7,restitution:.08,maxHp:30", "density:.0048,friction:.7,restitution:.08,maxHp:55");
replaceOnce("glass damageScale", "damageScale:1.6}", "damageScale:1.25}");
replaceOnce("fuel damageScale", "damageScale:1.4}", "damageScale:1.15}");

// 9b. Global damage tempering inside damageBlock (every source: blasts,
//     lava, beams, impacts) — weapons keep their relative feel, numbers
//     were simply tuned for the old tiny HP pools.
replaceOnce(
  "global damage temper",
  "let u=Vt[t.material],l=t.frozen>.2?2.4:1,i=a*u.damageScale*l;",
  "let u=Vt[t.material],l=t.frozen>.2?2.4:1,i=a*u.damageScale*l*.62;"
);

// 9c. Impact damage: only real falls hurt (was: any bump over 4.4 units).
replaceOnce(
  "impact damage A",
  "(l-4.4)*2.5*Math.min(2.8,Math.sqrt(h/Math.max(.5,i)))",
  "Math.max(0,l-7.5)*1.6*Math.min(2.8,Math.sqrt(h/Math.max(.5,i)))"
);
replaceOnce(
  "impact damage B",
  "(l-4.4)*2.5*Math.min(2.8,Math.sqrt(i/Math.max(.5,h)))",
  "Math.max(0,l-7.5)*1.6*Math.min(2.8,Math.sqrt(i/Math.max(.5,h)))"
);

// 9d. Tilt cascade: leaning buildings creak and shed chips — they do not
//     dice-roll away 62% of a block per check (the old lava death spiral).
replaceOnce(
  "tilt cascade tune",
  'if(g>.34&&Math.abs(n.body.velocity.y)<1.1&&n.floorIndex>=1&&!n.body.isSleeping&&Math.random()<.09){this.damageBlock(n,n.maxHp*.62,n.body.position.x,n.body.position.y,!0),this.particles.emitShards(n.body.position.x,n.body.position.y,"#ffb870",4,!0),Math.random()<.35&&this.emitDemolitionDust(n.body.position.x,n.body.position.y,.5);continue}',
  'if(g>.52&&Math.abs(n.body.velocity.y)<1.1&&n.floorIndex>=1&&!n.body.isSleeping&&Math.random()<.022){this.damageBlock(n,n.maxHp*.3,n.body.position.x,n.body.position.y,!0),this.particles.emitShards(n.body.position.x,n.body.position.y,"#ffb870",4,!0),Math.random()<.35&&this.emitDemolitionDust(n.body.position.x,n.body.position.y,.5);continue}'
);

// 9e. Fire & lava: spread slower over a smaller radius, burns shorter,
//     lava contact damage readable instead of instant.
replaceOnce(
  "lava contact tune",
  "r.burning=Math.max(r.burning,4),r.heat=Math.min(1,r.heat+t*2.4),this.world.damageBlock(r,38*e.temp*t",
  "r.burning=Math.max(r.burning,2.5),r.heat=Math.min(1,r.heat+t*1.8),this.world.damageBlock(r,30*e.temp*t"
);
replaceOnce(
  "fire spread timing",
  "n.fireSpreadTimer=1.4+Math.random()*1.2",
  "n.fireSpreadTimer=2+Math.random()*1.5"
);
replaceOnce(
  "fire spread reach",
  "<76){c.burning=4+Math.random()*4,c.heat=Math.max(c.heat,.35);break}",
  "<64){c.burning=3+Math.random()*3,c.heat=Math.max(c.heat,.35);break}"
);
replaceOnce(
  "blast ignition chance",
  'b>.45&&Math.random()<.42&&f.material!=="glass"',
  'b>.5&&Math.random()<.3&&f.material!=="glass"'
);
replaceOnce(
  "blast ignition duration",
  "(f.burning=Math.max(f.burning,4+Math.random()*6))",
  "(f.burning=Math.max(f.burning,3+Math.random()*4))"
);

// 9f. Railgun must still pierce the tougher tiers.
replaceOnce(
  "nuke damage",
  "damage:240*a,shake:32",
  "damage:420*a,shake:32"
);
replaceOnce(
  "railgun damage",
  "this.world.damageBlock(r,145*this.blastMultiplier,t,e,!1)",
  "this.world.damageBlock(r,260*this.blastMultiplier,t,e,!1)"
);

// 9g. Progressive facade damage: intact buildings used to look pristine
//     until the fracture pop. Now scorch + cracks accumulate with HP loss.
replaceOnce(
  "facade damage hook",
  "t.drawImage(i.interior,i.minX,i.minY),t.drawImage(i.front,i.minX,i.minY))}",
  "t.drawImage(i.interior,i.minX,i.minY),t.drawImage(i.front,i.minX,i.minY),this.dfFacadeDamage(t,r,u,i))}"
);

const FACADE_DAMAGE_METHOD = `
dfFacadeDamage(t, bld, blocks, cache) {
  let dmg = 0;
  for (let b of blocks) dmg += 1 - Math.max(0, b.hp / b.maxHp);
  dmg /= Math.max(1, blocks.length);
  if (dmg < 0.2) return;
  let a = Math.min(0.85, (dmg - 0.2) * 1.7);
  let h = (bld.id * 2654435761) >>> 0;
  let rnd = function () { h = (h * 1664525 + 1013904223) >>> 0; return h / 4294967296; };
  t.save();
  t.beginPath();
  t.rect(cache.minX + 8, cache.minY + 8, cache.w - 16, cache.h - 16);
  t.clip();
  t.fillStyle = "rgba(18,10,16," + (a * 0.5).toFixed(3) + ")";
  for (let i = 0; i < 4; i++) {
    let x = cache.minX + 16 + rnd() * (cache.w - 32), y = cache.minY + 14 + rnd() * (cache.h - 28);
    t.beginPath();
    t.ellipse(x, y, 7 + rnd() * 15, 5 + rnd() * 11, rnd() * 3, 0, Math.PI * 2);
    t.fill();
  }
  t.strokeStyle = "rgba(12,6,14," + a.toFixed(3) + ")";
  t.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) {
    let x = cache.minX + rnd() * cache.w, y = cache.minY + rnd() * cache.h * 0.5;
    t.beginPath();
    t.moveTo(x, y);
    let cx = x, cy = y;
    for (let k = 0; k < 4; k++) { cx += (rnd() - 0.5) * 44; cy += 12 + rnd() * 22; t.lineTo(cx, cy); }
    t.stroke();
  }
  t.restore();
}
`;
insertBefore("facade damage method", "drawLavaPools(t,a){for(let e of a.lavaPools)", FACADE_DAMAGE_METHOD);


/* ================================================================== */
/* 10. ELEMENTAL REACTIONS + PERFORMANCE GOVERNOR                      */
/*                                                                     */
/* The toys used to ignore each other except for a few hand-written    */
/* exceptions (flood x lava steam, EMP x freeze). This section adds    */
/* one throttled reaction pass: ~11 Hz, a 96 px spatial grid, a       */
/* self-capped particle budget, and state flags on blocks            */
/* (heat / burning / frozen / wet / acid / basalt).                  */
/* ================================================================== */
console.log("[10] elemental reactions + performance governor");

// 10a. Bug fix: section 7's anchor consumed the flood case break,
//      so selecting Flood also launched Party Rockets.
replaceOnce("flood trigger break", "this.paintFlood(o,r);case\"fireworks\"", "this.paintFlood(o,r);break;case\"fireworks\"");
replaceOnce("damageBlock O(1) membership", "if(this.blocks.indexOf(t)===-1)return;", "if(this.bodyToBlock.get(t.body.id)!==t)return;");
replaceOnce("basalt damage shed", "i=a*u.damageScale*l*.62;", "i=a*u.damageScale*l*.62*(1-.3*Math.min(1,t.basalt||0));");
replaceOnce("acid residue", "(o.scorch=Math.min(1,o.scorch+.08),this.world.damageBlock(o,5*this.blastMultiplier", "(o.scorch=Math.min(1,o.scorch+.08),o._dfAcid=Math.min(1,(o._dfAcid||0)+.4),this.world.damageBlock(o,5*this.blastMultiplier");
replaceOnce("freezer thermal shock", "l.burning=0,l.heat=0,l.hp=Math.min(l.hp,Math.max(12,l.maxHp*.35))", "l._dfWasHot=l._dfWasHot||l.burning>0||l.heat>.3,l.burning=0,l.heat=0,l.hp=Math.min(l.hp,Math.max(12,l.maxHp*.35)),l._dfWasHot&&(this.world.damageBlock(l,l.maxHp*.06,e,l.body.position.y,!1),this.particles.spawn({kind:\"smoke\",x:l.body.position.x,y:l.body.position.y-l.height*.3,vx:(Math.random()-.5)*44,vy:-70-Math.random()*70,size:13,endSize:42,life:.7,color:\"#e8f3ff\",alpha:.55,gravity:-50,drag:.96}),l._dfWasHot=!1)");
replaceOnce("wet fire-spread guard", "c.material===\"glass\")&&Math.hypot(c.body.position.x-n.body.position.x", "c.material===\"glass\"||c._dfWet>0)&&Math.hypot(c.body.position.x-n.body.position.x");
replaceOnce("repair hot flag", "    let wasBurning = b.burning > 0;", "    let wasBurning = b.burning > 0;\n    let wasHot = b.heat > 0.3 || b.burning > 0;");
replaceOnce("repair residue clear", "    b.burning = 0;\n    b.scorch = Math.max(0, b.scorch - 0.7);\n    b.heat = 0;", "    b.burning = 0;\n    b.scorch = Math.max(0, b.scorch - 0.7);\n    b.heat = 0;\n    b._dfAcid = 0;\n    b._dfWet = Math.max(b._dfWet || 0, wasHot ? 2.2 : 1.6);\n    b.frozen = Math.max(0, (b.frozen || 0) - 0.5);");
replaceOnce("flood O(1) liveness", "      if (world.blocks.indexOf(b) === -1) continue;", "      if (world.bodyToBlock.get(b.body.id) !== b) continue;");
replaceOnce("flood wet mark", "      let depth = Math.min(1, (pos.y - surface) / (pool.level + 20));\n      if (depth <= 0.01) continue;", "      let depth = Math.min(1, (pos.y - surface) / (pool.level + 20));\n      if (depth <= 0.01) continue;\n      b._dfWet = Math.min(2.5, (b._dfWet || 0) + t * 2.2);");
replaceOnce("basalt wet acid draw", "this.dfBlockDamage(t,a,l,i,e),t.restore()}", "a.basalt>.05&&(t.fillStyle=\"rgba(22,18,26,\"+(a.basalt*.44).toFixed(3)+\")\",t.fillRect(-l,-i,a.width,a.height),t.fillStyle=\"rgba(255,214,170,\"+(a.basalt*.14).toFixed(3)+\")\",t.fillRect(-l,-i,a.width,3)),a._dfWet>0&&(t.fillStyle=\"rgba(110,190,255,\"+Math.min(.34,a._dfWet*.16).toFixed(3)+\")\",t.fillRect(-l,i-6,a.width,6)),a._dfAcid>0&&(t.fillStyle=\"rgba(96,255,84,\"+Math.min(.3,a._dfAcid*.3).toFixed(3)+\")\",t.fillRect(-l,-i,a.width,5)),this.dfBlockDamage(t,a,l,i,e),t.restore()}");
replaceOnce("fps governor deepen", "e<48&&this.particleScale>.45?(this.particleScale=Math.max(.45,this.particleScale-.12),this.cooldown=.6):e>56&&this.particleScale<1&&(this.particleScale=Math.min(1,this.particleScale+.06),this.cooldown=.8)", "e<48&&this.particleScale>.3?(this.particleScale=Math.max(.3,this.particleScale-.16),this.cooldown=.35):e>57&&this.particleScale<1&&(this.particleScale=Math.min(1,this.particleScale+.05),this.cooldown=.9)");
replaceOnce("reaction tick hook", "this.updateThermites(t);let a=this.tornadoes.length>0", "this.updateThermites(t),this.updateReactions(t);let a=this.tornadoes.length>0");
replaceOnce("frame hazard fields", "floods:Q.floodLevels,thermites:Q.thermites", "floods:Q.floodLevels,thermites:Q.thermites,lavaPools:Q.lavaPools,tsunamis:Q.tsunamis,tornadoes:Q.tornadoes,blackHoles:Q.blackHoles,repulsors:Q.repulsors,implosions:Q.implosions");

const REACTION_METHOD = `
updateReactions(t) {
  this._rxClock = (this._rxClock || 0) + t;
  if (this._rxClock < 0.09) return;
  let dt = Math.min(0.22, this._rxClock);
  this._rxClock = 0;
  let world = this.world;
  let blocks = world && world.blocks;
  if (!blocks) return;
  let floods = this.floodLevels || [];
  let lavas = this.lavaPools || [];
  let thermites = this.thermites || [];
  let bolts = (this.bolts || []).slice();
  let tornadoes = this.tornadoes || [];
  let blackHoles = this.blackHoles || [];
  let implosions = this.implosions || [];
  let repulsors = this.repulsors || [];
  let waves = this.tsunamis || [];
  let laser = this.laser || {};
  let snapshot = blocks.slice();
  let hasHotLava = false;
  for (let l of lavas) if (l.temp > 0.03) { hasHotLava = true; break; }
  let hasSource = hasHotLava || floods.length || thermites.length || bolts.length || tornadoes.length || blackHoles.length || implosions.length || repulsors.length || laser.active;
  let grid = new Map();
  let hasReactiveBlock = false;
  for (let b of snapshot) {
    let p = b.body && b.body.position;
    if (!p) continue;
    let ix = Math.max(0, Math.min(16, Math.floor(p.x / 96)));
    let iy = Math.max(0, Math.min(9, Math.floor(p.y / 96)));
    let key = iy * 17 + ix;
    let arr = grid.get(key);
    if (arr) arr.push(b); else grid.set(key, [b]);
    if (!hasReactiveBlock && (b.burning > 0 || b.frozen > 0.06 || b.heat > 0.18 || b._dfAcid > 0 || b._dfWet > 0 || b._dfLeak)) hasReactiveBlock = true;
  }
  if (!hasSource && !hasReactiveBlock) return;
  let alive = function (b) { return b && b.body && (!world.bodyToBlock || world.bodyToBlock.get(b.body.id) === b); };
  let damage = function (b, amount, x, y) { if (alive(b) && amount > 0) world.damageBlock(b, amount, x, y, false); };
  let fxBudget = Math.round(26 * Math.max(0.35, Math.min(1, this.particles.qualityScale || 1)));
  let fxUsed = 0;
  let canFx = function (n) { n = n || 1; if (fxUsed >= fxBudget) return false; fxUsed += n; return true; };
  let steamAt = (x, y, n, power) => {
    let count = n || 1, pw = power || 1;
    if (!canFx(count)) return;
    for (let i = 0; i < count; i++) {
      this.particles.spawn({
        kind: "smoke", x: x + (Math.random() - 0.5) * 36 * pw, y: y + (Math.random() - 0.5) * 12,
        vx: (Math.random() - 0.5) * 56, vy: -75 - Math.random() * 135 * pw,
        size: 14 + Math.random() * 15, endSize: 50 + Math.random() * 42,
        life: 0.75 + Math.random() * 0.55, color: Math.random() < 0.72 ? "#eaf5ff" : "#cfdcea",
        alpha: 0.5, gravity: -55, drag: 0.96
      });
    }
  };
  let sparkAt = (x, y, color, n, up) => {
    let count = n || 1;
    if (!canFx(count)) return;
    for (let i = 0; i < count; i++) {
      this.particles.spawn({
        kind: "spark", x: x + (Math.random() - 0.5) * 18, y: y + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * 280, vy: -(up || 110) - Math.random() * 160,
        size: 2.4 + Math.random() * 1.8, endSize: 0.5, life: 0.28 + Math.random() * 0.3,
        color: color, alpha: 0.95, gravity: 300, drag: 0.97
      });
    }
  };
  let bubbleAt = (x, y, color, n) => {
    let count = n || 1;
    if (!canFx(count)) return;
    for (let i = 0; i < count; i++) {
      this.particles.spawn({
        kind: "smoke", x: x + (Math.random() - 0.5) * 22, y: y,
        vx: (Math.random() - 0.5) * 24, vy: -26 - Math.random() * 46,
        size: 7 + Math.random() * 7, endSize: 20 + Math.random() * 14,
        life: 0.4 + Math.random() * 0.3, color: color, alpha: 0.62, gravity: -20, drag: 0.97
      });
    }
  };
  this._rxPopupCd = Math.max(0, (this._rxPopupCd || 0) - dt);
  let popup = (text, x, y, color, scale) => {
    if (this._rxPopupCd > 0) return;
    this._rxPopupCd = 0.8;
    this.particles.addPopup(Math.max(90, Math.min(1510, x)), Math.max(105, Math.min(725, y)), text, color, scale || 1);
  };
  let nearBlocks = (x, y, r, cb) => {
    let x0 = Math.max(0, Math.floor((x - r) / 96)), x1 = Math.min(16, Math.floor((x + r) / 96));
    let y0 = Math.max(0, Math.floor((y - r) / 96)), y1 = Math.min(9, Math.floor((y + r) / 96));
    let rr = r * r;
    for (let iy = y0; iy <= y1; iy++) {
      for (let ix = x0; ix <= x1; ix++) {
        let arr = grid.get(iy * 17 + ix);
        if (!arr) continue;
        for (let b of arr) {
          if (!alive(b)) continue;
          let p = b.body.position;
          let dx = p.x - x, dy = p.y - y;
          let d2 = dx * dx + dy * dy;
          if (d2 <= rr) cb(b, Math.sqrt(d2));
        }
      }
    }
  };
  for (let b of snapshot) {
    if (!alive(b)) continue;
    let p = b.body.position;
    if (b._dfWet > 0) b._dfWet = Math.max(0, b._dfWet - dt * 0.45);
    if (b._dfZapCd > 0) b._dfZapCd -= dt;
    if (b._dfShockCd > 0) b._dfShockCd -= dt;
    if (b._dfAcid > 0) {
      b._dfAcid = Math.max(0, b._dfAcid - dt * 0.075);
      let rate = b.material === "steel" ? 13 : b.material === "fuel" ? 18 : b.material === "concrete" ? 8 : 3;
      damage(b, rate * b._dfAcid * dt, p.x, p.y);
      b.scorch = Math.min(1, (b.scorch || 0) + dt * 0.22);
      if (alive(b) && Math.random() < dt * 1.6) bubbleAt(p.x, p.y - b.height * 0.35, "#7dff54", 1);
    }
    if (b._dfLeak && b.heat > 0.68 && Math.random() < dt * 2) sparkAt(p.x, p.y, "#ffd27a", 1, 70);
  }
  for (let b of snapshot) {
    if (!alive(b)) continue;
    let p = b.body.position;
    if (b.frozen > 0.12 && b.heat > 0.28 && (b._dfShockCd || 0) <= 0) {
      b._dfShockCd = 0.55;
      b.frozen = Math.max(0, b.frozen - 0.38);
      b.heat = Math.max(0, b.heat - 0.38);
      damage(b, b.maxHp * 0.045 + 9, p.x, p.y);
      steamAt(p.x, p.y - b.height * 0.2, 2, 1);
      if (alive(b) && b.hp > 0 && b.material !== "glass") b.basalt = Math.min(1, (b.basalt || 0) + 0.28);
    }
  }
  for (let src of snapshot) {
    if (!alive(src)) continue;
    let sp = src.body.position;
    let power = src.burning > 0 ? 1 : src.heat;
    if (power < 0.42) continue;
    nearBlocks(sp.x, sp.y, 118, (n, d) => {
      if (n === src || !alive(n)) return;
      let fall = Math.max(0, 1 - d / 118);
      let np = n.body.position;
      if (n.frozen > 0.08) {
        n.frozen = Math.max(0, n.frozen - dt * 2.1 * power * fall);
        if ((n._dfShockCd || 0) <= 0 && Math.random() < dt * 4.5 * fall) {
          n._dfShockCd = 0.5;
          damage(n, 10 + 18 * fall, np.x, np.y);
          steamAt(np.x, np.y - n.height * 0.22, 2, 1);
        }
      }
      if ((n._dfWet || 0) > 0 && n.burning > 0) {
        n.burning = 0;
        n.heat = Math.max(0, n.heat - dt * 3.2);
        steamAt(np.x, np.y, 1, 0.8);
      }
      if (n._dfAcid > 0) {
        n._dfAcid = Math.max(0, n._dfAcid - dt * 2.2 * fall);
        if (Math.random() < dt * 3 * fall) bubbleAt(np.x, np.y - n.height * 0.3, "#8dff57", 1);
      }
      if ((n.material === "fuel" || n.isFuel) && !(n._dfWet > 1.35)) {
        n.heat = Math.min(1, n.heat + dt * 1.5 * power * fall);
        if (n.heat > 0.58) n.burning = Math.max(n.burning, 2.6);
      }
    });
  }
  for (let pool of floods) {
    if (pool.level < 2) continue;
    pool._dfShockCd = Math.max(0, (pool._dfShockCd || 0) - dt);
    pool._dfAcidCd = Math.max(0, (pool._dfAcidCd || 0) - dt);
    let surface = 776 - pool.level;
    let half = 120 + pool.level;
    let left = pool.x - half, right = pool.x + half;
    for (let lava of lavas) {
      if (lava.temp <= 0.03) continue;
      let dx = Math.abs(lava.x - pool.x);
      let span = half + lava.w * 0.65;
      if (dx > span || lava.y < surface - 18) continue;
      let overlap = Math.max(0, 1 - dx / span);
      if (Math.random() < dt * 9 * overlap) steamAt(lava.x, Math.min(lava.y, surface + 10), 1, 1);
      if (lava.temp < 0.55 && overlap > 0.25 && (lava._dfSteamBurstCd || 0) <= 0 && Math.random() < dt * 0.5) {
        lava._dfSteamBurstCd = 2.8;
        steamAt(lava.x, Math.min(lava.y, surface + 8), 5, 1.25);
        popup("STEAM BURST!", lava.x, surface - 48, "#dff3ff", 1.02);
        world.applyBlast({ x: lava.x, y: Math.min(766, surface + 30), radius: 86 + lava.w * 0.35, force: 24, damage: 9, shake: 2.5, hitStop: 0, color: "#dff3ff" });
      }
    }
    nearBlocks(pool.x, surface + pool.level * 0.5, half + 48, (b) => {
      let p = b.body.position;
      if (p.x < left || p.x > right || p.y < surface - 4 || p.y > 782) return;
      let depth = Math.min(1, Math.max(0, (p.y - surface) / (pool.level + 18)));
      if (depth <= 0) return;
      b._dfWet = Math.min(2.5, (b._dfWet || 0) + dt * 2.4);
      if (b._dfAcid > 0) {
        b._dfAcid = Math.max(0, b._dfAcid - dt * 2.5);
        if (Math.random() < dt * 2.2) bubbleAt(p.x, surface + 4, "#8dff57", 1);
        if (b._dfAcid <= 0 && (pool._dfAcidCd || 0) <= 0) {
          pool._dfAcidCd = 2.6;
          popup("ACID DILUTED!", p.x, surface - 42, "#8dff57", 0.98);
        }
      }
      if ((b.burning > 0 || b.heat > 0.35) && Math.random() < dt * 8) steamAt(p.x, p.y - b.height * 0.18, 1, 0.85);
      if (b.material !== "glass" && b.heat > 0.28) b.basalt = Math.min(1, (b.basalt || 0) + dt * 0.18);
      if (b.material === "fuel" || b.isFuel) {
        b._dfLeak = 1;
        if (Math.random() < dt * 1.4) bubbleAt(p.x, surface + 3, Math.random() < 0.5 ? "#7be495" : "#5ee7ff", 1);
      }
      if (laser.active && laser.kind === "freezeray" && Math.abs((laser.targetX || 0) - p.x) < 190) {
        b.frozen = Math.min(1, (b.frozen || 0) + dt * 1.05);
        if (Math.random() < dt * 2) sparkAt(p.x, p.y, "#a8f6ff", 1, 55);
      }
    });
    for (let wave of waves) {
      if (Math.abs(wave.x - pool.x) < wave.width * 0.55 + half && pool.level > 10) {
        pool.level = Math.min(pool.maxLevel || 360, pool.level + dt * 24);
        pool.hold = Math.max(pool.hold || 0, 0.22);
        if (Math.random() < dt * 7) steamAt(pool.x + (Math.random() - 0.5) * half, surface + 5, 1, 0.8);
      }
    }
  }
  for (let lava of lavas) {
    lava._dfSteamBurstCd = Math.max(0, (lava._dfSteamBurstCd || 0) - dt);
    if (lava.temp <= 0.04) {
      let inWater = floods.some((pool) => Math.abs(pool.x - lava.x) < 120 + pool.level + lava.w * 0.65 && pool.level > 4)
        || waves.some((wave) => Math.abs(wave.x - lava.x) < wave.width * 0.55);
      if (inWater) {
        nearBlocks(lava.x, lava.y, lava.w + 95, (b) => {
          let p = b.body.position;
          if (b.material === "concrete" && Math.abs(p.x - lava.x) < lava.w * 0.75 + 45 && p.y > 640) {
            b.basalt = Math.min(1, (b.basalt || 0) + dt * 0.25);
          }
        });
      }
      continue;
    }
    nearBlocks(lava.x, lava.y, lava.w + 125, (b) => {
      let p = b.body.position;
      if (Math.abs(p.x - lava.x) > lava.w * 0.72 + 48 || p.y < 640) return;
      if (b.frozen > 0.06) {
        b.frozen = Math.max(0, b.frozen - dt * 2.1);
        if (Math.random() < dt * 6) steamAt(p.x, p.y - b.height * 0.2, 1, 0.9);
      }
      if (b._dfAcid > 0) {
        b._dfAcid = Math.max(0, b._dfAcid - dt * 2.8);
        if (Math.random() < dt * 3) bubbleAt(p.x, p.y - b.height * 0.3, "#8dff57", 1);
      }
      if ((b._dfWet || 0) > 1.1 && Math.random() < dt * 5) steamAt(p.x, p.y - b.height * 0.1, 1, 1.05);
      if (b.material === "fuel" || b.isFuel) {
        b.heat = Math.min(1, b.heat + dt * 1.35);
        if (b.heat > 0.62) b.burning = Math.max(b.burning, 2.6);
      }
    });
  }
  for (let e of thermites) {
    let flooded = false;
    for (let pool of floods) {
      let surface = 776 - pool.level;
      if (pool.level > 3 && Math.abs(e.x - pool.x) < 120 + pool.level && e.y > surface - 24) { flooded = true; break; }
    }
    let touchedLava = lavas.some((l) => l.temp > 0.05 && Math.abs(l.x - e.x) < l.w * 0.7 + 70 && Math.abs(l.y - e.y) < 95);
    if (flooded) {
      e.age = Math.max(0, e.age - dt * 0.45);
      if (Math.random() < dt * 9) steamAt(e.x, e.y, 1, 0.9);
    } else if (touchedLava) {
      e.age += dt * 0.35;
      if (Math.random() < dt * 7) sparkAt(e.x, e.y, "#ffb347", 1, 130);
    }
  }
  for (let bolt of bolts) {
    let pts = bolt.points || [];
    let step = pts.length > 7 ? 2 : 1;
    for (let i = 0; i < pts.length; i += step) {
      let pt = pts[i];
      if (!pt || !isFinite(pt.x) || !isFinite(pt.y)) continue;
      for (let pool of floods) {
        if (pool.level < 4 || (pool._dfShockCd || 0) > 0) continue;
        let surface = 776 - pool.level, half = 120 + pool.level;
        if (pt.x < pool.x - half || pt.x > pool.x + half || pt.y < surface - 16 || pt.y > 784) continue;
        pool._dfShockCd = 1.15;
        popup("ELECTRIC WATER!", pt.x, surface - 48, "#9beaff", 1.05);
        sparkAt(pt.x, surface + 8, "#8fefff", 5, 95);
        steamAt(pt.x, surface + 16, 2, 0.75);
        if (this.bolts.length < 34) {
          this.bolts.push({ points: [{ x: pt.x, y: pt.y }, { x: pt.x + (Math.random() - 0.5) * 90, y: surface + 12 }], branches: [], age: 0, life: 0.16 });
        }
        nearBlocks(pt.x, surface + pool.level * 0.5, 215, (b) => {
          let p = b.body.position;
          if (p.x < pool.x - half || p.x > pool.x + half || p.y < surface - 4) return;
          let depth = Math.min(1, Math.max(0, (p.y - surface) / (pool.level + 18)));
          let fall = Math.max(0.25, 1 - Math.abs(p.x - pt.x) / 240);
          if (b.material === "steel") {
            damage(b, (16 + (b.frozen > 0.15 ? 10 : 0)) * depth * fall, p.x, p.y);
            if (alive(b) && Math.random() < 0.45) sparkAt(p.x, p.y, "#9beaff", 1, 90);
          } else if (b.material === "fuel") {
            damage(b, 13 * depth * fall, p.x, p.y);
            if (alive(b)) { b.heat = Math.min(1, b.heat + 0.22); b.burning = Math.max(b.burning, 2); }
          } else if (b.material === "glass") {
            damage(b, 7 * depth * fall, p.x, p.y);
          }
        });
        break;
      }
      if (pt.y > 430) {
        nearBlocks(pt.x, pt.y, 132, (b) => {
          if (!((b._dfWet || 0) > 0) || (b._dfZapCd || 0) > 0) return;
          if (b.material !== "steel" && b.material !== "fuel") return;
          let p = b.body.position;
          b._dfZapCd = 0.75;
          damage(b, b.material === "fuel" ? 17 : 11, pt.x, pt.y);
          if (alive(b)) sparkAt(p.x, p.y, "#9beaff", 2, 100);
          if (alive(b) && b.material === "fuel") { b.heat = Math.min(1, b.heat + 0.28); b.burning = Math.max(b.burning, 2.2); }
        });
      }
    }
  }
  for (let tor of tornadoes) {
    let fed = false, soaked = false;
    nearBlocks(tor.x, 516, 288, (b) => {
      let p = b.body.position;
      if (Math.abs(p.x - tor.x) > tor.width * 0.82 || p.y < 230 || p.y > 782) return;
      if (b.burning > 0 || b.heat > 0.45) {
        fed = true;
        if (Math.random() < dt * 6) sparkAt(p.x, p.y, "#ffb35c", 1, 120);
      }
      if ((b._dfWet || 0) > 0.25) soaked = true;
    });
    for (let pool of floods) {
      if (pool.level > 12 && Math.abs(pool.x - tor.x) < 120 + pool.level + tor.width * 0.5) {
        soaked = true;
        if (Math.random() < dt * 6) sparkAt(tor.x + (Math.random() - 0.5) * tor.width, 760, "#9beaff", 1, 160);
      }
    }
    for (let lava of lavas) {
      if (lava.temp > 0.05 && Math.abs(lava.x - tor.x) < lava.w * 0.6 + tor.width * 0.6) {
        fed = true;
        if (Math.random() < dt * 6) sparkAt(lava.x, 762, "#ffb35c", 1, 150);
      }
    }
    if (fed) {
      tor.life = Math.min(11, (tor.life || tor.age + 1) + dt * 0.22);
      tor.width = Math.min(300, (tor.width || 120) + dt * 7);
      if (!tor._dfFirenado) {
        tor._dfFirenado = true;
        popup("FIRENADO!", tor.x, 235, "#ffb35c", 1.15);
      }
    }
    if (soaked) {
      tor.life = Math.max(tor.age + 0.35, (tor.life || tor.age + 1) - dt * 0.72);
      tor.width = Math.max(72, (tor.width || 120) - dt * 11);
    }
  }
  for (let e of repulsors) {
    nearBlocks(e.x, e.y, 135, (b) => {
      if (b.burning > 0 && Math.random() < dt * 9) sparkAt(e.x, e.y, "#ffb35c", 1, 150);
    });
  }
  for (let bh of blackHoles) {
    nearBlocks(bh.x, bh.y, 330, (b) => {
      let p = b.body.position;
      if (b.frozen > 0.15) damage(b, 7 * dt, bh.x, bh.y);
      if (b.burning > 0 && Math.random() < dt * 6) sparkAt(p.x, p.y, "#ffb35c", 1, 110);
      if ((b._dfWet || 0) > 0 && Math.random() < dt * 2) sparkAt(p.x, p.y, "#8fefff", 1, 80);
    });
  }
  for (let imp of implosions) {
    if (imp.blasted) continue;
    nearBlocks(imp.x, imp.y, 210, (b) => {
      let p = b.body.position;
      if (b.burning > 0 && Math.random() < dt * 4) sparkAt(p.x, p.y, "#ffb35c", 1, 100);
      else if (b.frozen > 0.15 && Math.random() < dt * 3) sparkAt(p.x, p.y, "#a8f6ff", 1, 80);
    });
  }
  let fireSources = [];
  for (let b of snapshot) {
    if (alive(b) && (b.burning > 0 || b.heat > 0.58)) {
      fireSources.push({ x: b.body.position.x, y: b.body.position.y, r: (b.material === "fuel" || b.isFuel) ? 92 : 70 });
    }
  }
  for (let lava of lavas) if (lava.temp > 0.05) fireSources.push({ x: lava.x, y: lava.y, r: 78 + lava.w * 0.3 });
  for (let e of thermites) fireSources.push({ x: e.x, y: e.y, r: 92 });
  for (let i = this.projectiles.length - 1; i >= 0; i--) {
    let p = this.projectiles[i];
    if (p.kind !== "firework" && p.kind !== "bomblet") continue;
    let hit = false;
    for (let s of fireSources) {
      let dx = p.x - s.x, dy = p.y - s.y;
      let rr = s.r + (p.kind === "firework" ? 18 : 8);
      if (dx * dx + dy * dy <= rr * rr) { hit = true; break; }
    }
    if (hit) {
      this.detonateProjectile(p);
      this.projectiles.splice(i, 1);
      popup("CHAIN REACTION!", p.x, p.y - 34, "#ffd166", 1.05);
    }
  }
  if (world.trees) {
    for (let tree of world.trees) {
      if (!tree.alive) continue;
      let lit = false;
      nearBlocks(tree.x, 742, 105, (b) => { if (b.burning > 0 || b.heat > 0.62) lit = true; });
      if (lit) {
        tree.alive = false;
        this.particles.emitShards(tree.x, 758, "#ff7d38", 5, false);
      }
    }
  }
}
`;
insertBefore("reaction engine method", "update(t){this.updateProjectiles(t),this.updateDynamite(t)", REACTION_METHOD);

/* ================================================================== */
/* 11. MATTE ART DIRECTION + SEALED-ROOM WATER PRESSURE               */
/*                                                                     */
/* Fresh-eyes pass: the previous jewel/neon palette is muted to      */
/* warm matte tones (materials, skies, facades, flood water), and    */
/* flood water now respects sealed rooms. Holding water against a    */
/* room builds hydrostatic pressure: seams leak, walls strain and    */
/* crack, and at the limit the weakest wall bursts — venting the     */
/* pool and leaving the room weaker for the next hold. Pressure is   */
/* per room (building x floor, derived from the block layout),       */
/* throttled, and particle-budgeted like the reaction pass.          */
/* ================================================================== */
console.log("[11] matte art direction + sealed-room water pressure");

const MATTE_PALETTE = [
  ["baseColor:\"#dcab7d\"", "baseColor:\"#c8b08a\""],
  ["trimColor:\"#b08e64\"", "trimColor:\"#98805f\""],
  ["shardColor:\"#a98b6b\"", "shardColor:\"#8d7760\""],
  ["rimColor:\"#ff9d6a\"", "rimColor:\"#d9a066\""],
  ["baseColor:\"#7ab8e8\"", "baseColor:\"#8aa8b8\""],
  ["trimColor:\"#6fa8cf\"", "trimColor:\"#7d99a8\""],
  ["shardColor:\"#bee9ff\"", "shardColor:\"#b5ccd6\""],
  ["rimColor:\"#98ebff\"", "rimColor:\"#9db8c4\""],
  ["baseColor:\"#7e93bd\"", "baseColor:\"#8d94a6\""],
  ["trimColor:\"#6e7b9e\"", "trimColor:\"#777d8c\""],
  ["shardColor:\"#9aa7c4\"", "shardColor:\"#a7acb8\""],
  ["rimColor:\"#ffb570\"", "rimColor:\"#c2a173\""],
  ["baseColor:\"#d95f66\"", "baseColor:\"#b45a52\""],
  ["trimColor:\"#e0786f\"", "trimColor:\"#c47a6a\""],
  ["shardColor:\"#f0917f\"", "shardColor:\"#cd8a76\""],
  ["rimColor:\"#ff8a5b\"", "rimColor:\"#c97a5a\""],
  ["windowLitColor:\"#ffd485\"", "windowLitColor:\"#e8cf9e\""],
  ["windowAltColor:\"#ff9b5e\"", "windowAltColor:\"#d9a877\""],
  ["windowLitColor:\"#aef1ff\"", "windowLitColor:\"#b9d2dc\""],
  ["windowAltColor:\"#ffd996\"", "windowAltColor:\"#e3d3ae\""],
  ["windowLitColor:\"#ffd98a\"", "windowLitColor:\"#e6cf9f\""],
  ["windowAltColor:\"#a8d5ff\"", "windowAltColor:\"#a9bfce\""],
  ["windowLitColor:\"#ffb86c\"", "windowLitColor:\"#dda06e\""],
  ["windowAltColor:\"#ff6454\"", "windowAltColor:\"#c96a5a\""],
  ["skyTop:\"#2f6fd0\"", "skyTop:\"#5b7fa6\""],
  ["skyUpper:\"#5ea9e6\"", "skyUpper:\"#84a7c2\""],
  ["skyMid:\"#9fd3f5\"", "skyMid:\"#b3c9d4\""],
  ["skyLow:\"#d8f2fd\"", "skyLow:\"#d9ded2\""],
  ["skyTop:\"#1d2b63\"", "skyTop:\"#2b3448\""],
  ["skyUpper:\"#6d3b8a\"", "skyUpper:\"#5d4c5e\""],
  ["skyMid:\"#d94f70\"", "skyMid:\"#b06a5e\""],
  ["skyLow:\"#ff8a4a\"", "skyLow:\"#d99a68\""],
  ["horizonGlow:\"#ffc46b\"", "horizonGlow:\"#e0b57e\""],
  ["cloudTop:\"#7a4a86\"", "cloudTop:\"#66536a\""],
  ["cloudMid:\"#f28b82\"", "cloudMid:\"#c98d7a\""],
  ["skyTop:\"#0a1030\"", "skyTop:\"#141a26\""],
  ["skyUpper:\"#17205c\"", "skyUpper:\"#232d42\""],
  ["skyMid:\"#28337a\"", "skyMid:\"#36415a\""],
  ["skyLow:\"#3d3483\"", "skyLow:\"#4a4a63\""],
  ["horizonGlow:\"#5b4b9e\"", "horizonGlow:\"#6a5f78\""],
  ["cloudTop:\"#1d2450\"", "cloudTop:\"#28324a\""],
  ["cloudMid:\"#333d75\"", "cloudMid:\"#46536e\""],
  ["cloudRim:\"#93a5e8\"", "cloudRim:\"#8b9bb4\""],
  ["\"#f5b183\"", "\"#d3a184\""],
  ["\"#ec8f5f\"", "\"#c0835f\""],
  ["\"#ef9db0\"", "\"#c99fa3\""],
  ["\"#e07a92\"", "\"#b57f88\""],
  ["\"#7fa8d9\"", "\"#8aa3b8\""],
  ["\"#5d8cc0\"", "\"#71879c\""],
  ["\"#f7dc8a\"", "\"#dcc084\""],
  ["\"#eec25e\"", "\"#cda95e\""],
  ["\"#7fbfe9\",\"#a9dcf7\",\"#d5f0fc\"", "\"#93aebf\",\"#b7cbd4\",\"#d3dcd2\""],
  ["\"#24405f\",\"#31567e\",\"#406c99\"", "\"#2c3a4a\",\"#3d4f63\",\"#54687c\""],
  ["\"#4a7fb5\",\"#6ea3d4\",\"#9cc8ec\"", "\"#71879c\",\"#8ba2b2\",\"#a9bfc4\""]
];
for (const pair of MATTE_PALETTE) replaceOnce("matte palette " + pair[0], pair[0], pair[1]);

replaceOnce("flood water matte 1", "grad.addColorStop(0, \"rgba(140,208,255,0.82)\")", "grad.addColorStop(0, \"rgba(158,182,198,0.8)\")");
replaceOnce("flood water matte 2", "grad.addColorStop(0.12, \"rgba(58,140,230,0.72)\")", "grad.addColorStop(0.12, \"rgba(84,118,144,0.7)\")");
replaceOnce("flood water matte 3", "grad.addColorStop(0.55, \"rgba(22,72,160,0.8)\")", "grad.addColorStop(0.55, \"rgba(44,70,98,0.8)\")");
replaceOnce("flood water matte 4", "grad.addColorStop(1, \"rgba(8,26,74,0.92)\")", "grad.addColorStop(1, \"rgba(18,30,46,0.92)\")");
replaceOnce("flood surface matte", "t.strokeStyle = \"rgba(228,246,255,0.9)\"", "t.strokeStyle = \"rgba(214,226,232,0.75)\"");
replaceOnce("water pressure tick", "this.updateThermites(t),this.updateReactions(t);let a=this.tornadoes.length>0", "this.updateThermites(t),this.updateReactions(t),this.updateWaterPressure(t);let a=this.tornadoes.length>0");
replaceOnce("pressure crack draw", "t.fillRect(-l,-i,a.width,5)),this.dfBlockDamage(t,a,l,i,e),t.restore()}", "t.fillRect(-l,-i,a.width,5)),a._dfPressure>.16&&(t.strokeStyle=\"rgba(16,13,18,\"+Math.min(.6,a._dfPressure*.62).toFixed(3)+\")\",t.lineWidth=1.3,t.beginPath(),t.moveTo(-l*.62,-i*.72),t.lineTo(-l*.18,-i*.18),t.lineTo(l*.16,i*.12),t.lineTo(l*.5,i*.58),a._dfPressure>.48&&t.lineTo(l*.78,i*.82),t.stroke(),a._dfPressure>.42&&(t.beginPath(),t.moveTo(l*.44,-i*.8),t.lineTo(l*.08,-i*.24),t.lineTo(-l*.24,i*.28),t.stroke()),a._dfPressure>.62&&(t.beginPath(),t.moveTo(-l*.8,i*.1),t.lineTo(-l*.3,i*.34),t.lineTo(l*.05,i*.2),t.stroke())),this.dfBlockDamage(t,a,l,i,e),t.restore()}");

const WATER_PRESSURE_METHOD = `
updateWaterPressure(t) {
  this._wpClock = (this._wpClock || 0) + t;
  if (this._wpClock < 0.07) return;
  let dt = Math.min(0.2, this._wpClock);
  this._wpClock = 0;
  let world = this.world;
  let floods = this.floodLevels || [];
  if (!world || !world.blocks || !floods.length) return;
  let alive = function (b) { return b && b.body && (!world.bodyToBlock || world.bodyToBlock.get(b.body.id) === b); };
  let snapshot = world.blocks.slice();
  for (let b of snapshot) {
    if (b._dfPressure > 0) b._dfPressure = Math.max(0, b._dfPressure - dt * 0.4);
  }
  let rooms = new Map();
  for (let b of snapshot) {
    if (!alive(b) || b.isDebris || !(b.buildingId > 0)) continue;
    let key = b.buildingId + ":" + b.floorIndex;
    let room = rooms.get(key);
    if (!room) {
      room = { walls: [], slab: null };
      rooms.set(key, room);
    }
    if (b.role === "beam" || b.role === "roof") {
      if (b.role === "roof" || !room.slab) room.slab = b;
    } else {
      room.walls.push(b);
    }
  }
  let fxBudget = Math.round(14 * Math.max(0.35, Math.min(1, this.particles.qualityScale || 1)));
  let fxUsed = 0;
  let leakDrop = (x, y, dirX, power) => {
    if (fxUsed >= fxBudget) return;
    fxUsed++;
    this.particles.spawn({
      kind: "spark", x: x, y: y,
      vx: dirX * (60 + Math.random() * 130) * power, vy: 30 + Math.random() * 90,
      size: 2 + Math.random() * 1.6, endSize: 0.6, life: 0.32 + Math.random() * 0.2,
      color: "#d7e6ee", alpha: 0.9, gravity: 620, drag: 0.98
    });
  };
  let popupCd = (slab) => { return (slab._dfPopCd || 0) <= 0; };
  for (let room of rooms.values()) {
    let slab = room.slab;
    let walls = room.walls;
    if (!slab || walls.length < 2 || !alive(slab)) continue;
    let leftWall = walls[0], rightWall = walls[0];
    for (let w of walls) {
      if (w.body.position.x < leftWall.body.position.x) leftWall = w;
      if (w.body.position.x > rightWall.body.position.x) rightWall = w;
    }
    if (leftWall === rightWall) continue;
    let lp = leftWall.body.position, rp = rightWall.body.position, sp = slab.body.position;
    let innerL = lp.x;
    let innerR = rp.x;
    let roomWidth = innerR - innerL;
    if (roomWidth < 30 || roomWidth > 280) continue;
    let roomBottom = Math.max(lp.y + leftWall.height * 0.5, rp.y + rightWall.height * 0.5);
    let roomTop = sp.y + slab.height * 0.5;
    let height = roomBottom - roomTop;
    if (height < 18 || height > 95) continue;
    if (slab.width < (rp.x + rightWall.width * 0.5 - (lp.x - leftWall.width * 0.5)) * 0.55) continue;
    let intact = function (b) {
      if (!alive(b)) return false;
      let ix = b.initX !== undefined ? b.initX : b.body.position.x;
      let iy = b.initY !== undefined ? b.initY : b.body.position.y;
      let dx = b.body.position.x - ix, dy = b.body.position.y - iy;
      return dx * dx + dy * dy < 4096 && Math.abs(b.body.angle || 0) < 0.34;
    };
    if (!intact(leftWall) || !intact(rightWall) || !intact(slab)) continue;
    if (leftWall.hp < leftWall.maxHp * 0.08 || rightWall.hp < rightWall.maxHp * 0.08) continue;
    if (slab.hp < slab.maxHp * 0.15) continue;
    let pool = null, frac = 0;
    for (let p of floods) {
      if (p.level < 6) continue;
      let surface = 776 - p.level;
      let half = 120 + p.level;
      if (surface > roomBottom - 4) continue;
      if (p.x + half < innerL + 14 || p.x - half > innerR - 14) continue;
      let f = Math.max(0, Math.min(1.4, (roomBottom - surface) / height));
      if (f > frac) { frac = f; pool = p; }
    }
    let weak = Math.min(1, slab._dfRoomWeak || 0);
    if (!pool) {
      slab._dfRoomPressure = Math.max(0, (slab._dfRoomPressure || 0) - dt * 0.3);
      continue;
    }
    let cap = 0.3 + 0.95 * frac;
    let rate = (0.05 + 0.13 * frac) * (pool.hold > 0 ? 1.55 : 1) * (1 + weak * 0.8);
    let pressure = slab._dfRoomPressure || 0;
    if (cap > pressure) pressure = Math.min(cap, pressure + rate * dt);
    else pressure = Math.max(cap, pressure - dt * 0.3);
    slab._dfRoomPressure = pressure;
    slab._dfPopCd = Math.max(0, (slab._dfPopCd || 0) - dt);
    leftWall._dfPressure = Math.max(leftWall._dfPressure || 0, pressure);
    rightWall._dfPressure = Math.max(rightWall._dfPressure || 0, pressure);
    slab._dfPressure = Math.max(slab._dfPressure || 0, pressure * 0.85);
    if (pressure < 0.15) slab._dfLeakPop = false;
    if (pressure > 0.34 && !slab._dfLeakPop) {
      slab._dfLeakPop = true;
      if (popupCd(slab)) {
        slab._dfPopCd = 2.2;
        this.particles.addPopup((innerL + innerR) * 0.5, Math.max(110, roomTop - 34), "LEAK!", "#ecdcbd", 0.95);
      }
    }
    if (pressure > 0.32) {
      let live = (pressure - 0.32) * 2.2;
      if (Math.random() < dt * 7 * live) leakDrop(lp.x - leftWall.width * 0.5, lp.y + leftWall.height * 0.32, -1, 0.6 + pressure * 0.6);
      if (Math.random() < dt * 7 * live) leakDrop(rp.x + rightWall.width * 0.5, rp.y + rightWall.height * 0.32, 1, 0.6 + pressure * 0.6);
      if (pressure > 0.55 && Math.random() < dt * 5 * live) leakDrop(sp.x - slab.width * 0.32, roomTop + 2, -0.4, 0.5 + pressure * 0.5);
    }
    if (slab._dfJetT > 0) {
      slab._dfJetT -= dt;
      leakDrop(slab._dfJetX || 0, slab._dfJetY || 0, slab._dfJetDir || 1, 1.1);
      if (Math.random() < 0.5) leakDrop(slab._dfJetX || 0, slab._dfJetY || 0, slab._dfJetDir || 1, 0.9);
    }
    if (pressure > 0.5) {
      let strain = Math.min(1, (pressure - 0.5) * 2);
      let crackDps = function (b) {
        let base = b.material === "glass" ? 30 : b.material === "fuel" ? 16 : b.material === "concrete" ? 10 : 5;
        return base * strain * dt;
      };
      let weakest = null, weakestFrac = 9;
      for (let w of [leftWall, rightWall]) {
        let fr = (w.hp / Math.max(1, w.maxHp)) * (w.material === "glass" ? 0.55 : w.material === "steel" ? 1.6 : 1);
        if (fr < weakestFrac) { weakestFrac = fr; weakest = w; }
      }
      if (weakest && alive(weakest)) world.damageBlock(weakest, crackDps(weakest), weakest.body.position.x, weakest.body.position.y, false);
      if (alive(slab)) world.damageBlock(slab, crackDps(slab) * 0.6, sp.x, roomTop + 4, false);
      if (typeof O !== "undefined" && O.default && O.default.Body && O.default.Sleeping) {
        let pushT = dt * 60;
        O.default.Sleeping.set(leftWall.body, false);
        O.default.Body.applyForce(leftWall.body, lp, { x: -0.009 * pressure * pushT * leftWall.body.mass, y: 0 });
        O.default.Sleeping.set(rightWall.body, false);
        O.default.Body.applyForce(rightWall.body, rp, { x: 0.009 * pressure * pushT * rightWall.body.mass, y: 0 });
        O.default.Sleeping.set(slab.body, false);
        O.default.Body.applyForce(slab.body, sp, { x: 0, y: -0.005 * pressure * pushT * slab.body.mass });
      }
      if (Math.random() < dt * 2.2 && this.particles.emitShards) {
        let bw = Math.random() < 0.5 ? leftWall : rightWall;
        this.particles.emitShards(bw.body.position.x, bw.body.position.y, "#8d7760", 3, false);
      }
    }
    let minWallFrac = Math.min(leftWall.hp / Math.max(1, leftWall.maxHp), rightWall.hp / Math.max(1, rightWall.maxHp));
    let breachAt = 1.02 - 0.38 * weak - 0.16 * Math.max(0, 1 - Math.min(1, Math.max(0, minWallFrac)));
    if (pressure >= breachAt) {
      let resOf = function (w) { return (w.hp / Math.max(1, w.maxHp)) * (w.material === "glass" ? 0.55 : w.material === "steel" ? 1.6 : 1); };
      let victim = resOf(leftWall) <= resOf(rightWall) ? leftWall : rightWall;
      let vp = victim.body.position;
      let dir = victim === leftWall ? -1 : 1;
      let breachY = Math.max(roomTop + 8, Math.min(vp.y + victim.height * 0.25, roomBottom - 6));
      let factor = victim.material === "glass" ? 0.66 : victim.material === "steel" ? 1.3 : victim.material === "fuel" ? 0.95 : 0.8;
      world.damageBlock(victim, victim.maxHp * factor, vp.x - dir * victim.width * 0.5, breachY, false);
      victim._dfPressure = 1;
      if (world.applyBlast) world.applyBlast({ x: vp.x, y: breachY, radius: 92, force: 22, damage: 12, shake: 3.5, hitStop: 0, color: "#d7e6ee" });
      if (world.addShake) world.addShake(5);
      for (let i = 0; i < 9; i++) leakDrop(vp.x + dir * victim.width * 0.5, breachY + (Math.random() - 0.5) * 18, dir, 1.5);
      slab._dfJetT = 1.4;
      slab._dfJetX = vp.x + dir * victim.width * 0.5;
      slab._dfJetY = breachY;
      slab._dfJetDir = dir;
      slab._dfRoomWeak = Math.min(1, weak + 0.45);
      slab._dfRoomPressure = 0.18;
      pool.level = Math.max(0, pool.level - height * 0.55 - 26);
      slab._dfPopCd = 1.6;
      this.particles.addPopup(vp.x + dir * 30, Math.max(110, breachY - 44), "WALL BURST!", "#f2e7cf", 1.05);
    }
  }
}
`;
insertBefore("water pressure method", "updateReactions(t) {", WATER_PRESSURE_METHOD);

/* ================================================================== */
/* 12. WEAPON FEEL REWORK + PRESSURE V2 + NO-GRIND SANDBOX             */
/*                                                                     */
/* - All weapons unlocked from the start: sandbox means sandbox.     */
/*   Banned/only-weapon challenge rules still apply.                 */
/* - Inferno becomes the Blowtorch: renamed def, new icon, and a     */
/*   roaring cone jet of flame + spark core over the ignition.       */
/* - EMP actually reads as an EMP: a dome ring, twelve radiating     */
/*   arc bolts, and street lamps in the radius blown dark.           */
/* - Seismic shockwave rolls along the ground: dust fronts in both   */
/*   directions plus kicked grit, on top of the existing rings.      */
/* - Flood gate spills at its edges while held.                      */
/* - Fix-It Wand relieves room pressure (repairing a wall seals      */
/*   and vents strain).                                              */
/* - Water pressure v2: faster build, CRACKING! warning stage,       */
/*   leak outflow, and pairing modifiers — steam from lava in the    */
/*   room, ice seals (higher cap, shattering breach), acid-eroded    */
/*   seals, blast-damaged walls burst easier, tsunamis can also      */
/*   pressurize a room they swallow. Damaged walls vent (cap falls   */
/*   with wall HP) so shallow water seeps instead of bursting.       */
/* ================================================================== */
console.log("[12] weapon feel rework + pressure v2 + no-grind sandbox");

replaceOnce("unlock all weapons", "p=!g&&(d||t.mode!==\"unlock\"||t.unlockedWeapons.includes(c))", "p=!g");
replaceOnce("blowtorch def name", "name:\"Fire / Inferno\",shortName:\"Fire\"", "name:\"Blowtorch\",shortName:\"Torch\"");
replaceOnce("blowtorch accent", "accent:\"#ff5233\"", "accent:\"#c47b58\"");
replaceOnce("blowtorch def desc", "description:\"Click & drag to ignite real spreading fire\"", "description:\"Hold & sweep a roaring torch jet\"");
insertBefore("blowtorch icon", "function Wt(t,a,e){", "je.inferno='" + "<svg viewBox=\"0 0 32 32\" xmlns=\"http://www.w3.org/2000/svg\"><rect x=\"2.4\" y=\"17.4\" width=\"15.4\" height=\"5.4\" rx=\"2.2\" transform=\"rotate(28 10 20)\" fill=\"#5d4a38\"/><rect x=\"4\" y=\"18.6\" width=\"10\" height=\"2\" rx=\"1\" transform=\"rotate(28 10 20)\" fill=\"#7a6350\"/><path d=\"M16.4 9.4l2.2 3.8-1 6.2h-3.4l-1-6.2z\" fill=\"#8f8a80\"/><path d=\"M15.4 13.2h2.4l.6 4h-3.6z\" fill=\"#b8b2a4\"/><path d=\"M16 1.2c2.6 2.6 3.8 5 4.4 7.2.5 2 .3 3.8-.8 5.2-.9 1.1-2.2 1.7-3.6 1.7s-2.7-.6-3.6-1.7c-1.1-1.4-1.3-3.2-.8-5.2.6-2.2 1.8-4.6 4.4-7.2z\" fill=\"#e08a4c\"/><path d=\"M16 5c1.6 1.7 2.4 3.2 2.8 4.6.4 1.4.2 2.7-.6 3.7-.6.8-1.4 1.1-2.2 1.1s-1.6-.3-2.2-1.1c-.8-1-1-2.3-.6-3.7C13.6 8.2 14.4 6.7 16 5z\" fill=\"#f2c14e\"/><path d=\"M16 8.6c.8.9 1.2 1.7 1.4 2.5.2.8.1 1.5-.3 2-.3.4-.7.6-1.1.6s-.8-.2-1.1-.6c-.4-.5-.5-1.2-.3-2 .2-.8.6-1.6 1.4-2.5z\" fill=\"#fff3d6\"/></svg>" + "';");
replaceOnce("blowtorch cone jet", "paintFire(t,a){let e=58*Math.min(2.2,Math.max(.5,this.blastMultiplier));", "paintFire(t,a){let e=58*Math.min(2.2,Math.max(.5,this.blastMultiplier));for(let ni=0;ni<3;ni++)this.particles.spawn({kind:\"fire\",x:t+(Math.random()-.5)*10,y:a+(Math.random()-.5)*8,vx:(Math.random()-.5)*190,vy:(Math.random()-.3)*120,size:9+Math.random()*9,endSize:3,life:.28+Math.random()*.18,color:Math.random()>.4?\"#ff8438\":\"#ffd23d\",alpha:.95,gravity:-30,drag:.94});Math.random()<.5&&this.particles.spawn({kind:\"spark\",x:t,y:a,vx:(Math.random()-.5)*260,vy:(Math.random()-.5)*200,size:2.2,endSize:.5,life:.22,color:\"#fff3c4\",gravity:120,drag:.97});");
replaceOnce("emp radiating arcs + lamp fry", "for (let craft of this.world.crafts) {", "  for (let i = 0; i < 12; i++) {\n    let ang = (i / 12) * Math.PI * 2 + Math.random() * 0.4;\n    let dist = radius * (0.45 + Math.random() * 0.4);\n    let ex = x + Math.cos(ang) * dist, ey = y + Math.sin(ang) * dist * 0.7;\n    let pts = [{ x: x, y: y }];\n    for (let k = 1; k <= 3; k++) { let f = k / 4; pts.push({ x: x + (ex - x) * f + (Math.random() - 0.5) * 34, y: y + (ey - y) * f + (Math.random() - 0.5) * 34 }); }\n    pts.push({ x: ex, y: ey });\n    this.bolts.push({ points: pts, branches: [], age: 0, life: 0.22 + Math.random() * 0.12 });\n  }\n  this.particles.emitShockwave(x, y, radius * 0.85, \"#bfe2f2\", 0.4, 10, 0.12);\n  for (let lamp of this.world.lamps || []) {\n    if (!lamp.lit || lamp.fallen) continue;\n    if (Math.hypot(lamp.x - x, lamp.y - 758) < radius) { lamp.lit = false; lamp.hp = Math.max(0, (lamp.hp || 26) - 30); }\n  }\nfor (let craft of this.world.crafts) {");
replaceOnce("seismic ground roll", "for (let i = 0; i < 14; i++) {", "  for (let i = 0; i < 26; i++) {\n    let dirS = i % 2 === 0 ? 1 : -1;\n    let distS = 30 + (i / 26) * reach * 0.75;\n    this.particles.spawn({ kind: \"dust\", x: x + dirS * distS, y: 772 - Math.random() * 8, vx: dirS * (120 + Math.random() * 220), vy: -30 - Math.random() * 90, size: 14 + Math.random() * 14, endSize: 44 + Math.random() * 30, life: 0.6 + Math.random() * 0.5, color: Math.random() < 0.5 ? \"#6b5a4a\" : \"#54453a\", alpha: 0.55, gravity: 60, drag: 0.95 });\n  }\n  for (let i = 0; i < 10; i++) {\n    let dirS = Math.random() < 0.5 ? -1 : 1;\n    this.particles.spawn({ kind: \"spark\", x: x + dirS * Math.random() * reach * 0.4, y: 770, vx: dirS * (60 + Math.random() * 160), vy: -140 - Math.random() * 160, size: 2.4, endSize: 0.6, life: 0.3 + Math.random() * 0.25, color: \"#d8c9a8\", gravity: 620, drag: 0.98 });\n  }\nfor (let i = 0; i < 14; i++) {");
replaceOnce("flood gate edge drips", "if (Math.random() < t * 16) {", "    if (pool.hold > 0 && Math.random() < t * 22) {\n      let edge = Math.random() < 0.5 ? left : right;\n      this.particles.spawn({ kind: \"spark\", x: edge + (Math.random() - 0.5) * 14, y: surface + 6, vx: (Math.random() - 0.5) * 30, vy: 60 + Math.random() * 80, size: 2.2, endSize: 0.6, life: 0.3, color: \"#cfe0ea\", alpha: 0.8, gravity: 520, drag: 0.98 });\n    }\nif (Math.random() < t * 16) {");
replaceOnce("repair relieves pressure", "b._dfWet = Math.max(b._dfWet || 0, wasHot ? 2.2 : 1.6);", "b._dfWet = Math.max(b._dfWet || 0, wasHot ? 2.2 : 1.6);\n    b._dfPressure = 0;");

replaceOnce("pressure v2 lava/wave sources", "let floods = this.floodLevels || [];\n  if (!world || !world.blocks || !floods.length) return;", "let floods = this.floodLevels || [];\n  let lavas = this.lavaPools || [];\n  let waves = this.tsunamis || [];\n  if (!world || !world.blocks || (!floods.length && !waves.length)) return;");
replaceOnce("pressure v2 fx budget", "let fxBudget = Math.round(14 *", "let fxBudget = Math.round(22 *");
replaceOnce("pressure v2 tsunami fallback", "    let weak = Math.min(1, slab._dfRoomWeak || 0);", "    if (!pool) {\n      for (let wave of waves) {\n        if (776 - (wave.height || 180) > roomBottom) continue;\n        if (Math.abs(wave.x - (innerL + innerR) * 0.5) < wave.width * 0.6 + roomWidth * 0.5) { pool = { level: 60, hold: 0.5, x: wave.x }; frac = Math.max(frac, 0.85); break; }\n      }\n    }\n" + "    let weak = Math.min(1, slab._dfRoomWeak || 0);");
replaceOnce("pressure v2 cap and rate", "    let cap = 0.3 + 0.95 * frac;\n    let rate = (0.05 + 0.13 * frac) * (pool.hold > 0 ? 1.55 : 1) * (1 + weak * 0.8);", "    let frozenSeal = Math.min(leftWall.frozen || 0, rightWall.frozen || 0);\n    let acidSeal = Math.min(leftWall._dfAcid || 0, rightWall._dfAcid || 0);\n    let steamBoost = 0;\n    if (pool.level >= 6) {\n      for (let lv of lavas) {\n        if (lv.temp > 0.15 && Math.abs(lv.x - (innerL + innerR) * 0.5) < roomWidth * 0.7 + lv.w * 0.6) { steamBoost = 0.45; break; }\n      }\n    }\n    let minWallFrac0 = Math.min(leftWall.hp / Math.max(1, leftWall.maxHp), rightWall.hp / Math.max(1, rightWall.maxHp));\n    let cap = (0.3 + 0.95 * Math.min(1.4, frac + steamBoost)) * (0.7 + 0.3 * Math.min(1, Math.max(0, minWallFrac0))) + frozenSeal * 0.3;\n    let rate = (0.08 + 0.16 * Math.min(1.4, frac + steamBoost)) * (pool.hold > 0 ? 1.55 : 1) * (1 + weak * 0.8);");
replaceOnce("pressure v2 cracking stage", "    if (pressure > 0.32) {", "    if (pressure > 0.6 && !slab._dfCrackPop) {\n      slab._dfCrackPop = true;\n      if (popupCd(slab)) { slab._dfPopCd = 2; this.particles.addPopup((innerL + innerR) * 0.5, Math.max(110, roomTop - 34), \"CRACKING!\", \"#e8cf9e\", 1); }\n    }\n    if (pressure < 0.3) slab._dfCrackPop = false;\n    if (pressure > 0.6 && pool.level >= 6) pool.level = Math.max(0, pool.level - dt * 7 * pressure);\n    if (pressure > 0.32) {");
replaceOnce("pressure v2 breach threshold", "let breachAt = 1.02 - 0.38 * weak - 0.16 * Math.max(0, 1 - Math.min(1, Math.max(0, minWallFrac)));", "let breachAt = 1.0 - 0.38 * weak - 0.22 * Math.max(0, 1 - Math.min(1, Math.max(0, minWallFrac))) - 0.22 * acidSeal;");
replaceOnce("pressure v2 frozen breach", "let factor = victim.material === \"glass\" ? 0.66 : victim.material === \"steel\" ? 1.3 : victim.material === \"fuel\" ? 0.95 : 0.8;", "let factor = victim.material === \"glass\" ? 0.66 : victim.material === \"steel\" ? 1.3 : victim.material === \"fuel\" ? 0.95 : 0.8;\n      factor *= 1 + frozenSeal * 0.5;");



/* ================================================================== */
/* WRITE + VERIFY                                                      */
/* ================================================================== */
const tmpCheck = path.join(__dirname, "_check.mjs");
fs.writeFileSync(tmpCheck, c, "utf8");
try {
  execFileSync(process.execPath, ["--check", tmpCheck], { stdio: "pipe" });
} catch (err) {
  console.error("Syntax check FAILED - bundle not written (candidate kept at tools/_check.mjs).");
  const msg = String(err.stderr || err.message);
  console.error(msg.slice(0, 600) + "\n...\n" + msg.slice(-600));
  process.exit(1);
}
fs.unlinkSync(tmpCheck);

// Minify (whitespace + safe syntax transforms only; identifiers untouched so
// no runtime string lookups can break). The upstream bundle is already
// minified — this mainly compresses our injected, readable methods.
let OUT_CODE = c;
try {
  const esbuild = require("esbuild");
  OUT_CODE = esbuild.transformSync(c, {
    loader: "js",
    minifyWhitespace: true,
    minifySyntax: true,
    minifyIdentifiers: false
  }).code;
} catch (err) {
  if (err && err.code === "MODULE_NOT_FOUND") {
    console.error("esbuild missing — run `npm install` before building.");
    process.exit(1);
  }
  throw err;
}

if (process.argv.includes("--check")) {
  const committed = fs.existsSync(OUT) ? fs.readFileSync(OUT, "utf8") : null;
  if (committed !== OUT_CODE) {
    console.error(`[check] DRIFT: ${path.relative(ROOT, OUT)} does not match a fresh rebuild (${applied} patches).`);
    console.error("[check] Run `node tools/build-bundle.js` and commit the rebuilt bundle.");
    process.exit(1);
  }
  console.log(`[check] OK: committed bundle matches fresh rebuild (${applied} patches, ${Buffer.byteLength(OUT_CODE, "utf8")} bytes).`);
  process.exit(0);
}

fs.writeFileSync(OUT, OUT_CODE, "utf8");
console.log(`Applied ${applied} patches.`);
console.log(`Wrote ${path.relative(ROOT, OUT)} (${Buffer.byteLength(OUT_CODE, "utf8")} bytes minified from ${Buffer.byteLength(c, "utf8")} unminified; original was ${originalLength} chars).`);

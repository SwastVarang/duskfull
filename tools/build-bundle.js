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
function insertAfter(label, find, text) {
  replaceOnce(label, find, find + text);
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
      let base = b.material === "steel" ? 102 : b.material === "concrete" ? 62 : 42;
      b.heat = Math.min(1, b.heat + 3 * t);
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
    if (b.material === "steel") this.world.damageBlock(b, (b.maxHp * 0.3 + 16) * falloff * power, x, y, false);
    else if (b.material === "glass") this.world.damageBlock(b, 36 * falloff * power, x, y, false);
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
    concrete: [["#3a324e", "#ffb489"], ["#463c5e", "#ffc39a"], ["#302a44", "#f0a578"]],
    steel: [["#2c3348", "#ffc27a"], ["#363e58", "#ffd093"], ["#242a3d", "#f2b06a"]],
    glass: [["#35628a", "#b4eeff"], ["#2c5375", "#a2e4ff"], ["#3f6f97", "#c4f4ff"]],
    fuel: [["#7d3242", "#ff9b70"], ["#6e2b39", "#ff8f60"], ["#8a3a4a", "#ffa67e"]]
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

if (process.argv.includes("--check")) {
  const committed = fs.existsSync(OUT) ? fs.readFileSync(OUT, "utf8") : null;
  if (committed !== c) {
    console.error(`[check] DRIFT: ${path.relative(ROOT, OUT)} does not match a fresh rebuild (${applied} patches).`);
    console.error("[check] Run `node tools/build-bundle.js` and commit the rebuilt bundle.");
    process.exit(1);
  }
  console.log(`[check] OK: committed bundle matches fresh rebuild (${applied} patches, ${Buffer.byteLength(c, "utf8")} bytes).`);
  process.exit(0);
}

fs.writeFileSync(OUT, c, "utf8");
console.log(`Applied ${applied} patches.`);
console.log(`Wrote ${path.relative(ROOT, OUT)} (${Buffer.byteLength(c, "utf8")} bytes, ${c.length - originalLength} chars over original).`);

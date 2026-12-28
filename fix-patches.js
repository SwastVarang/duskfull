// DUSKFALL Remaining Bundle Patches (fixing failures)
const fs = require('fs');
const path = require('path');

const fp = path.join(__dirname, 'assets', 'index-4934a88.js');
let c = fs.readFileSync(fp, 'utf8');

function ins(anchor, text, dir = 'before') {
  const i = c.indexOf(anchor);
  if (i === -1) { console.log('  FAIL: ' + anchor.slice(0,70)); return false; }
  c = dir === 'before' ? c.slice(0,i)+text+c.slice(i) : c.slice(0,i+anchor.length)+text+c.slice(i+anchor.length);
  return true;
}

let p = 0;

// Fix 1: Add floodLevels to Se constructor
console.log('1. floodLevels field...');
if (ins('L(this,"projectiles",[]),L(this,"dynamites"', 'L(this,"projectiles",[]),L(this,"floodLevels",[]),L(this,"dynamites"')) p++;

// Fix 2: Add flood update to lavaPools forEach
console.log('2. Flood physics...');
// The actual code starts with: this.lavaPools.forEach((t
const lavaIdx = c.indexOf('this.lavaPools.forEach((t');
if (lavaIdx >= 0) {
  const context = c.substring(lavaIdx, lavaIdx+100);
  console.log('  Found:', JSON.stringify(context));
}
// Insert flood update before lavaPools forEach
if (ins('this.lavaPools.forEach((t',
  'for(let t of this.floodLevels)t.level<t.maxLevel&&(t.level=Math.min(t.maxLevel,t.level+t.rate*a));for(let t of this.floodLevels)for(let o of this.lavaPools){let e=Math.abs(t.targetX-o.x);if(e<t.maxLevel+t.rate*2&&t.level>0&&o.level>0){let r=(t.targetX+o.x)*.5,l=764-Math.min(t.level,o.level);if(o.temp>1.5){o.level=Math.max(0,o.level-a*28),t.level=Math.max(0,t.level-a*15),this.particles.emitShockwave(r,l,70,"#ff9944",.3,5,.12),this.particles.addPopup(r,l-20,"STEAM!","#ffffff",.9)}else{o.level=Math.max(0,o.level-a*8),t.level=Math.min(t.maxLevel,t.level+a*22),o.temp=Math.min(.8,o.temp+a*.5)}for(let n=0;n<6;n++)this.particles.spawn({kind:"smoke",x:r+(Math.random()-.5)*50,y:l+(Math.random()-.5)*20,vx:(Math.random()-.5)*50,vy:-50-Math.random()*70,size:12+Math.random()*18,endSize:28+Math.random()*20,life:.8+Math.random()*.6,color:o.temp>1.5?"#4a3d52":"#3d4a5c",alpha:.42,gravity:-20,drag:.95})}}',
  'before')) p++;

// Fix 3: Flood pushes blocks
console.log('3. Flood block physics...');
// Find where to insert - after the flood update, before next physics
if (ins('this.lavaPools.forEach((t',
  'for(let t of this.floodLevels)if(t.level>10){let e=776-t.level;for(let o of this.world.blocks)o.body.position.y>e-15&&o.body.position.y<776&&Math.abs(o.body.position.x-t.targetX)<t.level+30&&(o.body.velocity.x+=(Math.random()-.5)*t.level*.06,o.body.velocity.y-=t.level*.015,o.material==="concrete"&&Math.random()<.02&&this.world.damageBlock(o,.3,t.targetX,e,!1))}',
  'before')) p++;

// Fix 4: Particle count (actual uses r?24:14 not r?20:12)
console.log('4. Particle counts...');
if (ins('Math.max(3,Math.round((r?24:14)*u*l)),h=Math.max(3,Math.round((r?20:11)*u*l)),n=Math.max(3,Math.round((r?',
  'Math.max(4,Math.round((r?28:18)*u*l)),h=Math.max(4,Math.round((r?24:13)*u*l)),n=Math.max(4,Math.round((r?')) p++;

// Fix 5: Enhanced shockwave drawing
console.log('5. Shockwave rendering...');
// The actual code: drawShockwaves(t,a){for(let e of a.shockwaves){if(!e.active)continue;let o=e.age/e.life,r=1-o;t.save(),t.globalAlpha=r,t.strokeStyle=e.color,t.lineWidth=Math.max(1.5,e.lineWidth*(1-o*.65))
if (ins('drawShockwaves(t,a){for(let e of a.shockwaves){if(!e.active)continue;let o=e.age/e.life,r=1-o;t.save(),t.globalAlpha=r,t.strokeStyle=e.color,t.lineWidth=Math.max(1.5,e.lineWidth*(1-o*.65))',
  'drawShockwaves(t,a){for(let e of a.shockwaves){if(!e.active)continue;let o=1-e.age/e.life;e.radius=6+(e.maxRadius-6)*o*o;t.save(),t.globalAlpha=o,t.strokeStyle=e.color,t.lineWidth=e.lineWidth*2.5,t.beginPath(),t.arc(e.x,e.y,e.radius,0,Math.PI*2),t.stroke(),t.globalAlpha=o*.65,t.strokeStyle="#ffffff",t.lineWidth=e.lineWidth,t.beginPath(),t.arc(e.x,e.y,e.radius*.9,0,Math.PI*2),t.stroke(),t.globalAlpha=o*.3,t.fillStyle=e.color,t.beginPath(),t.arc(e.x,e.y,e.radius,0,Math.PI*2),t.fill(),t.restore()}}')) p++;

// Fix 6: Fire glow in particle rendering
console.log('6. Fire glow...');
if (ins('e.kind===\\\"fire\\\"?t.drawImage(this.sprites.fire',
  'e.kind==="fire"?(t.globalAlpha=u*.28,t.globalCompositeOperation="lighter",t.drawImage(this.sprites.glowAmber,e.x-r*1.2,e.y-r*1.2,r*2.4,r*2.4),t.globalCompositeOperation="source-over",t.globalAlpha=u,t.drawImage(this.sprites.fire')) p++;

// Fix 7: Debris capacity
console.log('7. Debris capacity...');
if (ins('this.debrisQueue.length>=260', 'this.debrisQueue.length>=340')) p++;

// Fix 8: Default weapons
console.log('8. Default weapons...');
if (ins('oe=["missile","dynamite","cluster","lightning"],Ce=',
  'oe=["missile","dynamite","cluster","lightning","thermite","emp","shockwave","flood"],Ce=')) p++;

// Fix 9: Enhanced shockwave in emitShockwave
console.log('9. Enhanced shockwaves...');
if (ins('this.emitShockwave(e,o,280*this.blastMultiplier,"#ff9944",.55,14,.3)',
  'this.emitShockwave(e,o,350*this.blastMultiplier,"#ff9944",.6,18,.35)')) p++;

// Fix 10: Add drawFloods call
console.log('10. DrawFloods in render...');
if (ins('this.drawLavaPools(p,e),', 'this.drawLavaPools(p,e),this.drawFloods(p,e),')) p++;

fs.writeFileSync(fp, c, 'utf8');
console.log(`\nApplied ${p} additional patches`);
console.log('Final size:', c.length, 'bytes');
console.log('=== REMAINING PATCHES COMPLETE ===');

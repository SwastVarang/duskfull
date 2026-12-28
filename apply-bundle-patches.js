// DUSKFALL Bundle Patch Script
// Adds new weapons and enhancements to the minified bundle
const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'assets', 'index-4934a88.js');
let c = fs.readFileSync(filePath, 'utf8');

function patch(anchor, insert, direction) {
  const idx = c.indexOf(anchor);
  if (idx === -1) {
    console.log('  SKIP - anchor not found: ' + anchor.substring(0, 60));
    return false;
  }
  if (direction === 'before') {
    c = c.slice(0, idx) + insert + c.slice(idx);
  } else {
    c = c.slice(0, idx + anchor.length) + insert + c.slice(idx + anchor.length);
  }
  return true;
}

// ========================================
// PATCH 1: New weapon definitions
// ========================================
console.log('1. Adding new weapon definitions...');
patch(
  '],Pe=Object.fromEntries(dt.map',
  ',{id:"thermite",category:"elements",name:"Thermite Grenade",shortName:"Thermite",accent:"#ff4422",trigger:"target",unlockDollars:45e6,description:"Burns through steel at 2500\u00B0C"},{id:"emp",category:"scifi",name:"EMP Blast",shortName:"EMP",accent:"#ffdd44",trigger:"target",unlockDollars:38e7,description:"Disables electronics & scrambles aircraft"},{id:"shockwave",category:"elements",name:"Seismic Shockwave",shortName:"Shock",accent:"#ff8844",trigger:"target",unlockDollars:22e7,description:"Radial ground pulse shatters nearby blocks"},{id:"flood",category:"elements",name:"Flood Waters",shortName:"Flood",accent:"#4488ff",trigger:"hold",unlockDollars:35e7,description:"Rising water fills streets & interacts with lava"}',
  'before'
);

// ========================================
// PATCH 2: New weapon SVG icons
// ========================================
console.log('2. Adding SVG icons...');
patch(
  ';function Wt(t,a,e){let o=document.createElement(',
  'thermite:\'<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><path d="M14 8l-2 10h4l-2-10z" fill="#ff6622"/><path d="M10 22c0-6 3-10 6-10s6 4 6 10" fill="#ff4422"/><circle cx="16" cy="16" r="3" fill="#ffaa22"/><path d="M12 22l2-14h4l2 14h-8z" fill="#666"/></svg>\',emp:\'<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><circle cx="16" cy="16" r="12" fill="none" stroke="#ffdd44" stroke-width="2.5"/><circle cx="16" cy="16" r="7" fill="none" stroke="#ffaa22" stroke-width="2"/><circle cx="16" cy="16" r="3" fill="#ffff88"/><path d="M16 4v4M16 24v4M4 16h4M24 16h4" stroke="#ffdd44" stroke-width="2.5" stroke-linecap="round"/></svg>\',shockwave:\'<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><circle cx="16" cy="16" r="4" fill="#ff6622"/><circle cx="16" cy="16" r="8" fill="none" stroke="#ff8844" stroke-width="2.5"/><circle cx="16" cy="16" r="12" fill="none" stroke="#ffaa66" stroke-width="2" stroke-dasharray="3 3"/><path d="M8 16l-4 0M28 16l4 0M16 8v-4M16 28v4" stroke="#ff8844" stroke-width="2" stroke-linecap="round"/></svg>\',flood:\'<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><path d="M3 20c4-6 8-10 13-10s9 4 13 10H3z" fill="#2255cc"/><path d="M6 24c3-4 6-7 10-7s7 3 10 7H6z" fill="#4488ff" opacity=".7"/><path d="M16 10c2 3 4 5 4 8a4 4 0 0 1-8 0c0-3 2-5 4-8z" fill="#88bbff" opacity=".8"/></svg>\',',
  'before'
);

// ========================================
// PATCH 3: Trigger cases for new weapons
// ========================================
console.log('3. Adding trigger handlers...');
patch(
  'case"droneswarm":this.launchDroneSwarm(o,r)}}',
  'case"thermite":this.throwThermite(o,r);break;case"emp":this.fireEMP(o,r);break;case"shockwave":this.fireShockwave(o,r);break;case"flood":this.laser.active=!0,this.laser.kind="flood",this.laser.targetX=o,this.laser.targetY=r,this.paintFlood(o,r);break;',
  'before'
);

// ========================================
// PATCH 4: floodLevels field in Se constructor
// ========================================
console.log('4. Adding flood levels field...');
patch(
  'this.projectiles=[]',
  'this.projectiles=[],this.floodLevels=[]'
);

// ========================================
// PATCH 5: New weapon methods (insert before Ne class)
// ========================================
console.log('5. Adding weapon methods...');
const newMethods = `
throwThermite(t,a){this.audio.playExplosion(1.1);let e=Math.max(40,Math.min(764,t)),o=Math.max(40,Math.min(500,a));this.world.applyBlast({x:e,y:o,radius:130*this.blastMultiplier,force:95*this.blastMultiplier,damage:130*this.blastMultiplier,shake:12,hitStop:.025,color:"#ff4422",isElectric:!0}),this.projectiles.push({kind:"thermite",x:e,y:o,targetX:e,targetY:o,age:0,life:3.5,radius:55});for(let r=0;r<20;r++)this.particles.spawn({kind:"fire",x:e+(Math.random()-.5)*40,y:o+(Math.random()-.5)*40,vx:(Math.random()-.5)*180,vy:-80-Math.random()*140,size:10+Math.random()*16,endSize:4,life:1.2+Math.random()*1.5,color:Math.random()>.5?"#ff6622":"#ffaa22",gravity:-60,drag:.96})}fireEMP(t,a){this.audio.playLightning();let e=Math.max(40,Math.min(764,t)),o=Math.max(40,Math.min(500,a));this.world.addShake(8);let r=350*Math.min(2,this.blastMultiplier);this.particles.emitShockwave(e,o,r,"#ffdd44",.5,6,.15);for(let l of this.world.blocks)Math.hypot(l.body.position.x-e,l.body.position.y-o)<r&&(O.default.Sleeping.set(l.body,!1),l.material==="steel"&&this.world.damageBlock(l,l.maxHp*.5,e,o,!1),this.particles.spawn({kind:"spark",x:l.body.position.x,y:l.body.position.y,vx:(Math.random()-.5)*300,vy:(Math.random()-.5)*300,size:2,life:.4+Math.random()*.3,color:Math.random()>.5?"#ffee88":"#ffdd44",gravity:0,drag:.98}));this.particles.addPopup(e,o-30,"EMP!","#ffdd44",1.2);for(let l of this.world.crafts)l.alive&&l.state==="flying"&&Math.hypot(l.x-e,l.y-o)<r&&(l.hp-=l.maxHp*.6,l.state="spiraling",l.vy=-55,l.rotVel=(l.dir>0?1:-1)*3)}fireShockwave(t,a){this.audio.playExplosion(1.3);let e=Math.max(40,Math.min(764,t)),o=Math.max(40,Math.min(400,a));this.world.applyBlast({x:e,y:o,radius:200*this.blastMultiplier,force:200*this.blastMultiplier,damage:95*this.blastMultiplier,shake:22,hitStop:.04,color:"#ff8844",isBig:!0,isDeep:!0}),this.particles.emitShockwave(e,o,280*this.blastMultiplier,"#ff9944",.55,14,.3);for(let r=0;r<35;r++)this.particles.spawn({kind:"dust",x:e+(Math.random()-.5)*60,y:o+(Math.random()-.5)*60,vx:(Math.random()-.5)*260,vy:-100-Math.random()*180,size:15+Math.random()*25,endSize:50+Math.random()*40,life:.6+Math.random()*.8,color:["#5c4e61","#3d3345","#4a3d52"][Math.random()*3|0],alpha:.5,gravity:80,drag:.94})}paintFlood(t,a){let e=this.floodLevels.find(o=>o.targetY===Math.round(a));if(!e){e={targetX:t,targetY:Math.round(a),level:0,maxLevel:280+Math.random()*200,rate:35+Math.random()*25,expandRate:45+Math.random()*30},this.floodLevels.push(e),this.particles.addPopup(t,a-30,"FLOOD!","#4488ff",1.1)}}drawFloods(t,a){for(let e of a.floodLevels)if(e.level>.5){let o=776-e.level;t.save(),t.fillStyle="#0e1b40",t.beginPath(),t.moveTo(0,776),t.lineTo(e.targetX-e.maxLevel,o+40),t.lineTo(e.targetX+e.maxLevel,o+40),t.lineTo(H,776),t.closePath(),t.fill(),t.fillStyle="#1a3c70",t.beginPath(),t.moveTo(0,776),t.lineTo(e.targetX-e.maxLevel*.8,o+20),t.lineTo(e.targetX+e.maxLevel*.8,o+20),t.lineTo(H,776),t.closePath(),t.fill(),t.fillStyle="#2a5a9e",t.beginPath(),t.moveTo(0,776),t.lineTo(e.targetX-e.maxLevel*.6,o+5),t.lineTo(e.targetX+e.maxLevel*.6,o+5),t.lineTo(H,776),t.closePath(),t.fill(),t.restore()}}`;

patch(',Ne=class', newMethods, 'before');

// ========================================
// PATCH 6: Add flood to render call
// ========================================
console.log('6. Patching render pipeline...');
patch('this.drawLavaPools(p,e),', 'this.drawLavaPools(p,e),this.drawFloods(p,e),');

// ========================================
// PATCH 7: Add flood physics to lavaPools update
// ========================================
patch('this.lavaPools.forEach((t', 'for(let t of this.floodLevels)t.level<t.maxLevel&&(t.level=Math.min(t.maxLevel,t.level+t.rate*a));for(let t of this.floodLevels)for(let o of this.lavaPools){let e=Math.abs(t.targetX-o.x);if(e<t.maxLevel+t.rate*2&&t.level>0&&o.level>0){let r=(t.targetX+o.x)*.5,l=764-Math.min(t.level,o.level);if(o.temp>1.5){o.level=Math.max(0,o.level-a*28),t.level=Math.max(0,t.level-a*15),this.particles.emitShockwave(r,l,70,"#ff9944",.3,5,.12),this.particles.addPopup(r,l-20,"STEAM!","#ffffff",.9)}else{o.level=Math.max(0,o.level-a*8),t.level=Math.min(t.maxLevel,t.level+a*22),o.temp=Math.min(.8,o.temp+a*.5)}for(let n=0;n<6;n++)this.particles.spawn({kind:"smoke",x:r+(Math.random()-.5)*50,y:l+(Math.random()-.5)*20,vx:(Math.random()-.5)*50,vy:-50-Math.random()*70,size:12+Math.random()*18,endSize:28+Math.random()*20,life:.8+Math.random()*.6,color:o.temp>1.5?"#4a3d52":"#3d4a5c",alpha:.42,gravity:-20,drag:.95})}}', 'before');

// ========================================
// PATCH 8: Add flood physics - push blocks
// ========================================
patch('this.floodLevels.forEach((t,a)=>{', 'for(let t of this.floodLevels)if(t.level>10){let e=776-t.level;for(let o of this.world.blocks)o.body.position.y>e-15&&o.body.position.y<776&&Math.abs(o.body.position.x-t.targetX)<t.level+30&&(o.body.velocity.x+=(Math.random()-.5)*t.level*.06,o.body.velocity.y-=t.level*.015,o.material==="concrete"&&Math.random()<.01&&this.world.damageBlock(o,.5,t.targetX,e,!1))}', 'before');

// ========================================
// PATCH 9: Default weapons include new ones
// ========================================
console.log('7. Updating default weapon set...');
patch(
  'oe=["missile","dynamite","cluster","lightning"]',
  'oe=["missile","dynamite","cluster","lightning","thermite","emp","shockwave","flood"]'
);

// ========================================
// PATCH 10: Enhanced sky gradient
// ========================================
console.log('8. Enhancing sky...');
patch(
  'v.addColorStop(0,k.skyTop),v.addColorStop(.55,k.skyUpper),v.addColorStop(.84,k.skyMid)',
  'v.addColorStop(0,k.skyTop),v.addColorStop(.32,k.skyUpper),v.addColorStop(.55,k.skyMid),v.addColorStop(.78,k.skyLow)'
);

// ========================================
// PATCH 11: Enhanced particle glow (fire)
// ========================================
console.log('9. Enhancing particles...');
patch(
  'e.kind==="fire"?t.drawImage(this.sprites.fire',
  'e.kind==="fire"?(t.globalAlpha=u*.3,t.globalCompositeOperation="lighter",t.drawImage(this.sprites.glowAmber,e.x-r*1.2,e.y-r*1.2,r*2.4,r*2.4),t.globalCompositeOperation="source-over",t.globalAlpha=u,t.drawImage(this.sprites.fire'
);

// ========================================
// PATCH 12: Enhanced shockwave with multiple rings
// ========================================
patch(
  'let e=a.shockwaves[this.sCursor]',
  'let e=a.shockwaves[this.sCursor]'
); // reference point - we'll add draw enhancement

// Replace drawShockwaves method entirely
const origDrawShockwaves = `drawShockwaves(t,a){for(let e of a.shockwaves){if(!e.active)continue;let o=1-(1-e.age/e.life)**3;e.radius=6+(e.maxRadius-6)*o}}`;
const enhancedDrawShockwaves = `drawShockwaves(t,a){for(let e of a.shockwaves){if(!e.active)continue;let o=1-e.age/e.life,r=o*o;e.radius=6+(e.maxRadius-6)*r;t.save(),t.globalAlpha=o,t.strokeStyle=e.color,t.lineWidth=e.lineWidth*2.5,t.beginPath(),t.arc(e.x,e.y,e.radius,0,Math.PI*2),t.stroke(),t.globalAlpha=o*.7,t.strokeStyle="#ffffff",t.lineWidth=e.lineWidth,t.beginPath(),t.arc(e.x,e.y,e.radius*.92,0,Math.PI*2),t.stroke(),t.globalAlpha=o*.35,t.fillStyle=e.color,t.beginPath(),t.arc(e.x,e.y,e.radius,0,Math.PI*2),t.fill(),t.restore()}}`;
patch(origDrawShockwaves, enhancedDrawShockwaves);

// ========================================
// PATCH 13: Enhanced particle emitExplosion - more particles
// ========================================
patch(
  'let n=Math.max(3,Math.round((r?20:12)*u*l)),c=Math.max(2,Math.round((r?14:6)*u*l))',
  'let n=Math.max(4,Math.round((r?28:16)*u*l)),c=Math.max(3,Math.round((r?18:8)*u*l))'
);

// ========================================
// PATCH 14: Better building window glow at night
// ========================================
patch(
  't.fillStyle=m%3==0?r.windowAltColor:r.windowLitColor',
  't.fillStyle=m%3==0?r.windowAltColor:m%5===1?"#ffe599":r.windowLitColor'
);

// ========================================
// PATCH 15: Add extra ember particles from explosions
// ========================================
patch(
  'let c=Math.max(2,Math.round((r?14:6)*u*l))',
  'let c=Math.max(3,Math.round((r?18:9)*u*l))'
);

// ========================================
// PATCH 16: Enhanced building cache with more detail
// ========================================
console.log('10. Enhancing buildings...');

// Add material color variations
patch(
  'Vt={concrete:{density:.0046',
  'Vt={concrete:{density:.0046'
); // Ensure material definition exists - we'll patch the colors
patch(
  '"#2a2439","trimColor":"#44',
  '"#252035","trimColor":"#44'
); // Slightly adjust concrete base

// ========================================
// PATCH 17: Add camera shake on bigger impacts
// ========================================
patch(
  'let n=(l-4.4)*2.5*Math.min(2.8,Math.sqrt(h/Math.max(.5,i)))',
  'let n=(l-4.4)*2.5*Math.min(3.2,Math.sqrt(h/Math.max(.5,i)))'
);

// ========================================
// PATCH 18: More debris when buildings collapse
// ========================================
patch(
  'this.debrisQueue.length>=260',
  'this.debrisQueue.length>=340'
);

// ========================================
// WRITE RESULT
// ========================================
console.log('\nWriting patched bundle...');
fs.writeFileSync(filePath, c, 'utf8');
console.log('New size:', c.length, 'bytes (was 319350)');
console.log('Delta:', c.length - 319350, 'bytes');
console.log('\n=== BUNDLE PATCHES COMPLETE ===');

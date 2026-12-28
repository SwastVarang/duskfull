/*
 * DUSKFALL — runtime enhancement layer
 * ------------------------------------------------------------------
 * Draws on top of the game canvas (below the HUD) using read-only state
 * pushed by the bundle hooks built in tools/build-bundle.js:
 *
 *   window.__DUSKFALL__.onFrame(payload)     once per rendered frame
 *   window.__DUSKFALL__.onBlast(x, y, r, info) for every world blast
 *
 * Adds: a living street (pedestrians with panic AI), a city alarm that
 * reacts to real destruction, cinematic vignette + film grain, ambient
 * embers in a burning skyline, and a non-blocking first-minute hint.
 *
 * Kid layer: a big visual TAP! cue for first-time (pre-reading) players,
 * confetti celebrations on blasts, and WOW! milestone badges.
 */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* CONSTANTS                                                           */
  /* ------------------------------------------------------------------ */
  const WORLD_MID_X = 800;
  const WORLD_MID_Y = 450;
  const GROUND_Y = 776;
  const CIV_MIN_X = 44;
  const CIV_MAX_X = 1556;
  const CIV_COUNT = 22;
  const EMBER_COUNT = 34;
  const MAX_BLASTS = 10;
  const CONFETTI_COLORS = ['#ff5e8a', '#ffb35c', '#5ee7ff', '#b78bff', '#7be495', '#ffcf5c', '#ff7a59', '#ffffff'];
  const MILESTONES = [
    { pct: 15, word: 'WOW!', color: '#ffb35c' },
    { pct: 35, word: 'AMAZING!', color: '#7fd1c0' },
    { pct: 55, word: 'SUPER!', color: '#f28bb4' },
    { pct: 75, word: 'INCREDIBLE!', color: '#ffcf5c' },
    { pct: 90, word: 'SO CLOSE!', color: '#8fc6e8' },
    { pct: 100, word: 'YOU DID IT!', color: '#ffb35c' }
  ];

  const SHIRT_COLORS = [
    '#ff9468', '#ffd166', '#6ec6ff', '#7bd88f', '#c79bff',
    '#ff9bb3', '#5fd6c8', '#ffe08a', '#ff7a66', '#9ad0ff', '#f6a04d'
  ];
  const PANTS_COLORS = ['#2a2338', '#33283f', '#232a42', '#2f2a3a', '#1f2638'];
  const HAIR_COLORS = ['#2a1a14', '#4a2c1c', '#1b1b26', '#6b4a2a', '#d9b380', '#a24a2a', '#101018'];
  const SKIN_COLORS = ['#f2c49b', '#d9a074', '#b97b52', '#8a5a3c', '#ffd9b8', '#e8b088'];

  const REDUCED_MOTION =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------ */
  /* STATE                                                               */
  /* ------------------------------------------------------------------ */
  const state = {
    frame: null,
    frameAt: 0,
    blasts: [],
    civilians: [],
    embers: [],
    alarm: 0,
    alarmPulse: 0,
    alarmPhase: 0,
    hintDismissed: false,
    confetti: [],
    rings: [],
    lastWowAt: 0,
    comboMark: 0,
    unlockShown: false,
    milestoneIdx: -1,
    firstBlastDone: false,
    dockBounced: false
  };

  let appEl = null;
  let canvas = null;
  let overlay = null;
  let ctx = null;
  let hintEl = null;
  let alarmEl = null;
  let tapcueEl = null;
  let wowEl = null;
  let wowWordEl = null;
  let wowTimer = 0;
  let grainPattern = null;
  let grainTile = null;

  let vw = 1;
  let vh = 1;
  let dpr = 1;
  let vigGrad = null;
  let alarmVigGrad = null;
  let beaconRedGrad = null;
  let beaconBlueGrad = null;
  let cloudShadowGrad = null;

  let grainFrame = 0;
  let avgFps = 60;
  let lastTick = 0;
  let lastSimFrameAt = 0;
  let booted = false;
  let simTime = 0;
  let lastHintDisplay = null;
  let lastTapDisplay = null;
  let lastWowDisplay = null;
  let lastAlarmShown = null;

  /* ------------------------------------------------------------------ */
  /* HOOKS (installed immediately so the module bundle can call them)    */
  /* ------------------------------------------------------------------ */
  const hooks = (window.__DUSKFALL__ = window.__DUSKFALL__ || {});

  hooks.onFrame = function (payload) {
    if (!payload || typeof payload !== 'object') return;
    state.frame = payload;
    state.frameAt = performance.now();
  };

  hooks.onBlast = function (x, y, radius, info) {
    if (!isFinite(x) || !isFinite(y)) return;
    const r = Math.max(40, radius || 120);
    const meta = info || {};
    state.blasts.push({ x: x, y: y, radius: r, big: !!meta.big, nuclear: !!meta.nuclear, electric: !!meta.electric });
    if (state.blasts.length > MAX_BLASTS) state.blasts.shift();
    if (r >= 115 || meta.big || meta.nuclear) {
      state.alarmPulse = Math.max(state.alarmPulse, r >= 330 ? 0.95 : 0.62);
    }
    if (r >= 90) spawnConfetti(x, y, Math.min(26, 10 + ((r / 14) | 0)), 'world');
    if (r >= 115) spawnDust(x, Math.min(y + r * 0.55, 792), 5, 'world');
    if (r >= 60) {
      state.rings.push({
        x: x, y: y,
        r1: Math.min(520, r * 1.6),
        age: 0, life: 0.45,
        color: meta.nuclear ? '#ffd94d' : meta.electric ? '#aee6ff' : meta.big ? '#ffb35c' : '#fff3dc'
      });
      if (state.rings.length > 8) state.rings.shift();
    }
    if (!state.firstBlastDone) {
      state.firstBlastDone = true;
      dismissHint();
      bounceDockSoon();
    }
  };

  // If a stray copy of the old overlay canvas/style exists, remove it.
  const staleCanvas = document.getElementById('duskfall-fx');
  if (staleCanvas && staleCanvas.parentNode) staleCanvas.parentNode.removeChild(staleCanvas);

  /* ------------------------------------------------------------------ */
  /* BOOT                                                                */
  /* ------------------------------------------------------------------ */
  function boot() {
    if (booted) return;
    appEl = document.getElementById('app');
    canvas = document.getElementById('game-canvas');
    if (!appEl || !canvas) {
      setTimeout(boot, 120);
      return;
    }
    booted = true;

    createOverlay();
    buildCivilians();
    buildEmbers();
    buildGrain();
    buildDomUi();
    window.addEventListener('resize', resize);
    window.addEventListener('pointerdown', onGlobalPointerDown, true);
    setTimeout(dismissHint, 16000);
    requestAnimationFrame(tick);
  }

  function createOverlay() {
    overlay = document.createElement('canvas');
    overlay.id = 'duskfall-fx';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.style.cssText =
      'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:5;display:block;';
    const uiRoot = document.getElementById('ui-root');
    if (uiRoot && uiRoot.parentNode === appEl) appEl.insertBefore(overlay, uiRoot);
    else appEl.appendChild(overlay);
    ctx = overlay.getContext('2d', { alpha: true });
    resize();
  }

  function resize() {
    vw = Math.max(1, window.innerWidth || 1);
    vh = Math.max(1, window.innerHeight || 1);
    dpr = Math.min(window.devicePixelRatio || 1, vw * vh > 2400000 ? 1.5 : 1.75);
    if (overlay) {
      overlay.width = Math.max(1, Math.floor(vw * dpr));
      overlay.height = Math.max(1, Math.floor(vh * dpr));
    }
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    rebuildGradients();
  }

  function rebuildGradients() {
    if (!ctx) return;
    // Base cinematic vignette (cached per size).
    const cx = vw * 0.5;
    const cy = vh * 0.5;
    const outer = Math.sqrt(cx * cx + cy * cy) * 1.04;
    vigGrad = ctx.createRadialGradient(cx, cy, Math.min(vw, vh) * 0.36, cx, cy, outer);
    vigGrad.addColorStop(0, 'rgba(0,0,0,0)');
    vigGrad.addColorStop(0.62, 'rgba(6,3,14,0.06)');
    vigGrad.addColorStop(1, 'rgba(4,2,10,0.46)');

    // Alarm edge glow (red) — cached.
    alarmVigGrad = ctx.createRadialGradient(cx, cy, Math.min(vw, vh) * 0.3, cx, cy, outer);
    alarmVigGrad.addColorStop(0, 'rgba(255,52,32,0)');
    alarmVigGrad.addColorStop(0.58, 'rgba(255,52,32,0.05)');
    alarmVigGrad.addColorStop(1, 'rgba(255,44,26,0.62)');

    // Corner emergency beacons (red left, blue right).
    const br = Math.max(vw, vh) * 0.5;
    beaconRedGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, br);
    beaconRedGrad.addColorStop(0, 'rgba(255,58,40,0.55)');
    beaconRedGrad.addColorStop(0.45, 'rgba(255,48,30,0.18)');
    beaconRedGrad.addColorStop(1, 'rgba(255,48,30,0)');
    beaconBlueGrad = ctx.createRadialGradient(vw, 0, 0, vw, 0, br);
    beaconBlueGrad.addColorStop(0, 'rgba(70,140,255,0.5)');
    beaconBlueGrad.addColorStop(0.45, 'rgba(60,124,255,0.16)');
    beaconBlueGrad.addColorStop(1, 'rgba(60,124,255,0)');
    // Soft cloud-shadow blob (drawn squashed and drifting in tick).
    cloudShadowGrad = ctx.createRadialGradient(0, 0, 8, 0, 0, 220);
    cloudShadowGrad.addColorStop(0, 'rgba(18,12,36,0.55)');
    cloudShadowGrad.addColorStop(1, 'rgba(18,12,36,0)');
  }

  /* ------------------------------------------------------------------ */
  /* DOM UI (hint + alarm chip + scoped CSS)                             */
  /* ------------------------------------------------------------------ */
  function buildDomUi() {
    const style = document.createElement('style');
    style.id = 'df-fx-css';
    style.textContent = [
      '#df-hint{position:fixed;left:50%;top:max(54px,calc(env(safe-area-inset-top,0px) + 48px));transform:translate(-50%,-6px);z-index:18;pointer-events:none;',
      'display:flex;align-items:center;gap:10px;max-width:calc(100vw - 24px);padding:8px 16px;border-radius:999px;',
      'background:linear-gradient(180deg,rgba(26,16,44,.88),rgba(14,9,26,.9));border:1px solid rgba(255,205,140,.34);',
      'box-shadow:0 10px 34px rgba(0,0,0,.45),0 0 28px -12px rgba(255,160,90,.55);',
      'color:#f8efe6;font-size:12px;font-weight:700;letter-spacing:.02em;white-space:nowrap;',
      'opacity:0;transition:opacity .45s ease,transform .45s cubic-bezier(.2,.8,.2,1);font-family:inherit}',
      '#df-hint.show{opacity:1;transform:translate(-50%,0)}',
      '#df-hint .df-dot{width:8px;height:8px;border-radius:50%;background:#ffb15c;box-shadow:0 0 10px #ff9d52,0 0 20px rgba(255,140,70,.7);flex:0 0 auto;animation:dfDot 1.4s ease-in-out infinite}',
      '#df-hint b{color:#ffe2ab;font-weight:800}',
      '#df-hint .df-sep{opacity:.35}',
      '@keyframes dfDot{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.62);opacity:.55}}',
      '#df-alarm{position:fixed;left:max(10px,env(safe-area-inset-left,0px));top:max(54px,calc(env(safe-area-inset-top,0px) + 48px));z-index:18;pointer-events:none;',
      'display:flex;align-items:center;gap:7px;padding:5px 12px 5px 10px;border-radius:999px;',
      'background:rgba(44,9,14,.82);border:1px solid rgba(255,96,76,.55);color:#ffc0b3;',
      'font-size:10px;font-weight:800;letter-spacing:.11em;text-transform:uppercase;',
      'box-shadow:0 6px 22px rgba(0,0,0,.4),0 0 22px -8px rgba(255,70,50,.65);',
      'opacity:0;transform:translateY(-4px);transition:opacity .35s ease,transform .35s ease}',
      '#df-alarm.show{opacity:1;transform:translateY(0)}',
      '#df-alarm .df-alm-dot{width:7px;height:7px;border-radius:50%;background:#ff5a44;box-shadow:0 0 9px #ff4b36;animation:dfAlm .7s steps(2,start) infinite}',
      '@keyframes dfAlm{0%{opacity:1}100%{opacity:.25}}',
      '@media (max-width:700px){#df-hint{font-size:11px;padding:7px 12px;gap:7px;top:max(50px,calc(env(safe-area-inset-top,0px) + 44px))}#df-hint .df-long{display:none}#df-alarm{font-size:9px;padding:4px 9px 4px 8px;top:max(52px,calc(env(safe-area-inset-top,0px) + 46px))}}',
      '@media (prefers-reduced-motion:reduce){#df-hint .df-dot,#df-alarm .df-alm-dot{animation:none}}',
      '#df-tapcue{position:fixed;left:50%;top:41%;transform:translate(-50%,-50%);z-index:19;pointer-events:none;display:flex;flex-direction:column;align-items:center;gap:8px;opacity:0;transition:opacity .35s ease}',
      '#df-tapcue.show{opacity:1}',
      '#df-tapcue .df-tap-word{background:#ffd166;border:3px solid #8a5a3b;border-radius:999px;color:#6b3a1f;font-size:clamp(22px,5vw,32px);font-weight:800;letter-spacing:.04em;line-height:1;padding:7px 22px 9px;transform:rotate(-3deg);box-shadow:0 5px 0 rgba(90,58,44,.55);animation:dfTapBob .9s ease-in-out infinite alternate}',
      '#df-tapcue .df-tap-core{position:relative;width:104px;height:104px;display:grid;place-items:center}',
      '#df-tapcue .df-tap-pad{width:82px;height:82px;border-radius:50%;background:#fff6e9;border:4px solid #ff7a59;box-shadow:0 6px 0 rgba(160,60,35,.45);display:grid;place-items:center}',
      '#df-tapcue .df-ring{position:absolute;inset:6px;border:4px solid rgba(255,122,89,.8);border-radius:50%;animation:dfRing 1.4s ease-out infinite}',
      '#df-tapcue .df-ring2{animation-delay:.7s}',
      '#df-tapcue .df-tap-arrow{animation:dfTapArrow .8s ease-in-out infinite alternate}',
      '@keyframes dfRing{0%{transform:scale(.6);opacity:0}25%{opacity:.9}100%{transform:scale(1.3);opacity:0}}',
      '@keyframes dfTapBob{from{transform:rotate(-3deg) translateY(0)}to{transform:rotate(-3deg) translateY(-6px)}}',
      '@keyframes dfTapArrow{from{transform:translateY(0)}to{transform:translateY(9px)}}',
      '#df-wow{position:fixed;left:50%;top:16%;z-index:19;pointer-events:none;display:flex;align-items:center;gap:10px;padding:8px 30px 11px;border-radius:999px;background:var(--df-wow-c,#ffb35c);border:4px solid #fff6e9;box-shadow:0 14px 34px rgba(43,20,16,.4),inset 0 -6px 0 rgba(90,58,44,.18);color:#6b3a1f;font-size:clamp(27px,6.5vw,44px);font-weight:800;line-height:1;letter-spacing:.02em;white-space:nowrap;opacity:0;transform:translate(-50%,-50%) scale(.4) rotate(-4deg)}',
      '#df-wow.show{animation:dfWowPop 1.9s cubic-bezier(.2,.9,.3,1.15) forwards}',
      '#df-wow .df-wow-star{flex:0 0 auto;animation:dfStarSpin 5s linear infinite}',
      '@keyframes dfWowPop{0%{opacity:0;transform:translate(-50%,-50%) scale(.3) rotate(-10deg)}16%{opacity:1;transform:translate(-50%,-50%) scale(1.14) rotate(2deg)}27%{transform:translate(-50%,-50%) scale(1) rotate(-3deg)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-62%) scale(.92) rotate(-3deg)}}',
      '@keyframes dfStarSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}',
      '@media (prefers-reduced-motion:reduce){#df-tapcue .df-ring,#df-tapcue .df-tap-word,#df-tapcue .df-tap-arrow,#df-wow .df-wow-star{animation:none}#df-wow.show{animation:none;opacity:1;transform:translate(-50%,-50%) scale(1) rotate(-3deg)}}'
    ].join('');
    if (!document.getElementById('df-fx-css')) document.head.appendChild(style);

    hintEl = document.createElement('div');
    hintEl.id = 'df-hint';
    hintEl.setAttribute('aria-hidden', 'true');
    hintEl.innerHTML =
      '<span class="df-dot"></span>' +
      '<span><b>Tap the skyline</b> to fire</span>' +
      '<span class="df-sep">·</span>' +
      '<span class="df-long"><b>Hold &amp; drag</b> for beams</span>' +
      '<span class="df-sep df-long">·</span>' +
      '<span class="df-long"><b>1–9</b> swaps weapons</span>';
    appEl.appendChild(hintEl);

    alarmEl = document.createElement('div');
    alarmEl.id = 'df-alarm';
    alarmEl.setAttribute('aria-hidden', 'true');
    alarmEl.innerHTML = '<span class="df-alm-dot"></span><span>Evacuation alert</span>';
    appEl.appendChild(alarmEl);

    // Visual-only first-tap cue (pre-readers): pulsing tap pad + arrow, no text gate.
    tapcueEl = document.createElement('div');
    tapcueEl.id = 'df-tapcue';
    tapcueEl.setAttribute('aria-hidden', 'true');
    tapcueEl.innerHTML =
      '<div class="df-tap-word">TAP!</div>' +
      '<div class="df-tap-core">' +
      '<span class="df-ring"></span><span class="df-ring df-ring2"></span>' +
      '<div class="df-tap-pad"><svg width="52" height="52" viewBox="0 0 48 48" aria-hidden="true">' +
      '<circle cx="24" cy="24" r="15" fill="none" stroke="#ff7a59" stroke-width="3" stroke-dasharray="5 6" stroke-linecap="round"/>' +
      '<circle cx="24" cy="24" r="7.5" fill="#ff7a59"/>' +
      '<path d="M24 4v5M24 39v5M4 24h5M39 24h5" stroke="#ffb35c" stroke-width="3.5" stroke-linecap="round"/>' +
      '</svg></div></div>' +
      '<svg class="df-tap-arrow" width="44" height="28" viewBox="0 0 40 26" aria-hidden="true">' +
      '<path d="M4 4h32l-16 18z" fill="#ffb35c" stroke="#8a5a3b" stroke-width="3" stroke-linejoin="round"/></svg>';
    appEl.appendChild(tapcueEl);

    wowEl = document.createElement('div');
    wowEl.id = 'df-wow';
    wowEl.setAttribute('aria-hidden', 'true');
    wowEl.innerHTML =
      '<svg class="df-wow-star" width="34" height="34" viewBox="0 0 24 24" aria-hidden="true">' +
      '<path d="M12 1.8l3.1 6.7 7.3.8-5.4 5 1.4 7.2L12 17.9l-6.4 3.6L7 14.3 1.6 9.3l7.3-.8z" fill="#fff6e9" stroke="#8a5a3b" stroke-width="1.2" stroke-linejoin="round"/></svg>' +
      '<span id="df-wow-word">WOW!</span>';
    appEl.appendChild(wowEl);
    wowWordEl = wowEl.querySelector('#df-wow-word');

    // Show the hint once the game loop is pushing frames (bundle present).
    setTimeout(function () {
      if (!state.hintDismissed && state.frame && hintEl) hintEl.classList.add('show');
      if (!state.hintDismissed && state.frame && tapcueEl) tapcueEl.classList.add('show');
    }, 650);
  }

  function dismissHint() {
    if (state.hintDismissed) return;
    state.hintDismissed = true;
    if (hintEl) hintEl.classList.remove('show');
    if (tapcueEl) tapcueEl.classList.remove('show');
  }

  function onGlobalPointerDown(ev) {
    if (ev.target === canvas) dismissHint();
  }

  /* ------------------------------------------------------------------ */
  /* KID LAYER: dock bounce, WOW! badges, confetti                      */
  /* ------------------------------------------------------------------ */
  function bounceDockSoon() {
    let tries = 0;
    (function attempt() {
      const dock = document.querySelector('.bottom-dock');
      if (dock && !state.dockBounced) {
        state.dockBounced = true;
        dock.classList.add('df-dock-bounce');
        setTimeout(function () { dock.classList.remove('df-dock-bounce'); }, 1000);
      } else if (tries++ < 24) {
        setTimeout(attempt, 120);
      }
    })();
  }

  function showWow(word, color) {
    if (!wowEl || !wowWordEl) return;
    state.lastWowAt = performance.now();
    wowWordEl.textContent = word;
    wowEl.style.setProperty('--df-wow-c', color);
    wowEl.classList.remove('show');
    void wowEl.offsetWidth;
    wowEl.classList.add('show');
    clearTimeout(wowTimer);
    wowTimer = setTimeout(function () { wowEl.classList.remove('show'); }, REDUCED_MOTION ? 1500 : 1900);
  }

  function checkMilestones(frame) {
    const pct = frame.destructionPct || 0;
    if (pct < 4) state.milestoneIdx = -1;
    while (state.milestoneIdx + 1 < MILESTONES.length && pct >= MILESTONES[state.milestoneIdx + 1].pct) {
      state.milestoneIdx++;
      const m = MILESTONES[state.milestoneIdx];
      showWow(m.word, m.color);
      confettiRain();
    }
  }

  function checkCombo(frame) {
    const combo = frame.combo || 0;
    if (combo < 5) state.comboMark = 0;
    const mark = Math.floor(combo / 10) * 10;
    if (mark >= 10 && mark > state.comboMark && performance.now() - state.lastWowAt > 1700) {
      state.comboMark = mark;
      showWow('COMBO x' + mark + '!', '#b78bff');
    }
  }

  // One gentle "you can afford a new toy" moment (thermite-tier unlock).
  function checkUnlock(frame) {
    if (state.unlockShown) return;
    if ((frame.dollars || 0) >= 18e6 && performance.now() - state.lastWowAt > 1700) {
      state.unlockShown = true;
      showWow('NEW TOY!', '#7be495');
    }
  }

  function spawnConfetti(x, y, n, space) {
    if (REDUCED_MOTION) return;
    let count = n;
    if (avgFps < 38) count = Math.max(1, Math.ceil(n * 0.45));
    else if (avgFps < 50) count = Math.max(1, Math.ceil(n * 0.7));
    for (let i = 0; i < count; i++) {
      state.confetti.push({
        x: x, y: y,
        vx: (Math.random() - 0.5) * (space === 'screen' ? 90 : 320),
        vy: space === 'screen' ? 30 + Math.random() * 110 : -(110 + Math.random() * 230),
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 14,
        w: 5 + Math.random() * 6,
        h: 3 + Math.random() * 4,
        color: CONFETTI_COLORS[(Math.random() * CONFETTI_COLORS.length) | 0],
        age: 0,
        life: space === 'screen' ? 2.3 + Math.random() * 1.1 : 1.0 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        space: space
      });
    }
    if (state.confetti.length > 240) state.confetti.splice(0, state.confetti.length - 240);
  }

  function spawnDust(x, y, n, space) {
    if (REDUCED_MOTION) return;
    let count = n;
    if (avgFps < 38) count = Math.max(1, Math.ceil(n * 0.45));
    else if (avgFps < 50) count = Math.max(1, Math.ceil(n * 0.7));
    for (let i = 0; i < count; i++) {
      state.confetti.push({
        x: x + (Math.random() - 0.5) * 26,
        y: y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 90,
        vy: -(18 + Math.random() * 42),
        rot: 0, vr: 0,
        w: 6 + Math.random() * 9,
        h: 6,
        color: '#c9b3a6',
        age: 0,
        life: 0.7 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        shape: 'puff',
        space: space
      });
    }
    if (state.confetti.length > 240) state.confetti.splice(0, state.confetti.length - 240);
  }

  function confettiRain() {
    if (REDUCED_MOTION) return;
    for (let i = 0; i < 64; i++) spawnConfetti(Math.random() * vw, -10 - Math.random() * 50, 1, 'screen');
  }

  function updateConfetti(dt) {
    const arr = state.confetti;
    if (!arr.length) return;
    let kept = 0;
    for (let i = 0; i < arr.length; i++) {
      const p = arr[i];
      p.age += dt;
      if (p.age >= p.life) continue;
      p.vy += (p.shape === 'puff' ? -50 : p.space === 'screen' ? 300 : 480) * dt;
      p.vx *= Math.exp(-(p.space === 'screen' ? 0.25 : 1.1) * dt);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      arr[kept++] = p;
    }
    arr.length = kept;
  }

  function drawConfetti(c, space) {
    let any = false;
    for (let i = 0; i < state.confetti.length; i++) {
      if (state.confetti[i].space === space) { any = true; break; }
    }
    if (!any) return;
    c.save();
    for (let i = 0; i < state.confetti.length; i++) {
      const p = state.confetti[i];
      if (p.space !== space) continue;
      const fade = Math.min(1, (p.life - p.age) / 0.35);
      const flutter = 0.25 + 0.75 * Math.abs(Math.cos(p.age * 9 + p.phase));
      c.save();
      c.globalAlpha = fade;
      c.translate(p.x, p.y);
      c.fillStyle = p.color;
      if (p.shape === 'puff') {
        c.globalAlpha = fade * 0.38;
        c.beginPath();
        c.arc(0, 0, p.w + p.age * 26, 0, Math.PI * 2);
        c.fill();
      } else {
        c.rotate(p.rot);
        c.scale(flutter, 1);
        c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      c.restore();
    }
    c.restore();
  }

  function updateRings(dt) {
    const arr = state.rings;
    if (!arr.length) return;
    let kept = 0;
    for (let i = 0; i < arr.length; i++) {
      arr[i].age += dt;
      if (arr[i].age < arr[i].life) arr[kept++] = arr[i];
    }
    arr.length = kept;
  }

  function drawRings(c) {
    if (!state.rings.length) return;
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < state.rings.length; i++) {
      const ring = state.rings[i];
      const k = ring.age / ring.life;
      const rad = ring.r1 * (1 - Math.pow(1 - k, 3));
      c.globalAlpha = (1 - k) * 0.85;
      c.strokeStyle = ring.color;
      c.lineWidth = 1.5 + 5 * (1 - k);
      c.beginPath();
      c.arc(ring.x, ring.y, rad, 0, Math.PI * 2);
      c.stroke();
      c.globalAlpha = (1 - k) * 0.28;
      c.lineWidth = 2 + 12 * (1 - k);
      c.stroke();
    }
    c.restore();
  }

  /* ------------------------------------------------------------------ */
  /* CIVILIANS                                                           */
  /* ------------------------------------------------------------------ */
  function rand(a, b) {
    return a + Math.random() * (b - a);
  }

  function pick(arr) {
    return arr[(Math.random() * arr.length) | 0];
  }

  function buildCivilians() {
    for (let i = 0; i < CIV_COUNT; i++) {
      const dir = Math.random() < 0.5 ? -1 : 1;
      const civ = {
        x: rand(CIV_MIN_X + 10, CIV_MAX_X - 10),
        y: rand(779, 788),
        dir: dir,
        speed: rand(11, 23),
        state: 'walk',
        panicVx: 0,
        panicTime: 0,
        z: 0,
        vz: 0,
        phase: Math.random() * Math.PI * 2,
        armPhase: Math.random() * Math.PI * 2,
        pause: rand(0, 2.5),
        scale: rand(0.86, 1.14),
        shirt: pick(SHIRT_COLORS),
        pants: pick(PANTS_COLORS),
        hair: pick(HAIR_COLORS),
        skin: pick(SKIN_COLORS),
        shade: Math.random() < 0.35,
        runSeed: Math.random() * 10
      };
      state.civilians.push(civ);
    }
  }

  function startPanic(civ, awayX, speed, time) {
    const sign = awayX === civ.x ? (Math.random() < 0.5 ? -1 : 1) : (awayX > civ.x ? 1 : -1);
    civ.state = 'panic';
    civ.dir = sign;
    civ.panicVx = sign * Math.max(Math.abs(civ.panicVx), speed);
    civ.panicTime = Math.max(civ.panicTime, time);
  }

  function hop(civ, power) {
    if (civ.z <= 0.5) civ.vz = power;
  }

  function updateCivilians(dt, frame) {
    const sim = dt * (frame.slowMo ? 0.35 : 1);
    if (sim <= 0) return;
    simTime += sim;

    // 1. Consume blasts queued by the hook.
    if (state.blasts.length) {
      const blasts = state.blasts;
      state.blasts = [];
      for (let i = 0; i < blasts.length; i++) {
        const b = blasts[i];
        const panicR = b.radius * 1.75 + 70;
        for (let k = 0; k < state.civilians.length; k++) {
          const civ = state.civilians[k];
          const dx = civ.x - b.x;
          const dy = civ.y - 10 - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist > panicR) continue;
          // A blast arriving while another panic is running still re-rolls the flee direction.
          const closeness = 1 - dist / panicR;
          const speed = 150 + closeness * 170 + Math.random() * 40;
          if (civ.state === 'panic' && Math.random() < 0.3) {
            civ.panicVx += (dx >= 0 ? 1 : -1) * 40;
          } else {
            startPanic(civ, b.x + (dx >= 0 ? 0.001 : -0.001), speed, 1.9 + Math.random() * 1.4);
          }
          if (dist < b.radius * 0.92) hop(civ, 95 + Math.random() * 85);
        }
      }
    }

    // 2. Flood awareness — flee rising water and relocate if cut off.
    const floods = frame.floods;
    if (floods && floods.length) {
      for (let k = 0; k < state.civilians.length; k++) {
        const civ = state.civilians[k];
        for (let p = 0; p < floods.length; p++) {
          const pool = floods[p];
          if (pool.level < 14) continue;
          const half = 120 + pool.level;
          const surface = GROUND_Y - pool.level;
          const rel = civ.x - pool.x;
          const ad = Math.abs(rel);
          if (ad < half + 34 && surface < civ.y - 10) {
            // Water reached them — escape to dry street beyond the pool edge.
            let side = rel >= 0 ? 1 : -1;
            let nx = pool.x + side * (half + rand(70, 150));
            if (nx < CIV_MIN_X + 20 || nx > CIV_MAX_X - 20) {
              side = -side;
              nx = pool.x + side * (half + rand(70, 150));
            }
            if (nx < CIV_MIN_X + 20 || nx > CIV_MAX_X - 20) nx = civ.x < WORLD_MID_X ? CIV_MIN_X + 30 : CIV_MAX_X - 30;
            civ.x = nx;
            civ.z = 0;
            civ.vz = 0;
            startPanic(civ, pool.x, 190 + Math.random() * 70, 1.6 + Math.random() * 0.8);
            break;
          }
          if (ad < half + 130 && pool.level > 26) {
            startPanic(civ, pool.x, 150 + Math.random() * 60, 1.2 + Math.random() * 0.6);
          }
        }
      }
    }

    // 2b. Other live hazards from the frame payload (lava, waves,
    //     vortices, gravity wells): the crowd makes room.
    function scareAt(hx, hy, r, speed, time, lift) {
      for (let k = 0; k < state.civilians.length; k++) {
        const civ = state.civilians[k];
        const dx = civ.x - hx;
        const dy = (civ.y - 12) - hy;
        if (dx * dx + dy * dy > r * r) continue;
        const dir = dx >= 0 ? 1 : -1;
        civ.state = 'panic';
        civ.dir = dir;
        civ.panicVx = dir * Math.max(Math.abs(civ.panicVx), speed + Math.random() * 35);
        civ.panicTime = Math.max(civ.panicTime, time);
        if (lift && Math.abs(dx) < r * 0.55) hop(civ, lift + Math.random() * 35);
      }
    }
    if (frame.lavaPools) {
      for (let i = 0; i < frame.lavaPools.length; i++) {
        const pool = frame.lavaPools[i];
        if (pool.temp > 0.06) scareAt(pool.x, pool.y, pool.w * 0.75 + 95, 215, 1.8, 30);
      }
    }
    if (frame.tsunamis) {
      for (let i = 0; i < frame.tsunamis.length; i++) {
        const wave = frame.tsunamis[i];
        scareAt(wave.x, 720, wave.width * 0.75 + 85, 260, 2.2, 80);
      }
    }
    if (frame.tornadoes) {
      for (let i = 0; i < frame.tornadoes.length; i++) {
        const tor = frame.tornadoes[i];
        scareAt(tor.x, 650, tor.width + 140, 245, 2.2, 60);
      }
    }
    if (frame.blackHoles) {
      for (let i = 0; i < frame.blackHoles.length; i++) {
        const bh = frame.blackHoles[i];
        scareAt(bh.x, bh.y, 350, 235, 2.4, 45);
      }
    }
    if (frame.repulsors) {
      for (let i = 0; i < frame.repulsors.length; i++) {
        const e = frame.repulsors[i];
        scareAt(e.x, e.y, 170, 240, 1.8, 55);
      }
    }
    if (frame.implosions) {
      for (let i = 0; i < frame.implosions.length; i++) {
        const imp = frame.implosions[i];
        if (!imp.blasted) scareAt(imp.x, imp.y, 280, 220, 1.6, 40);
      }
    }

    // 3. Integrate motion.
    for (let k = 0; k < state.civilians.length; k++) {
      const civ = state.civilians[k];
      if (civ.panicTime > 0) civ.panicTime -= sim;

      if (civ.state === 'panic') {
        civ.x += civ.panicVx * sim;
        civ.panicVx *= Math.exp(-0.72 * sim);
        civ.phase += sim * (13 + Math.abs(civ.panicVx) * 0.04);
        civ.armPhase += sim * 15;
        if (civ.x <= CIV_MIN_X) {
          civ.x = CIV_MIN_X;
          civ.panicVx = Math.abs(civ.panicVx) * 0.55;
          civ.dir = 1;
        } else if (civ.x >= CIV_MAX_X) {
          civ.x = CIV_MAX_X;
          civ.panicVx = -Math.abs(civ.panicVx) * 0.55;
          civ.dir = -1;
        }
        if (civ.panicTime <= 0 && Math.abs(civ.panicVx) < 34) {
          civ.state = 'walk';
          civ.speed = rand(11, 23);
          civ.dir = civ.panicVx >= 0 ? 1 : -1;
          civ.panicVx = 0;
          civ.pause = rand(0.4, 1.8);
        }
      } else {
        if (civ.pause > 0) {
          civ.pause -= sim;
          civ.phase += sim * 2.2;
          civ.armPhase += sim * 2.0;
        } else {
          civ.x += civ.dir * civ.speed * sim;
          civ.phase += sim * (4.2 + civ.speed * 0.12);
          civ.armPhase += sim * 4.4;
          if (civ.x <= CIV_MIN_X) {
            civ.x = CIV_MIN_X;
            civ.dir = 1;
            civ.pause = rand(0.3, 1.2);
          } else if (civ.x >= CIV_MAX_X) {
            civ.x = CIV_MAX_X;
            civ.dir = -1;
            civ.pause = rand(0.3, 1.2);
          } else if (Math.random() < sim * 0.12) {
            if (Math.random() < 0.45) civ.pause = rand(0.5, 2.4);
            else if (Math.random() < 0.35) civ.dir = -civ.dir;
            else civ.speed = rand(11, 23);
          }
        }
      }

      // Small vertical hop.
      if (civ.z > 0 || civ.vz !== 0) {
        civ.z += civ.vz * sim;
        civ.vz -= 560 * sim;
        if (civ.z <= 0) {
          if (civ.vz < -130) spawnDust(civ.x, civ.y, 3, 'world');
          civ.z = 0;
          civ.vz = 0;
        }
      }

      // Alarm makes idle pedestrians jittery.
      if (civ.state === 'walk' && state.alarm > 0.55 && Math.random() < sim * 0.5) {
        civ.pause = 0;
        civ.speed = rand(18, 30);
      }
    }
  }

  function drawCivilian(c, civ, time) {
    const panicking = civ.state === 'panic';
    const stride = Math.sin(civ.phase);
    const armSwing = Math.sin(civ.armPhase);
    const bob = panicking ? -Math.abs(Math.sin(civ.phase)) * 2.2 : -Math.abs(Math.sin(civ.phase)) * 0.9;
    const groundY = civ.y;

    // Ground shadow (fades / shrinks with hop height).
    const zk = Math.max(0.35, 1 - civ.z / 130);
    c.save();
    c.translate(civ.x, groundY + 0.5);
    c.fillStyle = 'rgba(8,4,16,0.34)';
    c.beginPath();
    c.ellipse(0, 0, 6.6 * zk * civ.scale, 2.0 * zk, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();

    // Body.
    c.save();
    c.translate(civ.x, groundY - civ.z + bob);
    c.scale(civ.scale, civ.scale);
    if (panicking) c.rotate(stride * 0.07);

    // Legs.
    const legAmp = panicking ? 5.4 : Math.min(3.6, 1.2 + civ.speed * 0.11);
    const leg = panicking ? stride * legAmp : stride * legAmp;
    c.lineCap = 'round';
    c.strokeStyle = civ.pants;
    c.lineWidth = 2.3;
    c.beginPath();
    c.moveTo(-1.9, -8.4);
    c.lineTo(-1.9 + leg, -0.6);
    c.moveTo(1.9, -8.4);
    c.lineTo(1.9 - leg, -0.6);
    c.stroke();

    // Shoes.
    c.fillStyle = '#14101e';
    c.fillRect(-3.4 + leg, -1.4, 3.2, 1.7);
    c.fillRect(0.2 - leg, -1.4, 3.2, 1.7);

    // Torso.
    c.fillStyle = civ.shirt;
    rr(c, -3.9, -17.2, 7.8, 9.6, 2.2);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.16)';
    rr(c, -3.0, -16.6, 2.4, 8.2, 1.2);
    c.fill();

    // Arms.
    c.strokeStyle = civ.shirt;
    c.lineWidth = 2.1;
    c.beginPath();
    if (panicking) {
      const wave = armSwing * 1.6;
      c.moveTo(-3.6, -15.4);
      c.lineTo(-5.6 - wave * 0.4, -21.4 + wave);
      c.moveTo(3.6, -15.4);
      c.lineTo(5.6 + wave * 0.4, -21.4 - wave);
    } else {
      c.moveTo(-3.6, -15.4);
      c.lineTo(-4.9 + armSwing * 1.8, -9.2);
      c.moveTo(3.6, -15.4);
      c.lineTo(4.9 - armSwing * 1.8, -9.2);
    }
    c.stroke();

    // Hands.
    c.fillStyle = civ.skin;
    c.beginPath();
    if (panicking) {
      const wave = armSwing * 1.6;
      c.arc(-5.6 - wave * 0.4, -21.4 + wave, 1.05, 0, Math.PI * 2);
      c.arc(5.6 + wave * 0.4, -21.4 - wave, 1.05, 0, Math.PI * 2);
    } else {
      c.arc(-4.9 + armSwing * 1.8, -9.2, 1.0, 0, Math.PI * 2);
      c.arc(4.9 - armSwing * 1.8, -9.2, 1.0, 0, Math.PI * 2);
    }
    c.fill();

    // Head.
    c.fillStyle = civ.skin;
    c.beginPath();
    c.arc(0, -20.1, 3.7, 0, Math.PI * 2);
    c.fill();

    // Hair.
    c.fillStyle = civ.hair;
    c.beginPath();
    c.arc(0, -20.5, 3.8, Math.PI * 1.02, Math.PI * 1.98);
    c.fill();
    if (civ.shade) c.fillRect(1.6, -21.2, 1.9, 3.6);

    // Eyes (tiny, readable when zoomed or on big displays).
    c.fillStyle = '#1a1422';
    c.beginPath();
    c.arc(civ.dir * 0.7 - 1.2, -19.9, 0.52, 0, Math.PI * 2);
    c.arc(civ.dir * 0.7 + 1.2, -19.9, 0.52, 0, Math.PI * 2);
    c.fill();

    // Panic exclamation mark.
    if (panicking) {
      const bounce = Math.sin(time * 18 + civ.runSeed) * 0.9;
      c.font = '900 12px system-ui,sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'alphabetic';
      c.lineJoin = 'round';
      c.lineWidth = 3.2;
      c.strokeStyle = 'rgba(36,8,12,0.9)';
      c.strokeText('!', 0, -25.4 + bounce);
      c.fillStyle = '#ffe26a';
      c.fillText('!', 0, -25.4 + bounce);
    }
    c.restore();
  }

  function rr(c, x, y, w, h, r) {
    if (typeof c.roundRect === 'function') {
      c.beginPath();
      c.roundRect(x, y, w, h, r);
      return;
    }
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  /* ------------------------------------------------------------------ */
  /* AMBIENT EMBERS                                                      */
  /* ------------------------------------------------------------------ */
  function buildEmbers() {
    for (let i = 0; i < EMBER_COUNT; i++) {
      state.embers.push({
        x: rand(-160, 1760),
        y: rand(60, 790),
        vy: rand(14, 34),
        vx: rand(-10, 10),
        size: rand(1.3, 3.1),
        phase: Math.random() * Math.PI * 2,
        wob: rand(0.6, 1.8),
        seed: Math.random() * 100
      });
    }
  }

  function updateEmbers(dt, frame) {
    const sim = dt * (frame.slowMo ? 0.4 : 1);
    for (let i = 0; i < state.embers.length; i++) {
      const e = state.embers[i];
      e.y -= e.vy * sim;
      e.x += (e.vx + Math.sin(simTime * e.wob + e.phase) * 14) * sim;
      if (e.y < 40) {
        e.y = rand(760, 800);
        e.x = rand(-160, 1760);
        e.vy = rand(14, 34);
      }
    }
  }

  function drawEmbers(c, frame, time) {
    const dmg = Math.max(0, Math.min(100, frame.destructionPct || 0));
    let active = Math.floor(Math.min(1, dmg / 28) * EMBER_COUNT);
    if (state.alarm > 0.5) active = Math.min(EMBER_COUNT, active + 8);
    if (avgFps < 38) active = Math.ceil(active * 0.45);
    else if (avgFps < 50) active = Math.ceil(active * 0.7);
    if (active <= 0) return;
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < active; i++) {
      const e = state.embers[i];
      const flick = 0.45 + 0.55 * Math.abs(Math.sin(time * (2.2 + e.wob) + e.phase));
      c.globalAlpha = 0.5 * flick;
      c.fillStyle = i % 3 === 0 ? '#ffd27a' : '#ff8a3c';
      c.beginPath();
      c.arc(e.x, e.y, e.size * (0.8 + 0.4 * flick), 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  }

  /* ------------------------------------------------------------------ */
  /* FILM GRAIN                                                          */
  /* ------------------------------------------------------------------ */
  function buildGrain() {
    grainTile = document.createElement('canvas');
    grainTile.width = 160;
    grainTile.height = 160;
    const g = grainTile.getContext('2d');
    const img = g.createImageData(160, 160);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = Math.random() < 0.5 ? 255 : 0;
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
      d[i + 3] = (Math.random() * 26) | 0;
    }
    g.putImageData(img, 0, 0);
    if (ctx) grainPattern = ctx.createPattern(grainTile, 'repeat');
  }

  /* ------------------------------------------------------------------ */
  /* ALARM                                                               */
  /* ------------------------------------------------------------------ */
  function updateAlarm(dt, frame) {
    if (frame) {
      const pct = frame.destructionPct || 0;
      const threat = frame.threatLevel || 1;
      let target = 0;
      if (pct >= 26) target = Math.min(1, (pct - 26) / 54);
      if (threat >= 3) target = Math.max(target, 0.2 + (threat - 3) * 0.24);
      state.alarm += (target - state.alarm) * Math.min(1, dt * 1.4);
      if (target <= 0 && state.alarm < 0.015) state.alarm = 0;
    } else {
      state.alarm = Math.max(0, state.alarm - dt * 0.4);
    }
    state.alarmPulse = Math.max(0, state.alarmPulse - dt * 0.72);
    state.alarmPhase += dt * (3.2 + 3.8 * Math.max(state.alarm, state.alarmPulse));
  }

  function drawCloudShadows(c, time) {
    if (!cloudShadowGrad || REDUCED_MOTION) return;
    c.save();
    c.fillStyle = cloudShadowGrad;
    for (let i = 0; i < 3; i++) {
      const span = vw + 520;
      const x = (((time * (9 + i * 3.5) + i * 480) % span) + span) % span - 260;
      const y = vh * (0.42 + i * 0.16);
      c.save();
      c.translate(x, y);
      c.rotate(-0.06);
      c.scale(1.5, 0.42);
      c.globalAlpha = 0.16;
      c.beginPath();
      c.arc(0, 0, 220, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
    c.restore();
  }

  function drawAlarmFx(c) {
    const level = Math.max(state.alarm, state.alarmPulse * 0.85);
    if (level < 0.02) return;

    c.save();
    // Red edge pulse.
    const pulse = 0.5 + 0.5 * Math.sin(state.alarmPhase);
    c.globalAlpha = Math.min(1, level) * (0.4 + 0.35 * pulse);
    c.fillStyle = alarmVigGrad;
    c.fillRect(0, 0, vw, vh);

    // Alternating corner beacons.
    c.globalCompositeOperation = 'lighter';
    const redA = Math.max(0, Math.sin(state.alarmPhase));
    const blueA = Math.max(0, -Math.sin(state.alarmPhase));
    if (redA > 0.02) {
      c.globalAlpha = Math.min(0.75, level) * (0.22 + 0.5 * redA);
      c.fillStyle = beaconRedGrad;
      c.fillRect(0, 0, vw, vh);
    }
    if (blueA > 0.02) {
      c.globalAlpha = Math.min(0.7, level) * (0.18 + 0.42 * blueA);
      c.fillStyle = beaconBlueGrad;
      c.fillRect(0, 0, vw, vh);
    }

    // Sweeping scanner line.
    if (!REDUCED_MOTION && level > 0.35) {
      c.globalCompositeOperation = 'source-over';
      const y = ((state.alarmPhase * 54) % (vh + 80)) - 40;
      const grad = c.createLinearGradient(0, y - 26, 0, y + 26);
      grad.addColorStop(0, 'rgba(255,70,50,0)');
      grad.addColorStop(0.5, 'rgba(255,80,56,' + (0.1 * level).toFixed(3) + ')');
      grad.addColorStop(1, 'rgba(255,70,50,0)');
      c.globalAlpha = 1;
      c.fillStyle = grad;
      c.fillRect(0, y - 26, vw, 52);
    }
    c.restore();
  }

  /* ------------------------------------------------------------------ */
  /* MAIN LOOP                                                           */
  /* ------------------------------------------------------------------ */
  function tick(now) {
    requestAnimationFrame(tick);
    if (!ctx) return;
    const dtRaw = lastTick ? (now - lastTick) / 1000 : 0.016;
    lastTick = now;
    const dt = Math.max(0.001, Math.min(0.05, dtRaw));
    if (dtRaw > 0) avgFps = avgFps * 0.94 + (1 / Math.min(0.5, dtRaw)) * 0.06;

    grainFrame++;

    // Frame payload is stale if the game loop stopped (tab hidden / fatal error).
    const fresh = state.frame && now - state.frameAt < 500;
    const frame = state.frame;
    const paused = !!(frame && frame.paused);
    const screenshot = !!(frame && frame.screenshot);

    // ---------------- update ----------------
    if (fresh && !paused) {
      if (frame.time !== lastSimFrameAt) {
        lastSimFrameAt = frame.time;
        updateCivilians(dt, frame);
        updateEmbers(dt, frame);
        updateAlarm(dt, frame);
      }
    } else if (fresh && paused) {
      // keep pulse decaying slowly while paused so alarm fades naturally
      state.alarmPulse = Math.max(0, state.alarmPulse - dt * 0.2);
    }

    if (fresh) { updateConfetti(dt); updateRings(dt); }

    // Auto-dismiss hint after the first real shot (destruction) or when a non-default weapon got fired.
    if (frame && (frame.destructionPct > 0.4 || frame.thermites && frame.thermites.length > 0)) dismissHint();
    if (fresh && frame) checkMilestones(frame);
    if (fresh && frame) checkCombo(frame);
    if (fresh && frame) checkUnlock(frame);

    // DOM chips (skip in screenshot mode).
    const chipDisplay = screenshot ? 'none' : '';
    if (hintEl && lastHintDisplay !== chipDisplay) { hintEl.style.display = chipDisplay; lastHintDisplay = chipDisplay; }
    if (tapcueEl && lastTapDisplay !== chipDisplay) { tapcueEl.style.display = chipDisplay; lastTapDisplay = chipDisplay; }
    if (wowEl && lastWowDisplay !== chipDisplay) { wowEl.style.display = chipDisplay; lastWowDisplay = chipDisplay; }
    if (alarmEl) {
      const showAlarm = !screenshot && (state.alarm > 0.34 || state.alarmPulse > 0.4);
      if (showAlarm !== lastAlarmShown) { alarmEl.classList.toggle('show', showAlarm); lastAlarmShown = showAlarm; }
    }

    // ---------------- draw ----------------
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, vw, vh);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    if (fresh) {
      const time = now * 0.001;

      // World-space layer (civilians + embers).
      ctx.save();
      const cam = frame.cam || { scale: 1, offsetX: 0, offsetY: 0 };
      ctx.translate(cam.offsetX || 0, cam.offsetY || 0);
      ctx.scale(cam.scale || 1, cam.scale || 1);
      ctx.translate(WORLD_MID_X + (frame.shakeX || 0), WORLD_MID_Y + (frame.shakeY || 0));
      ctx.scale(frame.zoom || 1, frame.zoom || 1);
      ctx.rotate(frame.roll || 0);
      ctx.translate(-WORLD_MID_X, -WORLD_MID_Y);

      drawEmbers(ctx, frame, time);
      for (let i = 0; i < state.civilians.length; i++) drawCivilian(ctx, state.civilians[i], simTime + time * 0.25);
      drawConfetti(ctx, 'world');
      drawRings(ctx);
      ctx.restore();

      // Screen-space layer.
      if (!screenshot && avgFps >= 34) drawCloudShadows(ctx, time);
      if (!screenshot) drawAlarmFx(ctx);
    }

    // Vignette + film grain (disabled in screenshot mode; grain disabled on slow devices).
    if (!screenshot) {
      ctx.save();
      ctx.globalAlpha = 1;
      ctx.fillStyle = vigGrad;
      ctx.fillRect(0, 0, vw, vh);
      ctx.restore();

      if (grainPattern && !REDUCED_MOTION && avgFps > 50 && grainFrame % 3 === 0) {
        ctx.save();
        ctx.globalAlpha = 0.55;
        const ox = -((Math.random() * 160) | 0);
        const oy = -((Math.random() * 160) | 0);
        ctx.translate(ox, oy);
        ctx.fillStyle = grainPattern;
        ctx.fillRect(0, 0, vw + 160, vh + 160);
        ctx.restore();
      }
    }

    if (!screenshot) drawConfetti(ctx, 'screen');
  }

  /* ------------------------------------------------------------------ */
  /* START                                                               */
  /* ------------------------------------------------------------------ */
  function start() {
    boot();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); });
  } else {
    setTimeout(start, 0);
  }
})();

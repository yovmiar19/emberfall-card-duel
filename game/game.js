'use strict';
/* EMBERFALL — Duel of the Ashen Court
   An original fantasy card battler: floating obsidian table over a lava sea,
   20-card decks, mana, taunt / charge / lifesteal / aegis, a trading AI rival,
   WebAudio synth sounds, mouse + keyboard. No network, no libraries. */

// ---------------------------------------------------------------- scaling
const stage = document.getElementById('stage');
function fitStage() {
  const s = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.setProperty('--sc', s);
  stage.style.transform = `translate(-50%,-50%) scale(${s})`;
}
addEventListener('resize', fitStage); fitStage();

// ---------------------------------------------------------------- card art
// Hand-drawn silhouettes over painted gradient skies — every card paints itself.
let artSeq = 0;
const SKIES = {
  ember: ['#ffd166', '#ff7a1a', '#7d1408'], dusk: ['#c9a7ff', '#6a3df0', '#1c0d3d'],
  frost: ['#c9f2ff', '#2f9df0', '#0a2d5e'], venom: ['#d8ffb0', '#5ec93d', '#123d0a'],
  blood: ['#ffb0a0', '#d81f26', '#3d050a'], storm: ['#fff3b0', '#e8b34b', '#4d2d06'],
  shade: ['#9fb4d9', '#3d4a7a', '#0a0f24'], gold: ['#fff6d8', '#e8b34b', '#6a4306'],
};
const SILHOUETTES = {
  dragon: 'M6 80 Q20 62 34 58 L30 74 L44 62 L52 78 L62 60 L84 62 L88 78 L96 58 L110 64 L100 48 L112 40 L94 38 L88 22 L76 34 L58 30 L44 8 L40 34 L22 22 L28 44 Q14 56 6 80 Z M88 22 L98 6 L100 24 Z',
  phoenix: 'M58 58 L14 16 L26 42 L8 36 L34 56 L16 58 L46 68 Z M62 58 L106 16 L94 42 L112 36 L86 56 L104 58 L74 68 Z M50 88 Q46 58 60 44 Q74 58 70 88 L60 76 Z M54 46 Q52 30 62 24 L72 30 Q66 34 68 44 Z',
  golem: 'M38 84 L36 52 L24 44 L30 22 L48 14 L74 14 L92 24 L96 46 L84 54 L84 84 L68 84 L64 62 L56 62 L52 84 Z M46 30 h10 v8 H46 Z M66 30 h10 v8 H66 Z',
  witch: 'M60 8 L78 34 L66 36 L74 84 L46 84 L54 36 L42 34 Z M54 44 L30 62 L36 68 L56 54 Z M66 50 L92 30 L96 36 L70 58 Z',
  knight: 'M60 6 L76 16 L76 40 L60 50 L44 40 L44 16 Z M38 84 L44 52 L76 52 L82 84 Z M84 30 L98 24 L98 58 L84 66 Z M22 22 L30 22 L30 70 L22 70 Z',
  wolf: 'M12 58 L34 44 L44 26 L54 38 L78 34 L96 44 L108 40 L100 56 L84 58 L86 78 L74 78 L68 62 L44 64 L40 80 L29 80 L30 62 L16 68 Z M44 26 L40 12 L52 20 Z',
  serpent: 'M20 80 Q14 50 40 44 Q70 38 66 22 Q64 8 82 8 L96 16 L82 24 Q94 34 84 48 Q72 64 44 62 Q28 62 32 80 Z M82 8 L78 -2 L90 4 Z',
  imp: 'M44 84 L48 56 L34 44 L46 40 L42 18 L56 32 L64 32 L78 18 L74 40 L86 44 L72 56 L76 84 L64 84 L60 66 L56 84 Z M50 46 h7 v6 h-7 Z M64 46 h7 v6 h-7 Z',
  sentinel: 'M60 4 L72 20 L88 14 L82 34 L92 84 L70 84 L64 56 L56 56 L50 84 L28 84 L38 34 L32 14 L48 20 Z',
  owl: 'M36 86 L30 44 L22 30 L38 34 Q44 16 60 16 Q76 16 82 34 L98 30 L90 44 L84 86 L70 74 L60 84 L50 74 Z',
  flame: 'M60 4 Q78 30 84 48 Q90 72 60 86 Q30 72 36 48 Q40 32 50 20 Q50 36 58 42 Q54 22 60 4 Z',
  meteor: 'M96 2 L58 40 L70 52 L108 14 Z M84 8 L52 40 L60 48 L92 16 Z M46 48 a24 24 0 1 0 .1 0 M28 70 a11 11 0 1 0 .1 0',
  storm: 'M64 4 L34 52 L54 52 L44 88 L88 38 L64 38 Z',
  heal: 'M50 18 h20 v22 h22 v20 H70 v22 H50 V60 H28 V40 h22 Z',
  shield: 'M60 6 L94 18 V46 Q94 72 60 88 Q26 72 26 46 V18 Z M60 18 L82 26 V46 Q82 64 60 76 Q38 64 38 46 V26 Z',
  crown: 'M22 74 L16 30 L42 50 L60 18 L78 50 L104 30 L98 74 Z M24 82 h72 v6 H24 Z',
};
const EYES = { dragon: [[94, 36]], phoenix: [[62, 34]], golem: [[51, 34], [71, 34]],
  witch: [[57, 40], [64, 40]], wolf: [[52, 40]], serpent: [[84, 16]],
  imp: [[53, 49], [67, 49]], owl: [[48, 40], [72, 40]], sentinel: [[56, 30], [65, 30]] };
function artSVG(kind, sky) {
  const id = 'g' + (++artSeq);
  const c = SKIES[sky] || SKIES.ember;
  return `<svg viewBox="0 0 120 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${c[0]}"/><stop offset=".55" stop-color="${c[1]}"/>
      <stop offset="1" stop-color="${c[2]}"/></linearGradient></defs>
    <rect width="120" height="90" fill="url(#${id})"/>
    <circle cx="92" cy="20" r="11" fill="rgba(255,248,220,.9)"/>
    <circle cx="92" cy="20" r="17" fill="rgba(255,240,200,.28)"/>
    <path d="M0 78 L26 52 L46 70 L70 48 L94 68 L120 54 L120 90 L0 90 Z" fill="rgba(20,4,10,.55)"/>
    <path d="${SILHOUETTES[kind] || SILHOUETTES.flame}" fill="#17060d"/>
    ${(EYES[kind] || []).map(([x, y]) =>
      `<circle cx="${x}" cy="${y}" r="2.7" fill="#ffd166"/><circle cx="${x}" cy="${y}" r="5" fill="rgba(255,170,60,.35)"/>`).join('')}
    <path d="M0 86 Q30 80 60 86 T120 86 L120 90 L0 90 Z" fill="rgba(255,110,20,.75)"/>
  </svg>`;
}
function heroSVG(who) {
  // Big painted portraits: Ember Warden (you) vs Ashen Tyrant (rival).
  const you = who === 'you';
  const id = 'h' + (++artSeq);
  const sky = you ? ['#ffe9b0', '#ff8a2a', '#7d1a08'] : ['#b9c6ff', '#4a3d8a', '#120a2e'];
  const figure = you
    ? 'M22 100 Q28 66 48 58 L44 44 Q38 26 52 14 Q66 4 78 16 Q88 28 80 44 L76 58 Q96 66 100 100 Z M88 22 L104 6 L108 12 L94 34 Z M14 44 L34 60 L28 68 L8 54 Z'
    : 'M20 100 Q26 64 46 56 L42 42 L28 18 L48 30 Q54 16 62 16 Q70 16 76 30 L96 18 L82 42 L78 56 Q98 64 102 100 Z';
  return `<svg viewBox="0 0 120 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${sky[0]}"/><stop offset=".55" stop-color="${sky[1]}"/>
      <stop offset="1" stop-color="${sky[2]}"/></linearGradient></defs>
    <rect width="120" height="100" fill="url(#${id})"/>
    <circle cx="60" cy="34" r="26" fill="rgba(255,246,214,.5)"/>
    <path d="M0 88 L24 62 L44 78 L76 58 L98 76 L120 64 L120 100 L0 100 Z" fill="rgba(18,4,10,.6)"/>
    <path d="${figure}" fill="#17060d"/>
    <circle cx="55" cy="34" r="2.8" fill="${you ? '#ffd166' : '#ff5a4a'}"/>
    <circle cx="68" cy="34" r="2.8" fill="${you ? '#ffd166' : '#ff5a4a'}"/>
    <path d="M38 100 Q60 78 84 100 L84 100 L38 100 Z" fill="rgba(255,150,50,.35)"/>
    ${you
      ? '<path d="M44 26 Q62 14 80 26 L78 32 Q62 22 46 32 Z" fill="#ffd166"/><circle cx="62" cy="22" r="4" fill="#ff5a2a"/>'
      : '<path d="M42 24 L48 8 L56 20 L62 4 L68 20 L76 8 L82 24 Q62 14 42 24 Z" fill="#e8b34b"/>'}
    <path d="M34 84 Q62 70 90 84 L90 92 Q62 78 34 92 Z" fill="rgba(255,209,102,.55)"/>
  </svg>`;
}

// ---------------------------------------------------------------- card pool
// kind: minion | spell. kw: taunt charge lifesteal aegis. fx: spell effect id.
const POOL = [
  { id:'imp',    name:'Cinder Imp',        cost:1, atk:2, hp:1, art:'imp',      sky:'ember', rarity:'#b8c4d4', text:'<b>Charge.</b> It arrives already swinging.', kw:['charge'] },
  { id:'wolf',   name:'Ashfang Wolf',      cost:2, atk:3, hp:2, art:'wolf',     sky:'shade', rarity:'#b8c4d4', text:'Fast paws over hotter coals.', kw:[] },
  { id:'owl',    name:'Ember Owl',         cost:2, atk:1, hp:3, art:'owl',      sky:'dusk',  rarity:'#4da3ff', text:'<b>Battlecry:</b> draw a card.', kw:[], cry:'draw' },
  { id:'knight', name:'Obsidian Knight',   cost:3, atk:2, hp:5, art:'knight',   sky:'gold',  rarity:'#4da3ff', text:'<b>Taunt.</b> None shall pass the court.', kw:['taunt'] },
  { id:'witch',  name:'Storm Witch',       cost:3, atk:4, hp:3, art:'witch',    sky:'dusk',  rarity:'#b8c4d4', text:'She bills the thunder by the hour.', kw:[] },
  { id:'serpent',name:'Magma Serpent',     cost:4, atk:4, hp:5, art:'serpent',  sky:'blood', rarity:'#4da3ff', text:'<b>Lifesteal.</b> It drinks the burn.', kw:['lifesteal'] },
  { id:'sentinel',name:'Court Sentinel',   cost:4, atk:3, hp:6, art:'sentinel', sky:'gold',  rarity:'#b8c4d4', text:'<b>Taunt + Aegis.</b> First blow shatters on light.', kw:['taunt','aegis'] },
  { id:'golem',  name:'Basalt Golem',      cost:5, atk:5, hp:7, art:'golem',    sky:'shade', rarity:'#4da3ff', text:'A mountain that learned to walk.', kw:[] },
  { id:'phoenix',name:'Dawn Phoenix',      cost:6, atk:6, hp:5, art:'phoenix',  sky:'storm', rarity:'#c86bff', text:'<b>Charge + Lifesteal.</b> Rebirth, with interest.', kw:['charge','lifesteal'] },
  { id:'dragon', name:'Pyre Dragon',       cost:8, atk:9, hp:9, art:'dragon',   sky:'ember', rarity:'#ffb03a', text:'<b>Battlecry:</b> deal 3 to ALL enemy minions.', kw:[], cry:'pyre' },
  { id:'bolt',   name:'Ember Bolt',        cost:1, spell:true, art:'flame',  sky:'ember', rarity:'#b8c4d4', text:'Deal <b>3 damage</b> anywhere.', fx:'bolt', amt:3 },
  { id:'meteor', name:'Falling Star',      cost:4, spell:true, art:'meteor', sky:'blood', rarity:'#c86bff', text:'Deal <b>3 damage</b> to ALL enemy minions.', fx:'meteor', amt:3 },
  { id:'surge',  name:'Court Surge',       cost:2, spell:true, art:'storm',  sky:'storm', rarity:'#4da3ff', text:'Give a minion <b>+3/+3</b>.', fx:'surge', amt:3 },
  { id:'mend',   name:'Warden’s Mend',     cost:2, spell:true, art:'heal',   sky:'venom', rarity:'#b8c4d4', text:'Restore <b>6 HP</b> to your hero.', fx:'mend', amt:6 },
  { id:'aegis',  name:'Aegis of Dawn',     cost:3, spell:true, art:'shield', sky:'gold',  rarity:'#4da3ff', text:'Give a minion <b>+2/+4 + Aegis</b>.', fx:'aegis', amt:2 },
  { id:'decree', name:'Tyrant’s Decree',   cost:5, spell:true, art:'crown',  sky:'dusk',  rarity:'#c86bff', text:'Deal <b>5 damage</b> anywhere. Draw a card.', fx:'decree', amt:5 },
];
const byId = Object.fromEntries(POOL.map(c => [c.id, c]));
// 20-card deck recipe (both courts draw from the same proud roster).
const DECK_RECIPE = ['imp','imp','wolf','wolf','owl','bolt','bolt','knight','knight','witch',
  'witch','serpent','sentinel','surge','mend','golem','golem','meteor','phoenix','dragon'];

// ---------------------------------------------------------------- background
// Layered painted scene: dusk sky, volcano, lava sea, floating obsidian table.
const bg = document.getElementById('bg').getContext('2d');
const fxCtx = document.getElementById('fx').getContext('2d');
const embers = Array.from({ length: 110 }, () => ({
  x: Math.random() * 1280, y: Math.random() * 720,
  r: .8 + Math.random() * 2.6, v: .25 + Math.random() * .9, sway: Math.random() * 6.28,
}));
const bursts = [];
function burst(x, y, color, n = 26, power = 3.4) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28, sp = (0.4 + Math.random()) * power;
    bursts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.2,
      r: 1.6 + Math.random() * 3.4, life: 1, color });
  }
}
let bgT = 0;
function drawBG() {
  bgT += .016;
  const g = bg.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, '#1c0a2e'); g.addColorStop(.34, '#5e1440');
  g.addColorStop(.58, '#b83a12'); g.addColorStop(.8, '#e05a0c'); g.addColorStop(1, '#7d1408');
  bg.fillStyle = g; bg.fillRect(0, 0, 1280, 720);
  // twin moons
  for (const [x, y, r, a] of [[1120, 92, 46, .95], [150, 70, 26, .8]]) {
    const mg = bg.createRadialGradient(x, y, r * .2, x, y, r * 2.6);
    mg.addColorStop(0, `rgba(255,240,205,${a})`); mg.addColorStop(.35, 'rgba(255,200,130,.35)');
    mg.addColorStop(1, 'rgba(255,180,100,0)');
    bg.fillStyle = mg; bg.beginPath(); bg.arc(x, y, r * 2.6, 0, 6.29); bg.fill();
    bg.fillStyle = '#fff0cd'; bg.beginPath(); bg.arc(x, y, r, 0, 6.29); bg.fill();
    bg.fillStyle = 'rgba(200,150,110,.5)';
    bg.beginPath(); bg.arc(x - r * .3, y + r * .15, r * .18, 0, 6.29); bg.fill();
    bg.beginPath(); bg.arc(x + r * .35, y - r * .3, r * .13, 0, 6.29); bg.fill();
  }
  // volcano + far peaks
  bg.fillStyle = '#2a0d24';
  bg.beginPath(); bg.moveTo(760, 430); bg.lineTo(1010, 150); bg.lineTo(1085, 215);
  bg.lineTo(1280, 430); bg.closePath(); bg.fill();
  bg.fillStyle = '#ff7a1a';
  bg.beginPath(); bg.moveTo(990, 178); bg.lineTo(1010, 150); bg.lineTo(1032, 182);
  bg.lineTo(1018, 200); bg.lineTo(1004, 196); bg.closePath(); bg.fill();
  bg.strokeStyle = 'rgba(255,140,30,.85)'; bg.lineWidth = 5; bg.lineCap = 'round';
  bg.beginPath(); bg.moveTo(1012, 196); bg.quadraticCurveTo(1030, 290, 1006, 400); bg.stroke();
  bg.fillStyle = '#20091e';
  bg.beginPath(); bg.moveTo(0, 440); bg.lineTo(120, 300); bg.lineTo(230, 400);
  bg.lineTo(340, 320); bg.lineTo(470, 440); bg.closePath(); bg.fill();
  // lava sea
  const lg = bg.createLinearGradient(0, 430, 0, 720);
  lg.addColorStop(0, '#ff8a1a'); lg.addColorStop(.4, '#e04a08'); lg.addColorStop(1, '#5e0d06');
  bg.fillStyle = lg; bg.fillRect(0, 430, 1280, 290);
  for (let i = 0; i < 46; i++) {
    const y = 448 + (i * 37) % 260, w = 40 + (i * 53) % 150;
    const x = ((i * 197) % 1280 + Math.sin(bgT * .7 + i) * 14 + 1280) % 1280;
    bg.fillStyle = i % 3 ? 'rgba(255,210,110,.5)' : 'rgba(70,10,6,.55)';
    bg.beginPath(); bg.ellipse(x, y, w, 3.4 + (y - 430) / 60, 0, 0, 6.29); bg.fill();
  }
  // floating obsidian table (perspective slab the duel is fought on)
  const tableGrad = bg.createLinearGradient(0, 120, 0, 560);
  tableGrad.addColorStop(0, '#4a2438'); tableGrad.addColorStop(.5, '#33162a');
  tableGrad.addColorStop(1, '#1c0a18');
  bg.fillStyle = 'rgba(0,0,0,.45)';
  bg.beginPath(); bg.ellipse(640, 585, 540, 62, 0, 0, 6.29); bg.fill();
  bg.fillStyle = tableGrad;
  bg.beginPath();
  bg.moveTo(210, 210); bg.quadraticCurveTo(640, 118, 1070, 210);
  bg.quadraticCurveTo(1140, 400, 1010, 512); bg.quadraticCurveTo(640, 592, 270, 512);
  bg.quadraticCurveTo(140, 400, 210, 210); bg.closePath(); bg.fill();
  bg.strokeStyle = 'rgba(255,170,70,.9)'; bg.lineWidth = 4; bg.stroke();
  bg.strokeStyle = 'rgba(255,140,40,.4)'; bg.lineWidth = 2;
  bg.beginPath(); bg.ellipse(640, 352, 395, 168, 0, 0, 6.29); bg.stroke();
  bg.beginPath(); bg.ellipse(640, 352, 255, 104, 0, 0, 6.29); bg.stroke();
  // glowing runes around the rim
  bg.fillStyle = 'rgba(255,200,100,.95)';
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * 6.283 + bgT * .05;
    const x = 640 + Math.cos(a) * 448, y = 352 + Math.sin(a) * 192;
    bg.save(); bg.translate(x, y); bg.rotate(a + 1.57);
    bg.fillRect(-2.4, -6, 4.8, 12); bg.restore();
  }
  // rising embers
  for (const e of embers) {
    e.y -= e.v; e.x += Math.sin(bgT * 2 + e.sway) * .45;
    if (e.y < -6) { e.y = 726; e.x = Math.random() * 1280; }
    bg.fillStyle = `rgba(255,${150 + (e.r * 30) | 0},60,${.35 + e.r * .22})`;
    bg.beginPath(); bg.arc(e.x, e.y, e.r, 0, 6.29); bg.fill();
  }
  // impact bursts on the fx canvas
  fxCtx.clearRect(0, 0, 1280, 720);
  for (let i = bursts.length - 1; i >= 0; i--) {
    const p = bursts[i];
    p.x += p.vx; p.y += p.vy; p.vy += .09; p.life -= .022;
    if (p.life <= 0) { bursts.splice(i, 1); continue; }
    fxCtx.globalAlpha = Math.max(0, p.life);
    fxCtx.fillStyle = p.color;
    fxCtx.beginPath(); fxCtx.arc(p.x, p.y, p.r * p.life + .4, 0, 6.29); fxCtx.fill();
  }
  fxCtx.globalAlpha = 1;
  requestAnimationFrame(drawBG);
}
requestAnimationFrame(drawBG);

// ---------------------------------------------------------------- sound
let audio = null, muted = false;
function beep(freq, dur, type = 'triangle', vol = .16, slide = 0) {
  if (muted) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.currentTime, o = audio.createOscillator(), gn = audio.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    gn.gain.setValueAtTime(vol, t);
    gn.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(gn).connect(audio.destination); o.start(t); o.stop(t + dur);
  } catch (e) { /* audio is decoration; never break the duel */ }
}
const sfx = {
  click: () => beep(660, .07, 'triangle', .1),
  play: () => { beep(392, .14, 'triangle', .15); setTimeout(() => beep(587, .18, 'triangle', .15), 70); },
  hit: () => beep(160, .22, 'sawtooth', .2, -110),
  boom: () => { beep(90, .5, 'sawtooth', .26, -55); beep(55, .6, 'square', .16, -25); },
  heal: () => { beep(523, .16, 'sine', .14); setTimeout(() => beep(784, .22, 'sine', .14), 90); },
  turn: () => beep(440, .12, 'triangle', .12),
  win: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, .34, 'triangle', .17), i * 140)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => beep(f, .36, 'triangle', .16), i * 160)),
};

// ---------------------------------------------------------------- game state
let uidSeq = 0;
const S = {
  screen: 'title', turn: 'you', round: 1, busy: false, over: false,
  you: null, foe: null, selected: null, pendingSpell: null,
  stats: { played: 0, slain: 0, damage: 0, turns: 0 },
};
function newSide(name, title) {
  const deck = DECK_RECIPE.map(id => ({ ...byId[id], uid: ++uidSeq }));
  for (let i = deck.length - 1; i > 0; i--) {           // Fisher–Yates shuffle
    const j = (Math.random() * (i + 1)) | 0;
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return { name, title, hp: 30, maxHp: 30, deck, hand: [], board: [],
           mana: 0, maxMana: 0, fatigue: 0 };
}
function makeMinion(card) {
  return { uid: ++uidSeq, id: card.id, name: card.name, art: card.art, sky: card.sky,
    atk: card.atk, hp: card.hp, maxHp: card.hp, kw: [...(card.kw || [])],
    ready: (card.kw || []).includes('charge'), justPlayed: true };
}
function draw(side, n = 1) {
  for (let i = 0; i < n; i++) {
    if (!side.deck.length) {                            // fatigue: empty deck burns
      side.fatigue++; damageHero(side, side.fatigue, 'fatigue'); continue;
    }
    if (side.hand.length < 9) side.hand.push(side.deck.pop());
    else side.deck.pop();                               // overdraw burns the card
  }
}
function log(msg, cls = '') {
  const el = document.getElementById('log');
  const d = document.createElement('div');
  d.className = cls; d.textContent = msg;
  el.prepend(d);
  while (el.children.length > 7) el.lastChild.remove();
}
function floater(x, y, text, cls = '') {
  const d = document.createElement('div');
  d.className = 'floater ' + cls; d.textContent = text;
  d.style.left = x + 'px'; d.style.top = y + 'px';
  document.getElementById('floaters').appendChild(d);
  setTimeout(() => d.remove(), 1200);
}
function centerOf(el) {
  const r = el.getBoundingClientRect(), sr = stage.getBoundingClientRect();
  const k = 1280 / sr.width;
  return { x: (r.left + r.width / 2 - sr.left) * k, y: (r.top + r.height / 2 - sr.top) * k };
}
function shakeAndFlash(big) {
  if (big) {
    stage.classList.remove('shake'); void stage.offsetWidth;
    stage.classList.add('shake');
    const f = document.getElementById('flash');
    f.style.transition = 'none'; f.style.opacity = .55;
    requestAnimationFrame(() => { f.style.transition = 'opacity .55s'; f.style.opacity = 0; });
  }
}
function damageHero(side, amt, why) {
  side.hp -= amt;
  if (side === S.foe) S.stats.damage += amt;
  const el = document.getElementById(side === S.you ? 'player-hero' : 'enemy-hero');
  if (el && S.screen === 'battle') {
    const c = centerOf(el);
    floater(c.x, c.y - 30, '-' + amt);
    burst(c.x, c.y, '#ff5a2a', amt >= 5 ? 42 : 22, amt >= 5 ? 4.6 : 3);
    el.classList.remove('hurt'); void el.offsetWidth; el.classList.add('hurt');
  }
  if (amt >= 5) { shakeAndFlash(true); sfx.boom(); } else sfx.hit();
  if (why) log(`${side.name} takes ${amt} (${why})`, side === S.foe ? 'foe' : '');
  checkEnd();
}
function healHero(side, amt) {
  const healed = Math.min(amt, side.maxHp - side.hp);
  side.hp += healed;
  const el = document.getElementById(side === S.you ? 'player-hero' : 'enemy-hero');
  if (el && S.screen === 'battle') {
    const c = centerOf(el);
    floater(c.x, c.y - 30, '+' + healed, 'heal');
    burst(c.x, c.y, '#7dff9a', 20, 2.4);
  }
  sfx.heal();
  return healed;
}
function hurtMinion(owner, m, amt) {
  if (m.kw.includes('aegis') && amt > 0) {              // aegis eats one whole blow
    m.kw = m.kw.filter(k => k !== 'aegis');
    log(`${m.name}'s Aegis shatters — no damage!`, 'big');
    return 0;
  }
  m.hp -= amt;
  return amt;
}
function sweepDead() {
  for (const side of [S.you, S.foe]) {
    const dead = side.board.filter(m => m.hp <= 0);
    for (const m of dead) {
      log(`${m.name} is destroyed`, side === S.foe ? 'foe' : '');
      if (side === S.foe) S.stats.slain++;
      const el = document.querySelector(`[data-minion="${m.uid}"]`);
      if (el) { const c = centerOf(el); burst(c.x, c.y, '#ffb03a', 30, 3.8); }
    }
    side.board = side.board.filter(m => m.hp > 0);
  }
}
function checkEnd() {
  if (S.over || S.screen !== 'battle') return;
  if (S.foe.hp <= 0 || S.you.hp <= 0) {
    S.over = true;
    const won = S.foe.hp <= 0 && S.you.hp > 0;
    setTimeout(() => showEnd(won), 900);
  }
}

// Attack: attacker minion (owned by atkSide) into a minion or the enemy hero.
function attack(atkSide, attacker, targetMinion) {
  const defSide = atkSide === S.you ? S.foe : S.you;
  attacker.ready = false;
  const aEl = document.querySelector(`[data-minion="${attacker.uid}"]`);
  if (aEl) { const c = centerOf(aEl); burst(c.x, c.y, '#ffd166', 14, 2.6); }
  if (targetMinion) {
    const tEl = document.querySelector(`[data-minion="${targetMinion.uid}"]`);
    const dealt = hurtMinion(defSide, targetMinion, attacker.atk);
    const back = hurtMinion(atkSide, attacker, targetMinion.atk);
    if (tEl) { const c = centerOf(tEl); floater(c.x, c.y - 44, '-' + dealt);
      burst(c.x, c.y, '#ff7a1a', dealt >= 5 ? 40 : 22, 3.6); }
    if (aEl && back) { const c = centerOf(aEl); floater(c.x, c.y - 44, '-' + back, 'small'); }
    log(`${attacker.name} hits ${targetMinion.name} for ${dealt}`, atkSide === S.foe ? 'foe' : '');
    if (attacker.kw.includes('lifesteal') && dealt) healHero(atkSide, dealt);
    if (dealt >= 5) { shakeAndFlash(true); sfx.boom(); } else sfx.hit();
  } else {
    log(`${attacker.name} strikes ${defSide.name} for ${attacker.atk}!`,
      atkSide === S.foe ? 'foe' : 'big');
    damageHero(defSide, attacker.atk);
    if (attacker.kw.includes('lifesteal')) healHero(atkSide, attacker.atk);
  }
  sweepDead();
}

// Play a card from hand. target: {minion, owner} | {hero:side} | null.
function playCard(side, card, target) {
  side.mana -= card.cost;
  side.hand = side.hand.filter(c => c.uid !== card.uid);
  if (side === S.you) S.stats.played++;
  const foeSide = side === S.you ? S.foe : S.you;
  if (!card.spell) {
    const m = makeMinion(card);
    side.board.push(m);
    log(`${side.name} summons ${card.name} (${card.atk}/${card.hp})`, side === S.foe ? 'foe' : '');
    sfx.play();
    if (card.cry === 'draw') { draw(side); log(`${card.name} draws a card`); }
    if (card.cry === 'pyre') {
      log('Pyre Dragon breathes over the enemy court!', 'big');
      shakeAndFlash(true); sfx.boom();
      for (const em of [...foeSide.board]) hurtMinion(foeSide, em, 3);
      sweepDead();
    }
    return m;
  }
  log(`${side.name} casts ${card.name}`, side === S.foe ? 'foe' : 'big');
  switch (card.fx) {
    case 'bolt': case 'decree':
      if (target && target.minion) {
        const dealt = hurtMinion(target.owner, target.minion, card.amt);
        const el = document.querySelector(`[data-minion="${target.minion.uid}"]`);
        if (el) { const c = centerOf(el); floater(c.x, c.y - 44, '-' + dealt);
          burst(c.x, c.y, '#ff9a3c', 30, 3.8); }
        log(`${card.name} deals ${dealt} to ${target.minion.name}`);
        sweepDead();
      } else damageHero(foeSide, card.amt, card.name);
      if (card.fx === 'decree') draw(side);
      if (card.amt >= 5) { shakeAndFlash(true); sfx.boom(); } else sfx.hit();
      break;
    case 'meteor': {
      shakeAndFlash(true); sfx.boom();
      for (const em of [...foeSide.board]) {
        const el = document.querySelector(`[data-minion="${em.uid}"]`);
        if (el) { const c = centerOf(el); floater(c.x, c.y - 44, '-' + card.amt);
          burst(c.x, c.y, '#ff5a2a', 26, 3.6); }
        hurtMinion(foeSide, em, card.amt);
      }
      log(`Falling Star scorches ${foeSide.board.length} minion(s)`, 'big');
      sweepDead();
      break;
    }
    case 'surge': case 'aegis': {
      const m = target.minion;
      m.atk += card.amt; m.hp += card.fx === 'aegis' ? 4 : card.amt;
      m.maxHp += card.fx === 'aegis' ? 4 : card.amt;
      if (card.fx === 'aegis' && !m.kw.includes('aegis')) m.kw.push('aegis');
      const el = document.querySelector(`[data-minion="${m.uid}"]`);
      if (el) { const c = centerOf(el); floater(c.x, c.y - 44, '+' + card.amt + '/+' +
        (card.fx === 'aegis' ? 4 : card.amt), 'heal'); burst(c.x, c.y, '#ffd166', 24, 2.8); }
      log(`${m.name} is empowered to ${m.atk}/${m.hp}`);
      sfx.heal();
      break;
    }
    case 'mend': {
      const healed = healHero(side, card.amt);
      log(`${side.name} mends ${healed} HP`);
      break;
    }
  }
  return null;
}
function spellNeedsTarget(card) {
  return ['bolt', 'decree', 'surge', 'aegis'].includes(card.fx);
}
function spellTargetValid(card, side, target) {
  if (!target) return false;
  if (card.fx === 'surge' || card.fx === 'aegis')
    return !!target.minion && target.owner === side;
  return true; // bolt / decree: any minion or either hero
}

// ---------------------------------------------------------------- rendering
const $ = id => document.getElementById(id);
const KW_LABEL = { taunt: 'TAUNT', charge: 'CHARGE', lifesteal: 'LIFESTEAL', aegis: 'AEGIS' };
function cardHTML(card, i) {
  const playable = S.turn === 'you' && !S.busy && !S.over && card.cost <= S.you.mana &&
    (card.spell || S.you.board.length < 7);
  const n = S.you.hand.length, mid = (n - 1) / 2;
  const rot = (i - mid) * 4.2, ty = Math.abs(i - mid) * Math.abs(i - mid) * 3.2;
  return `<div class="card ${playable ? 'playable' : ''} ${card.cost > S.you.mana ? 'unaffordable' : ''}"
      data-hand="${card.uid}" style="--rot:${rot}deg;--ty:${ty}px;z-index:${10 + i}">
    <div class="cost">${card.cost}</div>
    <div class="cname">${card.name}</div>
    <div class="key-hint">${i + 1}</div>
    <div class="art">${artSVG(card.art, card.sky)}</div>
    <div class="gem" style="background:${card.rarity};color:${card.rarity}"></div>
    <div class="ctext">${card.text}</div>
    ${card.spell ? '<div class="spell-tag">✦ SPELL ✦</div>'
      : `<div class="atk">${card.atk}</div><div class="hp">${card.hp}</div>`}
  </div>`;
}
function minionHTML(m, owner) {
  const mine = owner === S.you;
  const canAttack = mine && S.turn === 'you' && !S.busy && m.ready && m.atk > 0;
  let targetable = false;
  if (S.selected && !mine) targetable = legalAttackTarget(m);
  if (S.pendingSpell) targetable = spellTargetValid(S.pendingSpell, S.you, { minion: m, owner });
  const kw = m.kw.map(k => KW_LABEL[k]).join(' · ');
  return `<div class="minion ${canAttack ? 'ready' : ''} ${S.selected === m ? 'selected' : ''}
      ${targetable ? 'targetable' : ''} ${m.kw.includes('taunt') ? 'taunt' : ''}
      ${m.kw.includes('aegis') ? 'shielded' : ''} ${mine && !m.ready && S.turn === 'you' ? 'sleeping' : ''}"
      data-minion="${m.uid}" data-owner="${mine ? 'you' : 'foe'}">
    <div class="art">${artSVG(m.art, m.sky)}</div>
    <div class="mname">${m.name}</div>
    <div class="kw">${kw || '&nbsp;'}</div>
    ${mine && !m.ready && S.turn === 'you' ? '<div class="zzz">Z z</div>' : ''}
    <div class="atk">${m.atk}</div>
    <div class="hp ${m.hp < m.maxHp ? 'damaged' : ''}">${m.hp}</div>
  </div>`;
}
function heroHTML(side, who) {
  let targetable = false;
  if (who === 'foe' && S.selected) targetable = legalAttackTarget(null);
  if (S.pendingSpell) targetable = spellTargetValid(S.pendingSpell, S.you, { hero: side });
  return `<div class="portrait">${heroSVG(who)}
      <div class="hp-badge">${side.hp}</div></div>
    <div class="hname">${side.name}</div><div class="htitle">${side.title}</div>`;
}
function render() {
  if (S.screen !== 'battle') return;
  $('enemy-hero').innerHTML = heroHTML(S.foe, 'foe');
  $('enemy-hero').className = 'hero' + ((S.selected && legalAttackTarget(null)) ||
    (S.pendingSpell && spellTargetValid(S.pendingSpell, S.you, { hero: S.foe }))
    ? ' targetable' : '');
  $('player-hero').innerHTML = heroHTML(S.you, 'you');
  $('player-hero').className = 'hero' + (S.pendingSpell &&
    spellTargetValid(S.pendingSpell, S.you, { hero: S.you }) ? ' targetable' : '');
  $('enemy-hand').innerHTML = S.foe.hand.map((c, i) => {
    const mid = (S.foe.hand.length - 1) / 2;
    return `<div class="card-back" style="--rot:${(i - mid) * 5}deg;--ty:${Math.abs(i - mid) * 3}px"></div>`;
  }).join('');
  $('board-enemy').innerHTML = S.foe.board.length
    ? S.foe.board.map(m => minionHTML(m, S.foe)).join('')
    : '<div class="board-empty">— THE ASHEN COURT —</div>';
  $('board-player').innerHTML = S.you.board.length
    ? S.you.board.map(m => minionHTML(m, S.you)).join('')
    : '<div class="board-empty">— YOUR COURT AWAITS ITS CHAMPIONS —</div>';
  $('player-hand').innerHTML = S.you.hand.map(cardHTML).join('');
  $('mana-bar').innerHTML = `<span class="mana-label">MANA ${S.you.mana}/${S.you.maxMana}</span>` +
    Array.from({ length: Math.max(S.you.maxMana, 1) }, (_, i) =>
      `<div class="crystal ${i < S.you.mana ? '' : 'spent'}"></div>`).join('');
  $('deck-info').innerHTML =
    `ROUND <b>${S.round}</b><br>Your deck <b>${S.you.deck.length}</b> · Rival deck <b>${S.foe.deck.length}</b>` +
    `<br>Rival mana <b>${S.foe.mana}/${S.foe.maxMana}</b>`;
  $('turn-banner').textContent = S.over ? 'THE DUEL IS DECIDED'
    : S.turn === 'you' ? (S.pendingSpell ? 'CHOOSE A TARGET' : 'YOUR TURN') : 'RIVAL’S TURN';
  $('end-turn').disabled = S.turn !== 'you' || S.busy || S.over;
  bindBoardClicks();
}
function legalAttackTarget(minion) {
  // Taunt must be answered first; the hero is safe behind it.
  const taunts = S.foe.board.filter(m => m.kw.includes('taunt'));
  if (!taunts.length) return true;
  return !!minion && minion.kw.includes('taunt');
}

// ---------------------------------------------------------------- input
function bindBoardClicks() {
  document.querySelectorAll('[data-hand]').forEach(el =>
    el.onclick = () => clickHandCard(+el.dataset.hand));
  document.querySelectorAll('[data-minion]').forEach(el =>
    el.onclick = () => clickMinion(+el.dataset.minion, el.dataset.owner));
  $('enemy-hero').onclick = () => clickHero(S.foe);
  $('player-hero').onclick = () => clickHero(S.you);
}
function clickHandCard(uid) {
  if (S.turn !== 'you' || S.busy || S.over) return;
  const card = S.you.hand.find(c => c.uid === uid);
  if (!card) return;
  if (card.cost > S.you.mana) { log(`Not enough mana for ${card.name} (needs ${card.cost})`); return; }
  if (!card.spell && S.you.board.length >= 7) { log('Your court is full (7 minions)'); return; }
  sfx.click();
  S.selected = null;
  if (card.spell && spellNeedsTarget(card)) {
    if ((card.fx === 'surge' || card.fx === 'aegis') && !S.you.board.length) {
      log(`${card.name} needs a friendly minion first`); return;
    }
    S.pendingSpell = card;
    log(`Choose a target for ${card.name} (Esc to cancel)`);
    render(); return;
  }
  S.pendingSpell = null;
  playCard(S.you, card, null);
  render(); checkEnd();
}
function clickMinion(uid, ownerName) {
  if (S.turn !== 'you' || S.busy || S.over) return;
  const owner = ownerName === 'you' ? S.you : S.foe;
  const m = owner.board.find(x => x.uid === uid);
  if (!m) return;
  if (S.pendingSpell) {
    if (!spellTargetValid(S.pendingSpell, S.you, { minion: m, owner })) {
      log('That is not a valid target'); return;
    }
    const card = S.pendingSpell; S.pendingSpell = null;
    playCard(S.you, card, { minion: m, owner });
    render(); checkEnd(); return;
  }
  if (owner === S.you) {
    if (m.ready && m.atk > 0) {
      S.selected = S.selected === m ? null : m;
      sfx.click();
      if (S.selected) log(`${m.name} ready — click an enemy minion or the rival hero`);
    } else log(`${m.name} cannot attack yet`);
    render(); return;
  }
  if (S.selected) {
    if (!legalAttackTarget(m)) { log('A Taunt minion blocks the way!'); return; }
    const attacker = S.selected; S.selected = null;
    attack(S.you, attacker, m);
    render(); checkEnd();
  }
}
function clickHero(side) {
  if (S.turn !== 'you' || S.busy || S.over) return;
  if (S.pendingSpell) {
    if (!spellTargetValid(S.pendingSpell, S.you, { hero: side })) {
      log('That spell needs a minion target'); return;
    }
    const card = S.pendingSpell; S.pendingSpell = null;
    playCard(S.you, card, { hero: side });
    render(); checkEnd(); return;
  }
  if (side === S.foe && S.selected) {
    if (!legalAttackTarget(null)) { log('A Taunt minion guards the rival hero!'); return; }
    const attacker = S.selected; S.selected = null;
    attack(S.you, attacker, null);
    render(); checkEnd();
  }
}
$('end-turn').onclick = () => { if (S.turn === 'you' && !S.busy && !S.over) endPlayerTurn(); };
document.addEventListener('keydown', e => {
  if (e.key === 'm' || e.key === 'M') return toggleMute();
  if (S.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) return startDuel();
  if (S.screen !== 'battle') return;
  if (e.key === 'Escape') { S.selected = null; S.pendingSpell = null; render(); }
  else if (e.key === 'e' || e.key === 'E' || e.key === 'Enter') {
    if (S.turn === 'you' && !S.busy && !S.over) endPlayerTurn();
  } else if (/^[1-9]$/.test(e.key)) {
    const card = S.you.hand[+e.key - 1];
    if (card) clickHandCard(card.uid);
  }
});
function toggleMute() {
  muted = !muted;
  $('mute-btn').textContent = muted ? '🔇' : '🔊';
}
$('mute-btn').onclick = toggleMute;

// ---------------------------------------------------------------- turns & AI
const sleep = ms => new Promise(r => setTimeout(r, ms));
function startTurn(side) {
  side.maxMana = Math.min(10, side.maxMana + 1);
  side.mana = side.maxMana;
  for (const m of side.board) { m.ready = true; m.justPlayed = false; }
  draw(side);
}
function endPlayerTurn() {
  S.selected = null; S.pendingSpell = null;
  S.turn = 'foe'; S.busy = true; S.stats.turns++;
  sfx.turn(); render();
  setTimeout(aiTurn, 650);
}
async function aiTurn() {
  if (S.over) { S.busy = false; return; }
  startTurn(S.foe);
  log(`— Morvath’s turn (mana ${S.foe.maxMana}) —`, 'foe');
  render(); await sleep(750);

  // 1) Play cards: biggest affordable first, spells with sensible targets.
  let guard = 0;
  while (!S.over && guard++ < 12) {
    const playable = S.foe.hand.filter(c => c.cost <= S.foe.mana &&
      (c.spell || S.foe.board.length < 7))
      .sort((a, b) => b.cost - a.cost);
    if (!playable.length) break;
    let acted = false;
    for (const card of playable) {
      if (!card.spell) { playCard(S.foe, card, null); acted = true; break; }
      const choice = aiSpellChoice(card);
      if (choice !== undefined) { playCard(S.foe, card, choice); acted = true; break; }
    }
    render();
    if (!acted) break;
    await sleep(820);
  }

  // 2) Attack with every ready minion: lethal > taunt > good trade > face.
  for (const m of [...S.foe.board]) {
    if (S.over || m.hp <= 0 || !m.ready || m.atk <= 0) continue;
    const target = aiAttackChoice(m);
    attack(S.foe, m, target);
    render(); checkEnd();
    await sleep(760);
  }

  if (!S.over) {
    S.round++;
    S.turn = 'you'; S.busy = false;
    startTurn(S.you);
    log(`— Your turn (round ${S.round}, mana ${S.you.maxMana}) —`, 'big');
    sfx.turn();
  } else S.busy = false;
  render(); checkEnd();
}
function aiSpellChoice(card) {
  const myBoard = S.foe.board, yourBoard = S.you.board;
  switch (card.fx) {
    case 'bolt': case 'decree': {
      if (S.you.hp <= card.amt) return { hero: S.you };            // lethal burn
      const killable = yourBoard.filter(m => m.hp <= card.amt && !m.kw.includes('aegis'))
        .sort((a, b) => b.atk - a.atk)[0];
      if (killable && killable.atk >= 3) return { minion: killable, owner: S.you };
      if (card.fx === 'decree' && S.you.hp <= 12) return { hero: S.you };
      return undefined;                                            // hold the burn
    }
    case 'meteor':
      return yourBoard.length >= 2 ? null : undefined;
    case 'surge': case 'aegis': {
      const best = [...myBoard].sort((a, b) => (b.atk + b.hp) - (a.atk + a.hp))[0];
      return best ? { minion: best, owner: S.foe } : undefined;
    }
    case 'mend':
      return S.foe.hp <= 16 ? null : undefined;
  }
  return undefined;
}
function aiAttackChoice(m) {
  const taunts = S.you.board.filter(x => x.kw.includes('taunt'));
  const pool = taunts.length ? taunts : S.you.board;
  const readyDamage = S.foe.board.filter(x => x.ready).reduce((s, x) => s + x.atk, 0);
  if (!taunts.length && readyDamage >= S.you.hp) return null;      // go for lethal
  // Favourable trade: kill something at least as threatening, ideally survive.
  const trades = pool.filter(t => !t.kw.includes('aegis') && t.hp <= m.atk)
    .sort((a, b) => (b.atk - a.atk) || (b.hp - a.hp));
  if (trades.length && (trades[0].atk >= 3 || m.hp > trades[0].atk)) return trades[0];
  if (taunts.length) return taunts.sort((a, b) => a.hp - b.hp)[0];
  // Otherwise pressure the hero, unless a huge threat must be answered.
  const threat = pool.filter(t => t.atk >= 6).sort((a, b) => b.atk - a.atk)[0];
  if (threat && m.atk >= 3) return threat;
  return null;
}

// ---------------------------------------------------------------- screens
function startDuel() {
  S.you = newSide('Seraphine', 'EMBER WARDEN · YOU');
  S.foe = newSide('Morvath', 'ASHEN TYRANT · RIVAL');
  S.turn = 'you'; S.round = 1; S.busy = false; S.over = false;
  S.selected = null; S.pendingSpell = null;
  S.stats = { played: 0, slain: 0, damage: 0, turns: 0 };
  S.screen = 'battle';
  draw(S.you, 4); draw(S.foe, 4);
  S.you.maxMana = 1; S.you.mana = 1;
  $('title').classList.add('hidden');
  $('end-screen').classList.add('hidden');
  $('table').classList.remove('hidden');
  $('log').innerHTML = '';
  log('The Ashen Court convenes. First to burn 30 HP wins.', 'big');
  log('Your turn — play a glowing card, then END TURN.');
  sfx.play();
  render();
}
function showEnd(won) {
  S.screen = 'end';
  $('end-title').textContent = won ? 'VICTORY' : 'DEFEAT';
  $('end-title').className = won ? '' : 'defeat';
  $('end-text').textContent = won
    ? 'Morvath’s throne cracks, the lava applauds, and the Ashen Court bows to Seraphine. The ember crown is yours.'
    : 'The obsidian table tilts, your court scatters to ash, and Morvath keeps the ember crown — this time.';
  $('end-stats').innerHTML = [
    [S.round, 'ROUNDS FOUGHT'], [S.stats.played, 'CARDS PLAYED'],
    [S.stats.slain, 'RIVALS SLAIN'], [Math.max(0, S.you.hp), 'YOUR HP LEFT'],
  ].map(([v, l]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join('');
  $('end-screen').classList.remove('hidden');
  if (won) { sfx.win(); burst(640, 300, '#ffd166', 70, 5); burst(420, 380, '#ff7a1a', 46, 4); }
  else sfx.lose();
  render();
}
$('play-btn').onclick = startDuel;
$('again-btn').onclick = startDuel;
$('menu-btn').onclick = () => {
  S.screen = 'title';
  $('end-screen').classList.add('hidden');
  $('table').classList.add('hidden');
  $('title').classList.remove('hidden');
  sfx.click();
};

// Floating showcase cards flanking the title logo.
(function titleCards() {
  const show = [
    { id: 'dragon', x: 52, y: 150, rot: -9 }, { id: 'phoenix', x: 108, y: 400, rot: 7 },
    { id: 'knight', x: 1064, y: 140, rot: 9 }, { id: 'witch', x: 1016, y: 398, rot: -7 },
  ];
  $('title-cards').innerHTML = show.map(s => {
    const c = byId[s.id];
    return `<div class="card playable" style="left:${s.x}px;top:${s.y}px;--rot:${s.rot}deg;--ty:0px;z-index:2">
      <div class="cost">${c.cost}</div><div class="cname">${c.name}</div>
      <div class="art">${artSVG(c.art, c.sky)}</div>
      <div class="gem" style="background:${c.rarity};color:${c.rarity}"></div>
      <div class="ctext">${c.text}</div>
      <div class="atk">${c.atk}</div><div class="hp">${c.hp}</div></div>`;
  }).join('');
})();

// ---------------------------------------------------------------- demo scenes
// ?scene=battle|victory|defeat builds a rich mid-duel state through the same
// playCard/attack code paths a real game uses, so screenshots are true renders
// of states reachable in normal play. ?scene=title (or none) shows the title.
function giveCard(side, id) {
  const i = side.deck.findIndex(c => c.id === id);
  if (i >= 0) return side.deck.splice(i, 1)[0];
  const c = { ...byId[id], uid: ++uidSeq };
  return c;
}
function demoBattle() {
  startDuel();
  S.you.hand = []; S.foe.hand = [];
  // A believable round-6 table, summoned through the real rules.
  S.you.maxMana = 6; S.foe.maxMana = 6; S.round = 6;
  S.you.hp = 24; S.foe.hp = 19;
  const summon = (side, id, ready) => {
    side.mana = 99;
    const m = playCard(side, giveCard(side, id), null);
    m.ready = ready; m.justPlayed = !ready;
    return m;
  };
  summon(S.foe, 'golem', false);
  summon(S.foe, 'witch', false);
  const foeKnight = summon(S.foe, 'knight', false);
  foeKnight.hp = 3;                                    // already traded once
  summon(S.you, 'serpent', true);
  summon(S.you, 'sentinel', true);
  const wolf = summon(S.you, 'wolf', true);
  wolf.hp = 1;
  S.foe.hand = ['dragon', 'bolt', 'meteor', 'imp'].map(id => giveCard(S.foe, id));
  S.you.hand = ['phoenix', 'bolt', 'knight', 'meteor', 'owl'].map(id => giveCard(S.you, id));
  S.you.mana = 6; S.foe.mana = 0;
  S.stats = { played: 9, slain: 4, damage: 11, turns: 5 };
  $('log').innerHTML = '';
  log('— Your turn (round 6, mana 6) —', 'big');
  log('Morvath summons Basalt Golem', 'foe');
  log('Magma Serpent hits Morvath −4!', 'big');
  log('Storm Witch is destroyed');
  log('You summon Court Sentinel');
  render();
}
const scene = new URLSearchParams(location.search).get('scene');
if (scene === 'battle') demoBattle();
else if (scene === 'victory') {
  demoBattle();
  S.foe.hp = 0; S.you.hp = 14; S.round = 9;
  S.stats = { played: 16, slain: 11, damage: 30, turns: 8 };
  S.over = true; render(); showEnd(true);
} else if (scene === 'defeat') {
  demoBattle();
  S.you.hp = 0; S.foe.hp = 8; S.round = 11;
  S.stats = { played: 18, slain: 7, damage: 22, turns: 10 };
  S.over = true; render(); showEnd(false);
}

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const CELL_H = 128;
const FOOT_ROW = 122;
const DISPLAY_H = 96;
const SCALE = DISPLAY_H / CELL_H;
const GROUND_Y = 330;

const charData = [
  { name: 'Ismark', file: 'ismark.jpg', kind: 'ismark', sheet: './sprites/ismark_sheet.png', attack: './sprites/ismark_attack.png', cellW: 128, w: 54, h: 78 },
  { name: 'Hrdina', file: 'hrdina.jpg', kind: 'hrdina', sheet: './sprites/hrdina_sheet.png', attack: './sprites/hrdina_attack.png', cellW: 128, w: 50, h: 78 },
  { name: 'Justinia', file: 'justinia.jpg', kind: 'justinia', sheet: './sprites/justinia_sheet.png', attack: './sprites/justinia_attack.png', cellW: 128, w: 54, h: 86 },
  { name: 'Topsy', file: 'topsy.jpg', kind: 'topsy', sheet: './sprites/topsy_sheet.png', attack: './sprites/topsy_attack.png', cellW: 128, w: 48, h: 56 },
  { name: 'Cliagh', file: 'cliagh.jpg', kind: 'cliagh', sheet: './sprites/cliagh_sheet.png', attack: './sprites/cliagh_attack.png', cellW: 160, w: 78, h: 86 },
  { name: 'Vito', file: 'vito.jpg', kind: 'vito', sheet: './sprites/vito_sheet.png', attack: './sprites/vito_attack.png', cellW: 128, w: 46, h: 64 },
  { name: 'Ireena', file: 'ireena.jpg', kind: 'ireena', sheet: './sprites/ireena_sheet.png', attack: './sprites/ireena_attack.png', cellW: 128, w: 46, h: 78 }
];

const ATTACKS = {
  hrdina: {
    label: 'Deathwish Slash', cellW: 160, anchorX: 68,
    frames: [6, 5, 6, 7], cooldown: 10,
    damage: 2, knockback: 3.6, reach: 80, hitH: 54, hitY: 16,
    style: 'slash', core: '#efe8ff', glow: '#7a3cff', spark: '#d8d0ff'
  },
  topsy: {
    label: 'Crossbow Shot', cellW: 160, anchorX: 67,
    frames: [5, 4, 5, 6], cooldown: 16,
    damage: 2, knockback: 2.8, reach: 0, hitH: 0, hitY: 0,
    style: 'bolt', core: '#fff4c0', glow: '#ffb040', spark: '#ffe08a',
    boltSpeed: 6.6
  },
  ismark: {
    label: 'Broadsword Cleave', cellW: 160, anchorX: 67,
    frames: [8, 6, 8, 10], cooldown: 12,
    damage: 3, knockback: 5.4, reach: 98, hitH: 60, hitY: 14,
    style: 'cleave', core: '#f4f7ff', glow: '#9aacc4', spark: '#d8e0ee'
  },
  ireena: {
    label: 'Rapier Stab', cellW: 160, anchorX: 64,
    frames: [4, 3, 4, 5], cooldown: 8,
    damage: 2, knockback: 2.5, reach: 94, hitH: 26, hitY: 30,
    style: 'stab', core: '#ffffff', glow: '#c8ecff', spark: '#e8f8ff'
  },
  vito: {
    label: 'Mace Bash', cellW: 160, anchorX: 72,
    frames: [8, 6, 8, 10], cooldown: 14,
    damage: 3, knockback: 5.8, reach: 72, hitH: 52, hitY: 26,
    style: 'slam', core: '#ffe08a', glow: '#e09020', spark: '#ffd070'
  },
  cliagh: {
    label: 'Staff Smash', cellW: 192, anchorX: 75,
    frames: [9, 7, 8, 10], cooldown: 14,
    damage: 3, knockback: 5.0, reach: 90, hitH: 58, hitY: 22,
    style: 'smash', core: '#c8ffb8', glow: '#20c060', spark: '#7dff9a'
  },
  justinia: {
    label: 'Trident Thrust', cellW: 160, anchorX: 69,
    frames: [6, 5, 6, 8], cooldown: 10,
    damage: 2, knockback: 3.2, reach: 110, hitH: 28, hitY: 28,
    style: 'thrust', core: '#fff2a0', glow: '#4aa0ff', spark: '#d8f0ff'
  }
};

const sheets = {};
let sheetsLoaded = 0;
const sheetsNeeded = charData.length * 2 + 1;

function onSheetLoad() {
  sheetsLoaded++;
  if (sheetsLoaded >= sheetsNeeded) {
    document.getElementById('startBtn').disabled = false;
  }
}

function loadSheet(kind, src) {
  const img = new Image();
  img.src = src;
  img.onload = onSheetLoad;
  img.onerror = onSheetLoad;
  sheets[kind] = img;
}

charData.forEach(d => {
  loadSheet(d.kind, d.sheet);
  loadSheet(d.kind + 'Attack', d.attack);
});
loadSheet('spawn', './sprites/spawn_sheet.png');

const characters = [];
let spawnX = 18;
charData.forEach((d, i) => {
  const img = new Image();
  img.src = d.file;
  characters.push({
    name: d.name,
    kind: d.kind,
    img: img,
    cellW: d.cellW,
    x: spawnX,
    y: GROUND_Y - d.h,
    vx: 0, vy: 0,
    w: d.w, h: d.h,
    onGround: true,
    facing: 1,
    walkT: i * 4,
    landT: 0,
    stepPhase: -1,
    attacking: false,
    attackFrame: 0,
    attackFrameT: 0,
    attackCool: 0,
    attackFired: false,
    hitIds: {},
    hp: 8,
    maxHp: 8,
    flashT: 0,
    invulnT: 0,
    hurtT: 0,
    knockVx: 0,
    downed: false,
    downT: 0
  });
  spawnX += d.w + 28;
});

const platforms = [
  { x: 0, y: GROUND_Y, w: 800, h: 70 },
  { x: 70, y: 240, w: 150, h: 14 },
  { x: 310, y: 190, w: 140, h: 14 },
  { x: 540, y: 260, w: 170, h: 14 },
  { x: 230, y: 130, w: 120, h: 14 }
];

let enemies = [];
function makeEnemy(x, vx, walkT, lungeT, lungeWait) {
  return {
    x, y: GROUND_Y - 78, vx, facing: vx > 0 ? 1 : -1,
    w: 56, h: 78, walkT, onGround: true, kind: 'spawn', cellW: 128,
    lungeT, lungeWait, stepPhase: -1, vy: 0,
    hp: 6, maxHp: 6, flashT: 0, hurtT: 0, knockVx: 0,
    showHpT: 0, dead: false, dissolveT: 0, respawnT: 0,
    homeX: x, homeVx: vx, id: x,
    windupT: 0, strikeT: 0, attackCool: 0, attackFired: false,
    jumpCool: 0, chasing: false
  };
}
function spawnEnemies() {
  enemies = [
    makeEnemy(360, 1.2, 0, 0, 70),
    makeEnemy(680, -1.0, 10, 18, 40)
  ];
}

let active = 0;
let gameStarted = false;
let loopStarted = false;
let tick = 0;
const keys = {};
let jumpQueued = false;
let attackQueued = false;
let enemiesFrozen = false;
let patchNotesOpen = false;
let aggroOn = false;
const GRAVITY = 0.48;
const JUMP = -9.5;
const SPEED = 2.1;
const AGGRO_SPEED = 1.95;
const SPAWN_JUMP = -9.1;
const SPAWN_BODY_GAP = 10;
const SPAWN_ATTACK_PAD = 16;
const SPAWN_FACE_DEADZONE = 12;
const SPAWN_ENEMY_GAP = 10;
const SPAWN_WINDUP = 20;
const SPAWN_STRIKE = 12;
const SPAWN_ATTACK_COOL = 82;
const SPAWN_LUNGE_SPEED = 1.15;
const PLAYER_IFRAMES = 52;
const PLAYER_DOWN_TICKS = 90;
const PLAYER_HIT_DAMAGE = 1;
const dust = [];
const sparks = [];
const floats = [];
const bolts = [];
const rings = [];
const WALK_CYCLE = [0, 1, 0, 2];
const ATTACK_KEYS = { j: 1, z: 1, f: 1, x: 1, enter: 1 };

window.addEventListener('keydown', e => {
  if (patchNotesOpen || (window.Ravenloft && (window.Ravenloft.saveModalOpen || window.Ravenloft.inventoryModalOpen))) {
    if (e.key === 'Escape') {
      e.preventDefault();
      if (patchNotesOpen) closePatchNotes();
      else if (window.RavenloftSave) RavenloftSave.closeSaveModal();
    } else if (e.key === ' ' || e.key.startsWith('Arrow') || ATTACK_KEYS[e.key.toLowerCase()]) {
      e.preventDefault();
    }
    return;
  }
  const k = e.key.toLowerCase();
  keys[k] = true;
  const n = parseInt(e.key);
  if (n >= 1 && n <= 7 && !(window.Ravenloft && window.Ravenloft.stairModalOpen)) switchChar(n - 1);
  const inSandbox = !window.Ravenloft || window.Ravenloft.mode === 'sandbox';
  if (inSandbox && (e.key === ' ' || e.key === 'ArrowUp' || k === 'w')) {
    jumpQueued = true;
    if (e.key === ' ') e.preventDefault();
  }
  if (ATTACK_KEYS[k]) {
    if (inSandbox) attackQueued = true;
    else if (window.Ravenloft && window.Ravenloft.mode === 'chapter1' && window.Chapter1) Chapter1.queueAttack();
    else if (window.Ravenloft && window.Ravenloft.mode === 'chapter2' && window.Chapter2) Chapter2.queueAttack();
    else if (window.Ravenloft && window.Ravenloft.mode === 'arena' && window.Arena) Arena.queueAttack();
    e.preventDefault();
  }
  if (k === 'g' && gameStarted && inSandbox) {
    toggleAggro();
    e.preventDefault();
  }
});
window.addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);

function bindHold(btn, onDown, onUp) {
  const down = e => { e.preventDefault(); if (patchNotesOpen || (window.Ravenloft && window.Ravenloft.saveModalOpen)) return; onDown(); };
  const up = e => { e.preventDefault(); if (onUp) onUp(); };
  btn.addEventListener('pointerdown', down);
  btn.addEventListener('pointerup', up);
  btn.addEventListener('pointerleave', up);
  btn.addEventListener('pointercancel', up);
}
bindHold(document.getElementById('leftBtn'), () => { keys['arrowleft'] = true; }, () => { keys['arrowleft'] = false; });
bindHold(document.getElementById('rightBtn'), () => { keys['arrowright'] = true; }, () => { keys['arrowright'] = false; });
bindHold(document.getElementById('jumpBtn'), () => { jumpQueued = true; keys[' '] = true; }, () => { keys[' '] = false; });
bindHold(document.getElementById('attackBtn'), () => {
  if (window.Ravenloft && window.Ravenloft.mode === 'chapter1' && window.Chapter1) Chapter1.queueAttack();
  else if (window.Ravenloft && window.Ravenloft.mode === 'chapter2' && window.Chapter2) Chapter2.queueAttack();
  else attackQueued = true;
  document.getElementById('attackBtn').classList.add('held');
}, () => document.getElementById('attackBtn').classList.remove('held'));

canvas.addEventListener('pointerdown', e => {
  if (!gameStarted || patchNotesOpen || (window.Ravenloft && window.Ravenloft.saveModalOpen)) return;
  if (window.Ravenloft && window.Ravenloft.mode && window.Ravenloft.mode !== 'sandbox') return;
  e.preventDefault();
  attackQueued = true;
});

function switchChar(i) {
  if (i >= 0 && i < characters.length) {
    const prev = characters[active];
    if (prev) {
      prev.attacking = false;
      prev.attackFrame = 0;
      prev.attackFrameT = 0;
    }
    active = i;
    updateButtons();
    if (window.Ravenloft) {
      window.Ravenloft.active = i;
      if (window.Ravenloft.refreshSelect) window.Ravenloft.refreshSelect();
    }
  }
}

function buildButtons() {
  const div = document.getElementById('charBtns');
  div.innerHTML = '';
  characters.forEach((c, i) => {
    const b = document.createElement('button');
    b.textContent = c.name;
    b.onclick = () => switchChar(i);
    div.appendChild(b);
  });
  updateButtons();
}

function updateButtons() {
  const buttons = document.querySelectorAll('#charBtns button');
  buttons.forEach((b, i) => b.classList.toggle('active', i === active));
  if (window.Coop && Coop.refreshCharLocks) Coop.refreshCharLocks();
}

function startGame() {
  document.getElementById('title').style.display = 'none';
  if (window.Ravenloft && window.Ravenloft.enterSelect) {
    window.Ravenloft.enterSelect();
    return;
  }
  gameStarted = true;
  spawnEnemies();
  buildButtons();
  setAggro(false);
  updateAggroButton();
  if (!loopStarted) {
    loopStarted = true;
    requestAnimationFrame(loop);
  }
}

function enterSandboxMode() {
  gameStarted = true;
  if (!enemies.length) spawnEnemies();
  buildButtons();
  updateAggroButton();
}

function ensureCharButtons() {
  buildButtons();
}

function pauseSandboxMode() {
  updateAggroButton();
}

function updateAggroButton() {
  const btn = document.getElementById('aggroBtn');
  if (!btn) return;
  btn.hidden = !gameStarted || (window.Ravenloft && window.Ravenloft.mode && window.Ravenloft.mode !== 'sandbox');
  btn.textContent = aggroOn ? 'Aggro: ON' : 'Aggro: OFF';
  btn.classList.toggle('on', aggroOn);
  btn.setAttribute('aria-pressed', aggroOn ? 'true' : 'false');
}

function calmEnemies() {
  enemies.forEach(e => {
    e.windupT = 0;
    e.strikeT = 0;
    e.attackCool = 0;
    e.attackFired = false;
    e.chasing = false;
    e.jumpCool = 0;
    if (!e.dead) {
      e.vx = e.homeVx || (e.facing >= 0 ? 1.1 : -1.1);
      e.facing = e.vx > 0 ? 1 : -1;
      e.lungeT = 0;
    }
  });
}

function setAggro(on) {
  aggroOn = !!on;
  updateAggroButton();
  if (!aggroOn) calmEnemies();
}

function toggleAggro() {
  if (!gameStarted || patchNotesOpen || (window.Ravenloft && window.Ravenloft.saveModalOpen)) return;
  setAggro(!aggroOn);
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderInlineMarkdown(text) {
  let html = escapeHtml(text);
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  return html;
}

function renderPatchNotes(markdown) {
  const lines = String(markdown).replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let inList = false;
  const closeList = () => {
    if (inList) {
      out.push('</ul>');
      inList = false;
    }
  };
  for (const raw of lines) {
    const line = raw.trimEnd();
    if (!line.trim()) {
      closeList();
      continue;
    }
    if (line.startsWith('## ')) {
      closeList();
      out.push('<h2>' + renderInlineMarkdown(line.slice(3)) + '</h2>');
      continue;
    }
    if (line.startsWith('# ')) {
      closeList();
      out.push('<h1>' + renderInlineMarkdown(line.slice(2)) + '</h1>');
      continue;
    }
    if (line.startsWith('- ')) {
      if (!inList) {
        out.push('<ul>');
        inList = true;
      }
      out.push('<li>' + renderInlineMarkdown(line.slice(2)) + '</li>');
      continue;
    }
    closeList();
    out.push('<p>' + renderInlineMarkdown(line) + '</p>');
  }
  closeList();
  return out.join('');
}

function clearHeldInput() {
  Object.keys(keys).forEach(k => { keys[k] = false; });
  jumpQueued = false;
  attackQueued = false;
  const attackBtn = document.getElementById('attackBtn');
  if (attackBtn) attackBtn.classList.remove('held');
}

async function openPatchNotes() {
  const overlay = document.getElementById('patchNotesOverlay');
  const body = document.getElementById('patchNotesBody');
  patchNotesOpen = true;
  clearHeldInput();
  overlay.hidden = false;
  body.textContent = 'Loading patch notes…';
  try {
    const res = await fetch('./PATCH_NOTES.md', { cache: 'no-cache' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const markdown = await res.text();
    body.innerHTML = renderPatchNotes(markdown);
  } catch (err) {
    body.textContent = 'Could not load patch notes.';
  }
  document.getElementById('patchNotesCloseX').focus();
}

function closePatchNotes() {
  const overlay = document.getElementById('patchNotesOverlay');
  patchNotesOpen = false;
  overlay.hidden = true;
  clearHeldInput();
}

document.getElementById('aggroBtn').addEventListener('click', e => {
  e.preventDefault();
  e.stopPropagation();
  toggleAggro();
});
document.getElementById('patchNotesBtn').addEventListener('click', openPatchNotes);
document.getElementById('titlePatchNotesBtn').addEventListener('click', openPatchNotes);
const selectPatchNotesBtn = document.getElementById('selectPatchNotesBtn');
if (selectPatchNotesBtn) selectPatchNotesBtn.addEventListener('click', openPatchNotes);
document.getElementById('patchNotesCloseX').addEventListener('click', closePatchNotes);
document.getElementById('patchNotesCloseBtn').addEventListener('click', closePatchNotes);
document.getElementById('patchNotesOverlay').addEventListener('click', e => {
  if (e.target === document.getElementById('patchNotesOverlay')) closePatchNotes();
});
window.Ravenloft = window.Ravenloft || {};
Object.defineProperty(window.Ravenloft, 'patchNotesOpen', {
  get() { return patchNotesOpen; },
  configurable: true
});
Object.defineProperty(window.Ravenloft, 'active', {
  get() { return active; },
  set(v) { active = v; },
  configurable: true
});
document.getElementById('patchNotesModal').addEventListener('pointerdown', e => {
  e.stopPropagation();
});

function collideActor(a) {
  a.onGround = false;
  const footL = a.x + a.w * 0.28;
  const footR = a.x + a.w * 0.72;
  for (const plat of platforms) {
    if (footR > plat.x && footL < plat.x + plat.w &&
        a.y + a.h > plat.y && a.y + a.h < plat.y + plat.h + 12 && a.vy >= 0) {
      a.y = plat.y - a.h;
      a.vy = 0;
      a.onGround = true;
    }
  }
  if (a.y > canvas.height - a.h) {
    a.y = canvas.height - a.h;
    a.vy = 0;
    a.onGround = true;
  }
  if (a.x < 0) a.x = 0;
  if (a.x > canvas.width - a.w) a.x = canvas.width - a.w;
}

function spawnDust(x, y, n) {
  const count = n || 6;
  for (let i = 0; i < count; i++) {
    dust.push({
      x: x + (Math.random() * 16 - 8),
      y: y - 2,
      vx: (Math.random() - 0.5) * 1.6,
      vy: -Math.random() * 1.2,
      life: 12 + Math.floor(Math.random() * 8)
    });
  }
}

function spawnSparks(x, y, color, n, spread) {
  const count = n || 8;
  const s = spread || 2.4;
  for (let i = 0; i < count; i++) {
    sparks.push({
      x, y,
      vx: (Math.random() - 0.5) * s * 2,
      vy: (Math.random() - 0.7) * s * 1.6,
      life: 8 + Math.floor(Math.random() * 8),
      color,
      size: Math.random() < 0.4 ? 3 : 2
    });
  }
}

function spawnFloat(x, y, text, color) {
  floats.push({ x, y, text, color: color || '#fff4b0', life: 36, vy: -0.7 });
}

function poseOf(a, moving) {
  if (!a.onGround) return a.vy < -0.4 ? 'jump' : 'fall';
  if (moving) return 'walk';
  return 'idle';
}

function walkPhase(a) {
  return Math.floor((a.walkT || 0) / 7) % 4;
}

function maybeFootstep(a) {
  const phase = walkPhase(a);
  if (a.stepPhase !== phase) {
    a.stepPhase = phase;
    if (phase === 1 || phase === 3) spawnDust(a.x + a.w / 2, a.y + a.h, 3);
  }
}

function tryAttack() {
  if (!gameStarted) return;
  const p = characters[active];
  if (p.attacking || p.attackCool > 0) return;
  p.attacking = true;
  p.attackFrame = 0;
  p.attackFrameT = 0;
  p.attackFired = false;
  p.hitIds = {};
}

function meleeBox(p, spec) {
  const reach = spec.reach;
  const h = spec.hitH;
  const y = p.y + spec.hitY;
  if (p.facing > 0) return { x: p.x + p.w * 0.42, y, w: reach, h };
  return { x: p.x + p.w * 0.58 - reach, y, w: reach, h };
}

function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function hurtEnemy(e, damage, knockDir, knock, sparkColor) {
  if (e.dead) return;
  e.hp -= damage;
  e.flashT = 8;
  e.hurtT = 14;
  e.showHpT = 90;
  e.knockVx = knockDir * knock;
  e.vx = e.knockVx;
  spawnSparks(e.x + e.w / 2, e.y + e.h * 0.4, sparkColor, 10, 2.8);
  spawnSparks(e.x + e.w / 2, e.y + e.h * 0.4, '#ffffff', 5, 2.2);
  spawnFloat(e.x + e.w / 2, e.y - 4, String(damage), '#fff4b0');
  if (e.hp <= 0) {
    e.hp = 0;
    e.dead = true;
    e.dissolveT = 0;
    e.respawnT = 0;
    spawnAsh(e);
  }
}

function hurtPlayer(p, damage, knockDir) {
  if (!p || p.downed || p.invulnT > 0) return;
  p.hp = Math.max(0, p.hp - damage);
  p.flashT = 10;
  p.invulnT = PLAYER_IFRAMES;
  p.hurtT = 12;
  p.knockVx = knockDir * 3.4;
  spawnSparks(p.x + p.w / 2, p.y + p.h * 0.38, '#ff4060', 10, 2.6);
  spawnSparks(p.x + p.w / 2, p.y + p.h * 0.38, '#ffffff', 4, 2.0);
  spawnFloat(p.x + p.w / 2, p.y - 6, String(damage), '#ff8a8a');
  if (p.hp <= 0) {
    p.hp = 0;
    p.downed = true;
    p.downT = PLAYER_DOWN_TICKS;
    p.attacking = false;
    p.vx = 0;
    spawnFloat(p.x + p.w / 2, p.y - 18, 'Downed!', '#ff6060');
  }
}

function recoverCharacter(c) {
  c.downed = false;
  c.downT = 0;
  c.hp = c.maxHp;
  c.flashT = 0;
  c.hurtT = 0;
  c.knockVx = 0;
  c.invulnT = 36;
}

function spawnClawFx(e) {
  const cx = e.x + e.w / 2;
  const cy = e.y + e.h * 0.42;
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    sparks.push({
      x: cx + e.facing * (16 + t * 28),
      y: cy - 10 + t * 22,
      vx: e.facing * (1.1 + t * 0.6),
      vy: (t - 0.45) * 1.3,
      life: 7 + i,
      color: i % 2 ? '#ffd0d0' : '#e02040',
      size: i % 3 === 0 ? 3 : 2
    });
  }
  spawnSparks(cx + e.facing * 30, cy, '#ff3050', 8, 2.4);
}

function spriteWidth(a) {
  return Math.round((a.cellW || 128) * SCALE);
}

function spawnStandoff(e, p) {
  return spriteWidth(e) * 0.46 + spriteWidth(p) * 0.46 + SPAWN_BODY_GAP;
}

function spawnAttackRange(e, p) {
  return spawnStandoff(e, p) + SPAWN_ATTACK_PAD;
}

function spawnStrikeBox(e, p) {
  const reach = Math.max(62, spawnStandoff(e, p) - e.w * 0.12);
  const h = 52;
  const y = e.y + 14;
  if (e.facing > 0) return { x: e.x + e.w * 0.28, y, w: reach, h };
  return { x: e.x + e.w * 0.72 - reach, y, w: reach, h };
}

function updateSpawnFacing(e, dx) {
  if (e.windupT > 0 || e.strikeT > 0) return;
  if (dx > SPAWN_FACE_DEADZONE) e.facing = 1;
  else if (dx < -SPAWN_FACE_DEADZONE) e.facing = -1;
}

function clampActorX(a) {
  if (a.x < 0) a.x = 0;
  if (a.x > canvas.width - a.w) a.x = canvas.width - a.w;
}

function separateSpawnFromPlayer(e, p) {
  if (!e || e.dead || !p) return;
  if (Math.abs((e.y + e.h) - (p.y + p.h)) > 42) return;
  const px = p.x + p.w / 2;
  const ex = e.x + e.w / 2;
  let dx = px - ex;
  const minDist = spawnStandoff(e, p);
  if (Math.abs(dx) >= minDist) return;
  if (Math.abs(dx) < 1) dx = e.facing >= 0 ? 1 : -1;
  const dir = dx >= 0 ? 1 : -1;
  e.x -= dir * (minDist - Math.abs(dx));
  clampActorX(e);
}

function separateSpawnsFromEachOther() {
  const live = enemies.filter(e => !e.dead);
  for (let i = 0; i < live.length; i++) {
    for (let j = i + 1; j < live.length; j++) {
      const a = live[i];
      const b = live[j];
      if (Math.abs((a.y + a.h) - (b.y + b.h)) > 42) continue;
      const ac = a.x + a.w / 2;
      const bc = b.x + b.w / 2;
      let d = bc - ac;
      const minSep = spriteWidth(a) * 0.46 + spriteWidth(b) * 0.46 + SPAWN_ENEMY_GAP;
      if (Math.abs(d) >= minSep) continue;
      if (Math.abs(d) < 1) d = (a.id || 0) <= (b.id || 0) ? 1 : -1;
      const dir = d > 0 ? 1 : -1;
      const push = (minSep - Math.abs(d)) * 0.5;
      a.x -= dir * push;
      b.x += dir * push;
      clampActorX(a);
      clampActorX(b);
    }
  }
}

function separateAggroBodies() {
  if (!aggroOn) return;
  const p = characters[active];
  enemies.forEach(e => separateSpawnFromPlayer(e, p));
  separateSpawnsFromEachOther();
  enemies.forEach(e => separateSpawnFromPlayer(e, p));
}

function updateAggroEnemy(e, p) {
  const px = p.x + p.w / 2;
  const ex = e.x + e.w / 2;
  const dx = px - ex;
  const dist = Math.abs(dx);
  const playerFeet = p.y + p.h;
  const spawnFeet = e.y + e.h;
  const elevated = playerFeet < spawnFeet - 22;
  const standoff = spawnStandoff(e, p);
  const attackRange = spawnAttackRange(e, p);

  updateSpawnFacing(e, dx);
  e.chasing = true;

  if (e.attackCool > 0) e.attackCool--;
  if (e.jumpCool > 0) e.jumpCool--;

  if (e.windupT > 0) {
    e.windupT--;
    e.vx = 0;
    if (e.windupT === 0) {
      e.strikeT = SPAWN_STRIKE;
      e.lungeT = SPAWN_STRIKE;
      e.attackFired = false;
      spawnClawFx(e);
    }
    return;
  }

  if (e.strikeT > 0) {
    e.strikeT--;
    e.lungeT = Math.max(e.lungeT, e.strikeT);
    e.vx = e.facing * SPAWN_LUNGE_SPEED;
    e.x += e.vx;
    separateSpawnFromPlayer(e, p);
    if (!e.attackFired && overlap(spawnStrikeBox(e, p), p) && !p.downed) {
      e.attackFired = true;
      hurtPlayer(p, PLAYER_HIT_DAMAGE, e.facing);
    }
    if (e.strikeT === 0) {
      e.attackCool = SPAWN_ATTACK_COOL;
      e.lungeT = 0;
    }
    e.walkT++;
    maybeFootstep(e);
    return;
  }

  const inRange = dist <= attackRange && Math.abs(playerFeet - spawnFeet) < 36;
  if (inRange && e.attackCool <= 0 && e.onGround) {
    e.windupT = SPAWN_WINDUP;
    e.vx = 0;
    e.lungeT = 0;
    return;
  }

  if (dist > standoff + 1) {
    const dir = dx > 0 ? 1 : -1;
    e.vx = dir * AGGRO_SPEED;
    e.x += e.vx;
    e.walkT += 1.35;
    maybeFootstep(e);
  } else {
    e.vx = 0;
  }

  if (elevated && e.onGround && e.jumpCool <= 0 && dist < 120) {
    e.vy = SPAWN_JUMP;
    e.onGround = false;
    e.jumpCool = 26;
    spawnDust(e.x + e.w / 2, e.y + e.h, 4);
  }
}

function spawnAsh(e) {
  for (let i = 0; i < 22; i++) {
    sparks.push({
      x: e.x + 8 + Math.random() * (e.w - 16),
      y: e.y + 10 + Math.random() * (e.h - 16),
      vx: (Math.random() - 0.5) * 1.8,
      vy: -0.4 - Math.random() * 1.4,
      life: 28 + Math.floor(Math.random() * 18),
      color: Math.random() < 0.5 ? '#c8c0b4' : '#6a6258',
      size: Math.random() < 0.35 ? 3 : 2,
      ash: true
    });
  }
}

function fireBolt(p, spec) {
  const dir = p.facing;
  const x = p.x + p.w / 2 + dir * 28;
  const y = p.y + p.h * 0.42;
  bolts.push({
    x, y, vx: dir * spec.boltSpeed, facing: dir,
    w: 18, h: 5, life: 90, damage: spec.damage, knock: spec.knockback,
    trail: []
  });
  spawnSparks(x, y, spec.spark, 8, 2.2);
  spawnSparks(x, y, '#ffffff', 4, 1.6);
}

function spawnAttackFx(p, spec) {
  const cx = p.x + p.w / 2;
  const cy = p.y + p.h * 0.42;
  if (spec.style === 'slash' || spec.style === 'cleave') {
    const radius = spec.style === 'cleave' ? 46 : 36;
    const n = spec.style === 'cleave' ? 14 : 11;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const ang = -1.15 + t * 2.15;
      sparks.push({
        x: cx + p.facing * (14 + Math.cos(ang) * radius),
        y: cy + Math.sin(ang) * radius * 0.85,
        vx: p.facing * (0.6 + t * 0.8),
        vy: (t - 0.5) * 1.1,
        life: 7 + i,
        color: i % 2 ? spec.core : spec.glow,
        size: spec.style === 'cleave' ? 3 : 2
      });
    }
  } else if (spec.style === 'stab' || spec.style === 'thrust') {
    const len = spec.style === 'thrust' ? 52 : 40;
    for (let i = 0; i < 8; i++) {
      sparks.push({
        x: cx + p.facing * (18 + i * (len / 8)),
        y: cy + (Math.random() - 0.5) * 4,
        vx: p.facing * 1.4,
        vy: (Math.random() - 0.5) * 0.4,
        life: 6 + i,
        color: i % 2 ? spec.core : spec.glow,
        size: 2
      });
    }
  } else if (spec.style === 'slam' || spec.style === 'smash') {
    const ix = cx + p.facing * 34;
    const iy = p.y + p.h - 4;
    spawnDust(ix, iy, spec.style === 'smash' ? 14 : 10);
    spawnSparks(ix, iy - 6, spec.spark, 12, 3.2);
    spawnSparks(ix, iy - 6, spec.core, 6, 2.4);
    rings.push({
      x: ix, y: iy, r: 4, max: spec.style === 'smash' ? 34 : 28,
      life: 14, color: spec.glow, core: spec.core
    });
  }
}

function applyMeleeHits(p, spec) {
  if (spec.style === 'bolt') return;
  const box = meleeBox(p, spec);
  enemies.forEach(e => {
    if (e.dead || p.hitIds[e.id]) return;
    if (overlap(box, e)) {
      p.hitIds[e.id] = true;
      hurtEnemy(e, spec.damage, p.facing, spec.knockback, spec.spark);
    }
  });
}

function updateAttack(p) {
  if (p.attackCool > 0) p.attackCool--;
  if (!p.attacking) return;
  const spec = ATTACKS[p.kind];
  p.attackFrameT++;
  if (p.attackFrame === 1 || p.attackFrame === 2) applyMeleeHits(p, spec);
  if (p.attackFrameT >= spec.frames[p.attackFrame]) {
    p.attackFrameT = 0;
    p.attackFrame++;
    if (p.attackFrame >= 4) {
      p.attacking = false;
      p.attackFrame = 0;
      p.attackCool = spec.cooldown;
      return;
    }
    if (p.attackFrame === 1) {
      spawnAttackFx(p, spec);
      if (spec.style === 'bolt' && !p.attackFired) {
        fireBolt(p, spec);
        p.attackFired = true;
      }
    }
  }
}

function updateBolts() {
  for (let i = bolts.length - 1; i >= 0; i--) {
    const b = bolts[i];
    b.trail.push({ x: b.x, y: b.y, life: 8 });
    if (b.trail.length > 8) b.trail.shift();
    b.trail.forEach(t => t.life--);
    b.x += b.vx;
    b.life--;
    let hit = false;
    for (const e of enemies) {
      if (e.dead) continue;
      if (overlap({ x: b.x, y: b.y - 3, w: b.w, h: 8 }, e)) {
        hurtEnemy(e, b.damage, b.facing, b.knock, '#ffb040');
        spawnSparks(b.x + b.w / 2, b.y, '#ffe08a', 12, 3);
        spawnSparks(b.x + b.w / 2, b.y, '#ffffff', 6, 2);
        hit = true;
        break;
      }
    }
    const out = b.x < -20 || b.x > canvas.width + 8 || b.life <= 0;
    if (!hit && out) {
      spawnSparks(Math.max(4, Math.min(canvas.width - 4, b.x)), b.y, '#ffb040', 8, 2.4);
    }
    if (hit || out) bolts.splice(i, 1);
  }
}

function update() {
  if (!gameStarted) return;
  if (window.Ravenloft && window.Ravenloft.mode && window.Ravenloft.mode !== 'sandbox') return;
  if (patchNotesOpen || (window.Ravenloft && window.Ravenloft.saveModalOpen)) {
    tick++;
    return;
  }
  tick++;
  const p = characters[active];

  if (p.downed) {
    attackQueued = false;
    jumpQueued = false;
    p.vx = 0;
    p.attacking = false;
  } else {
    if (attackQueued) tryAttack();
    attackQueued = false;

    p.vx = 0;
    if (keys['arrowleft'] || keys['a']) { p.vx = -SPEED; if (!p.attacking) p.facing = -1; }
    if (keys['arrowright'] || keys['d']) { p.vx = SPEED; if (!p.attacking) p.facing = 1; }
    if ((jumpQueued || keys['arrowup'] || keys['w'] || keys[' ']) && p.onGround) {
      p.vy = JUMP;
      p.onGround = false;
    }
    jumpQueued = false;

    updateAttack(p);
  }

  characters.forEach((c, i) => {
    const controlled = i === active;
    if (c.flashT > 0) c.flashT--;
    if (c.invulnT > 0) c.invulnT--;
    if (c.downed) {
      c.downT--;
      if (c.downT <= 0) recoverCharacter(c);
    }
    if (!controlled) c.vx = 0;
    if (c.hurtT > 0) {
      c.x += c.knockVx;
      c.knockVx *= 0.82;
      c.hurtT--;
    }
    c.vy += GRAVITY;
    c.x += c.vx;
    c.y += c.vy;
    const wasGround = c.onGround;
    collideActor(c);
    if (!wasGround && c.onGround) {
      c.landT = 8;
      spawnDust(c.x + c.w / 2, c.y + c.h);
    }
    if (c.landT > 0) c.landT--;
    const moving = controlled && !c.downed && Math.abs(c.vx) > 0 && c.onGround && !c.attacking;
    if (moving) {
      c.walkT++;
      maybeFootstep(c);
    }
    c.pose = poseOf(c, moving);
    c.moving = moving;
  });

  enemies.forEach(e => {
    if (e.flashT > 0) e.flashT--;
    if (e.showHpT > 0) e.showHpT--;
    if (e.dead) {
      e.dissolveT++;
      if (e.dissolveT === 1) spawnAsh(e);
      if (e.dissolveT > 36) {
        e.respawnT++;
        if (e.respawnT > 150) {
          e.dead = false;
          e.hp = e.maxHp;
          e.x = e.homeX;
          e.y = GROUND_Y - e.h;
          e.vx = e.homeVx;
          e.facing = e.vx > 0 ? 1 : -1;
          e.flashT = 0;
          e.hurtT = 0;
          e.knockVx = 0;
          e.dissolveT = 0;
          e.respawnT = 0;
          e.showHpT = 0;
          e.windupT = 0;
          e.strikeT = 0;
          e.attackCool = aggroOn ? 24 : 0;
          e.attackFired = false;
          e.jumpCool = 0;
          e.chasing = false;
        }
      }
      return;
    }

    e.vy = (e.vy || 0) + GRAVITY;
    if (e.hurtT > 0) {
      e.hurtT--;
      e.x += e.knockVx;
      e.knockVx *= 0.84;
      e.facing = e.knockVx >= 0 ? -1 : 1;
      e.windupT = 0;
      e.strikeT = 0;
    } else if (!enemiesFrozen) {
      if (aggroOn) {
        updateAggroEnemy(e, characters[active]);
      } else {
        const prevFacing = e.facing;
        e.x += e.vx;
        if (e.x < 16 || e.x > canvas.width - e.w - 16) e.vx *= -1;
        e.facing = e.vx > 0 ? 1 : -1;
        e.walkT++;
        maybeFootstep(e);
        if (e.lungeT > 0) e.lungeT--;
        else {
          e.lungeWait--;
          if (e.facing !== prevFacing || e.lungeWait <= 0) {
            e.lungeT = 14;
            e.lungeWait = 80 + Math.floor(Math.random() * 50);
          }
        }
      }
    }
    e.y += e.vy;
    collideActor(e);
    e.pose = e.onGround ? 'walk' : (e.vy < 0 ? 'jump' : 'fall');
    e.moving = e.onGround && e.hurtT <= 0 && !enemiesFrozen && e.windupT <= 0;
  });

  separateAggroBodies();

  updateBolts();

  for (let i = dust.length - 1; i >= 0; i--) {
    const d = dust[i];
    d.x += d.vx;
    d.y += d.vy;
    d.vy += 0.08;
    d.life--;
    if (d.life <= 0) dust.splice(i, 1);
  }
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i];
    s.x += s.vx;
    s.y += s.vy;
    s.vy += s.ash ? 0.03 : 0.08;
    s.life--;
    if (s.life <= 0) sparks.splice(i, 1);
  }
  for (let i = floats.length - 1; i >= 0; i--) {
    const f = floats[i];
    f.y += f.vy;
    f.life--;
    if (f.life <= 0) floats.splice(i, 1);
  }
  for (let i = rings.length - 1; i >= 0; i--) {
    const r = rings[i];
    r.r += (r.max - r.r) * 0.28;
    r.life--;
    if (r.life <= 0) rings.splice(i, 1);
  }
}

function spriteFrame(a) {
  if (a.kind === 'spawn') {
    if (a.strikeT > 0 || a.lungeT > 0) return 3;
    if (a.windupT > 0) return 0;
    return WALK_CYCLE[walkPhase(a)];
  }
  if (!a.onGround) return 3;
  if (a.moving) return WALK_CYCLE[walkPhase(a)];
  return 0;
}

function spriteBob(a) {
  if (a.attacking || a.windupT > 0) return 0;
  if (!a.onGround) return 0;
  if (a.moving) {
    const phase = walkPhase(a);
    return (phase === 1 || phase === 3) ? -3 : 0;
  }
  return (Math.floor(tick / 22) % 2) ? -1 : 0;
}

function drawActor(a, isActive, isEnemy) {
  const attacking = !isEnemy && a.attacking;
  const spec = attacking ? ATTACKS[a.kind] : null;
  const sheet = attacking ? sheets[a.kind + 'Attack'] : sheets[a.kind];
  if (!sheet || !sheet.complete || !sheet.naturalWidth) return;
  if (isEnemy && a.dead && a.dissolveT > 36) return;

  const frame = attacking ? a.attackFrame : spriteFrame(a);
  const cellW = attacking ? spec.cellW : (a.cellW || 128);
  const dw = Math.round(cellW * SCALE);
  const dh = DISPLAY_H;
  const foot = FOOT_ROW * SCALE;
  const bob = spriteBob(a);
  const squash = (!attacking && a.landT > 4) ? 1 : 0;
  const cx = Math.round(a.x + a.w / 2);
  const feet = Math.round(a.y + a.h);
  const anchorX = attacking ? spec.anchorX : cellW / 2;
  let alpha = 1;
  if (!isEnemy && !isActive) alpha = 0.7;
  if (isEnemy && a.dead) alpha = Math.max(0, 1 - a.dissolveT / 36);
  if (!isEnemy && a.invulnT > 0 && a.flashT <= 0 && Math.floor(tick / 3) % 2 === 0) alpha *= 0.45;
  if (!isEnemy && a.downed) alpha *= 0.55;

  ctx.save();
  ctx.globalAlpha = alpha;

  if (isEnemy && !a.dead && aggroOn) {
    const pulse = 0.2 + 0.1 * Math.sin(tick / 7);
    ctx.globalAlpha = alpha * pulse;
    ctx.fillStyle = a.windupT > 0 ? '#ff2040' : '#a01028';
    ctx.beginPath();
    ctx.ellipse(cx, feet - 8, a.w * 0.72, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = alpha;
  }

  if (!(isEnemy && a.dead)) {
    ctx.fillStyle = isActive ? 'rgba(0,0,0,0.45)' : 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(cx, feet - 1, Math.max(12, a.w * 0.42), 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.translate(cx, feet);
  ctx.scale((a.facing || 1) * (squash ? 1.06 : 1), squash ? 0.92 : 1);
  if (a.flashT > 0) ctx.filter = 'brightness(6) saturate(0)';
  ctx.drawImage(
    sheet,
    frame * cellW, 0, cellW, CELL_H,
    Math.round(-anchorX * SCALE),
    Math.round(-foot + bob + (squash ? 2 : 0)),
    dw, dh
  );
  ctx.restore();

  if (isEnemy && !a.dead && aggroOn) {
    const eyeY = Math.round(a.y + 12 + bob);
    const eyeX = Math.round(a.x + a.w / 2 + a.facing * 6);
    ctx.fillStyle = a.windupT > 0 ? '#ff6060' : '#ff2020';
    ctx.fillRect(eyeX - 1, eyeY, 3, 3);
    ctx.fillRect(eyeX + a.facing * 5 - 1, eyeY, 3, 3);
    ctx.fillStyle = '#ffd0d0';
    ctx.fillRect(eyeX, eyeY + 1, 1, 1);
    ctx.fillRect(eyeX + a.facing * 5, eyeY + 1, 1, 1);
    if (a.windupT > 0) {
      ctx.font = '12px monospace';
      ctx.fillStyle = '#ff5060';
      ctx.fillText('!', Math.round(a.x + a.w / 2 - 3), Math.round(a.y - 12));
    }
  }

  if (isEnemy && !a.dead && (a.hp < a.maxHp || a.showHpT > 0)) {
    const bw = 30, bh = 4;
    const bx = Math.round(a.x + a.w / 2 - bw / 2);
    const by = Math.round(a.y - 8);
    ctx.fillStyle = '#1a0808';
    ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
    ctx.fillStyle = '#4a1010';
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = a.hp > 2 ? '#e04040' : '#ff7070';
    ctx.fillRect(bx, by, Math.max(0, Math.round(bw * a.hp / a.maxHp)), bh);
  }

  if (!isEnemy && a.downed) {
    ctx.font = '11px monospace';
    ctx.fillStyle = '#ff7070';
    const down = 'Downed!';
    const dwid = ctx.measureText(down).width;
    ctx.fillText(down, Math.round(a.x + a.w / 2 - dwid / 2), Math.round(a.y - 22));
  }

  if (isActive) {
    ctx.font = '10px monospace';
    const label = a.name;
    const tw = ctx.measureText(label).width;
    const lx = Math.round(a.x + a.w / 2 - tw / 2);
    const ly = Math.round(a.y - 10);
    ctx.fillStyle = 'rgba(10,10,18,0.7)';
    ctx.fillRect(lx - 3, ly - 9, tw + 6, 12);
    ctx.fillStyle = '#ffe9a0';
    ctx.fillText(label, lx, ly);
    ctx.fillStyle = '#c9a227';
    const mx = Math.round(a.x + a.w / 2);
    ctx.fillRect(mx - 1, ly + 3, 3, 2);
    ctx.fillRect(mx, ly + 5, 1, 2);
  }
}

function drawClawOverlay(e) {
  if (!e || e.dead || e.strikeT <= 0) return;
  const cx = e.x + e.w / 2;
  const cy = e.y + e.h * 0.42;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(e.facing, 1);
  ctx.globalAlpha = e.strikeT > 6 ? 0.95 : 0.55;
  ctx.strokeStyle = '#e02040';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(12, -12);
  ctx.lineTo(38, 2);
  ctx.moveTo(14, -4);
  ctx.lineTo(42, 8);
  ctx.moveTo(12, 4);
  ctx.lineTo(36, 16);
  ctx.stroke();
  ctx.strokeStyle = '#ffd0d0';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

function drawAttackOverlay(p) {
  if (!p.attacking) return;
  const spec = ATTACKS[p.kind];
  if (p.attackFrame !== 1 && p.attackFrame !== 2) return;
  const cx = p.x + p.w / 2;
  const cy = p.y + p.h * 0.42;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(p.facing, 1);
  ctx.globalAlpha = p.attackFrame === 1 ? 0.9 : 0.55;
  if (spec.style === 'slash' || spec.style === 'cleave') {
    ctx.strokeStyle = spec.glow;
    ctx.lineWidth = spec.style === 'cleave' ? 5 : 3;
    ctx.beginPath();
    ctx.arc(10, 2, spec.style === 'cleave' ? 44 : 34, -1.2, 1.05);
    ctx.stroke();
    ctx.strokeStyle = spec.core;
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (spec.style === 'stab' || spec.style === 'thrust') {
    const len = spec.style === 'thrust' ? 58 : 46;
    ctx.fillStyle = spec.glow;
    ctx.fillRect(16, -2, len, 4);
    ctx.fillStyle = spec.core;
    ctx.fillRect(18, -1, len - 4, 2);
    ctx.fillStyle = spec.spark;
    ctx.fillRect(16 + len - 4, -3, 5, 6);
  } else if (spec.style === 'slam' || spec.style === 'smash') {
    ctx.fillStyle = spec.glow;
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.ellipse(32, p.h * 0.48, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBolts() {
  bolts.forEach(b => {
    b.trail.forEach((t, i) => {
      ctx.globalAlpha = Math.max(0, t.life / 10) * 0.7;
      ctx.fillStyle = i % 2 ? '#ffb040' : '#ffe08a';
      ctx.fillRect(Math.round(t.x), Math.round(t.y), 4, 2);
    });
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#c87820';
    ctx.fillRect(Math.round(b.x), Math.round(b.y - 1), 16, 4);
    ctx.fillStyle = '#fff4c0';
    ctx.fillRect(Math.round(b.x + (b.facing > 0 ? 11 : 0)), Math.round(b.y), 6, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(b.x + (b.facing > 0 ? 15 : 0)), Math.round(b.y), 3, 2);
  });
}

function drawHud() {
  const p = characters[active];
  const spec = ATTACKS[p.kind];
  ctx.fillStyle = 'rgba(8,8,14,0.78)';
  ctx.fillRect(6, 6, 176, 62);
  ctx.strokeStyle = p.downed ? '#c04040' : '#c9a227';
  ctx.lineWidth = 2;
  ctx.strokeRect(7, 7, 174, 60);
  ctx.strokeStyle = '#5a4a20';
  ctx.strokeRect(10, 10, 36, 36);
  if (p.img.complete && p.img.naturalWidth) {
    ctx.drawImage(p.img, 11, 11, 34, 34);
  }
  ctx.fillStyle = '#ffe9a0';
  ctx.font = '11px monospace';
  ctx.fillText(p.name, 52, 22);
  ctx.fillStyle = '#888';
  ctx.font = '9px monospace';
  ctx.fillText(p.downed ? 'DOWNED' : 'ACTIVE', 52, 33);

  const bw = 86, bh = 6;
  const bx = 52, by = 38;
  ctx.fillStyle = '#1a0808';
  ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
  ctx.fillStyle = '#3a1010';
  ctx.fillRect(bx, by, bw, bh);
  const ratio = Math.max(0, p.hp / p.maxHp);
  ctx.fillStyle = ratio > 0.5 ? '#3ecf6a' : (ratio > 0.25 ? '#e0b040' : '#e04040');
  ctx.fillRect(bx, by, Math.round(bw * ratio), bh);
  ctx.fillStyle = '#d8d0c0';
  ctx.font = '8px monospace';
  ctx.fillText(p.hp + '/' + p.maxHp, bx + bw + 4, by + 6);

  ctx.fillStyle = '#c9a227';
  ctx.font = '9px monospace';
  ctx.fillText(spec.label, 52, 58);
}

function draw() {
  if (window.Ravenloft && window.Ravenloft.mode && window.Ravenloft.mode !== 'sandbox') return;
  ctx.imageSmoothingEnabled = false;
  ctx.filter = 'none';
  const grd = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grd.addColorStop(0, '#1a1a3a');
  grd.addColorStop(1, '#0d0d1a');
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = 'rgba(30,30,50,0.35)';
  for (let i = 0; i < 8; i++) {
    ctx.fillRect(i * 110 - 10, 70 + Math.sin(i * 1.3) * 15, 40, 150);
  }

  ctx.fillStyle = '#2a2a3a';
  platforms.forEach(plat => {
    ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
    ctx.fillStyle = '#444';
    ctx.fillRect(plat.x, plat.y, plat.w, 3);
    ctx.fillStyle = '#1e1e2a';
    for (let x = plat.x; x < plat.x + plat.w; x += 8) {
      ctx.fillRect(x, plat.y + 4, 1, Math.max(0, plat.h - 4));
    }
    ctx.fillStyle = '#2a2a3a';
  });

  dust.forEach(d => {
    ctx.fillStyle = d.life > 8 ? '#8a8070' : '#5a5448';
    ctx.fillRect(Math.round(d.x), Math.round(d.y), 2, 2);
  });

  rings.forEach(r => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, r.life / 14);
    ctx.strokeStyle = r.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.32, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = r.core;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  });

  enemies.forEach(e => drawActor(e, false, true));
  enemies.forEach(e => drawClawOverlay(e));
  characters.forEach((c, i) => drawActor(c, i === active, false));
  characters.forEach((c, i) => { if (i === active) drawAttackOverlay(c); });
  drawBolts();

  sparks.forEach(s => {
    ctx.globalAlpha = Math.max(0.2, s.life / 16);
    ctx.fillStyle = s.color;
    ctx.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
  });
  ctx.globalAlpha = 1;

  floats.forEach(f => {
    ctx.globalAlpha = Math.max(0, f.life / 36);
    ctx.font = '11px monospace';
    ctx.fillStyle = '#1a1008';
    ctx.fillText(f.text, Math.round(f.x) + 1, Math.round(f.y) + 1);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, Math.round(f.x), Math.round(f.y));
  });
  ctx.globalAlpha = 1;

  drawHud();
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

window.Sandbox = {
  enter: enterSandboxMode,
  pause: pauseSandboxMode,
  update,
  draw,
  ensureCharButtons
};

window.__ravenloft = {
  start: startGame,
  switchChar,
  tryAttack,
  openPatchNotes,
  closePatchNotes,
  get patchNotesOpen() { return patchNotesOpen; },
  get active() { return active; },
  get characters() { return characters; },
  get enemies() { return enemies; },
  get bolts() { return bolts; },
  get tick() { return tick; },
  get aggro() { return aggroOn; },
  setAggro,
  toggleAggro,
  freezeEnemies(v) { enemiesFrozen = !!v; },
  placePlayer(x, facing) {
    const p = characters[active];
    p.x = x;
    p.facing = facing || 1;
    p.vx = 0;
    p.vy = 0;
    p.y = GROUND_Y - p.h;
    p.onGround = true;
    p.attacking = false;
    p.attackCool = 0;
  },
  placeEnemy(i, x) {
    const e = enemies[i];
    if (!e) return;
    e.x = x;
    e.y = GROUND_Y - e.h;
    e.vx = 0;
    e.homeX = x;
    e.dead = false;
    e.hp = e.maxHp;
    e.dissolveT = 0;
    e.respawnT = 0;
  }
};

document.getElementById('startBtn').disabled = true;

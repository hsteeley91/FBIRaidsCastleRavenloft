/* Chapter 1 → Chapter 2 gothic 16-bit cutscene */
(function (global) {
  const CUTSCENE_ID = 'ch1_to_ch2';
  const INTRO_MS = 3200;
  const LOOP_MS = 4200;
  const SCENE_COUNT = 4;
  const PARTY = [
    { kind: 'ismark', name: 'Ismark' },
    { kind: 'hrdina', name: 'Dina' },
    { kind: 'justinia', name: 'Justinia' },
    { kind: 'topsy', name: 'Topsy' },
    { kind: 'cliagh', name: 'Cliagh' },
    { kind: 'vito', name: 'Vito' },
    { kind: 'ireena', name: 'Ireena' }
  ];
  const CAPTIONS = [
    [
      'Lorghoth the Decayer falls. Death House turns on the living.',
      'Smoke, crimson mist, and rattling shutters erupt from Durst Manor.',
      'The party bursts through the oak doors into the foggy Barovian street.'
    ],
    [
      'Under the pale Barovian moon, seven hunters stand shoulder to shoulder.',
      'They watched each other\'s backs and uncovered the Durst family\'s secrets.',
      'Together they overcame Death House\'s horrors as a party.'
    ],
    [
      'Violet eldritch lightning coils around Hrdina — Dina — in the moonlit mist.',
      'The rune-forged blade Deathwish descends in dark violet light.',
      'Deathwish — Gifted to Dina'
    ],
    [
      'The mists part along the Old Svalich Road.',
      'Castle Ravenloft\'s silhouette looms on the cliff above.',
      'Chapter 1 is complete. The Village of Barovia waits beyond the fog.'
    ]
  ];

  let running = false;
  let raf = 0;
  let scene = 0;
  let sceneStarted = 0;
  let tick = 0;
  let captionIndex = 0;
  let captionChars = 0;
  let captionHold = 0;
  let gifted = false;
  let particles = [];
  let lastTs = 0;
  let canvas = null;
  let ctx = null;

  const els = {};

  function $(id) { return document.getElementById(id); }

  function bindEls() {
    els.overlay = $('cutsceneOverlay');
    els.canvas = $('cutsceneCanvas');
    els.caption = $('cutsceneCaption');
    els.captionText = $('cutsceneCaptionText');
    els.pips = $('cutscenePips');
    els.next = $('cutsceneNextBtn');
    els.skip = $('cutsceneSkipBtn');
    els.replay = $('cutsceneReplayBtn');
    els.end = $('cutsceneEndCard');
    els.continueBtn = $('cutsceneContinueBtn');
    els.replayEnd = $('cutsceneReplayEndBtn');
    els.controls = $('cutsceneControls');
  }

  function roster() {
    return (typeof charData !== 'undefined' && charData) ? charData : (global.charData || []);
  }

  function charMeta(kind) {
    return roster().find(c => c.kind === kind) || { kind: kind, cellW: 128, w: 48, h: 78 };
  }

  function sheetFor(kind) {
    if (typeof sheets !== 'undefined' && sheets[kind]) return sheets[kind];
    return global.sheets ? global.sheets[kind] : null;
  }

  function walkCycle() {
    return (typeof WALK_CYCLE !== 'undefined' && WALK_CYCLE) ? WALK_CYCLE : [0, 1, 0, 2];
  }

  function cellH() { return typeof CELL_H !== 'undefined' ? CELL_H : 128; }
  function footRow() { return typeof FOOT_ROW !== 'undefined' ? FOOT_ROW : 122; }
  function baseScale() { return typeof SCALE !== 'undefined' ? SCALE : 0.75; }

  function persistMilestone() {
    gifted = true;
    if (global.Chapter1 && Chapter1.running && Chapter1.applyCutsceneRewards) {
      Chapter1.applyCutsceneRewards();
    }
    const saveApi = global.RavenloftSave;
    if (!saveApi) return;
    const character = (global.Ravenloft && global.Ravenloft.active != null && roster()[global.Ravenloft.active])
      ? roster()[global.Ravenloft.active].kind
      : 'ismark';
    const save = saveApi.load() || saveApi.createEmptySave({ character: character, chapter: 1, zone: 'outskirts' });
    save.storyFlags = save.storyFlags || {};
    save.storyFlags.deathwishGifted = true;
    save.storyFlags.ch1Cleared = true;
    save.storyFlags.deathHouseCleared = true;
    save.inventory = Array.isArray(save.inventory) ? save.inventory.slice() : [];
    if (save.inventory.indexOf('Deathwish') < 0) save.inventory.push('Deathwish');
    saveApi.write(save, { silent: true });
    if (global.RavenloftInventory && RavenloftInventory.sync) RavenloftInventory.sync({ list: true });
  }

  function resizeCanvas() {
    if (!canvas) return;
    const mobile = window.innerWidth <= 520;
    canvas.width = mobile ? 360 : 640;
    canvas.height = mobile ? 420 : 360;
    if (ctx) ctx.imageSmoothingEnabled = false;
  }

  function spawnAmbient(kind) {
    particles = [];
    const w = canvas.width;
    const h = canvas.height;
    const count = kind === 'escape' ? 46 : 28;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.4) * (kind === 'escape' ? 0.7 : 0.28),
        vy: kind === 'escape' ? -0.25 - Math.random() * 0.45 : (Math.random() - 0.5) * 0.12,
        r: 1 + Math.random() * (kind === 'escape' ? 3 : 2),
        life: 40 + Math.random() * 80,
        kind: kind === 'escape' && Math.random() < 0.45 ? 'ember' : (kind === 'deathwish' ? 'spark' : 'mist')
      });
    }
  }

  function tickParticles() {
    const w = canvas.width;
    const h = canvas.height;
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.life--;
      if (p.x < -8) p.x = w + 8;
      if (p.x > w + 8) p.x = -8;
      if (p.y < -8) p.y = h + 8;
      if (p.y > h + 8) p.y = -8;
      if (p.life <= 0) {
        p.x = Math.random() * w;
        p.y = scene === 0 ? h * 0.55 + Math.random() * h * 0.3 : Math.random() * h;
        p.life = 50 + Math.random() * 70;
      }
    });
  }

  function drawParticles(kind) {
    particles.forEach(p => {
      if (kind === 'escape' && p.kind === 'ember') ctx.fillStyle = 'rgba(255, 92, 48, 0.78)';
      else if (kind === 'escape') ctx.fillStyle = 'rgba(160, 28, 48, 0.28)';
      else if (kind === 'deathwish') ctx.fillStyle = 'rgba(186, 120, 255, 0.55)';
      else ctx.fillStyle = 'rgba(190, 198, 214, 0.18)';
      ctx.fillRect(Math.round(p.x), Math.round(p.y), Math.max(1, Math.round(p.r)), Math.max(1, Math.round(p.r)));
    });
  }

  function drawSprite(kind, x, y, opts) {
    const data = charMeta(kind);
    const sheet = sheetFor(kind);
    if (!sheet || !sheet.complete || !sheet.naturalWidth) return;
    const moving = !!(opts && opts.moving);
    const walkT = (opts && opts.walkT) || tick;
    const frames = walkCycle();
    const frame = moving ? frames[Math.floor(walkT / 7) % frames.length] : 0;
    const cellW = data.cellW || 128;
    const scale = ((opts && opts.scale) || 1) * baseScale();
    const dw = Math.round(cellW * scale);
    const dh = Math.round(cellH() * scale);
    const foot = footRow() * scale;
    const bob = moving ? ((Math.floor(walkT / 7) % 2) ? -2 : 0) : ((Math.floor(tick / 22) % 2) ? -1 : 0);
    const facing = (opts && opts.facing) || 1;
    ctx.save();
    ctx.globalAlpha = (opts && opts.alpha) != null ? opts.alpha : 1;
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(x, y - 1, Math.max(10, (data.w || 48) * 0.28 * ((opts && opts.scale) || 1)), 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(facing, 1);
    ctx.drawImage(
      sheet,
      frame * cellW, 0, cellW, cellH(),
      Math.round(-(cellW / 2) * scale),
      Math.round(-foot + bob),
      dw, dh
    );
    ctx.restore();
  }

  function drawSky(night) {
    const w = canvas.width;
    const h = canvas.height;
    const g = ctx.createLinearGradient(0, 0, 0, h);
    if (night) {
      g.addColorStop(0, '#070614');
      g.addColorStop(0.45, '#141028');
      g.addColorStop(1, '#1a1420');
    } else {
      g.addColorStop(0, '#120814');
      g.addColorStop(0.5, '#241018');
      g.addColorStop(1, '#1a1014');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#e8e0c8';
    ctx.beginPath();
    ctx.arc(w * 0.78, h * 0.16, Math.max(14, w * 0.035), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = night ? '#141028' : '#241018';
    ctx.beginPath();
    ctx.arc(w * 0.80, h * 0.145, Math.max(11, w * 0.028), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,230,0.55)';
    for (let i = 0; i < 18; i++) {
      const sx = (i * 97 + 13) % w;
      const sy = 8 + (i * 37) % Math.floor(h * 0.28);
      ctx.fillRect(sx, sy, 1, 1);
    }
  }

  function drawStreet() {
    const w = canvas.width;
    const h = canvas.height;
    const ground = Math.round(h * 0.72);
    ctx.fillStyle = '#1a1618';
    ctx.fillRect(0, ground, w, h - ground);
    ctx.fillStyle = '#2a2428';
    for (let y = ground; y < h; y += 8) {
      for (let x = ((y / 8) % 2) * 10; x < w; x += 20) {
        ctx.fillRect(x, y, 16, 6);
      }
    }
    ctx.fillStyle = '#3a3034';
    ctx.fillRect(0, ground, w, 3);
  }

  function drawFogBank(alpha) {
    const w = canvas.width;
    const h = canvas.height;
    for (let i = 0; i < 5; i++) {
      const x = ((tick * (0.25 + i * 0.07) + i * 90) % (w + 80)) - 40;
      const y = h * 0.58 + i * 10;
      ctx.fillStyle = 'rgba(180, 188, 204,' + (alpha * (0.10 + i * 0.03)) + ')';
      ctx.beginPath();
      ctx.ellipse(x, y, 70 + i * 8, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawDeathHouse(shake, shutter, doorOpen) {
    const w = canvas.width;
    const h = canvas.height;
    const hx = Math.round(w * 0.18 + shake);
    const hy = Math.round(h * 0.18);
    const hw = Math.round(w * 0.42);
    const hh = Math.round(h * 0.54);
    ctx.fillStyle = '#2a1c22';
    ctx.fillRect(hx, hy + 28, hw, hh);
    ctx.fillStyle = '#3a2428';
    ctx.beginPath();
    ctx.moveTo(hx - 10, hy + 32);
    ctx.lineTo(hx + hw / 2, hy - 8);
    ctx.lineTo(hx + hw + 10, hy + 32);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1a1014';
    ctx.fillRect(hx + hw * 0.42, hy - 18, 16, 28);
    ctx.fillStyle = '#4a3030';
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 3; col++) {
        const wx = hx + 18 + col * Math.round(hw * 0.28);
        const wy = hy + 48 + row * 52;
        ctx.fillStyle = '#12080c';
        ctx.fillRect(wx, wy, 28, 34);
        ctx.fillStyle = row === 0 && Math.floor(tick / 8) % 2 ? '#6a2030' : '#3a1820';
        ctx.fillRect(wx + 3, wy + 3, 22, 28);
        ctx.fillStyle = '#5a4030';
        ctx.fillRect(wx - 4 + shutter, wy, 5, 34);
        ctx.fillRect(wx + 27 - shutter, wy, 5, 34);
      }
    }
    const doorW = 52;
    const doorH = 72;
    const dx = hx + hw / 2 - doorW / 2;
    const dy = hy + hh - doorH + 28;
    ctx.fillStyle = '#1a0c08';
    ctx.fillRect(dx - 4, dy - 4, doorW + 8, doorH + 4);
    if (doorOpen) {
      ctx.fillStyle = '#4a1810';
      ctx.fillRect(dx - 18, dy, 16, doorH);
      ctx.fillRect(dx + doorW + 2, dy, 16, doorH);
      ctx.fillStyle = '#2a080c';
      ctx.fillRect(dx, dy, doorW, doorH);
      ctx.fillStyle = 'rgba(180, 30, 40, 0.35)';
      ctx.fillRect(dx + 4, dy + 6, doorW - 8, doorH - 10);
    } else {
      ctx.fillStyle = '#5a3018';
      ctx.fillRect(dx, dy, doorW / 2 - 1, doorH);
      ctx.fillRect(dx + doorW / 2 + 1, dy, doorW / 2 - 1, doorH);
      ctx.fillStyle = '#c9a227';
      ctx.fillRect(dx + doorW / 2 - 4, dy + 26, 3, 3);
      ctx.fillRect(dx + doorW / 2 + 2, dy + 26, 3, 3);
    }
    if (Math.floor(tick / 6) % 2 === 0) {
      ctx.fillStyle = 'rgba(80, 20, 28, 0.35)';
      ctx.fillRect(hx + 8, hy + 20, hw - 16, 10);
    }
  }

  function drawCastle(reveal) {
    const w = canvas.width;
    const h = canvas.height;
    const baseY = Math.round(h * 0.46);
    ctx.fillStyle = '#0c0a12';
    ctx.beginPath();
    ctx.moveTo(w * 0.08, h * 0.62);
    ctx.lineTo(w * 0.28, baseY + 18);
    ctx.lineTo(w * 0.42, baseY - 8);
    ctx.lineTo(w * 0.58, baseY + 6);
    ctx.lineTo(w * 0.78, baseY - 22);
    ctx.lineTo(w * 0.96, h * 0.58);
    ctx.lineTo(w, h * 0.70);
    ctx.lineTo(0, h * 0.70);
    ctx.closePath();
    ctx.fill();
    const cx = Math.round(w * 0.62);
    const cy = Math.round(baseY - 70 * reveal);
    ctx.fillStyle = '#16121c';
    ctx.fillRect(cx, cy + 28, 54, 62);
    ctx.fillRect(cx - 16, cy + 40, 18, 50);
    ctx.fillRect(cx + 52, cy + 36, 20, 54);
    ctx.fillRect(cx + 16, cy, 18, 36);
    ctx.fillStyle = '#0a0810';
    ctx.fillRect(cx + 20, cy - 10, 10, 14);
    ctx.fillStyle = Math.floor(tick / 18) % 2 ? '#c9a227' : '#8a7020';
    ctx.fillRect(cx + 8, cy + 48, 6, 8);
    ctx.fillRect(cx + 36, cy + 52, 6, 8);
    ctx.fillStyle = '#8a2030';
    ctx.fillRect(cx + 22, cy + 4, 6, 10);
  }

  function drawRoad() {
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = '#241c20';
    ctx.beginPath();
    ctx.moveTo(w * 0.18, h);
    ctx.lineTo(w * 0.42, h * 0.62);
    ctx.lineTo(w * 0.58, h * 0.62);
    ctx.lineTo(w * 0.86, h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a3034';
    for (let i = 0; i < 8; i++) {
      const t = i / 8;
      const y = h * 0.64 + t * h * 0.34;
      const half = 10 + t * 46;
      ctx.fillRect(w * 0.5 - half, y, half * 2, 4);
    }
  }

  function sceneIntro() {
    return Math.max(0, Math.min(1, (performance.now() - sceneStarted) / INTRO_MS));
  }

  function sceneLoop() {
    return ((performance.now() - sceneStarted) % LOOP_MS) / LOOP_MS;
  }

  function sceneProgress() {
    return sceneIntro();
  }

  function drawEscape() {
    const w = canvas.width;
    const h = canvas.height;
    const p = sceneIntro();
    const loop = sceneLoop();
    const shake = Math.round(Math.sin(tick / 3) * (2 + (0.45 + loop * 0.4) * 3));
    const shutter = Math.round(Math.sin(tick / 2.2) * 3);
    drawSky(false);
    drawDeathHouse(shake, shutter, true);
    drawStreet();
    ctx.fillStyle = 'rgba(120, 16, 28, ' + (0.14 + Math.sin(tick / 10) * 0.06) + ')';
    ctx.fillRect(0, 0, w, h);
    drawFogBank(1.1);
    drawParticles('escape');
    const ground = Math.round(h * 0.80);
    const burst = Math.min(1, p / 0.62);
    const doorX = w * 0.39;
    PARTY.forEach((member, i) => {
      const delay = i * 0.07;
      const t = Math.max(0, Math.min(1, (burst - delay) / 0.55));
      const endX = w * 0.14 + i * (w * 0.105);
      const idle = t >= 1 ? Math.sin((tick + i * 8) / 18) * 1.4 : 0;
      const x = doorX + (endX - doorX) * t + idle;
      const y = ground + (i % 2) * 5;
      drawSprite(member.kind, x, y, {
        moving: t < 1 || Math.floor(tick / 20) % 2 === 0,
        walkT: tick + i * 3,
        facing: 1,
        scale: canvas.width < 400 ? 0.68 : 0.88
      });
    });
  }

  function drawParty() {
    const w = canvas.width;
    const h = canvas.height;
    drawSky(true);
    drawStreet();
    drawFogBank(0.9);
    drawParticles('mist');
    const ground = Math.round(h * 0.78);
    const scale = canvas.width < 400 ? 0.62 : 0.86;
    const span = Math.min(w - 24, canvas.width < 400 ? 330 : 560);
    const start = (w - span) / 2;
    PARTY.forEach((member, i) => {
      const x = start + (i + 0.5) * (span / PARTY.length);
      drawSprite(member.kind, x, ground, {
        moving: false,
        facing: i < 3 ? 1 : -1,
        scale: scale
      });
      ctx.font = (canvas.width < 400 ? '8px' : '10px') + ' monospace';
      ctx.fillStyle = 'rgba(10,8,16,0.7)';
      const label = member.name;
      const tw = ctx.measureText(label).width;
      ctx.fillRect(x - tw / 2 - 2, ground + 6, tw + 4, 11);
      ctx.fillStyle = '#ffe9a0';
      ctx.fillText(label, x - tw / 2, ground + 15);
    });
  }

  function drawDeathwishBlade(x, y, glow) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.shadowColor = '#b46cff';
    ctx.shadowBlur = 10 + glow * 12;
    ctx.fillStyle = '#1a1024';
    ctx.fillRect(-4, -58, 8, 62);
    ctx.fillStyle = '#efe8ff';
    ctx.fillRect(-2, -56, 4, 50);
    ctx.fillStyle = '#9a5cff';
    ctx.fillRect(-1, -54, 2, 46);
    ctx.fillStyle = '#d8c8ff';
    ctx.fillRect(-1, -60, 2, 8);
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(-11, 2, 22, 5);
    ctx.fillStyle = '#ffe9a0';
    ctx.fillRect(-9, 3, 18, 2);
    ctx.fillStyle = '#3a2410';
    ctx.fillRect(-3, 7, 6, 14);
    ctx.fillStyle = '#7a3cff';
    ctx.fillRect(-2, 19, 4, 4);
    ctx.restore();
  }

  function drawLightning(cx, cy) {
    ctx.save();
    ctx.strokeStyle = Math.floor(tick / 3) % 2 ? '#d8b0ff' : '#7a3cff';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      let x = cx + (i - 1.5) * 18;
      let y = cy - 90;
      ctx.moveTo(x, y);
      for (let s = 0; s < 6; s++) {
        x += ((s + i + tick) % 2 ? 8 : -8);
        y += 14;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawDeathwish() {
    const w = canvas.width;
    const h = canvas.height;
    const p = sceneIntro();
    drawSky(true);
    drawStreet();
    drawFogBank(1);
    drawParticles('deathwish');
    const ground = Math.round(h * 0.80);
    const dinaX = Math.round(w * 0.50);
    PARTY.forEach((member, i) => {
      if (member.kind === 'hrdina') return;
      const side = i < 1 ? -1 : 1;
      const x = dinaX + side * (70 + (i % 3) * 28);
      drawSprite(member.kind, x, ground + 4, {
        moving: false,
        facing: side < 0 ? 1 : -1,
        scale: canvas.width < 400 ? 0.52 : 0.68,
        alpha: 0.38
      });
    });
    drawLightning(dinaX, ground - 20);
    ctx.fillStyle = 'rgba(122, 60, 255, ' + (0.10 + Math.sin(tick / 6) * 0.05) + ')';
    ctx.beginPath();
    ctx.ellipse(dinaX, ground - 36, 46, 62, 0, 0, Math.PI * 2);
    ctx.fill();
    drawSprite('hrdina', dinaX, ground, {
      moving: false,
      facing: 1,
      scale: canvas.width < 400 ? 0.95 : 1.15
    });
    const bladeY = p < 0.45
      ? Math.round(h * 0.10 + (p / 0.45) * (ground - 86 - h * 0.10))
      : ground - 86 + Math.round(Math.sin(tick / 12) * 2);
    drawDeathwishBlade(dinaX + 22, bladeY, 0.55 + Math.sin(tick / 8) * 0.35);
    if (p > 0.55 && !gifted) persistMilestone();
    if (p > 0.55) {
      ctx.font = (canvas.width < 400 ? '11px' : '13px') + ' monospace';
      ctx.fillStyle = '#efe8ff';
      const label = 'Deathwish — Gifted to Dina';
      const tw = ctx.measureText(label).width;
      ctx.fillStyle = 'rgba(18, 8, 28, 0.82)';
      ctx.fillRect(dinaX - tw / 2 - 6, ground - 128, tw + 12, 18);
      ctx.fillStyle = '#e0c8ff';
      ctx.fillText(label, dinaX - tw / 2, ground - 114);
    }
  }

  function drawFinale() {
    const w = canvas.width;
    const h = canvas.height;
    const p = sceneIntro();
    drawSky(true);
    drawCastle(Math.min(1, 0.45 + p * 0.55));
    drawRoad();
    drawFogBank(1.05 - Math.sin(tick / 28) * 0.12);
    drawParticles('mist');
    const ground = Math.round(h * 0.86);
    PARTY.forEach((member, i) => {
      drawSprite(member.kind, w * 0.28 + i * (w * 0.06), ground, {
        moving: true,
        walkT: tick + i * 2,
        facing: 1,
        scale: canvas.width < 400 ? 0.5 : 0.62
      });
    });
  }

  function currentCaptions() {
    return CAPTIONS[scene] || CAPTIONS[0];
  }

  function currentCaptionLine() {
    const lines = currentCaptions();
    return lines[Math.min(captionIndex, lines.length - 1)] || '';
  }

  function captionFullyShown() {
    return captionChars >= currentCaptionLine().length;
  }

  function updateCaption() {
    const line = currentCaptionLine();
    if (captionChars < line.length) captionChars += 1;
    if (els.captionText) els.captionText.textContent = line.slice(0, captionChars);
  }

  function revealCaption() {
    captionChars = currentCaptionLine().length;
    if (els.captionText) els.captionText.textContent = currentCaptionLine();
  }

  function renderPips() {
    if (!els.pips) return;
    els.pips.innerHTML = '';
    for (let i = 0; i < SCENE_COUNT; i++) {
      const pip = document.createElement('span');
      pip.className = 'cutscenePip' + (i === scene ? ' on' : '') + (i < scene ? ' done' : '');
      els.pips.appendChild(pip);
    }
  }

  function showEndCard(show) {
    if (els.end) els.end.hidden = !show;
    if (els.controls) els.controls.hidden = !!show;
    if (els.caption) els.caption.hidden = !!show;
    if (els.overlay) els.overlay.dataset.end = show ? '1' : '0';
  }

  function setScene(next) {
    scene = Math.max(0, Math.min(SCENE_COUNT - 1, next));
    sceneStarted = performance.now();
    captionIndex = 0;
    captionChars = 0;
    captionHold = 0;
    spawnAmbient(scene === 0 ? 'escape' : (scene === 2 ? 'deathwish' : 'mist'));
    renderPips();
    showEndCard(scene === SCENE_COUNT - 1);
    if (scene === SCENE_COUNT - 1 && !gifted) persistMilestone();
    if (els.overlay) els.overlay.dataset.scene = String(scene + 1);
  }

  function nextScene() {
    if (!running) return;
    if (scene >= SCENE_COUNT - 1) return;
    if (!captionFullyShown()) {
      revealCaption();
      return;
    }
    const lines = currentCaptions();
    if (captionIndex < lines.length - 1) {
      captionIndex++;
      captionChars = 0;
      captionHold = 0;
      return;
    }
    if (scene === 2 && !gifted) persistMilestone();
    setScene(scene + 1);
  }

  function skipToEnd() {
    if (!running) return;
    persistMilestone();
    setScene(SCENE_COUNT - 1);
  }

  function replay() {
    gifted = false;
    setScene(0);
  }

  function draw() {
    if (!ctx || !canvas) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (scene === 0) drawEscape();
    else if (scene === 1) drawParty();
    else if (scene === 2) drawDeathwish();
    else drawFinale();
  }

  function loop(ts) {
    if (!running) return;
    if (!lastTs) lastTs = ts;
    const dt = ts - lastTs;
    lastTs = ts;
    tick++;
    tickParticles();
    updateCaption();
    draw();
    raf = requestAnimationFrame(loop);
    return dt;
  }

  function start() {
    bindEls();
    canvas = els.canvas;
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    resizeCanvas();
    running = true;
    tick = 0;
    lastTs = 0;
    gifted = false;
    if (els.overlay) els.overlay.hidden = false;
    setScene(0);
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(loop);
    global.Ravenloft = global.Ravenloft || {};
    global.Ravenloft.cutsceneOpen = true;
  }

  function stop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    if (els.overlay) els.overlay.hidden = true;
    if (global.Ravenloft) global.Ravenloft.cutsceneOpen = false;
  }

  function handleKey(e) {
    if (!running) return false;
    const key = e.key;
    if (key === 'Escape') {
      e.preventDefault();
      skipToEnd();
      return true;
    }
    if (key === ' ' || key === 'Enter') {
      e.preventDefault();
      if (scene < SCENE_COUNT - 1) nextScene();
      return true;
    }
    if (key === 'r' || key === 'R') {
      e.preventDefault();
      replay();
      return true;
    }
    return false;
  }

  function bindUi() {
    bindEls();
    if (els.next) els.next.addEventListener('click', e => { e.preventDefault(); nextScene(); });
    if (els.skip) els.skip.addEventListener('click', e => { e.preventDefault(); skipToEnd(); });
    if (els.replay) els.replay.addEventListener('click', e => { e.preventDefault(); replay(); });
    if (els.replayEnd) els.replayEnd.addEventListener('click', e => { e.preventDefault(); replay(); });
    if (els.caption) {
      els.caption.addEventListener('click', e => {
        e.preventDefault();
        if (scene < SCENE_COUNT - 1) nextScene();
      });
      els.caption.addEventListener('pointerdown', e => e.stopPropagation());
    }
    if (els.continueBtn) {
      els.continueBtn.addEventListener('click', e => {
        e.preventDefault();
        persistMilestone();
        stop();
        if (global.Ravenloft && Ravenloft.enterChapter2) {
          Ravenloft.enterChapter2('village_square');
        } else if (global.Ravenloft && Ravenloft.enterSelect) {
          Ravenloft.enterSelect();
        }
      });
    }
    window.addEventListener('resize', () => {
      if (!running) return;
      resizeCanvas();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindUi);
  else bindUi();

  global.RavenloftCutscene = {
    id: CUTSCENE_ID,
    start,
    stop,
    next: nextScene,
    skip: skipToEnd,
    replay,
    handleKey,
    persistMilestone,
    get running() { return running; },
    get scene() { return scene; },
    get gifted() { return gifted; }
  };
})(window);

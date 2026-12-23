/* Chapter 1: Death House — isometric Svalich Woods */
(function (global) {
  const MAP_W = 26;
  const MAP_H = 26;
  const TILE_W = 64;
  const TILE_H = 32;
  const ORIGIN_X = MAP_H * (TILE_W / 2);
  const ORIGIN_Y = 48;
  const PLAYER_R = 0.30;
  const ISO_SPEED = 0.112;
  const XP_TO_LEVEL = 100;

  const PATH = [
    [22, 19], [21, 19], [20, 19], [19, 18], [18, 18], [17, 18], [16, 17],
    [15, 17], [14, 16], [13, 16], [12, 15], [11, 15], [10, 14], [9, 13],
    [8, 13], [7, 12], [6, 11], [5, 10], [4, 9], [3, 8], [3, 7]
  ];
  const SPAWN_X = 22.15;
  const SPAWN_Y = 19.25;
  const SIGN_X = 20.85;
  const SIGN_Y = 18.55;
  const GATE_X = 3.15;
  const GATE_Y = 6.55;

  let canvas, ctx;
  let running = false;
  let tiles = [];
  let pathSet = {};
  let obstacles = [];
  let props = [];
  let lanterns = [];
  let enemies = [];
  let player = null;
  let camX = 0;
  let camY = 0;
  let tick = 0;
  let fog = [];
  let embers = [];
  let eyes = [];
  let bolts = [];
  let sparks = [];
  let floats = [];
  let dust = [];
  let banner = null;
  let inspect = null;
  let gatesReached = false;
  let signRead = false;
  let attackQueued = false;
  let interactQueued = false;

  function hash(x, y) {
    let n = (x * 374761393 + y * 668265263) | 0;
    n = (n ^ (n >>> 13)) * 1274126177;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function isoToScreen(wx, wy) {
    return {
      x: ORIGIN_X + (wx - wy) * (TILE_W / 2),
      y: ORIGIN_Y + (wx + wy) * (TILE_H / 2)
    };
  }

  function keyOf(c, r) { return c + ',' + r; }

  function isPath(c, r) { return !!pathSet[keyOf(c, r)]; }

  function nearPath(c, r, dist) {
    for (let dc = -dist; dc <= dist; dc++) {
      for (let dr = -dist; dr <= dist; dr++) {
        if (isPath(c + dc, r + dr)) return true;
      }
    }
    return false;
  }

  function buildMap() {
    tiles = [];
    pathSet = {};
    obstacles = [];
    props = [];
    lanterns = [];

    for (let r = 0; r < MAP_H; r++) {
      tiles[r] = [];
      for (let c = 0; c < MAP_W; c++) tiles[r][c] = 0;
    }

    PATH.forEach(([c, r], i) => {
      pathSet[keyOf(c, r)] = 1;
      tiles[r][c] = 1;
      const extras = [[1, 0], [0, 1], [-1, 0], [0, -1]];
      extras.forEach(([dc, dr], k) => {
        if (hash(c + i, r + k) > 0.42) {
          const nc = c + dc, nr = r + dr;
          if (nc > 0 && nr > 0 && nc < MAP_W - 1 && nr < MAP_H - 1 && tiles[nr][nc] === 0) {
            tiles[nr][nc] = 1;
            pathSet[keyOf(nc, nr)] = 1;
          }
        }
      });
    });

    for (let r = 0; r < MAP_H; r++) {
      for (let c = 0; c < MAP_W; c++) {
        if (c <= 6 && r <= 10 && (isPath(c, r) || nearPath(c, r, 1))) tiles[r][c] = 2;
        if (!isPath(c, r) && hash(c * 3, r * 7) > 0.93 && !nearPath(c, r, 1)) tiles[r][c] = 3;
      }
    }

    function addProp(p) {
      props.push(p);
      if (p.solid) obstacles.push({ wx: p.wx, wy: p.wy, r: p.r || 0.34 });
    }

    addProp({ kind: 'sign', wx: SIGN_X, wy: SIGN_Y, r: 0.22, solid: true, sort: SIGN_X + SIGN_Y });
    addProp({ kind: 'gateL', wx: 2.35, wy: 5.85, r: 0.42, solid: true, sort: 2.35 + 5.85 });
    addProp({ kind: 'gateR', wx: 4.05, wy: 7.15, r: 0.42, solid: true, sort: 4.05 + 7.15 });
    addProp({ kind: 'gateArch', wx: GATE_X, wy: GATE_Y, r: 0.18, solid: false, sort: GATE_X + GATE_Y });

    const lanternSpots = [
      [20.4, 18.6], [18.1, 17.6], [15.6, 16.6], [13.2, 15.4],
      [10.6, 14.2], [7.8, 12.2], [5.2, 9.8]
    ];
    lanternSpots.forEach(([wx, wy], i) => {
      const lamp = { kind: 'lantern', wx, wy, r: 0.18, solid: true, flicker: i * 17, sort: wx + wy };
      lanterns.push(lamp);
      addProp(lamp);
    });

    [[2.1, 5.2], [1.7, 6.4], [4.7, 7.8], [5.3, 6.6], [3.5, 8.6], [2.5, 8.2]].forEach(([wx, wy], i) => {
      addProp({ kind: 'fence', wx, wy, r: 0.28, solid: true, variant: i, sort: wx + wy });
    });

    for (let r = 0; r < MAP_H; r++) {
      for (let c = 0; c < MAP_W; c++) {
        const edge = c === 0 || r === 0 || c === MAP_W - 1 || r === MAP_H - 1;
        const deep = !nearPath(c, r, 1);
        const roll = hash(c, r);
        if (isPath(c, r) && tiles[r][c] !== 2) continue;
        if (c <= 4 && r <= 7) continue;
        if (edge || (deep && roll > 0.38) || (!deep && !isPath(c, r) && roll > 0.78)) {
          const wx = c + 0.35 + hash(c + 9, r) * 0.3;
          const wy = r + 0.35 + hash(c, r + 4) * 0.3;
          if (Math.hypot(wx - SPAWN_X, wy - SPAWN_Y) < 1.8) continue;
          if (Math.hypot(wx - GATE_X, wy - GATE_Y) < 1.6) continue;
          addProp({
            kind: roll > 0.72 ? 'deadpine' : 'twisted',
            wx, wy,
            r: edge ? 0.40 : 0.34,
            solid: true,
            h: 54 + Math.floor(hash(c + 2, r + 8) * 28),
            sort: wx + wy
          });
        } else if (deep && roll > 0.28 && roll <= 0.38) {
          const wx = c + 0.5, wy = r + 0.5;
          addProp({ kind: 'boulder', wx, wy, r: 0.32, solid: true, sort: wx + wy });
        }
      }
    }
  }

  function makeEnemy(kind, wx, wy, homeR) {
    return {
      kind, wx, wy, homeX: wx, homeY: wy, homeR: homeR || 1.4,
      vx: 0, vy: 0, facingX: 1, facingY: 0,
      hp: kind === 'stalker' ? 5 : 4,
      maxHp: kind === 'stalker' ? 5 : 4,
      walkT: Math.floor(hash(wx, wy) * 20),
      flashT: 0, hurtT: 0, knockX: 0, knockY: 0,
      aggro: false, attackCool: 40, windupT: 0, strikeT: 0,
      dead: false, dissolveT: 0, showHpT: 0,
      xp: kind === 'stalker' ? 40 : 30,
      id: kind + wx + ',' + wy
    };
  }

  function spawnEncounters() {
    enemies = [
      makeEnemy('wolf', 18.4, 16.6, 1.5),
      makeEnemy('stalker', 12.2, 13.4, 1.6),
      makeEnemy('wolf', 6.4, 9.6, 1.4)
    ];
  }

  function blocked(wx, wy, radius) {
    if (wx < 0.85 || wy < 0.85 || wx > MAP_W - 0.85 || wy > MAP_H - 0.85) return true;
    for (let i = 0; i < obstacles.length; i++) {
      const o = obstacles[i];
      const dx = wx - o.wx, dy = wy - o.wy;
      const min = radius + o.r;
      if (dx * dx + dy * dy < min * min) return true;
    }
    return false;
  }

  function trySlide(ent, dx, dy, radius) {
    const nx = ent.wx + dx;
    const ny = ent.wy + dy;
    if (!blocked(nx, ny, radius)) {
      ent.wx = nx;
      ent.wy = ny;
      return;
    }
    if (!blocked(nx, ent.wy, radius)) {
      ent.wx = nx;
      return;
    }
    if (!blocked(ent.wx, ny, radius)) {
      ent.wy = ny;
      return;
    }
    const step = 0.04;
    for (let s = 1; s <= 4; s++) {
      if (!blocked(ent.wx + dx, ent.wy + (dy >= 0 ? step : -step) * s, radius)) {
        ent.wx += dx;
        ent.wy += (dy >= 0 ? step : -step) * s;
        return;
      }
      if (!blocked(ent.wx + (dx >= 0 ? step : -step) * s, ent.wy + dy, radius)) {
        ent.wx += (dx >= 0 ? step : -step) * s;
        ent.wy += dy;
        return;
      }
    }
  }

  function spawnPlayer() {
    const idx = global.Ravenloft ? global.Ravenloft.active : 0;
    const data = charData[idx];
    player = {
      idx,
      kind: data.kind,
      name: data.name,
      wx: SPAWN_X,
      wy: SPAWN_Y,
      facingX: -1,
      facingY: 1,
      facing: -1,
      walkT: 0,
      moving: false,
      attacking: false,
      attackFrame: 0,
      attackFrameT: 0,
      attackCool: 0,
      attackFired: false,
      hitIds: {},
      hp: 12,
      maxHp: 12,
      xp: 0,
      level: 1,
      flashT: 0,
      invulnT: 0,
      hurtT: 0,
      knockX: 0,
      knockY: 0,
      downed: false,
      downT: 0,
      cellW: data.cellW,
      w: data.w,
      h: data.h
    };
    syncFacingSprite();
  }

  function syncFacingSprite() {
    const scrX = (player.facingX - player.facingY);
    if (Math.abs(scrX) > 0.08) player.facing = scrX >= 0 ? 1 : -1;
  }

  function currentChar() {
    const idx = global.Ravenloft ? global.Ravenloft.active : player.idx;
    if (player && idx !== player.idx) {
      const data = charData[idx];
      player.idx = idx;
      player.kind = data.kind;
      player.name = data.name;
      player.cellW = data.cellW;
      player.w = data.w;
      player.h = data.h;
      player.attacking = false;
    }
    return characters[player.idx];
  }

  function spawnSparks(x, y, color, n) {
    for (let i = 0; i < (n || 8); i++) {
      sparks.push({
        x, y,
        vx: (Math.random() - 0.5) * 3.2,
        vy: (Math.random() - 0.7) * 2.6,
        life: 8 + Math.floor(Math.random() * 8),
        color,
        size: Math.random() < 0.4 ? 3 : 2
      });
    }
  }

  function spawnFloat(x, y, text, color) {
    floats.push({ x, y, text, color: color || '#fff4b0', life: 36, vy: -0.7 });
  }

  function spawnDust(x, y) {
    for (let i = 0; i < 4; i++) {
      dust.push({
        x: x + (Math.random() * 12 - 6),
        y: y - 2,
        vx: (Math.random() - 0.5) * 1.2,
        vy: -Math.random() * 0.8,
        life: 12 + Math.floor(Math.random() * 6)
      });
    }
  }

  function worldDist(a, b) {
    return Math.hypot(a.wx - b.wx, a.wy - b.wy);
  }

  function hurtEnemy(e, damage, kx, ky, spark) {
    if (e.dead) return;
    e.hp -= damage;
    e.flashT = 8;
    e.hurtT = 12;
    e.showHpT = 90;
    e.knockX = kx;
    e.knockY = ky;
    e.aggro = true;
    const s = isoToScreen(e.wx, e.wy);
    spawnSparks(s.x, s.y - 18, spark, 10);
    spawnSparks(s.x, s.y - 18, '#ffffff', 4);
    spawnFloat(s.x, s.y - 36, String(damage), '#fff4b0');
    if (e.hp <= 0) {
      e.hp = 0;
      e.dead = true;
      e.dissolveT = 0;
      player.xp = Math.min(XP_TO_LEVEL, player.xp + e.xp);
      spawnFloat(s.x, s.y - 50, '+' + e.xp + ' XP', '#c9a227');
    }
  }

  function hurtPlayer(dmg, kx, ky) {
    if (!player || player.downed || player.invulnT > 0) return;
    player.hp = Math.max(0, player.hp - dmg);
    player.flashT = 10;
    player.invulnT = 48;
    player.hurtT = 10;
    player.knockX = kx;
    player.knockY = ky;
    const s = isoToScreen(player.wx, player.wy);
    spawnSparks(s.x, s.y - 20, '#ff4060', 8);
    spawnFloat(s.x, s.y - 40, String(dmg), '#ff8a8a');
    if (player.hp <= 0) {
      player.hp = 0;
      player.downed = true;
      player.downT = 80;
      player.attacking = false;
      spawnFloat(s.x, s.y - 54, 'Downed!', '#ff6060');
    }
  }

  function tryAttack() {
    if (!player || player.downed || player.attacking || player.attackCool > 0) return;
    player.attacking = true;
    player.attackFrame = 0;
    player.attackFrameT = 0;
    player.attackFired = false;
    player.hitIds = {};
  }

  function fireBolt(spec) {
    const len = Math.hypot(player.facingX, player.facingY) || 1;
    const dx = player.facingX / len;
    const dy = player.facingY / len;
    bolts.push({
      wx: player.wx + dx * 0.35,
      wy: player.wy + dy * 0.35,
      vx: dx * 0.16,
      vy: dy * 0.16,
      life: 70,
      damage: spec.damage,
      knock: spec.knockback * 0.08,
      trail: []
    });
    const s = isoToScreen(player.wx, player.wy);
    spawnSparks(s.x, s.y - 22, spec.spark, 6);
  }

  function applyMelee(spec) {
    const len = Math.hypot(player.facingX, player.facingY) || 1;
    const fx = player.facingX / len;
    const fy = player.facingY / len;
    const reach = spec.style === 'thrust' ? 1.15 : spec.style === 'cleave' ? 1.05 : 0.92;
    enemies.forEach(e => {
      if (e.dead || player.hitIds[e.id]) return;
      const dx = e.wx - player.wx;
      const dy = e.wy - player.wy;
      const dist = Math.hypot(dx, dy);
      if (dist > reach + 0.2) return;
      const dot = dist < 0.001 ? 1 : (dx * fx + dy * fy) / dist;
      if (dot < 0.15 && dist > 0.35) return;
      player.hitIds[e.id] = true;
      hurtEnemy(e, spec.damage, fx * spec.knockback * 0.07, fy * spec.knockback * 0.07, spec.spark);
    });
  }

  function updateAttack() {
    if (player.attackCool > 0) player.attackCool--;
    if (!player.attacking) return;
    const spec = ATTACKS[player.kind];
    player.attackFrameT++;
    if (player.attackFrame === 1 || player.attackFrame === 2) applyMelee(spec);
    if (player.attackFrameT >= spec.frames[player.attackFrame]) {
      player.attackFrameT = 0;
      player.attackFrame++;
      if (player.attackFrame >= 4) {
        player.attacking = false;
        player.attackFrame = 0;
        player.attackCool = spec.cooldown;
        return;
      }
      if (player.attackFrame === 1 && spec.style === 'bolt' && !player.attackFired) {
        fireBolt(spec);
        player.attackFired = true;
      }
    }
  }

  function updateBolts() {
    for (let i = bolts.length - 1; i >= 0; i--) {
      const b = bolts[i];
      b.trail.push({ wx: b.wx, wy: b.wy, life: 8 });
      if (b.trail.length > 7) b.trail.shift();
      b.trail.forEach(t => t.life--);
      b.wx += b.vx;
      b.wy += b.vy;
      b.life--;
      let hit = false;
      for (const e of enemies) {
        if (e.dead) continue;
        if (Math.hypot(e.wx - b.wx, e.wy - b.wy) < 0.55) {
          const len = Math.hypot(b.vx, b.vy) || 1;
          hurtEnemy(e, b.damage, (b.vx / len) * b.knock, (b.vy / len) * b.knock, '#ffb040');
          hit = true;
          break;
        }
      }
      if (blocked(b.wx, b.wy, 0.08) || b.life <= 0) hit = true;
      if (hit) bolts.splice(i, 1);
    }
  }

  function updateEnemies() {
    enemies.forEach(e => {
      if (e.flashT > 0) e.flashT--;
      if (e.showHpT > 0) e.showHpT--;
      if (e.dead) {
        e.dissolveT++;
        return;
      }
      if (e.hurtT > 0) {
        e.hurtT--;
        trySlide(e, e.knockX, e.knockY, 0.26);
        e.knockX *= 0.82;
        e.knockY *= 0.82;
        return;
      }
      const dist = worldDist(e, player);
      if (dist < 3.4 && !player.downed) e.aggro = true;
      if (e.aggro && dist > 6.2) e.aggro = false;
      if (e.attackCool > 0) e.attackCool--;

      if (e.windupT > 0) {
        e.windupT--;
        if (e.windupT === 0) e.strikeT = 10;
        return;
      }
      if (e.strikeT > 0) {
        e.strikeT--;
        if (e.strikeT === 6 && dist < 0.72) {
          const dx = player.wx - e.wx, dy = player.wy - e.wy;
          const len = Math.hypot(dx, dy) || 1;
          hurtPlayer(1, (dx / len) * 0.12, (dy / len) * 0.12);
        }
        return;
      }

      let tx, ty;
      if (e.aggro && !player.downed) {
        tx = player.wx;
        ty = player.wy;
      } else {
        const ang = tick / 50 + e.homeX;
        tx = e.homeX + Math.cos(ang) * e.homeR * 0.55;
        ty = e.homeY + Math.sin(ang * 0.8) * e.homeR * 0.55;
      }
      const dx = tx - e.wx, dy = ty - e.wy;
      const d = Math.hypot(dx, dy) || 1;
      e.facingX = dx / d;
      e.facingY = dy / d;
      if (e.aggro && dist < 0.62 && e.attackCool <= 0) {
        e.windupT = 16;
        e.attackCool = 70;
        return;
      }
      const spd = e.aggro ? 0.048 : 0.026;
      if (d > 0.18) {
        trySlide(e, (dx / d) * spd, (dy / d) * spd, 0.26);
        e.walkT++;
      }
    });
  }

  function updateBanner() {
    inspect = null;
    if (Math.hypot(player.wx - SIGN_X, player.wy - SIGN_Y) < 1.05) {
      inspect = 'Signpost: ← DURST MANOR  The house waits beyond the iron.';
      if (interactQueued) signRead = true;
    }
    const gateDist = Math.hypot(player.wx - GATE_X, player.wy - GATE_Y);
    if (gateDist < 1.9) {
      gatesReached = true;
      banner = { text: 'Death House Gates — Interior coming in the next update!', life: 180 };
    } else if (signRead && inspect) {
      banner = { text: inspect, life: 90 };
    }
    interactQueued = false;
    if (banner) {
      banner.life--;
      if (banner.life <= 0 && gateDist >= 1.9) banner = null;
    }
  }

  function readMove() {
    let mx = 0, my = 0;
    if (keys['arrowleft'] || keys['a']) mx -= 1;
    if (keys['arrowright'] || keys['d']) mx += 1;
    if (keys['arrowup'] || keys['w']) my -= 1;
    if (keys['arrowdown'] || keys['s']) my += 1;
    return { dx: mx + my, dy: -mx + my };
  }

  function update() {
    if (!running || !player) return;
    if (global.Ravenloft && global.Ravenloft.patchNotesOpen) {
      tick++;
      return;
    }
    tick++;
    currentChar();

    if (player.flashT > 0) player.flashT--;
    if (player.invulnT > 0) player.invulnT--;

    if (player.downed) {
      player.downT--;
      player.attacking = false;
      if (player.downT <= 0) {
        player.downed = false;
        player.hp = player.maxHp;
        player.wx = SPAWN_X;
        player.wy = SPAWN_Y;
        player.facingX = -1;
        player.facingY = 1;
        player.facing = -1;
        player.invulnT = 40;
      }
    } else {
      if (attackQueued) tryAttack();
      attackQueued = false;
      const mv = readMove();
      player.moving = false;
      if ((mv.dx || mv.dy) && !player.attacking) {
        const len = Math.hypot(mv.dx, mv.dy) || 1;
        const stepX = (mv.dx / len) * ISO_SPEED;
        const stepY = (mv.dy / len) * ISO_SPEED;
        player.facingX = mv.dx / len;
        player.facingY = mv.dy / len;
        syncFacingSprite();
        trySlide(player, stepX, stepY, PLAYER_R);
        player.moving = true;
        player.walkT++;
        if (player.walkT % 10 === 0) {
          const s = isoToScreen(player.wx, player.wy);
          spawnDust(s.x - camX, s.y - camY);
        }
      }
      if (player.hurtT > 0) {
        trySlide(player, player.knockX, player.knockY, PLAYER_R);
        player.knockX *= 0.8;
        player.knockY *= 0.8;
        player.hurtT--;
      }
      updateAttack();
    }

    updateEnemies();
    updateBolts();
    updateBanner();

    const focus = isoToScreen(player.wx, player.wy);
    const targetX = focus.x - canvas.width / 2;
    const targetY = focus.y - canvas.height / 2 + 8;
    camX += (targetX - camX) * 0.12;
    camY += (targetY - camY) * 0.12;
    const minCamX = isoToScreen(-4, MAP_H + 3).x - 20;
    const maxCamX2 = isoToScreen(MAP_W + 3, -4).x - canvas.width + 20;
    const minCamY = isoToScreen(-4, -4).y - 40;
    const maxCamY2 = isoToScreen(MAP_W + 3, MAP_H + 3).y - canvas.height + 60;
    camX = Math.max(minCamX, Math.min(maxCamX2, camX));
    camY = Math.max(minCamY, Math.min(maxCamY2, camY));

    fog.forEach(f => {
      f.x += f.vx;
      if (f.x > canvas.width + 80) f.x = -80;
    });
    embers.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.life--;
      if (p.life <= 0 || p.y < -4) {
        p.x = Math.random() * canvas.width;
        p.y = canvas.height + 4;
        p.life = 80 + Math.random() * 80;
      }
    });
    eyes.forEach(e => {
      e.t--;
      if (e.t <= 0) {
        e.t = 90 + Math.floor(Math.random() * 160);
        e.x = 20 + Math.random() * (canvas.width - 40);
        e.y = 30 + Math.random() * (canvas.height * 0.45);
        e.show = Math.random() > 0.35;
      }
    });

    for (let i = dust.length - 1; i >= 0; i--) {
      const d = dust[i];
      d.x += d.vx; d.y += d.vy; d.life--;
      if (d.life <= 0) dust.splice(i, 1);
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx; s.y += s.vy; s.vy += 0.08; s.life--;
      if (s.life <= 0) sparks.splice(i, 1);
    }
    for (let i = floats.length - 1; i >= 0; i--) {
      const f = floats[i];
      f.y += f.vy; f.life--;
      if (f.life <= 0) floats.splice(i, 1);
    }
  }

  function drawDiamond(c, r, fill, edge) {
    const p = isoToScreen(c, r);
    const x = p.x - camX;
    const y = p.y - camY;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + TILE_W / 2, y + TILE_H / 2);
    ctx.lineTo(x, y + TILE_H);
    ctx.lineTo(x - TILE_W / 2, y + TILE_H / 2);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (edge) {
      ctx.strokeStyle = edge;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  function tileColor(c, r) {
    const t = tiles[r][c];
    const n = hash(c, r);
    if (t === 1) return n > 0.5 ? '#5a4030' : '#4a3426';
    if (t === 2) return n > 0.5 ? '#4a4c56' : '#3c3e48';
    if (t === 3) return '#243444';
    return n > 0.55 ? '#243428' : '#1c2a20';
  }

  function drawTiles() {
    for (let r = -14; r < MAP_H + 14; r++) {
      for (let c = -14; c < MAP_W + 14; c++) {
        const p = isoToScreen(c, r);
        const x = p.x - camX, y = p.y - camY;
        if (x < -TILE_W || x > canvas.width + TILE_W || y < -TILE_H || y > canvas.height + 80) continue;
        const outside = c < 0 || r < 0 || c >= MAP_W || r >= MAP_H;
        if (outside) {
          drawDiamond(c, r, hash(c, r) > 0.5 ? '#1a261c' : '#162018', 'rgba(0,0,0,0.18)');
          continue;
        }
        drawDiamond(c, r, tileColor(c, r), 'rgba(0,0,0,0.18)');
        if (tiles[r][c] === 1) {
          ctx.fillStyle = 'rgba(70, 48, 28, 0.35)';
          ctx.fillRect(Math.round(x - 4), Math.round(y + 14), 3, 2);
          ctx.fillRect(Math.round(x + 6), Math.round(y + 18), 2, 2);
        } else if (tiles[r][c] === 2) {
          ctx.strokeStyle = 'rgba(20,20,24,0.45)';
          ctx.beginPath();
          ctx.moveTo(x - 10, y + 16);
          ctx.lineTo(x + 8, y + 16);
          ctx.stroke();
        } else if (tiles[r][c] === 3) {
          ctx.fillStyle = 'rgba(80, 120, 150, 0.28)';
          ctx.beginPath();
          ctx.ellipse(x, y + 16, 12, 5, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(40, 70, 36, 0.25)';
          ctx.fillRect(Math.round(x + (hash(c, r) * 10 - 5)), Math.round(y + 15), 2, 2);
        }
      }
    }
  }

  function drawTree(p) {
    const s = isoToScreen(p.wx, p.wy);
    const x = Math.round(s.x - camX);
    const y = Math.round(s.y - camY + TILE_H / 2);
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(x, y, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2818';
    ctx.fillRect(x - 4, y - p.h + 20, 8, p.h - 18);
    ctx.fillStyle = '#24180e';
    ctx.fillRect(x - 3, y - p.h + 20, 3, p.h - 18);
    if (p.kind === 'deadpine') {
      for (let i = 0; i < 6; i++) {
        const yy = y - p.h + 6 + i * 9;
        const w = 20 - i * 2;
        ctx.fillStyle = i % 2 ? '#1c2a1c' : '#243424';
        ctx.beginPath();
        ctx.moveTo(x, yy - 12);
        ctx.lineTo(x + w, yy + 5);
        ctx.lineTo(x - w, yy + 5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#314434';
        ctx.fillRect(x - w + 3, yy + 2, 4, 2);
      }
      ctx.fillStyle = '#2a3a28';
      ctx.fillRect(x - 2, y - p.h - 4, 4, 10);
    } else {
      ctx.strokeStyle = '#3a2a1c';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, y - 30);
      ctx.quadraticCurveTo(x - 10, y - 42, x - 18, y - 52);
      ctx.moveTo(x, y - 36);
      ctx.quadraticCurveTo(x + 12, y - 48, x + 20, y - 58);
      ctx.moveTo(x, y - 24);
      ctx.lineTo(x + 12, y - 34);
      ctx.stroke();
      ctx.fillStyle = '#1a2218';
      ctx.fillRect(x - 22, y - 56, 8, 6);
      ctx.fillRect(x + 16, y - 62, 9, 6);
      ctx.fillRect(x + 8, y - 38, 6, 4);
      ctx.fillStyle = '#2a2018';
      ctx.fillRect(x - 6, y - p.h + 8, 5, 10);
    }
  }

  function drawBoulder(p) {
    const s = isoToScreen(p.wx, p.wy);
    const x = Math.round(s.x - camX);
    const y = Math.round(s.y - camY + TILE_H / 2);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(x, y, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a3c38';
    ctx.beginPath();
    ctx.ellipse(x, y - 8, 13, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a4a2c';
    ctx.fillRect(x - 6, y - 12, 7, 3);
    ctx.fillStyle = '#4a4c48';
    ctx.fillRect(x + 2, y - 10, 4, 2);
  }

  function drawLantern(p) {
    const s = isoToScreen(p.wx, p.wy);
    const x = Math.round(s.x - camX);
    const y = Math.round(s.y - camY + TILE_H / 2);
    const flick = 0.65 + 0.35 * Math.sin((tick + p.flicker) / 6);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(x, y, 8, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a3a44';
    ctx.fillRect(x - 2, y - 42, 4, 42);
    ctx.fillStyle = '#2a2a32';
    ctx.fillRect(x - 7, y - 50, 14, 12);
    ctx.fillStyle = '#1a1a22';
    ctx.fillRect(x - 8, y - 52, 16, 3);
    ctx.fillStyle = flick > 0.8 ? '#ffe08a' : '#e0a040';
    ctx.fillRect(x - 5, y - 48, 10, 8);
    ctx.fillStyle = '#fff4c0';
    ctx.fillRect(x - 2, y - 46, 4, 4);
  }

  function drawFence(p) {
    const s = isoToScreen(p.wx, p.wy);
    const x = Math.round(s.x - camX);
    const y = Math.round(s.y - camY + TILE_H / 2);
    ctx.fillStyle = '#3a3028';
    ctx.fillRect(x - 10, y - 16, 3, 16);
    ctx.fillRect(x + 8, y - 16, 3, 16);
    ctx.fillStyle = '#4a4034';
    ctx.fillRect(x - 12, y - 12, 24, 2);
    ctx.fillRect(x - 12, y - 7, 24, 2);
  }

  function drawSign(p) {
    const s = isoToScreen(p.wx, p.wy);
    const x = Math.round(s.x - camX);
    const y = Math.round(s.y - camY + TILE_H / 2);
    ctx.fillStyle = '#4a3420';
    ctx.fillRect(x - 3, y - 36, 6, 36);
    ctx.fillStyle = '#6a5234';
    ctx.fillRect(x - 24, y - 40, 48, 16);
    ctx.strokeStyle = '#2a1c10';
    ctx.strokeRect(x - 24, y - 40, 48, 16);
    ctx.fillStyle = '#f0e0b0';
    ctx.font = '8px monospace';
    ctx.fillText('← DURST', x - 20, y - 32);
    ctx.fillText('MANOR', x - 14, y - 24);
  }

  function drawGate(p) {
    const s = isoToScreen(p.wx, p.wy);
    const x = Math.round(s.x - camX);
    const y = Math.round(s.y - camY + TILE_H / 2);
    if (p.kind === 'gateArch') {
      ctx.strokeStyle = '#b0b0bc';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x - 36, y - 16);
      ctx.quadraticCurveTo(x, y - 78, x + 36, y - 16);
      ctx.stroke();
      ctx.strokeStyle = '#6a6a76';
      ctx.lineWidth = 2;
      for (let i = -4; i <= 4; i++) {
        ctx.beginPath();
        ctx.moveTo(x + i * 8, y - 6);
        ctx.lineTo(x + i * 8, y - 50);
        ctx.stroke();
      }
      ctx.fillStyle = '#c9a227';
      ctx.font = '10px monospace';
      ctx.fillText('DEATH HOUSE', x - 40, y - 82);
      return;
    }
    ctx.fillStyle = '#4a4a54';
    ctx.fillRect(x - 10, y - 64, 20, 64);
    ctx.fillStyle = '#2e2e36';
    ctx.fillRect(x - 13, y - 70, 26, 10);
    ctx.fillStyle = '#8a8a96';
    ctx.fillRect(x - 7, y - 58, 5, 50);
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(x - 3, y - 74, 6, 6);
  }

  function drawProp(p) {
    if (p.kind === 'deadpine' || p.kind === 'twisted') drawTree(p);
    else if (p.kind === 'boulder') drawBoulder(p);
    else if (p.kind === 'lantern') drawLantern(p);
    else if (p.kind === 'fence') drawFence(p);
    else if (p.kind === 'sign') drawSign(p);
    else if (p.kind === 'gateL' || p.kind === 'gateR' || p.kind === 'gateArch') drawGate(p);
  }

  function drawWolf(e) {
    const s = isoToScreen(e.wx, e.wy);
    const x = Math.round(s.x - camX);
    const y = Math.round(s.y - camY + TILE_H / 2);
    const face = (e.facingX - e.facingY) >= 0 ? 1 : -1;
    const bob = (Math.floor(e.walkT / 6) % 2) ? -1 : 0;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(face, 1);
    if (e.flashT > 0) ctx.filter = 'brightness(6) saturate(0)';
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = e.kind === 'stalker' ? '#3a3048' : '#3a342c';
    ctx.fillRect(-12, -14, 22, 10);
    ctx.fillRect(6, -18, 10, 8);
    ctx.fillRect(-14, -10, 5, 8);
    ctx.fillRect(-6, -6, 3, 6);
    ctx.fillRect(4, -6, 3, 6);
    ctx.fillStyle = e.kind === 'stalker' ? '#c8b0ff' : '#e0c040';
    ctx.fillRect(12, -16, 2, 2);
    ctx.fillStyle = '#1a1010';
    ctx.fillRect(14, -14, 3, 2);
    if (e.kind === 'stalker') {
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = '#8a70c0';
      ctx.fillRect(-16, -20, 30, 16);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    if (!e.dead && (e.hp < e.maxHp || e.showHpT > 0)) {
      ctx.fillStyle = '#1a0808';
      ctx.fillRect(x - 12, y - 28, 24, 4);
      ctx.fillStyle = '#e04040';
      ctx.fillRect(x - 12, y - 28, Math.round(24 * e.hp / e.maxHp), 4);
    }
    if (e.windupT > 0) {
      ctx.fillStyle = '#ff5060';
      ctx.font = '12px monospace';
      ctx.fillText('!', x - 3, y - 32);
    }
  }

  function drawPlayer() {
    const c = currentChar();
    const spec = player.attacking ? ATTACKS[player.kind] : null;
    const sheet = player.attacking ? sheets[player.kind + 'Attack'] : sheets[player.kind];
    if (!sheet || !sheet.complete || !sheet.naturalWidth) return;
    const s = isoToScreen(player.wx, player.wy);
    const x = Math.round(s.x - camX);
    const y = Math.round(s.y - camY + TILE_H / 2);
    const frame = player.attacking ? player.attackFrame : (player.moving ? WALK_CYCLE[Math.floor(player.walkT / 7) % 4] : 0);
    const cellW = player.attacking ? spec.cellW : (player.cellW || 128);
    const dw = Math.round(cellW * SCALE);
    const dh = DISPLAY_H;
    const foot = FOOT_ROW * SCALE;
    const bob = player.attacking ? 0 : (player.moving ? ((Math.floor(player.walkT / 7) % 2) ? -3 : 0) : ((Math.floor(tick / 22) % 2) ? -1 : 0));
    const anchorX = player.attacking ? spec.anchorX : cellW / 2;
    let alpha = 1;
    if (player.invulnT > 0 && player.flashT <= 0 && Math.floor(tick / 3) % 2 === 0) alpha *= 0.45;
    if (player.downed) alpha *= 0.55;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(x, y - 1, Math.max(12, player.w * 0.42), 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(x, y);
    ctx.scale(player.facing || 1, 1);
    if (player.flashT > 0) ctx.filter = 'brightness(6) saturate(0)';
    ctx.drawImage(sheet, frame * cellW, 0, cellW, CELL_H, Math.round(-anchorX * SCALE), Math.round(-foot + bob), dw, dh);
    ctx.restore();

    if (player.attacking && (player.attackFrame === 1 || player.attackFrame === 2) && spec.style !== 'bolt') {
      ctx.save();
      ctx.translate(x, y - 36);
      ctx.scale(player.facing, 1);
      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = spec.glow;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(10, 2, 28, -1.1, 1.0);
      ctx.stroke();
      ctx.restore();
    }

    ctx.font = '10px monospace';
    const label = player.name;
    const tw = ctx.measureText(label).width;
    ctx.fillStyle = 'rgba(10,10,18,0.7)';
    ctx.fillRect(x - tw / 2 - 3, y - DISPLAY_H - 8, tw + 6, 12);
    ctx.fillStyle = '#ffe9a0';
    ctx.fillText(label, x - tw / 2, y - DISPLAY_H + 2);
  }

  function drawBolts() {
    bolts.forEach(b => {
      b.trail.forEach(t => {
        const s = isoToScreen(t.wx, t.wy);
        ctx.globalAlpha = Math.max(0, t.life / 10) * 0.7;
        ctx.fillStyle = '#ffe08a';
        ctx.fillRect(Math.round(s.x - camX), Math.round(s.y - camY + 8), 4, 2);
      });
      const s = isoToScreen(b.wx, b.wy);
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#c87820';
      ctx.fillRect(Math.round(s.x - camX), Math.round(s.y - camY + 8), 14, 3);
      ctx.fillStyle = '#fff4c0';
      ctx.fillRect(Math.round(s.x - camX + 8), Math.round(s.y - camY + 8), 5, 2);
    });
  }

  function drawLighting() {
    ctx.fillStyle = 'rgba(4, 6, 12, 0.22)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'lighter';
    lanterns.forEach(l => {
      const s = isoToScreen(l.wx, l.wy);
      const x = s.x - camX;
      const y = s.y - camY + 4;
      const flick = 0.7 + 0.3 * Math.sin((tick + l.flicker) / 6);
      const g = ctx.createRadialGradient(x, y - 22, 8, x, y - 10, 96 * flick);
      g.addColorStop(0, 'rgba(255, 200, 90, 0.42)');
      g.addColorStop(0.45, 'rgba(180, 90, 20, 0.16)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y - 12, 98, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalCompositeOperation = 'source-over';
  }

  function drawAtmosphere() {
    fog.forEach(f => {
      const g = ctx.createRadialGradient(f.x, f.y, 8, f.x, f.y, f.rx);
      g.addColorStop(0, f.color);
      g.addColorStop(1, 'rgba(160,170,190,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y, f.rx, f.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    embers.forEach(p => {
      ctx.globalAlpha = Math.max(0.15, p.life / 120);
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
    });
    ctx.globalAlpha = 1;
    eyes.forEach(e => {
      if (!e.show || e.t > 28) return;
      ctx.fillStyle = '#d8c040';
      ctx.fillRect(Math.round(e.x), Math.round(e.y), 2, 2);
      ctx.fillRect(Math.round(e.x + 6), Math.round(e.y), 2, 2);
    });
    const vg = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, canvas.height * 0.25, canvas.width / 2, canvas.height / 2, canvas.height * 0.72);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.28)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  function syncHtmlHud() {
    const hud = document.getElementById('ch1Hud');
    if (!hud || !player) return;
    const c = currentChar();
    const spec = ATTACKS[player.kind];
    const portrait = document.getElementById('ch1Portrait');
    if (portrait && c.img && c.img.src) portrait.src = c.img.src;
    document.getElementById('ch1Name').textContent = player.name;
    document.getElementById('ch1Status').textContent = player.downed ? 'DOWNED' : 'LV 1';
    document.getElementById('ch1HpFill').style.width = Math.max(0, (player.hp / player.maxHp) * 100) + '%';
    document.getElementById('ch1HpText').textContent = player.hp + '/' + player.maxHp;
    document.getElementById('ch1XpFill').style.width = Math.max(0, (player.xp / XP_TO_LEVEL) * 100) + '%';
    document.getElementById('ch1XpText').textContent = player.xp + ' / ' + XP_TO_LEVEL + ' XP';
    document.getElementById('ch1Attack').textContent = spec.label;
    const bannerEl = document.getElementById('ch1Banner');
    if (bannerEl) {
      if (banner) {
        bannerEl.hidden = false;
        bannerEl.textContent = banner.text;
      } else if (inspect) {
        bannerEl.hidden = false;
        bannerEl.textContent = inspect;
      } else {
        bannerEl.hidden = true;
      }
    }
  }

  function drawHud() {
    syncHtmlHud();
  }

  function draw() {
    if (!running || !player) return;
    ctx.imageSmoothingEnabled = false;
    ctx.filter = 'none';
    ctx.fillStyle = '#101610';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#101810';
    for (let i = 0; i < 18; i++) {
      const tx = ((i * 97) - (camX * 0.15) % 97);
      ctx.fillRect(tx, 18 + (i % 5) * 10, 10, 70 + (i % 4) * 12);
    }

    drawTiles();

    const drawables = [];
    props.forEach(p => drawables.push({ sort: p.sort, type: 'prop', ref: p }));
    enemies.forEach(e => {
      if (e.dead && e.dissolveT > 28) return;
      drawables.push({ sort: e.wx + e.wy, type: 'enemy', ref: e });
    });
    drawables.push({ sort: player.wx + player.wy, type: 'player', ref: player });
    drawables.sort((a, b) => a.sort - b.sort);

    drawables.forEach(d => {
      if (d.type === 'prop') drawProp(d.ref);
      else if (d.type === 'enemy') {
        ctx.save();
        if (d.ref.dead) ctx.globalAlpha = Math.max(0, 1 - d.ref.dissolveT / 28);
        drawWolf(d.ref);
        ctx.restore();
      } else drawPlayer();
    });

    drawBolts();
    dust.forEach(d => {
      ctx.fillStyle = '#6a5a40';
      ctx.fillRect(Math.round(d.x), Math.round(d.y), 2, 2);
    });
    sparks.forEach(s => {
      ctx.globalAlpha = Math.max(0.2, s.life / 16);
      ctx.fillStyle = s.color;
      ctx.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
    });
    ctx.globalAlpha = 1;
    floats.forEach(f => {
      ctx.globalAlpha = Math.max(0, f.life / 36);
      ctx.font = '11px monospace';
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, Math.round(f.x - camX), Math.round(f.y - camY));
    });
    ctx.globalAlpha = 1;

    drawLighting();
    drawAtmosphere();
    drawHud();
  }

  function start() {
    canvas = document.getElementById('game');
    ctx = canvas.getContext('2d');
    canvas.width = 800;
    canvas.height = 480;
    ctx.imageSmoothingEnabled = false;
    buildMap();
    spawnEncounters();
    spawnPlayer();
    bolts = [];
    sparks = [];
    floats = [];
    dust = [];
    banner = null;
    inspect = null;
    gatesReached = false;
    signRead = false;
    tick = 0;
    camX = 0;
    camY = 0;
    fog = [
      { x: 40, y: 90, rx: 120, ry: 28, vx: 0.18, color: 'rgba(170,180,200,0.16)' },
      { x: 300, y: 180, rx: 160, ry: 34, vx: 0.12, color: 'rgba(150,160,180,0.13)' },
      { x: 520, y: 320, rx: 140, ry: 30, vx: 0.22, color: 'rgba(180,190,210,0.14)' }
    ];
    embers = Array.from({ length: 28 }, () => ({
      x: Math.random() * 800,
      y: Math.random() * 480,
      vx: (Math.random() - 0.5) * 0.3,
      vy: -0.15 - Math.random() * 0.25,
      life: 40 + Math.random() * 80,
      color: Math.random() > 0.5 ? '#c9a227' : '#8a7050'
    }));
    eyes = Array.from({ length: 4 }, () => ({
      x: 40, y: 40, t: 40 + Math.random() * 80, show: false
    }));
    const focus = isoToScreen(player.wx, player.wy);
    camX = focus.x - canvas.width / 2;
    camY = focus.y - canvas.height / 2 + 18;
    running = true;
    const hud = document.getElementById('ch1Hud');
    if (hud) hud.hidden = false;
    syncHtmlHud();
  }

  function stop() {
    running = false;
    const hud = document.getElementById('ch1Hud');
    const bannerEl = document.getElementById('ch1Banner');
    if (hud) hud.hidden = true;
    if (bannerEl) bannerEl.hidden = true;
  }

  function queueAttack() { attackQueued = true; }
  function queueInteract() { interactQueued = true; }

  global.Chapter1 = {
    start,
    stop,
    update,
    draw,
    queueAttack,
    queueInteract,
    get running() { return running; },
    get player() { return player; },
    get enemies() { return enemies; },
    get gatesReached() { return gatesReached; },
    get cam() { return { x: camX, y: camY }; },
    placePlayer(wx, wy, facingX, facingY) {
      if (!player) return;
      player.wx = wx;
      player.wy = wy;
      if (facingX != null) player.facingX = facingX;
      if (facingY != null) player.facingY = facingY;
      syncFacingSprite();
    }
  };
})(window);

/* PvP Deathmatch Arena — Blood Moon Arena, lobby, spectators, and offline practice */
(function (global) {
  const MAP_W = 12;
  const MAP_H = 12;
  const TILE_W = 64;
  const TILE_H = 32;
  const ORIGIN_X = MAP_H * (TILE_W / 2);
  const ORIGIN_Y = 36;
  const PLAYER_R = 0.30;
  const ISO_SPEED = 0.112;
  const DEFAULT_HP = 12;
  const DEFAULT_ATK = 2;
  const PARTY_IDS = ['ismark', 'hrdina', 'justinia', 'topsy', 'cliagh', 'vito', 'ireena'];
  const CLASS_SKILLS = {
    ismark: {
      k: { level: 2, name: 'Second Wind', key: 'K', cooldown: 480 },
      l: { level: 3, name: 'Action Surge', key: 'L', cooldown: 600 }
    },
    hrdina: {
      k: { level: 2, name: 'Eldritch Blast', key: 'K', cooldown: 360 },
      l: { level: 3, name: 'Hexblade Smite', key: 'L', cooldown: 540 }
    },
    justinia: {
      k: { level: 2, name: 'Divine Smite', key: 'K', cooldown: 480 },
      l: { level: 3, name: 'Lay on Hands', key: 'L', cooldown: 720 }
    },
    topsy: {
      k: { level: 2, name: 'Silver Bolt Volley', key: 'K', cooldown: 420 },
      l: { level: 3, name: "Hunter's Mark", key: 'L', cooldown: 840 }
    },
    cliagh: {
      k: { level: 2, name: 'Entangle', key: 'K', cooldown: 540 },
      l: { level: 3, name: 'Call Lightning', key: 'L', cooldown: 600 }
    },
    vito: {
      k: { level: 2, name: 'Sacred Flame', key: 'K', cooldown: 420 },
      l: { level: 3, name: 'Spirit Guardians', key: 'L', cooldown: 840 }
    },
    ireena: {
      k: { level: 2, name: 'Riposte Lunge', key: 'K', cooldown: 360 },
      l: { level: 3, name: 'Noble Rally', key: 'L', cooldown: 840 }
    }
  };
  const SPAWNS = {
    crimson: [{ wx: 2.55, wy: 5.15, fx: 1, fy: 0.2 }, { wx: 2.55, wy: 6.85, fx: 1, fy: -0.2 }, { wx: 3.15, wy: 6.0, fx: 1, fy: 0 }],
    cobalt: [{ wx: 9.45, wy: 5.15, fx: -1, fy: 0.2 }, { wx: 9.45, wy: 6.85, fx: -1, fy: -0.2 }, { wx: 8.85, wy: 6.0, fx: -1, fy: 0 }],
    ffa: [
      { wx: 6.0, wy: 2.6, fx: 0, fy: 1 },
      { wx: 9.3, wy: 6.0, fx: -1, fy: 0 },
      { wx: 6.0, wy: 9.3, fx: 0, fy: -1 },
      { wx: 2.7, wy: 6.0, fx: 1, fy: 0 },
      { wx: 3.4, wy: 3.4, fx: 1, fy: 1 },
      { wx: 8.6, wy: 3.4, fx: -1, fy: 1 },
      { wx: 8.6, wy: 8.6, fx: -1, fy: -1 }
    ]
  };
  const PILLARS = [
    { wx: 4.15, wy: 4.15, r: 0.52 },
    { wx: 7.85, wy: 4.15, r: 0.52 },
    { wx: 4.15, wy: 7.85, r: 0.52 },
    { wx: 7.85, wy: 7.85, r: 0.52 }
  ];
  const BRAZIERS = [
    { wx: 1.55, wy: 1.55, flicker: 0 },
    { wx: 10.45, wy: 1.55, flicker: 11 },
    { wx: 1.55, wy: 10.45, flicker: 23 },
    { wx: 10.45, wy: 10.45, flicker: 7 },
    { wx: 6.0, wy: 1.45, flicker: 17 },
    { wx: 6.0, wy: 10.55, flicker: 29 }
  ];

  let canvas = null;
  let ctx = null;
  let running = false;
  let tick = 0;
  let camX = 0;
  let camY = 0;
  let player = null;
  let dummy = null;
  let remotes = {};
  let bolts = [];
  let skillFx = [];
  let sparks = [];
  let floats = [];
  let dust = [];
  let fog = [];
  let embers = [];
  let attackQueued = false;
  let skillQueued = null;
  let lastStateSent = 0;
  let koToasts = [];
  let localPhase = 'lobby';
  let localCountdown = 0;
  let localWinner = '';
  let fightStartedAt = 0;
  let offline = true;
  let myRole = 'fighter';
  let myTeam = 'crimson';
  let myChar = 'topsy';
  let settings = { format: '1v1', levelPreset: 3, uniqueHeroes: true };
  let roster = [];
  let koFeed = [];
  let stormFlash = 0;
  let lastHitIds = {};

  function $(id) { return document.getElementById(id); }

  function isoToScreen(wx, wy) {
    return {
      x: ORIGIN_X + (wx - wy) * (TILE_W / 2),
      y: ORIGIN_Y + (wx + wy) * (TILE_H / 2)
    };
  }

  function maxHpForLevel(level) {
    if (global.RavenloftSave && RavenloftSave.maxHpForLevel) return RavenloftSave.maxHpForLevel(level);
    return DEFAULT_HP + (Math.max(1, level || 1) - 1) * 2;
  }

  function atkForLevel(level) {
    if (global.RavenloftSave && RavenloftSave.atkForLevel) return RavenloftSave.atkForLevel(level);
    return DEFAULT_ATK + (Math.max(1, level || 1) - 1);
  }

  function skillsFor(kind) {
    return CLASS_SKILLS[kind] || CLASS_SKILLS.ismark;
  }

  function charMeta(kind) {
    const list = (typeof charData !== 'undefined' && charData) ? charData : (global.charData || []);
    return list.find(c => c.kind === kind) || list[0] || { kind: 'ismark', name: 'Ismark', cellW: 128, w: 54, h: 78 };
  }

  function heroName(kind) {
    return charMeta(kind).name || kind;
  }

  function netOn() {
    return !!(global.Coop && Coop.connected && Coop.mode === 'arena');
  }

  function isHost() {
    return netOn() && Coop.isHost();
  }

  function isSpectator() {
    return myRole === 'spectator';
  }

  function teamColor(team) {
    if (team === 'crimson') return '#e04050';
    if (team === 'cobalt') return '#4090ff';
    if (team === 'ffa') return '#e0c040';
    return '#8a8490';
  }

  function sameTeam(a, b) {
    if (!a || !b) return false;
    if (a === 'ffa' || b === 'ffa') return false;
    if (a === 'spectator' || b === 'spectator') return false;
    return a === b;
  }

  function blocked(wx, wy, radius) {
    if (wx < 1.15 || wy < 1.15 || wx > MAP_W - 1.15 || wy > MAP_H - 1.15) return true;
    for (let i = 0; i < PILLARS.length; i++) {
      const o = PILLARS[i];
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

  function addSkillFx(fx) {
    skillFx.push(fx);
  }

  function seedAtmosphere() {
    fog = [];
    embers = [];
    for (let i = 0; i < 7; i++) {
      fog.push({
        x: Math.random() * 800,
        y: 40 + Math.random() * 380,
        rx: 70 + Math.random() * 90,
        ry: 18 + Math.random() * 16,
        vx: 0.18 + Math.random() * 0.22,
        color: 'rgba(150, 40, 50, 0.10)'
      });
    }
    for (let i = 0; i < 28; i++) {
      embers.push({
        x: Math.random() * 800,
        y: Math.random() * 480,
        vx: (Math.random() - 0.5) * 0.4,
        vy: -0.25 - Math.random() * 0.35,
        life: 40 + Math.random() * 80,
        color: Math.random() < 0.5 ? '#ff6040' : '#c9a227'
      });
    }
  }

  function makeFighter(kind, wx, wy, facingX, facingY, team, name, id) {
    const data = charMeta(kind);
    const level = settings.levelPreset || 3;
    return {
      id: id || 'local',
      kind: data.kind,
      name: name || data.name,
      team: team || 'ffa',
      wx, wy,
      facingX: facingX == null ? 1 : facingX,
      facingY: facingY == null ? 0 : facingY,
      facing: 1,
      walkT: 0,
      moving: false,
      attacking: false,
      attackFrame: 0,
      attackFrameT: 0,
      attackCool: 0,
      attackFired: false,
      hitIds: {},
      hp: maxHpForLevel(level),
      maxHp: maxHpForLevel(level),
      level: level,
      atk: atkForLevel(level),
      skillKCool: 0, skillKMax: 0, skillLCool: 0, skillLMax: 0,
      huntersMarkT: 0, spiritGuardiansT: 0, spiritPulseT: 0,
      nobleRallyT: 0, wardT: 0,
      flashT: 0, invulnT: 0, hurtT: 0,
      knockX: 0, knockY: 0,
      alive: true,
      cellW: data.cellW, w: data.w, h: data.h,
      kills: 0, deaths: 0, wins: 0
    };
  }

  function syncFacing(ent) {
    const scrX = (ent.facingX - ent.facingY);
    if (Math.abs(scrX) > 0.08) ent.facing = scrX >= 0 ? 1 : -1;
  }

  function spawnPad(team, index) {
    const list = SPAWNS[team] || SPAWNS.ffa;
    return list[index % list.length];
  }

  function placeLocalOnPad() {
    if (!player) return;
    const idx = Math.max(0, roster.filter(p => p.team === myTeam && p.role !== 'spectator').findIndex(p => p.id === (global.Coop && global.Coop.playerId)));
    const pad = spawnPad(myTeam === 'spectator' ? 'ffa' : myTeam, idx < 0 ? 0 : idx);
    player.wx = pad.wx;
    player.wy = pad.wy;
    player.facingX = pad.fx;
    player.facingY = pad.fy;
    syncFacing(player);
  }

  function resetLocalFighter() {
    if (!player) return;
    const level = settings.levelPreset || 3;
    player.level = level;
    player.maxHp = maxHpForLevel(level);
    player.hp = player.maxHp;
    player.atk = atkForLevel(level);
    player.alive = true;
    player.attacking = false;
    player.skillKCool = 0;
    player.skillLCool = 0;
    player.huntersMarkT = 0;
    player.spiritGuardiansT = 0;
    player.nobleRallyT = 0;
    player.wardT = 0;
    player.invulnT = 0;
    player.flashT = 0;
    placeLocalOnPad();
  }

  function spawnLocal() {
    const kind = myChar || 'topsy';
    const pad = spawnPad(myTeam === 'spectator' ? 'crimson' : myTeam, 0);
    player = makeFighter(kind, pad.wx, pad.wy, pad.fx, pad.fy, myTeam, (global.Coop && global.Coop.playerName) || 'Hunter', 'local');
    syncFacing(player);
  }

  function spawnDummy() {
    const kind = myChar === 'ismark' ? 'topsy' : 'ismark';
    const pad = spawnPad('cobalt', 0);
    dummy = makeFighter(kind, pad.wx, pad.wy, pad.fx, pad.fy, 'cobalt', 'Sparring Dummy', 'dummy');
    dummy.aiWait = 20;
    dummy.aiCool = 0;
    syncFacing(dummy);
  }

  function fighterPos(ent) {
    if (!ent) return null;
    const wx = ent.rx != null ? ent.rx : ent.wx;
    const wy = ent.ry != null ? ent.ry : ent.wy;
    if (wx == null || wy == null || Number.isNaN(wx) || Number.isNaN(wy)) return null;
    return { wx: wx, wy: wy };
  }

  function livingOpponents() {
    const list = [];
    if (dummy && dummy.alive) list.push(dummy);
    Object.keys(remotes).forEach(id => {
      const r = remotes[id];
      if (!r || r.role === 'spectator' || r.alive === false || r.downed) return;
      if (!fighterPos(r)) return;
      if (player && sameTeam(player.team, r.team)) return;
      list.push(r);
    });
    return list;
  }

  function allFighters() {
    const list = [];
    if (player && !isSpectator()) list.push(player);
    if (dummy) list.push(dummy);
    Object.keys(remotes).forEach(id => {
      const r = remotes[id];
      if (r && r.role !== 'spectator') list.push(r);
    });
    return list;
  }

  function basicDamage() {
    let dmg = player && player.atk ? player.atk : DEFAULT_ATK;
    if (player && player.huntersMarkT > 0) dmg += 2;
    return dmg;
  }

  function applyLocalHurt(ent, dmg, kx, ky) {
    if (!ent || !ent.alive || ent.invulnT > 0 || ent.wardT > 0) return false;
    ent.hp = Math.max(0, ent.hp - dmg);
    ent.flashT = 10;
    ent.invulnT = 36;
    ent.hurtT = 10;
    ent.knockX = kx;
    ent.knockY = ky;
    const s = isoToScreen(ent.wx, ent.wy);
    spawnSparks(s.x, s.y - 20, '#ff4060', 8);
    spawnFloat(s.x, s.y - 40, String(dmg), '#ff8a8a');
    if (ent.hp <= 0) {
      ent.hp = 0;
      ent.alive = false;
      ent.attacking = false;
      spawnFloat(s.x, s.y - 54, 'KO!', '#ff6060');
    }
    return true;
  }

  function reportHit(target, damage, kx, ky, skill) {
    if (!target) return;
    const s = isoToScreen(target.rx != null ? target.rx : target.wx, target.ry != null ? target.ry : target.wy);
    spawnSparks(s.x, s.y - 18, '#fff4b0', 8);
    spawnFloat(s.x, s.y - 36, String(damage), '#fff4b0');
    if (target.id === 'dummy' || !netOn()) {
      applyLocalHurt(target, damage, kx, ky);
      if (!target.alive) finishOfflineIfNeeded();
      return;
    }
    if (netOn()) {
      Coop.send({
        type: 'pvp_hit',
        targetId: target.playerId || target.id,
        damage: damage,
        kx: kx,
        ky: ky,
        skill: skill || (ATTACKS[player.kind] && ATTACKS[player.kind].label) || 'Attack'
      });
    }
  }

  function finishOfflineIfNeeded() {
    if (netOn()) return;
    const dummyDead = dummy && !dummy.alive;
    const playerDead = player && !player.alive;
    if (!dummyDead && !playerDead) return;
    localPhase = 'round_over';
    if (playerDead) {
      localWinner = 'Sparring Dummy';
      if (player) player.deaths++;
      if (dummy) dummy.wins++;
    } else {
      localWinner = (player && player.name) || 'Hunter';
      if (player) {
        player.kills++;
        player.wins++;
      }
    }
    pushKo((playerDead ? 'Sparring Dummy KO\'d you!' : ((player && player.name) || 'Hunter') + ' KO\'d the Sparring Dummy!'));
    syncHud();
  }

  function tryAttack() {
    if (!player || !player.alive || player.attacking || player.attackCool > 0) return;
    if (localPhase !== 'fighting') return;
    player.attacking = true;
    player.attackFrame = 0;
    player.attackFrameT = 0;
    player.attackFired = false;
    player.hitIds = {};
    lastHitIds = {};
    if (netOn()) {
      Coop.send({
        type: 'attack',
        wx: player.wx, wy: player.wy,
        facingX: player.facingX, facingY: player.facingY,
        kind: player.kind
      });
    }
  }

  function fireBolt(spec, opts) {
    const extra = opts || {};
    const len = Math.hypot(extra.dx != null ? extra.dx : player.facingX, extra.dy != null ? extra.dy : player.facingY) || 1;
    const dx = (extra.dx != null ? extra.dx : player.facingX) / len;
    const dy = (extra.dy != null ? extra.dy : player.facingY) / len;
    bolts.push({
      owner: 'local',
      wx: player.wx + dx * 0.35,
      wy: player.wy + dy * 0.35,
      vx: dx * (extra.speed || 0.16),
      vy: dy * (extra.speed || 0.16),
      life: extra.life || 70,
      damage: extra.damage != null ? extra.damage : basicDamage(),
      knock: (extra.knock != null ? extra.knock : spec.knockback) * 0.08,
      trail: [],
      color: extra.color || '#c87820',
      core: extra.core || '#fff4c0',
      trailColor: extra.trailColor || '#ffe08a',
      spark: extra.spark || spec.spark || '#ffb040',
      radius: extra.radius || 0.55,
      skill: extra.skill || spec.label
    });
    const s = isoToScreen(player.wx, player.wy);
    spawnSparks(s.x, s.y - 22, extra.spark || spec.spark, 6);
  }

  function applyMelee(spec) {
    const len = Math.hypot(player.facingX, player.facingY) || 1;
    const fx = player.facingX / len;
    const fy = player.facingY / len;
    const reach = spec.style === 'thrust' ? 1.15 : spec.style === 'cleave' ? 1.05 : 0.92;
    livingOpponents().forEach(e => {
      const id = e.playerId || e.id;
      if (player.hitIds[id]) return;
      const pos = fighterPos(e);
      if (!pos) return;
      const dx = pos.wx - player.wx;
      const dy = pos.wy - player.wy;
      const dist = Math.hypot(dx, dy);
      if (dist > reach + 0.2) return;
      const dot = dist < 0.001 ? 1 : (dx * fx + dy * fy) / dist;
      if (dot < 0.15 && dist > 0.35) return;
      player.hitIds[id] = true;
      reportHit(e, basicDamage(), fx * spec.knockback * 0.07, fy * spec.knockback * 0.07, spec.label);
    });
  }

  function updateAttack() {
    if (!player) return;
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
        player.attackCool = player.nobleRallyT > 0 ? Math.max(4, Math.round(spec.cooldown * 0.62)) : spec.cooldown;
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
      if (b.owner === 'local') {
        livingOpponents().forEach(e => {
          if (hit) return;
          const pos = fighterPos(e);
          if (!pos) return;
          const wx = pos.wx;
          const wy = pos.wy;
          if (Math.hypot(wx - b.wx, wy - b.wy) < (b.radius || 0.55)) {
            const len = Math.hypot(b.vx, b.vy) || 1;
            reportHit(e, b.damage, (b.vx / len) * b.knock, (b.vy / len) * b.knock, b.skill);
            hit = true;
          }
        });
      } else if (player && player.alive && b.owner !== 'local') {
        if (Math.hypot(player.wx - b.wx, player.wy - b.wy) < (b.radius || 0.55)) hit = true;
      }
      if (blocked(b.wx, b.wy, 0.08) || b.life <= 0) hit = true;
      if (hit) bolts.splice(i, 1);
    }
  }

  function facingVec() {
    const len = Math.hypot(player.facingX, player.facingY) || 1;
    return { dx: player.facingX / len, dy: player.facingY / len };
  }

  function nearestOpponent(maxDist) {
    let best = null;
    let bestD = maxDist == null ? 99 : maxDist;
    livingOpponents().forEach(e => {
      const pos = fighterPos(e);
      if (!pos) return;
      const d = Math.hypot(pos.wx - player.wx, pos.wy - player.wy);
      if (d < bestD) {
        bestD = d;
        best = e;
      }
    });
    return best;
  }

  function hitOpponentsInRadius(radius, damage, knock, spark, skill) {
    livingOpponents().forEach(e => {
      const pos = fighterPos(e);
      if (!pos) return;
      const wx = pos.wx;
      const wy = pos.wy;
      const dist = Math.hypot(wx - player.wx, wy - player.wy);
      if (dist > radius) return;
      const dx = wx - player.wx;
      const dy = wy - player.wy;
      const len = Math.hypot(dx, dy) || 1;
      reportHit(e, damage, (dx / len) * knock, (dy / len) * knock, skill);
    });
  }

  function startSkillCooldown(slot, spec) {
    if (slot === 'k') {
      player.skillKCool = spec.cooldown;
      player.skillKMax = spec.cooldown;
    } else {
      player.skillLCool = spec.cooldown;
      player.skillLMax = spec.cooldown;
    }
  }

  function canUseSkill(slot) {
    if (!player || !player.alive || localPhase !== 'fighting') return false;
    const spec = skillsFor(player.kind)[slot];
    if (!spec || (player.level || 1) < spec.level) return false;
    const cool = slot === 'k' ? player.skillKCool : player.skillLCool;
    return !(cool > 0);
  }

  function healSelf(amount) {
    player.hp = Math.min(player.maxHp, player.hp + amount);
    const s = isoToScreen(player.wx, player.wy);
    spawnFloat(s.x, s.y - 48, '+' + amount, '#ffe08a');
  }

  function broadcastHeal(amount, radius, buff) {
    if (!netOn()) return;
    Coop.send({
      type: 'pvp_heal',
      amount: amount,
      radius: radius,
      buff: buff || null,
      wx: player.wx,
      wy: player.wy
    });
  }

  function castSecondWind() {
    healSelf(4);
    addSkillFx({ type: 'surge', wx: player.wx, wy: player.wy, life: 28, max: 28, color: '#e0a040' });
    broadcastHeal(2, 2.2, null);
  }
  function castActionSurge() {
    hitOpponentsInRadius(1.7, (player.atk || DEFAULT_ATK) + 2, 0.16, '#d8e0ee', 'Action Surge');
    addSkillFx({ type: 'whirl', wx: player.wx, wy: player.wy, life: 22, max: 22, color: '#d8e0ee' });
  }
  function castEldritchBlast() {
    fireBolt(ATTACKS[player.kind], {
      damage: (player.atk || DEFAULT_ATK) + 1, knock: 5.2, speed: 0.2, life: 78,
      color: '#7a3cff', core: '#efe8ff', trailColor: '#b080ff', spark: '#d8d0ff', radius: 0.62,
      skill: 'Eldritch Blast'
    });
  }
  function castHexbladeSmite() {
    hitOpponentsInRadius(1.45, (player.atk || DEFAULT_ATK) + 3, 0.18, '#c080ff', 'Hexblade Smite');
    addSkillFx({ type: 'shock', wx: player.wx, wy: player.wy, life: 36, max: 36, color: '#b060ff' });
  }
  function castDivineSmite() {
    hitOpponentsInRadius(1.5, (player.atk || DEFAULT_ATK) + 2, 0.14, '#ffe08a', 'Divine Smite');
    addSkillFx({ type: 'pillar', wx: player.wx, wy: player.wy, life: 22, max: 22, color: '#fff2a0' });
  }
  function castLayOnHands() {
    healSelf(6);
    player.wardT = 96;
    player.invulnT = Math.max(player.invulnT, 96);
    addSkillFx({ type: 'ward', wx: player.wx, wy: player.wy, life: 96, max: 96, color: '#ffe08a', follow: true });
    broadcastHeal(6, 2.4, 'ward');
  }
  function castSilverVolley() {
    const spec = ATTACKS[player.kind];
    const face = facingVec();
    [-0.28, 0, 0.28].forEach(ang => {
      const cos = Math.cos(ang), sin = Math.sin(ang);
      fireBolt(spec, {
        dx: face.dx * cos - face.dy * sin,
        dy: face.dx * sin + face.dy * cos,
        damage: basicDamage(), knock: 2.4, speed: 0.18,
        color: '#c8d0dc', core: '#ffffff', trailColor: '#e8eef8', spark: '#f4f7ff',
        skill: 'Silver Bolt Volley'
      });
    });
  }
  function castHuntersMark() {
    player.huntersMarkT = 480;
    addSkillFx({ type: 'mark', wx: player.wx, wy: player.wy, life: 480, max: 480, color: '#ffe08a', follow: true });
  }
  function castEntangle() {
    hitOpponentsInRadius(1.7, player.atk || DEFAULT_ATK, 0.04, '#7dff9a', 'Entangle');
    addSkillFx({ type: 'vines', wx: player.wx, wy: player.wy, life: 36, max: 36, color: '#20c060' });
  }
  function castCallLightning() {
    const target = nearestOpponent(5.2);
    const face = facingVec();
    const tpos = fighterPos(target);
    const wx = tpos ? tpos.wx : player.wx + face.dx * 1.6;
    const wy = tpos ? tpos.wy : player.wy + face.dy * 1.6;
    const dmg = (player.atk || DEFAULT_ATK) + 3;
    if (target) reportHit(target, dmg, face.dx * 0.08, face.dy * 0.08, 'Call Lightning');
    stormFlash = 14;
    addSkillFx({ type: 'lightning', wx, wy, life: 18, max: 18, color: '#d8f0ff' });
  }
  function castSacredFlame() {
    const target = nearestOpponent(4.6);
    const face = facingVec();
    const tpos = fighterPos(target);
    const wx = tpos ? tpos.wx : player.wx + face.dx * 1.4;
    const wy = tpos ? tpos.wy : player.wy + face.dy * 1.4;
    if (target) reportHit(target, (player.atk || DEFAULT_ATK) + 2, 0, 0, 'Sacred Flame');
    addSkillFx({ type: 'flame', wx, wy, life: 28, max: 28, color: '#ffd070' });
  }
  function castSpiritGuardians() {
    player.spiritGuardiansT = 360;
    player.spiritPulseT = 0;
    addSkillFx({ type: 'guardians', wx: player.wx, wy: player.wy, life: 360, max: 360, color: '#ffe08a', follow: true });
  }
  function castRiposteLunge() {
    const face = facingVec();
    player.invulnT = Math.max(player.invulnT, 22);
    trySlide(player, face.dx * 0.85, face.dy * 0.85, PLAYER_R);
    trySlide(player, face.dx * 0.35, face.dy * 0.35, PLAYER_R);
    hitOpponentsInRadius(1.25, (player.atk || DEFAULT_ATK) + 2, 0.16, '#e8f8ff', 'Riposte Lunge');
    addSkillFx({ type: 'dash', wx: player.wx, wy: player.wy, life: 16, max: 16, color: '#c8ecff', dx: face.dx, dy: face.dy });
  }
  function castNobleRally() {
    healSelf(4);
    player.nobleRallyT = 360;
    addSkillFx({ type: 'rally', wx: player.wx, wy: player.wy, life: 360, max: 360, color: '#e07050', follow: true });
    broadcastHeal(4, 2.6, 'rally');
  }

  const SKILL_CASTERS = {
    ismark: { k: castSecondWind, l: castActionSurge },
    hrdina: { k: castEldritchBlast, l: castHexbladeSmite },
    justinia: { k: castDivineSmite, l: castLayOnHands },
    topsy: { k: castSilverVolley, l: castHuntersMark },
    cliagh: { k: castEntangle, l: castCallLightning },
    vito: { k: castSacredFlame, l: castSpiritGuardians },
    ireena: { k: castRiposteLunge, l: castNobleRally }
  };

  function trySkill(slot) {
    if (!canUseSkill(slot)) return false;
    const spec = skillsFor(player.kind)[slot];
    const caster = SKILL_CASTERS[player.kind] && SKILL_CASTERS[player.kind][slot];
    if (!caster) return false;
    caster();
    startSkillCooldown(slot, spec);
    if (netOn()) {
      Coop.send({
        type: 'skill', slot: slot, name: spec.name, kind: player.kind,
        wx: player.wx, wy: player.wy, facingX: player.facingX, facingY: player.facingY
      });
    }
    return true;
  }

  function updateBuffs() {
    if (!player) return;
    if (player.skillKCool > 0) player.skillKCool--;
    if (player.skillLCool > 0) player.skillLCool--;
    if (player.huntersMarkT > 0) player.huntersMarkT--;
    if (player.nobleRallyT > 0) player.nobleRallyT--;
    if (player.wardT > 0) player.wardT--;
    if (player.spiritGuardiansT > 0) {
      player.spiritGuardiansT--;
      player.spiritPulseT = (player.spiritPulseT || 0) + 1;
      if (player.spiritPulseT >= 48) {
        player.spiritPulseT = 0;
        hitOpponentsInRadius(1.55, Math.max(1, player.atk || DEFAULT_ATK), 0.06, '#ffe08a', 'Spirit Guardians');
      }
    }
  }

  function moveSpeed() {
    let spd = ISO_SPEED;
    if (player.huntersMarkT > 0) spd *= 1.16;
    if (player.nobleRallyT > 0) spd *= 1.22;
    return spd;
  }

  function readMove() {
    let mx = 0, my = 0;
    if (keys['arrowleft'] || keys['a']) mx -= 1;
    if (keys['arrowright'] || keys['d']) mx += 1;
    if (keys['arrowup'] || keys['w']) my -= 1;
    if (keys['arrowdown'] || keys['s']) my += 1;
    return { dx: mx + my, dy: -mx + my };
  }

  function updateDummy() {
    if (!dummy || !dummy.alive || !player || localPhase !== 'fighting') return;
    dummy.moving = false;
    if (dummy.flashT > 0) dummy.flashT--;
    if (dummy.invulnT > 0) dummy.invulnT--;
    if (dummy.hurtT > 0) {
      trySlide(dummy, dummy.knockX, dummy.knockY, PLAYER_R);
      dummy.knockX *= 0.8;
      dummy.knockY *= 0.8;
      dummy.hurtT--;
    }
    const dx = player.wx - dummy.wx;
    const dy = player.wy - dummy.wy;
    const dist = Math.hypot(dx, dy) || 1;
    dummy.facingX = dx / dist;
    dummy.facingY = dy / dist;
    syncFacing(dummy);
    dummy.aiCool = Math.max(0, (dummy.aiCool || 0) - 1);
    if (player.alive && dist > 1.05) {
      trySlide(dummy, (dx / dist) * 0.055, (dy / dist) * 0.055, PLAYER_R);
      dummy.moving = true;
      dummy.walkT++;
    } else if (player.alive && dummy.aiCool <= 0) {
      dummy.attacking = true;
      dummy.attackFrame = 1;
      dummy.aiCool = 48;
      if (dist < 1.25) applyLocalHurt(player, Math.max(1, dummy.atk - 1), dummy.facingX * 0.12, dummy.facingY * 0.12);
      if (player && !player.alive) finishOfflineIfNeeded();
      setTimeout(() => { if (dummy) dummy.attacking = false; }, 220);
    }
  }

  function maybeSendState() {
    if (!netOn() || isSpectator() || !player) return;
    const now = Date.now();
    if (now - lastStateSent < 55) return;
    lastStateSent = now;
    Coop.send({
      type: 'state',
      wx: player.wx, wy: player.wy,
      facing: player.facing, facingX: player.facingX, facingY: player.facingY,
      moving: !!player.moving, walkT: player.walkT || 0,
      attacking: !!player.attacking, attackT: player.attackFrameT || 0, attackFrame: player.attackFrame || 0,
      hp: player.hp, maxHp: player.maxHp, level: player.level,
      downed: !player.alive, zone: 'arena'
    });
  }

  function tickRemotes() {
    Object.keys(remotes).forEach(id => {
      const r = remotes[id];
      if (r.wx == null) return;
      if (r.rx == null) r.rx = r.wx;
      if (r.ry == null) r.ry = r.wy;
      r.rx += (r.wx - r.rx) * 0.38;
      r.ry += (r.wy - r.ry) * 0.38;
    });
  }

  function pushKo(text) {
    koToasts.push({ text: text, life: 180 });
    koFeed.push({ text: text });
    if (koFeed.length > 8) koFeed.shift();
  }

  function claimedByOther(kind) {
    if (!netOn() || settings.uniqueHeroes === false) return null;
    return roster.find(p => p.char === kind && p.id !== Coop.playerId && p.role !== 'spectator') || null;
  }

  function applyRoster(list) {
    roster = Array.isArray(list) ? list : [];
    const me = roster.find(p => Coop && p.id === Coop.playerId);
    if (me) {
      myRole = me.role || myRole;
      myTeam = me.team || myTeam;
      if (me.char) myChar = me.char;
      if (player && !isSpectator() && (localPhase === 'lobby' || localPhase === 'countdown')) placeLocalOnPad();
      if (player && me.char && player.kind !== me.char) {
        const data = charMeta(me.char);
        player.kind = data.kind;
        player.name = me.name || player.name;
        player.cellW = data.cellW;
        player.w = data.w;
        player.h = data.h;
      }
      if (player) {
        player.team = myTeam;
        player.kills = me.kills || 0;
        player.deaths = me.deaths || 0;
        player.wins = me.wins || 0;
        if (localPhase !== 'fighting') {
          player.hp = me.hp != null ? me.hp : player.hp;
          player.maxHp = me.maxHp || player.maxHp;
        }
      }
    }
    Object.keys(remotes).forEach(id => {
      if (!roster.some(p => p.id === id)) delete remotes[id];
    });
    roster.forEach(p => {
      if (!Coop || p.id === Coop.playerId) return;
      if (p.role === 'spectator') {
        delete remotes[p.id];
        return;
      }
      const prev = remotes[p.id] || {};
      const pad = spawnPad(p.team === 'cobalt' || p.team === 'crimson' || p.team === 'ffa' ? p.team : 'ffa', 0);
      const hasPose = prev.wx != null && prev.fromState;
      remotes[p.id] = Object.assign({}, prev, p, {
        playerId: p.id,
        kind: p.char || prev.kind || 'ismark',
        alive: p.alive !== false,
        wx: hasPose ? prev.wx : pad.wx,
        wy: hasPose ? prev.wy : pad.wy,
        rx: hasPose ? (prev.rx != null ? prev.rx : prev.wx) : pad.wx,
        ry: hasPose ? (prev.ry != null ? prev.ry : prev.wy) : pad.wy,
        fromState: !!prev.fromState
      });
    });
    syncHud();
  }

  function applyArena(arena, nextSettings) {
    if (nextSettings) settings = Object.assign({}, settings, nextSettings);
    if (!arena) return;
    const prev = localPhase;
    localPhase = arena.phase || localPhase;
    localCountdown = arena.countdown || 0;
    localWinner = arena.winnerLabel || '';
    fightStartedAt = arena.fightStartedAt || fightStartedAt;
    if (arena.levelPreset) settings.levelPreset = arena.levelPreset;
    if (localPhase === 'countdown' && prev !== 'countdown') {
      dummy = null;
      if (!isSpectator()) {
        if (!player) spawnLocal();
        resetLocalFighter();
      }
    }
    if (localPhase === 'fighting' && prev !== 'fighting') {
      if (!isSpectator() && player) {
        player.alive = true;
        player.invulnT = 20;
      }
    }
    if (localPhase === 'lobby' && prev !== 'lobby') {
      if (!isSpectator()) {
        if (!player) spawnLocal();
        resetLocalFighter();
      }
    }
    syncHud();
  }

  function handleNet(msg) {
    if (!msg || !msg.type) return;
    if (msg.type === 'roster') {
      applyRoster(msg.players || []);
      if (msg.arena) applyArena(msg.arena, msg.settings);
      return;
    }
    if (msg.type === 'arena_state') {
      applyRoster(msg.players || roster);
      applyArena(msg.arena, msg.settings);
      if (msg.koFeed) koFeed = msg.koFeed.slice();
      return;
    }
    if (msg.type === 'arena_picked') {
      myRole = msg.role || myRole;
      myTeam = msg.team || myTeam;
      if (msg.char) myChar = msg.char;
      if (isSpectator()) player = null;
      else if (!player) spawnLocal();
      else {
        const data = charMeta(myChar);
        player.kind = data.kind;
        player.cellW = data.cellW;
        player.w = data.w;
        player.h = data.h;
        player.team = myTeam;
      }
      syncHud();
      return;
    }
    if (msg.type === 'state') {
      if (!msg.playerId || (Coop && msg.playerId === Coop.playerId)) return;
      if (msg.role === 'spectator') return;
      const prev = remotes[msg.playerId] || {};
      remotes[msg.playerId] = Object.assign({}, prev, msg, {
        playerId: msg.playerId,
        kind: msg.char || prev.kind || prev.char,
        alive: msg.alive !== false && !msg.downed,
        fromState: true,
        rx: prev.rx == null ? msg.wx : prev.rx,
        ry: prev.ry == null ? msg.wy : prev.ry
      });
      return;
    }
    if (msg.type === 'pvp_hit') {
      const targetId = msg.targetId;
      if (player && Coop && targetId === Coop.playerId) {
        player.hp = msg.hp != null ? msg.hp : Math.max(0, player.hp - (msg.damage || 0));
        player.flashT = 10;
        player.hurtT = 10;
        player.knockX = msg.kx || 0;
        player.knockY = msg.ky || 0;
        player.invulnT = 28;
        const s = isoToScreen(player.wx, player.wy);
        spawnSparks(s.x, s.y - 20, '#ff4060', 8);
        spawnFloat(s.x, s.y - 40, String(msg.damage || 0), '#ff8a8a');
        if (player.hp <= 0) {
          player.hp = 0;
          player.alive = false;
        }
      } else if (remotes[targetId]) {
        remotes[targetId].hp = msg.hp != null ? msg.hp : remotes[targetId].hp;
        remotes[targetId].flashT = 8;
      }
      return;
    }
    if (msg.type === 'pvp_heal') {
      if (player && Coop && msg.targetId === Coop.playerId) {
        player.hp = msg.hp != null ? msg.hp : Math.min(player.maxHp, player.hp + (msg.amount || 0));
        if (msg.buff === 'ward') player.wardT = Math.max(player.wardT || 0, 96);
        if (msg.buff === 'rally') player.nobleRallyT = Math.max(player.nobleRallyT || 0, 360);
        const s = isoToScreen(player.wx, player.wy);
        spawnFloat(s.x, s.y - 48, '+' + (msg.amount || 0), '#fff2a0');
      }
      return;
    }
    if (msg.type === 'pvp_ko') {
      if (msg.entry && msg.entry.text) pushKo(msg.entry.text);
      if (msg.players) applyRoster(msg.players);
      if (msg.entry && player && Coop && msg.entry.victimId === Coop.playerId) {
        player.alive = false;
        player.hp = 0;
      }
      if (msg.entry && remotes[msg.entry.victimId]) {
        remotes[msg.entry.victimId].alive = false;
        remotes[msg.entry.victimId].hp = 0;
      }
      syncHud();
      return;
    }
    if (msg.type === 'ko_feed') {
      koFeed = msg.entries || [];
      syncHud();
      return;
    }
    if (msg.type === 'arena_round_over') {
      applyArena(msg.arena, settings);
      if (msg.players) applyRoster(msg.players);
      localWinner = msg.winnerLabel || localWinner;
      localPhase = 'round_over';
      syncHud();
      return;
    }
    if (msg.type === 'arena_fight') {
      localPhase = 'fighting';
      fightStartedAt = Date.now();
      syncHud();
      return;
    }
    if (msg.type === 'attack' || msg.type === 'skill') {
      if (msg.type === 'skill') skillFxForRemote(msg);
      if (msg.playerId && remotes[msg.playerId] && msg.type === 'attack') {
        remotes[msg.playerId].attacking = true;
        remotes[msg.playerId].attackFrame = 1;
      }
    }
  }

  function skillFxForRemote(msg) {
    const name = msg.name || '';
    const wx = msg.wx;
    const wy = msg.wy;
    if (name === 'Second Wind') addSkillFx({ type: 'surge', wx, wy, life: 28, max: 28, color: '#e0a040' });
    else if (name === 'Action Surge') addSkillFx({ type: 'whirl', wx, wy, life: 22, max: 22, color: '#d8e0ee' });
    else if (name === 'Hexblade Smite') addSkillFx({ type: 'shock', wx, wy, life: 36, max: 36, color: '#b060ff' });
    else if (name === 'Divine Smite') addSkillFx({ type: 'pillar', wx, wy, life: 22, max: 22, color: '#fff2a0' });
    else if (name === 'Lay on Hands') addSkillFx({ type: 'ward', wx, wy, life: 96, max: 96, color: '#ffe08a' });
    else if (name === 'Entangle') addSkillFx({ type: 'vines', wx, wy, life: 36, max: 36, color: '#20c060' });
    else if (name === 'Call Lightning') {
      stormFlash = 14;
      addSkillFx({ type: 'lightning', wx, wy, life: 18, max: 18, color: '#d8f0ff' });
    } else if (name === 'Sacred Flame') addSkillFx({ type: 'flame', wx, wy, life: 28, max: 28, color: '#ffd070' });
    else if (name === 'Spirit Guardians') addSkillFx({ type: 'guardians', wx, wy, life: 180, max: 180, color: '#ffe08a' });
    else if (name === 'Riposte Lunge') addSkillFx({ type: 'dash', wx, wy, life: 16, max: 16, color: '#c8ecff', dx: msg.facingX || 0, dy: msg.facingY || 0 });
    else if (name === 'Noble Rally') addSkillFx({ type: 'rally', wx, wy, life: 180, max: 180, color: '#e07050' });
    else if (name === "Hunter's Mark") addSkillFx({ type: 'mark', wx, wy, life: 180, max: 180, color: '#ffe08a' });
  }

  function onJoined(msg) {
    offline = false;
    myRole = msg.role || 'fighter';
    myTeam = msg.team || 'crimson';
    myChar = msg.char || myChar;
    settings = Object.assign(settings, msg.settings || {});
    applyRoster(msg.players || []);
    applyArena(msg.arena, msg.settings);
    dummy = null;
    if (isSpectator()) player = null;
    else spawnLocal();
    syncHud();
  }

  function pickTeam(team) {
    if (netOn()) {
      Coop.send({ type: 'arena_pick', team: team, role: team === 'spectator' ? 'spectator' : 'fighter', char: myChar });
      return;
    }
    myTeam = team;
    myRole = team === 'spectator' ? 'spectator' : 'fighter';
    if (isSpectator()) player = null;
    else {
      if (!player) spawnLocal();
      player.team = myTeam;
      placeLocalOnPad();
    }
    syncHud();
  }

  function pickHero(kind) {
    if (claimedByOther(kind)) return;
    if (myChar === kind && player && player.kind === kind) return;
    myChar = kind;
    if (netOn()) Coop.send({ type: 'arena_pick', team: myTeam, role: myRole, char: kind });
    else if (player) {
      const data = charMeta(kind);
      player.kind = data.kind;
      player.cellW = data.cellW;
      player.w = data.w;
      player.h = data.h;
    }
    syncHud();
  }

  function hostArena() {
    const nameEl = $('arenaName');
    const serverEl = $('arenaServer');
    if (global.Coop) {
      if (nameEl && $('coopName')) $('coopName').value = nameEl.value;
      if (serverEl && $('coopServer')) $('coopServer').value = serverEl.value;
      Coop.hostArena({
        name: (nameEl && nameEl.value) || 'Hunter',
        char: myChar,
        team: myTeam === 'spectator' ? 'crimson' : myTeam,
        format: settings.format,
        levelPreset: settings.levelPreset
      });
    }
  }

  function joinArena() {
    const raw = (($('arenaRoomInput') && $('arenaRoomInput').value) || '').trim();
    if (global.Coop && Coop.applyInviteText) Coop.applyInviteText(raw, 'arenaRoomInput', 'arenaServer');
    const parsed = global.Coop && Coop.parseInviteText ? Coop.parseInviteText(raw) : null;
    const code = String((parsed && parsed.room) || raw).trim().toUpperCase();
    if (!code) return;
    const nameEl = $('arenaName');
    const serverEl = $('arenaServer');
    if (global.Coop) {
      if (nameEl && $('coopName')) $('coopName').value = nameEl.value;
      if (serverEl && $('coopServer')) $('coopServer').value = serverEl.value;
      Coop.joinArena(code, {
        name: (nameEl && nameEl.value) || 'Hunter',
        char: myChar,
        team: myTeam,
        role: myRole
      });
    }
  }

  function startMatch() {
    if (netOn()) {
      if (!isHost()) return;
      Coop.send({ type: localPhase === 'round_over' ? 'arena_rematch' : 'arena_start' });
      return;
    }
    localPhase = 'countdown';
    localCountdown = 3;
    localWinner = '';
    dummy = null;
    if (!player) spawnLocal();
    resetLocalFighter();
    spawnDummy();
    const step = () => {
      if (!running || localPhase !== 'countdown') return;
      localCountdown--;
      if (localCountdown <= 0) {
        localPhase = 'fighting';
        fightStartedAt = Date.now();
        syncHud();
        return;
      }
      syncHud();
      setTimeout(step, 1000);
    };
    syncHud();
    setTimeout(step, 1000);
  }

  function backToLobby() {
    if (netOn()) {
      if (isHost()) Coop.send({ type: 'arena_lobby' });
      return;
    }
    localPhase = 'lobby';
    localWinner = '';
    dummy = null;
    if (player) resetLocalFighter();
    syncHud();
  }

  function joinAsFighter() {
    pickTeam(myTeam === 'spectator' ? 'crimson' : myTeam);
  }

  async function copyInvite() {
    if (!global.Coop || !Coop.roomCode) return;
    if (Coop.refreshPublicUrl) await Coop.refreshPublicUrl();
    if (Coop.refreshInviteUi) Coop.refreshInviteUi();
    const link = Coop.arenaInviteLink();
    try { await navigator.clipboard.writeText(link); }
    catch (err) {
      const tmp = document.createElement('textarea');
      tmp.value = link;
      document.body.appendChild(tmp);
      tmp.select();
      document.execCommand('copy');
      tmp.remove();
    }
    const status = $('arenaStatus');
    const localHint = /localhost|127\.0\.0\.1/i.test(link)
      ? ' localhost links only work on the same PC. Paste the trycloudflare.com URL for phones and friends.'
      : '';
    if (status) status.textContent = 'Arena invite link copied.' + localHint;
  }

  function setLevel(lv) {
    settings.levelPreset = lv;
    if (netOn() && isHost()) Coop.send({ type: 'arena_settings', levelPreset: lv, format: settings.format, uniqueHeroes: settings.uniqueHeroes });
    else if (player) resetLocalFighter();
    syncHud();
  }

  function setFormat(fmt) {
    settings.format = fmt;
    if (fmt === 'ffa' && myTeam !== 'spectator') pickTeam('ffa');
    if (netOn() && isHost()) Coop.send({ type: 'arena_settings', format: fmt, levelPreset: settings.levelPreset, uniqueHeroes: settings.uniqueHeroes });
    syncHud();
  }

  function toggleMirrors() {
    settings.uniqueHeroes = !settings.uniqueHeroes;
    if (netOn() && isHost()) Coop.send({ type: 'arena_settings', uniqueHeroes: settings.uniqueHeroes, format: settings.format, levelPreset: settings.levelPreset });
    syncHud();
  }

  function syncSkillButtons() {
    const kBtn = $('skillKBtn');
    const lBtn = $('skillLBtn');
    if (!kBtn || !lBtn) return;
    if (!player || isSpectator()) {
      kBtn.disabled = false;
      lBtn.disabled = false;
      kBtn.setAttribute('aria-disabled', 'true');
      lBtn.setAttribute('aria-disabled', 'true');
      return;
    }
    const skills = skillsFor(player.kind);
    [['k', kBtn, skills.k, player.skillKCool, player.skillKMax],
     ['l', lBtn, skills.l, player.skillLCool, player.skillLMax]].forEach(([, btn, spec, cool, max]) => {
      const unlocked = (player.level || 1) >= spec.level;
      const label = btn.querySelector('.skillLabel');
      const fill = btn.querySelector('.cdFill');
      btn.classList.toggle('locked', !unlocked);
      btn.classList.toggle('cooling', unlocked && cool > 0);
      btn.disabled = false;
      btn.setAttribute('aria-disabled', unlocked ? 'false' : 'true');
      if (!unlocked) {
        if (label) label.textContent = 'Lv ' + spec.level + ': ' + spec.name;
        btn.style.setProperty('--cd', '0%');
        if (fill) fill.style.width = '0%';
      } else {
        const remain = cool > 0 ? ' · ' + Math.ceil(cool / 60) + 's' : '';
        if (label) label.textContent = spec.name + ' [' + spec.key + ']' + remain;
        const pct = max > 0 && cool > 0 ? Math.round((cool / max) * 100) : 0;
        btn.style.setProperty('--cd', pct + '%');
        if (fill) fill.style.width = pct + '%';
      }
    });
  }

  function scoreboardText() {
    if (settings.format === 'ffa' || myTeam === 'ffa') {
      const alive = allFighters().filter(f => f.alive !== false).length;
      return 'FFA Alive ' + alive;
    }
    const crimson = roster.filter(p => p.team === 'crimson' && p.role !== 'spectator');
    const cobalt = roster.filter(p => p.team === 'cobalt' && p.role !== 'spectator');
    const cWins = crimson.reduce((n, p) => Math.max(n, p.wins || 0), 0);
    const bWins = cobalt.reduce((n, p) => Math.max(n, p.wins || 0), 0);
    if (!netOn()) {
      const pAlive = player && player.alive ? 1 : 0;
      const dAlive = dummy && dummy.alive ? 1 : 0;
      return 'Crimson ' + pAlive + '  vs  Cobalt ' + dAlive;
    }
    return 'Crimson ' + cWins + '  vs  Cobalt ' + bWins;
  }

  function roundTimerText() {
    if (localPhase !== 'fighting' || !fightStartedAt) return '0:00';
    const sec = Math.max(0, Math.floor((Date.now() - fightStartedAt) / 1000));
    const m = Math.floor(sec / 60);
    const s = String(sec % 60).padStart(2, '0');
    return m + ':' + s;
  }

  function syncHud() {
    const lobby = $('arenaLobby');
    const score = $('arenaScore');
    const spec = $('arenaSpectatorHud');
    const winner = $('arenaWinner');
    const ko = $('arenaKoFeed');
    const controls = $('chapterControls');
    const inLobby = localPhase === 'lobby' || localPhase === 'round_over';
    if (lobby) lobby.hidden = !running || localPhase === 'fighting' || localPhase === 'countdown' || localPhase === 'round_over';
    if (score) {
      score.hidden = !running;
      score.textContent = scoreboardText() + '  ·  ' + roundTimerText();
    }
    if (spec) spec.hidden = !running || !isSpectator();
    if (winner) {
      winner.hidden = !running || localPhase !== 'round_over';
      const title = $('arenaWinnerTitle');
      const board = $('arenaWinnerBoard');
      if (title) title.textContent = (localWinner || 'Draw') + ' wins the round!';
      if (board) {
        const rows = (roster.length ? roster : [
          player ? { name: player.name, char: player.kind, team: player.team, kills: player.kills, deaths: player.deaths, wins: player.wins, role: 'fighter' } : null,
          dummy ? { name: dummy.name, char: dummy.kind, team: dummy.team, kills: dummy.kills, deaths: dummy.deaths, wins: dummy.wins, role: 'fighter' } : null
        ].filter(Boolean));
        board.innerHTML = rows.map(p => {
          const hero = p.char ? heroName(p.char) : 'Spectator';
          return '<div class="arenaScoreRow"><strong>' + escapeHtml(p.name) + '</strong> · ' +
            escapeHtml(hero) + ' · ' + escapeHtml(p.team || p.role) +
            ' · K ' + (p.kills || 0) + ' / D ' + (p.deaths || 0) + ' / W ' + (p.wins || 0) + '</div>';
        }).join('');
      }
      const rematch = $('arenaRematchBtn');
      const lobbyBtn = $('arenaLobbyBtn');
      if (rematch) rematch.hidden = netOn() && !isHost();
      if (lobbyBtn) lobbyBtn.hidden = netOn() && !isHost();
    }
    if (ko) {
      const last = koToasts[koToasts.length - 1];
      ko.hidden = !last;
      ko.textContent = last ? last.text : '';
    }
    if (controls) controls.classList.toggle('spectatorLocked', isSpectator());
    const hostBits = document.querySelectorAll('.arenaHostOnly');
    hostBits.forEach(el => { el.hidden = netOn() && !isHost(); });
    const startBtn = $('arenaStartBtn');
    if (startBtn) {
      startBtn.hidden = localPhase === 'round_over' || (netOn() && !isHost());
      startBtn.textContent = 'Start Match';
    }
    const roomEl = $('arenaRoomCode');
    if (roomEl) roomEl.textContent = (netOn() && Coop.roomCode) ? Coop.roomCode : (offline ? 'OFFLINE' : '—');
    const status = $('arenaStatus');
    if (status && netOn()) status.textContent = 'Arena ' + Coop.roomCode + ' · ' + myRole + ' · ' + myTeam;
    else if (status && !netOn()) status.textContent = 'Offline practice vs a sparring dummy. Host an arena to fight live.';
    renderLobbyPicks();
    syncSkillButtons();
    document.body.classList.toggle('arenaSpectator', isSpectator());
    const joinFight = $('arenaJoinFighterBtn');
    if (joinFight) joinFight.hidden = !isSpectator() || localPhase === 'fighting' || localPhase === 'countdown';
    if (global.Coop && Coop.refreshInviteUi) Coop.refreshInviteUi();
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderLobbyPicks() {
    const teams = $('arenaTeamPicks');
    const heroes = $('arenaHeroPicks');
    if (teams) {
      teams.querySelectorAll('button').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.team === myTeam);
      });
    }
    if (heroes) {
      heroes.innerHTML = '';
      PARTY_IDS.forEach(kind => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = heroName(kind);
        b.classList.toggle('active', kind === myChar && myRole !== 'spectator');
        const taken = claimedByOther(kind);
        b.disabled = !!taken || myRole === 'spectator';
        if (taken) b.title = taken.name + ' picked ' + heroName(kind);
        b.addEventListener('click', () => pickHero(kind));
        heroes.appendChild(b);
      });
    }
    document.querySelectorAll('.arenaLevelBtn').forEach(btn => {
      btn.classList.toggle('active', Number(btn.dataset.level) === Number(settings.levelPreset));
    });
    document.querySelectorAll('.arenaFormatBtn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.format === settings.format);
    });
    const mirror = $('arenaMirrorBtn');
    if (mirror) mirror.textContent = settings.uniqueHeroes === false ? 'Mirrors: ON' : 'Mirrors: OFF';
    const rosterEl = $('arenaRoster');
    if (rosterEl) {
      const rows = roster.length ? roster : [{ name: (player && player.name) || 'Hunter', char: myChar, team: myTeam, role: myRole, host: true }];
      rosterEl.innerHTML = rows.map(p => {
        const you = Coop && p.id === Coop.playerId ? ' (you)' : '';
        return '<div>' + escapeHtml(p.name) + you + ' · ' + escapeHtml(p.role || 'fighter') +
          ' · ' + escapeHtml(p.team || '') + (p.char ? ' · ' + escapeHtml(heroName(p.char)) : '') +
          (p.host ? ' [HOST]' : '') + '</div>';
      }).join('');
    }
  }

  function update() {
    if (!running) return;
    if (global.Ravenloft && (global.Ravenloft.patchNotesOpen || global.Ravenloft.saveModalOpen || global.Ravenloft.coopModalOpen || global.Ravenloft.inventoryModalOpen)) {
      tick++;
      return;
    }
    tick++;
    if (stormFlash > 0) stormFlash--;
    koToasts.forEach(t => t.life--);
    koToasts = koToasts.filter(t => t.life > 0);

    const locked = localPhase === 'countdown' || localPhase === 'lobby' || localPhase === 'round_over' || isSpectator();
    if (player && player.alive && !isSpectator()) {
      if (player.flashT > 0) player.flashT--;
      if (player.invulnT > 0) player.invulnT--;
      updateBuffs();
      if (!locked) {
        if (attackQueued) tryAttack();
        if (skillQueued) trySkill(skillQueued);
        const mv = readMove();
        player.moving = false;
        if ((mv.dx || mv.dy) && !player.attacking) {
          const len = Math.hypot(mv.dx, mv.dy) || 1;
          const spd = moveSpeed();
          player.facingX = mv.dx / len;
          player.facingY = mv.dy / len;
          syncFacing(player);
          trySlide(player, (mv.dx / len) * spd, (mv.dy / len) * spd, PLAYER_R);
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
      } else {
        player.moving = false;
        player.attacking = false;
      }
    }
    attackQueued = false;
    skillQueued = null;

    updateDummy();
    updateBolts();
    tickRemotes();
    maybeSendState();

    if (isSpectator() || localPhase === 'lobby') {
      const focus = isoToScreen(6, 6);
      camX += ((focus.x - canvas.width / 2) - camX) * 0.12;
      camY += ((focus.y - canvas.height / 2 + 10) - camY) * 0.12;
    } else if (player) {
      const focus = isoToScreen(player.wx, player.wy);
      camX += ((focus.x - canvas.width / 2) - camX) * 0.14;
      camY += ((focus.y - canvas.height / 2 + 8) - camY) * 0.14;
    }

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
    for (let i = dust.length - 1; i >= 0; i--) {
      dust[i].x += dust[i].vx; dust[i].y += dust[i].vy; dust[i].life--;
      if (dust[i].life <= 0) dust.splice(i, 1);
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      sparks[i].x += sparks[i].vx; sparks[i].y += sparks[i].vy; sparks[i].vy += 0.08; sparks[i].life--;
      if (sparks[i].life <= 0) sparks.splice(i, 1);
    }
    for (let i = floats.length - 1; i >= 0; i--) {
      floats[i].y += floats[i].vy; floats[i].life--;
      if (floats[i].life <= 0) floats.splice(i, 1);
    }
    for (let i = skillFx.length - 1; i >= 0; i--) {
      const fx = skillFx[i];
      if (fx.follow && player) {
        fx.wx = player.wx;
        fx.wy = player.wy;
      }
      fx.life--;
      if (fx.life <= 0) skillFx.splice(i, 1);
    }
    if (tick % 20 === 0) syncHud();
    else syncSkillButtons();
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

  function drawTiles() {
    for (let r = 0; r < MAP_H; r++) {
      for (let c = 0; c < MAP_W; c++) {
        const edge = c === 0 || r === 0 || c === MAP_W - 1 || r === MAP_H - 1;
        const ring = c === 1 || r === 1 || c === MAP_W - 2 || r === MAP_H - 2;
        let fill = ((c + r) % 2 === 0) ? '#3a3038' : '#2e262e';
        if (ring) fill = ((c + r) % 2 === 0) ? '#4a3034' : '#3a242c';
        if (edge) fill = '#1a1218';
        if (c <= 2 && r >= 4 && r <= 7) fill = '#4a2028';
        if (c >= 9 && r >= 4 && r <= 7) fill = '#1c2848';
        drawDiamond(c, r, fill, edge ? '#5a3040' : '#241820');
      }
    }
  }

  function drawPillar(p) {
    const s = isoToScreen(p.wx, p.wy);
    const x = Math.round(s.x - camX);
    const y = Math.round(s.y - camY + TILE_H / 2);
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(x, y, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a5460';
    ctx.fillRect(x - 10, y - 46, 20, 46);
    ctx.fillStyle = '#7a7480';
    ctx.fillRect(x - 12, y - 50, 24, 8);
    ctx.fillStyle = '#3a3440';
    ctx.fillRect(x - 8, y - 42, 4, 38);
    ctx.fillStyle = '#8a2030';
    ctx.fillRect(x - 3, y - 58, 6, 10);
  }

  function drawBrazier(b) {
    const s = isoToScreen(b.wx, b.wy);
    const x = Math.round(s.x - camX);
    const y = Math.round(s.y - camY + TILE_H / 2);
    const flick = 0.7 + 0.3 * Math.sin((tick + b.flicker) / 5);
    ctx.fillStyle = '#3a3030';
    ctx.fillRect(x - 5, y - 16, 10, 16);
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(x - 7, y - 20, 14, 5);
    ctx.fillStyle = 'rgba(255,' + Math.round(90 + 80 * flick) + ',40,0.9)';
    ctx.fillRect(x - 3, y - 30 - Math.round(flick * 3), 6, 12);
    ctx.fillStyle = '#fff2a0';
    ctx.fillRect(x - 1, y - 28, 2, 6);
  }

  function drawBanner(wx, wy, color) {
    const s = isoToScreen(wx, wy);
    const x = Math.round(s.x - camX);
    const y = Math.round(s.y - camY + TILE_H / 2);
    ctx.fillStyle = '#2a2420';
    ctx.fillRect(x - 1, y - 52, 3, 52);
    ctx.fillStyle = color;
    ctx.fillRect(x + 2, y - 50, 16, 22);
    ctx.fillStyle = '#ffe9a0';
    ctx.fillRect(x + 6, y - 44, 8, 3);
  }

  function drawRail() {
    for (let i = 0; i < MAP_W; i++) {
      [[i, 0], [i, MAP_H - 1], [0, i], [MAP_W - 1, i]].forEach(([c, r]) => {
        const s = isoToScreen(c + 0.5, r + 0.5);
        const x = Math.round(s.x - camX);
        const y = Math.round(s.y - camY + 10);
        ctx.fillStyle = '#6a5a40';
        ctx.fillRect(x - 8, y - 10, 16, 3);
        ctx.fillStyle = '#3a3028';
        ctx.fillRect(x - 1, y - 10, 2, 10);
      });
    }
  }

  function drawFighter(ent, isLocal) {
    if (!ent) return;
    const kind = ent.kind || ent.char || 'ismark';
    const data = charMeta(kind);
    const attacking = !!ent.attacking;
    const spec = attacking ? ATTACKS[kind] : null;
    const sheet = attacking ? sheets[kind + 'Attack'] : sheets[kind];
    if (!sheet || !sheet.complete || !sheet.naturalWidth) return;
    const wx = ent.rx != null ? ent.rx : ent.wx;
    const wy = ent.ry != null ? ent.ry : ent.wy;
    const s = isoToScreen(wx, wy);
    const x = Math.round(s.x - camX);
    const y = Math.round(s.y - camY + TILE_H / 2);
    const frame = attacking
      ? Math.max(0, Math.min(3, ent.attackFrame || 0))
      : (ent.moving ? WALK_CYCLE[Math.floor((ent.walkT || 0) / 7) % 4] : 0);
    const cellW = attacking && spec ? spec.cellW : (ent.cellW || data.cellW || 128);
    const dw = Math.round(cellW * SCALE);
    const dh = DISPLAY_H;
    const foot = FOOT_ROW * SCALE;
    const bob = attacking ? 0 : (ent.moving ? ((Math.floor((ent.walkT || 0) / 7) % 2) ? -3 : 0) : ((Math.floor(tick / 22) % 2) ? -1 : 0));
    const anchorX = attacking && spec ? spec.anchorX : cellW / 2;
    const facing = ent.facing || (((ent.facingX || 0) - (ent.facingY || 0)) >= 0 ? 1 : -1);
    const alive = ent.alive !== false && !ent.downed;
    let alpha = alive ? 1 : 0.45;
    if (ent.invulnT > 0 && ent.flashT <= 0 && Math.floor(tick / 3) % 2 === 0) alpha *= 0.5;

    ctx.save();
    ctx.strokeStyle = teamColor(ent.team);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x, y - 1, 16, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(x, y - 1, Math.max(12, (ent.w || data.w || 48) * 0.42), 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(x, y);
    ctx.scale(facing, 1);
    if (ent.flashT > 0) ctx.filter = 'brightness(6) saturate(0)';
    ctx.drawImage(sheet, frame * cellW, 0, cellW, CELL_H, Math.round(-anchorX * SCALE), Math.round(-foot + bob), dw, dh);
    ctx.restore();

    if (attacking && spec && ((ent.attackFrame || 0) === 1 || (ent.attackFrame || 0) === 2) && spec.style !== 'bolt') {
      ctx.save();
      ctx.translate(x, y - 36);
      ctx.scale(facing, 1);
      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = spec.glow;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(10, 2, 28, -1.1, 1.0);
      ctx.stroke();
      ctx.restore();
    }

    const hp = ent.hp == null ? ent.maxHp : ent.hp;
    const maxHp = ent.maxHp || 12;
    ctx.fillStyle = '#1a0808';
    ctx.fillRect(x - 16, y - DISPLAY_H - 18, 32, 4);
    ctx.fillStyle = alive ? '#3ecf6a' : '#803040';
    ctx.fillRect(x - 16, y - DISPLAY_H - 18, Math.round(32 * Math.max(0, hp / maxHp)), 4);

    ctx.font = '10px monospace';
    const tag = (ent.name || 'Hunter') + ' · ' + (data.name || kind);
    const tw = ctx.measureText(tag).width;
    ctx.fillStyle = 'rgba(10,10,18,0.72)';
    ctx.fillRect(x - tw / 2 - 3, y - DISPLAY_H - 8, tw + 6, 12);
    ctx.fillStyle = isLocal ? '#ffe9a0' : teamColor(ent.team);
    ctx.fillText(tag, x - tw / 2, y - DISPLAY_H + 2);
  }

  function drawBolts() {
    bolts.forEach(b => {
      b.trail.forEach(t => {
        const s = isoToScreen(t.wx, t.wy);
        ctx.globalAlpha = Math.max(0, t.life / 10) * 0.7;
        ctx.fillStyle = b.trailColor || '#ffe08a';
        ctx.fillRect(Math.round(s.x - camX), Math.round(s.y - camY + 8), 4, 2);
      });
      const s = isoToScreen(b.wx, b.wy);
      ctx.globalAlpha = 1;
      ctx.fillStyle = b.color || '#c87820';
      ctx.fillRect(Math.round(s.x - camX), Math.round(s.y - camY + 6), 14, 3);
      ctx.fillStyle = b.core || '#fff4c0';
      ctx.fillRect(Math.round(s.x - camX + 8), Math.round(s.y - camY + 7), 6, 3);
    });
  }

  function drawSkillFx() {
    skillFx.forEach(fx => {
      const s = isoToScreen(fx.wx, fx.wy);
      const x = Math.round(s.x - camX);
      const y = Math.round(s.y - camY + TILE_H / 2);
      const t = 1 - fx.life / fx.max;
      ctx.save();
      ctx.globalAlpha = Math.max(0.35, fx.life / fx.max);
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 3;
      if (fx.type === 'lightning') {
        ctx.beginPath();
        ctx.moveTo(x + 6, y - 92);
        ctx.lineTo(x - 4, y - 58);
        ctx.lineTo(x + 5, y - 40);
        ctx.lineTo(x - 2, y - 8);
        ctx.stroke();
      } else if (fx.type === 'pillar' || fx.type === 'flame') {
        ctx.fillStyle = fx.color;
        ctx.globalAlpha = 0.7;
        ctx.fillRect(x - 8, y - 78, 16, 78);
      } else {
        ctx.beginPath();
        ctx.arc(x, y - 24, 18 + t * 20, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    });
    if (stormFlash > 0) {
      ctx.fillStyle = 'rgba(220, 235, 255,' + (stormFlash / 18) + ')';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }

  function drawLighting() {
    ctx.fillStyle = 'rgba(18, 4, 10, 0.28)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'lighter';
    BRAZIERS.forEach(l => {
      const s = isoToScreen(l.wx, l.wy);
      const x = s.x - camX;
      const y = s.y - camY + 4;
      const flick = 0.7 + 0.3 * Math.sin((tick + l.flicker) / 6);
      const g = ctx.createRadialGradient(x, y - 22, 8, x, y - 10, 96 * flick);
      g.addColorStop(0, 'rgba(255, 90, 50, 0.40)');
      g.addColorStop(0.45, 'rgba(180, 30, 20, 0.16)');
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
      g.addColorStop(1, 'rgba(160,40,50,0)');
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
    const vg = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, canvas.height * 0.25, canvas.width / 2, canvas.height / 2, canvas.height * 0.72);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(20,0,8,0.34)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  function drawCountdown() {
    if (localPhase !== 'countdown' && localPhase !== 'fighting') return;
    if (localPhase === 'fighting' && fightStartedAt && Date.now() - fightStartedAt > 900) return;
    const label = localPhase === 'countdown' ? String(localCountdown || 3) : 'FIGHT!';
    ctx.save();
    ctx.font = 'bold 42px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(10,6,12,0.55)';
    ctx.fillRect(canvas.width / 2 - 90, canvas.height / 2 - 48, 180, 64);
    ctx.fillStyle = '#ffe9a0';
    ctx.fillText(label, canvas.width / 2, canvas.height / 2);
    ctx.restore();
  }

  function draw() {
    if (!running) return;
    ctx.imageSmoothingEnabled = false;
    ctx.filter = 'none';
    ctx.fillStyle = '#12080c';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawTiles();
    drawRail();
    drawBanner(1.7, 6.0, '#c02838');
    drawBanner(10.3, 6.0, '#2858c0');

    const drawables = [];
    PILLARS.forEach(p => drawables.push({ sort: p.wx + p.wy, type: 'pillar', ref: p }));
    BRAZIERS.forEach(b => drawables.push({ sort: b.wx + b.wy, type: 'brazier', ref: b }));
    if (player && !isSpectator()) drawables.push({ sort: player.wx + player.wy, type: 'local', ref: player });
    if (dummy) drawables.push({ sort: dummy.wx + dummy.wy, type: 'dummy', ref: dummy });
    Object.keys(remotes).forEach(id => {
      const r = remotes[id];
      if (!r || r.role === 'spectator') return;
      const wx = r.rx != null ? r.rx : r.wx;
      const wy = r.ry != null ? r.ry : r.wy;
      if (wx == null) return;
      drawables.push({ sort: wx + wy, type: 'remote', ref: r });
    });
    drawables.sort((a, b) => a.sort - b.sort);
    drawables.forEach(d => {
      if (d.type === 'pillar') drawPillar(d.ref);
      else if (d.type === 'brazier') drawBrazier(d.ref);
      else if (d.type === 'local') drawFighter(d.ref, true);
      else drawFighter(d.ref, false);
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
    drawSkillFx();
    drawCountdown();
  }

  function bindUi() {
    const hostBtn = $('arenaHostBtn');
    const joinBtn = $('arenaJoinBtn');
    const startBtn = $('arenaStartBtn');
    const copyBtn = $('arenaCopyBtn');
    const rematch = $('arenaRematchBtn');
    const lobbyBtn = $('arenaLobbyBtn');
    const joinFighter = $('arenaJoinFighterBtn');
    const leaveBtn = $('arenaLeaveBtn');
    if (hostBtn && !hostBtn._arenaBound) {
      hostBtn._arenaBound = true;
      hostBtn.addEventListener('click', hostArena);
    }
    if (joinBtn && !joinBtn._arenaBound) {
      joinBtn._arenaBound = true;
      joinBtn.addEventListener('click', joinArena);
    }
    if (startBtn && !startBtn._arenaBound) {
      startBtn._arenaBound = true;
      startBtn.addEventListener('click', startMatch);
    }
    if (copyBtn && !copyBtn._arenaBound) {
      copyBtn._arenaBound = true;
      copyBtn.addEventListener('click', copyInvite);
    }
    if (rematch && !rematch._arenaBound) {
      rematch._arenaBound = true;
      rematch.addEventListener('click', startMatch);
    }
    if (lobbyBtn && !lobbyBtn._arenaBound) {
      lobbyBtn._arenaBound = true;
      lobbyBtn.addEventListener('click', backToLobby);
    }
    if (joinFighter && !joinFighter._arenaBound) {
      joinFighter._arenaBound = true;
      joinFighter.addEventListener('click', joinAsFighter);
    }
    if (leaveBtn && !leaveBtn._arenaBound) {
      leaveBtn._arenaBound = true;
      leaveBtn.addEventListener('click', () => {
        if (global.Coop && Coop.connected) Coop.leaveParty();
        offline = true;
        dummy = null;
        localPhase = 'lobby';
        myRole = 'fighter';
        if (!player) spawnLocal();
        syncHud();
      });
    }
    document.querySelectorAll('#arenaTeamPicks button').forEach(btn => {
      if (btn._arenaBound) return;
      btn._arenaBound = true;
      btn.addEventListener('click', () => pickTeam(btn.dataset.team));
    });
    document.querySelectorAll('.arenaLevelBtn').forEach(btn => {
      if (btn._arenaBound) return;
      btn._arenaBound = true;
      btn.addEventListener('click', () => setLevel(Number(btn.dataset.level)));
    });
    document.querySelectorAll('.arenaFormatBtn').forEach(btn => {
      if (btn._arenaBound) return;
      btn._arenaBound = true;
      btn.addEventListener('click', () => setFormat(btn.dataset.format));
    });
    const mirror = $('arenaMirrorBtn');
    if (mirror && !mirror._arenaBound) {
      mirror._arenaBound = true;
      mirror.addEventListener('click', toggleMirrors);
    }
  }

  function start(opts) {
    canvas = document.getElementById('game');
    ctx = canvas.getContext('2d');
    canvas.width = 800;
    canvas.height = 480;
    ctx.imageSmoothingEnabled = false;
    running = true;
    tick = 0;
    bolts = [];
    skillFx = [];
    sparks = [];
    floats = [];
    dust = [];
    remotes = {};
    koToasts = [];
    koFeed = [];
    localPhase = 'lobby';
    localCountdown = 0;
    localWinner = '';
    fightStartedAt = 0;
    stormFlash = 0;
    settings.levelPreset = 3;
    const idx = global.Ravenloft && global.Ravenloft.active != null ? global.Ravenloft.active : 0;
    myChar = (charData[idx] && charData[idx].kind) || 'topsy';
    myRole = 'fighter';
    myTeam = 'crimson';
    offline = !(opts && opts.online);
    seedAtmosphere();
    spawnLocal();
    bindUi();
    const name = $('arenaName');
    const server = $('arenaServer');
    if (name && !name.value) name.value = localStorage.getItem('ravenloft.coop.name') || '';
    if (server && global.Coop) server.value = Coop.defaultServerUrl ? Coop.defaultServerUrl() : 'ws://localhost:8787';
    const params = new URLSearchParams(global.location.search || '');
    if (params.get('room') && $('arenaRoomInput')) $('arenaRoomInput').value = params.get('room').trim().toUpperCase();
    camX = 0;
    camY = 0;
    syncHud();
    if (opts && opts.autoJoin && params.get('room') && global.Coop) {
      joinArena();
    }
  }

  function stop() {
    running = false;
    const lobby = $('arenaLobby');
    const score = $('arenaScore');
    const spec = $('arenaSpectatorHud');
    const winner = $('arenaWinner');
    const ko = $('arenaKoFeed');
    if (lobby) lobby.hidden = true;
    if (score) score.hidden = true;
    if (spec) spec.hidden = true;
    if (winner) winner.hidden = true;
    if (ko) ko.hidden = true;
    document.body.classList.remove('arenaSpectator');
  }

  function queueAttack() { if (!isSpectator()) attackQueued = true; }
  function queueSkill(slot) { if (!isSpectator()) skillQueued = slot === 'l' ? 'l' : 'k'; }

  global.Arena = {
    get running() { return running; },
    get player() { return player; },
    get phase() { return localPhase; },
    get role() { return myRole; },
    get team() { return myTeam; },
    start,
    stop,
    update,
    draw,
    queueAttack,
    queueSkill,
    handleNet,
    onJoined,
    pickTeam,
    pickHero,
    startMatch,
    syncHud
  };
})(window);

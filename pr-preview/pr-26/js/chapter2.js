/* Chapter 2: Village of Barovia — isometric square, tavern, mansion, church, and undercroft */
(function (global) {
  let MAP_W = 26;
  let MAP_H = 26;
  const TILE_W = 64;
  const TILE_H = 32;
  let ORIGIN_X = MAP_H * (TILE_W / 2);
  const ORIGIN_Y = 48;
  const PLAYER_R = 0.30;
  const ISO_SPEED = 0.112;
  const XP_TO_LEVEL = 100;
  const DEFAULT_HP = 12;
  const DEFAULT_ATK = 2;
  const PARTY_IDS = ['ismark', 'hrdina', 'justinia', 'topsy', 'cliagh', 'vito', 'ireena'];
  const WALL_CUTAWAY_H = 12;
  const WALL_BACKDROP_H = 24;
  const CLASS_SKILLS = {
    ismark: { k: { level: 2, name: 'Second Wind', key: 'K', cooldown: 480 }, l: { level: 3, name: 'Action Surge', key: 'L', cooldown: 600 } },
    hrdina: { k: { level: 2, name: 'Eldritch Blast', key: 'K', cooldown: 360 }, l: { level: 3, name: 'Hexblade Smite', key: 'L', cooldown: 540 } },
    justinia: { k: { level: 2, name: 'Divine Smite', key: 'K', cooldown: 480 }, l: { level: 3, name: 'Lay on Hands', key: 'L', cooldown: 720 } },
    topsy: { k: { level: 2, name: 'Silver Bolt Volley', key: 'K', cooldown: 420 }, l: { level: 3, name: "Hunter's Mark", key: 'L', cooldown: 840 } },
    cliagh: { k: { level: 2, name: 'Entangle', key: 'K', cooldown: 540 }, l: { level: 3, name: 'Call Lightning', key: 'L', cooldown: 600 } },
    vito: { k: { level: 2, name: 'Sacred Flame', key: 'K', cooldown: 420 }, l: { level: 3, name: 'Spirit Guardians', key: 'L', cooldown: 840 } },
    ireena: { k: { level: 2, name: 'Riposte Lunge', key: 'K', cooldown: 360 }, l: { level: 3, name: 'Noble Rally', key: 'L', cooldown: 840 } }
  };
  const DEFAULT_FLAGS = {
    inspectedTavernDoor: false,
    inspectedBildrath: false,
    lootedBildrathCrate: false,
    inspectedMadMary: false,
    lootedBlinskyDoll: false,
    inspectedMorgantha: false,
    refusedDreamPastry: false,
    inspectedWestSign: false,
    metIsmarkTavern: false,
    metArik: false,
    drankGrapemash: false,
    metVistani: false,
    lootedSealedLetter: false,
    inspectedIreena: false,
    inspectedKolyanCoffin: false,
    mansionCleared: false,
    lootedFuneralSigil: false,
    metDonavich: false,
    burialRiteDone: false,
    inspectedChurchStair: false,
    inspectedUndercroftStair: false,
    heardDoruCry: false,
    doruDefeated: false,
    chapter2Cleared: false
  };

  let canvas, ctx;
  let running = false;
  let currentZoneId = 'village_square';
  let tiles = [];
  let obstacles = [];
  let props = [];
  let enemies = [];
  let npcs = [];
  let player = null;
  let camX = 0, camY = 0, tick = 0;
  let fog = [];
  let bolts = [];
  let sparks = [];
  let floats = [];
  let dust = [];
  let skillFx = [];
  let partyProgression = {};
  let skillQueued = null;
  let stormFlash = 0;
  let banner = null;
  let inspect = null;
  let attackQueued = false;
  let interactQueued = false;
  let transition = null;
  let transitionGrace = 0;
  let dialogue = null;
  let zoneTitle = null;
  let storyFlags = {};
  let inventory = [];
  let unlockedZones = ['village_square'];
  let lastSavedChar = null;
  let applyingCoopZone = false;
  let lastEnemySync = 0;
  let lastScaledPartyCount = 1;
  let stairPrompt = null;
  let stairPromptIndex = 0;
  let stairLockT = 0;
  const STAIR_LOCK_FRAMES = 36;
  const VALID_ZONES = {
    village_square: 1,
    blood_of_the_vine: 1,
    burgomaster_mansion: 1,
    barovia_church: 1,
    barovia_undercroft: 1
  };
  let clearedEnemyIds = {};
  let completeShown = false;

  function hash(x, y) {
    let n = (x * 374761393 + y * 668265263) | 0;
    n = (n ^ (n >>> 13)) * 1274126177;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function isoToScreen(wx, wy) {
    return { x: ORIGIN_X + (wx - wy) * (TILE_W / 2), y: ORIGIN_Y + (wx + wy) * (TILE_H / 2) };
  }
  function setMapSize(w, h) {
    MAP_W = w; MAP_H = h;
    ORIGIN_X = MAP_H * (TILE_W / 2);
  }
  function isInterior() {
    return currentZoneId !== 'village_square';
  }
  function tileAt(c, r) {
    if (c < 0 || r < 0 || c >= MAP_W || r >= MAP_H || !tiles[r]) return 0;
    return tiles[r][c] || 0;
  }
  function isFloor(c, r) {
    const t = tileAt(c, r);
    return t === 1 || t === 3 || t === 4 || t === 5;
  }
  function isWall(c, r) { return tileAt(c, r) === 2; }
  function wallHeight(c, r) {
    if (!isWall(c, r)) return 0;
    const north = r <= 2, west = c <= 2, east = c >= MAP_W - 3;
    return (north && (west || east)) ? WALL_BACKDROP_H : WALL_CUTAWAY_H;
  }

  function fillTiles(w, h, fill) {
    setMapSize(w, h);
    tiles = [];
    for (let r = 0; r < h; r++) {
      tiles[r] = [];
      for (let c = 0; c < w; c++) tiles[r][c] = fill;
    }
  }
  function rectFloor(c0, r0, c1, r1, t) {
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      if (tiles[r] && tiles[r][c] != null) tiles[r][c] = t;
    }
  }
  function rectWalls(c0, r0, c1, r1) {
    for (let c = c0; c <= c1; c++) { tiles[r0][c] = 2; tiles[r1][c] = 2; }
    for (let r = r0; r <= r1; r++) { tiles[r][c0] = 2; tiles[r][c1] = 2; }
  }
  function addProp(p) { props.push(p); if (p.solid) obstacles.push({ wx: p.wx, wy: p.wy, r: p.r || 0.3 }); }
  function addNpc(n) { npcs.push(n); obstacles.push({ wx: n.wx, wy: n.wy, r: 0.22 }); }

  function blocked(wx, wy, radius) {
    if (wx < 0.7 || wy < 0.7 || wx > MAP_W - 0.7 || wy > MAP_H - 0.7) return true;
    if (isInterior()) {
      const reach = Math.max(0.12, radius * 0.92);
      const samples = [[0, 0], [reach, 0], [-reach, 0], [0, reach], [0, -reach]];
      for (let i = 0; i < samples.length; i++) {
        if (!isFloor(Math.floor(wx + samples[i][0]), Math.floor(wy + samples[i][1]))) return true;
      }
    }
    for (let i = 0; i < obstacles.length; i++) {
      const o = obstacles[i];
      const dx = wx - o.wx, dy = wy - o.wy;
      const min = radius + o.r;
      if (dx * dx + dy * dy < min * min) return true;
    }
    return false;
  }
  function trySlide(ent, dx, dy, radius) {
    const nx = ent.wx + dx, ny = ent.wy + dy;
    if (!blocked(nx, ny, radius)) { ent.wx = nx; ent.wy = ny; return; }
    if (!blocked(nx, ent.wy, radius)) { ent.wx = nx; return; }
    if (!blocked(ent.wx, ny, radius)) { ent.wy = ny; return; }
  }

  function xpToNextForLevel(level) {
    return (global.RavenloftSave && RavenloftSave.xpToNextForLevel) ? RavenloftSave.xpToNextForLevel(level) : XP_TO_LEVEL * Math.max(1, level || 1);
  }
  function maxHpForLevel(level) {
    return (global.RavenloftSave && RavenloftSave.maxHpForLevel) ? RavenloftSave.maxHpForLevel(level) : DEFAULT_HP + (Math.max(1, level || 1) - 1) * 2;
  }
  function atkForLevel(level) {
    return (global.RavenloftSave && RavenloftSave.atkForLevel) ? RavenloftSave.atkForLevel(level) : DEFAULT_ATK + (Math.max(1, level || 1) - 1);
  }
  function skillsFor(kind) { return CLASS_SKILLS[kind] || CLASS_SKILLS.ismark; }
  function defaultCharStats() {
    if (global.RavenloftSave && RavenloftSave.defaultStats) return RavenloftSave.defaultStats();
    return { level: 1, xp: 0, xpToNext: XP_TO_LEVEL, hp: DEFAULT_HP, maxHp: DEFAULT_HP, atk: DEFAULT_ATK };
  }
  function blankRuntimeStats() {
    return Object.assign(defaultCharStats(), { skillKCool: 0, skillKMax: 0, skillLCool: 0, skillLMax: 0, huntersMarkT: 0, spiritGuardiansT: 0, spiritPulseT: 0, nobleRallyT: 0, wardT: 0, downed: false, downT: 0 });
  }
  function ensurePartyProgression() {
    PARTY_IDS.forEach(id => { if (!partyProgression[id]) partyProgression[id] = blankRuntimeStats(); });
  }
  function snapshotPlayerStats() {
    if (!player) return blankRuntimeStats();
    return {
      level: player.level || 1, xp: player.xp || 0, xpToNext: player.xpToNext || XP_TO_LEVEL,
      hp: player.hp, maxHp: player.maxHp, atk: player.atk || DEFAULT_ATK,
      skillKCool: player.skillKCool || 0, skillKMax: player.skillKMax || 0,
      skillLCool: player.skillLCool || 0, skillLMax: player.skillLMax || 0,
      huntersMarkT: player.huntersMarkT || 0, spiritGuardiansT: player.spiritGuardiansT || 0,
      spiritPulseT: player.spiritPulseT || 0, nobleRallyT: player.nobleRallyT || 0,
      wardT: player.wardT || 0, downed: !!player.downed, downT: player.downT || 0
    };
  }
  function persistActiveProgression() {
    if (!player) return;
    ensurePartyProgression();
    partyProgression[player.kind] = snapshotPlayerStats();
  }
  function applyStatsToPlayer(stats) {
    if (!player || !stats) return;
    player.level = stats.level == null ? 1 : stats.level;
    player.xp = stats.xp == null ? 0 : stats.xp;
    player.xpToNext = stats.xpToNext || xpToNextForLevel(player.level);
    player.maxHp = stats.maxHp || maxHpForLevel(player.level);
    player.hp = stats.hp == null ? player.maxHp : stats.hp;
    player.atk = stats.atk == null ? atkForLevel(player.level) : stats.atk;
    player.skillKCool = stats.skillKCool || 0;
    player.skillLCool = stats.skillLCool || 0;
    player.huntersMarkT = stats.huntersMarkT || 0;
    player.spiritGuardiansT = stats.spiritGuardiansT || 0;
    player.nobleRallyT = stats.nobleRallyT || 0;
    player.wardT = stats.wardT || 0;
    player.downed = !!stats.downed;
    player.downT = stats.downT || 0;
  }
  function loadProgressionFor(kind) {
    ensurePartyProgression();
    applyStatsToPlayer(partyProgression[kind] || blankRuntimeStats());
  }
  function currentChar() {
    const idx = global.Ravenloft && global.Ravenloft.active != null ? global.Ravenloft.active : player.idx;
    if (player && idx !== player.idx) {
      persistActiveProgression();
      const data = charData[idx];
      player.idx = idx; player.kind = data.kind; player.name = data.name;
      player.cellW = data.cellW; player.w = data.w; player.h = data.h;
      loadProgressionFor(player.kind);
    }
    return characters[player.idx];
  }
  function syncActiveCharacter() {
    if (!player) return null;
    return currentChar();
  }
  function syncFacingSprite() {
    const scrX = (player.facingX - player.facingY);
    if (Math.abs(scrX) > 0.08) player.facing = scrX >= 0 ? 1 : -1;
  }
  function spawnPlayer(wx, wy, facingX, facingY, carry) {
    const idx = global.Ravenloft && global.Ravenloft.active != null ? global.Ravenloft.active : 0;
    const data = charData[idx];
    player = {
      idx, kind: data.kind, name: data.name,
      wx: wx, wy: wy, facingX: facingX == null ? 0 : facingX, facingY: facingY == null ? -1 : facingY,
      facing: -1, walkT: 0, moving: false, attacking: false, attackFrame: 0, attackFrameT: 0,
      attackCool: 0, attackFired: false, hitIds: {},
      hp: carry && carry.hp != null ? carry.hp : DEFAULT_HP,
      maxHp: carry && carry.maxHp != null ? carry.maxHp : DEFAULT_HP,
      xp: carry && carry.xp != null ? carry.xp : 0,
      xpToNext: carry && carry.xpToNext ? carry.xpToNext : XP_TO_LEVEL,
      level: carry && carry.level ? carry.level : 1,
      atk: carry && carry.atk ? carry.atk : DEFAULT_ATK,
      skillKCool: 0, skillKMax: 0, skillLCool: 0, skillLMax: 0,
      huntersMarkT: 0, spiritGuardiansT: 0, spiritPulseT: 0, nobleRallyT: 0, wardT: 0,
      flashT: 0, invulnT: 0, hurtT: 0, knockX: 0, knockY: 0, downed: false, downT: 0,
      cellW: data.cellW, w: data.w, h: data.h
    };
    syncFacingSprite();
  }

  function spawnSparks(x, y, color, n) {
    for (let i = 0; i < (n || 8); i++) {
      sparks.push({ x, y, vx: (Math.random() - 0.5) * 3.2, vy: (Math.random() - 0.7) * 2.6, life: 8 + Math.floor(Math.random() * 8), color, size: Math.random() < 0.4 ? 3 : 2 });
    }
  }
  function spawnFloat(x, y, text, color) { floats.push({ x, y, text, color: color || '#fff4b0', life: 36 }); }
  function spawnDust(x, y) {
    for (let i = 0; i < 4; i++) dust.push({ x: x + (Math.random() * 12 - 6), y: y - 2, life: 12 });
  }
  function worldDist(a, b) { return Math.hypot(a.wx - b.wx, a.wy - b.wy); }
  function coopOn() { return !!(global.Coop && global.Coop.connected && global.Coop.mode !== 'arena'); }
  function coopHost() { return coopOn() && global.Coop.isHost(); }
  function coopGuest() { return coopOn() && !global.Coop.isHost(); }
  function coopPartyCount() {
    if (global.Coop && global.Coop.connected) return Math.max(1, global.Coop.partyCount || (global.Coop.players && global.Coop.players.length) || 1);
    return 1;
  }
  function coopHpMultiplier(count) { return count <= 1 ? 1 : 1 + 0.6 * (count - 1); }
  function extraEnemyCount(count) { return count >= 5 ? 2 : (count >= 3 ? 1 : 0); }
  function baseEnemyHp(kind) {
    if (kind === 'rat' || kind === 'bat') return 3;
    if (kind === 'wolf') return 5;
    if (kind === 'zombie') return 6;
    if (kind === 'direwolf') return 9;
    if (kind === 'spawn') return 10;
    if (kind === 'doru') return 24;
    return 4;
  }
  function enemyXp(kind) {
    if (kind === 'rat' || kind === 'bat') return 15;
    if (kind === 'wolf') return 30;
    if (kind === 'zombie') return 35;
    if (kind === 'direwolf') return 50;
    if (kind === 'spawn') return 55;
    if (kind === 'doru') return 120;
    return 25;
  }
  function makeEnemy(kind, wx, wy, homeR) {
    const baseMaxHp = baseEnemyHp(kind);
    const maxHp = Math.max(1, Math.round(baseMaxHp * coopHpMultiplier(coopPartyCount())));
    return {
      kind, wx, wy, homeX: wx, homeY: wy, homeR: homeR || 1.3,
      facingX: 1, facingY: 0, hp: maxHp, maxHp, baseMaxHp,
      walkT: Math.floor(hash(wx, wy) * 20), flashT: 0, hurtT: 0, knockX: 0, knockY: 0,
      aggro: false, attackCool: 40, windupT: 0, strikeT: 0, dead: false, dissolveT: 0, showHpT: 0, rootT: 0,
      xp: enemyXp(kind), id: currentZoneId + ':' + kind + wx + ',' + wy
    };
  }

  function cloneFlags(src) {
    const flags = {};
    Object.keys(DEFAULT_FLAGS).forEach(k => { flags[k] = DEFAULT_FLAGS[k]; });
    if (src && typeof src === 'object') Object.keys(src).forEach(k => { flags[k] = src[k]; });
    return flags;
  }
  function setFlag(key, value) {
    const next = value == null ? true : value;
    if (storyFlags[key] === next) return false;
    storyFlags[key] = next;
    requestAutosave('flag');
    return true;
  }
  function unlockZone(zoneId) {
    if (zoneId && unlockedZones.indexOf(zoneId) < 0) unlockedZones.push(zoneId);
  }
  function addItem(name) {
    if (!name || inventory.indexOf(name) >= 0) return false;
    inventory.push(name);
    requestAutosave('inventory');
    if (global.RavenloftInventory && RavenloftInventory.sync) RavenloftInventory.sync({ list: true });
    return true;
  }
  function consumeItem(name) {
    const idx = inventory.indexOf(name);
    if (idx < 0) return false;
    inventory.splice(idx, 1);
    requestAutosave('inventory');
    if (global.RavenloftInventory && RavenloftInventory.sync) RavenloftInventory.sync({ list: true });
    return true;
  }
  function healActive(amount) {
    if (!player || player.downed) return 0;
    const before = player.hp;
    player.hp = Math.min(player.maxHp, player.hp + Math.max(0, amount || 0));
    persistActiveProgression();
    const gained = player.hp - before;
    if (gained > 0) {
      const s = isoToScreen(player.wx, player.wy);
      spawnFloat(s.x, s.y - 48, '+' + gained, '#7dff9a');
      requestAutosave('hp');
    }
    return gained;
  }
  function grantWard(frames) {
    if (!player || player.downed) return false;
    const life = Math.max(60, frames || 180);
    player.wardT = Math.max(player.wardT || 0, life);
    player.invulnT = Math.max(player.invulnT || 0, life);
    persistActiveProgression();
    requestAutosave('ward');
    return true;
  }
  function useInventoryItem(name, effect) {
    if (!player) return { ok: false, message: 'No hunter is ready.' };
    if (player.downed) return { ok: false, message: player.name + ' is downed and cannot use items.' };
    if (inventory.indexOf(name) < 0) return { ok: false, message: name + ' is not in the pack.' };
    const spec = effect || {};
    if (spec.type === 'heal') {
      if (player.hp >= player.maxHp) return { ok: false, message: player.name + ' is already at full health.' };
      const gained = healActive(spec.amount || 8);
      consumeItem(name);
      const message = player.name + ' uses the ' + name + ' and recovers ' + gained + ' HP (' + player.hp + '/' + player.maxHp + ').';
      banner = { text: message, life: 160 };
      return { ok: true, message: message };
    }
    if (spec.type === 'ward') {
      grantWard(spec.frames || 180);
      consumeItem(name);
      const message = player.name + ' reads the ' + name + '. A brief golden ward settles over the hunter.';
      banner = { text: message, life: 160 };
      return { ok: true, message: message };
    }
    return { ok: false, message: name + ' cannot be used.' };
  }
  function unlockedSkillName(kind, level) {
    const skills = skillsFor(kind);
    if (level === 2) return skills.k.name + ' [K]';
    if (level === 3) return skills.l.name + ' [L]';
    return '';
  }
  function tryLevelUp() {
    if (!player) return false;
    if (!player.xpToNext) player.xpToNext = xpToNextForLevel(player.level || 1);
    let leveled = false, lastUnlock = '';
    while (player.xp >= player.xpToNext) {
      player.xp -= player.xpToNext;
      player.level = (player.level || 1) + 1;
      player.maxHp = Math.max((player.maxHp || DEFAULT_HP) + 2, maxHpForLevel(player.level));
      player.hp = player.maxHp;
      player.atk = Math.max((player.atk || DEFAULT_ATK) + 1, atkForLevel(player.level));
      player.xpToNext = xpToNextForLevel(player.level);
      leveled = true;
      lastUnlock = unlockedSkillName(player.kind, player.level);
      const s = isoToScreen(player.wx, player.wy);
      spawnFloat(s.x, s.y - 58, 'LEVEL ' + player.level + '!', '#ffe9a0');
    }
    if (leveled) {
      persistActiveProgression();
      banner = { text: 'LEVEL ' + player.level + '! +2 Max HP · +1 ATK' + (lastUnlock ? ' · Unlocked: ' + lastUnlock : ''), life: 180 };
      requestAutosave('level');
    }
    return leveled;
  }
  function grantXp(amount) {
    if (!player) return;
    player.xp = Math.max(0, (player.xp || 0) + (amount || 0));
    persistActiveProgression();
    if (!tryLevelUp()) requestAutosave('xp');
  }
  function requestAutosave(reason) {
    if (!running) return;
    if (global.RavenloftSave && RavenloftSave.autosave) RavenloftSave.autosave(reason || 'chapter2');
  }
  function facingVec() {
    const len = Math.hypot(player.facingX, player.facingY) || 1;
    return { dx: player.facingX / len, dy: player.facingY / len };
  }
  function nearestEnemy(maxDist) {
    let best = null, bestD = maxDist == null ? 99 : maxDist;
    enemies.forEach(e => {
      if (e.dead) return;
      const d = worldDist(e, player);
      if (d < bestD) { bestD = d; best = e; }
    });
    return best;
  }
  function hitEnemiesInRadius(radius, damage, knock, spark) {
    enemies.forEach(e => {
      if (e.dead) return;
      const dist = worldDist(e, player);
      if (dist > radius) return;
      const dx = e.wx - player.wx, dy = e.wy - player.wy, len = Math.hypot(dx, dy) || 1;
      hurtEnemy(e, damage, (dx / len) * knock, (dy / len) * knock, spark);
    });
  }
  function addSkillFx(fx) { skillFx.push(fx); }
  function basicDamage() {
    let dmg = player && player.atk ? player.atk : DEFAULT_ATK;
    if (player && player.huntersMarkT > 0) dmg += 2;
    return dmg;
  }
  function livingHostiles() {
    return enemies.filter(e => !e.dead);
  }
  function onEnemyDefeated(e) {
    if (!clearedEnemyIds[currentZoneId]) clearedEnemyIds[currentZoneId] = {};
    clearedEnemyIds[currentZoneId][e.id] = true;
    if (currentZoneId === 'burgomaster_mansion' && !storyFlags.mansionCleared && livingHostiles().length === 0) {
      setFlag('mansionCleared', true);
      setFlag('lootedFuneralSigil', true);
      addItem("Kolyan's Funeral Sigil");
      grantXp(40);
      banner = { text: "The mansion falls quiet. Kolyan's Funeral Sigil is yours — the burial rite at the church can begin. +40 XP.", life: 240 };
    }
    if (e.kind === 'doru') onDoruDefeated();
  }
  function hurtEnemy(e, damage, kx, ky, spark) {
    if (e.dead) return;
    if (coopGuest()) {
      e.flashT = 8; e.showHpT = 90;
      const gs = isoToScreen(e.wx, e.wy);
      spawnSparks(gs.x, gs.y - 18, spark, 10);
      spawnFloat(gs.x, gs.y - 36, String(damage), '#fff4b0');
      global.Coop.send({ type: 'enemy_hit', id: e.id, damage: damage, kx: kx, ky: ky, spark: spark });
      return;
    }
    e.hp -= damage; e.flashT = 8; e.hurtT = 12; e.showHpT = 90; e.knockX = kx; e.knockY = ky; e.aggro = true;
    const s = isoToScreen(e.wx, e.wy);
    spawnSparks(s.x, s.y - 18, spark, 10);
    spawnFloat(s.x, s.y - 36, String(damage), '#fff4b0');
    if (e.hp <= 0) {
      e.hp = 0; e.dead = true; e.dissolveT = 0;
      grantXp(e.xp);
      spawnFloat(s.x, s.y - 50, '+' + e.xp + ' XP', '#c9a227');
      onEnemyDefeated(e);
    }
  }
  function hurtPlayer(dmg, kx, ky) {
    if (!player || player.downed || player.invulnT > 0 || player.wardT > 0) return;
    player.hp = Math.max(0, player.hp - dmg);
    player.flashT = 10; player.invulnT = 48; player.hurtT = 10; player.knockX = kx; player.knockY = ky;
    const s = isoToScreen(player.wx, player.wy);
    spawnSparks(s.x, s.y - 20, '#ff4060', 8);
    spawnFloat(s.x, s.y - 40, String(dmg), '#ff8a8a');
    requestAutosave('hp');
    if (player.hp <= 0) {
      player.hp = 0; player.downed = true; player.downT = 80; player.attacking = false;
      spawnFloat(s.x, s.y - 54, 'Downed!', '#ff6060');
    }
  }
  function tryAttack() {
    if (!player || player.downed || player.attacking || player.attackCool > 0) return;
    player.attacking = true; player.attackFrame = 0; player.attackFrameT = 0; player.attackFired = false; player.hitIds = {};
    if (coopOn()) global.Coop.send({ type: 'attack', wx: player.wx, wy: player.wy, facingX: player.facingX, facingY: player.facingY, kind: player.kind });
  }
  function fireBolt(spec, opts) {
    const extra = opts || {};
    const len = Math.hypot(extra.dx != null ? extra.dx : player.facingX, extra.dy != null ? extra.dy : player.facingY) || 1;
    const dx = (extra.dx != null ? extra.dx : player.facingX) / len;
    const dy = (extra.dy != null ? extra.dy : player.facingY) / len;
    bolts.push({
      wx: player.wx + dx * 0.35, wy: player.wy + dy * 0.35,
      vx: dx * (extra.speed || 0.16), vy: dy * (extra.speed || 0.16),
      life: extra.life || 70, damage: extra.damage != null ? extra.damage : basicDamage(),
      knock: (extra.knock != null ? extra.knock : spec.knockback) * 0.08,
      trail: [], color: extra.color || '#c87820', core: extra.core || '#fff4c0', spark: extra.spark || spec.spark || '#ffb040', radius: extra.radius || 0.55
    });
  }
  function applyMelee(spec) {
    const len = Math.hypot(player.facingX, player.facingY) || 1;
    const fx = player.facingX / len, fy = player.facingY / len;
    const reach = spec.style === 'thrust' ? 1.15 : spec.style === 'cleave' ? 1.05 : 0.92;
    enemies.forEach(e => {
      if (e.dead || player.hitIds[e.id]) return;
      const dx = e.wx - player.wx, dy = e.wy - player.wy, dist = Math.hypot(dx, dy);
      if (dist > reach + 0.2) return;
      const dot = dist < 0.001 ? 1 : (dx * fx + dy * fy) / dist;
      if (dot < 0.15 && dist > 0.35) return;
      player.hitIds[e.id] = true;
      hurtEnemy(e, basicDamage(), fx * spec.knockback * 0.07, fy * spec.knockback * 0.07, spec.spark);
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
        player.attacking = false; player.attackFrame = 0;
        player.attackCool = player.nobleRallyT > 0 ? Math.max(4, Math.round(spec.cooldown * 0.62)) : spec.cooldown;
        return;
      }
      if (player.attackFrame === 1 && spec.style === 'bolt' && !player.attackFired) {
        fireBolt(spec); player.attackFired = true;
      }
    }
  }
  function updateBolts() {
    for (let i = bolts.length - 1; i >= 0; i--) {
      const b = bolts[i];
      b.wx += b.vx; b.wy += b.vy; b.life--;
      let hit = false;
      for (const e of enemies) {
        if (e.dead) continue;
        if (Math.hypot(e.wx - b.wx, e.wy - b.wy) < (b.radius || 0.55)) {
          const len = Math.hypot(b.vx, b.vy) || 1;
          hurtEnemy(e, b.damage, (b.vx / len) * b.knock, (b.vy / len) * b.knock, b.spark || '#ffb040');
          hit = true; break;
        }
      }
      if (blocked(b.wx, b.wy, 0.08) || b.life <= 0) hit = true;
      if (hit) bolts.splice(i, 1);
    }
  }
  function nearestPartyTarget(e) {
    return { target: player && !player.downed ? player : null, dist: player ? worldDist(e, player) : 99 };
  }
  function updateEnemies() {
    if (coopGuest()) {
      enemies.forEach(e => { if (e.flashT > 0) e.flashT--; if (e.showHpT > 0) e.showHpT--; if (e.dead) e.dissolveT++; else e.walkT++; });
      return;
    }
    enemies.forEach(e => {
      if (e.flashT > 0) e.flashT--;
      if (e.showHpT > 0) e.showHpT--;
      if (e.dead) { e.dissolveT++; return; }
      if (e.rootT > 0) e.rootT--;
      if (e.hurtT > 0) {
        e.hurtT--; trySlide(e, e.knockX, e.knockY, 0.26); e.knockX *= 0.82; e.knockY *= 0.82; return;
      }
      const hunt = nearestPartyTarget(e);
      const dist = hunt.dist, quarry = hunt.target;
      const aggroRange = e.kind === 'doru' ? 5.0 : 3.5;
      if (dist < aggroRange && quarry) e.aggro = true;
      if (e.aggro && dist > 6.4) e.aggro = false;
      if (e.attackCool > 0) e.attackCool--;
      if (e.windupT > 0) {
        e.windupT--;
        if (e.windupT === 0) e.strikeT = e.kind === 'doru' ? 14 : 10;
        return;
      }
      if (e.strikeT > 0) {
        e.strikeT--;
        const strikeAt = e.kind === 'doru' ? 8 : 6;
        const strikeRange = e.kind === 'doru' ? 1.12 : 0.72;
        if (e.strikeT === strikeAt && quarry && dist < strikeRange) {
          const dx = quarry.wx - e.wx, dy = quarry.wy - e.wy, len = Math.hypot(dx, dy) || 1;
          hurtPlayer(e.kind === 'doru' ? 3 : (e.kind === 'spawn' || e.kind === 'direwolf' ? 2 : 1), (dx / len) * 0.12, (dy / len) * 0.12);
        }
        return;
      }
      let tx, ty;
      if (e.aggro && quarry) { tx = quarry.wx; ty = quarry.wy; }
      else {
        const ang = tick / 50 + e.homeX;
        tx = e.homeX + Math.cos(ang) * e.homeR * 0.55;
        ty = e.homeY + Math.sin(ang * 0.8) * e.homeR * 0.55;
      }
      const dx = tx - e.wx, dy = ty - e.wy, d = Math.hypot(dx, dy) || 1;
      e.facingX = dx / d; e.facingY = dy / d;
      const reach = e.kind === 'doru' ? 1.02 : 0.64;
      if (e.aggro && dist < reach && e.attackCool <= 0) {
        e.windupT = e.kind === 'doru' ? 32 : 16;
        e.attackCool = e.kind === 'doru' ? 90 : 68;
        return;
      }
      const kindSpd = e.kind === 'bat' ? 1.4 : (e.kind === 'doru' ? 0.78 : (e.kind === 'zombie' ? 0.7 : 1.05));
      const spd = (e.aggro ? 0.048 : 0.026) * kindSpd * (e.rootT > 0 ? 0 : 1);
      if (d > 0.18 && spd > 0) { trySlide(e, (dx / d) * spd, (dy / d) * spd, 0.26); e.walkT++; }
    });
  }

  function castSecondWind() {
    player.hp = Math.min(player.maxHp, player.hp + 4);
    const s = isoToScreen(player.wx, player.wy);
    spawnFloat(s.x, s.y - 48, '+4', '#ffe08a');
    addSkillFx({ type: 'surge', wx: player.wx, wy: player.wy, life: 28, color: '#e0a040' });
  }
  function castActionSurge() {
    hitEnemiesInRadius(1.7, (player.atk || DEFAULT_ATK) + 2, 0.16, '#d8e0ee');
    addSkillFx({ type: 'whirl', wx: player.wx, wy: player.wy, life: 22, color: '#d8e0ee' });
  }
  function castEldritchBlast() {
    fireBolt(ATTACKS[player.kind], { damage: (player.atk || DEFAULT_ATK) + 1, knock: 5.2, speed: 0.2, life: 78, color: '#7a3cff', core: '#efe8ff', spark: '#d8d0ff', radius: 0.62 });
  }
  function castHexbladeSmite() {
    hitEnemiesInRadius(1.45, (player.atk || DEFAULT_ATK) + 3, 0.18, '#c080ff');
    addSkillFx({ type: 'shock', wx: player.wx, wy: player.wy, life: 36, color: '#b060ff' });
  }
  function castDivineSmite() {
    hitEnemiesInRadius(1.5, (player.atk || DEFAULT_ATK) + 2, 0.14, '#ffe08a');
    addSkillFx({ type: 'pillar', wx: player.wx, wy: player.wy, life: 22, color: '#fff2a0' });
  }
  function castLayOnHands() {
    player.hp = Math.min(player.maxHp, player.hp + 6);
    player.wardT = 96; player.invulnT = Math.max(player.invulnT, 96);
    const s = isoToScreen(player.wx, player.wy);
    spawnFloat(s.x, s.y - 48, '+6', '#fff2a0');
  }
  function castSilverVolley() {
    const spec = ATTACKS[player.kind], face = facingVec();
    [-0.28, 0, 0.28].forEach(ang => {
      const cos = Math.cos(ang), sin = Math.sin(ang);
      fireBolt(spec, { dx: face.dx * cos - face.dy * sin, dy: face.dx * sin + face.dy * cos, damage: basicDamage(), knock: 2.4, speed: 0.18, color: '#c8d0dc', core: '#ffffff', spark: '#f4f7ff' });
    });
  }
  function castHuntersMark() { player.huntersMarkT = 480; }
  function castEntangle() {
    enemies.forEach(e => {
      if (e.dead || worldDist(e, player) > 1.7) return;
      hurtEnemy(e, player.atk || DEFAULT_ATK, 0, 0, '#7dff9a');
      e.rootT = 180;
    });
  }
  function castCallLightning() {
    const target = nearestEnemy(5.2);
    const face = facingVec();
    const wx = target ? target.wx : player.wx + face.dx * 1.6;
    const wy = target ? target.wy : player.wy + face.dy * 1.6;
    if (target) hurtEnemy(target, (player.atk || DEFAULT_ATK) + 3, face.dx * 0.08, face.dy * 0.08, '#d8f0ff');
    stormFlash = 14;
    addSkillFx({ type: 'lightning', wx, wy, life: 18, color: '#d8f0ff' });
  }
  function castSacredFlame() {
    const target = nearestEnemy(4.6);
    if (target) hurtEnemy(target, (player.atk || DEFAULT_ATK) + 2, 0, 0, '#ffe08a');
  }
  function castSpiritGuardians() { player.spiritGuardiansT = 360; player.spiritPulseT = 0; }
  function castRiposteLunge() {
    const face = facingVec();
    player.invulnT = Math.max(player.invulnT, 22);
    trySlide(player, face.dx * 0.85, face.dy * 0.85, PLAYER_R);
    hitEnemiesInRadius(1.25, (player.atk || DEFAULT_ATK) + 2, 0.16, '#e8f8ff');
  }
  function castNobleRally() {
    player.hp = Math.min(player.maxHp, player.hp + 4);
    player.nobleRallyT = 360;
    const s = isoToScreen(player.wx, player.wy);
    spawnFloat(s.x, s.y - 48, '+4', '#ffb0a0');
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
  function canUseSkill(slot) {
    if (!player || player.downed) return false;
    const spec = skillsFor(player.kind)[slot];
    if (!spec || (player.level || 1) < spec.level) return false;
    return !((slot === 'k' ? player.skillKCool : player.skillLCool) > 0);
  }
  function trySkill(slot) {
    if (!canUseSkill(slot)) return false;
    const spec = skillsFor(player.kind)[slot];
    const caster = SKILL_CASTERS[player.kind] && SKILL_CASTERS[player.kind][slot];
    if (!caster) return false;
    caster();
    if (slot === 'k') { player.skillKCool = spec.cooldown; player.skillKMax = spec.cooldown; }
    else { player.skillLCool = spec.cooldown; player.skillLMax = spec.cooldown; }
    persistActiveProgression();
    requestAutosave('skill');
    if (coopOn()) global.Coop.send({ type: 'skill', slot: slot, name: spec.name, kind: player.kind, wx: player.wx, wy: player.wy, facingX: player.facingX, facingY: player.facingY });
    return true;
  }
  function updatePlayerBuffs() {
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
        hitEnemiesInRadius(1.55, Math.max(1, player.atk || DEFAULT_ATK), 0.06, '#ffe08a');
      }
    }
  }
  function moveSpeed() {
    let spd = ISO_SPEED;
    if (player.huntersMarkT > 0) spd *= 1.16;
    if (player.nobleRallyT > 0) spd *= 1.22;
    return spd;
  }
  function syncSkillButtons() {
    const kBtn = document.getElementById('skillKBtn');
    const lBtn = document.getElementById('skillLBtn');
    if (!kBtn || !lBtn || !player) return;
    const skills = skillsFor(player.kind);
    [['k', kBtn, skills.k, player.skillKCool, player.skillKMax], ['l', lBtn, skills.l, player.skillLCool, player.skillLMax]].forEach(([, btn, spec, cool, max]) => {
      const unlocked = (player.level || 1) >= spec.level;
      const label = btn.querySelector('.skillLabel');
      const fill = btn.querySelector('.cdFill');
      btn.classList.toggle('locked', !unlocked);
      btn.classList.toggle('cooling', unlocked && cool > 0);
      btn.setAttribute('aria-disabled', unlocked ? 'false' : 'true');
      if (!unlocked) {
        if (label) label.textContent = 'Lv ' + spec.level + ': ' + spec.name;
        if (fill) fill.style.width = '0%';
      } else {
        if (label) label.textContent = spec.name + ' [' + spec.key + ']' + (cool > 0 ? ' · ' + Math.ceil(cool / 60) + 's' : '');
        if (fill) fill.style.width = (max > 0 && cool > 0 ? Math.round((cool / max) * 100) : 0) + '%';
      }
    });
  }

  function carryState() { persistActiveProgression(); return snapshotPlayerStats(); }
  function clonePartyProgression() {
    persistActiveProgression();
    const out = {};
    PARTY_IDS.forEach(id => {
      const src = partyProgression[id] || blankRuntimeStats();
      out[id] = { level: src.level == null ? 1 : src.level, xp: src.xp == null ? 0 : src.xp, xpToNext: src.xpToNext || xpToNextForLevel(src.level || 1), hp: src.hp, maxHp: src.maxHp, atk: src.atk == null ? atkForLevel(src.level || 1) : src.atk };
    });
    return out;
  }
  function exportState() {
    if (!player) return null;
    syncActiveCharacter();
    tryLevelUp(); persistActiveProgression();
    return {
      zone: currentZoneId, hp: player.hp, maxHp: player.maxHp, xp: player.xp, xpToNext: player.xpToNext || XP_TO_LEVEL,
      level: player.level, atk: player.atk || DEFAULT_ATK, partyProgression: clonePartyProgression(),
      storyFlags: cloneFlags(storyFlags), inventory: inventory.slice(), unlockedZones: unlockedZones.slice(),
      unlockedChapters: storyFlags.chapter2Cleared ? [1, 2] : [1, 2]
    };
  }
  function loadPartyFromSave(save) {
    partyProgression = {};
    const src = save && (save.partyProgression || (save.progression && save.progression.partyProgression));
    PARTY_IDS.forEach(id => {
      if (src && src[id]) {
        partyProgression[id] = Object.assign(blankRuntimeStats(), {
          level: src[id].level == null ? 1 : src[id].level, xp: src[id].xp == null ? 0 : src[id].xp,
          xpToNext: src[id].xpToNext || xpToNextForLevel(src[id].level || 1), hp: src[id].hp,
          maxHp: src[id].maxHp || maxHpForLevel(src[id].level || 1), atk: src[id].atk == null ? atkForLevel(src[id].level || 1) : src[id].atk
        });
      } else partyProgression[id] = blankRuntimeStats();
    });
  }
  function applySaveState(save) {
    if (!save) return;
    loadPartyFromSave(save);
    if (player) {
      const idx = global.Ravenloft && global.Ravenloft.active != null ? global.Ravenloft.active : player.idx;
      const data = charData[idx] || charData[0];
      player.idx = idx; player.kind = data.kind; player.name = data.name; player.cellW = data.cellW; player.w = data.w; player.h = data.h;
      loadProgressionFor(player.kind);
      tryLevelUp();
    }
    storyFlags = cloneFlags(save.storyFlags);
    inventory = Array.isArray(save.inventory) ? save.inventory.slice() : [];
    unlockedZones = Array.isArray(save.unlockedZones) && save.unlockedZones.length ? save.unlockedZones.filter(z => String(z).indexOf('death_') !== 0 && z !== 'woods' && z !== 'outskirts') : ['village_square'];
    if (!unlockedZones.length) unlockedZones = ['village_square'];
    unlockZone(currentZoneId);
    if (storyFlags.chapter2Cleared) showCompleteCard();
  }

  function zoneLabel(id) {
    const def = global.RavenloftZones ? global.RavenloftZones.zone('2', id || currentZoneId) : null;
    return def ? def.label : 'Village Square';
  }
  function defaultSpawn(id) {
    const def = global.RavenloftZones ? global.RavenloftZones.zone('2', id || currentZoneId) : null;
    return (def && def.spawn) || { wx: 12.35, wy: 16.45, facingX: 0, facingY: -1 };
  }

  function buildVillageSquare() {
    fillTiles(26, 26, 0);
    rectFloor(4, 4, 21, 22, 3);
    for (let r = 6; r <= 20; r++) { tiles[r][12] = 1; tiles[r][13] = 1; }
    for (let c = 5; c <= 20; c++) { tiles[13][c] = 1; tiles[14][c] = 1; }
    rectFloor(5, 10, 8, 13, 1);
    rectFloor(16, 10, 20, 13, 1);
    rectFloor(10, 5, 15, 8, 1);
    addProp({ kind: 'castle', wx: 12.5, wy: 2.2, r: 0.2, solid: false, sort: 1 });
    addProp({ kind: 'tavern', wx: 6.4, wy: 11.4, r: 0.55, solid: true, sort: 6.4 + 11.4, label: 'BLOOD OF THE VINE' });
    addProp({ kind: 'shop', wx: 18.6, wy: 11.5, r: 0.5, solid: true, sort: 18.6 + 11.5, label: "BILDRATH'S" });
    addProp({ kind: 'mary', wx: 8.4, wy: 7.3, r: 0.42, solid: true, sort: 8.4 + 7.3 });
    addProp({ kind: 'cart', wx: 15.6, wy: 15.4, r: 0.55, solid: true, sort: 15.6 + 15.4 });
    addProp({ kind: 'sign', wx: 5.2, wy: 16.6, r: 0.28, solid: true, sort: 5.2 + 16.6, text: 'SVALICH' });
    addProp({ kind: 'lantern', wx: 11.2, wy: 12.4, r: 0.12, solid: false, flicker: 4, sort: 11.2 + 12.4 });
    addProp({ kind: 'lantern', wx: 14.4, wy: 15.6, r: 0.12, solid: false, flicker: 11, sort: 14.4 + 15.6 });
    addProp({ kind: 'crate', wx: 19.4, wy: 12.6, r: 0.28, solid: true, sort: 19.4 + 12.6 });
    addNpc({ kind: 'bildrath', name: 'Bildrath', wx: 18.2, wy: 12.5 });
    addNpc({ kind: 'parri', name: 'Parriwimple', wx: 19.1, wy: 11.7 });
    addNpc({ kind: 'morgantha', name: 'Morgantha', wx: 15.2, wy: 15.8 });
    addNpc({ kind: 'maryvoice', name: 'Mad Mary', wx: 8.5, wy: 8.1 });
  }
  function buildTavern() {
    fillTiles(20, 18, 0);
    rectFloor(2, 2, 17, 15, 1);
    rectWalls(2, 2, 17, 15);
    tiles[15][9] = 1; tiles[15][10] = 1;
    addProp({ kind: 'hearth', wx: 4.4, wy: 4.4, r: 0.45, solid: true, sort: 4.4 + 4.4 });
    addProp({ kind: 'bar', wx: 13.4, wy: 6.2, r: 0.7, solid: true, sort: 13.4 + 6.2 });
    addProp({ kind: 'table', wx: 8.4, wy: 8.5, r: 0.4, solid: true, sort: 8.4 + 8.5 });
    addProp({ kind: 'table', wx: 11.2, wy: 10.4, r: 0.4, solid: true, sort: 11.2 + 10.4 });
    addProp({ kind: 'letter', wx: 8.6, wy: 8.1, r: 0.18, solid: false, sort: 8.6 + 8.1 });
    addNpc({ kind: 'ismarknpc', name: 'Ismark', wx: 7.4, wy: 9.4 });
    addNpc({ kind: 'arik', name: 'Arik', wx: 13.5, wy: 7.3 });
    addNpc({ kind: 'alenka', name: 'Alenka', wx: 4.6, wy: 5.6 });
    addNpc({ kind: 'mirabel', name: 'Mirabel', wx: 5.5, wy: 5.3 });
    addNpc({ kind: 'sorvia', name: 'Sorvia', wx: 4.9, wy: 6.3 });
  }
  function buildMansion() {
    fillTiles(24, 22, 0);
    rectFloor(3, 12, 20, 19, 3);
    rectFloor(5, 3, 18, 13, 1);
    rectWalls(5, 3, 18, 13);
    tiles[13][11] = 1; tiles[13][12] = 1;
    addProp({ kind: 'coffin', wx: 11.5, wy: 7.2, r: 0.55, solid: true, sort: 11.5 + 7.2 });
    addProp({ kind: 'barricade', wx: 8.2, wy: 12.4, r: 0.35, solid: true, sort: 8.2 + 12.4 });
    addProp({ kind: 'barricade', wx: 15.1, wy: 12.5, r: 0.35, solid: true, sort: 15.1 + 12.5 });
    addNpc({ kind: 'ireena', name: 'Ireena', wx: 12.6, wy: 8.1 });
  }
  function buildChurch() {
    fillTiles(22, 22, 0);
    rectFloor(3, 12, 18, 19, 4);
    rectFloor(5, 3, 16, 13, 1);
    rectWalls(5, 3, 16, 13);
    tiles[13][10] = 1; tiles[13][11] = 1;
    addProp({ kind: 'altar', wx: 10.5, wy: 4.6, r: 0.45, solid: true, sort: 10.5 + 4.6 });
    addProp({ kind: 'pew', wx: 8.2, wy: 7.4, r: 0.35, solid: true, sort: 8.2 + 7.4 });
    addProp({ kind: 'pew', wx: 12.8, wy: 7.4, r: 0.35, solid: true, sort: 12.8 + 7.4 });
    addProp({ kind: 'pew', wx: 8.2, wy: 9.2, r: 0.35, solid: true, sort: 8.2 + 9.2 });
    addProp({ kind: 'pew', wx: 12.8, wy: 9.2, r: 0.35, solid: true, sort: 12.8 + 9.2 });
    addProp({ kind: 'stair', wx: 14.4, wy: 5.4, r: 0.55, solid: true, sort: 14.4 + 5.4, badge: '▼ CELLAR', dir: 'down' });
    addProp({ kind: 'grave', wx: 6.2, wy: 16.2, r: 0.28, solid: true, sort: 6.2 + 16.2 });
    addProp({ kind: 'grave', wx: 8.4, wy: 17.1, r: 0.28, solid: true, sort: 8.4 + 17.1 });
    addProp({ kind: 'grave', wx: 14.6, wy: 16.4, r: 0.28, solid: true, sort: 14.6 + 16.4 });
    addNpc({ kind: 'donavich', name: 'Donavich', wx: 10.5, wy: 5.6 });
  }
  function buildUndercroft() {
    fillTiles(18, 16, 0);
    rectFloor(2, 2, 15, 13, 5);
    rectWalls(2, 2, 15, 13);
    addProp({ kind: 'stair', wx: 8.4, wy: 11.5, r: 0.55, solid: true, sort: 8.4 + 11.5, badge: '▲ CHURCH', dir: 'up' });
    addProp({ kind: 'bones', wx: 5.2, wy: 5.4, r: 0.25, solid: false, sort: 5.2 + 5.4 });
    addProp({ kind: 'bones', wx: 12.4, wy: 6.2, r: 0.25, solid: false, sort: 12.4 + 6.2 });
  }
  function buildMap() {
    obstacles = []; props = []; npcs = [];
    if (currentZoneId === 'blood_of_the_vine') buildTavern();
    else if (currentZoneId === 'burgomaster_mansion') buildMansion();
    else if (currentZoneId === 'barovia_church') buildChurch();
    else if (currentZoneId === 'barovia_undercroft') buildUndercroft();
    else buildVillageSquare();
  }
  function spawnEncounters() {
    enemies = [];
    const dead = clearedEnemyIds[currentZoneId] || {};
    const add = (kind, wx, wy, r) => {
      const e = makeEnemy(kind, wx, wy, r);
      if (dead[e.id] && !(currentZoneId === 'barovia_undercroft' && kind === 'doru' && !storyFlags.doruDefeated)) return;
      if (kind === 'doru' && storyFlags.doruDefeated) return;
      enemies.push(e);
    };
    if (currentZoneId === 'village_square') {
      add('wolf', 7.4, 18.6, 1.2);
      add('wolf', 18.8, 18.2, 1.1);
      add('zombie', 6.2, 15.4, 0.9);
      add('zombie', 19.6, 16.8, 0.9);
    } else if (currentZoneId === 'burgomaster_mansion' && !storyFlags.mansionCleared) {
      add('direwolf', 8.4, 16.4, 1.2);
      add('direwolf', 15.6, 16.8, 1.1);
      add('spawn', 10.2, 15.2, 1.0);
      add('spawn', 13.8, 17.2, 1.0);
    } else if (currentZoneId === 'barovia_undercroft' && !storyFlags.doruDefeated) {
      add('doru', 9.2, 6.4, 1.3);
      add('bat', 6.4, 5.2, 1.4);
      add('bat', 12.2, 5.6, 1.3);
      add('rat', 7.1, 8.4, 0.8);
      add('rat', 11.4, 8.8, 0.8);
    }
    if (coopHost()) {
      const extra = extraEnemyCount(coopPartyCount());
      for (let i = 0; i < extra && enemies.length; i++) {
        const src = enemies[0];
        enemies.push(makeEnemy(src.kind === 'doru' ? 'bat' : src.kind, src.homeX + 0.8, src.homeY + 0.4, src.homeR));
      }
    }
    lastScaledPartyCount = coopPartyCount();
  }

  function isValidZoneId(zoneId) {
    return !!(zoneId && VALID_ZONES[zoneId]);
  }
  function armStairLock(frames) {
    stairLockT = Math.max(stairLockT, frames == null ? STAIR_LOCK_FRAMES : frames);
    interactQueued = false;
    attackQueued = false;
    skillQueued = null;
    if (global.Ravenloft) global.Ravenloft.stairInputLocked = stairLockT > 0;
  }
  function stairTravelBlocked() {
    return !!(transition || stairLockT > 0);
  }
  function takeStairs(toZone, spawn) {
    closeStairPrompt();
    if (!isValidZoneId(toZone) || toZone === currentZoneId || transition) return;
    armStairLock(STAIR_LOCK_FRAMES);
    beginTransition(toZone, spawn);
  }
  function beginTransition(toZone, spawn) {
    if (transition) return;
    if (!isValidZoneId(toZone)) return;
    if (coopGuest()) { global.Coop.send({ type: 'zone_change', zone: toZone }); return; }
    dialogue = null;
    transition = { t: 0, dur: 48, toZone, fromZone: currentZoneId, spawn: spawn || null, swapped: false, title: zoneLabel(toZone) };
    banner = null; inspect = null;
  }
  function placeAtSpawn(spawn, carry) {
    spawnPlayer(spawn.wx, spawn.wy, spawn.facingX, spawn.facingY, carry);
    const focus = isoToScreen(player.wx, player.wy);
    camX = focus.x - canvas.width / 2;
    camY = focus.y - canvas.height / 2 + 18;
  }
  function applyZone(nextId, carry, spawnOverride) {
    if (!isValidZoneId(nextId)) return;
    currentZoneId = nextId;
    buildMap(); spawnEncounters();
    bolts = []; sparks = []; floats = []; dust = []; skillFx = [];
    banner = null; inspect = null; dialogue = null;
    placeAtSpawn(spawnOverride || defaultSpawn(nextId), carry);
    transitionGrace = 46;
    armStairLock(STAIR_LOCK_FRAMES);
    closeStairPrompt();
    zoneTitle = { kicker: 'CHAPTER 2', name: zoneLabel(nextId), life: 110 };
    unlockZone(nextId);
    requestAutosave('zone');
    if (coopHost() && !applyingCoopZone) global.Coop.send({ type: 'zone_change', zone: currentZoneId });
  }
  function loadZone(zoneId, carry, showTitle) {
    currentZoneId = isValidZoneId(zoneId) ? zoneId : 'village_square';
    buildMap(); spawnEncounters();
    placeAtSpawn(defaultSpawn(currentZoneId), carry);
    transitionGrace = 36;
    zoneTitle = showTitle ? { kicker: 'CHAPTER 2', name: zoneLabel(currentZoneId), life: 110 } : null;
    unlockZone(currentZoneId);
  }
  function warpToZone(zoneId) {
    if (!running) return false;
    const def = global.RavenloftZones ? global.RavenloftZones.zone('2', zoneId) : null;
    if (!def) return false;
    if (def.id === currentZoneId) return true;
    if (coopGuest() && !applyingCoopZone) { global.Coop.send({ type: 'zone_change', zone: def.id }); return true; }
    loadZone(def.id, player ? carryState() : null, true);
    requestAutosave('zone');
    syncHtmlHud();
    if (coopHost() && !applyingCoopZone) global.Coop.send({ type: 'zone_change', zone: currentZoneId });
    return true;
  }
  function updateTransition() {
    if (!transition) return false;
    transition.t++;
    if (!transition.swapped && transition.t >= Math.floor(transition.dur / 2)) {
      applyZone(transition.toZone, carryState(), transition.spawn);
      transition.swapped = true;
    }
    if (transition.t >= transition.dur) transition = null;
    interactQueued = false; attackQueued = false; skillQueued = null;
    return true;
  }

  function near(wx, wy, d) { return Math.hypot(player.wx - wx, player.wy - wy) < d; }
  function startTalk(speaker, lines) {
    dialogue = { speaker: speaker, lines: lines, index: 0 };
    inspect = null;
  }
  function showCompleteCard() {
    completeShown = true;
    const el = document.getElementById('ch2Complete');
    if (el) el.hidden = false;
  }
  function hideCompleteCard() {
    completeShown = false;
    const el = document.getElementById('ch2Complete');
    if (el) el.hidden = true;
  }
  function onDoruDefeated() {
    if (storyFlags.doruDefeated) return;
    setFlag('doruDefeated', true);
    setFlag('chapter2Cleared', true);
    addItem("Morninglord's Silver Holy Symbol");
    addItem('Chapter 2: Village of Barovia Cleared');
    grantXp(80);
    banner = { text: 'Doru falls silent. Morninglord\'s Silver Holy Symbol is yours. Chapter 2: Village of Barovia is cleared. +80 XP.', life: 280 };
    showCompleteCard();
  }

  function inspectVillage() {
    if (near(6.6, 12.3, 1.35)) {
      inspect = 'Blood of the Vine Tavern. Inspect [E] or step through the doorway.';
      if (transitionGrace <= 0 && (near(6.6, 12.3, 1.05) || interactQueued)) {
        setFlag('inspectedTavernDoor', true);
        beginTransition('blood_of_the_vine', { wx: 9.45, wy: 12.15, facingX: 0, facingY: -1 });
      }
      return;
    }
    if (near(18.3, 12.6, 1.3)) {
      inspect = storyFlags.lootedBildrathCrate
        ? "Bildrath: Everything is ten times the price. Parriwimple nods like a loyal ox. The crate is empty."
        : "Bildrath Cantemir glowers: prices are ten times what they should be. Inspect [E] the supply crate.";
      if (interactQueued) {
        setFlag('inspectedBildrath', true);
        if (!storyFlags.lootedBildrathCrate) {
          setFlag('lootedBildrathCrate', true);
          addItem('Barovian Silvered Bolts');
          grantXp(15);
          banner = { text: 'The crate yields Barovian Silvered Bolts. Bildrath still wants ten times the coin. +15 XP.', life: 200 };
        } else banner = { text: inspect, life: 140 };
      }
      return;
    }
    if (near(8.5, 8.2, 1.3)) {
      inspect = storyFlags.lootedBlinskyDoll
        ? 'Mad Mary still weeps behind the shutters. Gertruda\'s doll is already in your pack.'
        : 'Mad Mary weeps behind barred shutters. Inspect [E] the sill for a clue about Gertruda.';
      if (interactQueued) {
        setFlag('inspectedMadMary', true);
        if (!storyFlags.lootedBlinskyDoll) {
          setFlag('lootedBlinskyDoll', true);
          addItem('Blinsky Toy Doll');
          grantXp(15);
          banner = { text: 'A painted Blinsky doll sits on the sill. Gertruda is gone. The doll is added to Inventory. +15 XP.', life: 210 };
        } else banner = { text: inspect, life: 140 };
      }
      return;
    }
    if (near(15.3, 15.7, 1.3)) {
      inspect = storyFlags.refusedDreamPastry
        ? 'Morgantha smiles with too many teeth. The Dream Pastry Wrapper is already in your pack.'
        : 'Morgantha offers warm Dream Pastries. Inspect [E] to refuse the gift.';
      if (interactQueued) {
        setFlag('inspectedMorgantha', true);
        if (!storyFlags.refusedDreamPastry) {
          setFlag('refusedDreamPastry', true);
          addItem('Dream Pastry Wrapper');
          grantXp(20);
          banner = { text: 'You refuse the pastry. Morgantha\'s smile does not reach her eyes. Dream Pastry Wrapper added. +20 XP.', life: 210 };
        } else banner = { text: inspect, life: 140 };
      }
      return;
    }
    if (near(20.4, 13.5, 1.35)) {
      inspect = "East Road to the Burgomaster's Mansion.";
      if (transitionGrace <= 0 && (near(20.4, 13.5, 1.05) || interactQueued)) beginTransition('burgomaster_mansion');
      return;
    }
    if (near(12.5, 5.4, 1.35)) {
      inspect = 'North Lane climbs toward the Church of Barovia.';
      if (transitionGrace <= 0 && (near(12.5, 5.4, 1.05) || interactQueued)) beginTransition('barovia_church');
      return;
    }
    if (near(5.2, 16.6, 1.3)) {
      inspect = 'West Signpost: Svalich Road / Chapter Select. Inspect [E] to leave the village.';
      if (interactQueued) {
        setFlag('inspectedWestSign', true);
        if (global.Ravenloft && Ravenloft.enterSelect) Ravenloft.enterSelect();
      }
    }
  }
  function inspectTavern() {
    if (near(9.5, 14.85, 1.25)) {
      inspect = 'Doorway back to the Village Square.';
      if (transitionGrace <= 0 && (near(9.5, 14.85, 0.72) || interactQueued)) beginTransition('village_square', { wx: 7.2, wy: 12.6, facingX: 1, facingY: 0 });
      return;
    }
    if (near(7.4, 9.4, 1.25)) {
      inspect = 'Ismark Kolyanovich waits in a black cloak and wolf-pelt hood. Inspect [E] to speak.';
      if (interactQueued) {
        setFlag('metIsmarkTavern', true);
        startTalk('Ismark', [
          'My father, the burgomaster, is dead. The house is under siege.',
          'Help me bury him, and escort my sister Ireena somewhere the Devil cannot reach.'
        ]);
      }
      return;
    }
    if (near(13.5, 7.3, 1.2)) {
      inspect = 'Arik Lorensk, hollow-eyed, tends the bar. Inspect [E] for Purple Grapemash No. 3.';
      if (interactQueued) {
        setFlag('metArik', true);
        const gained = healActive(6);
        setFlag('drankGrapemash', true);
        banner = { text: gained ? 'Arik slides over Purple Grapemash No. 3. You recover ' + gained + ' HP.' : 'Arik pours Purple Grapemash No. 3. You are already hale.', life: 170 };
      }
      return;
    }
    if (near(5.0, 5.8, 1.45)) {
      inspect = 'Alenka, Mirabel, and Sorvia watch the hearth. Inspect [E] to speak.';
      if (interactQueued) {
        setFlag('metVistani', true);
        startTalk('Alenka', ['The Blood of the Vine is ours to keep.', 'Drink, rest, and do not ask what the pies are made of.']);
      }
      return;
    }
    if (near(8.6, 8.1, 1.15)) {
      inspect = storyFlags.lootedSealedLetter ? "The burgomaster's sealed letter is already in your pack." : "A sealed letter from the burgomaster rests on the table. Inspect [E] to take it.";
      if (interactQueued && !storyFlags.lootedSealedLetter) {
        setFlag('lootedSealedLetter', true);
        addItem("Burgomaster's Sealed Letter");
        grantXp(15);
        banner = { text: "You take the Burgomaster's Sealed Letter. +15 XP.", life: 180 };
      } else if (interactQueued) banner = { text: inspect, life: 130 };
    }
  }
  function inspectMansion() {
    if (near(11.5, 16.8, 1.4) || (player.wy >= 18.4 && player.wx >= 9 && player.wx <= 14)) {
      inspect = 'The courtyard gate leads back to the Village Square.';
      if (transitionGrace <= 0 && (player.wy >= 18.6 || interactQueued) && player.wx >= 9 && player.wx <= 14.2) {
        beginTransition('village_square', { wx: 19.6, wy: 13.6, facingX: -1, facingY: 0 });
      }
      return;
    }
    if (near(12.6, 8.1, 1.25)) {
      inspect = 'Ireena Kolyana stands vigil beside her father. Inspect [E] to speak.';
      if (interactQueued) {
        setFlag('inspectedIreena', true);
        startTalk('Ireena', ['They come every night. Wolves, and worse.', 'If you can hold the house, we can bury my father with what dignity Barovia still allows.']);
      }
      return;
    }
    if (near(11.5, 7.2, 1.25)) {
      inspect = storyFlags.mansionCleared
        ? "Kolyan Indirovich's coffin rests in the parlor. The Funeral Sigil can open the church rite."
        : "Kolyan Indirovich's coffin. Claw marks score the lid. Defend the mansion first.";
      if (interactQueued) { setFlag('inspectedKolyanCoffin', true); banner = { text: inspect, life: 150 }; }
    }
  }
  function inspectChurch() {
    if (near(10.5, 16.6, 1.4) || player.wy >= 18.5) {
      inspect = 'The path south returns to the Village Square.';
      if (transitionGrace <= 0 && player.wy >= 18.7) beginTransition('village_square', { wx: 12.5, wy: 6.2, facingX: 0, facingY: 1 });
      return;
    }
    if (near(14.4, 5.4, 1.35)) {
      inspect = 'Undercroft Staircase — Press Inspect [E] to take stairs';
      if (interactQueued && !stairTravelBlocked()) openStairPrompt('church');
      return;
    }
    if (near(10.5, 5.6, 1.25)) {
      inspect = 'Father Donavich prays in anguish. Inspect [E] to speak.';
      if (interactQueued) {
        setFlag('metDonavich', true);
        if (inventory.indexOf("Kolyan's Funeral Sigil") >= 0 && !storyFlags.burialRiteDone) {
          setFlag('burialRiteDone', true);
          grantXp(25);
          startTalk('Donavich', ['The Morninglord hears you. Kolyan may be laid to rest.', 'But my son... Doru is below. He cries that he is starving.']);
          banner = { text: 'The burial rite is spoken. +25 XP. Something answers from the undercroft.', life: 200 };
        } else {
          startTalk('Donavich', ['Please... do not go below.', 'My son Doru is not my son anymore.']);
        }
      }
      return;
    }
    if (near(10.5, 4.6, 1.2)) {
      inspect = 'The Morninglord altar is cracked, but a candle still burns.';
      if (interactQueued) banner = { text: inspect, life: 130 };
    }
  }
  function inspectUndercroft() {
    if (near(8.4, 11.5, 1.35)) {
      inspect = 'Church Staircase — Press Inspect [E] to take stairs';
      if (interactQueued && !stairTravelBlocked()) openStairPrompt('undercroft');
      return;
    }
    if (!storyFlags.heardDoruCry) {
      setFlag('heardDoruCry', true);
      banner = { text: '"Father, I\'m starving!" The cry echoes off the dirt walls.', life: 200 };
    }
  }
  function updateInspect() {
    inspect = null;
    if (transitionGrace > 0) transitionGrace--;
    if (stairLockT > 0) {
      stairLockT--;
      interactQueued = false;
      if (global.Ravenloft) global.Ravenloft.stairInputLocked = stairLockT > 0;
    }
    if (zoneTitle) { zoneTitle.life--; if (zoneTitle.life <= 0) zoneTitle = null; }
    if (dialogue) {
      if (interactQueued) {
        dialogue.index++;
        if (dialogue.index >= dialogue.lines.length) dialogue = null;
      }
      interactQueued = false;
      return;
    }
    if (currentZoneId === 'village_square') inspectVillage();
    else if (currentZoneId === 'blood_of_the_vine') inspectTavern();
    else if (currentZoneId === 'burgomaster_mansion') inspectMansion();
    else if (currentZoneId === 'barovia_church') inspectChurch();
    else inspectUndercroft();
    interactQueued = false;
    if (banner) { banner.life--; if (banner.life <= 0) banner = null; }
  }

  function renderStairPrompt() {
    const overlay = document.getElementById('stairOverlay');
    const title = document.getElementById('stairModalTitle');
    const note = document.getElementById('stairModalNote');
    const actions = document.getElementById('stairModalActions');
    if (!overlay || !actions) return;
    if (!stairPrompt) { overlay.hidden = true; actions.innerHTML = ''; return; }
    overlay.hidden = false;
    if (title) title.textContent = stairPrompt.title;
    if (note) note.textContent = stairPrompt.note;
    actions.innerHTML = '';
    stairPrompt.options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = (i + 1) + '. ' + opt.label;
      btn.classList.toggle('active', i === stairPromptIndex);
      btn.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); });
      btn.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); chooseStairOption(i); });
      actions.appendChild(btn);
    });
  }
  function openStairPrompt(kind) {
    if (stairTravelBlocked()) return;
    if (kind === 'church') {
      setFlag('inspectedChurchStair', true);
      stairPrompt = {
        title: 'Church Staircase · Nave',
        note: 'Cold air rises from the undercroft. Walking past the stair will not change floors.',
        options: [
          { label: 'Go Down to Undercroft', run: function () { takeStairs('barovia_undercroft', { wx: 8.45, wy: 10.35, facingX: 0, facingY: -1 }); } },
          { label: 'Stay in the Church', stay: true }
        ]
      };
    } else {
      setFlag('inspectedUndercroftStair', true);
      stairPrompt = {
        title: 'Undercroft Staircase · Cellar',
        note: 'The stepped stair climbs back to the church nave.',
        options: [
          { label: 'Go Up to Church', run: function () { takeStairs('barovia_church', { wx: 13.55, wy: 6.35, facingX: -1, facingY: 0 }); } },
          { label: 'Stay in the Undercroft', stay: true }
        ]
      };
    }
    stairPromptIndex = 0;
    interactQueued = false;
    if (global.Ravenloft) global.Ravenloft.stairModalOpen = true;
    renderStairPrompt();
  }
  function closeStairPrompt() {
    stairPrompt = null; stairPromptIndex = 0;
    if (global.Ravenloft) global.Ravenloft.stairModalOpen = false;
    renderStairPrompt();
  }
  function chooseStairOption(index) {
    if (!stairPrompt || !stairPrompt.options[index]) return;
    if (stairLockT > 0 || transition) { closeStairPrompt(); return; }
    const opt = stairPrompt.options[index];
    closeStairPrompt();
    armStairLock(STAIR_LOCK_FRAMES);
    if (opt.run) opt.run();
  }
  function handleStairKey(e) {
    if (!stairPrompt) return;
    if (e.key === 'Escape') { e.preventDefault(); closeStairPrompt(); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); stairPromptIndex = (stairPromptIndex + 1) % stairPrompt.options.length; renderStairPrompt(); return; }
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); stairPromptIndex = (stairPromptIndex + stairPrompt.options.length - 1) % stairPrompt.options.length; renderStairPrompt(); return; }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); chooseStairOption(stairPromptIndex); return; }
    const num = Number(e.key);
    if (num >= 1 && num <= stairPrompt.options.length) { e.preventDefault(); chooseStairOption(num - 1); }
  }

  function readMove() {
    let mx = 0, my = 0;
    if (keys['arrowleft'] || keys['a']) mx -= 1;
    if (keys['arrowright'] || keys['d']) mx += 1;
    if (keys['arrowup'] || keys['w']) my -= 1;
    if (keys['arrowdown'] || keys['s']) my += 1;
    return { dx: mx + my, dy: -mx + my };
  }
  function coopRemotesInZone() {
    if (!coopOn()) return [];
    return global.Coop.remoteList().filter(r => r && r.wx != null && (!r.zone || r.zone === currentZoneId));
  }
  function tickCoop() {
    if (!coopOn()) return;
    syncPartyScale();
    global.Coop.tickRemotes();
    global.Coop.maybeSendState();
    if (coopHost()) {
      const now = Date.now();
      if (now - lastEnemySync >= 80) {
        lastEnemySync = now;
        global.Coop.send({ type: 'enemies_sync', zone: currentZoneId, enemies: enemies.map(e => ({ id: e.id, kind: e.kind, wx: e.wx, wy: e.wy, hp: e.hp, maxHp: e.maxHp, dead: !!e.dead })) });
      }
    }
  }
  function syncPartyScale() {
    if (!running) return;
    const next = coopPartyCount();
    if (next === lastScaledPartyCount) return;
    enemies.forEach(e => {
      const base = e.baseMaxHp || baseEnemyHp(e.kind);
      const newMax = Math.max(1, Math.round(base * coopHpMultiplier(next)));
      const ratio = e.maxHp > 0 ? e.hp / e.maxHp : 1;
      e.maxHp = newMax;
      e.hp = e.dead ? 0 : Math.max(1, Math.min(newMax, Math.round(newMax * ratio)));
    });
    lastScaledPartyCount = next;
  }

  function update() {
    if (!running || !player) return;
    if (global.Ravenloft && (global.Ravenloft.patchNotesOpen || global.Ravenloft.saveModalOpen || global.Ravenloft.coopModalOpen || global.Ravenloft.inventoryModalOpen || global.Ravenloft.stairModalOpen)) {
      tick++; return;
    }
    tick++;
    currentChar();
    persistActiveProgression();
    if (player && lastSavedChar && player.kind !== lastSavedChar) requestAutosave('character');
    if (player) lastSavedChar = player.kind;
    if (player.flashT > 0) player.flashT--;
    if (player.invulnT > 0) player.invulnT--;
    if (stormFlash > 0) stormFlash--;
    updatePlayerBuffs();
    if (updateTransition()) {
      const focusT = isoToScreen(player.wx, player.wy);
      camX += ((focusT.x - canvas.width / 2) - camX) * 0.12;
      camY += ((focusT.y - canvas.height / 2 + 8) - camY) * 0.12;
      return;
    }
    if (player.downed) {
      player.downT--; player.attacking = false;
      if (player.downT <= 0) {
        const sp = defaultSpawn(currentZoneId);
        player.downed = false; player.hp = player.maxHp; player.wx = sp.wx; player.wy = sp.wy; player.invulnT = 40;
        requestAutosave('hp');
      }
    } else {
      if (attackQueued) tryAttack();
      attackQueued = false;
      if (skillQueued) trySkill(skillQueued);
      skillQueued = null;
      const mv = dialogue ? { dx: 0, dy: 0 } : readMove();
      player.moving = false;
      if ((mv.dx || mv.dy) && !player.attacking) {
        const len = Math.hypot(mv.dx, mv.dy) || 1;
        player.facingX = mv.dx / len; player.facingY = mv.dy / len;
        syncFacingSprite();
        trySlide(player, (mv.dx / len) * moveSpeed(), (mv.dy / len) * moveSpeed(), PLAYER_R);
        player.moving = true; player.walkT++;
        if (player.walkT % 10 === 0) { const s = isoToScreen(player.wx, player.wy); spawnDust(s.x - camX, s.y - camY); }
      }
      if (player.hurtT > 0) { trySlide(player, player.knockX, player.knockY, PLAYER_R); player.knockX *= 0.8; player.knockY *= 0.8; player.hurtT--; }
      updateAttack();
    }
    updateEnemies();
    updateBolts();
    updateInspect();
    tickCoop();
    const focus = isoToScreen(player.wx, player.wy);
    camX += ((focus.x - canvas.width / 2) - camX) * 0.12;
    camY += ((focus.y - canvas.height / 2 + 8) - camY) * 0.12;
    fog.forEach(f => { f.x += f.vx; if (f.x > canvas.width + 80) f.x = -80; });
    sparks.forEach(s => { s.x += s.vx; s.y += s.vy; s.life--; });
    sparks = sparks.filter(s => s.life > 0);
    floats.forEach(f => { f.y -= 0.7; f.life--; });
    floats = floats.filter(f => f.life > 0);
    dust.forEach(d => { d.life--; });
    dust = dust.filter(d => d.life > 0);
    skillFx.forEach(fx => { fx.life--; });
    skillFx = skillFx.filter(fx => fx.life > 0);
  }

  function drawDiamond(c, r, fill, stroke) {
    const p = isoToScreen(c, r);
    const x = p.x - camX, y = p.y - camY;
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + TILE_W / 2, y + TILE_H / 2); ctx.lineTo(x, y + TILE_H); ctx.lineTo(x - TILE_W / 2, y + TILE_H / 2);
    ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    ctx.strokeStyle = stroke || 'rgba(0,0,0,0.18)'; ctx.stroke();
  }
  function tileColor(c, r) {
    const t = tileAt(c, r);
    if (t === 2) return '#2a2428';
    if (t === 1 && currentZoneId === 'barovia_undercroft') return hash(c, r) > 0.5 ? '#3a3024' : '#32281e';
    if (t === 5) return hash(c, r) > 0.5 ? '#3a3024' : '#32281e';
    if (t === 4) return hash(c, r) > 0.5 ? '#1c241c' : '#182018';
    if (t === 1) return currentZoneId === 'village_square' ? (hash(c, r) > 0.5 ? '#3a3a42' : '#32323a') : (hash(c, r) > 0.5 ? '#3a2c24' : '#32261e');
    if (t === 3) return hash(c, r) > 0.5 ? '#2a2c28' : '#242622';
    return '#141218';
  }
  function drawTiles() {
    for (let r = -8; r < MAP_H + 8; r++) {
      for (let c = -8; c < MAP_W + 8; c++) {
        const p = isoToScreen(c, r);
        const x = p.x - camX, y = p.y - camY;
        if (x < -TILE_W || x > canvas.width + TILE_W || y < -TILE_H || y > canvas.height + 80) continue;
        if (c < 0 || r < 0 || c >= MAP_W || r >= MAP_H) {
          drawDiamond(c, r, isInterior() ? '#0c0a0c' : '#141612');
          continue;
        }
        drawDiamond(c, r, tileColor(c, r), isWall(c, r) ? 'rgba(10,12,16,0.7)' : 'rgba(0,0,0,0.18)');
        if (tileAt(c, r) === 1 && currentZoneId === 'village_square') {
          ctx.strokeStyle = 'rgba(18,18,22,0.5)';
          ctx.beginPath(); ctx.moveTo(x - 10, y + 16); ctx.lineTo(x + 8, y + 16); ctx.stroke();
        }
      }
    }
  }
  function drawWalls() {
    if (!isInterior()) return;
    for (let r = 0; r < MAP_H; r++) {
      for (let c = 0; c < MAP_W; c++) {
        if (!isWall(c, r)) continue;
        const p = isoToScreen(c + 0.5, r + 0.5);
        const x = Math.round(p.x - camX), y = Math.round(p.y - camY + TILE_H / 2);
        const h = wallHeight(c, r);
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.fillRect(x - 16, y - 2, 32, 6);
        ctx.fillStyle = '#3a3034';
        ctx.fillRect(x - 16, y - h, 32, h);
        ctx.fillStyle = '#5a4a48';
        ctx.fillRect(x - 16, y - h, 32, 3);
        ctx.fillStyle = '#241c20';
        ctx.fillRect(x - 16, y - 4, 32, 4);
      }
    }
  }
  function drawLabel(x, y, text, color) {
    ctx.font = '10px monospace';
    const tw = ctx.measureText(text).width;
    ctx.fillStyle = 'rgba(10,10,18,0.72)';
    ctx.fillRect(x - tw / 2 - 3, y - 12, tw + 6, 12);
    ctx.fillStyle = color || '#ffe9a0';
    ctx.fillText(text, x - tw / 2, y - 3);
  }
  function drawProp(p) {
    const s = isoToScreen(p.wx, p.wy);
    const x = Math.round(s.x - camX), y = Math.round(s.y - camY + TILE_H / 2);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(x, y, 14, 4, 0, 0, Math.PI * 2); ctx.fill();
    if (p.kind === 'castle') {
      ctx.fillStyle = '#121018';
      ctx.fillRect(x - 28, y - 78, 18, 70);
      ctx.fillRect(x + 10, y - 86, 20, 78);
      ctx.fillRect(x - 8, y - 98, 16, 90);
      ctx.fillStyle = '#c9a227';
      ctx.fillRect(x - 2, y - 70, 4, 6);
      drawLabel(x, y - 104, 'CASTLE RAVENLOFT', '#c8bdd0');
    } else if (p.kind === 'tavern' || p.kind === 'shop' || p.kind === 'mary') {
      ctx.fillStyle = p.kind === 'mary' ? '#2a2228' : '#3a2a22';
      ctx.fillRect(x - 28, y - 46, 56, 42);
      ctx.fillStyle = '#1a1014';
      ctx.fillRect(x - 10, y - 22, 18, 22);
      ctx.fillStyle = '#6a2030';
      ctx.fillRect(x - 22, y - 38, 12, 10);
      ctx.fillRect(x + 10, y - 38, 12, 10);
      if (p.label) drawLabel(x, y - 52, p.label, '#ffe9a0');
      if (p.kind === 'mary') drawLabel(x, y - 52, 'MAD MARY', '#e8d8f0');
    } else if (p.kind === 'cart') {
      ctx.fillStyle = '#5a3a22';
      ctx.fillRect(x - 18, y - 18, 36, 14);
      ctx.fillStyle = '#c9a227';
      ctx.fillRect(x - 14, y - 26, 28, 8);
      ctx.fillStyle = '#2a2018';
      ctx.beginPath(); ctx.arc(x - 10, y - 2, 5, 0, Math.PI * 2); ctx.arc(x + 10, y - 2, 5, 0, Math.PI * 2); ctx.fill();
      drawLabel(x, y - 32, 'DREAM PASTRIES', '#f0d0a0');
    } else if (p.kind === 'sign') {
      ctx.fillStyle = '#4a3420'; ctx.fillRect(x - 3, y - 36, 6, 36);
      ctx.fillStyle = '#6a5234'; ctx.fillRect(x - 34, y - 50, 68, 22);
      ctx.fillStyle = '#fff4c8'; ctx.font = '9px monospace';
      ctx.fillText('← SVALICH', x - 26, y - 38);
      ctx.fillText('CHAPTERS', x - 24, y - 28);
    } else if (p.kind === 'lantern') {
      const flick = 0.65 + 0.35 * Math.sin((tick + (p.flicker || 0)) / 6);
      ctx.fillStyle = '#3a3a44'; ctx.fillRect(x - 2, y - 42, 4, 42);
      ctx.fillStyle = flick > 0.8 ? '#ffe08a' : '#e0a040'; ctx.fillRect(x - 5, y - 48, 10, 8);
    } else if (p.kind === 'crate' || p.kind === 'letter' || p.kind === 'bones') {
      ctx.fillStyle = p.kind === 'letter' ? '#d8c8a0' : '#6a4a28';
      ctx.fillRect(x - 8, y - 12, 16, 12);
    } else if (p.kind === 'hearth') {
      ctx.fillStyle = '#3a2420'; ctx.fillRect(x - 16, y - 28, 32, 26);
      ctx.fillStyle = Math.floor(tick / 6) % 2 ? '#e07030' : '#c05020'; ctx.fillRect(x - 8, y - 16, 16, 12);
    } else if (p.kind === 'bar' || p.kind === 'table' || p.kind === 'pew' || p.kind === 'barricade') {
      ctx.fillStyle = '#4a3424'; ctx.fillRect(x - 16, y - 14, 32, 12);
    } else if (p.kind === 'coffin') {
      ctx.fillStyle = '#3a2418'; ctx.fillRect(x - 18, y - 16, 36, 14);
      ctx.fillStyle = '#c9a227'; ctx.fillRect(x - 4, y - 12, 8, 6);
      drawLabel(x, y - 22, 'KOLYAN', '#e8d8c0');
    } else if (p.kind === 'altar') {
      ctx.fillStyle = '#5a5048'; ctx.fillRect(x - 16, y - 18, 32, 16);
      ctx.fillStyle = '#ffe08a'; ctx.fillRect(x - 2, y - 28, 4, 10);
    } else if (p.kind === 'grave') {
      ctx.fillStyle = '#4a4a52'; ctx.fillRect(x - 6, y - 18, 12, 16);
    } else if (p.kind === 'stair') {
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.beginPath(); ctx.ellipse(x, y + 2, 20, 7, 0, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i % 2 ? '#5a5048' : '#6a6054';
        ctx.fillRect(x - 16 + i, y - 6 - i * 5, 28 - i * 2, 5);
      }
      ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x - 18, y - 4); ctx.lineTo(x - 12, y - 28); ctx.moveTo(x + 16, y - 4); ctx.lineTo(x + 10, y - 28); ctx.stroke();
      drawLabel(x, y - 34, p.badge || 'STAIRS', '#ffe9a0');
    }
  }
  function drawNpc(n) {
    const s = isoToScreen(n.wx, n.wy);
    const x = Math.round(s.x - camX), y = Math.round(s.y - camY + TILE_H / 2);
    const bob = (Math.floor(tick / 18) % 2) ? -1 : 0;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(x, y, 10, 3, 0, 0, Math.PI * 2); ctx.fill();
    const cloak = n.kind === 'ismarknpc' || n.kind === 'morgantha' || n.kind === 'donavich';
    ctx.fillStyle = n.kind === 'ireena' ? '#6a3040' : (cloak ? '#1a1420' : '#3a3040');
    ctx.fillRect(x - 7, y - 26 + bob, 14, 18);
    ctx.fillStyle = '#e8d0c0';
    ctx.fillRect(x - 5, y - 36 + bob, 10, 10);
    if (n.kind === 'ismarknpc') {
      ctx.fillStyle = '#2a2018';
      ctx.fillRect(x - 7, y - 40 + bob, 14, 6);
    }
    if (n.kind === 'donavich') {
      ctx.fillStyle = '#d8d0c0';
      ctx.fillRect(x - 6, y - 28 + bob, 12, 4);
    }
    drawLabel(x, y - 46, n.name, '#e8d8f0');
  }
  function drawEnemy(e) {
    const s = isoToScreen(e.wx, e.wy);
    const x = Math.round(s.x - camX), y = Math.round(s.y - camY + TILE_H / 2);
    const face = (e.facingX - e.facingY) >= 0 ? 1 : -1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(face, 1);
    if (e.flashT > 0) ctx.filter = 'brightness(6) saturate(0)';
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(0, 0, e.kind === 'doru' ? 16 : 12, 4, 0, 0, Math.PI * 2); ctx.fill();
    if (e.kind === 'wolf' || e.kind === 'direwolf') {
      ctx.fillStyle = e.kind === 'direwolf' ? '#2a2420' : '#3a342c';
      ctx.fillRect(-12, -12, 20, 10); ctx.fillRect(6, -16, 10, 8);
      ctx.fillStyle = '#c04040'; ctx.fillRect(12, -14, 2, 2);
    } else if (e.kind === 'zombie') {
      ctx.fillStyle = '#4a5840'; ctx.fillRect(-7, -24, 14, 16); ctx.fillRect(-5, -32, 10, 8);
      ctx.fillStyle = '#d8c8a0'; ctx.fillRect(-3, -29, 2, 2); ctx.fillRect(2, -29, 2, 2);
    } else if (e.kind === 'spawn' || e.kind === 'doru') {
      ctx.fillStyle = e.kind === 'doru' ? '#3a2030' : '#2a2038';
      ctx.fillRect(-8, -28, 16, 20); ctx.fillRect(-6, -36, 12, 10);
      ctx.fillStyle = '#ff4060'; ctx.fillRect(-3, -33, 2, 2); ctx.fillRect(2, -33, 2, 2);
      if (e.kind === 'doru') drawLabel(0, -42, 'DORU', '#ffb0c0');
    } else {
      ctx.fillStyle = e.kind === 'bat' ? '#2a2030' : '#3a3028';
      ctx.fillRect(-8, -10, 14, 7);
      if (e.kind === 'bat') { ctx.fillRect(-12, -12, 5, 3); ctx.fillRect(6, -12, 5, 3); }
    }
    ctx.restore();
    if (e.showHpT > 0 && !e.dead) {
      ctx.fillStyle = '#1a1010'; ctx.fillRect(x - 12, y - 40, 24, 3);
      ctx.fillStyle = '#3ecf6a'; ctx.fillRect(x - 12, y - 40, 24 * (e.hp / e.maxHp), 3);
    }
  }
  function drawPlayer() {
    const spec = player.attacking ? ATTACKS[player.kind] : null;
    const sheet = player.attacking ? sheets[player.kind + 'Attack'] : sheets[player.kind];
    if (!sheet || !sheet.complete || !sheet.naturalWidth) return;
    const s = isoToScreen(player.wx, player.wy);
    const x = Math.round(s.x - camX), y = Math.round(s.y - camY + TILE_H / 2);
    const frame = player.attacking ? player.attackFrame : (player.moving ? WALK_CYCLE[Math.floor(player.walkT / 7) % 4] : 0);
    const cellW = player.attacking ? spec.cellW : (player.cellW || 128);
    const dw = Math.round(cellW * SCALE), dh = DISPLAY_H, foot = FOOT_ROW * SCALE;
    const bob = player.attacking ? 0 : (player.moving ? ((Math.floor(player.walkT / 7) % 2) ? -3 : 0) : ((Math.floor(tick / 22) % 2) ? -1 : 0));
    const anchorX = player.attacking ? spec.anchorX : cellW / 2;
    let alpha = 1;
    if (player.invulnT > 0 && player.flashT <= 0 && Math.floor(tick / 3) % 2 === 0) alpha *= 0.45;
    if (player.downed) alpha *= 0.55;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath(); ctx.ellipse(x, y - 1, Math.max(12, player.w * 0.42), 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.translate(x, y);
    ctx.scale(player.facing || 1, 1);
    if (player.flashT > 0) ctx.filter = 'brightness(6) saturate(0)';
    ctx.drawImage(sheet, frame * cellW, 0, cellW, CELL_H, Math.round(-anchorX * SCALE), Math.round(-foot + bob), dw, dh);
    ctx.restore();
  }
  function drawRemote(r) {
    const kind = r.char || r.kind;
    const sheet = sheets[kind];
    if (!sheet || !sheet.complete) return;
    const wx = r.rx != null ? r.rx : r.wx, wy = r.ry != null ? r.ry : r.wy;
    const s = isoToScreen(wx, wy);
    const x = Math.round(s.x - camX), y = Math.round(s.y - camY + TILE_H / 2);
    const data = charData.find(c => c.kind === kind) || charData[0];
    ctx.drawImage(sheet, 0, 0, data.cellW, CELL_H, x - Math.round(data.cellW * SCALE / 2), y - DISPLAY_H, Math.round(data.cellW * SCALE), DISPLAY_H);
  }
  function drawBolts() {
    bolts.forEach(b => {
      const s = isoToScreen(b.wx, b.wy);
      ctx.fillStyle = b.core || '#fff4c0';
      ctx.fillRect(Math.round(s.x - camX) - 2, Math.round(s.y - camY) - 2, 4, 4);
    });
  }
  function syncHtmlHud() {
    const hud = document.getElementById('ch1Hud');
    if (!hud || !player) return;
    const c = currentChar();
    const spec = ATTACKS[player.kind];
    const portrait = document.getElementById('ch1Portrait');
    if (portrait && c && c.img && c.img.src) portrait.src = c.img.src;
    document.getElementById('ch1Name').textContent = player.name;
    document.getElementById('ch1Status').textContent = player.downed ? 'DOWNED' : 'LV ' + player.level;
    const zoneEl = document.getElementById('ch1Zone');
    if (zoneEl) zoneEl.textContent = 'Ch. 2 · ' + zoneLabel();
    document.getElementById('ch1HpFill').style.width = Math.max(0, (player.hp / player.maxHp) * 100) + '%';
    document.getElementById('ch1HpText').textContent = player.hp + '/' + player.maxHp;
    const xpNeed = player.xpToNext || XP_TO_LEVEL;
    document.getElementById('ch1XpFill').style.width = Math.max(0, (player.xp / xpNeed) * 100) + '%';
    document.getElementById('ch1XpText').textContent = player.xp + ' / ' + xpNeed + ' XP';
    const atkEl = document.getElementById('ch1Atk');
    if (atkEl) atkEl.textContent = 'ATK ' + (player.atk || DEFAULT_ATK);
    document.getElementById('ch1Attack').textContent = spec.label;
    syncSkillButtons();
    const bannerEl = document.getElementById('ch1Banner');
    const dialogueEl = document.getElementById('ch1Dialogue');
    const titleEl = document.getElementById('ch1ZoneTitle');
    if (dialogueEl) {
      if (dialogue) {
        dialogueEl.hidden = false;
        document.getElementById('ch1Speaker').textContent = dialogue.speaker;
        document.getElementById('ch1Line').textContent = dialogue.lines[dialogue.index];
      } else dialogueEl.hidden = true;
    }
    if (bannerEl) {
      if (dialogue) bannerEl.hidden = true;
      else if (banner) { bannerEl.hidden = false; bannerEl.textContent = banner.text; }
      else if (inspect) { bannerEl.hidden = false; bannerEl.textContent = inspect; }
      else bannerEl.hidden = true;
    }
    if (titleEl) {
      const showTitle = zoneTitle || (transition && transition.t > 10);
      if (showTitle) {
        titleEl.hidden = false;
        titleEl.querySelector('.zoneKicker').textContent = 'CHAPTER 2';
        titleEl.querySelector('.zoneName').textContent = zoneTitle ? zoneTitle.name : transition.title;
      } else titleEl.hidden = true;
    }
    if (global.RavenloftInventory && RavenloftInventory.sync) RavenloftInventory.sync();
  }
  function draw() {
    if (!running || !player) return;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = isInterior() ? '#0c080a' : '#0c0c12';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (!isInterior()) {
      ctx.fillStyle = '#121018';
      ctx.fillRect(0, 0, canvas.width, 78);
      ctx.fillStyle = '#0c0a12';
      ctx.beginPath();
      ctx.moveTo(canvas.width * 0.58, 62);
      ctx.lineTo(canvas.width * 0.66, 28);
      ctx.lineTo(canvas.width * 0.70, 48);
      ctx.lineTo(canvas.width * 0.76, 18);
      ctx.lineTo(canvas.width * 0.82, 52);
      ctx.lineTo(canvas.width * 0.90, 64);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#16121c';
      ctx.fillRect(canvas.width * 0.74, 22, 10, 28);
      ctx.fillStyle = '#c9a227';
      ctx.fillRect(canvas.width * 0.765, 34, 3, 5);
      ctx.font = '9px monospace';
      ctx.fillStyle = '#8a8070';
      ctx.fillText('CASTLE RAVENLOFT', canvas.width * 0.60, 74);
    }
    drawTiles();
    const drawables = [];
    props.forEach(p => drawables.push({ sort: p.sort || (p.wx + p.wy), type: 'prop', ref: p }));
    enemies.forEach(e => { if (!(e.dead && e.dissolveT > 28)) drawables.push({ sort: e.wx + e.wy, type: 'enemy', ref: e }); });
    npcs.forEach(n => drawables.push({ sort: n.wx + n.wy, type: 'npc', ref: n }));
    drawables.push({ sort: player.wx + player.wy, type: 'player' });
    coopRemotesInZone().forEach(r => drawables.push({ sort: (r.rx != null ? r.rx : r.wx) + (r.ry != null ? r.ry : r.wy), type: 'remote', ref: r }));
    drawables.sort((a, b) => a.sort - b.sort);
    drawables.forEach(d => {
      if (d.type === 'prop') drawProp(d.ref);
      else if (d.type === 'enemy') { ctx.save(); if (d.ref.dead) ctx.globalAlpha = Math.max(0, 1 - d.ref.dissolveT / 28); drawEnemy(d.ref); ctx.restore(); }
      else if (d.type === 'npc') drawNpc(d.ref);
      else if (d.type === 'remote') drawRemote(d.ref);
      else drawPlayer();
    });
    drawWalls();
    drawBolts();
    fog.forEach(f => {
      ctx.fillStyle = f.color;
      ctx.beginPath(); ctx.ellipse(f.x, f.y, f.rx, f.ry, 0, 0, Math.PI * 2); ctx.fill();
    });
    if (stormFlash > 0) { ctx.fillStyle = 'rgba(200,220,255,0.18)'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
    if (transition) {
      const mid = transition.dur / 2;
      const alpha = transition.t < mid ? transition.t / mid : 1 - (transition.t - mid) / mid;
      ctx.fillStyle = 'rgba(6, 4, 10,' + Math.max(0, Math.min(1, alpha)) + ')';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    syncHtmlHud();
  }

  function start(opts) {
    canvas = document.getElementById('game');
    ctx = canvas.getContext('2d');
    canvas.width = 800; canvas.height = 480;
    ctx.imageSmoothingEnabled = false;
    transition = null; dialogue = null; zoneTitle = null;
    stairLockT = 0;
    if (global.Ravenloft) global.Ravenloft.stairInputLocked = false;
    storyFlags = cloneFlags(null);
    inventory = [];
    unlockedZones = ['village_square'];
    clearedEnemyIds = {};
    hideCompleteCard();
    tick = 0;
    const save = opts && opts.save ? opts.save : null;
    if (save) loadPartyFromSave(save);
    else { partyProgression = {}; ensurePartyProgression(); }
    const idx = global.Ravenloft && global.Ravenloft.active != null ? global.Ravenloft.active : 0;
    const activeKind = (charData[idx] && charData[idx].kind) || 'ismark';
    const stats = partyProgression[activeKind] || (save ? (save.progression || save) : null);
    const zoneId = (opts && opts.zone) || (save && save.zone) || 'village_square';
    const carry = stats ? { hp: stats.hp, maxHp: stats.maxHp, xp: stats.xp, xpToNext: stats.xpToNext, level: stats.level, atk: stats.atk } : null;
    loadZone(zoneId, carry, true);
    if (save) applySaveState(save);
    else if (player) loadProgressionFor(player.kind);
    fog = [
      { x: 40, y: 90, rx: 120, ry: 28, vx: 0.18, color: 'rgba(170,180,200,0.16)' },
      { x: 300, y: 180, rx: 160, ry: 34, vx: 0.12, color: 'rgba(150,160,180,0.13)' },
      { x: 520, y: 320, rx: 140, ry: 30, vx: 0.22, color: 'rgba(180,190,210,0.14)' }
    ];
    running = true;
    const hud = document.getElementById('ch1Hud');
    if (hud) hud.hidden = false;
    syncHtmlHud();
    lastSavedChar = player ? player.kind : null;
    if (!(opts && opts.skipAutosave)) requestAutosave(save ? 'continue' : 'start');
  }
  function stop() {
    if (running && player) {
      syncActiveCharacter();
      persistActiveProgression();
      requestAutosave('stop');
    }
    running = false; dialogue = null; transition = null; zoneTitle = null;
    stairLockT = 0;
    if (global.Ravenloft) global.Ravenloft.stairInputLocked = false;
    closeStairPrompt(); hideCompleteCard();
    const hud = document.getElementById('ch1Hud');
    const bannerEl = document.getElementById('ch1Banner');
    const dialogueEl = document.getElementById('ch1Dialogue');
    const titleEl = document.getElementById('ch1ZoneTitle');
    if (hud) hud.hidden = true;
    if (bannerEl) bannerEl.hidden = true;
    if (dialogueEl) dialogueEl.hidden = true;
    if (titleEl) titleEl.hidden = true;
    if (global.RavenloftInventory && RavenloftInventory.close) RavenloftInventory.close();
  }

  function applyCoopZone(zoneId) {
    applyingCoopZone = true;
    warpToZone(zoneId);
    applyingCoopZone = false;
  }
  function applyCoopEnemies(list) {
    if (!Array.isArray(list)) return;
    list.forEach(src => {
      const e = enemies.find(en => en.id === src.id);
      if (!e) return;
      e.wx = src.wx; e.wy = src.wy; e.hp = src.hp; e.maxHp = src.maxHp; e.dead = !!src.dead;
    });
  }
  function applyCoopEnemyHit(msg) {
    const e = enemies.find(en => en.id === msg.id);
    if (e) hurtEnemy(e, msg.damage || 1, msg.kx || 0, msg.ky || 0, msg.spark || '#fff');
  }

  const completeBtn = document.getElementById('ch2CompleteBtn');
  if (completeBtn) {
    completeBtn.addEventListener('click', e => {
      e.preventDefault();
      hideCompleteCard();
      if (global.Ravenloft && Ravenloft.enterSelect) Ravenloft.enterSelect();
    });
  }

  global.Chapter2 = {
    start, stop, update, draw,
    queueAttack() { attackQueued = true; },
    queueInteract() {
      if (stairTravelBlocked() || (global.Ravenloft && global.Ravenloft.stairModalOpen)) return;
      interactQueued = true;
    },
    queueSkill(slot) { skillQueued = slot === 'l' ? 'l' : 'k'; },
    handleStairKey, closeStairPrompt, warpToZone, exportState, applySaveState, syncActiveCharacter,
    applyCoopZone, applyCoopEnemies, applyCoopEnemyHit, syncPartyScale,
    applyCoopAction() {},
    consumeItem, useInventoryItem, healActive, grantWard,
    get running() { return running; },
    get player() { return player; },
    get partyProgression() { persistActiveProgression(); return clonePartyProgression(); },
    get enemies() { return enemies; },
    get zoneId() { return currentZoneId; },
    get storyFlags() { return cloneFlags(storyFlags); },
    get inventory() { return inventory.slice(); },
    get unlockedZones() { return unlockedZones.slice(); },
    placePlayer(wx, wy, facingX, facingY) {
      if (!player) return;
      player.wx = wx; player.wy = wy;
      if (facingX != null) player.facingX = facingX;
      if (facingY != null) player.facingY = facingY;
      syncFacingSprite();
    }
  };
})(window);

/* Versioned localStorage auto-save, save codes, and Save / Load UI */
(function (global) {
  const STORAGE_KEY = 'fbi_ravenloft_save_v1';
  const SAVE_VERSION = 1;
  const CODE_PREFIX = 'RAVEN1:';
  const DEFAULT_XP_TO_NEXT = 100;
  const DEFAULT_HP = 12;
  const DEFAULT_ATK = 2;
  const PARTY_IDS = ['ismark', 'hrdina', 'justinia', 'topsy', 'cliagh', 'vito', 'ireena'];

  const DEFAULT_FLAGS = {
    metRoseAndThorn: false,
    inspectedNoticeBoard: false,
    openedIronGate: false,
    inspectedDeathHouseDoor: false,
    inspectedWoodsSign: false,
    inspectedOutskirtsSign: false,
    inspectedWell: false,
    inspectedBoardedDoor: false,
    enteredDeathHouse: false,
    inspectedDurstArms: false,
    inspectedDurstPortrait: false,
    inspectedHallPaneling: false,
    inspectedGrandStair: false,
    inspectedServantStair: false,
    servantStairDiscovered: false,
    inspectedCloakCloset: false,
    inspectedHuntingCabinet: false,
    lootedHuntingCabinet: false,
    inspectedDumbwaiter: false,
    inspectedDiningRoom: false,
    inspectedKitchen: false,
    inspectedPantry: false,
    inspectedUpperHall: false,
    inspectedDurstFamilyPortrait: false,
    inspectedUpperArmor: false,
    inspectedServantsRoom: false,
    inspectedServantsDumbwaiter: false,
    inspectedLibrary: false,
    librarySecretDiscovered: false,
    inspectedSecretRoom: false,
    lootedSecretChest: false,
    inspectedConservatory: false,
    inspectedHarpsichord: false,
    inspectedBalcony: false,
    inspectedThirdFloorStair: false,
    inspectedThirdLanding: false,
    inspectedMasterSuite: false,
    inspectedMasterBath: false,
    inspectedMasterCloset: false,
    lootedJewelryBox: false,
    lootedClosetItem: false,
    inspectedStorageRoom: false,
    inspectedBroomCloset: false,
    inspectedNursemaidSuite: false,
    inspectedNursemaidMirror: false,
    inspectedNursery: false,
    lootedSwaddledBundle: false,
    inspectedThirdBalcony: false,
    atticSecretDiscovered: false,
    inspectedAtticStair: false,
    inspectedAtticHall: false,
    inspectedSpareBedroom17: false,
    inspectedAtticStorage: false,
    lootedAtticTrunk: false,
    inspectedSpareBedroom19: false,
    childrenRoomUnlocked: false,
    inspectedChildrenRoom: false,
    inspectedDollhouse: false,
    metAtticRoseAndThorn: false,
    dungeonSecretDiscovered: false,
    inspectedDungeonStair: false,
    inspectedDungeonAccess: false,
    inspectedFamilyCrypts: false,
    inspectedCultInitiates: false,
    inspectedCultWell: false,
    inspectedSpikedPit: false,
    inspectedDungeonDining: false,
    inspectedLarder: false,
    inspectedGhoulsDen: false,
    inspectedDarklordShrine: false,
    shrineShadowsTriggered: false,
    inspectedCultLeadersDen: false,
    cultLeaderSecretDiscovered: false,
    lootedCultFootlocker: false,
    inspectedReliquary: false,
    prisonSecretDiscovered: false,
    portcullisRaised: false,
    inspectedPrison: false,
    inspectedPortcullis: false,
    inspectedRitualAltar: false,
    lorghothAwakened: false,
    lorghothDefeated: false,
    deathHouseCleared: false,
    deathwishGifted: false,
    ch1Cleared: false,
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

  let saveModalOpen = false;
  let resetArmed = false;
  let resetTimer = 0;
  let flashTimer = 0;
  let lastSave = null;

  function nowIso() {
    return new Date().toISOString();
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function storageGet() {
    try {
      return global.localStorage.getItem(STORAGE_KEY);
    } catch (err) {
      return null;
    }
  }

  function storageSet(value) {
    try {
      global.localStorage.setItem(STORAGE_KEY, value);
      return true;
    } catch (err) {
      return false;
    }
  }

  function storageRemove() {
    try {
      global.localStorage.removeItem(STORAGE_KEY);
      return true;
    } catch (err) {
      return false;
    }
  }

  function roster() {
    if (typeof charData !== 'undefined' && charData && charData.length) return charData;
    return global.charData || [];
  }

  function characterIdFromIndex(index) {
    const data = roster()[index];
    return data ? data.kind : 'ismark';
  }

  function characterIndexFromId(id) {
    if (global.RavenloftZones) {
      const idx = global.RavenloftZones.resolveChar(id, roster());
      if (idx >= 0) return idx;
    }
    const key = String(id || '').trim().toLowerCase();
    return roster().findIndex(c =>
      String(c.kind).toLowerCase() === key || String(c.name).toLowerCase() === key
    );
  }

  function characterName(id) {
    const idx = characterIndexFromId(id);
    return idx >= 0 ? roster()[idx].name : String(id || 'Hunter');
  }

  function xpToNextForLevel(level) {
    const lv = Math.max(1, Number(level) || 1);
    return DEFAULT_XP_TO_NEXT * lv;
  }

  function maxHpForLevel(level) {
    const lv = Math.max(1, Number(level) || 1);
    return DEFAULT_HP + (lv - 1) * 2;
  }

  function atkForLevel(level) {
    const lv = Math.max(1, Number(level) || 1);
    return DEFAULT_ATK + (lv - 1);
  }

  function defaultStats() {
    return {
      level: 1,
      xp: 0,
      xpToNext: DEFAULT_XP_TO_NEXT,
      hp: DEFAULT_HP,
      maxHp: DEFAULT_HP,
      atk: DEFAULT_ATK
    };
  }

  function defaultPartyProgression() {
    const party = {};
    const ids = roster().length ? roster().map(c => c.kind) : PARTY_IDS;
    ids.forEach(id => {
      party[id] = defaultStats();
    });
    PARTY_IDS.forEach(id => {
      if (!party[id]) party[id] = defaultStats();
    });
    return party;
  }

  function defaultProgression(characterId) {
    const stats = defaultStats();
    const characters = defaultPartyProgression();
    if (characterId && !characters[characterId]) characters[characterId] = clone(stats);
    return {
      level: stats.level,
      xp: stats.xp,
      xpToNext: stats.xpToNext,
      hp: stats.hp,
      maxHp: stats.maxHp,
      atk: stats.atk,
      characters,
      partyProgression: clone(characters)
    };
  }

  function normalizeStats(raw, fallback) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const base = fallback || defaultStats();
    let level = Math.max(1, Math.floor(Number(src.level != null ? src.level : base.level) || 1));
    let xpToNext = Math.max(1, Math.floor(Number(src.xpToNext != null ? src.xpToNext : xpToNextForLevel(level)) || DEFAULT_XP_TO_NEXT));
    let xp = Math.max(0, Math.floor(Number(src.xp != null ? src.xp : base.xp) || 0));
    let maxHp = Math.max(1, Math.floor(Number(src.maxHp != null ? src.maxHp : maxHpForLevel(level)) || DEFAULT_HP));
    let hp = Math.floor(Number(src.hp != null ? src.hp : maxHp));
    let atk = Math.max(1, Math.floor(Number(src.atk != null ? src.atk : (base.atk != null ? base.atk : atkForLevel(level))) || atkForLevel(level)));
    if (!Number.isFinite(hp)) hp = maxHp;
    hp = Math.max(0, Math.min(maxHp, hp));
    while (xp >= xpToNext) {
      xp -= xpToNext;
      level += 1;
      maxHp = Math.max(maxHp + 2, maxHpForLevel(level));
      hp = maxHp;
      atk = Math.max(atk + 1, atkForLevel(level));
      xpToNext = xpToNextForLevel(level);
    }
    atk = Math.max(atk, atkForLevel(level));
    maxHp = Math.max(maxHp, maxHpForLevel(level));
    hp = Math.max(0, Math.min(maxHp, hp));
    return { level, xp, xpToNext, hp, maxHp, atk };
  }

  function partySourceFromSave(raw) {
    if (!raw || typeof raw !== 'object') return null;
    if (raw.partyProgression && typeof raw.partyProgression === 'object') return raw.partyProgression;
    if (raw.progression && raw.progression.partyProgression && typeof raw.progression.partyProgression === 'object') {
      return raw.progression.partyProgression;
    }
    return null;
  }

  function normalizePartyProgression(raw, character, activeStats) {
    const party = defaultPartyProgression();
    const src = partySourceFromSave(raw);
    if (src) {
      Object.keys(party).forEach(id => {
        if (src[id]) party[id] = normalizeStats(src[id], defaultStats());
      });
      if (character) party[character] = clone(activeStats);
      return party;
    }
    if (character) party[character] = clone(activeStats);
    return party;
  }

  function normalizeFlags(raw) {
    const flags = clone(DEFAULT_FLAGS);
    if (!raw || typeof raw !== 'object') return flags;
    Object.keys(raw).forEach(key => {
      const value = raw[key];
      if (typeof value === 'boolean' || typeof value === 'string' || typeof value === 'number') {
        flags[key] = value;
      }
    });
    return flags;
  }

  function normalizeInventory(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.map(item => String(item)).filter(Boolean);
  }

  function normalizeZoneList(raw, fallback) {
    const list = Array.isArray(raw) ? raw.map(z => String(z)).filter(Boolean) : [];
    (fallback || []).forEach(z => {
      if (list.indexOf(z) < 0) list.push(z);
    });
    return list;
  }

  function normalizeChapterList(raw, fallback) {
    const list = [];
    (Array.isArray(raw) ? raw : []).forEach(ch => {
      const n = Number(ch);
      if (Number.isFinite(n) && list.indexOf(n) < 0) list.push(n);
      else if (!Number.isFinite(n) && ch != null && list.indexOf(ch) < 0) list.push(ch);
    });
    (fallback || []).forEach(ch => {
      if (list.indexOf(ch) < 0) list.push(ch);
    });
    return list;
  }

  function chapterNumber(raw) {
    if (raw === 'sandbox' || raw === 0 || raw === '0') return 0;
    const n = Number(raw);
    if (Number.isFinite(n) && n >= 0) return n;
    if (global.RavenloftZones) {
      const ch = global.RavenloftZones.chapter(raw);
      if (ch && ch.id === 'sandbox') return 0;
      if (ch && ch.id === '1') return 1;
      if (ch && ch.id === '2') return 2;
    }
    return 1;
  }

  function zoneIdFor(chapter, raw) {
    if (chapter === 0) return null;
    if (raw == null || raw === '') return chapter === 2 ? 'village_square' : 'woods';
    if (global.RavenloftZones) {
      const zn = global.RavenloftZones.zone(String(chapter), raw);
      if (zn) return zn.id;
    }
    if (chapter === 2) return 'village_square';
    const key = String(raw || '').toLowerCase();
    if (key === 'death_house_dungeon_2' || key === '8' || key === 'ritual' || key === 'ritualchamber' || key === 'dungeon2' || key === 'dhd2' || key === 'deathhousedungeon2') {
      return 'death_house_dungeon_2';
    }
    if (key === 'death_house_dungeon_1' || key === '7' || key === 'dungeon' || key === 'dungeon1' || key === 'dhd1' || key === 'deathhousedungeon1') {
      return 'death_house_dungeon_1';
    }
    if (key === 'death_house_attic' || key === '6' || key === 'attic' || key === 'deathhouseattic' || key === 'dha') {
      return 'death_house_attic';
    }
    if (key === 'death_house_3f' || key === '5' || key === '3f' || key === 'deathhouse3f' || key === 'dh3') {
      return 'death_house_3f';
    }
    if (key === 'death_house_2f' || key === '4' || key === '2f' || key === 'deathhouse2f' || key === 'dh2') {
      return 'death_house_2f';
    }
    if (key === 'death_house_1f' || key === '3' || key === '1f' || key === 'deathhouse1f' || key === 'death_house') {
      return 'death_house_1f';
    }
    if (key === 'outskirts' || key === '2' || key === 'barovia') return 'outskirts';
    return 'woods';
  }

  function zoneLabel(chapter, zone) {
    if (chapter === 0) return 'Castle Courtyard';
    if (global.RavenloftZones) {
      const zn = global.RavenloftZones.zone(String(chapter || 1), zone);
      if (zn) return zn.label;
    }
    if (zone === 'death_house_dungeon_2') return 'Death House · Ritual Chamber';
    if (zone === 'death_house_dungeon_1') return 'Death House · Dungeon';
    if (zone === 'death_house_attic') return 'Death House · Attic';
    if (zone === 'death_house_3f') return 'Death House · 3F';
    if (zone === 'death_house_2f') return 'Death House · 2F';
    if (zone === 'death_house_1f') return 'Death House · 1F';
    return zone === 'outskirts' ? 'Barovia Outskirts' : 'Svalich Woods';
  }

  function createEmptySave(overrides) {
    const character = (overrides && overrides.character) || 'ismark';
    const chapter = overrides && overrides.chapter != null ? chapterNumber(overrides.chapter) : 1;
    const zone = zoneIdFor(chapter, overrides && overrides.zone);
    const progression = defaultProgression(character);
    return normalizeSave({
      version: SAVE_VERSION,
      updatedAt: nowIso(),
      chapter,
      zone,
      character,
      progression,
      partyProgression: clone(progression.partyProgression || progression.characters),
      level: progression.level,
      xp: progression.xp,
      xpToNext: progression.xpToNext,
      hp: progression.hp,
      maxHp: progression.maxHp,
      atk: progression.atk,
      unlockedZones: chapter === 2 ? ['village_square'] : (chapter === 1 ? ['woods'] : []),
      unlockedChapters: chapter === 2 ? [1, 2] : (chapter === 1 ? [1] : []),
      storyFlags: clone(DEFAULT_FLAGS),
      inventory: []
    });
  }

  function normalizeSave(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const version = Number(raw.version);
    if (version !== SAVE_VERSION) return null;
    const chapter = chapterNumber(raw.chapter);
    if (chapter !== 0 && chapter !== 1 && chapter !== 2) return null;
    const characterIdx = characterIndexFromId(raw.character);
    if (characterIdx < 0) return null;
    const character = characterIdFromIndex(characterIdx);
    const zone = zoneIdFor(chapter, raw.zone);
    const progressionSrc = raw.progression && typeof raw.progression === 'object' ? raw.progression : raw;
    const partySrc = partySourceFromSave(raw);
    const activeFromParty = partySrc && partySrc[character] ? partySrc[character] : null;
    const activeStats = normalizeStats({
      level: activeFromParty && activeFromParty.level != null ? activeFromParty.level
        : (progressionSrc.level != null ? progressionSrc.level : raw.level),
      xp: activeFromParty && activeFromParty.xp != null ? activeFromParty.xp
        : (progressionSrc.xp != null ? progressionSrc.xp : raw.xp),
      xpToNext: activeFromParty && activeFromParty.xpToNext != null ? activeFromParty.xpToNext
        : (progressionSrc.xpToNext != null ? progressionSrc.xpToNext : raw.xpToNext),
      hp: activeFromParty && activeFromParty.hp != null ? activeFromParty.hp
        : (progressionSrc.hp != null ? progressionSrc.hp : raw.hp),
      maxHp: activeFromParty && activeFromParty.maxHp != null ? activeFromParty.maxHp
        : (progressionSrc.maxHp != null ? progressionSrc.maxHp : raw.maxHp),
      atk: activeFromParty && activeFromParty.atk != null ? activeFromParty.atk
        : (progressionSrc.atk != null ? progressionSrc.atk : raw.atk)
    });
    const partyProgression = normalizePartyProgression(raw, character, activeStats);
    const characters = clone(partyProgression);
    const unlockedZones = normalizeZoneList(raw.unlockedZones, zone ? [zone] : []);
    const unlockedChapters = normalizeChapterList(raw.unlockedChapters, chapter ? [chapter] : []);
    return {
      version: SAVE_VERSION,
      updatedAt: typeof raw.updatedAt === 'string' && raw.updatedAt ? raw.updatedAt : nowIso(),
      chapter,
      zone,
      character,
      partyProgression,
      progression: {
        level: activeStats.level,
        xp: activeStats.xp,
        xpToNext: activeStats.xpToNext,
        hp: activeStats.hp,
        maxHp: activeStats.maxHp,
        atk: activeStats.atk,
        characters,
        partyProgression: clone(partyProgression)
      },
      level: activeStats.level,
      xp: activeStats.xp,
      xpToNext: activeStats.xpToNext,
      hp: activeStats.hp,
      maxHp: activeStats.maxHp,
      atk: activeStats.atk,
      unlockedZones,
      unlockedChapters,
      storyFlags: normalizeFlags(raw.storyFlags),
      inventory: normalizeInventory(raw.inventory)
    };
  }

  function parseStored(text) {
    if (!text) return null;
    try {
      return normalizeSave(JSON.parse(text));
    } catch (err) {
      return null;
    }
  }

  function load() {
    const save = parseStored(storageGet());
    lastSave = save;
    return save ? clone(save) : null;
  }

  function write(save, opts) {
    const normalized = normalizeSave(save);
    if (!normalized) return null;
    normalized.updatedAt = nowIso();
    const ok = storageSet(JSON.stringify(normalized));
    if (!ok) return null;
    lastSave = normalized;
    refreshContinueUi();
    updateModalStatus(opts && opts.silent ? '' : 'Saved');
    if (!(opts && opts.silent)) flashSaved();
    return clone(normalized);
  }

  function clear() {
    storageRemove();
    lastSave = null;
    refreshContinueUi();
    updateModalStatus('Save cleared');
    return true;
  }

  function hasSave() {
    return !!load();
  }

  function toBase64Url(text) {
    const bytes = unescape(encodeURIComponent(text));
    return btoa(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  }

  function fromBase64Url(code) {
    const padded = String(code || '').replace(/-/g, '+').replace(/_/g, '/');
    const pad = padded.length % 4 === 0 ? '' : '='.repeat(4 - (padded.length % 4));
    const bytes = atob(padded + pad);
    return decodeURIComponent(escape(bytes));
  }

  function encodeSave(save) {
    const normalized = normalizeSave(save);
    if (!normalized) return '';
    return CODE_PREFIX + toBase64Url(JSON.stringify(normalized));
  }

  function decodeSave(code) {
    const raw = String(code || '').trim();
    if (!raw) return { ok: false, error: 'Paste a save code first.' };
    let payload = raw;
    if (payload.toUpperCase().indexOf(CODE_PREFIX) === 0) {
      payload = payload.slice(CODE_PREFIX.length);
    } else if (/^RAVEN\d+:/i.test(payload)) {
      return { ok: false, error: 'That save code version is not supported.' };
    }
    try {
      const json = fromBase64Url(payload);
      const parsed = JSON.parse(json);
      const save = normalizeSave(parsed);
      if (!save) return { ok: false, error: 'That save code is invalid or corrupted.' };
      return { ok: true, save };
    } catch (err) {
      return { ok: false, error: 'That save code is invalid or corrupted.' };
    }
  }

  function currentCharacterId() {
    const idx = global.Ravenloft && global.Ravenloft.active != null ? global.Ravenloft.active : 0;
    return characterIdFromIndex(idx);
  }

  function captureLiveSave() {
    const existing = load() || createEmptySave({ character: currentCharacterId() });
    const mode = global.Ravenloft && global.Ravenloft.mode;
    const character = currentCharacterId();
    let chapter = existing.chapter;
    let zone = existing.zone;
    let flags = clone(existing.storyFlags);
    let inventory = existing.inventory.slice();
    let unlockedZones = existing.unlockedZones.slice();
    let unlockedChapters = existing.unlockedChapters.slice();
    let stats = {
      level: existing.level,
      xp: existing.xp,
      xpToNext: existing.xpToNext,
      hp: existing.hp,
      maxHp: existing.maxHp,
      atk: existing.atk
    };
    let partyProgression = clone(existing.partyProgression || (existing.progression && existing.progression.partyProgression) || defaultPartyProgression());
    let liveSnap = null;

    if (mode === 'sandbox') {
      chapter = 0;
      zone = null;
    } else if (mode === 'chapter1' && global.Chapter1 && Chapter1.running) {
      if (Chapter1.syncActiveCharacter) Chapter1.syncActiveCharacter();
      const snap = Chapter1.exportState ? Chapter1.exportState() : null;
      chapter = 1;
      zone = (snap && snap.zone) || Chapter1.zoneId || 'woods';
      if (snap) {
        liveSnap = snap;
        if (snap.partyProgression) partyProgression = clone(snap.partyProgression);
        flags = normalizeFlags(snap.storyFlags);
        inventory = normalizeInventory(snap.inventory);
        unlockedZones = normalizeZoneList(snap.unlockedZones, unlockedZones.concat([zone]));
        unlockedChapters = normalizeChapterList(snap.unlockedChapters, [1]);
      }
    } else if (mode === 'chapter2' && global.Chapter2 && Chapter2.running) {
      if (Chapter2.syncActiveCharacter) Chapter2.syncActiveCharacter();
      const snap = Chapter2.exportState ? Chapter2.exportState() : null;
      chapter = 2;
      zone = (snap && snap.zone) || Chapter2.zoneId || 'village_square';
      if (snap) {
        liveSnap = snap;
        if (snap.partyProgression) partyProgression = clone(snap.partyProgression);
        flags = normalizeFlags(Object.assign({}, existing.storyFlags || {}, snap.storyFlags || {}));
        inventory = normalizeInventory(snap.inventory);
        unlockedZones = normalizeZoneList(snap.unlockedZones, unlockedZones.concat([zone]));
        unlockedChapters = normalizeChapterList(snap.unlockedChapters, [1, 2]);
      }
    }

    const characters = defaultPartyProgression();
    Object.keys(characters).forEach(id => {
      if (partyProgression[id]) characters[id] = normalizeStats(partyProgression[id], defaultStats());
    });
    if (characters[character]) {
      stats = {
        level: characters[character].level,
        xp: characters[character].xp,
        xpToNext: characters[character].xpToNext,
        hp: characters[character].hp,
        maxHp: characters[character].maxHp,
        atk: characters[character].atk
      };
    } else if (liveSnap) {
      stats = {
        level: liveSnap.level,
        xp: liveSnap.xp,
        xpToNext: liveSnap.xpToNext,
        hp: liveSnap.hp,
        maxHp: liveSnap.maxHp,
        atk: liveSnap.atk
      };
      characters[character] = normalizeStats(stats, defaultStats());
    } else {
      characters[character] = normalizeStats(stats, characters[character] || defaultStats());
    }

    return normalizeSave({
      version: SAVE_VERSION,
      updatedAt: nowIso(),
      chapter,
      zone,
      character,
      partyProgression: characters,
      progression: {
        level: stats.level,
        xp: stats.xp,
        xpToNext: stats.xpToNext,
        hp: stats.hp,
        maxHp: stats.maxHp,
        atk: stats.atk,
        characters,
        partyProgression: clone(characters)
      },
      unlockedZones,
      unlockedChapters,
      storyFlags: flags,
      inventory
    });
  }

  function autosave(reason) {
    const mode = global.Ravenloft && global.Ravenloft.mode;
    if (mode !== 'chapter1' && mode !== 'chapter2' && mode !== 'sandbox') {
      const existing = load();
      if (!existing) return null;
      existing.character = currentCharacterId();
      return write(existing);
    }
    const live = captureLiveSave();
    if (!live) return null;
    live.updatedAt = nowIso();
    return write(live);
  }

  function continueLabel(save) {
    const data = save || load();
    if (!data) return '';
    const name = characterName(data.character);
    if (data.chapter === 0) return 'Continue · ' + name + ' · Castle Courtyard';
    return 'Continue · ' + name + ' · Ch. ' + data.chapter + ' ' + zoneLabel(data.chapter, data.zone);
  }

  function applyCharacter(save) {
    const idx = characterIndexFromId(save && save.character);
    if (idx >= 0 && typeof global.switchChar === 'function') global.switchChar(idx);
  }

  function resumeSave(save) {
    const data = normalizeSave(save) || load();
    if (!data) return false;
    applyCharacter(data);
    if (data.chapter === 0) {
      if (global.Ravenloft && global.Ravenloft.enterSandbox) global.Ravenloft.enterSandbox();
      return true;
    }
    if (data.chapter === 2 && global.Ravenloft && global.Ravenloft.enterChapter2) {
      global.Ravenloft.enterChapter2(data.zone || 'village_square', { save: data });
      const live = global.Chapter2 && Chapter2.player;
      if (live && data.partyProgression && data.partyProgression[data.character]) {
        const saved = data.partyProgression[data.character];
        if (live.xp !== saved.xp || live.level !== saved.level || live.hp !== saved.hp || live.atk !== saved.atk) {
          if (Chapter2.applySaveState) Chapter2.applySaveState(data);
        }
      }
      return true;
    }
    if (global.Ravenloft && global.Ravenloft.enterChapter1) {
      global.Ravenloft.enterChapter1(data.zone || 'woods', { save: data });
      const live = global.Chapter1 && Chapter1.player;
      if (live && data.partyProgression && data.partyProgression[data.character]) {
        const saved = data.partyProgression[data.character];
        if (live.xp !== saved.xp || live.level !== saved.level || live.hp !== saved.hp || live.atk !== saved.atk) {
          if (Chapter1.applySaveState) Chapter1.applySaveState(data);
        }
      }
      return true;
    }
    return false;
  }

  function flashSaved() {
    const flash = document.getElementById('saveFlash');
    if (!flash) return;
    flash.hidden = false;
    flash.classList.add('on');
    if (flashTimer) clearTimeout(flashTimer);
    flashTimer = setTimeout(() => {
      flash.classList.remove('on');
      flash.hidden = true;
    }, 1100);
  }

  function updateModalStatus(text) {
    const el = document.getElementById('saveModalStatus');
    if (!el) return;
    const save = lastSave || load();
    if (text) {
      el.textContent = text;
      return;
    }
    el.textContent = save ? 'Auto-save ready · ' + continueLabel(save).replace(/^Continue · /, '') : 'No saved run yet';
  }

  function setLoadError(message) {
    const el = document.getElementById('saveLoadError');
    if (!el) return;
    el.hidden = !message;
    el.textContent = message || '';
  }

  function refreshContinueUi() {
    const save = lastSave || parseStored(storageGet());
    lastSave = save;
    const titleBtn = document.getElementById('titleContinueBtn');
    const selectBtn = document.getElementById('selectContinueBtn');
    const label = continueLabel(save);
    [titleBtn, selectBtn].forEach(btn => {
      if (!btn) return;
      btn.hidden = !save;
      if (save) {
        const title = btn.querySelector('.continueTitle');
        const sub = btn.querySelector('.continueSub');
        if (title) title.textContent = 'Continue';
        if (sub) sub.textContent = label.replace(/^Continue · /, '');
        btn.setAttribute('aria-label', label);
      }
    });
    const levelTag = document.querySelector('.levelTag');
    if (levelTag) {
      const activeId = currentCharacterId();
      const liveParty = (global.Ravenloft && Ravenloft.mode === 'chapter2' && global.Chapter2 && Chapter2.running && Chapter2.partyProgression)
        ? Chapter2.partyProgression
        : (global.Ravenloft && Ravenloft.mode === 'chapter1' && global.Chapter1 && Chapter1.running && Chapter1.partyProgression ? Chapter1.partyProgression : null);
      const savedParty = save && (save.partyProgression || (save.progression && save.progression.partyProgression));
      const live = liveParty && liveParty[activeId] ? liveParty[activeId].level : null;
      const saved = savedParty && savedParty[activeId] ? savedParty[activeId].level : null;
      const level = live || saved || (save && save.character === activeId ? save.level : null) || 1;
      levelTag.textContent = 'Level ' + level;
    }
    if (save && global.Ravenloft && (global.Ravenloft.mode === 'select' || global.Ravenloft.mode === 'title')) {
      const idx = characterIndexFromId(save.character);
      if (idx >= 0 && global.Ravenloft.active !== idx && typeof global.switchChar === 'function') {
        global.switchChar(idx);
      }
    }
  }

  function openSaveModal() {
    const overlay = document.getElementById('saveOverlay');
    if (!overlay) return;
    saveModalOpen = true;
    resetArmed = false;
    if (resetTimer) clearTimeout(resetTimer);
    const resetBtn = document.getElementById('saveResetBtn');
    if (resetBtn) resetBtn.textContent = 'Reset Save';
    setLoadError('');
    const copyStatus = document.getElementById('saveCopyStatus');
    if (copyStatus) copyStatus.textContent = '';
    updateModalStatus('');
    overlay.hidden = false;
    if (global.Ravenloft) global.Ravenloft.saveModalOpen = true;
    const closeBtn = document.getElementById('saveCloseX');
    if (closeBtn) closeBtn.focus();
  }

  function closeSaveModal() {
    const overlay = document.getElementById('saveOverlay');
    saveModalOpen = false;
    resetArmed = false;
    if (overlay) overlay.hidden = true;
    if (global.Ravenloft) global.Ravenloft.saveModalOpen = false;
  }

  function copySaveCode() {
    const liveMode = global.Ravenloft && (global.Ravenloft.mode === 'chapter1' || global.Ravenloft.mode === 'chapter2' || global.Ravenloft.mode === 'sandbox');
    const save = liveMode ? (autosave('copy') || load()) : load();
    const status = document.getElementById('saveCopyStatus');
    if (!save) {
      if (status) status.textContent = 'No save to copy yet.';
      return;
    }
    const code = encodeSave(save);
    const done = () => {
      if (status) status.textContent = 'Copied!';
      updateModalStatus('Copied!');
    };
    const fail = () => {
      const area = document.getElementById('saveCodeOutput');
      if (area) {
        area.hidden = false;
        area.value = code;
        area.select();
      }
      if (status) status.textContent = 'Copy failed — code selected below.';
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(done).catch(fail);
    } else {
      fail();
    }
    const area = document.getElementById('saveCodeOutput');
    if (area) {
      area.hidden = false;
      area.value = code;
    }
  }

  function loadSaveCode() {
    const input = document.getElementById('saveCodeInput');
    const result = decodeSave(input ? input.value : '');
    if (!result.ok) {
      setLoadError(result.error);
      return;
    }
    setLoadError('');
    write(result.save);
    closeSaveModal();
    if (global.Ravenloft && global.Ravenloft.refreshSelect) global.Ravenloft.refreshSelect();
    resumeSave(result.save);
  }

  function resetSave() {
    const btn = document.getElementById('saveResetBtn');
    if (!resetArmed) {
      resetArmed = true;
      if (btn) btn.textContent = 'Click again to confirm reset';
      if (resetTimer) clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        resetArmed = false;
        if (btn) btn.textContent = 'Reset Save';
      }, 3200);
      return;
    }
    resetArmed = false;
    if (resetTimer) clearTimeout(resetTimer);
    if (btn) btn.textContent = 'Reset Save';
    clear();
    const input = document.getElementById('saveCodeInput');
    if (input) input.value = '';
    const output = document.getElementById('saveCodeOutput');
    if (output) {
      output.value = '';
      output.hidden = true;
    }
  }

  function bindUi() {
    const openers = [
      'titleSaveBtn',
      'selectSaveBtn',
      'playSaveBtn'
    ];
    openers.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', e => {
        e.preventDefault();
        openSaveModal();
      });
    });
    const continueIds = ['titleContinueBtn', 'selectContinueBtn'];
    continueIds.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', e => {
        e.preventDefault();
        const save = load();
        if (save) resumeSave(save);
      });
    });
    const closeX = document.getElementById('saveCloseX');
    const closeBtn = document.getElementById('saveCloseBtn');
    if (closeX) closeX.addEventListener('click', closeSaveModal);
    if (closeBtn) closeBtn.addEventListener('click', closeSaveModal);
    const overlay = document.getElementById('saveOverlay');
    if (overlay) {
      overlay.addEventListener('click', e => {
        if (e.target === overlay) closeSaveModal();
      });
    }
    const modal = document.getElementById('saveModal');
    if (modal) modal.addEventListener('pointerdown', e => e.stopPropagation());
    const copyBtn = document.getElementById('saveCopyBtn');
    if (copyBtn) copyBtn.addEventListener('click', copySaveCode);
    const loadBtn = document.getElementById('saveLoadBtn');
    if (loadBtn) loadBtn.addEventListener('click', loadSaveCode);
    const resetBtn = document.getElementById('saveResetBtn');
    if (resetBtn) resetBtn.addEventListener('click', resetSave);
    global.addEventListener('keydown', e => {
      if (!saveModalOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeSaveModal();
      }
    });
    refreshContinueUi();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindUi);
  } else {
    bindUi();
  }

  global.RavenloftSave = {
    STORAGE_KEY,
    SAVE_VERSION,
    CODE_PREFIX,
    load,
    write,
    clear,
    hasSave,
    autosave,
    captureLiveSave,
    encodeSave,
    decodeSave,
    normalizeSave,
    createEmptySave,
    continueLabel,
    resumeSave,
    refreshContinueUi,
    openSaveModal,
    closeSaveModal,
    xpToNextForLevel,
    maxHpForLevel,
    atkForLevel,
    defaultStats,
    defaultPartyProgression,
    get lastSave() { return lastSave ? clone(lastSave) : load(); },
    get modalOpen() { return saveModalOpen; }
  };

  global.Ravenloft = global.Ravenloft || {};
  global.Ravenloft.saveModalOpen = false;
})(window);

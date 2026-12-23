/* Versioned localStorage auto-save, save codes, and Save / Load UI */
(function (global) {
  const STORAGE_KEY = 'fbi_ravenloft_save_v1';
  const SAVE_VERSION = 1;
  const CODE_PREFIX = 'RAVEN1:';
  const DEFAULT_XP_TO_NEXT = 100;
  const DEFAULT_HP = 12;

  const DEFAULT_FLAGS = {
    metRoseAndThorn: false,
    inspectedNoticeBoard: false,
    openedIronGate: false,
    inspectedDeathHouseDoor: false,
    inspectedWoodsSign: false,
    inspectedOutskirtsSign: false,
    inspectedWell: false,
    inspectedBoardedDoor: false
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

  function defaultProgression(characterId) {
    const stats = {
      level: 1,
      xp: 0,
      xpToNext: DEFAULT_XP_TO_NEXT,
      hp: DEFAULT_HP,
      maxHp: DEFAULT_HP
    };
    const characters = {};
    roster().forEach(c => {
      characters[c.kind] = clone(stats);
    });
    if (characterId && !characters[characterId]) characters[characterId] = clone(stats);
    return {
      level: stats.level,
      xp: stats.xp,
      xpToNext: stats.xpToNext,
      hp: stats.hp,
      maxHp: stats.maxHp,
      characters
    };
  }

  function normalizeStats(raw, fallback) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const base = fallback || defaultProgression().characters.ismark;
    let level = Math.max(1, Math.floor(Number(src.level != null ? src.level : base.level) || 1));
    let xpToNext = Math.max(1, Math.floor(Number(src.xpToNext != null ? src.xpToNext : xpToNextForLevel(level)) || DEFAULT_XP_TO_NEXT));
    let xp = Math.max(0, Math.floor(Number(src.xp != null ? src.xp : base.xp) || 0));
    let maxHp = Math.max(1, Math.floor(Number(src.maxHp != null ? src.maxHp : maxHpForLevel(level)) || DEFAULT_HP));
    let hp = Math.floor(Number(src.hp != null ? src.hp : maxHp));
    if (!Number.isFinite(hp)) hp = maxHp;
    hp = Math.max(0, Math.min(maxHp, hp));
    while (xp >= xpToNext) {
      xp -= xpToNext;
      level += 1;
      maxHp = Math.max(maxHp + 2, maxHpForLevel(level));
      hp = maxHp;
      xpToNext = xpToNextForLevel(level);
    }
    return { level, xp, xpToNext, hp, maxHp };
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
    }
    return 1;
  }

  function zoneIdFor(chapter, raw) {
    if (chapter === 0) return null;
    if (global.RavenloftZones) {
      const zn = global.RavenloftZones.zone(String(chapter), raw);
      if (zn) return zn.id;
    }
    const key = String(raw || '').toLowerCase();
    if (key === 'outskirts' || key === '2' || key === 'barovia') return 'outskirts';
    return 'woods';
  }

  function zoneLabel(chapter, zone) {
    if (chapter === 0) return 'Castle Courtyard';
    if (global.RavenloftZones) {
      const zn = global.RavenloftZones.zone(String(chapter || 1), zone);
      if (zn) return zn.label;
    }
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
      level: progression.level,
      xp: progression.xp,
      xpToNext: progression.xpToNext,
      hp: progression.hp,
      maxHp: progression.maxHp,
      unlockedZones: chapter === 1 ? ['woods'] : [],
      unlockedChapters: chapter === 1 ? [1] : [],
      storyFlags: clone(DEFAULT_FLAGS),
      inventory: []
    });
  }

  function normalizeSave(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const version = Number(raw.version);
    if (version !== SAVE_VERSION) return null;
    const chapter = chapterNumber(raw.chapter);
    if (chapter !== 0 && chapter !== 1) return null;
    const characterIdx = characterIndexFromId(raw.character);
    if (characterIdx < 0) return null;
    const character = characterIdFromIndex(characterIdx);
    const zone = zoneIdFor(chapter, raw.zone);
    const progressionSrc = raw.progression && typeof raw.progression === 'object' ? raw.progression : raw;
    const activeStats = normalizeStats({
      level: progressionSrc.level != null ? progressionSrc.level : raw.level,
      xp: progressionSrc.xp != null ? progressionSrc.xp : raw.xp,
      xpToNext: progressionSrc.xpToNext != null ? progressionSrc.xpToNext : raw.xpToNext,
      hp: progressionSrc.hp != null ? progressionSrc.hp : raw.hp,
      maxHp: progressionSrc.maxHp != null ? progressionSrc.maxHp : raw.maxHp
    });
    const characters = {};
    const savedChars = progressionSrc.characters && typeof progressionSrc.characters === 'object'
      ? progressionSrc.characters
      : {};
    roster().forEach(c => {
      characters[c.kind] = normalizeStats(savedChars[c.kind], activeStats);
    });
    characters[character] = clone(activeStats);
    const unlockedZones = normalizeZoneList(raw.unlockedZones, zone ? [zone] : []);
    const unlockedChapters = normalizeChapterList(raw.unlockedChapters, chapter ? [chapter] : []);
    return {
      version: SAVE_VERSION,
      updatedAt: typeof raw.updatedAt === 'string' && raw.updatedAt ? raw.updatedAt : nowIso(),
      chapter,
      zone,
      character,
      progression: {
        level: activeStats.level,
        xp: activeStats.xp,
        xpToNext: activeStats.xpToNext,
        hp: activeStats.hp,
        maxHp: activeStats.maxHp,
        characters
      },
      level: activeStats.level,
      xp: activeStats.xp,
      xpToNext: activeStats.xpToNext,
      hp: activeStats.hp,
      maxHp: activeStats.maxHp,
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
      maxHp: existing.maxHp
    };

    if (mode === 'sandbox') {
      chapter = 0;
      zone = null;
    } else if (mode === 'chapter1' && global.Chapter1 && Chapter1.running) {
      const snap = Chapter1.exportState ? Chapter1.exportState() : null;
      chapter = 1;
      zone = (snap && snap.zone) || Chapter1.zoneId || 'woods';
      if (snap) {
        stats = {
          level: snap.level,
          xp: snap.xp,
          xpToNext: snap.xpToNext,
          hp: snap.hp,
          maxHp: snap.maxHp
        };
        flags = normalizeFlags(snap.storyFlags);
        inventory = normalizeInventory(snap.inventory);
        unlockedZones = normalizeZoneList(snap.unlockedZones, unlockedZones.concat([zone]));
        unlockedChapters = normalizeChapterList(snap.unlockedChapters, [1]);
      }
    }

    const characters = clone((existing.progression && existing.progression.characters) || {});
    roster().forEach(c => {
      if (!characters[c.kind]) characters[c.kind] = clone(stats);
    });
    characters[character] = clone(stats);

    return normalizeSave({
      version: SAVE_VERSION,
      updatedAt: nowIso(),
      chapter,
      zone,
      character,
      progression: {
        level: stats.level,
        xp: stats.xp,
        xpToNext: stats.xpToNext,
        hp: stats.hp,
        maxHp: stats.maxHp,
        characters
      },
      unlockedZones,
      unlockedChapters,
      storyFlags: flags,
      inventory
    });
  }

  function autosave(reason) {
    const mode = global.Ravenloft && global.Ravenloft.mode;
    if (mode !== 'chapter1' && mode !== 'sandbox') {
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
    if (global.Ravenloft && global.Ravenloft.enterChapter1) {
      global.Ravenloft.enterChapter1(data.zone || 'woods', { save: data });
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
      const live = global.Chapter1 && Chapter1.player ? Chapter1.player.level : null;
      const level = live || (save && save.level) || 1;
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
    const liveMode = global.Ravenloft && (global.Ravenloft.mode === 'chapter1' || global.Ravenloft.mode === 'sandbox');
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
    get lastSave() { return lastSave ? clone(lastSave) : load(); },
    get modalOpen() { return saveModalOpen; }
  };

  global.Ravenloft = global.Ravenloft || {};
  global.Ravenloft.saveModalOpen = false;
})(window);

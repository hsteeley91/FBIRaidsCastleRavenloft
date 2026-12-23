/* Chapter Select, mode switching, and shared chrome */
(function () {
  const CHAPTERS = [
    {
      id: 'sandbox',
      title: 'Castle Courtyard (Sandbox)',
      subtitle: 'Character & Aggro testing arena',
      status: 'Playable',
      playable: true,
      action: 'sandbox'
    },
    {
      id: 'arena',
      title: 'Deathmatch Arena',
      subtitle: 'Blood Moon PvP · teams, FFA, spectators',
      status: 'Playable',
      playable: true,
      action: 'arena'
    },
    {
      id: 'ch1',
      title: 'Chapter 1: Death House',
      subtitle: 'The Svalich Woods → Durst Manor',
      status: 'Playable',
      playable: true,
      action: 'chapter1'
    },
    {
      id: 'ch2',
      title: 'Chapter 2: Village of Barovia',
      subtitle: 'Mad Mary, Bildrath, and the Blood of the Vine',
      status: 'Playable',
      playable: true,
      action: 'chapter2'
    },
    {
      id: 'ch3',
      title: 'Chapter 3: Road to Vallaki',
      subtitle: 'Tser Pool, Madam Eva, and the Old Svalich Road',
      status: 'Locked',
      playable: false
    },
    {
      id: 'ch4',
      title: 'Chapter 4: Vallaki',
      subtitle: 'Coffin Shop & St. Andral\'s',
      status: 'Locked',
      playable: false
    }
  ];

  let mode = 'title';
  let previewTick = 0;
  let previewRaf = 0;

  const els = {
    title: document.getElementById('title'),
    select: document.getElementById('chapterSelect'),
    shell: document.getElementById('playShell'),
    stage: document.getElementById('stage'),
    ui: document.getElementById('playUi'),
    chaptersBtn: document.getElementById('chaptersBtn'),
    zoneSelect: document.getElementById('zoneSelect'),
    ch1Hud: document.getElementById('ch1Hud'),
    aggroBtn: document.getElementById('aggroBtn'),
    canvas: document.getElementById('game'),
    preview: document.getElementById('spritePreview'),
    portrait: document.getElementById('activePortrait'),
    name: document.getElementById('activeName'),
    attack: document.getElementById('activeAttack'),
    switcher: document.getElementById('selectSwitcher'),
    cards: document.getElementById('chapterCards'),
    hint: document.getElementById('playHint'),
    touchPad: document.getElementById('touchPad'),
    jumpBtn: document.getElementById('jumpBtn'),
    upBtn: document.getElementById('upBtn'),
    downBtn: document.getElementById('downBtn'),
    chLeftBtn: document.getElementById('chLeftBtn'),
    chRightBtn: document.getElementById('chRightBtn'),
    chAttackBtn: document.getElementById('chAttackBtn'),
    interactBtn: document.getElementById('interactBtn')
  };

  function setMode(next) {
    mode = next;
    window.Ravenloft.mode = next;
    document.body.dataset.mode = next;
    els.title.style.display = next === 'title' ? 'flex' : 'none';
    els.select.hidden = next !== 'select';
    if (els.shell) els.shell.hidden = next === 'title' || next === 'select' || next === 'cutscene';
    els.stage.hidden = next === 'title' || next === 'select' || next === 'cutscene';
    els.ui.hidden = next === 'title' || next === 'select' || next === 'cutscene';
    els.chaptersBtn.hidden = next !== 'sandbox' && next !== 'chapter1' && next !== 'chapter2' && next !== 'arena';
    if (els.zoneSelect) els.zoneSelect.hidden = next !== 'chapter1' && next !== 'chapter2';
    if (els.ch1Hud) els.ch1Hud.hidden = next !== 'chapter1' && next !== 'chapter2';
    const inventoryBtn = document.getElementById('inventoryBtn');
    if (inventoryBtn) inventoryBtn.hidden = next !== 'chapter1' && next !== 'chapter2';
    if (next !== 'chapter1' && next !== 'chapter2' && window.RavenloftInventory && RavenloftInventory.close) RavenloftInventory.close();
    if (window.RavenloftInventory && RavenloftInventory.sync) RavenloftInventory.sync();
    els.aggroBtn.hidden = next !== 'sandbox';
    if (els.jumpBtn) els.jumpBtn.hidden = next !== 'sandbox';
    if (els.hint) {
      els.hint.textContent = next === 'arena'
        ? 'WASD/Arrows move • J attack • K/L skills • pick team in lobby • 1-7 switch'
        : (next === 'chapter1' || next === 'chapter2')
        ? 'WASD/Arrows move (north is up) • J attack • K/L skills • E inspect • I inventory • 1-7 switch'
        : 'Arrows/WASD move • Space jump • J attack • K/L skills • G aggro • 1-7 switch';
    }
    if (next === 'select') {
      Chapter1.stop();
      if (window.Chapter2) Chapter2.stop();
      if (window.Arena) Arena.stop();
      if (window.Sandbox) Sandbox.pause();
      if (window.RavenloftCutscene) RavenloftCutscene.stop();
      renderSelect();
      if (window.RavenloftSave) RavenloftSave.refreshContinueUi();
      startPreview();
    } else {
      stopPreview();
      if (next !== 'cutscene' && window.RavenloftCutscene) RavenloftCutscene.stop();
    }
  }

  function savedPartyProgression() {
    const save = window.RavenloftSave ? RavenloftSave.load() : null;
    if (!save) return {};
    return save.partyProgression || (save.progression && save.progression.partyProgression) || {};
  }

  function selectPartyProgression() {
    const savedParty = savedPartyProgression();
    let liveParty = null;
    if (window.Ravenloft && window.Ravenloft.mode === 'chapter2' && window.Chapter2 && Chapter2.running && Chapter2.partyProgression) {
      liveParty = Chapter2.partyProgression;
    } else if (window.Ravenloft && window.Ravenloft.mode === 'chapter1' && window.Chapter1 && Chapter1.running && Chapter1.partyProgression) {
      liveParty = Chapter1.partyProgression;
    }
    return Object.assign({}, savedParty, liveParty || {});
  }

  function renderSelect() {
    const i = window.Ravenloft.active || 0;
    const data = charData[i];
    const spec = ATTACKS[data.kind];
    const portrait = characters[i];
    els.portrait.src = './' + data.file;
    els.portrait.alt = data.name + ' portrait';
    els.name.textContent = data.name;
    els.attack.textContent = spec.label;
    const save = window.RavenloftSave ? RavenloftSave.load() : null;
    const party = selectPartyProgression();
    const ch1Cleared = !!(save && save.storyFlags && (save.storyFlags.ch1Cleared || save.storyFlags.deathHouseCleared));
    const activeStats = party[data.kind] || {};
    const levelTag = document.querySelector('.levelTag');
    if (levelTag) levelTag.textContent = 'Level ' + (activeStats.level || 1);
    els.switcher.innerHTML = '';
    charData.forEach((d, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      const lv = (party[d.kind] && party[d.kind].level) || 1;
      b.textContent = (idx + 1) + ' ' + d.name + ' · Lv ' + lv;
      b.classList.toggle('active', idx === i);
      b.addEventListener('click', () => switchChar(idx));
      els.switcher.appendChild(b);
    });
    els.cards.innerHTML = '';
    CHAPTERS.forEach((ch, idx) => {
      const card = document.createElement('div');
      const cleared = ch.id === 'ch1' && ch1Cleared;
      card.className = 'chapterCard' + (ch.playable ? ' playable' : ' locked') + (idx === 0 ? ' default' : '') + (cleared ? ' cleared' : '');
      const launch = document.createElement('button');
      launch.type = 'button';
      launch.className = 'chapterLaunch';
      launch.disabled = !ch.playable;
      launch.innerHTML =
        '<div class="chapterStatus">' + (cleared ? 'Cleared' : ch.status) + '</div>' +
        '<div class="chapterTitle">' + ch.title + '</div>' +
        '<div class="chapterSub">' + ch.subtitle + '</div>';
      card.appendChild(launch);
      const zoneChapter = (ch.action === 'chapter1' || ch.action === 'chapter2') && window.RavenloftZones
        ? window.RavenloftZones.chapter(ch.action === 'chapter2' ? '2' : '1')
        : null;
      if (ch.playable) {
        launch.addEventListener('click', () => {
          if (ch.action === 'sandbox') enterSandbox();
          if (ch.action === 'chapter1') enterChapter1();
          if (ch.action === 'chapter2') enterChapter2();
          if (ch.action === 'arena') enterArena();
        });
      }
      if (zoneChapter && zoneChapter.zones && zoneChapter.zones.length) {
        const pills = document.createElement('div');
        pills.className = 'zonePills';
        zoneChapter.zones.forEach(z => {
          const b = document.createElement('button');
          b.type = 'button';
          b.textContent = z.label;
          b.addEventListener('click', e => {
            e.preventDefault();
            e.stopPropagation();
            if (ch.action === 'chapter2') enterChapter2(z.id);
            else enterChapter1(z.id);
          });
          pills.appendChild(b);
        });
        card.appendChild(pills);
      }
      if (ch.id === 'ch1') {
        const cutsceneBtn = document.createElement('button');
        cutsceneBtn.type = 'button';
        cutsceneBtn.className = 'cutsceneLaunch';
        cutsceneBtn.textContent = 'Ch. 1 → 2 Cutscene';
        cutsceneBtn.addEventListener('click', e => {
          e.preventDefault();
          e.stopPropagation();
          enterCutscene({ from: 'select' });
        });
        card.appendChild(cutsceneBtn);
      }
      els.cards.appendChild(card);
    });
    if (portrait && portrait.img && !portrait.img.complete) {
      portrait.img.onload = () => renderSelect();
    }
    if (window.Coop && Coop.refreshCharLocks) Coop.refreshCharLocks();
  }

  function drawPreview() {
    if (mode !== 'select') return;
    const ctx = els.preview.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, els.preview.width, els.preview.height);
    const i = window.Ravenloft.active || 0;
    const data = charData[i];
    const sheet = sheets[data.kind];
    if (sheet && sheet.complete && sheet.naturalWidth) {
      const frame = WALK_CYCLE[Math.floor(previewTick / 8) % 4];
      const cellW = data.cellW;
      const scale = 1.15;
      const dw = Math.round(cellW * scale);
      const dh = Math.round(128 * scale);
      ctx.drawImage(
        sheet,
        frame * cellW, 0, cellW, 128,
        Math.round((els.preview.width - dw) / 2),
        Math.round(els.preview.height - dh + 8),
        dw, dh
      );
    }
    previewTick++;
    previewRaf = requestAnimationFrame(drawPreview);
  }

  function startPreview() {
    stopPreview();
    previewTick = 0;
    previewRaf = requestAnimationFrame(drawPreview);
  }

  function stopPreview() {
    if (previewRaf) cancelAnimationFrame(previewRaf);
    previewRaf = 0;
  }

  function currentCharKey() {
    const data = charData[window.Ravenloft.active || 0];
    return data ? data.kind : 'ismark';
  }

  function writePlayUrl(chapterParam, zoneId) {
    const url = new URL(window.location.href);
    if (chapterParam === 'arena') {
      url.searchParams.set('mode', 'arena');
      url.searchParams.delete('chapter');
      url.searchParams.delete('zone');
    } else {
      url.searchParams.delete('mode');
      url.searchParams.set('chapter', chapterParam);
      if (zoneId) url.searchParams.set('zone', zoneId);
      else url.searchParams.delete('zone');
    }
    url.searchParams.set('char', currentCharKey());
    history.replaceState({}, '', url.pathname + url.search + url.hash);
  }

  function clearPlayUrl() {
    const url = new URL(window.location.href);
    if (!url.search) return;
    history.replaceState({}, '', url.pathname + url.hash);
  }

  function fillZoneSelect() {
    if (!els.zoneSelect || !window.RavenloftZones) return;
    const chapterKey = mode === 'chapter2' ? '2' : '1';
    const ch = window.RavenloftZones.chapter(chapterKey);
    els.zoneSelect.innerHTML = '';
    (ch && ch.zones ? ch.zones : []).forEach(z => {
      const opt = document.createElement('option');
      opt.value = z.id;
      opt.textContent = z.label;
      els.zoneSelect.appendChild(opt);
    });
    if (mode === 'chapter2' && window.Chapter2 && Chapter2.zoneId) els.zoneSelect.value = Chapter2.zoneId;
    else if (window.Chapter1 && Chapter1.zoneId) els.zoneSelect.value = Chapter1.zoneId;
  }

  let lastSyncedZoneId = null;
  function syncZoneUi() {
    if (mode === 'chapter2' && window.Chapter2) {
      const zoneId = Chapter2.zoneId || 'village_square';
      if (els.zoneSelect && els.zoneSelect.value !== zoneId) els.zoneSelect.value = zoneId;
      if (lastSyncedZoneId !== zoneId) {
        lastSyncedZoneId = zoneId;
        writePlayUrl('2', zoneId);
      }
      return;
    }
    if (mode !== 'chapter1' || !window.Chapter1) return;
    const zoneId = Chapter1.zoneId || 'woods';
    if (els.zoneSelect && els.zoneSelect.value !== zoneId) els.zoneSelect.value = zoneId;
    if (lastSyncedZoneId !== zoneId) {
      lastSyncedZoneId = zoneId;
      writePlayUrl('1', zoneId);
    }
  }

  function enterSelect() {
    if (window.Sandbox) Sandbox.pause();
    Chapter1.stop();
    if (window.Chapter2) Chapter2.stop();
    if (window.Arena) Arena.stop();
    if (window.RavenloftCutscene) RavenloftCutscene.stop();
    els.canvas.width = 800;
    els.canvas.height = 400;
    setMode('select');
    clearPlayUrl();
    if (!window.Ravenloft.loopStarted) {
      window.Ravenloft.loopStarted = true;
      requestAnimationFrame(loop);
    }
  }

  function enterSandbox() {
    if (window.Coop && Coop.leaveIfMismatched) Coop.leaveIfMismatched('coop');
    Chapter1.stop();
    if (window.Chapter2) Chapter2.stop();
    if (window.Arena) Arena.stop();
    els.canvas.width = 800;
    els.canvas.height = 400;
    setMode('sandbox');
    Sandbox.enter();
    writePlayUrl('sandbox');
    if (!window.Ravenloft.loopStarted) {
      window.Ravenloft.loopStarted = true;
      requestAnimationFrame(loop);
    }
  }

  function chapter1SaveToResume(opts) {
    if (opts && opts.save) return opts.save;
    if (opts && opts.fresh) return null;
    if (!window.RavenloftSave) return null;
    return RavenloftSave.load();
  }

  function applySavedCharacter(save) {
    if (!save || !save.character) return;
    const idx = window.RavenloftZones
      ? window.RavenloftZones.resolveChar(save.character, charData)
      : charData.findIndex(c => c.kind === save.character);
    if (idx >= 0) switchChar(idx);
  }

  function enterArena(opts) {
    if (window.Coop && Coop.leaveIfMismatched) Coop.leaveIfMismatched('arena');
    if (window.Sandbox) Sandbox.pause();
    Chapter1.stop();
    if (window.Chapter2) Chapter2.stop();
    setMode('arena');
    if (window.Sandbox && Sandbox.ensureCharButtons) Sandbox.ensureCharButtons();
    if (window.Arena) Arena.start(opts || {});
    writePlayUrl('arena');
    if (!window.Ravenloft.loopStarted) {
      window.Ravenloft.loopStarted = true;
      requestAnimationFrame(loop);
    }
  }

  function enterCutscene(opts) {
    if (window.Sandbox) Sandbox.pause();
    if (window.Arena) Arena.stop();
    if (window.Chapter1 && Chapter1.running) {
      if (window.RavenloftSave) RavenloftSave.autosave('cutscene');
      Chapter1.stop();
    }
    if (window.Chapter2 && Chapter2.running) {
      if (window.RavenloftSave) RavenloftSave.autosave('cutscene');
      Chapter2.stop();
    }
    setMode('cutscene');
    const url = new URL(window.location.href);
    url.searchParams.set('cutscene', 'ch1_to_ch2');
    url.searchParams.delete('mode');
    history.replaceState({}, '', url.pathname + url.search + url.hash);
    if (window.RavenloftCutscene) RavenloftCutscene.start(opts || {});
  }

  function chapter2SaveToResume(opts) {
    if (opts && opts.save) return opts.save;
    if (opts && opts.fresh) return null;
    if (!window.RavenloftSave) return null;
    const existing = RavenloftSave.load();
    if (existing && (Number(existing.chapter) === 2 || Number(existing.chapter) === 1)) return existing;
    return null;
  }

  function enterChapter2(zoneId, opts) {
    if (window.Coop && Coop.leaveIfMismatched) Coop.leaveIfMismatched('coop');
    if (window.Sandbox) Sandbox.pause();
    if (window.Arena) Arena.stop();
    Chapter1.stop();
    const save = chapter2SaveToResume(opts);
    if (save) applySavedCharacter(save);
    setMode('chapter2');
    if (window.Sandbox && Sandbox.ensureCharButtons) Sandbox.ensureCharButtons();
    const resolved = window.RavenloftZones
      ? window.RavenloftZones.zone('2', zoneId || (save && Number(save.chapter) === 2 ? save.zone : null))
      : null;
    Chapter2.start({
      zone: resolved ? resolved.id : (zoneId || 'village_square'),
      save: save,
      skipAutosave: !!(opts && opts.skipAutosave)
    });
    fillZoneSelect();
    lastSyncedZoneId = Chapter2.zoneId || 'village_square';
    writePlayUrl('2', lastSyncedZoneId);
    if (!window.Ravenloft.loopStarted) {
      window.Ravenloft.loopStarted = true;
      requestAnimationFrame(loop);
    }
  }

  function enterChapter1(zoneId, opts) {
    if (window.Coop && Coop.leaveIfMismatched) Coop.leaveIfMismatched('coop');
    if (window.Sandbox) Sandbox.pause();
    if (window.Arena) Arena.stop();
    if (window.Chapter2) Chapter2.stop();
    const save = chapter1SaveToResume(opts);
    if (save) applySavedCharacter(save);
    setMode('chapter1');
    if (window.Sandbox && Sandbox.ensureCharButtons) Sandbox.ensureCharButtons();
    const resumeZone = zoneId || (save && Number(save.chapter) === 1 ? save.zone : null);
    const resolved = window.RavenloftZones
      ? window.RavenloftZones.zone('1', resumeZone)
      : null;
    Chapter1.start({
      zone: resolved ? resolved.id : (resumeZone || 'woods'),
      save: save,
      skipAutosave: !!(opts && opts.skipAutosave)
    });
    fillZoneSelect();
    lastSyncedZoneId = Chapter1.zoneId || 'woods';
    writePlayUrl('1', lastSyncedZoneId);
    if (!window.Ravenloft.loopStarted) {
      window.Ravenloft.loopStarted = true;
      requestAnimationFrame(loop);
    }
  }

  function loop() {
    if (mode === 'sandbox') {
      Sandbox.update();
      Sandbox.draw();
    } else if (mode === 'chapter1') {
      Chapter1.update();
      Chapter1.draw();
      syncZoneUi();
    } else if (mode === 'chapter2' && window.Chapter2) {
      Chapter2.update();
      Chapter2.draw();
      syncZoneUi();
    } else if (mode === 'arena' && window.Arena) {
      Arena.update();
      Arena.draw();
    }
    requestAnimationFrame(loop);
  }

  window.startGame = function () {
    enterSelect();
  };

  window.Ravenloft = window.Ravenloft || {};
  window.Ravenloft.mode = mode;
  window.Ravenloft.loopStarted = false;
  if (window.Ravenloft.active == null) window.Ravenloft.active = 0;
  window.Ravenloft.enterSelect = enterSelect;
  window.Ravenloft.enterSandbox = enterSandbox;
  window.Ravenloft.enterChapter1 = enterChapter1;
  window.Ravenloft.enterChapter2 = enterChapter2;
  window.Ravenloft.enterCutscene = enterCutscene;
  window.Ravenloft.enterArena = enterArena;
  window.Ravenloft.warpToZone = function (zoneId) {
    if (mode === 'chapter2' && window.Chapter2) {
      const ok = Chapter2.warpToZone(zoneId);
      if (ok) {
        fillZoneSelect();
        lastSyncedZoneId = Chapter2.zoneId || 'village_square';
        writePlayUrl('2', lastSyncedZoneId);
      }
      return ok;
    }
    if (mode !== 'chapter1' || !window.Chapter1) return false;
    const ok = Chapter1.warpToZone(zoneId);
    if (ok) {
      fillZoneSelect();
      lastSyncedZoneId = Chapter1.zoneId || 'woods';
      writePlayUrl('1', lastSyncedZoneId);
    }
    return ok;
  };
  window.Ravenloft.refreshSelect = function () {
    if (mode === 'select') renderSelect();
  };

  document.getElementById('chaptersBtn').addEventListener('click', e => {
    e.preventDefault();
    e.stopPropagation();
    enterSelect();
  });

  const origSwitch = window.switchChar;
  window.switchChar = function (i) {
    origSwitch(i);
    window.Ravenloft.active = i;
    if (mode === 'chapter1' && window.Chapter1 && Chapter1.syncActiveCharacter) Chapter1.syncActiveCharacter();
    if (mode === 'chapter2' && window.Chapter2 && Chapter2.syncActiveCharacter) Chapter2.syncActiveCharacter();
    if (mode === 'select') renderSelect();
    if (mode === 'sandbox') writePlayUrl('sandbox');
    if (mode === 'chapter1' && window.Chapter1) writePlayUrl('1', Chapter1.zoneId || 'woods');
    if (mode === 'chapter2' && window.Chapter2) writePlayUrl('2', Chapter2.zoneId || 'village_square');
    if (mode === 'arena') {
      writePlayUrl('arena');
      if (window.Arena && Arena.pickHero) {
        const data = charData[i];
        if (data && Arena.player && Arena.player.kind !== data.kind) Arena.pickHero(data.kind);
        else if (data && !Arena.player) Arena.pickHero(data.kind);
      }
    }
    if (window.RavenloftSave && (mode === 'sandbox' || mode === 'chapter1' || mode === 'chapter2' || mode === 'select')) {
      RavenloftSave.autosave('character');
    }
  };

  if (els.zoneSelect) {
    els.zoneSelect.addEventListener('change', () => {
      if (mode === 'chapter1' || mode === 'chapter2') window.Ravenloft.warpToZone(els.zoneSelect.value);
    });
    els.zoneSelect.addEventListener('pointerdown', e => e.stopPropagation());
  }

  const escapeBtn = document.getElementById('ch1EscapeBtn');
  const escapeStayBtn = document.getElementById('ch1EscapeStayBtn');
  if (escapeBtn) {
    escapeBtn.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      if (window.Chapter1 && Chapter1.launchDeathHouseEscape) Chapter1.launchDeathHouseEscape();
      else enterCutscene({ from: 'boss' });
    });
  }
  if (escapeStayBtn) {
    escapeStayBtn.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      if (window.Chapter1 && Chapter1.cancelEscapeAuto) Chapter1.cancelEscapeAuto();
    });
  }

  function assetsReady() {
    const btn = document.getElementById('startBtn');
    return btn && !btn.disabled;
  }

  function applyLaunchChar(index) {
    if (index >= 0) switchChar(index);
  }

  function tryAutoSpawn() {
    const params = new URLSearchParams(window.location.search || '');
    if (params.get('cutscene') === 'ch1_to_ch2') {
      enterCutscene({ from: 'url' });
      return true;
    }
    if (params.get('mode') === 'arena') {
      const charRaw = params.get('char');
      if (charRaw && window.RavenloftZones) {
        applyLaunchChar(window.RavenloftZones.resolveChar(charRaw, charData));
      }
      if (mode === 'arena' && window.Arena && Arena.running) return true;
      enterArena({ online: !!(params.get('coop') && params.get('room')), autoJoin: false });
      return true;
    }
    if (!window.RavenloftZones) return false;
    const launch = window.RavenloftZones.parseLaunchParams(window.location.search, charData);
    if (!launch.chapter || !launch.valid) return false;
    applyLaunchChar(launch.charIndex);
    if (launch.chapter.action === 'sandbox') {
      if (mode === 'sandbox') return true;
      enterSandbox();
      return true;
    }
    if (launch.chapter.action === 'chapter1') {
      if (mode === 'chapter1' && window.Chapter1 && Chapter1.running) return true;
      const save = window.RavenloftSave ? RavenloftSave.load() : null;
      const urlZoneId = launch.zoneRaw && launch.zone ? launch.zone.id : null;
      if (save) {
        enterChapter1(urlZoneId || (Number(save.chapter) === 1 ? save.zone : 'woods'), { save: save });
        if (launch.charIndex >= 0) switchChar(launch.charIndex);
        return true;
      }
      enterChapter1(urlZoneId || 'woods', { skipAutosave: true, fresh: true });
      return true;
    }
    if (launch.chapter.action === 'chapter2') {
      if (mode === 'chapter2' && window.Chapter2 && Chapter2.running) return true;
      const save = window.RavenloftSave ? RavenloftSave.load() : null;
      const urlZoneId = launch.zoneRaw && launch.zone ? launch.zone.id : null;
      if (save) {
        enterChapter2(urlZoneId || (Number(save.chapter) === 2 ? save.zone : 'village_square'), { save: save });
        if (launch.charIndex >= 0) switchChar(launch.charIndex);
        return true;
      }
      enterChapter2(urlZoneId || 'village_square', { skipAutosave: true, fresh: true });
      return true;
    }
    return false;
  }

  function bootFromUrl() {
    const finish = () => {
      if (window.RavenloftSave) RavenloftSave.refreshContinueUi();
      tryAutoSpawn();
    };
    if (assetsReady()) {
      finish();
      return;
    }
    const timer = setInterval(() => {
      if (!assetsReady()) return;
      clearInterval(timer);
      finish();
    }, 40);
  }
  bootFromUrl();

  window.addEventListener('keydown', e => {
    if (mode === 'cutscene' && window.RavenloftCutscene && RavenloftCutscene.handleKey(e)) return;
    if ((mode === 'chapter1' || mode === 'chapter2' || mode === 'arena') && (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
    }
    if (window.Ravenloft && (window.Ravenloft.saveModalOpen || window.Ravenloft.coopModalOpen || window.Ravenloft.inventoryModalOpen)) return;
    if (window.Ravenloft && window.Ravenloft.stairModalOpen) {
      if (mode === 'chapter2' && window.Chapter2 && Chapter2.handleStairKey) Chapter2.handleStairKey(e);
      else if (window.Chapter1 && Chapter1.handleStairKey) Chapter1.handleStairKey(e);
      return;
    }
    if (mode === 'chapter1' && e.key.toLowerCase() === 'e') {
      if (!e.repeat && !(window.Ravenloft && window.Ravenloft.stairInputLocked)) Chapter1.queueInteract();
    }
    if (mode === 'chapter2' && window.Chapter2 && e.key.toLowerCase() === 'e') {
      if (!e.repeat && !(window.Ravenloft && window.Ravenloft.stairInputLocked)) Chapter2.queueInteract();
    }
    if ((mode === 'chapter1' || mode === 'chapter2' || mode === 'arena') && (e.key.toLowerCase() === 'k' || e.key.toLowerCase() === 'l')) {
      e.preventDefault();
      if (!e.repeat) {
        if (mode === 'arena' && window.Arena) Arena.queueSkill(e.key.toLowerCase());
        else if (mode === 'chapter2' && window.Chapter2) Chapter2.queueSkill(e.key.toLowerCase());
        else Chapter1.queueSkill(e.key.toLowerCase());
      }
    }
  });

  els.canvas.addEventListener('pointerdown', e => {
    if ((mode === 'chapter1' || mode === 'chapter2' || mode === 'arena') && !window.Ravenloft.patchNotesOpen && !window.Ravenloft.saveModalOpen && !window.Ravenloft.coopModalOpen && !window.Ravenloft.inventoryModalOpen && !window.Ravenloft.stairModalOpen) {
      e.preventDefault();
      if (mode === 'arena' && window.Arena) Arena.queueAttack();
      else if (mode === 'chapter2' && window.Chapter2) Chapter2.queueAttack();
      else Chapter1.queueAttack();
    }
  });

  if (els.interactBtn) {
    els.interactBtn.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (window.Ravenloft && (window.Ravenloft.stairModalOpen || window.Ravenloft.stairInputLocked)) return;
      if (mode === 'chapter1') Chapter1.queueInteract();
      if (mode === 'chapter2' && window.Chapter2) Chapter2.queueInteract();
    });
  }
  const skillKBtn = document.getElementById('skillKBtn');
  const skillLBtn = document.getElementById('skillLBtn');
  if (skillKBtn) {
    skillKBtn.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (skillKBtn.getAttribute('aria-disabled') === 'true') return;
      if (mode === 'arena' && window.Arena) Arena.queueSkill('k');
      else if (mode === 'chapter2' && window.Chapter2) Chapter2.queueSkill('k');
      else if (mode === 'chapter1' && window.Chapter1) Chapter1.queueSkill('k');
    });
  }
  if (skillLBtn) {
    skillLBtn.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (skillLBtn.getAttribute('aria-disabled') === 'true') return;
      if (mode === 'arena' && window.Arena) Arena.queueSkill('l');
      else if (mode === 'chapter2' && window.Chapter2) Chapter2.queueSkill('l');
      else if (mode === 'chapter1' && window.Chapter1) Chapter1.queueSkill('l');
    });
  }

  function bindHold(btn, onDown, onUp) {
    if (!btn) return;
    const down = e => {
      e.preventDefault();
      btn.classList.add('held');
      if (btn.setPointerCapture) {
        try { btn.setPointerCapture(e.pointerId); } catch (err) {}
      }
      onDown();
    };
    const up = e => {
      e.preventDefault();
      btn.classList.remove('held');
      if (onUp) onUp();
    };
    btn.addEventListener('pointerdown', down);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointerleave', up);
    btn.addEventListener('pointercancel', up);
  }
  bindHold(els.upBtn, () => { keys['arrowup'] = true; }, () => { keys['arrowup'] = false; });
  bindHold(els.downBtn, () => { keys['arrowdown'] = true; }, () => { keys['arrowdown'] = false; });
  bindHold(els.chLeftBtn, () => { keys['arrowleft'] = true; }, () => { keys['arrowleft'] = false; });
  bindHold(els.chRightBtn, () => { keys['arrowright'] = true; }, () => { keys['arrowright'] = false; });
  bindHold(els.chAttackBtn, () => {
    if (mode === 'arena' && window.Arena) Arena.queueAttack();
    else if (mode === 'chapter2' && window.Chapter2) Chapter2.queueAttack();
    else if (mode === 'chapter1') Chapter1.queueAttack();
  });
  if (els.chAttackBtn) {
    els.chAttackBtn.addEventListener('pointerdown', () => els.chAttackBtn.classList.add('held'));
    els.chAttackBtn.addEventListener('pointerup', () => els.chAttackBtn.classList.remove('held'));
    els.chAttackBtn.addEventListener('pointercancel', () => els.chAttackBtn.classList.remove('held'));
  }
})();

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
      status: 'Locked',
      playable: false
    },
    {
      id: 'ch3',
      title: 'Chapter 3: Vallaki',
      subtitle: 'Coffin Shop & St. Andral\'s',
      status: 'Locked',
      playable: false
    },
    {
      id: 'ch4',
      title: 'Chapter 4: Castle Ravenloft',
      subtitle: 'The Count waits above the mists',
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
    stage: document.getElementById('stage'),
    ui: document.getElementById('playUi'),
    chaptersBtn: document.getElementById('chaptersBtn'),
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
    els.stage.hidden = next === 'title' || next === 'select';
    els.ui.hidden = next === 'title' || next === 'select';
    els.chaptersBtn.hidden = next !== 'sandbox' && next !== 'chapter1';
    els.aggroBtn.hidden = next !== 'sandbox';
    if (els.jumpBtn) els.jumpBtn.hidden = next !== 'sandbox';
    if (els.hint) {
      els.hint.textContent = next === 'chapter1'
        ? 'WASD/Arrows move (north is up) • J attack • E inspect • 1-7 switch'
        : 'Arrows/WASD move • Space jump • J attack • G aggro • 1-7 switch';
    }
    if (next === 'select') {
      Chapter1.stop();
      if (window.Sandbox) Sandbox.pause();
      renderSelect();
      startPreview();
    } else {
      stopPreview();
    }
  }

  function renderSelect() {
    const i = window.Ravenloft.active;
    const data = charData[i];
    const spec = ATTACKS[data.kind];
    const portrait = characters[i];
    els.portrait.src = './' + data.file;
    els.portrait.alt = data.name + ' portrait';
    els.name.textContent = data.name;
    els.attack.textContent = spec.label;
    els.switcher.innerHTML = '';
    charData.forEach((d, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = (idx + 1) + ' ' + d.name;
      b.classList.toggle('active', idx === i);
      b.addEventListener('click', () => switchChar(idx));
      els.switcher.appendChild(b);
    });
    els.cards.innerHTML = '';
    CHAPTERS.forEach((ch, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'chapterCard' + (ch.playable ? ' playable' : ' locked') + (idx === 0 ? ' default' : '');
      card.disabled = !ch.playable;
      card.innerHTML =
        '<div class="chapterStatus">' + ch.status + '</div>' +
        '<div class="chapterTitle">' + ch.title + '</div>' +
        '<div class="chapterSub">' + ch.subtitle + '</div>';
      if (ch.playable) {
        card.addEventListener('click', () => {
          if (ch.action === 'sandbox') enterSandbox();
          if (ch.action === 'chapter1') enterChapter1();
        });
      }
      els.cards.appendChild(card);
    });
    if (portrait && portrait.img && !portrait.img.complete) {
      portrait.img.onload = () => renderSelect();
    }
  }

  function drawPreview() {
    if (mode !== 'select') return;
    const ctx = els.preview.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, els.preview.width, els.preview.height);
    const i = window.Ravenloft.active;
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

  function enterSelect() {
    if (window.Sandbox) Sandbox.pause();
    Chapter1.stop();
    els.canvas.width = 800;
    els.canvas.height = 400;
    setMode('select');
    if (!window.Ravenloft.loopStarted) {
      window.Ravenloft.loopStarted = true;
      requestAnimationFrame(loop);
    }
  }

  function enterSandbox() {
    Chapter1.stop();
    els.canvas.width = 800;
    els.canvas.height = 400;
    setMode('sandbox');
    Sandbox.enter();
    if (!window.Ravenloft.loopStarted) {
      window.Ravenloft.loopStarted = true;
      requestAnimationFrame(loop);
    }
  }

  function enterChapter1() {
    if (window.Sandbox) Sandbox.pause();
    setMode('chapter1');
    if (window.Sandbox && Sandbox.ensureCharButtons) Sandbox.ensureCharButtons();
    Chapter1.start();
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
    }
    requestAnimationFrame(loop);
  }

  window.startGame = function () {
    enterSelect();
  };

  window.Ravenloft = window.Ravenloft || {};
  window.Ravenloft.mode = mode;
  window.Ravenloft.loopStarted = false;
  window.Ravenloft.enterSelect = enterSelect;
  window.Ravenloft.enterSandbox = enterSandbox;
  window.Ravenloft.enterChapter1 = enterChapter1;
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
    if (mode === 'select') renderSelect();
  };

  window.addEventListener('keydown', e => {
    if (mode === 'chapter1' && (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
    }
    if (mode === 'chapter1' && e.key.toLowerCase() === 'e') {
      Chapter1.queueInteract();
    }
  });

  els.canvas.addEventListener('pointerdown', e => {
    if (mode === 'chapter1' && !window.Ravenloft.patchNotesOpen) {
      e.preventDefault();
      Chapter1.queueAttack();
    }
  });

  if (els.interactBtn) {
    els.interactBtn.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (mode === 'chapter1') Chapter1.queueInteract();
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
    if (mode === 'chapter1') Chapter1.queueAttack();
  });
  if (els.chAttackBtn) {
    els.chAttackBtn.addEventListener('pointerdown', () => els.chAttackBtn.classList.add('held'));
    els.chAttackBtn.addEventListener('pointerup', () => els.chAttackBtn.classList.remove('held'));
    els.chAttackBtn.addEventListener('pointercancel', () => els.chAttackBtn.classList.remove('held'));
  }
})();

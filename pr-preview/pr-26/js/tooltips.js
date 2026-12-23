/* Gothic hover/focus tooltips for Attack, Level 2, and Level 3 buttons */
(function (global) {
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

  const ATTACK_COPY = {
    ismark: 'A heavy two-handed swing that cleaves enemies in front of Ismark.',
    hrdina: 'A close-range sword slash that knocks foes backward.',
    justinia: 'A long trident thrust that reaches farther than most melee swings.',
    topsy: 'A silvered crossbow bolt that flies in the facing direction.',
    cliagh: 'A staff smash that hits enemies in front of Cliagh.',
    vito: 'A heavy mace bash with strong knockback.',
    ireena: 'A quick rapier stab with a short recovery.'
  };

  const tip = document.getElementById('gothicTooltip');
  const kickerEl = document.getElementById('gothicTipKicker');
  const titleEl = document.getElementById('gothicTipTitle');
  const metaEl = document.getElementById('gothicTipMeta');
  const effectEl = document.getElementById('gothicTipEffect');
  const bodyEl = document.getElementById('gothicTipBody');
  if (!tip) return;

  let activeBtn = null;
  let refreshTimer = 0;
  const fineHover = global.matchMedia('(hover: hover) and (pointer: fine)');

  function mode() {
    return (global.Ravenloft && Ravenloft.mode) || document.body.dataset.mode || '';
  }

  function modalOpen() {
    return !!(global.Ravenloft && (Ravenloft.patchNotesOpen || Ravenloft.saveModalOpen || Ravenloft.coopModalOpen || Ravenloft.inventoryModalOpen || Ravenloft.stairModalOpen));
  }

  function skillsFor(kind) {
    return CLASS_SKILLS[kind] || CLASS_SKILLS.ismark;
  }

  function secondsFromFrames(frames) {
    return Math.max(1, Math.round((frames || 0) / 60));
  }

  function combatState() {
    const current = mode();
    const attacks = typeof ATTACKS !== 'undefined' ? ATTACKS : {};
    if ((current === 'chapter1' && global.Chapter1 && Chapter1.player) || (current === 'chapter2' && global.Chapter2 && Chapter2.player)) {
      const p = current === 'chapter2' ? Chapter2.player : Chapter1.player;
      return {
        mode: current,
        kind: p.kind,
        level: p.level || 1,
        atk: p.atk || 2,
        huntersMark: p.huntersMarkT > 0,
        skillKCool: p.skillKCool || 0,
        skillLCool: p.skillLCool || 0,
        attack: attacks[p.kind] || null,
        partyHeal: true
      };
    }
    if (current === 'arena' && global.Arena && Arena.player) {
      const p = Arena.player;
      return {
        mode: current,
        kind: p.kind,
        level: p.level || 1,
        atk: p.atk || 2,
        huntersMark: p.huntersMarkT > 0,
        skillKCool: p.skillKCool || 0,
        skillLCool: p.skillLCool || 0,
        attack: attacks[p.kind] || null,
        partyHeal: true
      };
    }
    const idx = (global.Ravenloft && Ravenloft.active != null) ? Ravenloft.active : 0;
    const data = (typeof charData !== 'undefined' && charData[idx]) ? charData[idx] : { kind: 'ismark' };
    const spec = attacks[data.kind] || null;
    return {
      mode: 'sandbox',
      kind: data.kind,
      level: 1,
      atk: spec ? spec.damage : 2,
      huntersMark: false,
      skillKCool: 0,
      skillLCool: 0,
      attack: spec,
      partyHeal: false
    };
  }

  function basicDamage(state) {
    let dmg = state.atk || 2;
    if (state.huntersMark) dmg += 2;
    return dmg;
  }

  function skillStatus(state, spec, cool) {
    if ((state.level || 1) < spec.level) return 'Unlocks at Lv ' + spec.level;
    if (cool > 0) return Math.ceil(cool / 60) + 's remaining';
    return 'Ready';
  }

  function skillEffect(state, slot) {
    const atk = state.atk || 2;
    const kind = state.kind;
    const arena = state.mode === 'arena';
    const allies = state.partyHeal
      ? (arena ? ' Nearby teammates are also healed in a live arena.' : ' Nearby allies are also healed in co-op.')
      : '';
    if (kind === 'ismark' && slot === 'k') {
      return {
        effect: 'Heal 4 HP' + (state.partyHeal ? ' · allies +2 HP' : ''),
        body: 'Ismark catches a second wind and restores 4 HP.' + allies
      };
    }
    if (kind === 'ismark' && slot === 'l') {
      return {
        effect: 'ATK + 2 (' + (atk + 2) + ' dmg) · area',
        body: 'A whirlwind cleave hits every nearby foe for ' + (atk + 2) + ' damage.'
      };
    }
    if (kind === 'hrdina' && slot === 'k') {
      return {
        effect: 'ATK + 1 (' + (atk + 1) + ' dmg) · knockback',
        body: 'Fires a ranged arcane bolt that deals ' + (atk + 1) + ' damage and knocks the target back.'
      };
    }
    if (kind === 'hrdina' && slot === 'l') {
      return {
        effect: 'ATK + 3 (' + (atk + 3) + ' dmg) · burst',
        body: 'A violet hex burst slams nearby foes for ' + (atk + 3) + ' damage.'
      };
    }
    if (kind === 'justinia' && slot === 'k') {
      return {
        effect: 'ATK + 2 (' + (atk + 2) + ' dmg) · radiant',
        body: 'A radiant melee slam smites nearby enemies for ' + (atk + 2) + ' damage.'
      };
    }
    if (kind === 'justinia' && slot === 'l') {
      return {
        effect: 'Heal 6 HP · brief ward' + (state.partyHeal ? ' · allies +6 HP' : ''),
        body: 'Restores 6 HP and raises a short shield ward.' + (state.partyHeal ? (arena ? ' Nearby teammates also receive the heal and ward.' : ' Nearby allies also receive the heal and ward in co-op.') : '')
      };
    }
    if (kind === 'topsy' && slot === 'k') {
      const bolt = basicDamage(state);
      return {
        effect: '3 bolts · ' + bolt + ' dmg each',
        body: 'Looses three silver bolts in a spread, each dealing ' + bolt + ' damage.'
      };
    }
    if (kind === 'topsy' && slot === 'l') {
      return {
        effect: '+2 dmg · speed boost · 8s',
        body: "Marks the hunt for 8 seconds, adding +2 damage to Topsy's shots and increasing move speed."
      };
    }
    if (kind === 'cliagh' && slot === 'k') {
      return {
        effect: arena ? ('ATK ' + atk + ' dmg') : ('ATK ' + atk + ' dmg · 3s root'),
        body: arena
          ? 'Grasping vines lash nearby opponents for ' + atk + ' damage.'
          : 'Grasping vines deal ' + atk + ' damage and root nearby enemies for 3 seconds.'
      };
    }
    if (kind === 'cliagh' && slot === 'l') {
      return {
        effect: 'ATK + 3 (' + (atk + 3) + ' dmg) · storm',
        body: 'Calls a lightning strike on the nearest foe, or ahead if none is close, for ' + (atk + 3) + ' damage.'
      };
    }
    if (kind === 'vito' && slot === 'k') {
      return {
        effect: 'ATK + 2 (' + (atk + 2) + ' dmg) · radiant',
        body: 'Drops a radiant flame pillar on the nearest foe for ' + (atk + 2) + ' damage.'
      };
    }
    if (kind === 'vito' && slot === 'l') {
      return {
        effect: 'ATK ' + atk + ' dmg pulses · 6s',
        body: 'Orbiting spirits circle Vito for 6 seconds and pulse ' + atk + ' damage to nearby foes.'
      };
    }
    if (kind === 'ireena' && slot === 'k') {
      return {
        effect: 'ATK + 2 (' + (atk + 2) + ' dmg) · brief i-frames',
        body: 'Dashes forward in a riposte thrust for ' + (atk + 2) + ' damage and a brief moment of invulnerability.'
      };
    }
    if (kind === 'ireena' && slot === 'l') {
      return {
        effect: 'Heal 4 HP · 6s tempo' + (state.partyHeal ? ' · allies +4 HP' : ''),
        body: 'Restores 4 HP and grants a 6-second tempo boost that speeds movement and attacks.' + allies
      };
    }
    return { effect: '', body: '' };
  }

  function attackContent(state) {
    const spec = state.attack || {};
    const ranged = spec.style === 'bolt';
    const dmg = state.mode === 'sandbox' ? (spec.damage || state.atk || 2) : basicDamage(state);
    const mark = state.huntersMark ? " · Hunter's Mark +2" : '';
    return {
      kicker: 'Attack · J',
      title: spec.label || 'Attack',
      meta: (ranged ? 'Ranged' : 'Melee') + ' · ATK ' + dmg + mark,
      effect: '',
      body: ATTACK_COPY[state.kind] || 'Strike enemies with the active hunter\'s basic attack.'
    };
  }

  function skillContent(state, slot) {
    const spec = skillsFor(state.kind)[slot];
    const cool = slot === 'k' ? state.skillKCool : state.skillLCool;
    const info = skillEffect(state, slot);
    const cd = secondsFromFrames(spec.cooldown);
    return {
      kicker: 'Level ' + spec.level + ' Ability · ' + spec.key,
      title: spec.name,
      meta: skillStatus(state, spec, cool) + ' · Cooldown ' + cd + 's',
      effect: info.effect,
      body: info.body
    };
  }

  function contentFor(btn) {
    const state = combatState();
    if (btn.id === 'attackBtn' || btn.id === 'chAttackBtn') return attackContent(state);
    if (btn.id === 'skillKBtn') return skillContent(state, 'k');
    if (btn.id === 'skillLBtn') return skillContent(state, 'l');
    return null;
  }

  function ariaFor(btn, content) {
    if (!content) return;
    const bits = [content.title, content.meta, content.effect, content.body].filter(Boolean);
    btn.setAttribute('aria-label', bits.join('. '));
  }

  function placeTip(btn) {
    const pad = 8;
    const gap = 8;
    tip.hidden = false;
    tip.style.left = '0px';
    tip.style.top = '0px';
    const rect = btn.getBoundingClientRect();
    const tw = tip.offsetWidth;
    const th = tip.offsetHeight;
    const vw = global.innerWidth;
    const vh = global.innerHeight;
    let left = rect.left + rect.width / 2 - tw / 2;
    left = Math.max(pad, Math.min(left, vw - tw - pad));
    let top = rect.top - th - gap;
    if (top < pad) top = pad;
    if (top + th > vh - pad) top = Math.max(pad, vh - th - pad);
    const dpad = document.getElementById('dpad');
    if (dpad && dpad.offsetParent) {
      const d = dpad.getBoundingClientRect();
      const overlaps = () => left < d.right + 4 && left + tw > d.left - 4 && top < d.bottom + 4 && top + th > d.top - 4;
      if (overlaps()) {
        const shifted = d.right + 6;
        if (shifted + tw <= vw - pad) left = shifted;
        else top = Math.max(pad, d.top - th - gap);
        left = Math.max(pad, Math.min(left, vw - tw - pad));
      }
    }
    tip.style.left = Math.round(left) + 'px';
    tip.style.top = Math.round(top) + 'px';
    const caretX = Math.max(12, Math.min(rect.left + rect.width / 2 - left, tw - 12));
    tip.style.setProperty('--caret-x', Math.round(caretX) + 'px');
  }

  function render(btn) {
    const content = contentFor(btn);
    if (!content) return;
    kickerEl.textContent = content.kicker;
    titleEl.textContent = content.title;
    metaEl.textContent = content.meta;
    effectEl.textContent = content.effect;
    effectEl.hidden = !content.effect;
    bodyEl.textContent = content.body;
    ariaFor(btn, content);
    btn.setAttribute('aria-describedby', 'gothicTooltip');
    placeTip(btn);
  }

  function hideTip() {
    if (activeBtn) activeBtn.removeAttribute('aria-describedby');
    activeBtn = null;
    tip.hidden = true;
    if (refreshTimer) {
      global.clearInterval(refreshTimer);
      refreshTimer = 0;
    }
  }

  function showTip(btn) {
    if (!btn || modalOpen()) return;
    const current = mode();
    if (current !== 'sandbox' && current !== 'chapter1' && current !== 'chapter2' && current !== 'arena') return;
    if (btn.hidden || btn.offsetParent === null) return;
    activeBtn = btn;
    render(btn);
    if (!refreshTimer) {
      refreshTimer = global.setInterval(() => {
        if (!activeBtn) return;
        render(activeBtn);
      }, 120);
    }
  }

  function bindButton(btn) {
    if (!btn || btn._gothicTipBound) return;
    btn._gothicTipBound = true;
    btn.addEventListener('pointerenter', e => {
      if (e.pointerType === 'touch') return;
      if (!fineHover.matches && e.pointerType !== 'mouse') return;
      showTip(btn);
    });
    btn.addEventListener('pointerleave', e => {
      if (e.pointerType === 'touch') return;
      if (document.activeElement === btn && btn.matches(':focus-visible')) return;
      hideTip();
    });
    btn.addEventListener('focus', () => {
      if (btn.matches(':focus-visible')) showTip(btn);
    });
    btn.addEventListener('blur', () => hideTip());
    btn.addEventListener('pointerdown', () => hideTip());
  }

  function refreshAria() {
    ['attackBtn', 'chAttackBtn', 'skillKBtn', 'skillLBtn'].forEach(id => {
      const btn = document.getElementById(id);
      if (!btn) return;
      const content = contentFor(btn);
      if (content) ariaFor(btn, content);
    });
  }

  ['attackBtn', 'chAttackBtn', 'skillKBtn', 'skillLBtn'].forEach(id => {
    bindButton(document.getElementById(id));
  });

  global.addEventListener('resize', () => {
    if (activeBtn) placeTip(activeBtn);
  });
  global.addEventListener('scroll', () => {
    if (activeBtn) placeTip(activeBtn);
  }, true);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') hideTip();
  });

  global.setInterval(refreshAria, 400);
  refreshAria();

  global.RavenloftTooltips = {
    show: showTip,
    hide: hideTip,
    refresh: refreshAria
  };
})(window);

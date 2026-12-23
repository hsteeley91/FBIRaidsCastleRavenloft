/* Gothic Chapter 1 inventory modal: inspect lore, use consumables, persist pack state */
(function (global) {
  const CATEGORY_ORDER = [
    { id: 'gear', label: 'Gear' },
    { id: 'consumable', label: 'Consumables' },
    { id: 'lore', label: 'Lore & Clues' }
  ];

  const ITEM_CATALOG = {
    'Silvered Bolt Case': {
      category: 'gear',
      desc: 'A lacquered case of silver-tipped crossbow bolts from the Durst hunting cabinet.',
      inspect: 'The bolts are cold and bright, each head nicked from old hunts. Silver still bites the things that walk Barovia after dark. Keep them ready for Topsy\'s string, or for any hunter who must put down a spawn that will not stay dead.'
    },
    'Healer\'s Kit': {
      category: 'consumable',
      desc: 'Bandages, salves, and bitter spirits packed for field wounds.',
      use: { type: 'heal', amount: 8 },
      useLabel: 'Use'
    },
    'Scroll of Protection': {
      category: 'consumable',
      desc: 'A vellum ward inked in cramped Durst script. The letters prickle when held.',
      use: { type: 'ward', frames: 180 },
      useLabel: 'Use'
    },
    'Strahd\'s Letter': {
      category: 'lore',
      desc: 'A sealed letter from the Count to Gustav Durst, still sharp with contempt.',
      inspect: 'Gustav Durst,\n\nYou begged the night for a gift you could not carry. I offered you a place among those who do not age, and you answered with trembling hands and a house full of secrets. Your cult is a child\'s pageant. Your wife\'s devotion is a locked door. Your children wait in the street because you feared what you had made.\n\nBarovia does not forget a bargain half-kept. The mists will have the rest of you, and the house will keep the screaming.\n\n— Strahd von Zarovich'
    },
    'Death House Deed': {
      category: 'lore',
      desc: 'The Durst deed to the townhouse on the village lane.',
      inspect: 'Deed of Ownership — Durst Manor, Village of Barovia\n\nLet it be known that Gustav and Elisabeth Durst hold the townhouse, its cellars, and the walled garden, with all furnishings, servants\' quarters, and the family vault beneath. The property is bound to the Durst line so long as the windmill tithe is paid and the house keeps its shutters closed after dusk.\n\nWitnessed under the seal of the Count\'s tax collector. The ink has browned, but the claim remains.'
    },
    'Old Bonegrinder Deed': {
      category: 'lore',
      desc: 'The Durst deed to the windmill west of the village, called Old Bonegrinder.',
      inspect: 'Deed of Ownership — Old Bonegrinder Windmill\n\nThe mill on the western rise, with its stones, loft, and the cottage at its foot, is granted to the Durst household. Travelers know it by the smell of pastry and the hush of the sails. The deed names no miller. A later hand has written, in a cramped margin: "They still bake. Do not eat."'
    },
    'Durst Family Will': {
      category: 'lore',
      desc: 'The last will of Gustav and Elisabeth Durst, sealed and never executed.',
      inspect: 'Last Will of Gustav and Elisabeth Durst\n\nWe leave the manor and the mill to our children, Rose, Thorn, and Walter, to be held until they come of age. If the house should outlive us, let no stranger claim the nursery, and let the third-floor door remain barred.\n\nWe confess we sought a longer life than Barovia allows. If we are gone, do not look for us in the churchyard. The house keeps its own dead.\n\nSigned in a shaking hand. The wax seal is cracked, as if someone opened this and could not bear to finish reading.'
    },
    'Holy Water Flask': {
      category: 'consumable',
      desc: 'A stoppered crystal flask from Elisabeth Durst\'s vanity. The water inside stays cold.',
      use: { type: 'ward', frames: 210 },
      useLabel: 'Use'
    },
    'Elisabeth\'s Jewelry Box': {
      category: 'lore',
      desc: 'A lacquered jewelry box from the master suite vanity, still holding a tarnished locket.',
      inspect: 'Elisabeth Durst\'s jewelry box. Inside, a silver locket holds a miniature of baby Walter, Rose, and Thorn. A folded scrap in Gustav\'s hand reads: "The nursemaid hears him crying after midnight. I have barred the attic stair. Do not let Elisabeth climb it again." The hinge smells of old roses and lamp oil.'
    },
    'Durst Mourning Clothes': {
      category: 'lore',
      desc: 'Dusty black garments from the master closet, cut for a household that never left the house.',
      inspect: 'Heavy Durst mourning clothes hang in cedar dust. A tailor\'s tag names Elisabeth. In the pocket, a nursery ribbon is knotted around a lock of infant hair. Someone dressed for a funeral that the village never held.'
    },
    'Swaddled Bundle': {
      category: 'lore',
      desc: 'An empty infant bundle from the third-floor crib, still tied as if Walter were only sleeping.',
      inspect: 'The crib holds a carefully swaddled bundle with no child inside. The linen is cold. A stitched name, WALTER, has been picked out and restitched. Rose and Thorn still wait in the street for a brother the house never released. The nursery door was shut from the outside.'
    },
    'Silvered Dagger': {
      category: 'gear',
      desc: 'A short silvered blade from the attic trunk, still sharp under a film of dust.',
      inspect: 'The dagger is light and cold. Silver filigree runs the fuller, nicked where someone pried at a lock. In Barovia, silver still matters when a shadow will not stay a shadow.'
    },
    'Healing Draught': {
      category: 'consumable',
      desc: 'A stoppered vial of bitter red tonic from the attic trunk.',
      use: { type: 'heal', amount: 10 },
      useLabel: 'Use'
    },
    'Dollhouse Blueprint Clue': {
      category: 'lore',
      desc: 'A tracing of the Death House dollhouse, with a hidden stair marked behind the attic wall.',
      inspect: 'The dollhouse is an exact miniature of Durst Manor. Behind the attic hall and storage, a penciled S marks a secret door. Beyond it, a spiral stair drops toward the dungeon. Rose and Thorn\'s room is drawn with a padlock on the outside of the door.'
    },
    'Rose & Thorn\'s Locket': {
      category: 'lore',
      desc: 'A small shared locket from the children\'s attic room, still warm as if just held.',
      inspect: 'Inside the locket, two tiny portraits: Rose and Thorn Durst. On the reverse, a child\'s scratch: "Please don\'t leave us. The monster is in the basement." The chain is broken, as if someone tore it free in a hurry.'
    },
    'Durst Crypt Rubbing': {
      category: 'lore',
      desc: 'Charcoal rubbings from the family crypt slabs beneath Death House.',
      inspect: 'The slabs name Walter, Gustav, Elisabeth, Rose, and Thorn Durst. One niche stands empty. The dates do not match a village burial. A later cut in the stone reads: "The Darklord keeps what the earth refuses." The children in the street were never laid here. Someone wanted the house to remember them as already dead.'
    },
    'Cult Initiate Notes': {
      category: 'lore',
      desc: 'Damp pages from the cult initiates\' bunks, written in a shaking hand.',
      inspect: 'The notes list midnight chants, a well that "drinks names," and a warning: "Do not look into the Darklord\'s orb unless you are ready to be seen." Gustav Durst signed the last page. Elisabeth added, "The children must not hear the mound."'
    },
    'Darklord Shrine Clue': {
      category: 'lore',
      desc: 'A shard of vision from Strahd\'s crystal orb in the dungeon shrine.',
      inspect: 'The statue of Strahd von Zarovich holds a cloudy crystal. For a heartbeat the orb shows Castle Ravenloft, then a flooded chamber, then an altar. A whisper follows: "He is the Ancient. He is the Land." The shadows that rose from the shrine were not the Count himself — only the house remembering his claim.'
    },
    'Cloak of Protection': {
      category: 'gear',
      desc: 'A dark Durst cloak from the cult leaders\' footlocker. The weave still holds a faint ward.',
      inspect: 'The cloak is heavy wool lined with faded silver thread. Elisabeth\'s initials are stitched inside the collar. Wearing it feels like standing just outside a cold draft. In the dungeon, that small mercy matters.'
    },
    'Potion of Greater Healing': {
      category: 'consumable',
      desc: 'A thick crimson draught from the cult leaders\' footlocker.',
      use: { type: 'heal', amount: 16 },
      useLabel: 'Use'
    },
    'Durst Cult Journal': {
      category: 'lore',
      desc: 'Gustav and Elisabeth Durst\'s cult journal, recovered from the hidden leaders\' quarters.',
      inspect: 'The journal records the Durst cult\'s bargain with the Darklord, the failed rites in the flooded chamber, and the night the mound was promised a life. The last entry is in Elisabeth\'s hand: "If the chant is refused, Lorghoth will rise. One must die — or the house will take whoever stands at the altar."'
    },
    'Reliquary Rubbing': {
      category: 'lore',
      desc: 'Notes from the macabre relics in the ritual-level reliquary.',
      inspect: 'The niches hold a mummified goblin hand, a silvered skull, and a bone prayer-wheel. Each relic is tagged in cult cipher. The skull\'s brow is carved with the same spiral that marks the attic stair. These were trophies, not offerings — proof the Dursts hunted what they later worshipped.'
    },
    'Heart of the Mound': {
      category: 'lore',
      desc: 'A still-warm knot of roots and black earth from Lorghoth the Decayer.',
      inspect: 'The heart is not flesh. It is packed grave-soil, root, and a Durst signet pressed into the center. When Lorghoth fell, the chanting apparitions went silent. Death House has been cleared, but Barovia still listens.'
    },
    'Death House Cleared': {
      category: 'lore',
      desc: 'A milestone mark: the Death House finale is finished.',
      inspect: 'Lorghoth the Decayer is destroyed. The flooded ritual chamber is quiet. Rose and Thorn asked you to end the monster in the basement. The house may still hate the living, but the rite that bound it is broken.'
    },
    'Deathwish': {
      category: 'gear',
      desc: 'A rune-forged hexblade gifted to Dina after Death House fell.',
      inspect: 'Deathwish is a long, dark blade veined with violet runes. In Dina\'s hands the steel drinks the moonlight and answers with a low eldritch hum. The hexblade pact sealed on the foggy Barovian street: the party escaped Durst Manor, and the weapon chose its warlock.'
    },
    'Barovian Silvered Bolts': {
      category: 'gear',
      desc: 'A short bundle of silvered bolts from Bildrath\'s overpriced crate.',
      inspect: 'Bildrath charges ten times a fair price, but the silver still bites. Each bolt is nicked and cold, packed in straw that smells of lamp oil and wet wool.'
    },
    'Blinsky Toy Doll': {
      category: 'lore',
      desc: 'A painted doll from Mad Mary\'s sill, dressed like a missing girl.',
      inspect: 'The doll wears a tiny Barovian dress and a stitched smile. Mad Mary still weeps behind the shutters for Gertruda. Someone left this toy where a daughter should have been.'
    },
    'Dream Pastry Wrapper': {
      category: 'lore',
      desc: 'A greasy paper from Morgantha\'s cart, still warm with spice.',
      inspect: 'The wrapper smells of sugar, cinnamon, and something older. You refused the pastry. The paper keeps a faint warmth, as if the dream inside never quite cooled.'
    },
    'Burgomaster\'s Sealed Letter': {
      category: 'lore',
      desc: 'Kolyan Indirovich\'s sealed plea, left at the Blood of the Vine.',
      inspect: 'The wax bears the burgomaster\'s mark. Inside, Kolyan begs any soul who still walks the village to protect Ireena and see him buried before the wolves return. The ink is hurried, as if written between sieges.'
    },
    'Kolyan\'s Funeral Sigil': {
      category: 'lore',
      desc: 'A mourning token taken after the mansion siege broke.',
      inspect: 'The sigil is a small iron sunburst blackened by claw marks. Father Donavich can use it to speak the burial rite for Kolyan Indirovich.'
    },
    'Morninglord\'s Silver Holy Symbol': {
      category: 'gear',
      desc: 'A silver sunburst recovered after Doru fell in the church undercroft.',
      inspect: 'The holy symbol is cool and bright. Donavich pressed it into the party\'s keeping after the starving cry below the church finally went quiet.'
    },
    'Chapter 2: Village of Barovia Cleared': {
      category: 'lore',
      desc: 'A milestone mark: the Village of Barovia chapter is finished.',
      inspect: 'Doru is defeated, Kolyan\'s house was held, and the village still huddles under Castle Ravenloft. The road east leads to Tser Pool Encampment, where Madam Eva waits.'
    }
  };

  let modalOpen = false;
  let selectedItem = null;
  let statusTimer = 0;

  function catalogFor(name) {
    if (ITEM_CATALOG[name]) return ITEM_CATALOG[name];
    return {
      category: 'gear',
      desc: 'A recovered item from the Chapter 1 trail through Barovia.'
    };
  }

  function liveChapter() {
    const mode = global.Ravenloft && Ravenloft.mode;
    if (mode === 'chapter2' && global.Chapter2 && Chapter2.running) return Chapter2;
    if (mode === 'chapter1' && global.Chapter1 && Chapter1.running) return Chapter1;
    if (global.Chapter2 && Chapter2.running) return Chapter2;
    if (global.Chapter1 && Chapter1.running) return Chapter1;
    return null;
  }

  function currentInventory() {
    const live = liveChapter();
    if (live && Array.isArray(live.inventory)) return live.inventory.slice();
    const save = global.RavenloftSave && RavenloftSave.load ? RavenloftSave.load() : null;
    return save && Array.isArray(save.inventory) ? save.inventory.slice() : [];
  }

  function otherModalOpen() {
    return !!(global.Ravenloft && (
      Ravenloft.patchNotesOpen || Ravenloft.saveModalOpen || Ravenloft.coopModalOpen || Ravenloft.stairModalOpen
    ));
  }

  function typingTarget(el) {
    if (!el) return false;
    const tag = String(el.tagName || '').toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || el.isContentEditable;
  }

  function setStatus(text) {
    const el = document.getElementById('inventoryStatus');
    if (!el) return;
    el.textContent = text || '';
    el.hidden = !text;
    if (statusTimer) clearTimeout(statusTimer);
    if (text) {
      statusTimer = setTimeout(() => {
        if (el.textContent === text) {
          el.textContent = '';
          el.hidden = true;
        }
      }, 4200);
    }
  }

  function syncButton() {
    const btn = document.getElementById('inventoryBtn');
    const badge = document.getElementById('inventoryBadge');
    const story = global.Ravenloft && (Ravenloft.mode === 'chapter1' || Ravenloft.mode === 'chapter2');
    if (btn) btn.hidden = !story;
    const count = currentInventory().length;
    if (badge) badge.textContent = String(count);
    if (btn) btn.setAttribute('aria-label', 'Inventory, ' + count + ' item' + (count === 1 ? '' : 's') + ', shortcut I');
  }

  function renderInspect(name) {
    const panel = document.getElementById('inventoryInspect');
    const title = document.getElementById('inventoryInspectTitle');
    const body = document.getElementById('inventoryInspectBody');
    if (!panel || !title || !body) return;
    if (!name) {
      panel.hidden = true;
      title.textContent = '';
      body.textContent = '';
      return;
    }
    const spec = catalogFor(name);
    panel.hidden = false;
    title.textContent = name;
    body.textContent = spec.inspect || spec.desc || name;
    if (panel.scrollIntoView) panel.scrollIntoView({ block: 'nearest' });
    const bodyEl = document.getElementById('inventoryBody');
    if (bodyEl) bodyEl.scrollTop = 0;
  }

  function renderList() {
    const list = document.getElementById('inventoryList');
    const empty = document.getElementById('inventoryEmpty');
    if (!list) return;
    const items = currentInventory();
    list.innerHTML = '';
    if (empty) empty.hidden = items.length > 0;
    const grouped = { gear: [], consumable: [], lore: [] };
    items.forEach(name => {
      const spec = catalogFor(name);
      const cat = grouped[spec.category] ? spec.category : 'gear';
      grouped[cat].push({ name, spec });
    });
    CATEGORY_ORDER.forEach(cat => {
      const rows = grouped[cat.id];
      if (!rows.length) return;
      const section = document.createElement('section');
      section.className = 'inventorySection';
      const heading = document.createElement('h3');
      heading.textContent = cat.label;
      section.appendChild(heading);
      rows.forEach(row => {
        const card = document.createElement('article');
        card.className = 'inventoryItem';
        card.dataset.item = row.name;
        const top = document.createElement('div');
        top.className = 'inventoryItemTop';
        const nameEl = document.createElement('strong');
        nameEl.textContent = row.name;
        const badge = document.createElement('span');
        badge.className = 'inventoryCat inventoryCat-' + cat.id;
        badge.textContent = cat.label;
        top.appendChild(nameEl);
        top.appendChild(badge);
        const desc = document.createElement('p');
        desc.textContent = row.spec.desc;
        const actions = document.createElement('div');
        actions.className = 'inventoryActions';
        if (row.spec.inspect || cat.id === 'lore') {
          const inspectBtn = document.createElement('button');
          inspectBtn.type = 'button';
          inspectBtn.textContent = 'Inspect';
          inspectBtn.addEventListener('click', () => {
            selectedItem = row.name;
            renderInspect(row.name);
          });
          actions.appendChild(inspectBtn);
        }
        if (row.spec.use) {
          const useBtn = document.createElement('button');
          useBtn.type = 'button';
          useBtn.className = 'inventoryUseBtn';
          useBtn.textContent = row.spec.useLabel || 'Use';
          useBtn.addEventListener('click', () => useItem(row.name));
          actions.appendChild(useBtn);
        }
        card.appendChild(top);
        card.appendChild(desc);
        if (actions.childNodes.length) card.appendChild(actions);
        if (cat.id === 'lore') {
          card.addEventListener('click', e => {
            if (e.target && e.target.closest && e.target.closest('button')) return;
            selectedItem = row.name;
            renderInspect(row.name);
          });
        }
        section.appendChild(card);
      });
      list.appendChild(section);
    });
    if (selectedItem && items.indexOf(selectedItem) < 0) selectedItem = null;
    renderInspect(selectedItem);
    syncButton();
  }

  function useItem(name) {
    const spec = catalogFor(name);
    if (!spec.use) {
      setStatus(name + ' cannot be used.');
      return;
    }
    const live = liveChapter();
    if (!live || !live.running) {
      setStatus('Enter Chapter 1 or Chapter 2 to use pack items.');
      return;
    }
    const result = live.useInventoryItem ? live.useInventoryItem(name, spec.use) : { ok: false, message: 'The pack will not open.' };
    setStatus(result && result.message ? result.message : (result && result.ok ? 'Used ' + name + '.' : 'Nothing happened.'));
    if (result && result.ok) selectedItem = null;
    renderList();
  }

  function openInventoryModal() {
    if (!global.Ravenloft || (Ravenloft.mode !== 'chapter1' && Ravenloft.mode !== 'chapter2')) return;
    if (otherModalOpen()) return;
    const overlay = document.getElementById('inventoryOverlay');
    if (!overlay) return;
    modalOpen = true;
    overlay.hidden = false;
    Ravenloft.inventoryModalOpen = true;
    selectedItem = null;
    setStatus('');
    renderList();
    const bodyEl = document.getElementById('inventoryBody');
    if (bodyEl) bodyEl.scrollTop = 0;
    const closeBtn = document.getElementById('inventoryCloseX');
    if (closeBtn) closeBtn.focus();
  }

  function closeInventoryModal() {
    const overlay = document.getElementById('inventoryOverlay');
    modalOpen = false;
    selectedItem = null;
    if (overlay) overlay.hidden = true;
    if (global.Ravenloft) Ravenloft.inventoryModalOpen = false;
    renderInspect(null);
    syncButton();
  }

  function toggleInventoryModal() {
    if (modalOpen) closeInventoryModal();
    else openInventoryModal();
  }

  function bindUi() {
    const btn = document.getElementById('inventoryBtn');
    if (btn) {
      btn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        toggleInventoryModal();
      });
      btn.addEventListener('pointerdown', e => e.stopPropagation());
    }
    const closeX = document.getElementById('inventoryCloseX');
    const closeBtn = document.getElementById('inventoryCloseBtn');
    if (closeX) closeX.addEventListener('click', closeInventoryModal);
    if (closeBtn) closeBtn.addEventListener('click', closeInventoryModal);
    const overlay = document.getElementById('inventoryOverlay');
    if (overlay) {
      overlay.addEventListener('click', e => {
        if (e.target === overlay) closeInventoryModal();
      });
    }
    const modal = document.getElementById('inventoryModal');
    if (modal) modal.addEventListener('pointerdown', e => e.stopPropagation());
    global.addEventListener('keydown', e => {
      if (modalOpen && e.key === 'Escape') {
        e.preventDefault();
        closeInventoryModal();
        return;
      }
      if (e.key.toLowerCase() !== 'i' || e.repeat) return;
      if (typingTarget(e.target) || typingTarget(document.activeElement)) return;
      if (!global.Ravenloft || (Ravenloft.mode !== 'chapter1' && Ravenloft.mode !== 'chapter2')) return;
      if (otherModalOpen() && !modalOpen) return;
      e.preventDefault();
      toggleInventoryModal();
    });
    if (global.Ravenloft) Ravenloft.inventoryModalOpen = false;
    syncButton();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindUi);
  } else {
    bindUi();
  }

  global.RavenloftInventory = {
    catalogFor,
    open: openInventoryModal,
    close: closeInventoryModal,
    toggle: toggleInventoryModal,
    sync: function (opts) {
      syncButton();
      if (modalOpen && opts && opts.list) renderList();
    },
    get modalOpen() { return modalOpen; }
  };
})(window);

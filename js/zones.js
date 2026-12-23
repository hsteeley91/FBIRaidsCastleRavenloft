/* Data-driven chapter and zone registry for spawn, URL launch, and pickers */
(function (global) {
  const CHAPTERS = {
    sandbox: {
      id: 'sandbox',
      chapterParam: 'sandbox',
      action: 'sandbox',
      title: 'Castle Courtyard (Sandbox)',
      defaultZone: null,
      zones: []
    },
    '1': {
      id: '1',
      chapterParam: '1',
      action: 'chapter1',
      title: 'Chapter 1: Death House',
      defaultZone: 'woods',
      zones: [
        {
          id: 'woods',
          label: 'Svalich Woods',
          zoneNum: 1,
          spawn: { wx: 22.15, wy: 19.25, facingX: -1, facingY: 1 }
        },
        {
          id: 'outskirts',
          label: 'Barovia Outskirts',
          zoneNum: 2,
          spawn: { wx: 23.85, wy: 19.15, facingX: -1, facingY: -1 }
        },
        {
          id: 'death_house_1f',
          label: 'Death House · 1F',
          zoneNum: 3,
          spawn: { wx: 4.5, wy: 20.35, facingX: 0, facingY: -1 }
        },
        {
          id: 'death_house_2f',
          label: 'Death House · 2F',
          zoneNum: 4,
          spawn: { wx: 12.15, wy: 12.35, facingX: -1, facingY: 0 }
        },
        {
          id: 'death_house_3f',
          label: 'Death House · 3F',
          zoneNum: 5,
          spawn: { wx: 10.25, wy: 10.45, facingX: 1, facingY: 0 }
        },
        {
          id: 'death_house_attic',
          label: 'Death House · Attic',
          zoneNum: 6,
          spawn: { wx: 10.15, wy: 10.35, facingX: 1, facingY: 0 }
        },
        {
          id: 'death_house_dungeon_1',
          label: 'Death House · Dungeon',
          zoneNum: 7,
          spawn: { wx: 5.35, wy: 4.35, facingX: 1, facingY: 0 }
        },
        {
          id: 'death_house_dungeon_2',
          label: 'Death House · Ritual Chamber',
          zoneNum: 8,
          spawn: { wx: 10.45, wy: 4.55, facingX: 0, facingY: 1 }
        }
      ]
    }
  };

  const CHAPTER_ALIASES = {
    sandbox: 'sandbox',
    courtyard: 'sandbox',
    '0': 'sandbox',
    '1': '1',
    ch1: '1',
    chapter1: '1',
    deathhouse: '1'
  };

  const ZONE_ALIASES = {
    woods: 'woods',
    svalich: 'woods',
    '1': 'woods',
    outskirts: 'outskirts',
    barovia: 'outskirts',
    village: 'outskirts',
    '2': 'outskirts',
    death_house_1f: 'death_house_1f',
    deathhouse1f: 'death_house_1f',
    death_house: 'death_house_1f',
    deathhouse: 'death_house_1f',
    '1f': 'death_house_1f',
    dh1: 'death_house_1f',
    '3': 'death_house_1f',
    death_house_2f: 'death_house_2f',
    deathhouse2f: 'death_house_2f',
    '2f': 'death_house_2f',
    dh2: 'death_house_2f',
    '4': 'death_house_2f',
    death_house_3f: 'death_house_3f',
    deathhouse3f: 'death_house_3f',
    '3f': 'death_house_3f',
    dh3: 'death_house_3f',
    '5': 'death_house_3f',
    death_house_attic: 'death_house_attic',
    deathhouseattic: 'death_house_attic',
    attic: 'death_house_attic',
    dha: 'death_house_attic',
    '6': 'death_house_attic',
    death_house_dungeon_1: 'death_house_dungeon_1',
    deathhousedungeon1: 'death_house_dungeon_1',
    dungeon: 'death_house_dungeon_1',
    dungeon1: 'death_house_dungeon_1',
    dhd1: 'death_house_dungeon_1',
    '7': 'death_house_dungeon_1',
    death_house_dungeon_2: 'death_house_dungeon_2',
    deathhousedungeon2: 'death_house_dungeon_2',
    ritual: 'death_house_dungeon_2',
    ritualchamber: 'death_house_dungeon_2',
    dungeon2: 'death_house_dungeon_2',
    dhd2: 'death_house_dungeon_2',
    '8': 'death_house_dungeon_2'
  };

  function chapter(raw) {
    if (raw == null || raw === '') return null;
    const key = String(raw).trim().toLowerCase();
    const id = CHAPTER_ALIASES[key] || key;
    return CHAPTERS[id] || null;
  }

  function zone(chapterOrId, raw) {
    const ch = typeof chapterOrId === 'object' ? chapterOrId : chapter(chapterOrId);
    if (!ch || !ch.zones || !ch.zones.length) return null;
    if (raw == null || raw === '') {
      return ch.zones.find(z => z.id === ch.defaultZone) || ch.zones[0];
    }
    const key = String(raw).trim().toLowerCase();
    const id = ZONE_ALIASES[key] || key;
    return ch.zones.find(z => z.id === id || String(z.zoneNum) === key) || null;
  }

  function zoneByNum(chapterOrId, zoneNum) {
    const ch = typeof chapterOrId === 'object' ? chapterOrId : chapter(chapterOrId);
    if (!ch || !ch.zones) return null;
    return ch.zones.find(z => z.zoneNum === zoneNum) || null;
  }

  function resolveChar(raw, roster) {
    if (raw == null || raw === '' || !roster || !roster.length) return -1;
    const key = String(raw).trim().toLowerCase();
    const asNum = Number(key);
    if (Number.isInteger(asNum) && asNum >= 1 && asNum <= roster.length) return asNum - 1;
    return roster.findIndex(c =>
      String(c.kind).toLowerCase() === key || String(c.name).toLowerCase() === key
    );
  }

  function parseLaunchParams(search, roster) {
    const params = new URLSearchParams(search == null ? global.location.search : search);
    const chapterRaw = params.get('chapter');
    const zoneRaw = params.get('zone');
    const charRaw = params.get('char');
    const ch = chapter(chapterRaw);
    // Omit zone when the URL has no zone query so a saved Death House run can resume.
    const zn = ch && zoneRaw ? zone(ch, zoneRaw) : null;
    return {
      chapterRaw,
      zoneRaw,
      charRaw,
      chapter: ch,
      zone: zn,
      charIndex: resolveChar(charRaw, roster || global.charData || []),
      valid: !!(ch && (!zoneRaw || zn || !ch.zones.length))
    };
  }

  global.RavenloftZones = {
    chapters: CHAPTERS,
    chapter,
    zone,
    zoneByNum,
    resolveChar,
    parseLaunchParams
  };
})(window);

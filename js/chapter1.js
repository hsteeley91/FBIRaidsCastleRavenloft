/* Chapter 1: Death House — isometric Svalich Woods, Barovia outskirts, and Death House 1F/2F/3F/Attic/Dungeon */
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
    ch1Cleared: false
  };

  const PATH = [
    [22, 19], [21, 19], [20, 19], [19, 18], [18, 18], [17, 18], [16, 17],
    [15, 17], [14, 16], [13, 16], [12, 15], [11, 15], [10, 14], [9, 13],
    [8, 13], [7, 12], [6, 11], [5, 10], [4, 9], [3, 8], [3, 7]
  ];
  const PATH2 = [
    [25, 20], [24, 19], [23, 19], [22, 18], [21, 17], [20, 17],
    [19, 16], [18, 15], [17, 15], [16, 14], [15, 13], [14, 13],
    [13, 12], [12, 11], [11, 11], [10, 10], [9, 9], [8, 9],
    [7, 8], [6, 7], [5, 6], [4, 5]
  ];
  const ALLEY2 = [[16, 16], [17, 17], [18, 17], [19, 18]];
  const SPAWN_X = 22.15;
  const SPAWN_Y = 19.25;
  const SIGN_X = 20.85;
  const SIGN_Y = 18.55;
  const GATE_X = 3.15;
  const GATE_Y = 6.55;
  const WOODS_RETURN_X = 4.25;
  const WOODS_RETURN_Y = 9.05;
  const Z2_SPAWN_X = 23.85;
  const Z2_SPAWN_Y = 19.15;
  const Z2_SIGN_X = 24.55;
  const Z2_SIGN_Y = 17.55;
  const Z2_WELL_X = 19.15;
  const Z2_WELL_Y = 13.85;
  const Z2_NOTICE_X = 13.15;
  const Z2_NOTICE_Y = 10.55;
  const Z2_DOOR_X = 16.55;
  const Z2_DOOR_Y = 16.35;
  const ROSE_X = 7.55;
  const ROSE_Y = 7.15;
  const THORN_X = 8.15;
  const THORN_Y = 7.65;
  const DOORS_X = 3.55;
  const DOORS_Y = 3.35;
  const PORTICO_X = 4.25;
  const PORTICO_Y = 4.05;
  const RETURN_X = 25.35;
  const RETURN_Y = 20.55;
  const Z3_SPAWN_X = 4.5;
  const Z3_SPAWN_Y = 20.35;
  const Z3_EXIT_X = 4.5;
  const Z3_EXIT_Y = 21.35;
  const Z2_HOUSE_RETURN_X = 5.35;
  const Z2_HOUSE_RETURN_Y = 5.25;
  const Z4_SPAWN_X = 12.15;
  const Z4_SPAWN_Y = 12.35;
  const Z4_SERVANT_SPAWN_X = 12.15;
  const Z4_SERVANT_SPAWN_Y = 7.15;
  const Z3_GRAND_RETURN_X = 12.35;
  const Z3_GRAND_RETURN_Y = 13.85;
  const Z3_SERVANT_RETURN_X = 4.55;
  const Z3_SERVANT_RETURN_Y = 10.15;
  const Z3_GRAND_STAIR_X = 13.55;
  const Z3_GRAND_STAIR_Y = 13.15;
  const Z3_SERVANT_STAIR_X = 3.35;
  const Z3_SERVANT_STAIR_Y = 9.15;
  const Z4_GRAND_STAIR_X = 13.35;
  const Z4_GRAND_STAIR_Y = 11.25;
  const Z4_SERVANT_STAIR_X = 10.45;
  const Z4_SERVANT_STAIR_Y = 6.55;
  const Z4_THIRD_STAIR_X = 14.35;
  const Z4_THIRD_STAIR_Y = 6.45;
  const Z4_SECRET_DOOR_X = 8.55;
  const Z4_SECRET_DOOR_Y = 3.45;
  const Z4_THIRD_RETURN_X = 12.75;
  const Z4_THIRD_RETURN_Y = 7.25;
  const Z5_SPAWN_X = 10.25;
  const Z5_SPAWN_Y = 10.45;
  const Z5_SERVANT_SPAWN_X = 5.15;
  const Z5_SERVANT_SPAWN_Y = 8.55;
  const Z5_GRAND_STAIR_X = 13.55;
  const Z5_GRAND_STAIR_Y = 10.25;
  const Z5_SERVANT_STAIR_X = 3.35;
  const Z5_SERVANT_STAIR_Y = 8.55;
  const Z4_GRAND_LANDING_X = 12.15;
  const Z4_GRAND_LANDING_Y = 12.35;
  const Z5_GRAND_LANDING_X = 11.85;
  const Z5_GRAND_LANDING_Y = 10.45;
  const Z5_SECRET_DOOR_X = 13.55;
  const Z5_SECRET_DOOR_Y = 12.45;
  const Z5_ATTIC_STAIR_X = 14.15;
  const Z5_ATTIC_STAIR_Y = 13.45;
  const Z5_ATTIC_LANDING_X = 13.15;
  const Z5_ATTIC_LANDING_Y = 12.45;
  const Z6_SPAWN_X = 10.15;
  const Z6_SPAWN_Y = 10.35;
  const Z6_ATTIC_STAIR_X = 11.15;
  const Z6_ATTIC_STAIR_Y = 11.45;
  const Z6_ATTIC_LANDING_X = 10.15;
  const Z6_ATTIC_LANDING_Y = 10.35;
  const Z6_CHILDREN_DOOR_X = 11.55;
  const Z6_CHILDREN_DOOR_Y = 6.45;
  const Z6_SECRET_DOOR_X = 2.55;
  const Z6_SECRET_DOOR_Y = 8.55;
  const Z6_DUNGEON_STAIR_X = 1.55;
  const Z6_DUNGEON_STAIR_Y = 8.55;
  const Z6_DOLLHOUSE_X = 13.35;
  const Z6_DOLLHOUSE_Y = 4.45;
  const Z6_ROSE_X = 10.55;
  const Z6_ROSE_Y = 3.65;
  const Z6_THORN_X = 12.25;
  const Z6_THORN_Y = 3.95;
  const Z6_TRUNK_X = 5.45;
  const Z6_TRUNK_Y = 10.35;
  const Z6_DUNGEON_LANDING_X = 3.15;
  const Z6_DUNGEON_LANDING_Y = 8.55;
  const Z7_SPAWN_X = 5.35;
  const Z7_SPAWN_Y = 4.35;
  const Z7_ATTIC_STAIR_X = 4.45;
  const Z7_ATTIC_STAIR_Y = 3.35;
  const Z7_ATTIC_LANDING_X = 5.05;
  const Z7_ATTIC_LANDING_Y = 4.05;
  const Z7_RITUAL_STAIR_X = 3.15;
  const Z7_RITUAL_STAIR_Y = 17.25;
  const Z7_RITUAL_LANDING_X = 3.35;
  const Z7_RITUAL_LANDING_Y = 16.55;
  const Z7_SECRET_DOOR_X = 13.15;
  const Z7_SECRET_DOOR_Y = 20.45;
  const Z7_FOOTLOCKER_X = 16.35;
  const Z7_FOOTLOCKER_Y = 20.45;
  const Z7_SHRINE_X = 4.15;
  const Z7_SHRINE_Y = 21.15;
  const Z7_PIT_X = 5.15;
  const Z7_PIT_Y = 13.15;
  const Z7_WELL_X = 11.45;
  const Z7_WELL_Y = 8.45;
  const Z8_SPAWN_X = 10.45;
  const Z8_SPAWN_Y = 4.55;
  const Z8_STAIR_X = 10.45;
  const Z8_STAIR_Y = 3.35;
  const Z8_STAIR_LANDING_X = 10.45;
  const Z8_STAIR_LANDING_Y = 4.55;
  const Z8_SECRET_DOOR_X = 6.45;
  const Z8_SECRET_DOOR_Y = 10.45;
  const Z8_PORTCULLIS_X = 10.45;
  const Z8_PORTCULLIS_Y = 10.15;
  const Z8_ALTAR_X = 11.15;
  const Z8_ALTAR_Y = 13.55;
  const Z8_LORGHOTH_X = 11.15;
  const Z8_LORGHOTH_Y = 14.55;

  const TALK_LINES = [
    { speaker: 'Rose Durst', text: 'Please... there is a monster in our basement. Mother and Father locked us out.' },
    { speaker: 'Rose Durst', text: 'Baby Walter is still trapped on the third floor. He cannot get out by himself.' },
    { speaker: 'Thorn Durst', text: 'Please go inside and save Walter. I do not want the monster to find him.' },
    { speaker: 'Thorn Durst', text: 'The front doors will open for you. Please bring our brother back.' }
  ];

  let canvas, ctx;
  let running = false;
  let zone = 1;
  let currentZoneId = 'woods';
  let tiles = [];
  let pathSet = {};
  let obstacles = [];
  let props = [];
  let lanterns = [];
  let enemies = [];
  let npcs = [];
  let player = null;
  let camX = 0;
  let camY = 0;
  let tick = 0;
  let fog = [];
  let embers = [];
  let eyes = [];
  let mistShadows = [];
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
  let gatesReached = false;
  let signRead = false;
  let attackQueued = false;
  let interactQueued = false;
  let transition = null;
  let transitionGrace = 0;
  let dialogue = null;
  let doorsOpen = false;
  let zoneTitle = null;
  let storyFlags = {};
  let inventory = [];
  let unlockedZones = ['woods'];
  let lastSavedHp = null;
  let lastSavedXp = null;
  let lastSavedLevel = null;
  let lastSavedChar = null;
  let applyingCoopZone = false;
  let lastEnemySync = 0;
  let lastScaledPartyCount = 1;
  let stairPrompt = null;
  let stairPromptIndex = 0;
  let stairLockT = 0;
  const STAIR_LOCK_FRAMES = 36;
  const VALID_ZONE_NUMS = { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1 };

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

  function setMapSize(w, h) {
    MAP_W = w;
    MAP_H = h;
    ORIGIN_X = MAP_H * (TILE_W / 2);
  }

  function isHouseZone() {
    return currentZoneId === 'death_house_1f' || currentZoneId === 'death_house_2f' || currentZoneId === 'death_house_3f' || currentZoneId === 'death_house_attic' || currentZoneId === 'death_house_dungeon_1' || currentZoneId === 'death_house_dungeon_2' || zone === 3 || zone === 4 || zone === 5 || zone === 6 || zone === 7 || zone === 8;
  }

  function isDeathHouse3F() {
    return currentZoneId === 'death_house_3f' || zone === 5;
  }

  function isDeathHouseAttic() {
    return currentZoneId === 'death_house_attic' || zone === 6;
  }

  function isDeathHouseDungeon1() {
    return currentZoneId === 'death_house_dungeon_1' || zone === 7;
  }

  function isDeathHouseDungeon2() {
    return currentZoneId === 'death_house_dungeon_2' || zone === 8;
  }

  function isDeathHouseDungeon() {
    return isDeathHouseDungeon1() || isDeathHouseDungeon2();
  }

  function isDeathHouseInterior() {
    return isHouseZone();
  }

  function unlockDeathHousePath(throughZone) {
    unlockZone('death_house_1f');
    if (throughZone >= 4) unlockZone('death_house_2f');
    if (throughZone >= 5) unlockZone('death_house_3f');
    if (throughZone >= 6) {
      unlockZone('death_house_attic');
      setFlag('atticSecretDiscovered', true);
    }
    if (throughZone >= 7) {
      unlockZone('death_house_dungeon_1');
    }
    if (throughZone >= 8) unlockZone('death_house_dungeon_2');
  }

  function buildMap() {
    if (isDeathHouseDungeon2()) {
      buildDeathHouseDungeon2();
      return;
    }
    if (isDeathHouseDungeon1()) {
      buildDeathHouseDungeon1();
      return;
    }
    if (isDeathHouseAttic()) {
      buildDeathHouseAttic();
      return;
    }
    if (isDeathHouse3F()) {
      buildDeathHouse3F();
      return;
    }
    if (zone === 4 || currentZoneId === 'death_house_2f') {
      buildDeathHouse2F();
      return;
    }
    if (zone === 3) {
      buildDeathHouse1F();
      return;
    }
    if (zone === 2) {
      buildOutskirtsMap();
      return;
    }
    setMapSize(26, 26);
    tiles = [];
    pathSet = {};
    obstacles = [];
    props = [];
    lanterns = [];
    npcs = [];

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

  function coopPartyCount() {
    if (global.Coop && global.Coop.connected) return Math.max(1, global.Coop.partyCount || (global.Coop.players && global.Coop.players.length) || 1);
    return 1;
  }

  function coopHpMultiplier(count) {
    const n = Math.max(1, count || 1);
    if (n <= 1) return 1;
    return 1 + 0.6 * (n - 1);
  }

  function scaledEnemyHp(baseMaxHp, count) {
    return Math.max(1, Math.round(baseMaxHp * coopHpMultiplier(count)));
  }

  function extraEnemyCount(count) {
    if (count >= 5) return 2;
    if (count >= 3) return 1;
    return 0;
  }

  function baseEnemyHp(kind) {
    if (kind === 'crawler' || kind === 'rat' || kind === 'spider') return 3;
    if (kind === 'broom') return 4;
    if (kind === 'armor') return 8;
    if (kind === 'specter') return 11;
    if (kind === 'ghoul') return 7;
    if (kind === 'grick') return 9;
    if (kind === 'ghast') return 12;
    if (kind === 'lorghoth') return 28;
    if (kind === 'stalker' || kind === 'hound' || kind === 'servant') return 5;
    return 4;
  }

  function enemyXp(kind) {
    if (kind === 'crawler' || kind === 'rat' || kind === 'spider') return 20;
    if (kind === 'broom') return 40;
    if (kind === 'armor') return 50;
    if (kind === 'specter') return 80;
    if (kind === 'ghoul') return 45;
    if (kind === 'grick') return 55;
    if (kind === 'ghast') return 70;
    if (kind === 'lorghoth') return 150;
    if (kind === 'stalker' || kind === 'hound') return 40;
    if (kind === 'servant') return 35;
    return 30;
  }

  function makeEnemy(kind, wx, wy, homeR) {
    const baseMaxHp = baseEnemyHp(kind);
    const maxHp = scaledEnemyHp(baseMaxHp, coopPartyCount());
    return {
      kind, wx, wy, homeX: wx, homeY: wy, homeR: homeR || 1.4,
      vx: 0, vy: 0, facingX: 1, facingY: 0,
      hp: maxHp,
      maxHp,
      baseMaxHp,
      walkT: Math.floor(hash(wx, wy) * 20),
      flashT: 0, hurtT: 0, knockX: 0, knockY: 0,
      aggro: false, attackCool: 40, windupT: 0, strikeT: 0,
      dead: false, dissolveT: 0, showHpT: 0, rootT: 0,
      xp: enemyXp(kind),
      id: kind + wx + ',' + wy
    };
  }

  function walkableSpawnNear(wx, wy) {
    const offsets = [
      [0.72, 0.18], [-0.72, 0.22], [0.28, 0.74], [-0.34, -0.7],
      [0.92, -0.38], [-0.88, 0.46], [0.16, -0.92], [-0.18, 0.9]
    ];
    for (let i = 0; i < offsets.length; i++) {
      const nx = wx + offsets[i][0];
      const ny = wy + offsets[i][1];
      if (!blocked(nx, ny, 0.26)) return { wx: nx, wy: ny };
    }
    return null;
  }

  function addCoopExtraEnemies() {
    if (!coopHost()) return;
    const extra = extraEnemyCount(coopPartyCount());
    if (extra <= 0 || !enemies.length) return;
    const templates = zone === 8
      ? [{ kind: 'shadow', from: 0 }, { kind: 'ghoul', from: 0 }]
      : (zone === 7
      ? [{ kind: 'ghoul', from: 0 }, { kind: 'grick', from: 1 }]
      : (zone === 6
      ? [{ kind: 'spider', from: 1 }, { kind: 'shadow', from: 0 }]
      : (zone === 5
      ? [{ kind: 'shadow', from: 1 }, { kind: 'broom', from: 0 }]
      : (zone === 4
        ? [{ kind: 'shadow', from: 1 }, { kind: 'servant', from: 2 }]
        : (zone === 3
          ? [{ kind: 'rat', from: 1 }, { kind: 'crawler', from: 0 }]
          : (zone === 2
            ? [{ kind: 'hound', from: 0 }, { kind: 'hound', from: 0 }]
            : [{ kind: 'wolf', from: 0 }, { kind: 'stalker', from: 1 }]))))));
    for (let i = 0; i < extra; i++) {
      const spec = templates[i] || templates[0];
      const src = enemies[Math.min(spec.from, enemies.length - 1)];
      const spot = walkableSpawnNear(src.homeX != null ? src.homeX : src.wx, src.homeY != null ? src.homeY : src.wy);
      if (!spot) continue;
      enemies.push(makeEnemy(spec.kind, spot.wx, spot.wy, src.homeR || 1.1));
    }
  }

  function spawnEncounters() {
    if (zone === 8) {
      enemies = [];
      if (storyFlags.lorghothAwakened && !storyFlags.lorghothDefeated) {
        enemies.push(makeEnemy('lorghoth', Z8_LORGHOTH_X, Z8_LORGHOTH_Y, 1.15));
      }
    } else if (zone === 7) {
      enemies = [
        makeEnemy('ghoul', 8.15, 17.15, 0.82),
        makeEnemy('ghoul', 17.35, 17.15, 0.78),
        makeEnemy('grick', 13.15, 16.45, 0.7),
        makeEnemy('ghast', 9.15, 20.55, 0.88),
        makeEnemy('ghast', 11.15, 20.85, 0.88)
      ];
      if (storyFlags.shrineShadowsTriggered) {
        enemies.push(makeEnemy('shadow', 3.35, 21.15, 0.7));
        enemies.push(makeEnemy('shadow', 5.25, 21.35, 0.7));
      }
    } else if (zone === 6) {
      enemies = [
        makeEnemy('shadow', 4.55, 8.55, 0.72),
        makeEnemy('spider', 5.35, 9.45, 0.58)
      ];
    } else if (zone === 5) {
      enemies = [
        makeEnemy('broom', 3.15, 13.15, 0.62),
        makeEnemy('specter', 11.25, 15.55, 0.88)
      ];
    } else if (zone === 4) {
      enemies = [
        makeEnemy('armor', 6.35, 11.15, 1.15),
        makeEnemy('armor', 10.45, 10.85, 0.95),
        makeEnemy('shadow', 5.25, 4.55, 0.85),
        makeEnemy('servant', 13.15, 7.15, 0.78),
        makeEnemy('shadow', 8.45, 15.55, 0.92)
      ];
    } else if (zone === 3) {
      enemies = [
        makeEnemy('crawler', 14.15, 3.15, 0.72),
        makeEnemy('rat', 15.25, 3.85, 0.64)
      ];
    } else if (zone === 2) {
      enemies = [makeEnemy('hound', 18.35, 17.45, 1.05)];
    } else {
      enemies = [
        makeEnemy('wolf', 18.4, 16.6, 1.5),
        makeEnemy('stalker', 12.2, 13.4, 1.6),
        makeEnemy('wolf', 6.4, 9.6, 1.4)
      ];
    }
    addCoopExtraEnemies();
    lastScaledPartyCount = coopPartyCount();
  }

  function rescaleEnemiesForParty(count) {
    const next = Math.max(1, count || 1);
    enemies.forEach(e => {
      const base = e.baseMaxHp || baseEnemyHp(e.kind);
      e.baseMaxHp = base;
      const newMax = scaledEnemyHp(base, next);
      if (e.dead) {
        e.maxHp = newMax;
        e.hp = 0;
        return;
      }
      const ratio = e.maxHp > 0 ? (e.hp / e.maxHp) : 1;
      e.maxHp = newMax;
      e.hp = Math.max(1, Math.min(newMax, Math.round(newMax * ratio)));
      e.showHpT = Math.max(e.showHpT || 0, 90);
    });
    lastScaledPartyCount = next;
    lastEnemySync = 0;
  }

  function syncPartyScale() {
    if (!running) return;
    const next = coopPartyCount();
    if (next === lastScaledPartyCount) return;
    rescaleEnemiesForParty(next);
  }

  function isHouseFloor(c, r) {
    if (c < 0 || r < 0 || c >= MAP_W || r >= MAP_H) return false;
    const t = tiles[r] && tiles[r][c];
    return t === 1 || t === 2 || t === 3 || t === 5 || t === 6;
  }

  const HOUSE_WALL_CUTAWAY_H = 12;
  const HOUSE_WALL_BACKDROP_H = 24;

  function houseTileAt(c, r) {
    if (c < 0 || r < 0 || c >= MAP_W || r >= MAP_H || !tiles[r]) return 0;
    return tiles[r][c] || 0;
  }

  function isHouseWallTile(c, r) {
    return houseTileAt(c, r) === 4;
  }

  function isHouseBackdropWall(c, r) {
    if (!isHouseWallTile(c, r)) return false;
    const north = r <= 2;
    const west = c <= 2;
    const east = c >= MAP_W - 3;
    return north && (west || east);
  }

  function houseWallHeightFor(c, r) {
    return isHouseBackdropWall(c, r) ? HOUSE_WALL_BACKDROP_H : HOUSE_WALL_CUTAWAY_H;
  }

  function distToHouseWall(c, r, dc, dr) {
    let n = 1;
    while (n < 10 && isHouseFloor(c + dc * n, r + dr * n)) n++;
    return n;
  }

  function houseOpenWidth(c, r) {
    if (!isHouseFloor(c, r)) return 0;
    return distToHouseWall(c, r, 1, 0) + distToHouseWall(c, r, -1, 0) - 1;
  }

  function houseOpenHeight(c, r) {
    if (!isHouseFloor(c, r)) return 0;
    return distToHouseWall(c, r, 0, 1) + distToHouseWall(c, r, 0, -1) - 1;
  }

  function extraHouseDoorwayAxis(c, r) {
    if (!isHouseFloor(c, r)) return null;
    const extras = isDeathHouseDungeon2()
      ? [
          { axis: 'ew', tiles: [[7, 4], [7, 5], [6, 10], [7, 10]] },
          { axis: 'ns', tiles: [[10, 7], [11, 7], [9, 10], [10, 10], [11, 10], [12, 10]] }
        ]
      : (isDeathHouseDungeon1()
      ? [
          { axis: 'ew', tiles: [[7, 3], [7, 4], [8, 8], [8, 9], [5, 16], [5, 17], [11, 16], [11, 17], [15, 16], [15, 17], [7, 20], [7, 21], [13, 20], [13, 21]] },
          { axis: 'ns', tiles: [[4, 6], [5, 6], [4, 11], [5, 11], [5, 15], [6, 15], [3, 19], [4, 19]] }
        ]
      : (isDeathHouseAttic()
      ? [
          { axis: 'ns', tiles: [[4, 6], [5, 6], [11, 6], [12, 6], [11, 13], [12, 13]] },
          { axis: 'ew', tiles: [[7, 8], [7, 9], [2, 8], [2, 9]] }
        ]
      : (isDeathHouse3F()
      ? [
          { axis: 'ew', tiles: [[6, 3], [6, 4], [13, 3], [13, 4]] },
          { axis: 'ns', tiles: [[9, 7], [10, 7], [11, 7], [10, 13], [11, 13], [12, 13]] },
          { axis: 'ew', tiles: [[7, 8], [7, 9], [7, 16], [5, 12], [6, 12], [7, 12]] },
          { axis: 'ns', tiles: [[3, 18], [4, 18], [5, 18]] }
        ]
      : ((currentZoneId === 'death_house_2f' || zone === 4)
        ? [
            { axis: 'ns', tiles: [[10, 8], [11, 8], [12, 8], [13, 8], [14, 8], [15, 8], [11, 9], [12, 9], [13, 9]] },
            { axis: 'ns', tiles: [[6, 17], [7, 17], [8, 17], [9, 17], [10, 17], [6, 18], [7, 18], [8, 18], [9, 18], [10, 18]] }
          ]
        : [
            { axis: 'ns', tiles: [[12, 5], [13, 5], [14, 5], [15, 5]] },
            { axis: 'ns', tiles: [[6, 8], [7, 8], [8, 8], [6, 10], [7, 10], [8, 10]] }
          ]))));
    for (let i = 0; i < extras.length; i++) {
      if (extras[i].tiles.some(t => t[0] === c && t[1] === r)) return extras[i].axis;
    }
    return null;
  }

  function houseDoorwayAxis(c, r) {
    if (!isHouseFloor(c, r)) return null;
    const ow = houseOpenWidth(c, r);
    const oh = houseOpenHeight(c, r);
    const ns = isHouseFloor(c, r - 1) && isHouseFloor(c, r + 1) && ow <= 4 &&
      (ow < houseOpenWidth(c, r - 1) || ow < houseOpenWidth(c, r + 1));
    const ew = isHouseFloor(c - 1, r) && isHouseFloor(c + 1, r) && oh <= 4 &&
      (oh < houseOpenHeight(c - 1, r) || oh < houseOpenHeight(c + 1, r));
    if (ns && !ew) return 'ns';
    if (ew && !ns) return 'ew';
    if (ns && ew) return ow <= oh ? 'ns' : 'ew';
    if (ow <= 4 && isHouseFloor(c, r - 1) && !isHouseFloor(c, r + 1) && ow < houseOpenWidth(c, r - 1)) return 'ns';
    if (ow <= 4 && isHouseFloor(c, r + 1) && !isHouseFloor(c, r - 1) && ow < houseOpenWidth(c, r + 1)) return 'ns';
    return extraHouseDoorwayAxis(c, r);
  }

  function houseWallOcclusionAlpha(p, h) {
    if (h <= HOUSE_WALL_CUTAWAY_H) return 1;
    let alpha = 1;
    const consider = (wx, wy) => {
      const dist = Math.hypot(wx - p.wx, wy - p.wy);
      if (dist > 1.7) return;
      if ((p.wx + p.wy) + 0.02 < wx + wy) return;
      alpha = Math.min(alpha, 0.26 + Math.max(0, dist - 0.45) * 0.55);
    };
    if (player) consider(player.wx, player.wy);
    enemies.forEach(e => {
      if (!e.dead) consider(e.wx, e.wy);
    });
    props.forEach(pr => {
      if (pr.kind === 'iwall' || pr.kind === 'lantern') return;
      consider(pr.wx, pr.wy);
    });
    coopRemotesInZone().forEach(rm => {
      consider(rm.rx != null ? rm.rx : rm.wx, rm.ry != null ? rm.ry : rm.wy);
    });
    return alpha;
  }

  function blocked(wx, wy, radius) {
    if (wx < 0.85 || wy < 0.85 || wx > MAP_W - 0.85 || wy > MAP_H - 0.85) return true;
    if (isHouseZone()) {
      const reach = Math.max(0.12, radius * 0.92);
      const samples = [
        [0, 0], [reach, 0], [-reach, 0], [0, reach], [0, -reach],
        [reach * 0.7, reach * 0.7], [-reach * 0.7, reach * 0.7],
        [reach * 0.7, -reach * 0.7], [-reach * 0.7, -reach * 0.7]
      ];
      for (let i = 0; i < samples.length; i++) {
        if (!isHouseFloor(Math.floor(wx + samples[i][0]), Math.floor(wy + samples[i][1]))) return true;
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

  function spawnPlayer(wx, wy, facingX, facingY, carry) {
    const idx = global.Ravenloft && global.Ravenloft.active != null ? global.Ravenloft.active : 0;
    const data = charData[idx];
    player = {
      idx,
      kind: data.kind,
      name: data.name,
      wx: wx == null ? SPAWN_X : wx,
      wy: wy == null ? SPAWN_Y : wy,
      facingX: facingX == null ? -1 : facingX,
      facingY: facingY == null ? 1 : facingY,
      facing: -1,
      walkT: 0,
      moving: false,
      attacking: false,
      attackFrame: 0,
      attackFrameT: 0,
      attackCool: 0,
      attackFired: false,
      hitIds: {},
      hp: carry && carry.hp != null ? carry.hp : DEFAULT_HP,
      maxHp: carry && carry.maxHp != null ? carry.maxHp : DEFAULT_HP,
      xp: carry && carry.xp != null ? carry.xp : 0,
      xpToNext: carry && carry.xpToNext ? carry.xpToNext : XP_TO_LEVEL,
      level: carry && carry.level ? carry.level : 1,
      atk: carry && carry.atk ? carry.atk : DEFAULT_ATK,
      skillKCool: carry && carry.skillKCool ? carry.skillKCool : 0,
      skillKMax: carry && carry.skillKMax ? carry.skillKMax : 0,
      skillLCool: carry && carry.skillLCool ? carry.skillLCool : 0,
      skillLMax: carry && carry.skillLMax ? carry.skillLMax : 0,
      huntersMarkT: carry && carry.huntersMarkT ? carry.huntersMarkT : 0,
      spiritGuardiansT: carry && carry.spiritGuardiansT ? carry.spiritGuardiansT : 0,
      spiritPulseT: carry && carry.spiritPulseT ? carry.spiritPulseT : 0,
      nobleRallyT: carry && carry.nobleRallyT ? carry.nobleRallyT : 0,
      wardT: carry && carry.wardT ? carry.wardT : 0,
      flashT: 0,
      invulnT: 0,
      hurtT: 0,
      knockX: 0,
      knockY: 0,
      downed: !!(carry && carry.downed),
      downT: carry && carry.downT ? carry.downT : 0,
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

  function defaultCharStats() {
    if (global.RavenloftSave && RavenloftSave.defaultStats) return RavenloftSave.defaultStats();
    return { level: 1, xp: 0, xpToNext: XP_TO_LEVEL, hp: DEFAULT_HP, maxHp: DEFAULT_HP, atk: DEFAULT_ATK };
  }

  function blankRuntimeStats() {
    return Object.assign(defaultCharStats(), {
      skillKCool: 0, skillKMax: 0, skillLCool: 0, skillLMax: 0,
      huntersMarkT: 0, spiritGuardiansT: 0, spiritPulseT: 0,
      nobleRallyT: 0, wardT: 0, downed: false, downT: 0
    });
  }

  function ensurePartyProgression() {
    PARTY_IDS.forEach(id => {
      if (!partyProgression[id]) partyProgression[id] = blankRuntimeStats();
    });
  }

  function snapshotPlayerStats() {
    if (!player) return blankRuntimeStats();
    return {
      level: player.level || 1,
      xp: player.xp || 0,
      xpToNext: player.xpToNext || XP_TO_LEVEL,
      hp: player.hp,
      maxHp: player.maxHp,
      atk: player.atk || DEFAULT_ATK,
      skillKCool: player.skillKCool || 0,
      skillKMax: player.skillKMax || 0,
      skillLCool: player.skillLCool || 0,
      skillLMax: player.skillLMax || 0,
      huntersMarkT: player.huntersMarkT || 0,
      spiritGuardiansT: player.spiritGuardiansT || 0,
      spiritPulseT: player.spiritPulseT || 0,
      nobleRallyT: player.nobleRallyT || 0,
      wardT: player.wardT || 0,
      downed: !!player.downed,
      downT: player.downT || 0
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
    player.skillKMax = stats.skillKMax || 0;
    player.skillLCool = stats.skillLCool || 0;
    player.skillLMax = stats.skillLMax || 0;
    player.huntersMarkT = stats.huntersMarkT || 0;
    player.spiritGuardiansT = stats.spiritGuardiansT || 0;
    player.spiritPulseT = stats.spiritPulseT || 0;
    player.nobleRallyT = stats.nobleRallyT || 0;
    player.wardT = stats.wardT || 0;
    player.downed = !!stats.downed;
    player.downT = stats.downT || 0;
    player.attacking = false;
    player.attackCool = 0;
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
      player.idx = idx;
      player.kind = data.kind;
      player.name = data.name;
      player.cellW = data.cellW;
      player.w = data.w;
      player.h = data.h;
      loadProgressionFor(player.kind);
    }
    return characters[player.idx];
  }

  function syncActiveCharacter() {
    if (!player) return null;
    return currentChar();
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

  function coopOn() {
    return !!(global.Coop && global.Coop.connected && global.Coop.mode !== 'arena');
  }

  function coopHost() {
    return coopOn() && global.Coop.isHost();
  }

  function coopGuest() {
    return coopOn() && !global.Coop.isHost();
  }

  function hurtEnemy(e, damage, kx, ky, spark) {
    if (e.dead) return;
    if (coopGuest()) {
      e.flashT = 8;
      e.showHpT = 90;
      const gs = isoToScreen(e.wx, e.wy);
      spawnSparks(gs.x, gs.y - 18, spark, 10);
      spawnSparks(gs.x, gs.y - 18, '#ffffff', 4);
      spawnFloat(gs.x, gs.y - 36, String(damage), '#fff4b0');
      global.Coop.send({
        type: 'enemy_hit',
        id: e.id,
        damage: damage,
        kx: kx,
        ky: ky,
        spark: spark
      });
      return;
    }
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
      grantXp(e.xp);
      spawnFloat(s.x, s.y - 50, '+' + e.xp + ' XP', '#c9a227');
      if (e.kind === 'lorghoth') onLorghothDefeated();
    }
  }

  function basicDamage() {
    let dmg = player && player.atk ? player.atk : DEFAULT_ATK;
    if (player && player.huntersMarkT > 0) dmg += 2;
    return dmg;
  }

  function hurtPlayer(dmg, kx, ky) {
    if (!player || player.downed || player.invulnT > 0 || player.wardT > 0) return;
    player.hp = Math.max(0, player.hp - dmg);
    player.flashT = 10;
    player.invulnT = 48;
    player.hurtT = 10;
    player.knockX = kx;
    player.knockY = ky;
    const s = isoToScreen(player.wx, player.wy);
    spawnSparks(s.x, s.y - 20, '#ff4060', 8);
    spawnFloat(s.x, s.y - 40, String(dmg), '#ff8a8a');
    requestAutosave('hp');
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
    if (coopOn()) {
      global.Coop.send({
        type: 'attack',
        wx: player.wx,
        wy: player.wy,
        facingX: player.facingX,
        facingY: player.facingY,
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
      radius: extra.radius || 0.55
    });
    const s = isoToScreen(player.wx, player.wy);
    spawnSparks(s.x, s.y - 22, extra.spark || spec.spark, 6);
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
      for (const e of enemies) {
        if (e.dead) continue;
        if (Math.hypot(e.wx - b.wx, e.wy - b.wy) < (b.radius || 0.55)) {
          const len = Math.hypot(b.vx, b.vy) || 1;
          hurtEnemy(e, b.damage, (b.vx / len) * b.knock, (b.vy / len) * b.knock, b.spark || '#ffb040');
          hit = true;
          break;
        }
      }
      if (blocked(b.wx, b.wy, 0.08) || b.life <= 0) hit = true;
      if (hit) bolts.splice(i, 1);
    }
  }

  function coopPartyTargets() {
    const list = [];
    if (player && !player.downed) {
      list.push({ local: true, id: 'local', wx: player.wx, wy: player.wy, downed: false });
    }
    if (coopOn()) {
      global.Coop.remoteList().forEach(r => {
        if (!r || r.downed) return;
        if (r.zone && currentZoneId && r.zone !== currentZoneId) return;
        list.push({
          local: false,
          id: r.playerId,
          wx: r.rx != null ? r.rx : r.wx,
          wy: r.ry != null ? r.ry : r.wy,
          downed: false
        });
      });
    }
    return list;
  }

  function nearestPartyTarget(e) {
    const party = coopPartyTargets();
    let best = null;
    let bestD = 99;
    party.forEach(p => {
      const d = Math.hypot(e.wx - p.wx, e.wy - p.wy);
      if (d < bestD) {
        bestD = d;
        best = p;
      }
    });
    return best ? { target: best, dist: bestD } : { target: null, dist: 99 };
  }

  function updateEnemies() {
    if (coopGuest()) {
      enemies.forEach(e => {
        if (e.flashT > 0) e.flashT--;
        if (e.showHpT > 0) e.showHpT--;
        if (e.dead) e.dissolveT++;
        else e.walkT++;
      });
      return;
    }
    enemies.forEach(e => {
      if (e.flashT > 0) e.flashT--;
      if (e.showHpT > 0) e.showHpT--;
      if (e.dead) {
        e.dissolveT++;
        return;
      }
      if (e.rootT > 0) e.rootT--;
      if (e.hurtT > 0) {
        e.hurtT--;
        trySlide(e, e.knockX, e.knockY, 0.26);
        e.knockX *= 0.82;
        e.knockY *= 0.82;
        return;
      }
      const hunt = nearestPartyTarget(e);
      const dist = hunt.dist;
      const quarry = hunt.target;
      const aggroRange = e.kind === 'lorghoth' ? 5.2 : (e.kind === 'broom' ? 4.4 : (e.kind === 'specter' || e.kind === 'ghast' ? 4.0 : 3.4));
      if (dist < aggroRange && quarry) e.aggro = true;
      if (e.aggro && dist > 6.2) e.aggro = false;
      if (e.attackCool > 0) e.attackCool--;

      if (e.windupT > 0) {
        e.windupT--;
        if (e.windupT === 0) e.strikeT = e.kind === 'lorghoth' ? 14 : (e.kind === 'broom' ? 7 : 10);
        return;
      }
      if (e.strikeT > 0) {
        e.strikeT--;
        const strikeAt = e.kind === 'lorghoth' ? 8 : (e.kind === 'broom' ? 4 : 6);
        const strikeRange = e.kind === 'lorghoth' ? 1.18 : (e.kind === 'broom' ? 0.82 : (e.kind === 'specter' || e.kind === 'ghast' ? 0.78 : 0.72));
        if (e.strikeT === strikeAt && quarry && dist < strikeRange) {
          const dx = quarry.wx - e.wx, dy = quarry.wy - e.wy;
          const len = Math.hypot(dx, dy) || 1;
          const dmg = e.kind === 'lorghoth' ? 3 : (e.kind === 'specter' || e.kind === 'ghast' ? 2 : 1);
          if (quarry.local) hurtPlayer(dmg, (dx / len) * 0.12, (dy / len) * 0.12);
          else if (coopHost()) {
            global.Coop.send({
              type: 'player_hit',
              targetId: quarry.id,
              dmg: dmg,
              kx: (dx / len) * 0.12,
              ky: (dy / len) * 0.12
            });
          }
        }
        return;
      }

      let tx, ty;
      if (e.aggro && quarry) {
        tx = quarry.wx;
        ty = quarry.wy;
      } else {
        const ang = tick / 50 + e.homeX;
        tx = e.homeX + Math.cos(ang) * e.homeR * 0.55;
        ty = e.homeY + Math.sin(ang * 0.8) * e.homeR * 0.55;
      }
      const dx = tx - e.wx, dy = ty - e.wy;
      const d = Math.hypot(dx, dy) || 1;
      e.facingX = dx / d;
      e.facingY = dy / d;
      const reach = e.kind === 'lorghoth' ? 1.05 : (e.kind === 'broom' ? 0.74 : (e.kind === 'specter' || e.kind === 'ghast' ? 0.7 : 0.62));
      if (e.aggro && dist < reach && e.attackCool <= 0) {
        e.windupT = e.kind === 'lorghoth' ? 36 : (e.kind === 'broom' ? 9 : (e.kind === 'specter' || e.kind === 'ghast' ? 24 : 16));
        e.attackCool = e.kind === 'lorghoth' ? 96 : (e.kind === 'broom' ? 38 : (e.kind === 'specter' || e.kind === 'ghast' ? 78 : 70));
        return;
      }
      const kindSpd = e.kind === 'lorghoth' ? 0.58 : (e.kind === 'armor' || e.kind === 'ghast' ? 0.72 : (e.kind === 'broom' || e.kind === 'grick' ? 1.48 : (e.kind === 'specter' ? 0.86 : 1)));
      const spd = (e.aggro ? 0.048 : 0.026) * kindSpd * (e.rootT > 0 ? 0 : 1);
      if (d > 0.18 && spd > 0) {
        trySlide(e, (dx / d) * spd, (dy / d) * spd, 0.26);
        e.walkT++;
      }
    });
  }

  function xpToNextForLevel(level) {
    if (global.RavenloftSave && RavenloftSave.xpToNextForLevel) {
      return RavenloftSave.xpToNextForLevel(level);
    }
    return XP_TO_LEVEL * Math.max(1, level || 1);
  }

  function maxHpForLevel(level) {
    if (global.RavenloftSave && RavenloftSave.maxHpForLevel) {
      return RavenloftSave.maxHpForLevel(level);
    }
    return DEFAULT_HP + (Math.max(1, level || 1) - 1) * 2;
  }

  function atkForLevel(level) {
    if (global.RavenloftSave && RavenloftSave.atkForLevel) {
      return RavenloftSave.atkForLevel(level);
    }
    return DEFAULT_ATK + (Math.max(1, level || 1) - 1);
  }

  function skillsFor(kind) {
    return CLASS_SKILLS[kind] || CLASS_SKILLS.ismark;
  }

  function unlockedSkillName(kind, level) {
    const skills = skillsFor(kind);
    if (level === 2) return skills.k.name + ' [K]';
    if (level === 3) return skills.l.name + ' [L]';
    return '';
  }

  function cloneFlags(src) {
    const flags = {};
    Object.keys(DEFAULT_FLAGS).forEach(key => { flags[key] = DEFAULT_FLAGS[key]; });
    if (src && typeof src === 'object') {
      Object.keys(src).forEach(key => { flags[key] = src[key]; });
    }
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
    if (!zoneId) return;
    if (unlockedZones.indexOf(zoneId) < 0) unlockedZones.push(zoneId);
  }

  function addItem(name) {
    if (!name) return false;
    if (inventory.indexOf(name) >= 0) return false;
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
      spawnSparks(s.x, s.y - 18, '#7dff9a', 10);
      requestAutosave('hp');
    }
    return gained;
  }

  function grantWard(frames) {
    if (!player || player.downed) return false;
    const life = Math.max(60, frames || 180);
    player.wardT = Math.max(player.wardT || 0, life);
    player.invulnT = Math.max(player.invulnT || 0, life);
    addSkillFx({ type: 'ward', wx: player.wx, wy: player.wy, life: life, max: life, color: '#ffe08a', follow: true });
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
      if (player.hp >= player.maxHp) {
        return { ok: false, message: player.name + ' is already at full health.' };
      }
      const gained = healActive(spec.amount || 8);
      consumeItem(name);
      const message = player.name + ' uses the ' + name + ' and recovers ' + gained + ' HP (' + player.hp + '/' + player.maxHp + ').';
      banner = { text: message, life: 160 };
      return { ok: true, message: message, hp: player.hp, maxHp: player.maxHp };
    }
    if (spec.type === 'ward') {
      grantWard(spec.frames || 180);
      consumeItem(name);
      const message = player.name + ' reads the ' + name + '. A brief golden ward settles over the hunter.';
      banner = { text: message, life: 160 };
      return { ok: true, message: message, wardT: player.wardT };
    }
    return { ok: false, message: name + ' cannot be used.' };
  }

  function tryLevelUp() {
    if (!player) return false;
    if (!player.xpToNext) player.xpToNext = xpToNextForLevel(player.level || 1);
    let leveled = false;
    let lastUnlock = '';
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
      spawnSparks(s.x, s.y - 24, '#ffe08a', 16);
    }
    if (leveled) {
      persistActiveProgression();
      const unlockText = lastUnlock ? ' · Unlocked: ' + lastUnlock : '';
      banner = {
        text: 'LEVEL ' + player.level + '! +2 Max HP · +1 ATK' + unlockText,
        life: 180
      };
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
    if (global.RavenloftSave && RavenloftSave.autosave) {
      RavenloftSave.autosave(reason || 'chapter1');
    }
  }

  function facingVec() {
    const len = Math.hypot(player.facingX, player.facingY) || 1;
    return { dx: player.facingX / len, dy: player.facingY / len };
  }

  function nearestEnemy(maxDist) {
    let best = null;
    let bestD = maxDist == null ? 99 : maxDist;
    enemies.forEach(e => {
      if (e.dead) return;
      const d = worldDist(e, player);
      if (d < bestD) {
        bestD = d;
        best = e;
      }
    });
    return best;
  }

  function hitEnemiesInRadius(radius, damage, knock, spark) {
    let hits = 0;
    enemies.forEach(e => {
      if (e.dead) return;
      const dist = worldDist(e, player);
      if (dist > radius) return;
      const dx = e.wx - player.wx;
      const dy = e.wy - player.wy;
      const len = Math.hypot(dx, dy) || 1;
      hurtEnemy(e, damage, (dx / len) * knock, (dy / len) * knock, spark);
      hits++;
    });
    return hits;
  }

  function addSkillFx(fx) {
    skillFx.push(fx);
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
    if (!player || player.downed) return false;
    const spec = skillsFor(player.kind)[slot];
    if (!spec || (player.level || 1) < spec.level) return false;
    const cool = slot === 'k' ? player.skillKCool : player.skillLCool;
    return !(cool > 0);
  }

  function castSecondWind() {
    player.hp = Math.min(player.maxHp, player.hp + 4);
    const s = isoToScreen(player.wx, player.wy);
    spawnFloat(s.x, s.y - 48, '+4', '#ffe08a');
    spawnSparks(s.x, s.y - 18, '#e0a040', 14);
    spawnSparks(s.x, s.y - 18, '#ffe9a0', 10);
    addSkillFx({ type: 'surge', wx: player.wx, wy: player.wy, life: 28, max: 28, color: '#e0a040' });
    broadcastPartyHeal(2, 2.2, null);
  }

  function castActionSurge() {
    const dmg = (player.atk || DEFAULT_ATK) + 2;
    hitEnemiesInRadius(1.7, dmg, 0.16, '#d8e0ee');
    addSkillFx({ type: 'whirl', wx: player.wx, wy: player.wy, life: 22, max: 22, color: '#d8e0ee' });
    player.attacking = true;
    player.attackFrame = 1;
    player.attackFrameT = 0;
    player.attackFired = true;
    player.hitIds = {};
    enemies.forEach(e => { player.hitIds[e.id] = true; });
  }

  function castEldritchBlast() {
    const spec = ATTACKS[player.kind];
    fireBolt(spec, {
      damage: (player.atk || DEFAULT_ATK) + 1,
      knock: 5.2,
      speed: 0.2,
      life: 78,
      color: '#7a3cff',
      core: '#efe8ff',
      trailColor: '#b080ff',
      spark: '#d8d0ff',
      radius: 0.62
    });
  }

  function castHexbladeSmite() {
    const dmg = (player.atk || DEFAULT_ATK) + 3;
    hitEnemiesInRadius(1.45, dmg, 0.18, '#c080ff');
    addSkillFx({ type: 'shock', wx: player.wx, wy: player.wy, life: 36, max: 36, color: '#b060ff' });
  }

  function castDivineSmite() {
    const dmg = (player.atk || DEFAULT_ATK) + 2;
    enemies.forEach(e => {
      if (e.dead) return;
      if (worldDist(e, player) > 1.5) return;
      const dx = e.wx - player.wx, dy = e.wy - player.wy;
      const len = Math.hypot(dx, dy) || 1;
      hurtEnemy(e, dmg, (dx / len) * 0.14, (dy / len) * 0.14, '#ffe08a');
      addSkillFx({ type: 'pillar', wx: e.wx, wy: e.wy, life: 26, max: 26, color: '#ffe08a' });
    });
    addSkillFx({ type: 'pillar', wx: player.wx, wy: player.wy, life: 22, max: 22, color: '#fff2a0' });
  }

  function castLayOnHands() {
    player.hp = Math.min(player.maxHp, player.hp + 6);
    player.wardT = 96;
    player.invulnT = Math.max(player.invulnT, 96);
    const s = isoToScreen(player.wx, player.wy);
    spawnFloat(s.x, s.y - 48, '+6', '#fff2a0');
    spawnSparks(s.x, s.y - 18, '#ffe08a', 16);
    addSkillFx({ type: 'ward', wx: player.wx, wy: player.wy, life: 96, max: 96, color: '#ffe08a', follow: true });
    broadcastPartyHeal(6, 2.4, 'ward');
  }

  function castSilverVolley() {
    const spec = ATTACKS[player.kind];
    const face = facingVec();
    [-0.28, 0, 0.28].forEach(ang => {
      const cos = Math.cos(ang), sin = Math.sin(ang);
      fireBolt(spec, {
        dx: face.dx * cos - face.dy * sin,
        dy: face.dx * sin + face.dy * cos,
        damage: basicDamage(),
        knock: 2.4,
        speed: 0.18,
        color: '#c8d0dc',
        core: '#ffffff',
        trailColor: '#e8eef8',
        spark: '#f4f7ff'
      });
    });
  }

  function castHuntersMark() {
    player.huntersMarkT = 480;
    addSkillFx({ type: 'mark', wx: player.wx, wy: player.wy, life: 480, max: 480, color: '#ffe08a', follow: true });
  }

  function castEntangle() {
    const dmg = player.atk || DEFAULT_ATK;
    enemies.forEach(e => {
      if (e.dead) return;
      if (worldDist(e, player) > 1.7) return;
      const dx = e.wx - player.wx, dy = e.wy - player.wy;
      const len = Math.hypot(dx, dy) || 1;
      hurtEnemy(e, dmg, (dx / len) * 0.04, (dy / len) * 0.04, '#7dff9a');
      e.rootT = 180;
    });
    addSkillFx({ type: 'vines', wx: player.wx, wy: player.wy, life: 36, max: 36, color: '#20c060' });
  }

  function castCallLightning() {
    const target = nearestEnemy(5.2);
    const face = facingVec();
    const wx = target ? target.wx : player.wx + face.dx * 1.6;
    const wy = target ? target.wy : player.wy + face.dy * 1.6;
    const dmg = (player.atk || DEFAULT_ATK) + 3;
    if (target) hurtEnemy(target, dmg, face.dx * 0.08, face.dy * 0.08, '#d8f0ff');
    else {
      enemies.forEach(e => {
        if (e.dead) return;
        if (Math.hypot(e.wx - wx, e.wy - wy) < 1.1) hurtEnemy(e, dmg, face.dx * 0.08, face.dy * 0.08, '#d8f0ff');
      });
    }
    stormFlash = 14;
    addSkillFx({ type: 'lightning', wx, wy, life: 18, max: 18, color: '#d8f0ff' });
  }

  function castSacredFlame() {
    const target = nearestEnemy(4.6);
    const face = facingVec();
    const wx = target ? target.wx : player.wx + face.dx * 1.4;
    const wy = target ? target.wy : player.wy + face.dy * 1.4;
    const dmg = (player.atk || DEFAULT_ATK) + 2;
    if (target) hurtEnemy(target, dmg, 0, 0, '#ffe08a');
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
    const dmg = (player.atk || DEFAULT_ATK) + 2;
    enemies.forEach(e => {
      if (e.dead) return;
      const dx = e.wx - player.wx, dy = e.wy - player.wy;
      const dist = Math.hypot(dx, dy);
      if (dist > 1.25) return;
      const dot = dist < 0.001 ? 1 : (dx * face.dx + dy * face.dy) / dist;
      if (dot < 0.05 && dist > 0.4) return;
      hurtEnemy(e, dmg, face.dx * 0.16, face.dy * 0.16, '#e8f8ff');
    });
    addSkillFx({ type: 'dash', wx: player.wx, wy: player.wy, life: 16, max: 16, color: '#c8ecff', dx: face.dx, dy: face.dy });
  }

  function castNobleRally() {
    player.hp = Math.min(player.maxHp, player.hp + 4);
    player.nobleRallyT = 360;
    const s = isoToScreen(player.wx, player.wy);
    spawnFloat(s.x, s.y - 48, '+4', '#ffb0a0');
    addSkillFx({ type: 'rally', wx: player.wx, wy: player.wy, life: 360, max: 360, color: '#e07050', follow: true });
    broadcastPartyHeal(4, 2.6, 'rally');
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
    persistActiveProgression();
    requestAutosave('skill');
    if (coopOn()) {
      global.Coop.send({
        type: 'skill',
        slot: slot,
        name: spec.name,
        kind: player.kind,
        wx: player.wx,
        wy: player.wy,
        facingX: player.facingX,
        facingY: player.facingY
      });
    }
    return true;
  }

  function broadcastPartyHeal(amount, radius, buff) {
    if (!coopOn() || !player) return;
    global.Coop.send({
      type: 'party_heal',
      amount: amount,
      radius: radius,
      buff: buff || null,
      wx: player.wx,
      wy: player.wy,
      zone: currentZoneId
    });
  }

  function tickPartyRuntime() {
    PARTY_IDS.forEach(id => {
      const st = partyProgression[id];
      if (!st) return;
      if (player && id === player.kind) return;
      if (st.skillKCool > 0) st.skillKCool--;
      if (st.skillLCool > 0) st.skillLCool--;
      if (st.huntersMarkT > 0) st.huntersMarkT--;
      if (st.spiritGuardiansT > 0) st.spiritGuardiansT--;
      if (st.nobleRallyT > 0) st.nobleRallyT--;
      if (st.wardT > 0) st.wardT--;
      if (st.downed) {
        st.downT = (st.downT || 0) - 1;
        if (st.downT <= 0) {
          st.downed = false;
          st.hp = st.maxHp;
          st.downT = 0;
        }
      }
    });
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
        const dmg = Math.max(1, player.atk || DEFAULT_ATK);
        hitEnemiesInRadius(1.55, dmg, 0.06, '#ffe08a');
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

  function carryState() {
    persistActiveProgression();
    return snapshotPlayerStats();
  }

  function clonePartyProgression() {
    persistActiveProgression();
    const out = {};
    PARTY_IDS.forEach(id => {
      const src = partyProgression[id] || blankRuntimeStats();
      out[id] = {
        level: src.level == null ? 1 : src.level,
        xp: src.xp == null ? 0 : src.xp,
        xpToNext: src.xpToNext || xpToNextForLevel(src.level || 1),
        hp: src.hp,
        maxHp: src.maxHp,
        atk: src.atk == null ? atkForLevel(src.level || 1) : src.atk
      };
    });
    return out;
  }

  function exportState() {
    if (!player) return null;
    syncActiveCharacter();
    tryLevelUp();
    persistActiveProgression();
    return {
      zone: currentZoneId,
      hp: player.hp,
      maxHp: player.maxHp,
      xp: player.xp,
      xpToNext: player.xpToNext || XP_TO_LEVEL,
      level: player.level,
      atk: player.atk || DEFAULT_ATK,
      partyProgression: clonePartyProgression(),
      storyFlags: cloneFlags(storyFlags),
      inventory: inventory.slice(),
      unlockedZones: unlockedZones.slice(),
      unlockedChapters: [1]
    };
  }

  function loadPartyFromSave(save) {
    partyProgression = {};
    const src = save && (save.partyProgression || (save.progression && save.progression.partyProgression));
    const activeId = (save && save.character) || (player && player.kind) || 'ismark';
    const legacy = save ? (save.progression || save) : null;
    PARTY_IDS.forEach(id => {
      if (src && src[id]) {
        partyProgression[id] = Object.assign(blankRuntimeStats(), {
          level: src[id].level == null ? 1 : src[id].level,
          xp: src[id].xp == null ? 0 : src[id].xp,
          xpToNext: src[id].xpToNext || xpToNextForLevel(src[id].level || 1),
          hp: src[id].hp,
          maxHp: src[id].maxHp || maxHpForLevel(src[id].level || 1),
          atk: src[id].atk == null ? atkForLevel(src[id].level || 1) : src[id].atk
        });
      } else if (!src && id === activeId && legacy) {
        partyProgression[id] = Object.assign(blankRuntimeStats(), {
          level: legacy.level == null ? 1 : legacy.level,
          xp: legacy.xp == null ? 0 : legacy.xp,
          xpToNext: legacy.xpToNext || xpToNextForLevel(legacy.level || 1),
          hp: legacy.hp,
          maxHp: legacy.maxHp || maxHpForLevel(legacy.level || 1),
          atk: legacy.atk == null ? atkForLevel(legacy.level || 1) : legacy.atk
        });
      } else {
        partyProgression[id] = blankRuntimeStats();
      }
    });
  }

  function applySaveState(save) {
    if (!save) return;
    loadPartyFromSave(save);
    if (player) {
      const idx = global.Ravenloft && global.Ravenloft.active != null ? global.Ravenloft.active : player.idx;
      const data = charData[idx] || charData[0];
      player.idx = idx;
      player.kind = data.kind;
      player.name = data.name;
      player.cellW = data.cellW;
      player.w = data.w;
      player.h = data.h;
      loadProgressionFor(player.kind);
      tryLevelUp();
    }
    storyFlags = cloneFlags(save.storyFlags);
    inventory = Array.isArray(save.inventory) ? save.inventory.slice() : [];
    unlockedZones = Array.isArray(save.unlockedZones)
      ? save.unlockedZones.filter(z => !!zoneDefById(z))
      : [];
    if (!unlockedZones.length) unlockedZones = ['woods'];
    unlockZone(currentZoneId);
    doorsOpen = !!storyFlags.inspectedDeathHouseDoor;
    gatesReached = !!storyFlags.openedIronGate;
    signRead = !!storyFlags.inspectedWoodsSign;
    if (currentZoneId === 'death_house_1f') syncServantStairGeometry();
    if (currentZoneId === 'death_house_2f') syncLibrarySecretGeometry();
    if (currentZoneId === 'death_house_3f') syncAtticSecretGeometry();
    if (currentZoneId === 'death_house_attic') {
      syncChildrenRoomGeometry();
      syncDungeonSecretGeometry();
    }
    if (currentZoneId === 'death_house_dungeon_1') {
      syncCultLeaderSecretGeometry();
      spawnEncounters();
    }
    if (currentZoneId === 'death_house_dungeon_2') {
      syncPrisonSecretGeometry();
      syncPortcullisGeometry();
      spawnEncounters();
      if (storyFlags.lorghothDefeated) showEscapePrompt();
    }
    lastSavedHp = player ? player.hp : null;
    lastSavedXp = player ? player.xp : null;
    lastSavedLevel = player ? player.level : null;
    lastSavedChar = player ? player.kind : null;
    if (global.RavenloftInventory && RavenloftInventory.sync) RavenloftInventory.sync({ list: true });
  }

  function zoneIdFromNum(zoneNum) {
    if (zoneNum === 8) return 'death_house_dungeon_2';
    if (zoneNum === 7) return 'death_house_dungeon_1';
    if (zoneNum === 6) return 'death_house_attic';
    if (zoneNum === 5) return 'death_house_3f';
    if (zoneNum === 4) return 'death_house_2f';
    if (zoneNum === 3) return 'death_house_1f';
    if (zoneNum === 2) return 'outskirts';
    if (zoneNum === 1) return 'woods';
    return null;
  }

  function isValidZoneNum(zoneNum) {
    return !!VALID_ZONE_NUMS[zoneNum];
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

  function clearQueuedInput() {
    interactQueued = false;
    attackQueued = false;
    skillQueued = null;
  }

  function resolveSafeSpawn(spawn) {
    if (!spawn) return spawn;
    const next = { wx: spawn.wx, wy: spawn.wy, facingX: spawn.facingX, facingY: spawn.facingY };
    if (!blocked(next.wx, next.wy, PLAYER_R)) return next;
    const offsets = [
      [0.55, 0], [-0.55, 0], [0, 0.55], [0, -0.55],
      [0.7, 0.35], [-0.7, 0.35], [0.7, -0.35], [-0.7, -0.35],
      [1.05, 0], [-1.05, 0], [0, 1.05], [0, -1.05]
    ];
    for (let i = 0; i < offsets.length; i++) {
      const wx = spawn.wx + offsets[i][0];
      const wy = spawn.wy + offsets[i][1];
      if (!blocked(wx, wy, PLAYER_R)) {
        next.wx = wx;
        next.wy = wy;
        return next;
      }
    }
    return next;
  }

  function beginTransition(toZone, opts) {
    if (transition) return;
    if (!isValidZoneNum(toZone)) return;
    if (coopGuest()) {
      const zoneId = zoneIdFromNum(toZone);
      if (zoneId) global.Coop.send({ type: 'zone_change', zone: zoneId });
      return;
    }
    dialogue = null;
    const extra = opts || {};
    let title = 'Svalich Woods';
    let sub = 'Death House Gates';
    if (toZone === 2) {
      title = 'Village of Barovia';
      sub = 'Barovia Outskirts';
    } else if (toZone === 3) {
      title = 'Death House';
      sub = 'First Floor';
    } else if (toZone === 4) {
      title = 'Death House';
      sub = 'Second Floor';
    } else if (toZone === 5) {
      title = 'Death House';
      sub = 'Third Floor';
    } else if (toZone === 6) {
      title = 'Death House';
      sub = 'Attic';
    } else if (toZone === 7) {
      title = 'Death House';
      sub = 'Dungeon';
    } else if (toZone === 8) {
      title = 'Death House';
      sub = 'Ritual Chamber';
    }
    transition = {
      t: 0,
      dur: 52,
      toZone,
      fromZone: zone,
      spawn: extra.spawn || null,
      swapped: false,
      title,
      sub
    };
    banner = null;
    inspect = null;
  }

  function zoneDefByNum(zoneNum) {
    return global.RavenloftZones ? global.RavenloftZones.zoneByNum('1', zoneNum) : null;
  }

  function zoneDefById(zoneId) {
    return global.RavenloftZones ? global.RavenloftZones.zone('1', zoneId) : null;
  }

  function zoneLabelFor(zoneNum) {
    const def = zoneDefByNum(zoneNum);
    if (def) return def.label;
    if (zoneNum === 8) return 'Death House · Ritual Chamber';
    if (zoneNum === 7) return 'Death House · Dungeon';
    if (zoneNum === 6) return 'Death House · Attic';
    if (zoneNum === 5) return 'Death House · 3F';
    if (zoneNum === 4) return 'Death House · 2F';
    if (zoneNum === 3) return 'Death House · 1F';
    return zoneNum === 2 ? 'Barovia Outskirts' : 'Svalich Woods';
  }

  function defaultSpawnFor(zoneNum) {
    const def = zoneDefByNum(zoneNum);
    if (def && def.spawn) return def.spawn;
    if (zoneNum === 8) return { wx: Z8_SPAWN_X, wy: Z8_SPAWN_Y, facingX: 0, facingY: 1 };
    if (zoneNum === 7) return { wx: Z7_SPAWN_X, wy: Z7_SPAWN_Y, facingX: 1, facingY: 0 };
    if (zoneNum === 6) return { wx: Z6_SPAWN_X, wy: Z6_SPAWN_Y, facingX: 1, facingY: 0 };
    if (zoneNum === 5) return { wx: Z5_SPAWN_X, wy: Z5_SPAWN_Y, facingX: 1, facingY: 0 };
    if (zoneNum === 4) return { wx: Z4_SPAWN_X, wy: Z4_SPAWN_Y, facingX: -1, facingY: 0 };
    if (zoneNum === 3) return { wx: Z3_SPAWN_X, wy: Z3_SPAWN_Y, facingX: 0, facingY: -1 };
    if (zoneNum === 2) return { wx: Z2_SPAWN_X, wy: Z2_SPAWN_Y, facingX: -1, facingY: -1 };
    return { wx: SPAWN_X, wy: SPAWN_Y, facingX: -1, facingY: 1 };
  }

  function syncZoneId() {
    const def = zoneDefByNum(zone);
    currentZoneId = def ? def.id : (zone === 8 ? 'death_house_dungeon_2' : (zone === 7 ? 'death_house_dungeon_1' : (zone === 6 ? 'death_house_attic' : (zone === 5 ? 'death_house_3f' : (zone === 4 ? 'death_house_2f' : (zone === 3 ? 'death_house_1f' : (zone === 2 ? 'outskirts' : 'woods')))))));
  }

  function placeAtSpawn(spawn, carry) {
    spawnPlayer(spawn.wx, spawn.wy, spawn.facingX, spawn.facingY, carry);
    const focus = isoToScreen(player.wx, player.wy);
    camX = focus.x - canvas.width / 2;
    camY = focus.y - canvas.height / 2 + 18;
  }

  function resetZoneRuntime(keepTransition) {
    buildMap();
    spawnEncounters();
    bolts = [];
    sparks = [];
    floats = [];
    dust = [];
    skillFx = [];
    stormFlash = 0;
    banner = null;
    inspect = null;
    dialogue = null;
    if (!keepTransition) transition = null;
  }

  function applyZone(nextZone, carry) {
    if (!isValidZoneNum(nextZone)) return;
    const fromZone = transition && transition.fromZone ? transition.fromZone : zone;
    const spawnOverride = transition && transition.spawn ? transition.spawn : null;
    zone = nextZone;
    syncZoneId();
    resetZoneRuntime(true);
    if (nextZone === 6 && fromZone === 7 && !dungeonSecretOpen()) {
      setFlag('dungeonSecretDiscovered', true);
      setFlag('inspectedDungeonStair', true);
      syncDungeonSecretGeometry();
    }
    if (nextZone === 5 && fromZone === 6 && !atticSecretOpen()) {
      setFlag('atticSecretDiscovered', true);
      setFlag('inspectedAtticStair', true);
      syncAtticSecretGeometry();
    }
    if (spawnOverride) {
      placeAtSpawn(resolveSafeSpawn(spawnOverride), carry);
    } else if (nextZone === 8) {
      placeAtSpawn(resolveSafeSpawn({ wx: Z8_STAIR_LANDING_X, wy: Z8_STAIR_LANDING_Y, facingX: 0, facingY: 1 }), carry);
    } else if (nextZone === 7 && fromZone === 8) {
      placeAtSpawn(resolveSafeSpawn({ wx: Z7_RITUAL_LANDING_X, wy: Z7_RITUAL_LANDING_Y, facingX: 0, facingY: -1 }), carry);
    } else if (nextZone === 7) {
      placeAtSpawn(resolveSafeSpawn({ wx: Z7_ATTIC_LANDING_X, wy: Z7_ATTIC_LANDING_Y, facingX: 1, facingY: 0 }), carry);
    } else if (nextZone === 6 && fromZone === 7) {
      placeAtSpawn(resolveSafeSpawn({ wx: Z6_DUNGEON_LANDING_X, wy: Z6_DUNGEON_LANDING_Y, facingX: 1, facingY: 0 }), carry);
    } else if (nextZone === 6) {
      placeAtSpawn(resolveSafeSpawn({ wx: Z6_ATTIC_LANDING_X, wy: Z6_ATTIC_LANDING_Y, facingX: 1, facingY: 0 }), carry);
    } else if (nextZone === 5 && fromZone === 6) {
      placeAtSpawn(resolveSafeSpawn({ wx: Z5_ATTIC_LANDING_X, wy: Z5_ATTIC_LANDING_Y, facingX: 1, facingY: 1 }), carry);
    } else if (nextZone === 5) {
      placeAtSpawn(resolveSafeSpawn({ wx: Z5_GRAND_LANDING_X, wy: Z5_GRAND_LANDING_Y, facingX: -1, facingY: 0 }), carry);
    } else if (nextZone === 4 && fromZone === 5) {
      placeAtSpawn(resolveSafeSpawn({ wx: Z4_GRAND_LANDING_X, wy: Z4_GRAND_LANDING_Y, facingX: -1, facingY: 0 }), carry);
    } else if (nextZone === 4) {
      placeAtSpawn(resolveSafeSpawn({ wx: Z4_SPAWN_X, wy: Z4_SPAWN_Y, facingX: -1, facingY: 0 }), carry);
    } else if (nextZone === 3 && fromZone === 4) {
      placeAtSpawn(resolveSafeSpawn({ wx: Z3_GRAND_RETURN_X, wy: Z3_GRAND_RETURN_Y, facingX: -1, facingY: 1 }), carry);
    } else if (nextZone === 3) {
      placeAtSpawn(resolveSafeSpawn({ wx: Z3_SPAWN_X, wy: Z3_SPAWN_Y, facingX: 0, facingY: -1 }), carry);
    } else if (nextZone === 2 && fromZone === 3) {
      placeAtSpawn(resolveSafeSpawn({ wx: Z2_HOUSE_RETURN_X, wy: Z2_HOUSE_RETURN_Y, facingX: 1, facingY: 1 }), carry);
    } else if (nextZone === 2) {
      placeAtSpawn(resolveSafeSpawn({ wx: Z2_SPAWN_X, wy: Z2_SPAWN_Y, facingX: -1, facingY: -1 }), carry);
    } else if (nextZone === 1) {
      placeAtSpawn(resolveSafeSpawn({ wx: WOODS_RETURN_X, wy: WOODS_RETURN_Y, facingX: 1, facingY: 1 }), carry);
    } else {
      return;
    }
    transitionGrace = 50;
    armStairLock(STAIR_LOCK_FRAMES);
    closeStairPrompt();
    zoneTitle = {
      kicker: 'CHAPTER 1',
      name: zoneLabelFor(nextZone),
      life: 110
    };
    seedAtmosphere();
    unlockZone(currentZoneId);
    if (nextZone === 2) setFlag('openedIronGate', true);
    if (nextZone === 3 || nextZone === 4 || nextZone === 5 || nextZone === 6 || nextZone === 7 || nextZone === 8) {
      setFlag('openedIronGate', true);
      setFlag('inspectedDeathHouseDoor', true);
      setFlag('enteredDeathHouse', true);
      doorsOpen = true;
    }
    if (nextZone === 4) unlockZone('death_house_1f');
    if (nextZone === 5) {
      unlockZone('death_house_1f');
      unlockZone('death_house_2f');
    }
    if (nextZone === 6) {
      unlockZone('death_house_1f');
      unlockZone('death_house_2f');
      unlockZone('death_house_3f');
      setFlag('atticSecretDiscovered', true);
    }
    if (nextZone === 7) unlockDeathHousePath(7);
    if (nextZone === 8) unlockDeathHousePath(8);
    requestAutosave('zone');
    if (coopHost() && !applyingCoopZone) {
      global.Coop.send({ type: 'zone_change', zone: currentZoneId });
    }
  }

  function loadZone(zoneId, carry, showTitle) {
    const def = zoneDefById(zoneId) || zoneDefById('woods');
    zone = def && def.zoneNum ? def.zoneNum : 1;
    currentZoneId = def && def.id ? def.id : 'woods';
    resetZoneRuntime();
    placeAtSpawn(defaultSpawnFor(zone), carry);
    transitionGrace = 40;
    zoneTitle = showTitle ? {
      kicker: 'CHAPTER 1',
      name: zoneLabelFor(zone),
      life: 110
    } : null;
    seedAtmosphere();
    unlockZone(currentZoneId);
  }

  function warpToZone(zoneId) {
    if (!running) return false;
    const def = zoneDefById(zoneId);
    if (!def) return false;
    if (def.id === currentZoneId) return true;
    if (coopGuest() && !applyingCoopZone) {
      global.Coop.send({ type: 'zone_change', zone: def.id });
      return true;
    }
    loadZone(def.id, player ? carryState() : null, true);
    if (def.id === 'outskirts' || def.id === 'death_house_1f' || def.id === 'death_house_2f' || def.id === 'death_house_3f' || def.id === 'death_house_attic' || def.id === 'death_house_dungeon_1' || def.id === 'death_house_dungeon_2') setFlag('openedIronGate', true);
    if (def.id === 'death_house_1f' || def.id === 'death_house_2f' || def.id === 'death_house_3f' || def.id === 'death_house_attic' || def.id === 'death_house_dungeon_1' || def.id === 'death_house_dungeon_2') {
      setFlag('inspectedDeathHouseDoor', true);
      setFlag('enteredDeathHouse', true);
      doorsOpen = true;
    }
    if (def.id === 'death_house_2f') unlockZone('death_house_1f');
    if (def.id === 'death_house_3f') {
      unlockZone('death_house_1f');
      unlockZone('death_house_2f');
    }
    if (def.id === 'death_house_attic') {
      unlockZone('death_house_1f');
      unlockZone('death_house_2f');
      unlockZone('death_house_3f');
      setFlag('atticSecretDiscovered', true);
    }
    if (def.id === 'death_house_dungeon_1') unlockDeathHousePath(7);
    if (def.id === 'death_house_dungeon_2') unlockDeathHousePath(8);
    requestAutosave('zone');
    syncHtmlHud();
    if (coopHost() && !applyingCoopZone) {
      global.Coop.send({ type: 'zone_change', zone: currentZoneId });
    }
    return true;
  }

  function updateTransition() {
    if (!transition) return false;
    transition.t++;
    if (!transition.swapped && transition.t >= Math.floor(transition.dur / 2)) {
      applyZone(transition.toZone, carryState());
      transition.swapped = true;
    }
    if (transition.t >= transition.dur) transition = null;
    clearQueuedInput();
    return true;
  }

  function nearChildren() {
    return Math.hypot(player.wx - ROSE_X, player.wy - ROSE_Y) < 1.45 ||
      Math.hypot(player.wx - THORN_X, player.wy - THORN_Y) < 1.45;
  }

  function updateBanner() {
    inspect = null;
    if (transitionGrace > 0) transitionGrace--;
    if (stairLockT > 0) {
      stairLockT--;
      interactQueued = false;
      if (global.Ravenloft) global.Ravenloft.stairInputLocked = stairLockT > 0;
    }
    if (zoneTitle) {
      zoneTitle.life--;
      if (zoneTitle.life <= 0) zoneTitle = null;
    }

    if (dialogue) {
      if (interactQueued) {
        dialogue.index++;
        if (dialogue.index >= TALK_LINES.length) dialogue = null;
      } else if (!nearChildren()) {
        dialogue = null;
      }
      interactQueued = false;
      return;
    }

    if (zone === 1 && currentZoneId === 'woods') {
      if (Math.hypot(player.wx - SIGN_X, player.wy - SIGN_Y) < 1.05) {
        inspect = 'Signpost: ← DURST MANOR  The house waits beyond the iron.';
        if (interactQueued) {
          signRead = true;
          setFlag('inspectedWoodsSign', true);
        }
      }
      const gateDist = Math.hypot(player.wx - GATE_X, player.wy - GATE_Y);
      if (gateDist < 1.9) {
        gatesReached = true;
        setFlag('openedIronGate', true);
        inspect = 'The iron gates stand open toward the Village of Barovia.';
      }
      if (transitionGrace <= 0 && (gateDist < 1.18 || (gateDist < 1.7 && interactQueued))) {
        beginTransition(2);
      } else if (signRead && inspect) {
        banner = { text: inspect, life: 90 };
      }
    } else if (zone === 2 && currentZoneId === 'outskirts') {
      updateOutskirtsInspect();
    } else if (zone === 3 && currentZoneId === 'death_house_1f') {
      updateDeathHouseInspect();
    } else if (zone === 4 && currentZoneId === 'death_house_2f') {
      updateDeathHouse2FInspect();
    } else if (zone === 5 && currentZoneId === 'death_house_3f') {
      updateDeathHouse3FInspect();
    } else if (zone === 6 && currentZoneId === 'death_house_attic') {
      updateDeathHouseAtticInspect();
    } else if (zone === 7 && currentZoneId === 'death_house_dungeon_1') {
      updateDeathHouseDungeon1Inspect();
    } else if (zone === 8 && currentZoneId === 'death_house_dungeon_2') {
      updateDeathHouseDungeon2Inspect();
    }

    interactQueued = false;
    if (banner) {
      banner.life--;
      if (banner.life <= 0) banner = null;
    }
  }

  function updateOutskirtsInspect() {
    if (zone !== 2 || currentZoneId !== 'outskirts') return;
    const signDist = Math.hypot(player.wx - Z2_SIGN_X, player.wy - Z2_SIGN_Y);
    const wellDist = Math.hypot(player.wx - Z2_WELL_X, player.wy - Z2_WELL_Y);
    const noticeDist = Math.hypot(player.wx - Z2_NOTICE_X, player.wy - Z2_NOTICE_Y);
    const doorDist = Math.hypot(player.wx - Z2_DOOR_X, player.wy - Z2_DOOR_Y);
    const childDist = Math.min(
      Math.hypot(player.wx - ROSE_X, player.wy - ROSE_Y),
      Math.hypot(player.wx - THORN_X, player.wy - THORN_Y)
    );
    const porticoDist = Math.hypot(player.wx - PORTICO_X, player.wy - PORTICO_Y);
    const doorsDist = Math.hypot(player.wx - DOORS_X, player.wy - DOORS_Y);
    const returnDist = Math.hypot(player.wx - RETURN_X, player.wy - RETURN_Y);

    if (signDist < 1.1) inspect = 'Signpost: ← VILLAGE OF BAROVIA';
    else if (wellDist < 1.15) inspect = 'The village well is dry. A cold draft rises from the dark.';
    else if (noticeDist < 1.15) inspect = 'Village Notice: Keep shutters barred after dusk. Stay clear of the old Durst house at the end of the lane.';
    else if (doorDist < 1.2) inspect = 'Boarded door: muffled weeping seeps through the shutters.';
    else if (childDist < 1.45) inspect = 'Inspect / Talk [E]';
    else if (porticoDist < 1.45 || doorsDist < 1.35) inspect = doorsOpen
      ? 'The heavy oak doors stand ajar. Warm amber light spills onto the steps.'
      : 'Heavy double oak doors. Inspect to try the latch.';

    if (interactQueued && signDist < 1.1) setFlag('inspectedOutskirtsSign', true);
    if (interactQueued && wellDist < 1.15) setFlag('inspectedWell', true);
    if (interactQueued && noticeDist < 1.15) setFlag('inspectedNoticeBoard', true);
    if (interactQueued && doorDist < 1.2) setFlag('inspectedBoardedDoor', true);

    if (childDist < 1.45 && interactQueued) {
      dialogue = { index: 0 };
      inspect = null;
      setFlag('metRoseAndThorn', true);
    }

    if ((porticoDist < 1.55 || doorsDist < 1.45) && (interactQueued || porticoDist < 1.28 || doorsDist < 1.18)) {
      doorsOpen = true;
      setFlag('inspectedDeathHouseDoor', true);
      if (transitionGrace <= 0) {
        beginTransition(3, {
          spawn: { wx: Z3_SPAWN_X, wy: Z3_SPAWN_Y, facingX: 0, facingY: -1 }
        });
      }
    }

    if (returnDist < 1.7) {
      inspect = inspect || 'The muddy road leads back to the Svalich Woods.';
    }
    if (transitionGrace <= 0 && (returnDist < 1.12 || (returnDist < 1.55 && interactQueued))) {
      beginTransition(1);
    }

    if (inspect && interactQueued && childDist >= 1.45 && porticoDist >= 1.25) {
      banner = { text: inspect, life: 110 };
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
    if (global.Ravenloft && (global.Ravenloft.patchNotesOpen || global.Ravenloft.saveModalOpen || global.Ravenloft.coopModalOpen || global.Ravenloft.inventoryModalOpen || global.Ravenloft.stairModalOpen)) {
      tick++;
      return;
    }
    tick++;
    currentChar();
    persistActiveProgression();
    tickPartyRuntime();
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
      player.downT--;
      player.attacking = false;
      if (player.downT <= 0) {
        player.downed = false;
        player.hp = player.maxHp;
        player.wx = zone === 8 ? Z8_SPAWN_X : (zone === 7 ? Z7_SPAWN_X : (zone === 6 ? Z6_SPAWN_X : (zone === 5 ? Z5_SPAWN_X : (zone === 4 ? Z4_SPAWN_X : (zone === 3 ? Z3_SPAWN_X : (zone === 2 ? Z2_SPAWN_X : SPAWN_X))))));
        player.wy = zone === 8 ? Z8_SPAWN_Y : (zone === 7 ? Z7_SPAWN_Y : (zone === 6 ? Z6_SPAWN_Y : (zone === 5 ? Z5_SPAWN_Y : (zone === 4 ? Z4_SPAWN_Y : (zone === 3 ? Z3_SPAWN_Y : (zone === 2 ? Z2_SPAWN_Y : SPAWN_Y))))));
        player.facingX = zone === 8 ? 0 : (zone === 7 || zone === 6 || zone === 5 ? 1 : (zone === 4 ? -1 : (zone === 3 ? 0 : -1)));
        player.facingY = zone === 8 ? 1 : (zone === 7 || zone === 6 || zone === 5 ? 0 : (zone === 4 ? 0 : (zone === 3 ? -1 : (zone === 2 ? -1 : 1))));
        player.facing = -1;
        player.invulnT = 40;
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
        const spd = moveSpeed();
        const stepX = (mv.dx / len) * spd;
        const stepY = (mv.dy / len) * spd;
        player.facingX = mv.dx / len;
        player.facingY = mv.dy / len;
        syncFacingSprite();
        trySlide(player, stepX, stepY, PLAYER_R);
        player.moving = true;
        player.walkT++;
        tickDungeonHazards();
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
    tickCoop();

    const focus = isoToScreen(player.wx, player.wy);
    const targetX = focus.x - canvas.width / 2;
    let targetY = focus.y - canvas.height / 2 + 8;
    if (zone === 2 && player.wx + player.wy < 13.5) targetY -= 68;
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
    mistShadows.forEach(m => {
      m.x += m.vx;
      m.y += m.vy;
      m.life--;
      if (m.life <= 0) {
        m.x = Math.random() * canvas.width;
        m.y = 80 + Math.random() * (canvas.height - 140);
        m.life = 50 + Math.random() * 70;
        m.vx = (Math.random() - 0.5) * 1.4;
        m.vy = (Math.random() - 0.5) * 0.4;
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
    for (let i = skillFx.length - 1; i >= 0; i--) {
      const fx = skillFx[i];
      if (fx.follow && player) {
        fx.wx = player.wx;
        fx.wy = player.wy;
      }
      fx.life--;
      if (fx.life <= 0) skillFx.splice(i, 1);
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
    if (isHouseZone()) {
      if (isDeathHouseDungeon()) {
        if (t === 5) return n > 0.5 ? '#1a3a42' : '#143038';
        if (t === 6) return n > 0.5 ? '#4a4034' : '#3a3228';
        if (t === 3) return n > 0.5 ? '#4a463c' : '#3a3830';
        if (t === 4) return n > 0.5 ? '#2c2824' : '#24201c';
        return '#0a0808';
      }
      if (isDeathHouseAttic() && t === 1) return n > 0.5 ? '#6a4a2c' : '#5a3e24';
      if (t === 1) return n > 0.5 ? '#7a5230' : '#6a4628';
      if (t === 2) return n > 0.55 ? '#8a2c38' : '#742430';
      if (t === 3) return n > 0.5 ? '#6a665c' : '#5a564e';
      if (t === 4) return n > 0.5 ? '#3a404c' : '#323844';
      return '#0c0a0c';
    }
    if (zone === 2) {
      if (t === 1) return n > 0.5 ? '#5a4434' : '#4a3628';
      if (t === 2) return n > 0.55 ? '#5c5e68' : '#4c4e58';
      if (t === 3) return n > 0.5 ? '#5a5e68' : '#4a4e58';
      if (t === 4) return '#243444';
      return n > 0.55 ? '#22281f' : '#1a2018';
    }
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
          drawDiamond(c, r, isHouseZone()
            ? (hash(c, r) > 0.5 ? '#100c0e' : '#0c0a0c')
            : (zone === 2
              ? (hash(c, r) > 0.5 ? '#1a1c18' : '#141612')
              : (hash(c, r) > 0.5 ? '#1a261c' : '#162018')), 'rgba(0,0,0,0.18)');
          continue;
        }
        drawDiamond(c, r, tileColor(c, r), isHouseZone() && tiles[r][c] === 4 ? 'rgba(10,12,16,0.7)' : 'rgba(0,0,0,0.18)');
        if (isHouseZone() && (tiles[r][c] === 1 || tiles[r][c] === 2 || tiles[r][c] === 3 || tiles[r][c] === 5 || tiles[r][c] === 6)) {
          paintHouseFloorDetails(c, r, x, y);
        } else if (tiles[r][c] === 1) {
          ctx.fillStyle = 'rgba(70, 48, 28, 0.35)';
          ctx.fillRect(Math.round(x - 4), Math.round(y + 14), 3, 2);
          ctx.fillRect(Math.round(x + 6), Math.round(y + 18), 2, 2);
        } else if (tiles[r][c] === 2) {
          ctx.strokeStyle = zone === 2 ? 'rgba(18,18,22,0.55)' : 'rgba(20,20,24,0.45)';
          ctx.beginPath();
          ctx.moveTo(x - 10, y + 16);
          ctx.lineTo(x + 8, y + 16);
          ctx.moveTo(x - 4, y + 12);
          ctx.lineTo(x + 2, y + 20);
          ctx.stroke();
          if (zone === 2 && hash(c, r) > 0.72) {
            ctx.fillStyle = 'rgba(70, 90, 110, 0.22)';
            ctx.fillRect(Math.round(x - 3), Math.round(y + 15), 6, 2);
          }
        } else if (zone === 2 && tiles[r][c] === 3) {
          ctx.strokeStyle = 'rgba(16,16,20,0.4)';
          ctx.strokeRect(Math.round(x - 8), Math.round(y + 12), 10, 6);
        } else if ((tiles[r][c] === 3 && zone !== 2) || (zone === 2 && tiles[r][c] === 4)) {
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
    ctx.fillRect(x - 36, y - 48, 72, 24);
    ctx.strokeStyle = '#2a1c10';
    ctx.strokeRect(x - 36, y - 48, 72, 24);
    ctx.fillStyle = '#fff4c8';
    ctx.font = '9px monospace';
    if (zone === 2) {
      ctx.fillText('← VILLAGE OF', x - 32, y - 36);
      ctx.fillText('  BAROVIA', x - 28, y - 26);
    } else {
      ctx.fillText('← DURST', x - 20, y - 36);
      ctx.fillText('MANOR', x - 16, y - 26);
    }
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
    else if (p.kind === 'well') drawWell(p);
    else if (p.kind === 'wall') drawLowWall(p);
    else if (p.kind === 'house') drawTownhouse(p);
    else if (p.kind === 'notice') drawNotice(p);
    else if (p.kind === 'ironfence') drawIronFence(p);
    else if (p.kind === 'irongate') drawIronGate(p);
    else if (p.kind === 'manor') drawManor(p);
    else if (p.kind === 'sconce') drawSconce(p);
    else if (p.kind === 'returnarch') drawReturnArch(p);
    else if (p.kind === 'iwall') drawInteriorWall(p);
    else if (p.kind && p.kind.indexOf('dh_') === 0) drawDeathHouseProp(p);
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
    ctx.ellipse(0, 0, e.kind === 'lorghoth' ? 28 : (e.kind === 'crawler' || e.kind === 'rat' ? 8 : 14), e.kind === 'lorghoth' ? 9 : 4, 0, 0, Math.PI * 2);
    ctx.fill();
    if (e.kind === 'lorghoth') {
      const slam = e.windupT > 0 ? Math.min(10, (36 - e.windupT) * 0.28) : 0;
      ctx.fillStyle = '#1a2814';
      ctx.fillRect(-18, -22 - slam, 36, 22);
      ctx.fillStyle = '#2a3c1c';
      ctx.fillRect(-14, -40 - slam, 28, 20);
      ctx.fillStyle = '#3a4a22';
      ctx.fillRect(-10, -52 - slam, 20, 14);
      ctx.fillStyle = '#c8e070';
      ctx.fillRect(-6, -46 - slam, 4, 4);
      ctx.fillRect(3, -46 - slam, 4, 4);
      ctx.fillStyle = '#4a2010';
      ctx.fillRect(-8, -36 - slam, 16, 4);
      ctx.fillStyle = '#243818';
      ctx.fillRect(-22, -18, 8, 16);
      ctx.fillRect(14, -18, 8, 16);
      if (e.windupT > 0) {
        ctx.strokeStyle = 'rgba(180, 220, 80, 0.9)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, -4, 22 + (36 - e.windupT) * 0.45, 9, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#d8f080';
        ctx.font = '9px monospace';
        ctx.fillText('SLAM', -12, -58);
      }
    } else if (e.kind === 'ghoul' || e.kind === 'ghast') {
      ctx.fillStyle = e.kind === 'ghast' ? '#4a4038' : '#5a5040';
      ctx.fillRect(-8, -24, 16, 16);
      ctx.fillRect(-6, -32, 12, 10);
      ctx.fillStyle = '#d8c8a0';
      ctx.fillRect(-4, -28, 3, 3);
      ctx.fillRect(2, -28, 3, 3);
      ctx.fillStyle = '#8a2020';
      ctx.fillRect(-3, -22, 6, 2);
      ctx.fillStyle = e.kind === 'ghast' ? '#6a5848' : '#6a6050';
      ctx.fillRect(-11, -18, 4, 12);
      ctx.fillRect(7, -18, 4, 12);
    } else if (e.kind === 'grick') {
      ctx.fillStyle = '#3a3040';
      ctx.fillRect(-12, -12, 22, 8);
      ctx.fillRect(6, -18, 10, 8);
      ctx.fillStyle = '#c8b0ff';
      ctx.fillRect(12, -16, 2, 2);
      ctx.fillStyle = '#2a2030';
      ctx.fillRect(-16, -8, 6, 3);
      ctx.fillRect(-14, -16, 3, 6);
      ctx.fillRect(-8, -18, 3, 8);
    } else if (e.kind === 'armor') {
      ctx.fillStyle = '#6a7078';
      ctx.fillRect(-8, -28, 16, 18);
      ctx.fillRect(-10, -12, 8, 12);
      ctx.fillRect(2, -12, 8, 12);
      ctx.fillStyle = '#8a9098';
      ctx.fillRect(-7, -34, 14, 8);
      ctx.fillStyle = '#c9a227';
      ctx.fillRect(-3, -31, 6, 2);
      ctx.fillStyle = '#2a1010';
      ctx.fillRect(-4, -32, 3, 2);
      ctx.fillRect(2, -32, 3, 2);
      ctx.fillStyle = '#4a5058';
      ctx.fillRect(-12, -24, 4, 10);
      ctx.fillRect(8, -24, 4, 10);
    } else if (e.kind === 'broom') {
      const twitch = (Math.floor(e.walkT / 3) % 2) ? 2 : -1;
      ctx.fillStyle = '#6a4a28';
      ctx.fillRect(-2, -30, 4, 24);
      ctx.fillStyle = '#c8b070';
      ctx.fillRect(-8, -8 + twitch, 16, 6);
      ctx.fillStyle = '#8a7040';
      ctx.fillRect(-7, -4 + twitch, 14, 3);
      ctx.fillStyle = '#e8d8a0';
      ctx.fillRect(-1, -28, 2, 2);
    } else if (e.kind === 'specter') {
      ctx.globalAlpha = 0.78;
      ctx.fillStyle = '#2a2038';
      ctx.fillRect(-8, -26, 16, 20);
      ctx.fillRect(-6, -34, 12, 10);
      ctx.fillStyle = '#d8c8f0';
      ctx.fillRect(-4, -30, 3, 3);
      ctx.fillRect(2, -30, 3, 3);
      ctx.fillStyle = '#6a5088';
      ctx.fillRect(-10, -18, 20, 8);
      ctx.globalAlpha = 0.32;
      ctx.fillStyle = '#b090e0';
      ctx.fillRect(-12, -30, 24, 24);
      ctx.globalAlpha = 1;
      if (e.windupT > 0) {
        ctx.strokeStyle = 'rgba(200, 160, 255, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, -8, 16 + (24 - e.windupT) * 0.35, 7, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (e.kind === 'shadow' || e.kind === 'servant') {
      ctx.globalAlpha = e.kind === 'shadow' ? 0.72 : 0.82;
      ctx.fillStyle = e.kind === 'shadow' ? '#1a1428' : '#3a3048';
      ctx.fillRect(-7, -22, 14, 16);
      ctx.fillRect(-5, -28, 10, 8);
      ctx.fillStyle = e.kind === 'shadow' ? '#c8b0ff' : '#e8d8a0';
      ctx.fillRect(-3, -25, 2, 2);
      ctx.fillRect(2, -25, 2, 2);
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = '#8a70c0';
      ctx.fillRect(-10, -24, 20, 18);
      ctx.globalAlpha = 1;
    } else if (e.kind === 'crawler' || e.kind === 'rat' || e.kind === 'spider') {
      ctx.fillStyle = e.kind === 'spider' ? '#2a2038' : (e.kind === 'crawler' ? '#2a2434' : '#3a3028');
      ctx.fillRect(-7, -8, 12, 6);
      ctx.fillRect(4, -10, 6, 5);
      ctx.fillRect(-9, -6, 3, 4);
      if (e.kind === 'spider') {
        ctx.fillRect(-10, -4, 3, 2);
        ctx.fillRect(6, -4, 3, 2);
        ctx.fillRect(-8, -12, 2, 4);
        ctx.fillRect(4, -12, 2, 4);
      }
      ctx.fillStyle = e.kind === 'spider' || e.kind === 'crawler' ? '#c8b0ff' : '#e0c040';
      ctx.fillRect(7, -9, 2, 2);
      ctx.fillStyle = '#1a1010';
      ctx.fillRect(8, -7, 2, 2);
      if (e.kind === 'crawler' || e.kind === 'spider') {
        ctx.globalAlpha = 0.38;
        ctx.fillStyle = '#8a70c0';
        ctx.fillRect(-10, -12, 18, 10);
        ctx.globalAlpha = 1;
      }
    } else {
      ctx.fillStyle = e.kind === 'stalker' || e.kind === 'hound' ? '#2a2434' : '#3a342c';
      ctx.fillRect(-12, -14, 22, 10);
      ctx.fillRect(6, -18, 10, 8);
      ctx.fillRect(-14, -10, 5, 8);
      ctx.fillRect(-6, -6, 3, 6);
      ctx.fillRect(4, -6, 3, 6);
      ctx.fillStyle = e.kind === 'stalker' || e.kind === 'hound' ? '#c8b0ff' : '#e0c040';
      ctx.fillRect(12, -16, 2, 2);
      ctx.fillStyle = '#1a1010';
      ctx.fillRect(14, -14, 3, 2);
      if (e.kind === 'stalker' || e.kind === 'hound') {
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = '#8a70c0';
        ctx.fillRect(-16, -20, 30, 16);
        ctx.globalAlpha = 1;
      }
    }
    ctx.restore();
    if (!e.dead && (e.hp < e.maxHp || e.showHpT > 0)) {
      ctx.fillStyle = '#1a0808';
      const barW = e.kind === 'lorghoth' ? 40 : 24;
      ctx.fillRect(x - barW / 2, y - (e.kind === 'lorghoth' ? 62 : 28), barW, 4);
      ctx.fillStyle = '#e04040';
      ctx.fillRect(x - barW / 2, y - (e.kind === 'lorghoth' ? 62 : 28), Math.round(barW * e.hp / e.maxHp), 4);
    }
    if (e.windupT > 0) {
      ctx.fillStyle = '#ff5060';
      ctx.font = '12px monospace';
      ctx.fillText('!', x - 3, y - 32);
    }
    if (!e.dead && e.rootT > 0) {
      ctx.strokeStyle = '#3dcc6a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, y - 2, 16, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#1f8a40';
      ctx.fillRect(x - 10, y - 8, 3, 8);
      ctx.fillRect(x + 7, y - 10, 3, 10);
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

    if (player.huntersMarkT > 0) {
      ctx.strokeStyle = '#ffe08a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y - 28, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 10, y - 28);
      ctx.lineTo(x + 10, y - 28);
      ctx.moveTo(x, y - 38);
      ctx.lineTo(x, y - 18);
      ctx.stroke();
    }
    if (player.nobleRallyT > 0) {
      ctx.strokeStyle = '#e07050';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, y - 8, 20, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (player.wardT > 0) {
      ctx.strokeStyle = '#ffe08a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y - 30, 26, 0, Math.PI * 2);
      ctx.stroke();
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
        ctx.fillStyle = b.trailColor || '#ffe08a';
        ctx.fillRect(Math.round(s.x - camX), Math.round(s.y - camY + 8), 4, 2);
      });
      const s = isoToScreen(b.wx, b.wy);
      ctx.globalAlpha = 1;
      ctx.fillStyle = b.color || '#c87820';
      ctx.fillRect(Math.round(s.x - camX), Math.round(s.y - camY + 6), b.radius && b.radius > 0.58 ? 18 : 14, b.radius && b.radius > 0.58 ? 6 : 3);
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
      if (fx.type === 'surge' || fx.type === 'ward' || fx.type === 'rally' || fx.type === 'mark') {
        ctx.strokeStyle = fx.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x, y - 24, 18 + t * 20, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 0.22;
        ctx.fillStyle = fx.color;
        ctx.beginPath();
        ctx.arc(x, y - 24, 16 + t * 10, 0, Math.PI * 2);
        ctx.fill();
      } else if (fx.type === 'whirl' || fx.type === 'shock' || fx.type === 'vines') {
        ctx.strokeStyle = fx.color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(x, y - 8, 22 + t * 34, 10 + t * 16, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y - 22, 16 + t * 26, -0.4, 2.6);
        ctx.stroke();
        ctx.globalAlpha = 0.28;
        ctx.fillStyle = fx.color;
        ctx.beginPath();
        ctx.ellipse(x, y - 10, 18 + t * 20, 8 + t * 10, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (fx.type === 'pillar' || fx.type === 'flame') {
        ctx.fillStyle = fx.color;
        ctx.globalAlpha = 0.7;
        ctx.fillRect(x - 8, y - 78, 16, 78);
        ctx.fillStyle = '#fff4c0';
        ctx.fillRect(x - 3, y - 82, 6, 82);
      } else if (fx.type === 'lightning') {
        ctx.strokeStyle = '#f4fbff';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x + 6, y - 92);
        ctx.lineTo(x - 4, y - 58);
        ctx.lineTo(x + 5, y - 40);
        ctx.lineTo(x - 2, y - 8);
        ctx.stroke();
        ctx.strokeStyle = fx.color;
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (fx.type === 'guardians') {
        for (let i = 0; i < 4; i++) {
          const ang = tick / 12 + i * (Math.PI / 2);
          const gx = x + Math.cos(ang) * 24;
          const gy = y - 22 + Math.sin(ang) * 12;
          ctx.fillStyle = '#ffe08a';
          ctx.fillRect(Math.round(gx) - 4, Math.round(gy) - 4, 8, 8);
          ctx.fillStyle = '#fff4c0';
          ctx.fillRect(Math.round(gx) - 2, Math.round(gy) - 2, 4, 4);
        }
      } else if (fx.type === 'dash') {
        ctx.strokeStyle = fx.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x, y - 20);
        ctx.lineTo(x - (fx.dx - fx.dy) * 28, y - 20 - (fx.dx + fx.dy) * 10);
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
    ctx.fillStyle = isDeathHouseDungeon() ? 'rgba(4, 6, 8, 0.38)' : (isHouseZone() ? 'rgba(8, 4, 8, 0.22)' : 'rgba(4, 6, 12, 0.22)');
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
    mistShadows.forEach(m => {
      ctx.globalAlpha = Math.max(0.08, m.life / 140);
      ctx.fillStyle = '#1a1424';
      ctx.beginPath();
      ctx.ellipse(m.x, m.y, 18, 7, 0, 0, Math.PI * 2);
      ctx.fill();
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
    document.getElementById('ch1Status').textContent = player.downed ? 'DOWNED' : 'LV ' + player.level;
    const zoneEl = document.getElementById('ch1Zone');
    if (zoneEl) zoneEl.textContent = zoneLabel();
    const invEl = document.getElementById('ch1Inv');
    if (invEl) {
      if (inventory.length) {
        invEl.hidden = false;
        invEl.textContent = 'Pack · ' + inventory.length;
      } else {
        invEl.hidden = true;
        invEl.textContent = '';
      }
    }
    if (global.RavenloftInventory && RavenloftInventory.sync) RavenloftInventory.sync();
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
        const line = TALK_LINES[dialogue.index];
        dialogueEl.hidden = false;
        document.getElementById('ch1Speaker').textContent = line.speaker;
        document.getElementById('ch1Line').textContent = line.text;
      } else {
        dialogueEl.hidden = true;
      }
    }
    const escapePrompt = document.getElementById('ch1EscapePrompt');
    if (bannerEl) {
      if (dialogue || (escapePrompt && !escapePrompt.hidden)) {
        bannerEl.hidden = true;
      } else if (banner) {
        bannerEl.hidden = false;
        bannerEl.textContent = banner.text;
      } else if (inspect) {
        bannerEl.hidden = false;
        bannerEl.textContent = inspect;
      } else {
        bannerEl.hidden = true;
      }
    }
    if (titleEl) {
      const showTitle = zoneTitle || (transition && transition.t > 10);
      if (showTitle) {
        titleEl.hidden = false;
        titleEl.querySelector('.zoneKicker').textContent = zoneTitle ? zoneTitle.kicker : 'CHAPTER 1';
        titleEl.querySelector('.zoneName').textContent = zoneTitle
          ? zoneTitle.name
          : transition.title;
      } else {
        titleEl.hidden = true;
      }
    }
  }

  function zoneLabel() {
    if (zone === 1) return 'Ch. 1 · Svalich Woods';
    if (zone === 3 || zone === 4 || zone === 5 || zone === 6 || zone === 7 || zone === 8) return 'Ch. 1 · ' + deathHouseRoomLabel();
    if (player.wx + player.wy < 18.5) return 'Ch. 1 · Death House Approach';
    return 'Ch. 1 · Barovia Outskirts';
  }

  function drawHud() {
    syncHtmlHud();
  }

  function draw() {
    if (!running || !player) return;
    ctx.imageSmoothingEnabled = false;
    ctx.filter = 'none';
    ctx.fillStyle = isHouseZone() ? '#0c080a' : (zone === 2 ? '#0c0c12' : '#101610');
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = isHouseZone() ? '#161014' : (zone === 2 ? '#14141c' : '#101810');
    for (let i = 0; i < 18; i++) {
      const tx = ((i * 97) - (camX * 0.15) % 97);
      ctx.fillRect(tx, 18 + (i % 5) * 10, isHouseZone() ? 12 : (zone === 2 ? 16 : 10), 70 + (i % 4) * 12);
    }

    drawTiles();

    const drawables = [];
    props.forEach(p => drawables.push({ sort: p.sort, type: 'prop', ref: p }));
    enemies.forEach(e => {
      if (e.dead && e.dissolveT > 28) return;
      drawables.push({ sort: e.wx + e.wy, type: 'enemy', ref: e });
    });
    npcs.forEach(n => drawables.push({ sort: n.wx + n.wy, type: 'npc', ref: n }));
    drawables.push({ sort: player.wx + player.wy, type: 'player', ref: player });
    coopRemotesInZone().forEach(r => {
      const wx = r.rx != null ? r.rx : r.wx;
      const wy = r.ry != null ? r.ry : r.wy;
      drawables.push({ sort: wx + wy, type: 'remote', ref: r });
    });
    drawables.sort((a, b) => a.sort - b.sort);

    drawables.forEach(d => {
      if (d.type === 'prop') drawProp(d.ref);
      else if (d.type === 'enemy') {
        ctx.save();
        if (d.ref.dead) ctx.globalAlpha = Math.max(0, 1 - d.ref.dissolveT / 28);
        drawWolf(d.ref);
        ctx.restore();
      } else if (d.type === 'npc') {
        if (d.ref.kind === 'cultist') drawCultist(d.ref);
        else drawChild(d.ref);
      }
      else if (d.type === 'remote') drawRemote(d.ref);
      else drawPlayer();
    });

    if (isHouseZone()) drawHouseDoorFrames();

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
    drawTransitionFade();
    drawHud();
  }

  function buildOutskirtsMap() {
    setMapSize(28, 28);
    tiles = [];
    pathSet = {};
    obstacles = [];
    props = [];
    lanterns = [];
    npcs = [];

    for (let r = 0; r < MAP_H; r++) {
      tiles[r] = [];
      for (let c = 0; c < MAP_W; c++) tiles[r][c] = 0;
    }

    function markPath(c, r, kind) {
      if (c < 0 || r < 0 || c >= MAP_W || r >= MAP_H) return;
      pathSet[keyOf(c, r)] = 1;
      tiles[r][c] = kind;
    }

    PATH2.forEach(([c, r], i) => {
      const kind = i < 5 ? 1 : (i > 17 ? 3 : 2);
      markPath(c, r, kind);
      [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, -1]].forEach(([dc, dr]) => {
        const nc = c + dc, nr = r + dr;
        if (nc > 0 && nr > 0 && nc < MAP_W - 1 && nr < MAP_H - 1 && tiles[nr][nc] === 0) {
          markPath(nc, nr, kind);
        }
      });
    });
    ALLEY2.forEach(([c, r]) => {
      markPath(c, r, 2);
      markPath(c + 1, r, 2);
    });

    for (let r = 0; r < MAP_H; r++) {
      for (let c = 0; c < MAP_W; c++) {
        if (!isPath(c, r) && hash(c * 5, r * 3) > 0.94) tiles[r][c] = 4;
      }
    }

    function addProp(p) {
      props.push(p);
      if (p.solid) obstacles.push({ wx: p.wx, wy: p.wy, r: p.r || 0.34 });
    }

    addProp({ kind: 'sign', wx: Z2_SIGN_X, wy: Z2_SIGN_Y, r: 0.22, solid: true, sort: Z2_SIGN_X + Z2_SIGN_Y });
    addProp({ kind: 'well', wx: Z2_WELL_X, wy: Z2_WELL_Y, r: 0.42, solid: true, sort: Z2_WELL_X + Z2_WELL_Y });
    addProp({ kind: 'notice', wx: Z2_NOTICE_X, wy: Z2_NOTICE_Y, r: 0.18, solid: true, sort: Z2_NOTICE_X + Z2_NOTICE_Y });
    addProp({ kind: 'returnarch', wx: RETURN_X, wy: RETURN_Y, r: 0.12, solid: false, sort: RETURN_X + RETURN_Y });

    [[24.2, 16.2], [23.4, 15.4], [22.6, 14.6], [21.4, 18.6]].forEach(([wx, wy], i) => {
      addProp({ kind: 'wall', wx, wy, r: 0.28, solid: true, variant: i, sort: wx + wy });
    });

    const houses = [
      { wx: 20.55, wy: 13.85, variant: 0, boarded: false },
      { wx: 16.55, wy: 17.15, variant: 1, boarded: true },
      { wx: 17.55, wy: 9.85, variant: 2, boarded: false },
      { wx: 12.35, wy: 14.55, variant: 3, boarded: true },
      { wx: 13.35, wy: 8.15, variant: 0, boarded: false },
      { wx: 8.85, wy: 12.15, variant: 1, boarded: true },
      { wx: 19.85, wy: 11.35, variant: 2, boarded: false }
    ];
    houses.forEach(h => {
      addProp({
        kind: 'house', wx: h.wx, wy: h.wy, r: 0.62, solid: true,
        variant: h.variant, boarded: h.boarded, sort: h.wx + h.wy + 0.4
      });
    });

    const lamps = [
      [24.6, 16.2], [21.2, 13.6], [18.4, 11.8], [15.6, 9.8],
      [13.4, 6.8], [11.2, 4.8]
    ];
    lamps.forEach(([wx, wy], i) => {
      const lamp = { kind: 'lantern', wx, wy, r: 0.12, solid: true, flicker: i * 19, sort: wx + wy };
      lanterns.push(lamp);
      addProp(lamp);
    });

    [[10.15, 4.15], [10.25, 5.45], [2.45, 7.15], [2.25, 5.55], [8.55, 2.95], [2.65, 7.95]].forEach(([wx, wy], i) => {
      addProp({ kind: 'ironfence', wx, wy, r: 0.22, solid: true, variant: i, sort: wx + wy });
    });
    addProp({ kind: 'irongate', wx: 6.15, wy: 6.05, r: 0.12, solid: false, sort: 6.15 + 6.05 });
    addProp({ kind: 'manor', wx: 2.45, wy: 2.05, r: 0.82, solid: true, sort: 2.45 + 2.05 + 1.8 });
    [[3.15, 3.65], [4.35, 3.25]].forEach(([wx, wy], i) => {
      const sconce = { kind: 'sconce', wx, wy, r: 0.12, solid: false, flicker: 11 + i * 13, sort: wx + wy };
      lanterns.push(sconce);
      addProp(sconce);
    });

    npcs = [
      { kind: 'rose', wx: ROSE_X, wy: ROSE_Y, sort: ROSE_X + ROSE_Y },
      { kind: 'thorn', wx: THORN_X, wy: THORN_Y, sort: THORN_X + THORN_Y }
    ];
    npcs.forEach(n => obstacles.push({ wx: n.wx, wy: n.wy, r: 0.22 }));

    [[25.4, 18.2], [26.1, 19.6], [24.6, 21.4], [22.8, 21.2], [25.6, 16.8]].forEach(([wx, wy], i) => {
      addProp({
        kind: i % 2 ? 'deadpine' : 'twisted',
        wx, wy, r: 0.34, solid: true,
        h: 52 + i * 4,
        sort: wx + wy
      });
    });

    for (let r = 0; r < MAP_H; r++) {
      for (let c = 0; c < MAP_W; c++) {
        const edge = c === 0 || r === 0 || c === MAP_W - 1 || r === MAP_H - 1;
        const deep = !nearPath(c, r, 1);
        const roll = hash(c + 3, r + 5);
        if (isPath(c, r) || nearPath(c, r, 2)) continue;
        if (c <= 9 && r <= 9) continue;
        if (c >= 20 && r >= 14) continue;
        if (c >= 6 && c <= 22 && r >= 6 && r <= 20) continue;
        if (edge || (deep && roll > 0.78)) {
          const wx = c + 0.4 + hash(c + 2, r) * 0.2;
          const wy = r + 0.4 + hash(c, r + 7) * 0.2;
          if (Math.hypot(wx - Z2_SPAWN_X, wy - Z2_SPAWN_Y) < 1.8) continue;
          addProp({
            kind: roll > 0.8 ? 'deadpine' : 'twisted',
            wx, wy, r: 0.32, solid: true,
            h: 48 + Math.floor(hash(c, r + 2) * 22),
            sort: wx + wy
          });
        }
      }
    }
  }

  function drawWell(p) {
    const s = isoToScreen(p.wx, p.wy);
    const x = Math.round(s.x - camX);
    const y = Math.round(s.y - camY + TILE_H / 2);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(x, y, 16, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a4a52';
    ctx.beginPath();
    ctx.ellipse(x, y - 8, 15, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1c22';
    ctx.beginPath();
    ctx.ellipse(x, y - 10, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a3028';
    ctx.fillRect(x - 12, y - 28, 3, 18);
    ctx.fillRect(x + 9, y - 28, 3, 18);
    ctx.fillStyle = '#5a4a38';
    ctx.fillRect(x - 14, y - 32, 28, 4);
    ctx.fillStyle = '#6a5a40';
    ctx.fillRect(x - 2, y - 30, 4, 12);
  }

  function drawLowWall(p) {
    const s = isoToScreen(p.wx, p.wy);
    const x = Math.round(s.x - camX);
    const y = Math.round(s.y - camY + TILE_H / 2);
    ctx.fillStyle = '#3a3c40';
    ctx.fillRect(x - 16, y - 12, 32, 12);
    ctx.fillStyle = '#2a2c30';
    ctx.fillRect(x - 16, y - 14, 32, 3);
    ctx.fillStyle = '#4a4c50';
    ctx.fillRect(x - 12, y - 10, 6, 4);
    ctx.fillRect(x + 4, y - 8, 7, 3);
    if (p.variant % 2) {
      ctx.fillStyle = '#2a2824';
      ctx.fillRect(x + 10, y - 16, 5, 6);
    }
  }

  function drawTownhouse(p) {
    const s = isoToScreen(p.wx, p.wy);
    const x = Math.round(s.x - camX);
    const y = Math.round(s.y - camY + TILE_H / 2);
    const wall = p.variant % 2 ? '#3a2c28' : '#322824';
    const timber = '#2a1c14';
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(x, y, 28, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = wall;
    ctx.fillRect(x - 30, y - 62, 60, 62);
    ctx.fillStyle = '#241c18';
    ctx.fillRect(x + 20, y - 58, 12, 58);
    ctx.strokeStyle = timber;
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 30, y - 62, 60, 62);
    ctx.beginPath();
    ctx.moveTo(x - 30, y - 34);
    ctx.lineTo(x + 30, y - 34);
    ctx.moveTo(x, y - 62);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.fillStyle = '#2a3038';
    ctx.beginPath();
    ctx.moveTo(x - 36, y - 60);
    ctx.lineTo(x, y - 102);
    ctx.lineTo(x + 36, y - 60);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1c2228';
    ctx.beginPath();
    ctx.moveTo(x, y - 102);
    ctx.lineTo(x + 36, y - 60);
    ctx.lineTo(x + 24, y - 60);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a2a20';
    ctx.fillRect(x + 12, y - 92, 8, 18);
    const winY = y - 52;
    [[-20, winY], [8, winY], [-20, y - 26], [8, y - 26]].forEach(([wx, wy], i) => {
      ctx.fillStyle = '#121018';
      ctx.fillRect(x + wx, wy, 12, 14);
      if (p.boarded || i === 1) {
        ctx.strokeStyle = '#6a5438';
        ctx.beginPath();
        ctx.moveTo(x + wx, wy);
        ctx.lineTo(x + wx + 12, wy + 14);
        ctx.moveTo(x + wx + 12, wy);
        ctx.lineTo(x + wx, wy + 14);
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(220, 160, 70, 0.35)';
        ctx.fillRect(x + wx + 2, wy + 2, 8, 10);
      }
    });
    ctx.fillStyle = p.boarded ? '#3a2a1c' : '#4a3424';
    ctx.fillRect(x - 7, y - 22, 14, 22);
    if (p.boarded) {
      ctx.strokeStyle = '#6a5438';
      ctx.beginPath();
      ctx.moveTo(x - 7, y - 22);
      ctx.lineTo(x + 7, y);
      ctx.moveTo(x + 7, y - 22);
      ctx.lineTo(x - 7, y);
      ctx.stroke();
    }
  }

  function drawNotice(p) {
    const s = isoToScreen(p.wx, p.wy);
    const x = Math.round(s.x - camX);
    const y = Math.round(s.y - camY + TILE_H / 2);
    ctx.fillStyle = '#4a3420';
    ctx.fillRect(x - 3, y - 34, 6, 34);
    ctx.save();
    ctx.translate(x, y - 28);
    ctx.rotate(-0.08);
    ctx.fillStyle = '#6a5234';
    ctx.fillRect(-18, -14, 36, 24);
    ctx.strokeStyle = '#2a1c10';
    ctx.strokeRect(-18, -14, 36, 24);
    ctx.fillStyle = '#e8d8b0';
    ctx.fillRect(-14, -10, 12, 14);
    ctx.fillRect(2, -8, 12, 12);
    ctx.restore();
  }

  function drawIronFence(p) {
    const s = isoToScreen(p.wx, p.wy);
    const x = Math.round(s.x - camX);
    const y = Math.round(s.y - camY + TILE_H / 2);
    ctx.strokeStyle = '#8a8a96';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 14, y - 4);
    ctx.lineTo(x + 14, y - 4);
    ctx.moveTo(x - 14, y - 16);
    ctx.lineTo(x + 14, y - 16);
    ctx.stroke();
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * 4, y);
      ctx.lineTo(x + i * 4, y - 22);
      ctx.stroke();
      ctx.fillStyle = '#c9a227';
      ctx.fillRect(x + i * 4 - 1, y - 24, 2, 2);
    }
  }

  function drawIronGate(p) {
    const s = isoToScreen(p.wx, p.wy);
    const x = Math.round(s.x - camX);
    const y = Math.round(s.y - camY + TILE_H / 2);
    ctx.strokeStyle = '#b0b0bc';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 28, y - 8);
    ctx.quadraticCurveTo(x, y - 58, x + 28, y - 8);
    ctx.stroke();
    ctx.strokeStyle = '#7a7a86';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 18, y - 4);
    ctx.lineTo(x - 26, y - 36);
    ctx.moveTo(x + 16, y - 4);
    ctx.lineTo(x + 24, y - 34);
    ctx.stroke();
    ctx.fillStyle = '#c9a227';
    ctx.font = '9px monospace';
    ctx.fillText('DURST MANOR', x - 38, y - 62);
  }

  function drawSconce(p) {
    const s = isoToScreen(p.wx, p.wy);
    const x = Math.round(s.x - camX);
    const y = Math.round(s.y - camY + TILE_H / 2);
    const flick = 0.65 + 0.35 * Math.sin((tick + p.flicker) / 5);
    ctx.fillStyle = '#3a3028';
    ctx.fillRect(x - 2, y - 28, 4, 10);
    ctx.fillStyle = flick > 0.8 ? '#ffe08a' : '#e0a040';
    ctx.fillRect(x - 4, y - 36, 8, 8);
    ctx.fillStyle = '#fff4c0';
    ctx.fillRect(x - 2, y - 34, 4, 4);
  }

  function drawReturnArch(p) {
    const s = isoToScreen(p.wx, p.wy);
    const x = Math.round(s.x - camX);
    const y = Math.round(s.y - camY + TILE_H / 2);
    ctx.fillStyle = '#3a342c';
    ctx.fillRect(x - 22, y - 36, 8, 36);
    ctx.fillRect(x + 14, y - 36, 8, 36);
    ctx.strokeStyle = '#8a8070';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 18, y - 34);
    ctx.quadraticCurveTo(x, y - 58, x + 18, y - 34);
    ctx.stroke();
    ctx.fillStyle = '#c9a227';
    ctx.font = '8px monospace';
    ctx.fillText('SVALICH WOODS', x - 40, y - 62);
  }

  function drawManor(p) {
    const s = isoToScreen(p.wx, p.wy);
    const x = Math.round(s.x - camX);
    const y = Math.round(s.y - camY + TILE_H / 2);
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.beginPath();
    ctx.ellipse(x + 8, y + 4, 54, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2e2a2c';
    ctx.fillRect(x - 48, y - 128, 96, 128);
    ctx.fillStyle = '#1e1a1c';
    ctx.fillRect(x + 32, y - 120, 20, 120);
    ctx.fillStyle = '#3a3030';
    ctx.fillRect(x - 52, y - 34, 104, 12);
    ctx.fillStyle = '#4a4038';
    ctx.fillRect(x - 34, y - 12, 68, 12);
    ctx.fillRect(x - 26, y - 4, 52, 8);
    ctx.fillStyle = '#2c2830';
    ctx.beginPath();
    ctx.moveTo(x - 56, y - 126);
    ctx.lineTo(x, y - 178);
    ctx.lineTo(x + 56, y - 126);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1a161c';
    ctx.beginPath();
    ctx.moveTo(x, y - 178);
    ctx.lineTo(x + 56, y - 126);
    ctx.lineTo(x + 40, y - 126);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a2a22';
    ctx.fillRect(x - 10, y - 166, 12, 24);
    const glow = 0.5 + 0.22 * Math.sin(tick / 14);
    [[-32, y - 110], [10, y - 110], [-32, y - 80], [10, y - 80], [-32, y - 52], [10, y - 52]].forEach(([wx, wy]) => {
      ctx.fillStyle = '#101018';
      ctx.beginPath();
      ctx.moveTo(x + wx, wy + 20);
      ctx.lineTo(x + wx, wy + 8);
      ctx.quadraticCurveTo(x + wx + 9, wy - 6, x + wx + 18, wy + 8);
      ctx.lineTo(x + wx + 18, wy + 20);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 190, 90,' + glow + ')';
      ctx.fillRect(x + wx + 4, wy + 8, 10, 10);
    });
    const doorOpen = doorsOpen ? 8 : 0;
    ctx.fillStyle = '#4a2c1c';
    ctx.fillRect(x - 18, y - 44, 16 - doorOpen, 44);
    ctx.fillRect(x + 2 + doorOpen, y - 44, 16 - doorOpen, 44);
    ctx.strokeStyle = '#2a180e';
    ctx.strokeRect(x - 18, y - 44, 16 - doorOpen, 44);
    ctx.strokeRect(x + 2 + doorOpen, y - 44, 16 - doorOpen, 44);
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(x - 5, y - 24, 3, 3);
    ctx.fillRect(x + 4, y - 24, 3, 3);
    if (doorsOpen) {
      ctx.fillStyle = 'rgba(255, 190, 90, 0.62)';
      ctx.fillRect(x - 10, y - 42, 20, 40);
      ctx.fillStyle = 'rgba(255, 210, 120, 0.32)';
      ctx.beginPath();
      ctx.moveTo(x - 12, y);
      ctx.lineTo(x + 12, y);
      ctx.lineTo(x + 28, y + 20);
      ctx.lineTo(x - 28, y + 20);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#c9a227';
    ctx.font = '11px monospace';
    ctx.fillText('DEATH HOUSE', x - 44, y - 184);
  }

  function drawChild(n) {
    const s = isoToScreen(n.wx, n.wy);
    const x = Math.round(s.x - camX);
    const y = Math.round(s.y - camY + TILE_H / 2);
    const bob = (Math.floor(tick / 18) % 2) ? -1 : 0;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(x, y, 10, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    if (n.ghost) ctx.globalAlpha = 0.78;
    ctx.fillStyle = '#f0e4dc';
    ctx.fillRect(x - 6, y - 36 + bob, 12, 10);
    ctx.fillStyle = n.kind === 'rose' ? '#3a2430' : '#2a2830';
    ctx.fillRect(x - 7, y - 41 + bob, 14, 6);
    ctx.fillStyle = '#1a1010';
    ctx.fillRect(x - 3, y - 32 + bob, 2, 2);
    ctx.fillRect(x + 2, y - 32 + bob, 2, 2);
    ctx.fillStyle = n.kind === 'rose' ? '#7a3850' : '#3e4254';
    ctx.fillRect(x - 8, y - 26 + bob, 16, 18);
    ctx.fillStyle = '#eadcd4';
    ctx.fillRect(x - 10, y - 24 + bob, 3, 10);
    ctx.fillRect(x + 7, y - 24 + bob, 3, 10);
    ctx.fillStyle = '#2a2420';
    ctx.fillRect(x - 6, y - 8, 5, 8);
    ctx.fillRect(x + 1, y - 8, 5, 8);
    if (n.kind === 'thorn') {
      ctx.fillStyle = '#d4b080';
      ctx.fillRect(x + 9, y - 20 + bob, 8, 9);
      ctx.fillStyle = '#8a6040';
      ctx.fillRect(x + 10, y - 23 + bob, 6, 4);
    }
    ctx.font = '10px monospace';
    const label = n.ghost
      ? (n.kind === 'rose' ? 'Rose (Ghost)' : 'Thorn (Ghost)')
      : (n.kind === 'rose' ? 'Rose' : 'Thorn');
    const tw = ctx.measureText(label).width;
    ctx.fillStyle = 'rgba(10,10,18,0.7)';
    ctx.fillRect(x - tw / 2 - 3, y - 56, tw + 6, 12);
    ctx.fillStyle = '#e8d8f0';
    ctx.fillText(label, x - tw / 2, y - 46);
    ctx.globalAlpha = 1;
  }

  function drawCultist(n) {
    if (storyFlags.deathHouseCleared) return;
    const s = isoToScreen(n.wx, n.wy);
    const x = Math.round(s.x - camX);
    const y = Math.round(s.y - camY + TILE_H / 2);
    const phase = tick / 18 + (n.wx + n.wy);
    const bob = Math.round(Math.sin(phase) * 2.4);
    const sway = Math.round(Math.sin(phase * 0.7) * 1.8);
    ctx.save();
    ctx.globalAlpha = 0.72 + 0.12 * Math.sin(phase * 1.3);
    ctx.fillStyle = 'rgba(150, 120, 220, 0.28)';
    ctx.beginPath();
    ctx.ellipse(x + sway, y - 20 + bob, 20, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(20, 12, 28, 0.28)';
    ctx.beginPath();
    ctx.ellipse(x, y, 13, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(92, 68, 138, 0.92)';
    ctx.beginPath();
    ctx.moveTo(x - 12 + sway, y - 8 + bob);
    ctx.lineTo(x - 9 + sway, y - 34 + bob);
    ctx.lineTo(x + 9 + sway, y - 34 + bob);
    ctx.lineTo(x + 12 + sway, y - 8 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(196, 176, 255, 0.7)';
    ctx.stroke();
    ctx.fillStyle = 'rgba(64, 46, 102, 0.95)';
    ctx.beginPath();
    ctx.moveTo(x - 10 + sway, y - 32 + bob);
    ctx.quadraticCurveTo(x + sway, y - 52 + bob, x + 10 + sway, y - 32 + bob);
    ctx.lineTo(x + 8 + sway, y - 26 + bob);
    ctx.lineTo(x - 8 + sway, y - 26 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(214, 232, 255, 0.95)';
    ctx.fillRect(x - 4 + sway, y - 36 + bob, 3, 3);
    ctx.fillRect(x + 2 + sway, y - 36 + bob, 3, 3);
    ctx.restore();
  }

  function drawTransitionFade() {
    if (!transition) return;
    const mid = transition.dur / 2;
    const alpha = transition.t < mid
      ? transition.t / mid
      : 1 - (transition.t - mid) / mid;
    ctx.fillStyle = 'rgba(6, 4, 10,' + Math.max(0, Math.min(1, alpha)) + ')';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  function seedAtmosphere() {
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
    mistShadows = zone === 2 ? Array.from({ length: 5 }, () => ({
      x: Math.random() * 800,
      y: 90 + Math.random() * 280,
      vx: (Math.random() - 0.5) * 1.2,
      vy: (Math.random() - 0.5) * 0.3,
      life: 40 + Math.random() * 80
    })) : [];
    if (isHouseZone()) {
      fog = isDeathHouseDungeon() ? [
        { x: 80, y: 120, rx: 90, ry: 22, vx: 0.08, color: 'rgba(40,60,58,0.14)' },
        { x: 360, y: 220, rx: 110, ry: 24, vx: 0.06, color: 'rgba(30,48,46,0.12)' },
        { x: 560, y: 300, rx: 100, ry: 20, vx: 0.07, color: 'rgba(36,52,50,0.11)' }
      ] : [
        { x: 80, y: 120, rx: 90, ry: 22, vx: 0.08, color: 'rgba(90,50,30,0.10)' },
        { x: 360, y: 220, rx: 110, ry: 24, vx: 0.06, color: 'rgba(70,40,28,0.09)' },
        { x: 560, y: 300, rx: 100, ry: 20, vx: 0.07, color: 'rgba(80,46,30,0.08)' }
      ];
      eyes = [];
    }
  }

  function start(opts) {
    canvas = document.getElementById('game');
    ctx = canvas.getContext('2d');
    canvas.width = 800;
    canvas.height = 480;
    ctx.imageSmoothingEnabled = false;
    doorsOpen = false;
    transition = null;
    transitionGrace = 0;
    stairLockT = 0;
    if (global.Ravenloft) global.Ravenloft.stairInputLocked = false;
    dialogue = null;
    zoneTitle = null;
    gatesReached = false;
    signRead = false;
    storyFlags = cloneFlags(null);
    inventory = [];
    unlockedZones = ['woods'];
    lastSavedHp = null;
    lastSavedXp = null;
    lastSavedLevel = null;
    lastSavedChar = null;
    tick = 0;
    camX = 0;
    camY = 0;
    const save = opts && opts.save ? opts.save : null;
    skillQueued = null;
    skillFx = [];
    stormFlash = 0;
    if (save) loadPartyFromSave(save);
    else {
      partyProgression = {};
      ensurePartyProgression();
    }
    const idx = global.Ravenloft && global.Ravenloft.active != null ? global.Ravenloft.active : 0;
    const activeKind = (charData[idx] && charData[idx].kind) || 'ismark';
    const stats = partyProgression[activeKind] || (save ? (save.progression || save) : null);
    const zoneId = (opts && opts.zone) || (save && save.zone) || 'woods';
    const carry = stats ? {
      hp: stats.hp,
      maxHp: stats.maxHp,
      xp: stats.xp,
      xpToNext: stats.xpToNext,
      level: stats.level,
      atk: stats.atk
    } : null;
    loadZone(zoneId, carry, !!(opts && opts.zone && opts.zone !== 'woods') || !!(save && save.zone && save.zone !== 'woods'));
    if (save) applySaveState(save);
    else if (player) loadProgressionFor(player.kind);
    if (currentZoneId === 'death_house_1f' || currentZoneId === 'death_house_2f' || currentZoneId === 'death_house_3f' || currentZoneId === 'death_house_attic' || currentZoneId === 'death_house_dungeon_1' || currentZoneId === 'death_house_dungeon_2') {
      doorsOpen = true;
      setFlag('inspectedDeathHouseDoor', true);
      setFlag('enteredDeathHouse', true);
      if (currentZoneId === 'death_house_1f') syncServantStairGeometry();
      if (currentZoneId === 'death_house_2f') syncLibrarySecretGeometry();
      if (currentZoneId === 'death_house_3f') {
        syncAtticSecretGeometry();
        unlockZone('death_house_1f');
        unlockZone('death_house_2f');
      }
      if (currentZoneId === 'death_house_attic') {
        syncChildrenRoomGeometry();
        syncDungeonSecretGeometry();
        unlockZone('death_house_1f');
        unlockZone('death_house_2f');
        unlockZone('death_house_3f');
        setFlag('atticSecretDiscovered', true);
      }
      if (currentZoneId === 'death_house_dungeon_1') {
        syncCultLeaderSecretGeometry();
        unlockDeathHousePath(7);
      }
      if (currentZoneId === 'death_house_dungeon_2') {
        syncPrisonSecretGeometry();
        syncPortcullisGeometry();
        unlockDeathHousePath(8);
        if (storyFlags.lorghothDefeated) showEscapePrompt();
      }
    }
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
    running = false;
    dialogue = null;
    transition = null;
    stairLockT = 0;
    if (global.Ravenloft) global.Ravenloft.stairInputLocked = false;
    zoneTitle = null;
    closeStairPrompt();
    const hud = document.getElementById('ch1Hud');
    const bannerEl = document.getElementById('ch1Banner');
    const dialogueEl = document.getElementById('ch1Dialogue');
    const titleEl = document.getElementById('ch1ZoneTitle');
    if (hud) hud.hidden = true;
    if (bannerEl) bannerEl.hidden = true;
    if (dialogueEl) dialogueEl.hidden = true;
    if (titleEl) titleEl.hidden = true;
    closeStairPrompt();
    if (global.RavenloftInventory && RavenloftInventory.close) RavenloftInventory.close();
    if (global.RavenloftInventory && RavenloftInventory.sync) RavenloftInventory.sync();
    hideEscapePrompt();
  }

  function queueAttack() { attackQueued = true; }
  function queueInteract() {
    if (stairTravelBlocked() || (global.Ravenloft && global.Ravenloft.stairModalOpen)) return;
    interactQueued = true;
  }
  function queueSkill(slot) { skillQueued = slot === 'l' ? 'l' : 'k'; }

  function coopRemotesInZone() {
    if (!coopOn()) return [];
    return global.Coop.remoteList().filter(r => {
      if (!r || r.wx == null) return false;
      if (r.zone && currentZoneId && r.zone !== currentZoneId) return false;
      return true;
    });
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
        global.Coop.send({
          type: 'enemies_sync',
          zone: currentZoneId,
          enemies: enemies.map(e => ({
            id: e.id,
            kind: e.kind,
            wx: e.wx,
            wy: e.wy,
            hp: e.hp,
            maxHp: e.maxHp,
            dead: !!e.dead,
            facingX: e.facingX,
            facingY: e.facingY,
            walkT: e.walkT,
            flashT: e.flashT,
            showHpT: e.showHpT,
            dissolveT: e.dissolveT,
            windupT: e.windupT,
            aggro: !!e.aggro
          }))
        });
      }
    }
  }

  function charMeta(kind) {
    const roster = (typeof charData !== 'undefined' && charData) ? charData : (global.charData || []);
    const data = roster.find(c => c.kind === kind) || roster[0];
    return data;
  }

  function drawRemote(r) {
    const kind = r.char || 'ismark';
    const data = charMeta(kind);
    const attacking = !!r.attacking;
    const spec = attacking ? ATTACKS[kind] : null;
    const sheet = attacking ? sheets[kind + 'Attack'] : sheets[kind];
    if (!sheet || !sheet.complete || !sheet.naturalWidth) return;
    const wx = r.rx != null ? r.rx : r.wx;
    const wy = r.ry != null ? r.ry : r.wy;
    const s = isoToScreen(wx, wy);
    const x = Math.round(s.x - camX);
    const y = Math.round(s.y - camY + TILE_H / 2);
    const frame = attacking
      ? Math.max(0, Math.min(3, r.attackFrame || 0))
      : (r.moving ? WALK_CYCLE[Math.floor((r.walkT || 0) / 7) % 4] : 0);
    const cellW = attacking && spec ? spec.cellW : (data.cellW || 128);
    const dw = Math.round(cellW * SCALE);
    const dh = DISPLAY_H;
    const foot = FOOT_ROW * SCALE;
    const bob = attacking ? 0 : (r.moving ? ((Math.floor((r.walkT || 0) / 7) % 2) ? -3 : 0) : ((Math.floor(tick / 22) % 2) ? -1 : 0));
    const anchorX = attacking && spec ? spec.anchorX : cellW / 2;
    const facing = r.facing || (((r.facingX || 0) - (r.facingY || 0)) >= 0 ? 1 : -1);
    let alpha = r.downed ? 0.55 : 1;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(x, y - 1, Math.max(12, (data.w || 48) * 0.42), 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(x, y);
    ctx.scale(facing, 1);
    ctx.drawImage(sheet, frame * cellW, 0, cellW, CELL_H, Math.round(-anchorX * SCALE), Math.round(-foot + bob), dw, dh);
    ctx.restore();

    if (attacking && spec && ((r.attackFrame || 0) === 1 || (r.attackFrame || 0) === 2) && spec.style !== 'bolt') {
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

    const hp = r.hp == null ? 12 : r.hp;
    const maxHp = r.maxHp || 12;
    ctx.fillStyle = '#1a0808';
    ctx.fillRect(x - 14, y - DISPLAY_H - 16, 28, 4);
    ctx.fillStyle = '#3ecf6a';
    ctx.fillRect(x - 14, y - DISPLAY_H - 16, Math.round(28 * Math.max(0, hp / maxHp)), 4);

    ctx.font = '10px monospace';
    const hero = data.name || kind;
    const tag = r.name ? hero + ' · ' + r.name : hero;
    const tw = ctx.measureText(tag).width;
    ctx.fillStyle = 'rgba(10,10,18,0.7)';
    ctx.fillRect(x - tw / 2 - 3, y - DISPLAY_H - 8, tw + 6, 12);
    ctx.fillStyle = '#c8ecff';
    ctx.fillText(tag, x - tw / 2, y - DISPLAY_H + 2);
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
    else if (name === 'Eldritch Blast' || name === 'Silver Bolt Volley') {
      const s = isoToScreen(wx, wy);
      spawnSparks(s.x, s.y - 22, name === 'Eldritch Blast' ? '#d8d0ff' : '#f4f7ff', 8);
    }
  }

  function applyCoopAction(msg) {
    if (!msg) return;
    if (msg.type === 'skill') skillFxForRemote(msg);
    if (msg.playerId && global.Coop) {
      const remote = global.Coop.remoteList().find(r => r.playerId === msg.playerId);
      if (remote && msg.type === 'attack') {
        remote.attacking = true;
        remote.attackFrame = 1;
      }
    }
  }

  function applyCoopEnemyHit(msg) {
    if (!coopHost() || !msg) return;
    const enemy = enemies.find(e => e.id === msg.id);
    if (!enemy || enemy.dead) return;
    const before = enemy.hp;
    hurtEnemy(enemy, msg.damage || 1, msg.kx || 0, msg.ky || 0, msg.spark || '#fff4b0');
    if (before > 0 && enemy.dead && msg.playerId) {
      global.Coop.send({ type: 'xp', targetId: msg.playerId, amount: enemy.xp || 30 });
    }
  }

  function applyCoopEnemies(list) {
    if (!Array.isArray(list)) return;
    list.forEach(snap => {
      let enemy = enemies.find(e => e.id === snap.id);
      if (!enemy) {
        enemy = makeEnemy(snap.kind || 'wolf', snap.wx, snap.wy, 1.2);
        enemy.id = snap.id;
        enemies.push(enemy);
      }
      enemy.wx = snap.wx;
      enemy.wy = snap.wy;
      enemy.hp = snap.hp;
      enemy.maxHp = snap.maxHp || enemy.maxHp;
      enemy.facingX = snap.facingX;
      enemy.facingY = snap.facingY;
      enemy.walkT = snap.walkT || enemy.walkT;
      enemy.flashT = snap.flashT || 0;
      enemy.showHpT = snap.showHpT || enemy.showHpT;
      enemy.windupT = snap.windupT || 0;
      enemy.aggro = !!snap.aggro;
      if (snap.dead && !enemy.dead) {
        enemy.dead = true;
        enemy.hp = 0;
        enemy.dissolveT = snap.dissolveT || 0;
        if (enemy.kind === 'lorghoth') onLorghothDefeated();
      } else if (!snap.dead) {
        enemy.dead = false;
        enemy.dissolveT = 0;
      } else {
        enemy.dissolveT = snap.dissolveT || enemy.dissolveT;
      }
    });
  }

  function applyCoopHeal(msg) {
    if (!player || !msg || player.downed) return;
    if (msg.zone && currentZoneId && msg.zone !== currentZoneId) return;
    if (global.Coop && msg.playerId === global.Coop.playerId) return;
    const dist = Math.hypot(player.wx - msg.wx, player.wy - msg.wy);
    if (dist > (msg.radius || 2.4)) return;
    player.hp = Math.min(player.maxHp, player.hp + (msg.amount || 0));
    if (msg.buff === 'rally') player.nobleRallyT = Math.max(player.nobleRallyT || 0, 360);
    if (msg.buff === 'ward') {
      player.wardT = Math.max(player.wardT || 0, 96);
      player.invulnT = Math.max(player.invulnT || 0, 48);
    }
    const s = isoToScreen(player.wx, player.wy);
    spawnFloat(s.x, s.y - 48, '+' + (msg.amount || 0), '#fff2a0');
    persistActiveProgression();
    requestAutosave('hp');
  }

  function applyCoopZone(zoneId) {
    if (!zoneId || zoneId === currentZoneId) return;
    applyingCoopZone = true;
    warpToZone(zoneId);
    applyingCoopZone = false;
  }

  function applyCoopPlayerHit(msg) {
    if (!msg) return;
    hurtPlayer(msg.dmg || 1, msg.kx || 0, msg.ky || 0);
  }

  function applyCoopXp(amount) {
    grantXp(amount || 0);
  }


  function deathHouseRoomLabel() {
    if (!player) return currentZoneId === 'death_house_dungeon_2' ? 'Death House · Ritual Chamber' : (currentZoneId === 'death_house_dungeon_1' ? 'Death House · Dungeon' : (currentZoneId === 'death_house_attic' ? 'Death House · Attic' : (currentZoneId === 'death_house_3f' ? 'Death House · 3F' : (currentZoneId === 'death_house_2f' ? 'Death House · 2F' : 'Death House · 1F'))));
    if (currentZoneId === 'death_house_dungeon_2' || zone === 8) return deathHouseDungeon2RoomLabel();
    if (currentZoneId === 'death_house_dungeon_1' || zone === 7) return deathHouseDungeon1RoomLabel();
    if (currentZoneId === 'death_house_attic' || zone === 6) return deathHouseAtticRoomLabel();
    if (currentZoneId === 'death_house_3f' || zone === 5) return deathHouse3FRoomLabel();
    if (currentZoneId === 'death_house_2f' || zone === 4) return deathHouse2FRoomLabel();
    const c = Math.floor(player.wx);
    const r = Math.floor(player.wy);
    if (r >= 20 && c <= 6) return 'Death House · 1A Portico';
    if (r >= 16 && c <= 6) return 'Death House · 1B Entry Hall';
    if (r >= 16) return 'Death House · 3 Den of Wolves';
    if (r >= 11) return 'Death House · 2A Main Hall';
    if (r >= 8 && c <= 4) {
      return servantStairOpen() ? 'Death House · Servant Stair' : 'Death House · 2A Main Hall';
    }
    if (r >= 8 && c <= 8) return 'Death House · 2B Cloak Closet';
    if (c >= 12 && r <= 4) return 'Death House · 4B Pantry';
    if (c >= 12) return 'Death House · 4A Kitchen';
    if (r >= 8) return 'Death House · 2A Main Hall';
    return 'Death House · 5 Dining Room';
  }

  function paintTiles(c0, r0, c1, r1, kind) {
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        if (c < 0 || r < 0 || c >= MAP_W || r >= MAP_H) continue;
        tiles[r][c] = kind;
        if (kind === 1 || kind === 2 || kind === 3 || kind === 5 || kind === 6) pathSet[keyOf(c, r)] = 1;
        else delete pathSet[keyOf(c, r)];
      }
    }
  }

  function buildDeathHouse1F() {
    setMapSize(20, 24);
    tiles = [];
    pathSet = {};
    obstacles = [];
    props = [];
    lanterns = [];
    npcs = [];

    for (let r = 0; r < MAP_H; r++) {
      tiles[r] = [];
      for (let c = 0; c < MAP_W; c++) tiles[r][c] = 0;
    }

    paintTiles(1, 1, 17, 22, 4);

    paintTiles(2, 2, 10, 7, 1);
    paintTiles(12, 2, 16, 4, 1);
    paintTiles(12, 6, 16, 9, 1);
    paintTiles(2, 8, 4, 9, 1);
    paintTiles(6, 8, 8, 9, 1);
    paintTiles(9, 8, 10, 10, 1);
    paintTiles(2, 11, 16, 14, 1);
    paintTiles(2, 16, 6, 18, 1);
    paintTiles(8, 16, 16, 20, 1);
    paintTiles(2, 20, 6, 21, 3);

    paintTiles(12, 5, 15, 5, 1);
    paintTiles(11, 3, 11, 6, 1);
    paintTiles(13, 10, 15, 10, 1);
    paintTiles(2, 7, 4, 8, 1);
    paintTiles(6, 10, 8, 10, 1);
    paintTiles(2, 10, 4, 10, 1);
    paintTiles(3, 15, 5, 15, 1);
    paintTiles(10, 15, 13, 15, 1);
    paintTiles(3, 19, 5, 19, 3);
    paintTiles(3, 22, 5, 22, 3);
    paintTiles(8, 8, 10, 10, 1);

    paintTiles(3, 16, 5, 18, 2);
    paintTiles(5, 12, 11, 13, 2);
    paintTiles(4, 4, 8, 6, 2);
    paintTiles(10, 17, 14, 19, 2);

    function addProp(p) {
      props.push(p);
      if (p.solid) obstacles.push({ wx: p.wx, wy: p.wy, r: p.r || 0.34 });
    }

    for (let r = 0; r < MAP_H; r++) {
      for (let c = 0; c < MAP_W; c++) {
        if (tiles[r][c] !== 4) continue;
        addProp({
          kind: 'iwall',
          wx: c + 0.5,
          wy: r + 0.5,
          solid: false,
          sort: c + r + 0.15,
          rose: (c + r) % 3 === 0
        });
      }
    }

    addProp({ kind: 'dh_doors', wx: 4.5, wy: 21.55, r: 0.12, solid: false, sort: 4.5 + 21.55 });
    addProp({ kind: 'dh_arms', wx: 2.45, wy: 17.15, r: 0.16, solid: false, sort: 2.45 + 17.15 });
    addProp({ kind: 'dh_cloaks', wx: 6.35, wy: 17.85, r: 0.16, solid: true, sort: 6.35 + 17.85 });
    addProp({ kind: 'dh_hearth', wx: 2.55, wy: 12.55, r: 0.42, solid: true, sort: 2.55 + 12.55, flicker: 7, red: true });
    addProp({ kind: 'dh_portrait', wx: 2.55, wy: 12.15, r: 0.1, solid: false, sort: 2.55 + 12.05 });
    addProp({ kind: 'dh_panel', wx: 8.55, wy: 11.35, r: 0.12, solid: false, sort: 8.55 + 11.35 });
    addProp({ kind: 'dh_grandstair', wx: 14.55, wy: 12.85, r: 0.88, solid: true, sort: 14.55 + 12.85, badge: '▲ 2F', dir: 'up' });
    addProp({ kind: 'dh_cloakhooks', wx: 7.15, wy: 8.45, r: 0.16, solid: false, sort: 7.15 + 8.45 });

    addProp({ kind: 'dh_wolf', wx: 9.15, wy: 16.55, r: 0.28, solid: true, sort: 9.15 + 16.55, face: 1 });
    addProp({ kind: 'dh_wolf', wx: 15.35, wy: 16.65, r: 0.28, solid: true, sort: 15.35 + 16.65, face: -1 });
    addProp({ kind: 'dh_wolf', wx: 9.35, wy: 19.55, r: 0.28, solid: true, sort: 9.35 + 19.55, face: 1 });
    addProp({ kind: 'dh_hearth', wx: 15.45, wy: 17.15, r: 0.38, solid: true, sort: 15.45 + 17.15, flicker: 19 });
    addProp({ kind: 'dh_stag', wx: 15.45, wy: 16.75, r: 0.1, solid: false, sort: 15.45 + 16.65 });
    addProp({ kind: 'dh_gametable', wx: 11.35, wy: 18.35, r: 0.38, solid: true, sort: 11.35 + 18.35 });
    addProp({ kind: 'dh_chair', wx: 10.55, wy: 18.35, r: 0.16, solid: true, sort: 10.55 + 18.35 });
    addProp({ kind: 'dh_chair', wx: 12.15, wy: 18.35, r: 0.16, solid: true, sort: 12.15 + 18.35 });
    addProp({ kind: 'dh_chair', wx: 11.35, wy: 17.55, r: 0.16, solid: true, sort: 11.35 + 17.55 });
    addProp({ kind: 'dh_chair', wx: 11.35, wy: 19.15, r: 0.16, solid: true, sort: 11.35 + 19.15 });
    addProp({ kind: 'dh_cabinet', wx: 15.45, wy: 19.45, r: 0.24, solid: true, sort: 15.45 + 19.45 });

    addProp({ kind: 'dh_diningtable', wx: 6.15, wy: 4.85, r: 0.72, solid: true, sort: 6.15 + 4.85 });
    [[4.55, 4.15], [5.55, 3.85], [6.75, 3.85], [7.75, 4.15], [4.55, 5.55], [5.55, 5.85], [6.75, 5.85], [7.75, 5.55]].forEach(([wx, wy]) => {
      addProp({ kind: 'dh_chair', wx, wy, r: 0.18, solid: true, sort: wx + wy });
    });
    addProp({ kind: 'dh_chandelier', wx: 6.15, wy: 4.85, r: 0.08, solid: false, sort: 6.15 + 4.55, flicker: 3 });
    addProp({ kind: 'dh_drapes', wx: 2.45, wy: 3.35, r: 0.12, solid: false, sort: 2.45 + 3.35 });
    addProp({ kind: 'dh_drapes', wx: 2.45, wy: 6.15, r: 0.12, solid: false, sort: 2.45 + 6.15 });
    addProp({ kind: 'dh_hearth', wx: 9.45, wy: 2.55, r: 0.36, solid: true, sort: 9.45 + 2.55, flicker: 27 });

    addProp({ kind: 'dh_stove', wx: 15.45, wy: 7.15, r: 0.36, solid: true, sort: 15.45 + 7.15, flicker: 13 });
    addProp({ kind: 'dh_worktable', wx: 13.35, wy: 8.15, r: 0.38, solid: true, sort: 13.35 + 8.15 });
    addProp({ kind: 'dh_pots', wx: 12.45, wy: 6.45, r: 0.14, solid: false, sort: 12.45 + 6.45 });
    addProp({ kind: 'dh_dumbwaiter', wx: 12.45, wy: 9.15, r: 0.22, solid: true, sort: 12.45 + 9.15 });

    addProp({ kind: 'dh_shelves', wx: 13.15, wy: 2.45, r: 0.28, solid: true, sort: 13.15 + 2.45 });
    addProp({ kind: 'dh_shelves', wx: 15.55, wy: 2.45, r: 0.28, solid: true, sort: 15.55 + 2.45 });
    addProp({ kind: 'dh_jars', wx: 14.35, wy: 2.35, r: 0.12, solid: false, sort: 14.35 + 2.35 });

    const lights = [
      { wx: 4.5, wy: 20.6, flicker: 4 },
      { wx: 4.4, wy: 17.2, flicker: 11 },
      { wx: 2.7, wy: 12.5, flicker: 7 },
      { wx: 8.4, wy: 12.6, flicker: 16 },
      { wx: 14.2, wy: 12.4, flicker: 21 },
      { wx: 12.2, wy: 18.1, flicker: 9 },
      { wx: 15.3, wy: 17.2, flicker: 19 },
      { wx: 6.15, wy: 4.85, flicker: 3 },
      { wx: 9.3, wy: 2.7, flicker: 27 },
      { wx: 14.2, wy: 7.4, flicker: 13 },
      { wx: 14.3, wy: 3.2, flicker: 18 }
    ];
    lights.forEach(l => {
      const lamp = { kind: 'lantern', wx: l.wx, wy: l.wy, r: 0.04, solid: false, flicker: l.flicker, sort: l.wx + l.wy };
      lanterns.push(lamp);
    });
    syncServantStairGeometry();
  }

  function servantStairOpen() {
    return false;
  }

  function isServantAlcoveTile(c, r) {
    return c >= 2 && c <= 4 && r >= 8 && r <= 9;
  }

  function rebuildDeathHouseObstacles() {
    obstacles = [];
    props.forEach(p => {
      if (p.solid) obstacles.push({ wx: p.wx, wy: p.wy, r: p.r || 0.34 });
    });
    npcs.forEach(n => {
      if (n.kind === 'cultist') return;
      obstacles.push({ wx: n.wx, wy: n.wy, r: 0.22 });
    });
  }

  function addDeathHouseProp(p) {
    props.push(p);
  }

  function syncServantStairGeometry() {
    if (zone !== 3 || !tiles.length) return;
    const open = servantStairOpen();
    paintTiles(2, 8, 4, 9, open ? 1 : 4);
    props = props.filter(p => {
      if (p.kind === 'dh_servantstair') return open;
      if (p.kind === 'iwall' && isServantAlcoveTile(Math.floor(p.wx), Math.floor(p.wy))) return !open;
      return true;
    });
    if (open) {
      if (!props.some(p => p.kind === 'dh_servantstair')) {
        addDeathHouseProp({ kind: 'dh_servantstair', wx: 3.15, wy: 8.85, r: 0.52, solid: true, sort: 3.15 + 8.85, badge: '▲ 2F', dir: 'up' });
      }
    } else {
      for (let r = 8; r <= 9; r++) {
        for (let c = 2; c <= 4; c++) {
          if (props.some(p => p.kind === 'iwall' && Math.floor(p.wx) === c && Math.floor(p.wy) === r)) continue;
          addDeathHouseProp({
            kind: 'iwall',
            wx: c + 0.5,
            wy: r + 0.5,
            solid: false,
            sort: c + r + 0.15,
            rose: (c + r) % 3 === 0
          });
        }
      }
    }
    rebuildDeathHouseObstacles();
  }

  function discoverServantStair() {
    banner = {
      text: 'The rose-carved paneling is sealed. The servant spiral is closed off.',
      life: 150
    };
  }

  function stairFloorLabel() {
    if (zone === 8) return 'Ritual Chamber';
    if (zone === 7) return 'Dungeon';
    if (zone === 6) return 'Attic';
    if (zone === 5) return '3F';
    if (zone === 4) return '2F';
    return '1F';
  }

  function takeStairs(toZone, spawn) {
    closeStairPrompt();
    if (!isValidZoneNum(toZone) || toZone === zone) return;
    if (transition) return;
    armStairLock(STAIR_LOCK_FRAMES);
    beginTransition(toZone, { spawn: spawn });
  }

  function stairPromptSpec(kind) {
    const floor = stairFloorLabel();
    if (kind === 'attic' && zone === 5) {
      return {
        title: 'Attic Stair · 3F',
        note: 'Narrow dust-choked stairs climb from the third-floor landing into the Attic.',
        options: [
          { label: 'Go Up to Attic', run: function () {
            takeStairs(6, { wx: Z6_ATTIC_LANDING_X, wy: Z6_ATTIC_LANDING_Y, facingX: 1, facingY: 0 });
          } },
          { label: 'Stay on 3F', stay: true }
        ]
      };
    }
    if (kind === 'attic' && zone === 6) {
      return {
        title: 'Secret Stair · Attic',
        note: 'The dust-choked stair descends back to the third-floor landing.',
        options: [
          { label: 'Go Down to 3F', run: function () {
            takeStairs(5, { wx: Z5_ATTIC_LANDING_X, wy: Z5_ATTIC_LANDING_Y, facingX: 1, facingY: 1 });
          } },
          { label: 'Stay in Attic', stay: true }
        ]
      };
    }
    if (kind === 'dungeon' && zone === 6) {
      return {
        title: 'Dungeon Stair · Attic',
        note: 'Cold, earthy drafts rise from the spiral stair descending into the Dungeon Level.',
        options: [
          { label: 'Go Down to Dungeon', run: function () {
            takeStairs(7, { wx: Z7_ATTIC_LANDING_X, wy: Z7_ATTIC_LANDING_Y, facingX: 1, facingY: 0 });
          } },
          { label: 'Stay in Attic', stay: true }
        ]
      };
    }
    if (kind === 'dungeon' && zone === 7) {
      return {
        title: 'Dungeon Access · Area 22',
        note: 'The spiral stair climbs back to the attic landing.',
        options: [
          { label: 'Go Up to Attic', run: function () {
            takeStairs(6, { wx: Z6_DUNGEON_LANDING_X, wy: Z6_DUNGEON_LANDING_Y, facingX: 1, facingY: 0 });
          } },
          { label: 'Stay in Dungeon', stay: true }
        ]
      };
    }
    if (kind === 'ritual' && zone === 7) {
      return {
        title: 'Ritual Stair · Upper Dungeon',
        note: 'Damp stone steps descend toward the flooded ritual chamber.',
        options: [
          { label: 'Go Down to Ritual Chamber', run: function () {
            takeStairs(8, { wx: Z8_STAIR_LANDING_X, wy: Z8_STAIR_LANDING_Y, facingX: 0, facingY: 1 });
          } },
          { label: 'Stay in Upper Dungeon', stay: true }
        ]
      };
    }
    if (kind === 'ritual' && zone === 8) {
      return {
        title: 'Reliquary Stair · Ritual Chamber',
        note: 'The stone stair climbs back to the upper dungeon.',
        options: [
          { label: 'Go Up to Upper Dungeon', run: function () {
            takeStairs(7, { wx: Z7_RITUAL_LANDING_X, wy: Z7_RITUAL_LANDING_Y, facingX: 0, facingY: -1 });
          } },
          { label: 'Stay in Ritual Chamber', stay: true }
        ]
      };
    }
    if (zone === 3 && kind === 'grand') {
      return {
        title: 'Main Staircase · 1F',
        note: 'The grand red-marble stair climbs to the Upper Hall.',
        options: [
          { label: 'Go Up to 2F', run: function () {
            takeStairs(4, { wx: Z4_GRAND_LANDING_X, wy: Z4_GRAND_LANDING_Y, facingX: -1, facingY: 0 });
          } },
          { label: 'Stay on 1F', stay: true }
        ]
      };
    }
    if (zone === 4 && kind === 'grand') {
      return {
        title: 'Main Staircase · 2F',
        note: 'The grand stair climbs to the Third Floor and descends to the Main Hall.',
        options: [
          { label: 'Go Up to 3F', run: function () {
            takeStairs(5, { wx: Z5_GRAND_LANDING_X, wy: Z5_GRAND_LANDING_Y, facingX: -1, facingY: 0 });
          } },
          { label: 'Go Down to 1F', run: function () {
            takeStairs(3, { wx: Z3_GRAND_RETURN_X, wy: Z3_GRAND_RETURN_Y, facingX: -1, facingY: 1 });
          } },
          { label: 'Stay on 2F', stay: true }
        ]
      };
    }
    if (zone === 4 && kind === 'third') {
      return {
        title: 'Third Floor Stair · 2F',
        note: 'A narrow stairwell climbs toward the Third Floor landing.',
        options: [
          { label: 'Go Up to 3F', run: function () {
            takeStairs(5, { wx: Z5_GRAND_LANDING_X, wy: Z5_GRAND_LANDING_Y, facingX: -1, facingY: 0 });
          } },
          { label: 'Stay on 2F', stay: true }
        ]
      };
    }
    if (zone === 5 && kind === 'grand') {
      return {
        title: 'Main Staircase · 3F',
        note: 'The curved stair descends to the Second Floor landing.',
        options: [
          { label: 'Go Down to 2F', run: function () {
            takeStairs(4, { wx: Z4_GRAND_LANDING_X, wy: Z4_GRAND_LANDING_Y, facingX: -1, facingY: 0 });
          } },
          { label: 'Stay on 3F', stay: true }
        ]
      };
    }
    return null;
  }

  function renderStairPrompt() {
    const overlay = document.getElementById('stairOverlay');
    const title = document.getElementById('stairModalTitle');
    const note = document.getElementById('stairModalNote');
    const actions = document.getElementById('stairModalActions');
    if (!overlay || !title || !note || !actions) return;
    if (!stairPrompt) {
      overlay.hidden = true;
      actions.innerHTML = '';
      return;
    }
    overlay.hidden = false;
    title.textContent = stairPrompt.title;
    note.textContent = stairPrompt.note || '';
    actions.innerHTML = '';
    stairPrompt.options.forEach(function (opt, i) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = (i + 1) + '. ' + opt.label;
      if (opt.stay) btn.className = 'stairStay';
      if (i === stairPromptIndex) btn.style.outline = '2px solid #ffe9a0';
      btn.addEventListener('pointerdown', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
      });
      btn.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        chooseStairOption(i);
      });
      actions.appendChild(btn);
    });
  }

  function openStairPrompt(kind) {
    if (stairTravelBlocked()) return;
    const spec = stairPromptSpec(kind);
    if (!spec) return;
    stairPrompt = spec;
    stairPromptIndex = 0;
    interactQueued = false;
    if (global.Ravenloft) global.Ravenloft.stairModalOpen = true;
    renderStairPrompt();
  }

  function closeStairPrompt() {
    stairPrompt = null;
    stairPromptIndex = 0;
    if (global.Ravenloft) global.Ravenloft.stairModalOpen = false;
    renderStairPrompt();
  }

  function chooseStairOption(index) {
    if (!stairPrompt || !stairPrompt.options[index]) return;
    if (stairLockT > 0 || transition) {
      closeStairPrompt();
      return;
    }
    const opt = stairPrompt.options[index];
    closeStairPrompt();
    armStairLock(STAIR_LOCK_FRAMES);
    if (opt.run) opt.run();
  }

  function handleStairKey(e) {
    if (!stairPrompt) return;
    const key = e.key;
    if (key === 'Escape') {
      e.preventDefault();
      closeStairPrompt();
      return;
    }
    if (key === 'ArrowDown' || key === 'ArrowRight') {
      e.preventDefault();
      stairPromptIndex = (stairPromptIndex + 1) % stairPrompt.options.length;
      renderStairPrompt();
      return;
    }
    if (key === 'ArrowUp' || key === 'ArrowLeft') {
      e.preventDefault();
      stairPromptIndex = (stairPromptIndex + stairPrompt.options.length - 1) % stairPrompt.options.length;
      renderStairPrompt();
      return;
    }
    if (key === 'Enter' || key === ' ') {
      e.preventDefault();
      chooseStairOption(stairPromptIndex);
      return;
    }
    const num = Number(key);
    if (num >= 1 && num <= stairPrompt.options.length) {
      e.preventDefault();
      chooseStairOption(num - 1);
    }
  }

  function deathHouseAtExitDoor() {
    if (!player || zone !== 3 || currentZoneId !== 'death_house_1f') return false;
    // Front doors sit on the south edge of the 1A portico.
    return player.wy >= 21.18 && player.wx >= 2.85 && player.wx <= 6.15;
  }

  function updateDeathHouseInspect() {
    if (zone !== 3 || currentZoneId !== 'death_house_1f') return;
    const spots = [
      { id: 'exit', wx: Z3_EXIT_X, wy: Z3_EXIT_Y, near: 1.25, text: 'Heavy double oak doors. Inspect [E] or step through to return to Barovia Outskirts.' },
      { id: 'arms', wx: 2.45, wy: 17.15, near: 1.15, flag: 'inspectedDurstArms', text: 'Durst coat-of-arms: a stylized golden windmill on a red field, flanked by stern ancestral portraits.' },
      { id: 'cloaks', wx: 6.35, wy: 17.55, near: 1.1, text: 'Dark travel cloaks hang beside the stained-glass doors to the Main Hall.' },
      { id: 'portrait', wx: 3.15, wy: 12.45, near: 1.25, flag: 'inspectedDurstPortrait', text: 'Durst family portrait: Gustav and Elisabeth stand behind Rose and Thorn, the children smiling as if the house were still kind.' },
      { id: 'hearth', wx: 2.7, wy: 12.55, near: 1.2, text: 'A red-marble fireplace crackles with warm, restless firelight.' },
      { id: 'panel', wx: 8.55, wy: 11.55, near: 1.2, flag: 'inspectedHallPaneling', text: 'Oak paneling carved with roses. Look closer: tiny skulls and serpentine vines hide among the blooms.' },
      { id: 'grand', wx: Z3_GRAND_STAIR_X, wy: Z3_GRAND_STAIR_Y, near: 1.45, flag: 'inspectedGrandStair', text: 'Main Staircase — Press Inspect [E] to take stairs' },
      { id: 'cloak', wx: 7.15, wy: 8.7, near: 1.15, flag: 'inspectedCloakCloset', text: 'Cloak closet: black traveling cloaks and a lonely top hat on a high shelf.' },
      { id: 'wolves', wx: 9.2, wy: 16.7, near: 1.15, text: 'A lifelike stuffed wolf watches the den with glass eyes.' },
      { id: 'game', wx: 11.35, wy: 18.35, near: 1.2, text: 'A hunter\'s game table: cards, carved goblets, and a cooling cask of wine.' },
      { id: 'cabinet', wx: 15.35, wy: 19.35, near: 1.25, text: storyFlags.lootedHuntingCabinet
        ? 'The hunting cabinet stands open. The Silvered Bolt Case is already in your pack.'
        : 'Locked hunting cabinet (T). Inspect [E] to force the latch.' },
      { id: 'dining', wx: 6.15, wy: 5.15, near: 1.35, flag: 'inspectedDiningRoom', text: 'A long mahogany table set with silver for eight, under a crystal chandelier and crimson silk drapes.' },
      { id: 'kitchen', wx: 13.45, wy: 8.05, near: 1.2, flag: 'inspectedKitchen', text: 'Cast-iron stove, butcher worktable, and hanging pots. The kitchen is tidy and strangely ready.' },
      { id: 'dumb', wx: 12.55, wy: 9.15, near: 1.15, flag: 'inspectedDumbwaiter', text: 'Wooden dumbwaiter shaft: a rope pulley rises through the dark toward the upper floors.' },
      { id: 'pantry', wx: 14.35, wy: 2.7, near: 1.2, flag: 'inspectedPantry', text: 'Pantry shelves lined with jars and dusty rations. Something small skitters in the shadows.' }
    ];

    let best = null;
    let bestDist = 99;
    spots.forEach(spot => {
      const dist = Math.hypot(player.wx - spot.wx, player.wy - spot.wy);
      if (dist < spot.near && dist < bestDist) {
        best = spot;
        bestDist = dist;
      }
    });

    if (best) inspect = best.text;

    if (best && interactQueued) {
      if (best.flag) setFlag(best.flag, true);
      if (best.id === 'cabinet') {
        setFlag('inspectedHuntingCabinet', true);
        if (!storyFlags.lootedHuntingCabinet) {
          setFlag('lootedHuntingCabinet', true);
          addItem('Silvered Bolt Case');
          banner = { text: 'The hunting cabinet clicks open. You take the Silvered Bolt Case.', life: 160 };
        } else {
          banner = { text: best.text, life: 120 };
        }
      } else if (best.id === 'grand') {
        openStairPrompt('grand');
      } else if (best.id === 'exit') {
        if (transitionGrace <= 0 && deathHouseAtExitDoor()) {
          beginTransition(2, {
            spawn: { wx: Z2_HOUSE_RETURN_X, wy: Z2_HOUSE_RETURN_Y, facingX: 1, facingY: 1 }
          });
        } else {
          banner = { text: best.text, life: 130 };
        }
      } else {
        banner = { text: best.text, life: 130 };
      }
    }

    if (transitionGrace <= 0 && deathHouseAtExitDoor()) {
      beginTransition(2, {
        spawn: { wx: Z2_HOUSE_RETURN_X, wy: Z2_HOUSE_RETURN_Y, facingX: 1, facingY: 1 }
      });
    }

  }

  function deathHouse2FRoomLabel() {
    if (!player) return 'Death House · 2F';
    const c = Math.floor(player.wx);
    const r = Math.floor(player.wy);
    if (r >= 18) return 'Death House · 11 Balcony';
    if (r >= 14) return 'Death House · 10 Conservatory';
    if (r >= 9) return 'Death House · 6 Upper Hall';
    if (c >= 10 && r <= 4) {
      return librarySecretOpen() ? 'Death House · 9 Secret Room' : 'Death House · 7 Servants\' Room';
    }
    if (c >= 10) return 'Death House · 7 Servants\' Room';
    return 'Death House · 8 Library';
  }

  function librarySecretOpen() {
    return !!storyFlags.librarySecretDiscovered;
  }

  function isSecretRoomTile(c, r) {
    return (c >= 10 && c <= 15 && r >= 2 && r <= 4) || (c === 9 && r === 3);
  }

  function syncLibrarySecretGeometry() {
    if ((zone !== 4 && currentZoneId !== 'death_house_2f') || !tiles.length) return;
    const open = librarySecretOpen();
    paintTiles(10, 2, 15, 4, open ? 1 : 4);
    paintTiles(9, 3, 9, 3, open ? 1 : 4);
    props = props.filter(p => {
      if (p.kind === 'dh_ironchest' || p.kind === 'dh_occultshelf' || p.kind === 'dh_secretloot') return open;
      if (p.kind === 'iwall' && isSecretRoomTile(Math.floor(p.wx), Math.floor(p.wy))) return !open;
      return true;
    });
    if (open) {
      if (!props.some(p => p.kind === 'dh_ironchest')) {
        addDeathHouseProp({ kind: 'dh_ironchest', wx: 12.55, wy: 2.55, r: 0.28, solid: true, sort: 12.55 + 2.55 });
        addDeathHouseProp({ kind: 'dh_occultshelf', wx: 14.45, wy: 2.45, r: 0.26, solid: true, sort: 14.45 + 2.45 });
        addDeathHouseProp({ kind: 'dh_occultshelf', wx: 10.55, wy: 2.45, r: 0.26, solid: true, sort: 10.55 + 2.45 });
      }
    } else {
      for (let r = 2; r <= 4; r++) {
        for (let c = 9; c <= 15; c++) {
          if (c === 9 && r !== 3) continue;
          if (props.some(p => p.kind === 'iwall' && Math.floor(p.wx) === c && Math.floor(p.wy) === r)) continue;
          addDeathHouseProp({
            kind: 'iwall',
            wx: c + 0.5,
            wy: r + 0.5,
            solid: false,
            sort: c + r + 0.15,
            rose: (c + r) % 3 === 0
          });
        }
      }
    }
    rebuildDeathHouseObstacles();
  }

  function discoverLibrarySecret() {
    setFlag('librarySecretDiscovered', true);
    setFlag('inspectedLibrary', true);
    syncLibrarySecretGeometry();
    banner = {
      text: 'A seam behind the red-draped shelves yields—a hidden door swings into a cramped secret room!',
      life: 180
    };
  }

  function lootSecretChest() {
    setFlag('inspectedSecretRoom', true);
    if (storyFlags.lootedSecretChest) {
      banner = { text: 'The iron chest stands open. Strahd\'s letter, the deeds, and the Durst will are already in your pack.', life: 140 };
      return;
    }
    setFlag('lootedSecretChest', true);
    addItem('Strahd\'s Letter');
    addItem('Death House Deed');
    addItem('Old Bonegrinder Deed');
    addItem('Durst Family Will');
    addItem('Healer\'s Kit');
    addItem('Scroll of Protection');
    grantXp(40);
    banner = {
      text: 'The iron chest yields Strahd\'s scathing letter to Gustav Durst, the deeds to Death House and the Old Bonegrinder, the Durst will, a healer\'s kit, a scroll of protection, and 40 XP.',
      life: 220
    };
  }

  function buildDeathHouse2F() {
    setMapSize(18, 22);
    tiles = [];
    pathSet = {};
    obstacles = [];
    props = [];
    lanterns = [];
    npcs = [];

    for (let r = 0; r < MAP_H; r++) {
      tiles[r] = [];
      for (let c = 0; c < MAP_W; c++) tiles[r][c] = 0;
    }

    paintTiles(1, 1, 16, 20, 4);

    paintTiles(2, 2, 8, 7, 1);
    paintTiles(3, 3, 7, 6, 2);
    paintTiles(10, 5, 15, 8, 1);
    paintTiles(2, 9, 15, 13, 1);
    paintTiles(4, 10, 12, 12, 2);
    paintTiles(2, 14, 15, 17, 1);
    paintTiles(4, 15, 13, 16, 2);
    paintTiles(3, 18, 14, 20, 3);

    paintTiles(4, 8, 6, 8, 1);
    paintTiles(11, 8, 13, 9, 1);
    paintTiles(6, 13, 10, 14, 1);
    paintTiles(6, 17, 10, 18, 3);

    function addProp(p) {
      props.push(p);
      if (p.solid) obstacles.push({ wx: p.wx, wy: p.wy, r: p.r || 0.34 });
    }

    for (let r = 0; r < MAP_H; r++) {
      for (let c = 0; c < MAP_W; c++) {
        if (tiles[r][c] !== 4) continue;
        addProp({
          kind: 'iwall',
          wx: c + 0.5,
          wy: r + 0.5,
          solid: false,
          sort: c + r + 0.15,
          rose: (c + r) % 3 === 0
        });
      }
    }

    addProp({ kind: 'dh_familyportrait', wx: 3.15, wy: 9.35, r: 0.12, solid: false, sort: 3.15 + 9.25 });
    addProp({ kind: 'dh_armor', wx: 3.25, wy: 11.15, r: 0.22, solid: true, sort: 3.25 + 11.15 });
    addProp({ kind: 'dh_armor', wx: 3.25, wy: 12.55, r: 0.22, solid: true, sort: 3.25 + 12.55 });
    addProp({ kind: 'dh_armor', wx: 8.55, wy: 9.45, r: 0.22, solid: true, sort: 8.55 + 9.45 });
    addProp({ kind: 'dh_armor', wx: 11.15, wy: 9.45, r: 0.22, solid: true, sort: 11.15 + 9.45 });
    addProp({ kind: 'dh_oillamp', wx: 5.15, wy: 9.55, r: 0.1, solid: false, sort: 5.15 + 9.55, flicker: 5 });
    addProp({ kind: 'dh_oillamp', wx: 9.85, wy: 12.55, r: 0.1, solid: false, sort: 9.85 + 12.55, flicker: 14 });
    addProp({ kind: 'dh_grandstair', wx: 13.45, wy: 11.15, r: 0.88, solid: true, sort: 13.45 + 11.15, badge: '▲ 3F / ▼ 1F', dir: 'both' });

    addProp({ kind: 'dh_bookshelf', wx: 2.45, wy: 3.15, r: 0.28, solid: true, sort: 2.45 + 3.15 });
    addProp({ kind: 'dh_bookshelf', wx: 2.45, wy: 5.55, r: 0.28, solid: true, sort: 2.45 + 5.55 });
    addProp({ kind: 'dh_bookshelf', wx: 7.55, wy: 2.45, r: 0.28, solid: true, sort: 7.55 + 2.45 });
    addProp({ kind: 'dh_desk', wx: 5.15, wy: 4.55, r: 0.38, solid: true, sort: 5.15 + 4.55 });
    addProp({ kind: 'dh_chair', wx: 5.15, wy: 5.35, r: 0.16, solid: true, sort: 5.15 + 5.35 });
    addProp({ kind: 'dh_drapes', wx: 2.45, wy: 4.35, r: 0.12, solid: false, sort: 2.45 + 4.35 });
    addProp({ kind: 'dh_secretdoor', wx: 8.45, wy: 3.45, r: 0.12, solid: false, sort: 8.45 + 3.45 });

    addProp({ kind: 'dh_bed', wx: 13.55, wy: 5.55, r: 0.34, solid: true, sort: 13.55 + 5.55 });
    addProp({ kind: 'dh_bed', wx: 13.55, wy: 7.45, r: 0.34, solid: true, sort: 13.55 + 7.45 });
    addProp({ kind: 'dh_dumbwaiter', wx: 11.25, wy: 7.55, r: 0.22, solid: true, sort: 11.25 + 7.55 });
    addProp({ kind: 'dh_thirdstair', wx: 14.45, wy: 6.45, r: 0.55, solid: true, sort: 14.45 + 6.45, badge: '▲ 3F', dir: 'up' });

    addProp({ kind: 'dh_harpsichord', wx: 4.55, wy: 16.15, r: 0.42, solid: true, sort: 4.55 + 16.15 });
    addProp({ kind: 'dh_stainedglass', wx: 2.45, wy: 15.15, r: 0.12, solid: false, sort: 2.45 + 15.15 });
    addProp({ kind: 'dh_stainedglass', wx: 15.45, wy: 15.55, r: 0.12, solid: false, sort: 15.45 + 15.55 });
    addProp({ kind: 'dh_stainedglass', wx: 8.55, wy: 17.45, r: 0.12, solid: false, sort: 8.55 + 17.45 });

    addProp({ kind: 'dh_balconyrail', wx: 4.15, wy: 20.15, r: 0.16, solid: true, sort: 4.15 + 20.15 });
    addProp({ kind: 'dh_balconyrail', wx: 8.55, wy: 20.25, r: 0.16, solid: true, sort: 8.55 + 20.25 });
    addProp({ kind: 'dh_balconyrail', wx: 12.85, wy: 20.15, r: 0.16, solid: true, sort: 12.85 + 20.15 });

    const lights = [
      { wx: 5.15, wy: 9.55, flicker: 5 },
      { wx: 9.85, wy: 12.55, flicker: 14 },
      { wx: 13.2, wy: 11.2, flicker: 21 },
      { wx: 5.15, wy: 4.55, flicker: 8 },
      { wx: 12.4, wy: 6.6, flicker: 12 },
      { wx: 8.4, wy: 15.6, flicker: 17 },
      { wx: 8.5, wy: 19.2, flicker: 3 }
    ];
    lights.forEach(l => {
      const lamp = { kind: 'lantern', wx: l.wx, wy: l.wy, r: 0.04, solid: false, flicker: l.flicker, sort: l.wx + l.wy };
      lanterns.push(lamp);
    });
    syncLibrarySecretGeometry();
  }

  function updateDeathHouse2FInspect() {
    if (zone !== 4 || currentZoneId !== 'death_house_2f') return;
    const secretOpen = librarySecretOpen();
    const spots = [
      { id: 'hall', wx: 7.55, wy: 11.15, near: 1.35, flag: 'inspectedUpperHall', text: 'The Upper Hall landing: grand marble stair, ornate oil lamps, and black plate armor standing watch.' },
      { id: 'portrait', wx: 3.25, wy: 9.55, near: 1.25, flag: 'inspectedDurstFamilyPortrait', text: 'Durst family portrait: Gustav and Elisabeth, Elisabeth holding baby Walter, with Rose and Thorn posed before the dark hall.' },
      { id: 'armor', wx: 3.35, wy: 11.25, near: 1.15, flag: 'inspectedUpperArmor', text: 'Black suits of plate armor line the hall. One visor seems to follow you.' },
      { id: 'grand', wx: Z4_GRAND_STAIR_X, wy: Z4_GRAND_STAIR_Y, near: 1.45, text: 'Main Staircase — Press Inspect [E] to take stairs' },
      { id: 'servants', wx: 13.15, wy: 6.55, near: 1.3, flag: 'inspectedServantsRoom', text: 'Modest servants\' quarters: narrow beds, a cold hearth-stone, and the hush of old labor.' },
      { id: 'dumb2', wx: 11.25, wy: 7.55, near: 1.15, flag: 'inspectedServantsDumbwaiter', text: 'The dumbwaiter shaft continues through the house, rope vanishing into the dark above and below.' },
      { id: 'third', wx: Z4_THIRD_STAIR_X, wy: Z4_THIRD_STAIR_Y, near: 1.4, flag: 'inspectedThirdFloorStair', text: 'Third Floor Stair — Press Inspect [E] to take stairs' },
      { id: 'library', wx: 5.15, wy: 4.55, near: 1.35, flag: 'inspectedLibrary', text: 'Red-draped mahogany library: crowded shelves, a writing desk, and the smell of old vellum.' },
      secretOpen
        ? { id: 'secretdoor', wx: Z4_SECRET_DOOR_X, wy: Z4_SECRET_DOOR_Y, near: 1.2, text: 'The hidden library door stands open into the Secret Room.' }
        : { id: 'secret-find', wx: Z4_SECRET_DOOR_X, wy: Z4_SECRET_DOOR_Y, near: 1.25, text: 'A red-draped bookshelf sits flush with the wall. A hairline seam runs behind the molding. Inspect [E].' },
      ...(secretOpen ? [
        { id: 'chest', wx: 12.55, wy: 2.65, near: 1.25, text: storyFlags.lootedSecretChest
          ? 'The iron chest is empty. The Durst papers are already in your pack.'
          : 'Heavy iron chest. Inspect [E] to lift the lid.' },
        { id: 'occult', wx: 14.35, wy: 2.65, near: 1.2, flag: 'inspectedSecretRoom', text: 'Occult shelves: ritual knives, a cracked crystal, and notes in Gustav Durst\'s cramped hand.' }
      ] : []),
      { id: 'conservatory', wx: 8.45, wy: 15.55, near: 1.35, flag: 'inspectedConservatory', text: 'The conservatory is cold. Stained-glass doors hold back the fog, and a harpsichord waits in the gloom.' },
      { id: 'harp', wx: 4.65, wy: 16.15, near: 1.25, flag: 'inspectedHarpsichord', text: 'The harpsichord keys dip by themselves. A few ghostly notes hang in the air, then die.' },
      { id: 'balcony', wx: 8.55, wy: 19.25, near: 1.35, flag: 'inspectedBalcony', text: 'Stone balcony overlooking the foggy Barovian street. Lanterns below smear into the mist.' }
    ];

    let best = null;
    let bestDist = 99;
    spots.forEach(spot => {
      const dist = Math.hypot(player.wx - spot.wx, player.wy - spot.wy);
      if (dist < spot.near && dist < bestDist) {
        best = spot;
        bestDist = dist;
      }
    });

    if (best) inspect = best.text;

    if (best && interactQueued) {
      if (best.flag) setFlag(best.flag, true);
      if (best.id === 'secret-find') {
        discoverLibrarySecret();
      } else if (best.id === 'chest') {
        lootSecretChest();
      } else if (best.id === 'grand') {
        openStairPrompt('grand');
      } else if (best.id === 'third') {
        openStairPrompt('third');
      } else if (best.id === 'secretdoor' && secretOpen) {
        banner = { text: best.text, life: 120 };
      } else {
        banner = { text: best.text, life: 130 };
      }
    }

  }

  function deathHouse3FRoomLabel() {
    if (!player) return 'Death House · 3F';
    const c = Math.floor(player.wx);
    const r = Math.floor(player.wy);
    if (r >= 19) return 'Death House · 15C Balcony';
    if (r >= 15 && c <= 6) return 'Death House · 15B Nursery';
    if (r >= 14) return 'Death House · 15A Nursemaid\'s Suite';
    if (r >= 12 && c <= 4) return 'Death House · 14 Broom Closet';
    if (r >= 8 && r <= 12 && c >= 8) return 'Death House · 11 Balcony / Upper Landing';
    if (r >= 7 && c <= 6) return 'Death House · 13 Storage Room';
    if (c >= 14 && r <= 5) return 'Death House · 12C Master Closet';
    if (c <= 5 && r <= 5) return 'Death House · 12B Bathroom';
    if (r <= 7) return 'Death House · 12A Master Suite';
    return 'Death House · 11 Balcony / Upper Landing';
  }

  function atticSecretOpen() {
    return !!(storyFlags.atticSecretDiscovered || storyFlags.inspectedNursemaidMirror);
  }

  function isAtticAlcoveTile(c, r) {
    return (c >= 13 && c <= 15 && r === 13) || (c === 15 && r === 12);
  }

  function syncAtticSecretGeometry() {
    if (!isDeathHouse3F() || !tiles.length) return;
    const open = atticSecretOpen();
    paintTiles(13, 13, 15, 13, open ? 1 : 4);
    paintTiles(15, 12, 15, 12, open ? 1 : 4);
    props = props.filter(p => {
      if (p.kind === 'dh_atticstair' || p.kind === 'dh_atticdoor') return open;
      if (p.kind === 'iwall' && isAtticAlcoveTile(Math.floor(p.wx), Math.floor(p.wy))) return !open;
      return true;
    });
    if (open) {
      if (!props.some(p => p.kind === 'dh_atticstair')) {
        addDeathHouseProp({ kind: 'dh_atticstair', wx: Z5_ATTIC_STAIR_X, wy: Z5_ATTIC_STAIR_Y, r: 0.55, solid: true, sort: Z5_ATTIC_STAIR_X + Z5_ATTIC_STAIR_Y, badge: '▲ ATTIC', dir: 'up' });
      }
      if (!props.some(p => p.kind === 'dh_atticdoor')) {
        addDeathHouseProp({ kind: 'dh_atticdoor', wx: Z5_SECRET_DOOR_X, wy: Z5_SECRET_DOOR_Y, r: 0.12, solid: false, sort: Z5_SECRET_DOOR_X + Z5_SECRET_DOOR_Y });
      }
    } else {
      for (let r = 12; r <= 13; r++) {
        for (let c = 13; c <= 15; c++) {
          if (!isAtticAlcoveTile(c, r)) continue;
          if (props.some(p => p.kind === 'iwall' && Math.floor(p.wx) === c && Math.floor(p.wy) === r)) continue;
          addDeathHouseProp({
            kind: 'iwall',
            wx: c + 0.5,
            wy: r + 0.5,
            solid: false,
            sort: c + r + 0.15,
            rose: (c + r) % 3 === 0
          });
        }
      }
    }
    rebuildDeathHouseObstacles();
  }

  function discoverAtticSecret() {
    setFlag('inspectedNursemaidMirror', true);
    setFlag('atticSecretDiscovered', true);
    setFlag('inspectedAtticStair', true);
    syncAtticSecretGeometry();
    grantXp(30);
    banner = {
      text: 'The nursemaid\'s mirror swings aside—a secret door opens, and narrow dust-choked stairs climb toward the Attic! +30 XP.',
      life: 210
    };
  }

  function lootJewelryBox() {
    setFlag('inspectedMasterSuite', true);
    if (storyFlags.lootedJewelryBox) {
      banner = { text: 'The jewelry box is empty. Elisabeth\'s locket and the holy water are already in your pack.', life: 140 };
      return;
    }
    setFlag('lootedJewelryBox', true);
    addItem('Elisabeth\'s Jewelry Box');
    addItem('Holy Water Flask');
    grantXp(25);
    banner = {
      text: 'The vanity jewelry box yields Elisabeth\'s locket, a flask of holy water, and 25 XP.',
      life: 190
    };
  }

  function lootClosetItem() {
    setFlag('inspectedMasterCloset', true);
    if (storyFlags.lootedClosetItem) {
      banner = { text: 'The closet holds only dust and empty hangers. The mourning clothes are already in your pack.', life: 140 };
      return;
    }
    setFlag('lootedClosetItem', true);
    addItem('Durst Mourning Clothes');
    grantXp(15);
    banner = { text: 'You take the dusty Durst mourning clothes and a nursery ribbon from the pocket. +15 XP.', life: 170 };
  }

  function lootSwaddledBundle() {
    setFlag('inspectedNursery', true);
    if (storyFlags.lootedSwaddledBundle) {
      banner = { text: 'The crib is empty. Walter\'s swaddled bundle is already in your pack.', life: 140 };
      return;
    }
    setFlag('lootedSwaddledBundle', true);
    addItem('Swaddled Bundle');
    grantXp(20);
    banner = { text: 'The empty swaddled bundle is cold. You keep it as a clue to baby Walter. +20 XP.', life: 180 };
  }

  function buildDeathHouse3F() {
    setMapSize(18, 22);
    tiles = [];
    pathSet = {};
    obstacles = [];
    props = [];
    lanterns = [];
    npcs = [];

    for (let r = 0; r < MAP_H; r++) {
      tiles[r] = [];
      for (let c = 0; c < MAP_W; c++) tiles[r][c] = 0;
    }

    paintTiles(1, 1, 16, 20, 4);

    paintTiles(2, 2, 5, 5, 3);
    paintTiles(7, 2, 12, 6, 1);
    paintTiles(8, 3, 11, 5, 2);
    paintTiles(14, 2, 15, 5, 1);
    paintTiles(6, 3, 6, 4, 3);
    paintTiles(13, 3, 13, 4, 1);
    paintTiles(9, 7, 11, 7, 1);

    paintTiles(2, 7, 6, 10, 1);
    paintTiles(7, 8, 7, 9, 1);
    paintTiles(8, 8, 15, 12, 1);
    paintTiles(9, 9, 13, 11, 2);

    paintTiles(2, 12, 4, 14, 1);
    paintTiles(3, 11, 4, 11, 1);
    paintTiles(5, 12, 7, 13, 1);

    paintTiles(8, 14, 15, 17, 1);
    paintTiles(9, 15, 14, 16, 2);
    paintTiles(10, 13, 12, 13, 1);
    paintTiles(2, 15, 6, 17, 1);
    paintTiles(7, 16, 7, 16, 1);
    paintTiles(2, 19, 6, 20, 3);
    paintTiles(3, 18, 5, 18, 3);

    function addProp(p) {
      props.push(p);
      if (p.solid) obstacles.push({ wx: p.wx, wy: p.wy, r: p.r || 0.34 });
    }

    for (let r = 0; r < MAP_H; r++) {
      for (let c = 0; c < MAP_W; c++) {
        if (tiles[r][c] !== 4) continue;
        addProp({
          kind: 'iwall',
          wx: c + 0.5,
          wy: r + 0.5,
          solid: false,
          sort: c + r + 0.15,
          rose: (c + r) % 3 === 0
        });
      }
    }

    addProp({ kind: 'dh_fourposter', wx: 9.55, wy: 3.45, r: 0.42, solid: true, sort: 9.55 + 3.45 });
    addProp({ kind: 'dh_rug', wx: 9.55, wy: 4.55, r: 0.08, solid: false, sort: 9.55 + 4.35 });
    addProp({ kind: 'dh_hearth', wx: 7.45, wy: 2.55, r: 0.36, solid: true, sort: 7.45 + 2.55, flicker: 9 });
    addProp({ kind: 'dh_vanity', wx: 11.45, wy: 5.45, r: 0.28, solid: true, sort: 11.45 + 5.45 });
    addProp({ kind: 'dh_jewelry', wx: 11.55, wy: 4.55, r: 0.16, solid: true, sort: 11.55 + 4.55 });
    addProp({ kind: 'dh_drapes', wx: 12.45, wy: 2.45, r: 0.12, solid: false, sort: 12.45 + 2.45 });

    addProp({ kind: 'dh_tub', wx: 3.45, wy: 3.55, r: 0.34, solid: true, sort: 3.45 + 3.55 });
    addProp({ kind: 'dh_dumbwaiter', wx: 4.55, wy: 2.45, r: 0.22, solid: true, sort: 4.55 + 2.45 });

    addProp({ kind: 'dh_garments', wx: 14.55, wy: 3.45, r: 0.22, solid: true, sort: 14.55 + 3.45 });

    addProp({ kind: 'dh_crate', wx: 2.55, wy: 7.45, r: 0.26, solid: true, sort: 2.55 + 7.45 });
    addProp({ kind: 'dh_crate', wx: 5.55, wy: 9.55, r: 0.26, solid: true, sort: 5.55 + 9.55 });
    addProp({ kind: 'dh_chair', wx: 5.45, wy: 7.55, r: 0.16, solid: true, sort: 5.45 + 7.55 });
    addProp({ kind: 'dh_grandstair', wx: Z5_GRAND_STAIR_X, wy: Z5_GRAND_STAIR_Y, r: 0.88, solid: true, sort: Z5_GRAND_STAIR_X + Z5_GRAND_STAIR_Y, badge: '▼ 2F', dir: 'down' });
    addProp({ kind: 'dh_oillamp', wx: 9.15, wy: 8.55, r: 0.1, solid: false, sort: 9.15 + 8.55, flicker: 6 });
    addProp({ kind: 'dh_oillamp', wx: 12.35, wy: 11.55, r: 0.1, solid: false, sort: 12.35 + 11.55, flicker: 15 });
    addProp({ kind: 'dh_bed', wx: 13.45, wy: 15.45, r: 0.34, solid: true, sort: 13.45 + 15.45 });
    addProp({ kind: 'dh_vanity', wx: 9.15, wy: 16.45, r: 0.28, solid: true, sort: 9.15 + 16.45 });
    addProp({ kind: 'dh_mirror', wx: 10.35, wy: 16.55, r: 0.22, solid: true, sort: 10.35 + 16.55 });
    addProp({ kind: 'dh_hearth', wx: 14.55, wy: 14.45, r: 0.34, solid: true, sort: 14.55 + 14.45, flicker: 18, red: true });

    addProp({ kind: 'dh_crib', wx: 3.55, wy: 16.15, r: 0.28, solid: true, sort: 3.55 + 16.15 });
    addProp({ kind: 'dh_bundle', wx: 4.45, wy: 16.25, r: 0.12, solid: false, sort: 4.45 + 16.25 });

    addProp({ kind: 'dh_balconyrail', wx: 2.85, wy: 20.15, r: 0.16, solid: true, sort: 2.85 + 20.15 });
    addProp({ kind: 'dh_balconyrail', wx: 5.55, wy: 20.15, r: 0.16, solid: true, sort: 5.55 + 20.15 });

    const lights = [
      { wx: 9.55, wy: 3.55, flicker: 9 },
      { wx: 3.45, wy: 3.55, flicker: 4 },
      { wx: 14.55, wy: 3.45, flicker: 11 },
      { wx: 3.35, wy: 8.55, flicker: 7 },
      { wx: 9.15, wy: 8.55, flicker: 6 },
      { wx: 12.35, wy: 11.55, flicker: 15 },
      { wx: 3.15, wy: 13.15, flicker: 13 },
      { wx: 11.25, wy: 15.55, flicker: 18 },
      { wx: 3.55, wy: 16.15, flicker: 5 },
      { wx: 4.15, wy: 19.35, flicker: 3 }
    ];
    lights.forEach(l => {
      const lamp = { kind: 'lantern', wx: l.wx, wy: l.wy, r: 0.04, solid: false, flicker: l.flicker, sort: l.wx + l.wy };
      lanterns.push(lamp);
    });
    syncAtticSecretGeometry();
  }

  function updateDeathHouse3FInspect() {
    if (zone !== 5 || currentZoneId !== 'death_house_3f') return;
    const secretOpen = atticSecretOpen();
    const spots = [
      { id: 'landing', wx: 10.25, wy: 10.45, near: 1.35, flag: 'inspectedThirdLanding', text: 'The third-floor landing: a curved stair down, oil lamps, and doors to the master suite, storage, and nursemaid\'s rooms.' },
      { id: 'grand', wx: Z5_GRAND_STAIR_X, wy: Z5_GRAND_STAIR_Y, near: 1.45, text: 'Main Staircase — Press Inspect [E] to take stairs' },
      { id: 'master', wx: 9.55, wy: 4.15, near: 1.35, flag: 'inspectedMasterSuite', text: 'Master suite: a four-poster bed, bearskin rug, cold hearth, and Elisabeth\'s vanity.' },
      { id: 'jewelry', wx: 11.55, wy: 4.65, near: 1.2, text: storyFlags.lootedJewelryBox
        ? 'The jewelry box is empty. The locket and holy water are already in your pack.'
        : 'Elisabeth\'s jewelry box sits on the vanity. Inspect [E] to open it.' },
      { id: 'bath', wx: 3.45, wy: 3.55, near: 1.25, flag: 'inspectedMasterBath', text: 'Master bathroom: a wooden tub and the dumbwaiter shaft, rope vanishing toward the lower floors.' },
      { id: 'closet', wx: 14.55, wy: 3.55, near: 1.2, text: storyFlags.lootedClosetItem
        ? 'Dusty hangers and cedar. The Durst mourning clothes are already in your pack.'
        : 'Master closet: dusty Durst garments hang in the dark. Inspect [E] to search them.' },
      { id: 'storage', wx: 4.15, wy: 8.55, near: 1.3, flag: 'inspectedStorageRoom', text: 'Storage room: spare furniture and crates. The old servant shaft is boarded shut.' },
      { id: 'broom', wx: 3.15, wy: 13.15, near: 1.2, flag: 'inspectedBroomCloset', text: 'Broom closet: buckets, a cracked dustpan, and a broom that does not stay still.' },
      { id: 'nurse', wx: 11.25, wy: 15.55, near: 1.35, flag: 'inspectedNursemaidSuite', text: 'Nursemaid\'s suite: a narrow bed, vanity, hearth, and a tall standing mirror. The air is colder here, as if someone still keeps watch.' },
      { id: 'mirror', wx: 10.35, wy: 16.55, near: 1.2, text: secretOpen
        ? 'The nursemaid\'s mirror hangs open on a hidden hinge. The attic stair is revealed.'
        : 'A tall standing mirror in the Nursemaid\'s Suite. Inspect [E] to examine the glass.' },
      { id: 'nursery', wx: 3.65, wy: 16.25, near: 1.25, text: storyFlags.lootedSwaddledBundle
        ? 'The wooden crib is empty. Walter\'s swaddled bundle is already in your pack.'
        : 'A wooden crib holds an empty swaddled bundle. Inspect [E] to examine it.' },
      { id: 'balcony3', wx: 4.15, wy: 19.45, near: 1.3, flag: 'inspectedThirdBalcony', text: 'Stone balcony overlooking misty Barovia. The village lanterns smear into the fog below.' },
      ...(secretOpen
        ? [{ id: 'attic', wx: Z5_ATTIC_STAIR_X, wy: Z5_ATTIC_STAIR_Y, near: 1.4, flag: 'inspectedAtticStair', text: 'Attic Stair — Press Inspect [E] to take stairs' }]
        : [])
    ];

    let best = null;
    let bestDist = 99;
    spots.forEach(spot => {
      const dist = Math.hypot(player.wx - spot.wx, player.wy - spot.wy);
      if (dist < spot.near && dist < bestDist) {
        best = spot;
        bestDist = dist;
      }
    });

    if (best) inspect = best.text;

    if (best && interactQueued) {
      if (best.flag) setFlag(best.flag, true);
      if (best.id === 'mirror') {
        if (!storyFlags.atticSecretDiscovered) discoverAtticSecret();
        else {
          setFlag('inspectedNursemaidMirror', true);
          banner = { text: best.text, life: 140 };
        }
      } else if (best.id === 'jewelry') {
        lootJewelryBox();
      } else if (best.id === 'closet') {
        lootClosetItem();
      } else if (best.id === 'nursery') {
        lootSwaddledBundle();
      } else if (best.id === 'grand') {
        openStairPrompt('grand');
      } else if (best.id === 'attic') {
        openStairPrompt('attic');
      } else {
        banner = { text: best.text, life: 130 };
      }
    }

  }

  function paintHouseFloorDetails(c, r, x, y) {
    if (tiles[r][c] === 1) {
      ctx.strokeStyle = 'rgba(40, 22, 12, 0.38)';
      ctx.beginPath();
      ctx.moveTo(x - 12, y + 16);
      ctx.lineTo(x + 12, y + 16);
      ctx.stroke();
    } else if (tiles[r][c] === 2) {
      ctx.fillStyle = 'rgba(180, 70, 70, 0.16)';
      ctx.fillRect(Math.round(x - 6), Math.round(y + 14), 10, 3);
    } else if (tiles[r][c] === 3) {
      ctx.strokeStyle = isDeathHouseDungeon() ? 'rgba(12, 16, 14, 0.5)' : 'rgba(20, 18, 16, 0.4)';
      ctx.strokeRect(Math.round(x - 7), Math.round(y + 13), 9, 5);
      if (isDeathHouseDungeon() && hash(c, r) > 0.78) {
        ctx.fillStyle = 'rgba(40, 70, 48, 0.22)';
        ctx.fillRect(Math.round(x - 3), Math.round(y + 16), 5, 2);
      }
    } else if (tiles[r][c] === 5) {
      const ripple = Math.sin((tick + c * 7 + r * 5) / 14);
      ctx.fillStyle = 'rgba(70, 140, 150, ' + (0.18 + ripple * 0.06) + ')';
      ctx.beginPath();
      ctx.ellipse(x, y + 16, 12, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (tiles[r][c] === 6) {
      ctx.strokeStyle = 'rgba(20, 12, 8, 0.7)';
      ctx.beginPath();
      ctx.moveTo(x - 8, y + 12);
      ctx.lineTo(x + 2, y + 18);
      ctx.lineTo(x + 8, y + 14);
      ctx.stroke();
      ctx.fillStyle = 'rgba(180, 40, 30, 0.35)';
      ctx.fillRect(Math.round(x - 2), Math.round(y + 15), 3, 3);
    }
    const axis = houseDoorwayAxis(c, r);
    if (axis) drawHouseThreshold(x, y, axis);
  }

  function drawHouseThreshold(x, y, axis) {
    ctx.save();
    ctx.fillStyle = 'rgba(226, 206, 158, 0.88)';
    ctx.strokeStyle = 'rgba(48, 34, 20, 0.9)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    if (axis === 'ns') {
      ctx.moveTo(x - 16, y + 16);
      ctx.lineTo(x, y + 10);
      ctx.lineTo(x + 16, y + 16);
      ctx.lineTo(x, y + 22);
    } else {
      ctx.moveTo(x - 16, y + 16);
      ctx.lineTo(x, y + 11);
      ctx.lineTo(x + 16, y + 16);
      ctx.lineTo(x, y + 21);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function fillIsoFace(points, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
    ctx.closePath();
    ctx.fill();
  }

  function strokeIsoPoly(points, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width || 1;
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
    ctx.closePath();
    ctx.stroke();
  }

  function drawInteriorWall(p) {
    const c = Math.floor(p.wx);
    const r = Math.floor(p.wy);
    const s = isoToScreen(c, r);
    const x = Math.round(s.x - camX);
    const y = Math.round(s.y - camY);
    const h = houseWallHeightFor(c, r);
    const alpha = houseWallOcclusionAlpha(p, h);
    const left = [
      [x - TILE_W / 2, y + TILE_H / 2],
      [x, y + TILE_H],
      [x, y + TILE_H - h],
      [x - TILE_W / 2, y + TILE_H / 2 - h]
    ];
    const right = [
      [x + TILE_W / 2, y + TILE_H / 2],
      [x, y + TILE_H],
      [x, y + TILE_H - h],
      [x + TILE_W / 2, y + TILE_H / 2 - h]
    ];
    const top = [
      [x, y - h],
      [x + TILE_W / 2, y + TILE_H / 2 - h],
      [x, y + TILE_H - h],
      [x - TILE_W / 2, y + TILE_H / 2 - h]
    ];
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.beginPath();
    ctx.moveTo(x - TILE_W / 2, y + TILE_H / 2 + 1);
    ctx.lineTo(x, y + TILE_H + 2);
    ctx.lineTo(x + TILE_W / 2, y + TILE_H / 2 + 1);
    ctx.lineTo(x, y + TILE_H / 2);
    ctx.closePath();
    ctx.fill();
    const dungeon = isDeathHouseDungeon();
    fillIsoFace(left, dungeon ? '#2a2620' : '#2c313a');
    fillIsoFace(right, dungeon ? '#3a342c' : '#3c4350');
    const band = Math.max(4, Math.round(h * 0.36));
    fillIsoFace([
      [x - TILE_W / 2, y + TILE_H / 2],
      [x, y + TILE_H],
      [x, y + TILE_H - band],
      [x - TILE_W / 2, y + TILE_H / 2 - band]
    ], dungeon ? '#2a3228' : '#3a2a24');
    fillIsoFace([
      [x + TILE_W / 2, y + TILE_H / 2],
      [x, y + TILE_H],
      [x, y + TILE_H - band],
      [x + TILE_W / 2, y + TILE_H / 2 - band]
    ], dungeon ? '#343c30' : '#4a342c');
    fillIsoFace(top, dungeon ? '#6a6458' : '#7a8494');
    ctx.strokeStyle = '#d5dde6';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - TILE_W / 2 + 2, y + TILE_H / 2 - h);
    ctx.lineTo(x, y - h + 1);
    ctx.lineTo(x + TILE_W / 2 - 2, y + TILE_H / 2 - h);
    ctx.stroke();
    strokeIsoPoly(left, '#101218', 1);
    strokeIsoPoly(right, '#101218', 1);
    strokeIsoPoly(top, '#161920', 1.25);
    ctx.strokeStyle = 'rgba(8, 8, 10, 0.85)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x - TILE_W / 2, y + TILE_H / 2);
    ctx.lineTo(x, y + TILE_H);
    ctx.lineTo(x + TILE_W / 2, y + TILE_H / 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(18, 16, 14, 0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - TILE_W / 2, y + TILE_H / 2 - band);
    ctx.lineTo(x, y + TILE_H - band);
    ctx.lineTo(x + TILE_W / 2, y + TILE_H / 2 - band);
    ctx.stroke();
    if (dungeon) {
      ctx.fillStyle = 'rgba(50, 80, 48, 0.45)';
      ctx.fillRect(x - 4, y + 12 - h, 3, 2);
      ctx.fillRect(x + 5, y + 16 - h, 2, 2);
    } else if (p.rose) {
      ctx.fillStyle = '#6a2430';
      ctx.fillRect(x - 3, y + 10 - h, 3, 3);
      ctx.fillStyle = '#8a3040';
      ctx.fillRect(x + 4, y + 14 - h, 2, 2);
    }
    ctx.restore();
  }

  function drawHouseDoorJamb(c, r) {
    if (!isHouseWallTile(c, r)) return;
    const s = isoToScreen(c, r);
    const x = Math.round(s.x - camX);
    const y = Math.round(s.y - camY + TILE_H / 2);
    const h = houseWallHeightFor(c, r) + 8;
    ctx.fillStyle = '#9a8c74';
    ctx.fillRect(x - 5, y - h, 10, h + 4);
    ctx.fillStyle = '#e0d2b0';
    ctx.fillRect(x - 6, y - h - 2, 12, 4);
    ctx.strokeStyle = '#14161c';
    ctx.lineWidth = 1;
    ctx.strokeRect(x - 5, y - h, 10, h + 4);
  }

  function drawHouseOpenDoor(c, r, axis) {
    const s = isoToScreen(c + 0.5, r + 0.5);
    const x = Math.round(s.x - camX);
    const y = Math.round(s.y - camY + TILE_H / 2);
    ctx.save();
    ctx.fillStyle = '#7a4a2a';
    ctx.strokeStyle = '#2a180e';
    ctx.lineWidth = 1;
    if (axis === 'ns') {
      ctx.beginPath();
      ctx.moveTo(x - 16, y - 1);
      ctx.lineTo(x - 7, y - 12);
      ctx.lineTo(x - 6, y + 2);
      ctx.lineTo(x - 15, y + 10);
      ctx.closePath();
    } else {
      ctx.beginPath();
      ctx.moveTo(x + 7, y - 12);
      ctx.lineTo(x + 18, y - 5);
      ctx.lineTo(x + 16, y + 6);
      ctx.lineTo(x + 6, y - 1);
      ctx.closePath();
    }
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(x + (axis === 'ns' ? -10 : 12), y - 4, 2, 2);
    ctx.restore();
  }

  function drawHouseDoorFrames() {
    const seen = {};
    for (let r = 0; r < MAP_H; r++) {
      for (let c = 0; c < MAP_W; c++) {
        const axis = houseDoorwayAxis(c, r);
        if (!axis) continue;
        const key = c + ',' + r;
        if (seen[key]) continue;
        const group = [];
        const stack = [[c, r]];
        seen[key] = 1;
        while (stack.length) {
          const cur = stack.pop();
          group.push(cur);
          const neigh = axis === 'ns'
            ? [[cur[0] + 1, cur[1]], [cur[0] - 1, cur[1]]]
            : [[cur[0], cur[1] + 1], [cur[0], cur[1] - 1]];
          neigh.forEach(([nc, nr]) => {
            const nk = nc + ',' + nr;
            if (seen[nk] || houseDoorwayAxis(nc, nr) !== axis) return;
            seen[nk] = 1;
            stack.push([nc, nr]);
          });
        }
        group.sort((a, b) => axis === 'ns' ? a[0] - b[0] : a[1] - b[1]);
        const first = group[0];
        const last = group[group.length - 1];
        if (axis === 'ns') {
          drawHouseDoorJamb(first[0] - 1, first[1]);
          drawHouseDoorJamb(last[0] + 1, last[1]);
        } else {
          drawHouseDoorJamb(first[0], first[1] - 1);
          drawHouseDoorJamb(last[0], last[1] + 1);
        }
        drawHouseOpenDoor(first[0], first[1], axis);
      }
    }
  }

  function dhAnchor(p) {
    const s = isoToScreen(p.wx, p.wy);
    return {
      x: Math.round(s.x - camX),
      y: Math.round(s.y - camY + TILE_H / 2)
    };
  }

  function drawHouseStair(p, x, y) {
    const grand = p.kind === 'dh_grandstair';
    const attic = p.kind === 'dh_atticstair';
    const dungeonStair = p.kind === 'dh_dungeonstair';
    const steps = grand ? 9 : (attic || p.kind === 'dh_thirdstair' || dungeonStair ? 7 : 6);
    const rise = grand ? 5 : 4;
    const treadW = grand ? 28 : 18;
    const goingUp = p.dir !== 'down';
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(x, y + 2, grand ? 34 : 20, grand ? 11 : 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = goingUp ? 'rgba(18, 12, 10, 0.55)' : '#0a080c';
    ctx.beginPath();
    ctx.ellipse(x, y - 2, grand ? 22 : 13, grand ? 8 : 5, 0, 0, Math.PI * 2);
    ctx.fill();
    if (!goingUp) {
      ctx.fillStyle = '#050406';
      ctx.fillRect(x - (grand ? 16 : 10), y - (grand ? 18 : 14), grand ? 32 : 20, grand ? 16 : 12);
    }
    for (let i = 0; i < steps; i++) {
      const t = goingUp ? i : (steps - 1 - i);
      const sx = x - treadW / 2 + (grand ? i * 1.4 : i * 0.8);
      const sy = y - 4 - t * rise;
      const tread = grand ? (i % 2 ? '#b04850' : '#8a3038') : (dungeonStair ? (i % 2 ? '#6a665c' : '#4a4840') : (attic ? (i % 2 ? '#8a6840' : '#6a4a28') : (i % 2 ? '#7a5434' : '#5a3c24')));
      const riser = grand ? '#4a1820' : (dungeonStair ? '#2a2824' : '#2a1c12');
      ctx.fillStyle = riser;
      ctx.fillRect(Math.round(sx), Math.round(sy + 3), treadW, rise);
      ctx.fillStyle = tread;
      ctx.fillRect(Math.round(sx), Math.round(sy), treadW, 4);
      ctx.fillStyle = grand ? '#f0c8c0' : '#e8d2a0';
      ctx.fillRect(Math.round(sx), Math.round(sy), treadW, 1);
    }
    const railH = steps * rise + 10;
    ctx.strokeStyle = grand ? '#c9a227' : '#8a8070';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - treadW / 2 - 3, y - 2);
    ctx.lineTo(x - treadW / 2 + 4, y - railH);
    ctx.moveTo(x + treadW / 2 + 2, y - 2);
    ctx.lineTo(x + treadW / 2 + 8, y - railH);
    ctx.stroke();
    ctx.fillStyle = grand ? '#8a7030' : '#5a5040';
    for (let i = 0; i < steps; i++) {
      const t = goingUp ? i : (steps - 1 - i);
      const by = y - 4 - t * rise;
      ctx.fillRect(x - treadW / 2 - 4, by - 8, 2, 10);
      ctx.fillRect(x + treadW / 2 + 2, by - 8, 2, 10);
    }
    const badge = p.badge || (grand ? 'STAIR' : 'UP');
    ctx.font = '8px monospace';
    const bw = Math.max(28, badge.length * 6 + 8);
    const bx = x - bw / 2;
    const by = y - railH - 12;
    ctx.fillStyle = 'rgba(12, 8, 16, 0.92)';
    ctx.fillRect(bx, by, bw, 11);
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, by, bw, 11);
    ctx.fillStyle = '#ffe9a0';
    ctx.fillText(badge, bx + 4, by + 8);
  }

  function drawDeathHouseProp(p) {
    const a = dhAnchor(p);
    const x = a.x;
    const y = a.y;
    if (drawDungeonProp(p, x, y)) return;
    if (p.kind === 'dh_doors') {
      ctx.fillStyle = '#4a2c1c';
      ctx.fillRect(x - 16, y - 40, 14, 40);
      ctx.fillRect(x + 2, y - 40, 14, 40);
      ctx.strokeStyle = '#2a180e';
      ctx.strokeRect(x - 16, y - 40, 14, 40);
      ctx.strokeRect(x + 2, y - 40, 14, 40);
      ctx.fillStyle = '#c9a227';
      ctx.fillRect(x - 5, y - 22, 3, 3);
      ctx.fillRect(x + 3, y - 22, 3, 3);
      ctx.fillStyle = 'rgba(255, 190, 90, 0.28)';
      ctx.fillRect(x - 8, y - 36, 16, 32);
      return;
    }
    if (p.kind === 'dh_arms') {
      ctx.fillStyle = '#6a1820';
      ctx.beginPath();
      ctx.moveTo(x, y - 34);
      ctx.lineTo(x + 12, y - 28);
      ctx.lineTo(x + 10, y - 12);
      ctx.lineTo(x, y - 6);
      ctx.lineTo(x - 10, y - 12);
      ctx.lineTo(x - 12, y - 28);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#c9a227';
      ctx.stroke();
      ctx.fillStyle = '#e0c060';
      ctx.fillRect(x - 2, y - 26, 4, 12);
      ctx.fillRect(x - 6, y - 22, 12, 3);
      ctx.fillStyle = '#d8c8a0';
      ctx.fillRect(x - 22, y - 30, 8, 10);
      ctx.fillRect(x + 14, y - 30, 8, 10);
      return;
    }
    if (p.kind === 'dh_cloaks' || p.kind === 'dh_cloakhooks') {
      ctx.fillStyle = '#2a2428';
      ctx.fillRect(x - 10, y - 28, 6, 22);
      ctx.fillRect(x - 2, y - 30, 6, 24);
      ctx.fillRect(x + 6, y - 27, 6, 21);
      ctx.fillStyle = '#4a4038';
      ctx.fillRect(x - 12, y - 32, 22, 3);
      return;
    }
    if (p.kind === 'dh_hearth') {
      const flick = 0.6 + 0.4 * Math.sin((tick + (p.flicker || 0)) / 5);
      ctx.fillStyle = p.red ? '#9a3838' : '#4a4038';
      ctx.fillRect(x - 26, y - 42, 52, 42);
      ctx.fillStyle = p.red ? '#7a2828' : '#3a342c';
      ctx.fillRect(x - 28, y - 46, 56, 6);
      ctx.fillStyle = '#1a1010';
      ctx.fillRect(x - 14, y - 26, 28, 24);
      ctx.fillStyle = flick > 0.8 ? '#ffe08a' : '#e07030';
      ctx.fillRect(x - 9, y - 18, 18, 14);
      ctx.fillStyle = '#fff0b0';
      ctx.fillRect(x - 3, y - 16, 6, 8);
      return;
    }
    if (p.kind === 'dh_portrait') {
      ctx.fillStyle = '#3a2418';
      ctx.fillRect(x - 26, y - 78, 52, 32);
      ctx.strokeStyle = '#c9a227';
      ctx.strokeRect(x - 26, y - 78, 52, 32);
      ctx.fillStyle = '#c8b090';
      ctx.fillRect(x - 18, y - 64, 8, 10);
      ctx.fillRect(x - 7, y - 64, 8, 10);
      ctx.fillStyle = '#e8d0c0';
      ctx.fillRect(x + 4, y - 60, 6, 8);
      ctx.fillRect(x + 12, y - 60, 6, 8);
      ctx.fillStyle = '#2a3040';
      ctx.fillRect(x - 18, y - 54, 8, 10);
      ctx.fillRect(x - 7, y - 54, 8, 10);
      ctx.fillStyle = '#7a3850';
      ctx.fillRect(x + 4, y - 52, 6, 8);
      ctx.fillStyle = '#3e4254';
      ctx.fillRect(x + 12, y - 52, 6, 8);
      return;
    }
    if (p.kind === 'dh_panel') {
      ctx.fillStyle = '#5a3824';
      ctx.fillRect(x - 14, y - 30, 28, 22);
      ctx.fillStyle = '#7a3040';
      ctx.fillRect(x - 8, y - 24, 4, 4);
      ctx.fillRect(x + 3, y - 20, 4, 4);
      ctx.fillStyle = '#d8d0c0';
      ctx.fillRect(x - 2, y - 16, 3, 3);
      return;
    }
    if (p.kind === 'dh_grandstair' || p.kind === 'dh_servantstair' || p.kind === 'dh_thirdstair' || p.kind === 'dh_atticstair' || p.kind === 'dh_dungeonstair') {
      drawHouseStair(p, x, y);
      return;
    }
    if (p.kind === 'dh_wolf') {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(p.face || 1, 1);
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 12, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4a4034';
      ctx.fillRect(-14, -18, 26, 12);
      ctx.fillRect(8, -23, 12, 10);
      ctx.fillRect(-16, -12, 5, 10);
      ctx.fillStyle = '#d8c040';
      ctx.fillRect(11, -16, 2, 2);
      ctx.restore();
      return;
    }
    if (p.kind === 'dh_stag') {
      ctx.fillStyle = '#5a4030';
      ctx.fillRect(x - 6, y - 42, 12, 10);
      ctx.strokeStyle = '#c8b090';
      ctx.beginPath();
      ctx.moveTo(x - 4, y - 42);
      ctx.lineTo(x - 10, y - 52);
      ctx.moveTo(x + 4, y - 42);
      ctx.lineTo(x + 10, y - 52);
      ctx.stroke();
      return;
    }
    if (p.kind === 'dh_gametable' || p.kind === 'dh_worktable') {
      ctx.fillStyle = '#5a3820';
      ctx.fillRect(x - 14, y - 12, 28, 10);
      ctx.fillStyle = '#3a2414';
      ctx.fillRect(x - 12, y - 2, 4, 8);
      ctx.fillRect(x + 8, y - 2, 4, 8);
      if (p.kind === 'dh_gametable') {
        ctx.fillStyle = '#d8d0c0';
        ctx.fillRect(x - 6, y - 10, 5, 4);
        ctx.fillRect(x + 2, y - 9, 5, 4);
      } else {
        ctx.fillStyle = '#8a8070';
        ctx.fillRect(x - 4, y - 11, 8, 3);
      }
      return;
    }
    if (p.kind === 'dh_chair') {
      ctx.fillStyle = '#4a3020';
      ctx.fillRect(x - 5, y - 12, 10, 8);
      ctx.fillRect(x - 5, y - 20, 10, 8);
      ctx.fillStyle = '#6a2430';
      ctx.fillRect(x - 4, y - 11, 8, 5);
      return;
    }
    if (p.kind === 'dh_cabinet') {
      ctx.fillStyle = storyFlags.lootedHuntingCabinet ? '#4a3424' : '#3a2818';
      ctx.fillRect(x - 10, y - 28, 20, 28);
      ctx.strokeStyle = '#c9a227';
      ctx.strokeRect(x - 10, y - 28, 20, 28);
      ctx.fillStyle = '#c9a227';
      ctx.fillRect(x + 4, y - 16, 3, 3);
      ctx.font = '8px monospace';
      ctx.fillText('T', x - 3, y - 18);
      return;
    }
    if (p.kind === 'dh_diningtable') {
      ctx.fillStyle = '#5a2c1c';
      ctx.fillRect(x - 34, y - 14, 68, 16);
      ctx.fillStyle = '#d8d0c8';
      for (let i = -3; i <= 3; i++) ctx.fillRect(x + i * 7 - 1, y - 9, 2, 6);
      ctx.fillStyle = '#3a1c12';
      ctx.fillRect(x - 24, y + 2, 4, 8);
      ctx.fillRect(x + 20, y + 2, 4, 8);
      return;
    }
    if (p.kind === 'dh_chandelier') {
      const flick = 0.65 + 0.35 * Math.sin((tick + (p.flicker || 0)) / 5);
      ctx.strokeStyle = '#c8c0a0';
      ctx.beginPath();
      ctx.moveTo(x, y - 58);
      ctx.lineTo(x, y - 42);
      ctx.stroke();
      ctx.fillStyle = '#d8d0b0';
      ctx.fillRect(x - 16, y - 46, 32, 5);
      ctx.fillStyle = flick > 0.8 ? '#fff0b0' : '#e0b050';
      ctx.fillRect(x - 10, y - 40, 4, 5);
      ctx.fillRect(x - 2, y - 40, 4, 5);
      ctx.fillRect(x + 6, y - 40, 4, 5);
      return;
    }
    if (p.kind === 'dh_drapes') {
      ctx.fillStyle = '#7a2030';
      ctx.fillRect(x - 8, y - 36, 16, 28);
      ctx.fillStyle = '#5a1824';
      ctx.fillRect(x - 2, y - 36, 4, 28);
      return;
    }
    if (p.kind === 'dh_stove') {
      const flick = 0.6 + 0.4 * Math.sin((tick + (p.flicker || 0)) / 6);
      ctx.fillStyle = '#2a2a2e';
      ctx.fillRect(x - 12, y - 22, 24, 22);
      ctx.fillStyle = '#1a1a1e';
      ctx.fillRect(x - 8, y - 16, 16, 10);
      ctx.fillStyle = flick > 0.75 ? '#ffb050' : '#c06028';
      ctx.fillRect(x - 5, y - 13, 10, 6);
      ctx.fillStyle = '#3a3a40';
      ctx.fillRect(x + 6, y - 34, 4, 14);
      return;
    }
    if (p.kind === 'dh_pots') {
      ctx.strokeStyle = '#8a8070';
      ctx.beginPath();
      ctx.moveTo(x - 10, y - 30);
      ctx.lineTo(x + 10, y - 30);
      ctx.stroke();
      ctx.fillStyle = '#4a4a50';
      ctx.fillRect(x - 8, y - 28, 6, 8);
      ctx.fillRect(x + 2, y - 27, 6, 7);
      return;
    }
    if (p.kind === 'dh_dumbwaiter') {
      ctx.fillStyle = '#3a3028';
      ctx.fillRect(x - 10, y - 30, 20, 30);
      ctx.fillStyle = '#1a1410';
      ctx.fillRect(x - 6, y - 24, 12, 16);
      ctx.strokeStyle = '#c8b080';
      ctx.beginPath();
      ctx.moveTo(x, y - 24);
      ctx.lineTo(x, y - 8);
      ctx.stroke();
      return;
    }
    if (p.kind === 'dh_shelves' || p.kind === 'dh_jars') {
      ctx.fillStyle = '#4a3424';
      ctx.fillRect(x - 12, y - 28, 24, 28);
      ctx.fillStyle = '#6a8a58';
      ctx.fillRect(x - 9, y - 24, 5, 6);
      ctx.fillStyle = '#8a7050';
      ctx.fillRect(x - 2, y - 23, 5, 5);
      ctx.fillStyle = '#7a8860';
      ctx.fillRect(x + 5, y - 24, 5, 6);
      ctx.fillStyle = '#c8b080';
      ctx.fillRect(x - 8, y - 14, 6, 5);
      ctx.fillRect(x + 2, y - 13, 6, 5);
      return;
    }
    if (p.kind === 'dh_familyportrait') {
      ctx.fillStyle = '#3a2418';
      ctx.fillRect(x - 30, y - 82, 60, 36);
      ctx.strokeStyle = '#c9a227';
      ctx.strokeRect(x - 30, y - 82, 60, 36);
      ctx.fillStyle = '#c8b090';
      ctx.fillRect(x - 24, y - 70, 8, 10);
      ctx.fillRect(x - 12, y - 70, 8, 10);
      ctx.fillStyle = '#f0d8c8';
      ctx.fillRect(x - 8, y - 64, 5, 5);
      ctx.fillStyle = '#e8d0c0';
      ctx.fillRect(x + 4, y - 66, 6, 8);
      ctx.fillRect(x + 14, y - 66, 6, 8);
      ctx.fillStyle = '#2a3040';
      ctx.fillRect(x - 24, y - 60, 8, 12);
      ctx.fillRect(x - 12, y - 60, 8, 12);
      ctx.fillStyle = '#7a3850';
      ctx.fillRect(x + 4, y - 58, 6, 10);
      ctx.fillStyle = '#3e4254';
      ctx.fillRect(x + 14, y - 58, 6, 10);
      return;
    }
    if (p.kind === 'dh_armor') {
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.ellipse(x, y, 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2a2e34';
      ctx.fillRect(x - 8, y - 34, 16, 22);
      ctx.fillRect(x - 10, y - 16, 8, 16);
      ctx.fillRect(x + 2, y - 16, 8, 16);
      ctx.fillStyle = '#4a5058';
      ctx.fillRect(x - 7, y - 42, 14, 10);
      ctx.fillStyle = '#c9a227';
      ctx.fillRect(x - 3, y - 38, 6, 2);
      ctx.fillStyle = '#1a1010';
      ctx.fillRect(x - 4, y - 39, 3, 2);
      ctx.fillRect(x + 2, y - 39, 3, 2);
      return;
    }
    if (p.kind === 'dh_oillamp') {
      const flick = 0.65 + 0.35 * Math.sin((tick + (p.flicker || 0)) / 5);
      ctx.fillStyle = '#3a3020';
      ctx.fillRect(x - 3, y - 28, 6, 18);
      ctx.fillStyle = flick > 0.8 ? '#ffe08a' : '#e0a040';
      ctx.fillRect(x - 5, y - 34, 10, 8);
      ctx.fillStyle = '#fff0b0';
      ctx.fillRect(x - 2, y - 32, 4, 4);
      return;
    }
    if (p.kind === 'dh_bookshelf') {
      ctx.fillStyle = '#4a2c1c';
      ctx.fillRect(x - 14, y - 36, 28, 36);
      ctx.fillStyle = '#6a2030';
      ctx.fillRect(x - 14, y - 38, 28, 4);
      ctx.fillStyle = '#c8b080';
      ctx.fillRect(x - 11, y - 32, 5, 10);
      ctx.fillStyle = '#8a3040';
      ctx.fillRect(x - 4, y - 31, 5, 9);
      ctx.fillStyle = '#3a4a68';
      ctx.fillRect(x + 3, y - 32, 5, 10);
      ctx.fillStyle = '#d8c8a0';
      ctx.fillRect(x - 10, y - 18, 6, 8);
      ctx.fillStyle = '#7a5030';
      ctx.fillRect(x - 2, y - 17, 5, 7);
      ctx.fillStyle = '#5a6840';
      ctx.fillRect(x + 5, y - 18, 5, 8);
      return;
    }
    if (p.kind === 'dh_desk') {
      ctx.fillStyle = '#5a2c1c';
      ctx.fillRect(x - 16, y - 12, 32, 10);
      ctx.fillStyle = '#3a1c12';
      ctx.fillRect(x - 14, y - 2, 4, 8);
      ctx.fillRect(x + 10, y - 2, 4, 8);
      ctx.fillStyle = '#e8dcc0';
      ctx.fillRect(x - 6, y - 10, 10, 6);
      return;
    }
    if (p.kind === 'dh_atticdoor') {
      if (!atticSecretOpen()) return;
      ctx.fillStyle = '#8a8070';
      ctx.fillRect(x - 14, y - 28, 5, 28);
      ctx.fillRect(x + 9, y - 28, 5, 28);
      ctx.fillStyle = '#cfc3a8';
      ctx.fillRect(x - 15, y - 31, 7, 3);
      ctx.fillRect(x + 8, y - 31, 7, 3);
      ctx.fillStyle = '#120c0c';
      ctx.fillRect(x - 8, y - 26, 16, 26);
      ctx.fillStyle = '#6a4328';
      ctx.beginPath();
      ctx.moveTo(x + 8, y - 24);
      ctx.lineTo(x + 16, y - 18);
      ctx.lineTo(x + 14, y - 2);
      ctx.lineTo(x + 7, y - 6);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#c9a227';
      ctx.strokeRect(x - 8, y - 26, 16, 26);
      return;
    }
    if (p.kind === 'dh_secretdoor') {
      if (librarySecretOpen()) {
        ctx.fillStyle = '#8a8070';
        ctx.fillRect(x - 14, y - 28, 5, 28);
        ctx.fillRect(x + 9, y - 28, 5, 28);
        ctx.fillStyle = '#cfc3a8';
        ctx.fillRect(x - 15, y - 31, 7, 3);
        ctx.fillRect(x + 8, y - 31, 7, 3);
        ctx.fillStyle = '#120c0c';
        ctx.fillRect(x - 8, y - 26, 16, 26);
        ctx.fillStyle = '#6a4328';
        ctx.beginPath();
        ctx.moveTo(x + 8, y - 24);
        ctx.lineTo(x + 16, y - 18);
        ctx.lineTo(x + 14, y - 2);
        ctx.lineTo(x + 7, y - 6);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#c9a227';
        ctx.strokeRect(x - 8, y - 26, 16, 26);
      } else {
        ctx.fillStyle = '#4a2c1c';
        ctx.fillRect(x - 12, y - 34, 24, 34);
        ctx.fillStyle = '#6a2030';
        ctx.fillRect(x - 12, y - 36, 24, 4);
        ctx.fillStyle = '#c8b080';
        ctx.fillRect(x - 8, y - 28, 5, 9);
        ctx.fillStyle = '#8a3040';
        ctx.fillRect(x - 1, y - 27, 5, 8);
        ctx.fillStyle = '#3a4a68';
        ctx.fillRect(x + 6, y - 28, 4, 9);
      }
      return;
    }
    if (p.kind === 'dh_ironchest') {
      ctx.fillStyle = storyFlags.lootedSecretChest ? '#3a3a40' : '#2a2a30';
      ctx.fillRect(x - 12, y - 16, 24, 16);
      ctx.fillStyle = '#4a4a52';
      ctx.fillRect(x - 12, y - 20, 24, 6);
      ctx.fillStyle = '#c9a227';
      ctx.fillRect(x - 2, y - 12, 4, 4);
      return;
    }
    if (p.kind === 'dh_occultshelf') {
      ctx.fillStyle = '#2a2030';
      ctx.fillRect(x - 12, y - 30, 24, 30);
      ctx.fillStyle = '#8a70c0';
      ctx.fillRect(x - 8, y - 26, 6, 8);
      ctx.fillStyle = '#c8b080';
      ctx.fillRect(x + 1, y - 24, 7, 6);
      ctx.fillStyle = '#6a2030';
      ctx.fillRect(x - 7, y - 14, 14, 4);
      return;
    }
    if (p.kind === 'dh_bed') {
      ctx.fillStyle = '#3a2418';
      ctx.fillRect(x - 14, y - 10, 28, 12);
      ctx.fillStyle = '#6a3040';
      ctx.fillRect(x - 12, y - 8, 24, 8);
      ctx.fillStyle = '#d8d0c8';
      ctx.fillRect(x - 12, y - 12, 8, 5);
      return;
    }
    if (p.kind === 'dh_harpsichord') {
      ctx.fillStyle = '#3a2014';
      ctx.fillRect(x - 18, y - 14, 36, 12);
      ctx.fillStyle = '#5a3020';
      ctx.fillRect(x - 16, y - 22, 20, 10);
      ctx.fillStyle = '#e8e0d0';
      for (let i = 0; i < 7; i++) ctx.fillRect(x - 14 + i * 3, y - 12, 2, 6);
      ctx.fillStyle = '#2a1810';
      ctx.fillRect(x - 14, y - 2, 3, 8);
      ctx.fillRect(x + 10, y - 2, 3, 8);
      return;
    }
    if (p.kind === 'dh_stainedglass') {
      ctx.fillStyle = '#1a2030';
      ctx.fillRect(x - 10, y - 40, 20, 36);
      ctx.fillStyle = '#3a6a88';
      ctx.fillRect(x - 8, y - 36, 7, 12);
      ctx.fillStyle = '#8a3040';
      ctx.fillRect(x + 1, y - 36, 7, 12);
      ctx.fillStyle = '#c9a227';
      ctx.fillRect(x - 8, y - 22, 7, 12);
      ctx.fillStyle = '#4a6840';
      ctx.fillRect(x + 1, y - 22, 7, 12);
      return;
    }
    if (p.kind === 'dh_balconyrail') {
      ctx.fillStyle = '#6a665c';
      ctx.fillRect(x - 16, y - 18, 32, 4);
      ctx.fillStyle = '#4a463e';
      ctx.fillRect(x - 14, y - 14, 3, 14);
      ctx.fillRect(x - 2, y - 14, 3, 14);
      ctx.fillRect(x + 10, y - 14, 3, 14);
      ctx.fillStyle = 'rgba(170,180,200,0.28)';
      ctx.fillRect(x - 18, y - 8, 36, 10);
      return;
    }
    if (p.kind === 'dh_fourposter') {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(x, y, 16, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3a2418';
      ctx.fillRect(x - 16, y - 12, 32, 12);
      ctx.fillStyle = '#6a3040';
      ctx.fillRect(x - 14, y - 10, 28, 8);
      ctx.fillStyle = '#d8d0c8';
      ctx.fillRect(x - 14, y - 14, 10, 5);
      ctx.fillStyle = '#2a1810';
      ctx.fillRect(x - 16, y - 36, 3, 26);
      ctx.fillRect(x + 13, y - 36, 3, 26);
      ctx.fillStyle = '#5a2030';
      ctx.fillRect(x - 16, y - 38, 32, 4);
      return;
    }
    if (p.kind === 'dh_rug') {
      ctx.fillStyle = '#4a3020';
      ctx.beginPath();
      ctx.ellipse(x, y - 2, 16, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6a4a30';
      ctx.beginPath();
      ctx.ellipse(x, y - 2, 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    if (p.kind === 'dh_vanity') {
      ctx.fillStyle = '#4a2c1c';
      ctx.fillRect(x - 12, y - 16, 24, 14);
      ctx.fillStyle = '#8ab0c8';
      ctx.fillRect(x - 6, y - 28, 12, 12);
      ctx.strokeStyle = '#c9a227';
      ctx.strokeRect(x - 6, y - 28, 12, 12);
      return;
    }
    if (p.kind === 'dh_mirror') {
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(x, y, 10, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3a2418';
      ctx.fillRect(x - 9, y - 42, 18, 40);
      ctx.fillStyle = atticSecretOpen() ? '#1a2830' : '#9ec4d8';
      ctx.fillRect(x - 6, y - 38, 12, 32);
      ctx.strokeStyle = '#c9a227';
      ctx.strokeRect(x - 9, y - 42, 18, 40);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fillRect(x - 4, y - 34, 3, 10);
      ctx.fillStyle = '#c9a227';
      ctx.font = '8px monospace';
      ctx.fillText('MIRROR', x - 16, y - 46);
      return;
    }
    if (p.kind === 'dh_jewelry') {
      ctx.fillStyle = storyFlags.lootedJewelryBox ? '#3a2818' : '#5a2030';
      ctx.fillRect(x - 8, y - 10, 16, 10);
      ctx.fillStyle = '#c9a227';
      ctx.fillRect(x - 2, y - 7, 4, 3);
      return;
    }
    if (p.kind === 'dh_tub') {
      ctx.fillStyle = '#5a4030';
      ctx.beginPath();
      ctx.ellipse(x, y - 4, 14, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3a5a68';
      ctx.beginPath();
      ctx.ellipse(x, y - 6, 10, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    if (p.kind === 'dh_garments') {
      ctx.fillStyle = '#2a2430';
      ctx.fillRect(x - 10, y - 28, 8, 26);
      ctx.fillStyle = '#3a3040';
      ctx.fillRect(x + 1, y - 26, 8, 24);
      ctx.fillStyle = '#c8b080';
      ctx.fillRect(x - 8, y - 30, 16, 3);
      return;
    }
    if (p.kind === 'dh_crate') {
      ctx.fillStyle = '#6a4a28';
      ctx.fillRect(x - 10, y - 14, 20, 14);
      ctx.strokeStyle = '#3a2818';
      ctx.strokeRect(x - 10, y - 14, 20, 14);
      ctx.beginPath();
      ctx.moveTo(x - 10, y - 7);
      ctx.lineTo(x + 10, y - 7);
      ctx.stroke();
      return;
    }
    if (p.kind === 'dh_crib') {
      ctx.fillStyle = '#6a4a30';
      ctx.fillRect(x - 12, y - 16, 24, 4);
      ctx.fillRect(x - 12, y - 4, 24, 4);
      ctx.fillRect(x - 12, y - 16, 3, 16);
      ctx.fillRect(x + 9, y - 16, 3, 16);
      ctx.fillStyle = '#d8d0c8';
      ctx.fillRect(x - 8, y - 12, 16, 8);
      return;
    }
    if (p.kind === 'dh_bundle') {
      if (storyFlags.lootedSwaddledBundle) return;
      ctx.fillStyle = '#e8e0d0';
      ctx.beginPath();
      ctx.ellipse(x, y - 6, 8, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c8b8a0';
      ctx.fillRect(x - 2, y - 8, 4, 4);
      return;
    }
    if (p.kind === 'dh_wardrobe') {
      ctx.fillStyle = '#3a2418';
      ctx.fillRect(x - 12, y - 32, 24, 32);
      ctx.fillStyle = '#5a3824';
      ctx.fillRect(x - 10, y - 30, 9, 28);
      ctx.fillRect(x + 1, y - 30, 9, 28);
      ctx.fillStyle = '#c9a227';
      ctx.fillRect(x - 2, y - 16, 2, 2);
      ctx.fillRect(x + 2, y - 16, 2, 2);
      return;
    }
    if (p.kind === 'dh_sheet') {
      ctx.fillStyle = '#8a8478';
      ctx.fillRect(x - 14, y - 18, 28, 16);
      ctx.fillStyle = '#b0aaa0';
      ctx.fillRect(x - 12, y - 22, 24, 8);
      ctx.fillStyle = 'rgba(40, 36, 32, 0.35)';
      ctx.fillRect(x - 8, y - 14, 16, 3);
      return;
    }
    if (p.kind === 'dh_attictrunk') {
      ctx.fillStyle = storyFlags.lootedAtticTrunk ? '#3a2a1c' : '#4a3018';
      ctx.fillRect(x - 12, y - 14, 24, 14);
      ctx.fillStyle = '#5a3c20';
      ctx.fillRect(x - 12, y - 18, 24, 6);
      ctx.fillStyle = storyFlags.lootedAtticTrunk ? '#6a665c' : '#8a8070';
      ctx.fillRect(x - 3, y - 12, 6, 6);
      ctx.fillStyle = '#c9a227';
      ctx.fillRect(x - 1, y - 10, 2, 2);
      return;
    }
    if (p.kind === 'dh_cobweb') {
      ctx.strokeStyle = 'rgba(210, 210, 220, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - 12, y - 28);
      ctx.lineTo(x + 10, y - 8);
      ctx.moveTo(x + 12, y - 26);
      ctx.lineTo(x - 8, y - 6);
      ctx.moveTo(x, y - 30);
      ctx.lineTo(x, y - 4);
      ctx.stroke();
      return;
    }
    if (p.kind === 'dh_toychest') {
      ctx.fillStyle = '#5a3040';
      ctx.fillRect(x - 12, y - 14, 24, 14);
      ctx.fillStyle = '#7a4860';
      ctx.fillRect(x - 12, y - 18, 24, 6);
      ctx.fillStyle = '#e8d8a0';
      ctx.fillRect(x - 2, y - 12, 4, 3);
      return;
    }
    if (p.kind === 'dh_hugskeletons') {
      ctx.fillStyle = 'rgba(0,0,0,0.38)';
      ctx.beginPath();
      ctx.ellipse(x, y + 1, 20, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#efe6d4';
      ctx.fillRect(x - 18, y - 14, 14, 9);
      ctx.fillRect(x + 4, y - 14, 14, 9);
      ctx.fillStyle = '#f7f1e4';
      ctx.fillRect(x - 20, y - 22, 10, 9);
      ctx.fillRect(x + 10, y - 22, 10, 9);
      ctx.fillStyle = '#1a1410';
      ctx.fillRect(x - 18, y - 19, 2, 2);
      ctx.fillRect(x - 14, y - 19, 2, 2);
      ctx.fillRect(x + 12, y - 19, 2, 2);
      ctx.fillRect(x + 16, y - 19, 2, 2);
      ctx.fillStyle = '#d8d0c0';
      ctx.fillRect(x - 10, y - 12, 8, 3);
      ctx.fillRect(x + 2, y - 12, 8, 3);
      ctx.fillRect(x - 7, y - 8, 14, 3);
      ctx.fillStyle = '#c8c0b0';
      ctx.fillRect(x - 16, y - 5, 5, 4);
      ctx.fillRect(x + 11, y - 5, 5, 4);
      ctx.fillStyle = '#e8e0d0';
      ctx.font = '8px monospace';
      ctx.fillText('SKELETONS', x - 24, y - 26);
      return;
    }
    if (p.kind === 'dh_dollhouse') {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(x, y, 16, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6a4a30';
      ctx.fillRect(x - 14, y - 22, 28, 20);
      ctx.fillStyle = '#8a3040';
      ctx.beginPath();
      ctx.moveTo(x - 16, y - 22);
      ctx.lineTo(x, y - 34);
      ctx.lineTo(x + 16, y - 22);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#d8c8a0';
      ctx.fillRect(x - 10, y - 16, 6, 6);
      ctx.fillRect(x + 4, y - 16, 6, 6);
      ctx.fillStyle = '#3a2418';
      ctx.fillRect(x - 3, y - 10, 6, 8);
      ctx.fillStyle = '#c9a227';
      ctx.fillRect(x - 1, y - 7, 2, 2);
      return;
    }
    if (p.kind === 'dh_padlockdoor') {
      if (childrenRoomOpen()) return;
      ctx.fillStyle = '#4a2c1c';
      ctx.fillRect(x - 12, y - 34, 24, 34);
      ctx.strokeStyle = '#2a180e';
      ctx.strokeRect(x - 12, y - 34, 24, 34);
      ctx.fillStyle = '#8a8070';
      ctx.fillRect(x - 4, y - 18, 8, 8);
      ctx.strokeStyle = '#c9a227';
      ctx.beginPath();
      ctx.arc(x, y - 20, 4, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = '#c9a227';
      ctx.fillRect(x - 1, y - 15, 2, 2);
      return;
    }
    if (p.kind === 'dh_dungeonsecretdoor') {
      if (!dungeonSecretOpen()) return;
      ctx.fillStyle = '#8a8070';
      ctx.fillRect(x - 14, y - 28, 5, 28);
      ctx.fillRect(x + 9, y - 28, 5, 28);
      ctx.fillStyle = '#cfc3a8';
      ctx.fillRect(x - 15, y - 31, 7, 3);
      ctx.fillRect(x + 8, y - 31, 7, 3);
      ctx.fillStyle = '#120c0c';
      ctx.fillRect(x - 8, y - 26, 16, 26);
      ctx.strokeStyle = '#c9a227';
      ctx.strokeRect(x - 8, y - 26, 16, 26);
    }
  }

  function deathHouseAtticRoomLabel() {
    if (!player) return 'Death House · Attic';
    const c = Math.floor(player.wx);
    const r = Math.floor(player.wy);
    if (c <= 2 && r >= 7 && r <= 10) {
      return dungeonSecretOpen() ? 'Death House · 21 Secret Stairs' : 'Death House · Attic Storage';
    }
    if (r <= 6 && c <= 7) return 'Death House · 19 Spare Bedroom';
    if (r <= 6 && c >= 9) {
      return childrenRoomOpen() ? 'Death House · 20 Rose & Thorn\'s Room' : 'Death House · Attic Hall';
    }
    if (r >= 7 && r <= 11 && c <= 7) return 'Death House · 18 Attic Storage';
    if (r >= 13) return 'Death House · 17 Spare Bedroom';
    return 'Death House · 16 Attic Hall';
  }

  function childrenRoomOpen() {
    return !!storyFlags.childrenRoomUnlocked;
  }

  function dungeonSecretOpen() {
    return !!(storyFlags.inspectedDollhouse || storyFlags.dungeonSecretDiscovered);
  }

  function isChildrenDoorTile(c, r) {
    return r === 6 && (c === 11 || c === 12);
  }

  function isDungeonAlcoveTile(c, r) {
    return (c >= 1 && c <= 2 && r >= 7 && r <= 10);
  }

  function syncChildrenRoomGeometry() {
    if (!isDeathHouseAttic() || !tiles.length) return;
    const open = childrenRoomOpen();
    paintTiles(11, 6, 12, 6, open ? 1 : 4);
    props = props.filter(p => {
      if (p.kind === 'dh_padlockdoor') return !open;
      if (p.kind === 'iwall' && isChildrenDoorTile(Math.floor(p.wx), Math.floor(p.wy))) return !open;
      return true;
    });
    if (!open) {
      for (let c = 11; c <= 12; c++) {
        if (props.some(p => p.kind === 'iwall' && Math.floor(p.wx) === c && Math.floor(p.wy) === 6)) continue;
        addDeathHouseProp({
          kind: 'iwall',
          wx: c + 0.5,
          wy: 6.5,
          solid: false,
          sort: c + 6 + 0.15,
          rose: (c + 6) % 3 === 0
        });
      }
      if (!props.some(p => p.kind === 'dh_padlockdoor')) {
        addDeathHouseProp({ kind: 'dh_padlockdoor', wx: Z6_CHILDREN_DOOR_X, wy: Z6_CHILDREN_DOOR_Y, r: 0.12, solid: false, sort: Z6_CHILDREN_DOOR_X + Z6_CHILDREN_DOOR_Y });
      }
    }
    rebuildDeathHouseObstacles();
  }

  function syncDungeonSecretGeometry() {
    if (!isDeathHouseAttic() || !tiles.length) return;
    const open = dungeonSecretOpen();
    paintTiles(1, 7, 2, 10, open ? 3 : 4);
    props = props.filter(p => {
      if (p.kind === 'dh_servantstair' && Math.abs(p.wx - Z6_DUNGEON_STAIR_X) < 0.2) return open;
      if (p.kind === 'dh_dungeonsecretdoor') return open;
      if (p.kind === 'iwall' && isDungeonAlcoveTile(Math.floor(p.wx), Math.floor(p.wy))) return !open;
      return true;
    });
    if (open) {
      if (!props.some(p => p.kind === 'dh_dungeonsecretdoor')) {
        addDeathHouseProp({ kind: 'dh_dungeonsecretdoor', wx: Z6_SECRET_DOOR_X, wy: Z6_SECRET_DOOR_Y, r: 0.12, solid: false, sort: Z6_SECRET_DOOR_X + Z6_SECRET_DOOR_Y });
      }
      if (!props.some(p => p.kind === 'dh_servantstair' && Math.abs(p.wx - Z6_DUNGEON_STAIR_X) < 0.2)) {
        addDeathHouseProp({
          kind: 'dh_servantstair',
          wx: Z6_DUNGEON_STAIR_X,
          wy: Z6_DUNGEON_STAIR_Y,
          r: 0.48,
          solid: true,
          sort: Z6_DUNGEON_STAIR_X + Z6_DUNGEON_STAIR_Y,
          badge: '▼ DUNGEON',
          dir: 'down'
        });
      }
    } else {
      for (let r = 7; r <= 10; r++) {
        for (let c = 1; c <= 2; c++) {
          if (props.some(p => p.kind === 'iwall' && Math.floor(p.wx) === c && Math.floor(p.wy) === r)) continue;
          addDeathHouseProp({
            kind: 'iwall',
            wx: c + 0.5,
            wy: r + 0.5,
            solid: false,
            sort: c + r + 0.15,
            rose: (c + r) % 3 === 0
          });
        }
      }
    }
    rebuildDeathHouseObstacles();
  }

  function unlockChildrenRoom() {
    if (childrenRoomOpen()) {
      banner = { text: 'The rusted padlock hangs open. Rose and Thorn\'s room waits beyond.', life: 140 };
      return;
    }
    setFlag('childrenRoomUnlocked', true);
    syncChildrenRoomGeometry();
    grantXp(15);
    banner = {
      text: 'The rusted padlock snaps. The children\'s room was locked from the outside. +15 XP.',
      life: 190
    };
  }

  function discoverDungeonSecret(source) {
    if (storyFlags.dungeonSecretDiscovered) {
      syncDungeonSecretGeometry();
      return;
    }
    setFlag('dungeonSecretDiscovered', true);
    syncDungeonSecretGeometry();
    grantXp(30);
    banner = {
      text: source === 'wall'
        ? 'The seam in the attic wall gives way. The secret spiral stair down to the Dungeon is revealed! +30 XP.'
        : 'The dollhouse shows a hidden stair behind the attic wall—the secret spiral down to the Dungeon is revealed! +30 XP.',
      life: 210
    };
  }

  function inspectDungeonSecretWall() {
    if (dungeonSecretOpen()) {
      banner = { text: 'The secret door stands open. The spiral stair drops into the Dungeon.', life: 150 };
      return;
    }
    if (!storyFlags.metAtticRoseAndThorn) {
      banner = { text: 'The west attic wall is cold stone and old plaster. Nothing yields.', life: 160 };
      return;
    }
    discoverDungeonSecret('wall');
  }

  function inspectDollhouse() {
    setFlag('inspectedChildrenRoom', true);
    if (storyFlags.inspectedDollhouse) {
      if (!storyFlags.dungeonSecretDiscovered) discoverDungeonSecret();
      else {
        banner = {
          text: 'The dollhouse still shows the secret door behind the attic storage wall.',
          life: 150
        };
      }
      return;
    }
    setFlag('inspectedDollhouse', true);
    addItem('Dollhouse Blueprint Clue');
    grantXp(25);
    discoverDungeonSecret();
    banner = {
      text: 'The dollhouse matches the manor exactly. A hidden stair is marked behind the attic wall—the secret spiral down to the Dungeon is revealed! +55 XP.',
      life: 220
    };
  }

  function talkAtticChildren() {
    setFlag('inspectedChildrenRoom', true);
    if (storyFlags.metAtticRoseAndThorn) {
      banner = { text: 'Rose and Thorn\'s ghosts: "Please don\'t leave us here, the monster is in the basement!"', life: 180 };
      return;
    }
    setFlag('metAtticRoseAndThorn', true);
    addItem('Rose & Thorn\'s Locket');
    grantXp(30);
    banner = {
      text: 'Rose and Thorn\'s ghosts: "Please don\'t leave us here, the monster is in the basement!" Search the west attic wall if you want a way down. +30 XP.',
      life: 240
    };
  }

  function lootAtticTrunk() {
    setFlag('inspectedAtticStorage', true);
    if (storyFlags.lootedAtticTrunk) {
      banner = { text: 'The attic trunk is empty. The silvered dagger and healing draught are already in your pack.', life: 140 };
      return;
    }
    setFlag('lootedAtticTrunk', true);
    addItem('Silvered Dagger');
    addItem('Healing Draught');
    grantXp(20);
    banner = { text: 'The padlocked trunk yields a Silvered Dagger, a Healing Draught, and 20 XP.', life: 190 };
  }

  function buildDeathHouseAttic() {
    setMapSize(18, 18);
    tiles = [];
    pathSet = {};
    obstacles = [];
    props = [];
    lanterns = [];
    npcs = [];

    for (let r = 0; r < MAP_H; r++) {
      tiles[r] = [];
      for (let c = 0; c < MAP_W; c++) tiles[r][c] = 0;
    }

    paintTiles(1, 1, 16, 16, 4);

    paintTiles(3, 2, 6, 5, 1);
    paintTiles(4, 6, 5, 6, 1);
    paintTiles(9, 2, 14, 5, 1);
    paintTiles(3, 7, 6, 11, 1);
    paintTiles(7, 8, 7, 9, 1);
    paintTiles(8, 7, 13, 12, 1);
    paintTiles(11, 13, 12, 13, 1);
    paintTiles(9, 14, 14, 16, 1);

    function addProp(p) {
      props.push(p);
      if (p.solid) obstacles.push({ wx: p.wx, wy: p.wy, r: p.r || 0.34 });
    }

    for (let r = 0; r < MAP_H; r++) {
      for (let c = 0; c < MAP_W; c++) {
        if (tiles[r][c] !== 4) continue;
        addProp({
          kind: 'iwall',
          wx: c + 0.5,
          wy: r + 0.5,
          solid: false,
          sort: c + r + 0.15,
          rose: (c + r) % 3 === 0
        });
      }
    }

    addProp({ kind: 'dh_atticstair', wx: Z6_ATTIC_STAIR_X, wy: Z6_ATTIC_STAIR_Y, r: 0.55, solid: true, sort: Z6_ATTIC_STAIR_X + Z6_ATTIC_STAIR_Y, badge: '▼ 3F', dir: 'down' });
    addProp({ kind: 'dh_cobweb', wx: 8.45, wy: 7.45, r: 0.08, solid: false, sort: 8.45 + 7.45 });
    addProp({ kind: 'dh_cobweb', wx: 13.35, wy: 7.55, r: 0.08, solid: false, sort: 13.35 + 7.55 });

    addProp({ kind: 'dh_bed', wx: 12.45, wy: 15.35, r: 0.34, solid: true, sort: 12.45 + 15.35 });
    addProp({ kind: 'dh_desk', wx: 10.15, wy: 15.45, r: 0.32, solid: true, sort: 10.15 + 15.45 });
    addProp({ kind: 'dh_wardrobe', wx: 13.55, wy: 14.45, r: 0.26, solid: true, sort: 13.55 + 14.45 });
    addProp({ kind: 'dh_cobweb', wx: 9.45, wy: 14.35, r: 0.08, solid: false, sort: 9.45 + 14.35 });

    addProp({ kind: 'dh_sheet', wx: 3.55, wy: 7.55, r: 0.28, solid: true, sort: 3.55 + 7.55 });
    addProp({ kind: 'dh_sheet', wx: 3.65, wy: 10.45, r: 0.28, solid: true, sort: 3.65 + 10.45 });
    addProp({ kind: 'dh_crate', wx: 5.55, wy: 7.55, r: 0.26, solid: true, sort: 5.55 + 7.55 });
    addProp({ kind: 'dh_crate', wx: 5.45, wy: 8.45, r: 0.26, solid: true, sort: 5.45 + 8.45 });
    addProp({ kind: 'dh_attictrunk', wx: Z6_TRUNK_X, wy: Z6_TRUNK_Y, r: 0.28, solid: true, sort: Z6_TRUNK_X + Z6_TRUNK_Y });

    addProp({ kind: 'dh_bed', wx: 4.55, wy: 3.45, r: 0.34, solid: true, sort: 4.55 + 3.45 });
    addProp({ kind: 'dh_crate', wx: 3.55, wy: 4.55, r: 0.22, solid: true, sort: 3.55 + 4.55 });
    addProp({ kind: 'dh_cobweb', wx: 3.35, wy: 2.45, r: 0.08, solid: false, sort: 3.35 + 2.45 });

    addProp({ kind: 'dh_bed', wx: 10.15, wy: 2.55, r: 0.28, solid: true, sort: 10.15 + 2.55 });
    addProp({ kind: 'dh_bed', wx: 13.15, wy: 2.55, r: 0.28, solid: true, sort: 13.15 + 2.55 });
    addProp({ kind: 'dh_toychest', wx: 9.55, wy: 4.55, r: 0.24, solid: true, sort: 9.55 + 4.55 });
    addProp({ kind: 'dh_hugskeletons', wx: 11.65, wy: 4.85, r: 0.28, solid: false, sort: 11.65 + 4.85 });
    addProp({ kind: 'dh_dollhouse', wx: Z6_DOLLHOUSE_X, wy: Z6_DOLLHOUSE_Y, r: 0.32, solid: true, sort: Z6_DOLLHOUSE_X + Z6_DOLLHOUSE_Y });
    addProp({ kind: 'dh_padlockdoor', wx: Z6_CHILDREN_DOOR_X, wy: Z6_CHILDREN_DOOR_Y, r: 0.12, solid: false, sort: Z6_CHILDREN_DOOR_X + Z6_CHILDREN_DOOR_Y });

    npcs = [
      { kind: 'rose', wx: Z6_ROSE_X, wy: Z6_ROSE_Y, sort: Z6_ROSE_X + Z6_ROSE_Y, ghost: true },
      { kind: 'thorn', wx: Z6_THORN_X, wy: Z6_THORN_Y, sort: Z6_THORN_X + Z6_THORN_Y, ghost: true }
    ];
    npcs.forEach(n => obstacles.push({ wx: n.wx, wy: n.wy, r: 0.22 }));

    const lights = [
      { wx: 10.55, wy: 9.55, flicker: 8 },
      { wx: 4.55, wy: 8.55, flicker: 12 },
      { wx: 4.55, wy: 3.55, flicker: 5 },
      { wx: 11.55, wy: 3.55, flicker: 14 },
      { wx: 12.15, wy: 15.15, flicker: 7 }
    ];
    lights.forEach(l => {
      const lamp = { kind: 'lantern', wx: l.wx, wy: l.wy, r: 0.04, solid: false, flicker: l.flicker, sort: l.wx + l.wy };
      lanterns.push(lamp);
    });
    syncChildrenRoomGeometry();
    syncDungeonSecretGeometry();
  }

  function cultLeaderSecretOpen() {
    return !!storyFlags.cultLeaderSecretDiscovered;
  }

  function prisonSecretOpen() {
    return !!storyFlags.prisonSecretDiscovered;
  }

  function portcullisOpen() {
    return !!storyFlags.portcullisRaised;
  }

  function isCultLeaderRoomTile(c, r) {
    return (c >= 14 && c <= 18 && r >= 19 && r <= 22) || (c === 13 && (r === 20 || r === 21));
  }

  function isPrisonSecretTile(c, r) {
    return c === 6 && (r === 10 || r === 11);
  }

  function isPortcullisTile(c, r) {
    return r === 10 && c >= 9 && c <= 12;
  }

  let pitHurtCool = 0;

  function tickDungeonHazards() {
    if (!player || player.downed) return;
    if (pitHurtCool > 0) pitHurtCool--;
    if (!isDeathHouseDungeon1()) return;
    const c = Math.floor(player.wx);
    const r = Math.floor(player.wy);
    if (tiles[r] && tiles[r][c] === 6 && pitHurtCool <= 0) {
      hurtPlayer(2, 0, 0.08);
      pitHurtCool = 50;
      banner = { text: 'The cracked floor gives way—iron spikes rake upward! Inspect [E] the warning marks before crossing.', life: 150 };
    }
  }

  function hideEscapePrompt() {
    const prompt = document.getElementById('ch1EscapePrompt');
    if (prompt) prompt.hidden = true;
  }

  function launchDeathHouseEscape() {
    hideEscapePrompt();
    if (global.Ravenloft && Ravenloft.enterCutscene) {
      Ravenloft.enterCutscene({ from: 'boss' });
    }
  }

  function cancelEscapeAuto() {
    hideEscapePrompt();
    banner = {
      text: 'You remain in the dungeon. Inspect the altar when you are ready to escape Death House and complete Chapter 1.',
      life: 220
    };
  }

  function showEscapePrompt() {
    const prompt = document.getElementById('ch1EscapePrompt');
    const text = document.getElementById('ch1EscapeText');
    if (!prompt) return;
    if (text) {
      text.textContent = 'Death House is cleared. Stay in the dungeon, or escape and complete Chapter 1.';
    }
    prompt.hidden = false;
  }

  function applyCutsceneRewards() {
    setFlag('deathwishGifted', true);
    setFlag('ch1Cleared', true);
    setFlag('deathHouseCleared', true);
    addItem('Deathwish');
  }

  function onLorghothDefeated() {
    if (storyFlags.lorghothDefeated) {
      showEscapePrompt();
      return;
    }
    setFlag('lorghothDefeated', true);
    setFlag('deathHouseCleared', true);
    addItem('Heart of the Mound');
    addItem('Death House Cleared');
    grantXp(80);
    banner = { text: 'Death House Cleared! Lorghoth the Decayer collapses into roots and grave-soil. +80 XP.', life: 260 };
    showEscapePrompt();
  }

  function awakenLorghoth() {
    setFlag('inspectedRitualAltar', true);
    if (storyFlags.lorghothDefeated) {
      banner = { text: 'The bloodstained altar is quiet. The mound is dead, and the chanting apparitions are gone.', life: 160 };
      showEscapePrompt();
      return;
    }
    if (!storyFlags.lorghothAwakened) {
      setFlag('lorghothAwakened', true);
      enemies.push(makeEnemy('lorghoth', Z8_LORGHOTH_X, Z8_LORGHOTH_Y, 1.15));
      banner = { text: '"He is the Ancient. He is the Land. One must die!" You refuse the sacrifice. Lorghoth the Decayer rises from the black water!', life: 240 };
      return;
    }
    banner = { text: 'The altar still demands a life. Lorghoth the Decayer is already awake.', life: 150 };
  }

  function triggerShrineShadows() {
    setFlag('inspectedDarklordShrine', true);
    if (!storyFlags.shrineShadowsTriggered) {
      setFlag('shrineShadowsTriggered', true);
      addItem('Darklord Shrine Clue');
      grantXp(25);
      enemies.push(makeEnemy('shadow', 3.35, 21.15, 0.7));
      enemies.push(makeEnemy('shadow', 5.25, 21.35, 0.7));
      banner = { text: 'The crystal orb flares. Shadows peel off the shrine walls and strike! Darklord Shrine Clue added. +25 XP.', life: 220 };
      return;
    }
    banner = { text: 'Strahd\'s statue still holds the cloudy orb. The shrine clue is already in your pack.', life: 150 };
  }

  function inspectCrypts() {
    setFlag('inspectedFamilyCrypts', true);
    if (inventory.indexOf('Durst Crypt Rubbing') < 0) {
      addItem('Durst Crypt Rubbing');
      grantXp(20);
      banner = { text: 'The slabs name Walter, Gustav, Elisabeth, Rose, and Thorn. One niche is empty. Durst Crypt Rubbing added. +20 XP.', life: 210 };
      return;
    }
    banner = { text: 'The Durst crypts remain cold. The empty niche still waits.', life: 140 };
  }

  function inspectCultNotes() {
    setFlag('inspectedCultInitiates', true);
    if (inventory.indexOf('Cult Initiate Notes') < 0) {
      addItem('Cult Initiate Notes');
      grantXp(15);
      banner = { text: 'Damp cult notes mention the well, the Darklord\'s orb, and a mound that drinks names. +15 XP.', life: 190 };
      return;
    }
    banner = { text: 'The initiate notes are already in your pack.', life: 130 };
  }

  function inspectReliquary() {
    setFlag('inspectedReliquary', true);
    if (inventory.indexOf('Reliquary Rubbing') < 0) {
      addItem('Reliquary Rubbing');
      grantXp(20);
      banner = { text: 'A mummified goblin hand and a silvered skull sit in the niches. Reliquary Rubbing added. +20 XP.', life: 200 };
      return;
    }
    banner = { text: 'The reliquary niches are already recorded in your notes.', life: 130 };
  }

  function discoverCultLeaderSecret() {
    if (cultLeaderSecretOpen()) return;
    setFlag('cultLeaderSecretDiscovered', true);
    syncCultLeaderSecretGeometry();
    grantXp(35);
    banner = { text: 'A hairline seam in the dungeon wall yields—the cult leaders\' quarters open! +35 XP.', life: 200 };
  }

  function lootCultFootlocker() {
    if (!cultLeaderSecretOpen()) return;
    if (storyFlags.lootedCultFootlocker) {
      banner = { text: 'The cult footlocker is empty. The cloak, potion, and journal are already in your pack.', life: 140 };
      return;
    }
    setFlag('lootedCultFootlocker', true);
    addItem('Cloak of Protection');
    addItem('Potion of Greater Healing');
    addItem('Durst Cult Journal');
    grantXp(25);
    banner = { text: 'The footlocker yields a Cloak of Protection, a Potion of Greater Healing, the Durst Cult Journal, and 25 XP.', life: 220 };
  }

  function discoverPrisonSecret() {
    if (prisonSecretOpen()) return;
    setFlag('prisonSecretDiscovered', true);
    syncPrisonSecretGeometry();
    grantXp(25);
    banner = { text: 'A hidden door in the prison wall scrapes open—a shortcut into the flooded chamber! +25 XP.', life: 200 };
  }

  function raisePortcullis() {
    setFlag('inspectedPortcullis', true);
    if (portcullisOpen()) {
      banner = { text: 'The iron portcullis is raised. The flooded ritual chamber lies beyond.', life: 140 };
      return;
    }
    setFlag('portcullisRaised', true);
    syncPortcullisGeometry();
    banner = { text: 'The raised wheel turns. The iron portcullis climbs with a dramatic clank!', life: 190 };
  }

  function syncCultLeaderSecretGeometry() {
    if (!isDeathHouseDungeon1() || !tiles.length) return;
    const open = cultLeaderSecretOpen();
    paintTiles(14, 19, 18, 22, open ? 3 : 4);
    paintTiles(13, 20, 13, 21, open ? 3 : 4);
    props = props.filter(p => {
      if (p.kind === 'dh_cultfootlocker' || p.kind === 'dh_cultrobes') return open;
      if (p.kind === 'iwall' && isCultLeaderRoomTile(Math.floor(p.wx), Math.floor(p.wy))) return !open;
      return true;
    });
    if (open) {
      if (!props.some(p => p.kind === 'dh_cultfootlocker')) {
        addDeathHouseProp({ kind: 'dh_cultfootlocker', wx: Z7_FOOTLOCKER_X, wy: Z7_FOOTLOCKER_Y, r: 0.28, solid: true, sort: Z7_FOOTLOCKER_X + Z7_FOOTLOCKER_Y });
        addDeathHouseProp({ kind: 'dh_cultrobes', wx: 15.35, wy: 21.35, r: 0.18, solid: true, sort: 15.35 + 21.35 });
      }
    } else {
      for (let r = 19; r <= 22; r++) {
        for (let c = 13; c <= 18; c++) {
          if (c === 13 && r !== 20 && r !== 21) continue;
          if (props.some(p => p.kind === 'iwall' && Math.floor(p.wx) === c && Math.floor(p.wy) === r)) continue;
          addDeathHouseProp({
            kind: 'iwall',
            wx: c + 0.5,
            wy: r + 0.5,
            solid: false,
            sort: c + r + 0.15
          });
        }
      }
    }
    rebuildDeathHouseObstacles();
  }

  function syncPrisonSecretGeometry() {
    if (!isDeathHouseDungeon2() || !tiles.length) return;
    const open = prisonSecretOpen();
    paintTiles(6, 10, 6, 11, open ? 5 : 4);
    props = props.filter(p => {
      if (p.kind === 'iwall' && isPrisonSecretTile(Math.floor(p.wx), Math.floor(p.wy))) return !open;
      return true;
    });
    if (!open) {
      for (let r = 10; r <= 11; r++) {
        for (let c = 6; c <= 6; c++) {
          if (props.some(p => p.kind === 'iwall' && Math.floor(p.wx) === c && Math.floor(p.wy) === r)) continue;
          addDeathHouseProp({
            kind: 'iwall',
            wx: c + 0.5,
            wy: r + 0.5,
            solid: false,
            sort: c + r + 0.15
          });
        }
      }
    }
    rebuildDeathHouseObstacles();
  }

  function syncPortcullisGeometry() {
    if (!isDeathHouseDungeon2() || !tiles.length) return;
    const open = portcullisOpen();
    paintTiles(9, 10, 12, 10, open ? 5 : 4);
    props = props.filter(p => {
      if (p.kind === 'dh_portcullis') return true;
      if (p.kind === 'iwall' && isPortcullisTile(Math.floor(p.wx), Math.floor(p.wy))) return !open;
      return true;
    });
    if (!open) {
      for (let c = 9; c <= 12; c++) {
        if (props.some(p => p.kind === 'iwall' && Math.floor(p.wx) === c && Math.floor(p.wy) === 10)) continue;
        addDeathHouseProp({
          kind: 'iwall',
          wx: c + 0.5,
          wy: 10.5,
          solid: false,
          sort: c + 10 + 0.15
        });
      }
    }
    rebuildDeathHouseObstacles();
  }

  function addDungeonWalls() {
    for (let r = 0; r < MAP_H; r++) {
      for (let c = 0; c < MAP_W; c++) {
        if (tiles[r][c] !== 4) continue;
        props.push({
          kind: 'iwall',
          wx: c + 0.5,
          wy: r + 0.5,
          solid: false,
          sort: c + r + 0.15
        });
      }
    }
  }

  function addDungeonLights(lights) {
    lights.forEach(l => {
      lanterns.push({ kind: 'lantern', wx: l.wx, wy: l.wy, r: 0.04, solid: false, flicker: l.flicker, sort: l.wx + l.wy });
      props.push({ kind: l.brazier ? 'dh_brazier' : 'dh_torch', wx: l.wx, wy: l.wy, r: 0.08, solid: false, flicker: l.flicker, sort: l.wx + l.wy });
    });
  }

  function buildDeathHouseDungeon1() {
    setMapSize(22, 24);
    tiles = [];
    pathSet = {};
    obstacles = [];
    props = [];
    lanterns = [];
    npcs = [];

    for (let r = 0; r < MAP_H; r++) {
      tiles[r] = [];
      for (let c = 0; c < MAP_W; c++) tiles[r][c] = 0;
    }

    paintTiles(1, 1, 20, 22, 4);
    paintTiles(3, 2, 6, 5, 3);
    paintTiles(7, 3, 7, 4, 3);
    paintTiles(8, 2, 18, 5, 3);
    paintTiles(4, 6, 5, 6, 3);
    paintTiles(3, 7, 7, 10, 3);
    paintTiles(8, 8, 8, 9, 3);
    paintTiles(9, 7, 14, 10, 3);
    paintTiles(4, 11, 5, 11, 3);
    paintTiles(4, 12, 6, 14, 3);
    paintTiles(5, 13, 5, 13, 6);
    paintTiles(5, 15, 6, 15, 3);
    paintTiles(2, 16, 4, 18, 3);
    paintTiles(5, 16, 5, 17, 3);
    paintTiles(6, 16, 10, 18, 3);
    paintTiles(11, 16, 11, 17, 3);
    paintTiles(12, 16, 14, 17, 3);
    paintTiles(15, 16, 15, 17, 3);
    paintTiles(16, 16, 19, 18, 3);
    paintTiles(3, 19, 4, 19, 3);
    paintTiles(2, 20, 6, 22, 3);
    paintTiles(7, 20, 7, 21, 3);
    paintTiles(8, 19, 12, 22, 3);

    function addProp(p) {
      props.push(p);
      if (p.solid) obstacles.push({ wx: p.wx, wy: p.wy, r: p.r || 0.34 });
    }

    addDungeonWalls();
    addProp({ kind: 'dh_dungeonstair', wx: Z7_ATTIC_STAIR_X, wy: Z7_ATTIC_STAIR_Y, r: 0.52, solid: true, sort: Z7_ATTIC_STAIR_X + Z7_ATTIC_STAIR_Y, badge: '▲ ATTIC', dir: 'up' });
    addProp({ kind: 'dh_crypt', wx: 9.35, wy: 2.55, r: 0.22, solid: true, sort: 9.35 + 2.55, label: 'WALTER' });
    addProp({ kind: 'dh_crypt', wx: 11.15, wy: 2.55, r: 0.22, solid: true, sort: 11.15 + 2.55, label: 'GUSTAV' });
    addProp({ kind: 'dh_crypt', wx: 12.95, wy: 2.55, r: 0.22, solid: true, sort: 12.95 + 2.55, label: 'ELISABETH' });
    addProp({ kind: 'dh_crypt', wx: 14.75, wy: 2.55, r: 0.22, solid: true, sort: 14.75 + 2.55, label: 'ROSE' });
    addProp({ kind: 'dh_crypt', wx: 16.55, wy: 2.55, r: 0.22, solid: true, sort: 16.55 + 2.55, label: 'THORN' });
    addProp({ kind: 'dh_crypt', wx: 17.85, wy: 4.35, r: 0.22, solid: true, sort: 17.85 + 4.35, label: 'EMPTY' });
    addProp({ kind: 'dh_bunk', wx: 3.55, wy: 7.55, r: 0.28, solid: true, sort: 3.55 + 7.55 });
    addProp({ kind: 'dh_bunk', wx: 3.55, wy: 9.35, r: 0.28, solid: true, sort: 3.55 + 9.35 });
    addProp({ kind: 'dh_cultnotes', wx: 6.35, wy: 8.45, r: 0.14, solid: false, sort: 6.35 + 8.45 });
    addProp({ kind: 'dh_well', wx: Z7_WELL_X, wy: Z7_WELL_Y, r: 0.42, solid: true, sort: Z7_WELL_X + Z7_WELL_Y });
    addProp({ kind: 'dh_bunk', wx: 13.25, wy: 7.55, r: 0.28, solid: true, sort: 13.25 + 7.55 });
    addProp({ kind: 'dh_cultrobes', wx: 10.15, wy: 9.45, r: 0.16, solid: true, sort: 10.15 + 9.45 });
    addProp({ kind: 'dh_pitmark', wx: Z7_PIT_X, wy: Z7_PIT_Y, r: 0.1, solid: false, sort: Z7_PIT_X + Z7_PIT_Y });
    addProp({ kind: 'dh_bonetable', wx: 8.15, wy: 17.15, r: 0.42, solid: true, sort: 8.15 + 17.15 });
    addProp({ kind: 'dh_meathook', wx: 12.45, wy: 16.35, r: 0.12, solid: false, sort: 12.45 + 16.35 });
    addProp({ kind: 'dh_meathook', wx: 13.55, wy: 16.35, r: 0.12, solid: false, sort: 13.55 + 16.35 });
    addProp({ kind: 'dh_bones', wx: 17.45, wy: 17.35, r: 0.16, solid: false, sort: 17.45 + 17.35 });
    addProp({ kind: 'dh_dungeonstair', wx: Z7_RITUAL_STAIR_X, wy: Z7_RITUAL_STAIR_Y, r: 0.52, solid: true, sort: Z7_RITUAL_STAIR_X + Z7_RITUAL_STAIR_Y, badge: '▼ RITUAL CHAMBER', dir: 'down' });
    addProp({ kind: 'dh_strahdstatue', wx: Z7_SHRINE_X, wy: Z7_SHRINE_Y, r: 0.38, solid: true, sort: Z7_SHRINE_X + Z7_SHRINE_Y });
    addProp({ kind: 'dh_cultsecretdoor', wx: Z7_SECRET_DOOR_X, wy: Z7_SECRET_DOOR_Y, r: 0.12, solid: false, sort: Z7_SECRET_DOOR_X + Z7_SECRET_DOOR_Y });
    addDungeonLights([
      { wx: 4.55, wy: 3.55, flicker: 6 },
      { wx: 12.55, wy: 3.55, flicker: 11, brazier: true },
      { wx: 5.15, wy: 8.55, flicker: 8 },
      { wx: 11.45, wy: 8.55, flicker: 14, brazier: true },
      { wx: 5.15, wy: 13.15, flicker: 4 },
      { wx: 8.15, wy: 17.15, flicker: 9, brazier: true },
      { wx: 3.15, wy: 17.15, flicker: 12 },
      { wx: 17.45, wy: 17.15, flicker: 7 },
      { wx: 4.15, wy: 21.15, flicker: 5, brazier: true },
      { wx: 10.15, wy: 20.55, flicker: 16 }
    ]);
    rebuildDeathHouseObstacles();
    syncCultLeaderSecretGeometry();
  }

  function buildDeathHouseDungeon2() {
    setMapSize(22, 20);
    tiles = [];
    pathSet = {};
    obstacles = [];
    props = [];
    lanterns = [];
    npcs = [];

    for (let r = 0; r < MAP_H; r++) {
      tiles[r] = [];
      for (let c = 0; c < MAP_W; c++) tiles[r][c] = 0;
    }

    paintTiles(1, 1, 20, 18, 4);
    paintTiles(8, 2, 13, 6, 3);
    paintTiles(10, 7, 11, 7, 3);
    paintTiles(8, 8, 13, 9, 3);
    paintTiles(2, 3, 5, 11, 3);
    paintTiles(6, 4, 6, 5, 3);
    paintTiles(7, 4, 7, 5, 3);
    paintTiles(3, 11, 18, 17, 5);
    paintTiles(9, 13, 13, 15, 3);

    function addProp(p) {
      props.push(p);
      if (p.solid) obstacles.push({ wx: p.wx, wy: p.wy, r: p.r || 0.34 });
    }

    addDungeonWalls();
    addProp({ kind: 'dh_dungeonstair', wx: Z8_STAIR_X, wy: Z8_STAIR_Y, r: 0.52, solid: true, sort: Z8_STAIR_X + Z8_STAIR_Y, badge: '▲ UPPER DUNGEON', dir: 'up' });
    addProp({ kind: 'dh_relic', wx: 8.55, wy: 2.55, r: 0.16, solid: true, sort: 8.55 + 2.55, relic: 'hand' });
    addProp({ kind: 'dh_relic', wx: 12.55, wy: 2.55, r: 0.16, solid: true, sort: 12.55 + 2.55, relic: 'skull' });
    addProp({ kind: 'dh_chains', wx: 2.55, wy: 4.55, r: 0.12, solid: false, sort: 2.55 + 4.55 });
    addProp({ kind: 'dh_chains', wx: 2.55, wy: 7.15, r: 0.12, solid: false, sort: 2.55 + 7.15 });
    addProp({ kind: 'dh_chains', wx: 2.55, wy: 9.55, r: 0.12, solid: false, sort: 2.55 + 9.55 });
    addProp({ kind: 'dh_prisonsecretdoor', wx: Z8_SECRET_DOOR_X, wy: Z8_SECRET_DOOR_Y, r: 0.12, solid: false, sort: Z8_SECRET_DOOR_X + Z8_SECRET_DOOR_Y });
    addProp({ kind: 'dh_portcullis', wx: Z8_PORTCULLIS_X, wy: Z8_PORTCULLIS_Y, r: 0.12, solid: false, sort: Z8_PORTCULLIS_X + Z8_PORTCULLIS_Y });
    addProp({ kind: 'dh_wheel', wx: 12.45, wy: 8.45, r: 0.22, solid: true, sort: 12.45 + 8.45 });
    addProp({ kind: 'dh_altar', wx: Z8_ALTAR_X, wy: Z8_ALTAR_Y, r: 0.34, solid: true, sort: Z8_ALTAR_X + Z8_ALTAR_Y });
    npcs = [
      { kind: 'cultist', wx: 3.55, wy: 12.35, sort: 3.55 + 12.35, ghost: true },
      { kind: 'cultist', wx: 3.55, wy: 15.85, sort: 3.55 + 15.85, ghost: true },
      { kind: 'cultist', wx: 6.45, wy: 11.45, sort: 6.45 + 11.45, ghost: true },
      { kind: 'cultist', wx: 15.55, wy: 11.45, sort: 15.55 + 11.45, ghost: true },
      { kind: 'cultist', wx: 17.45, wy: 12.45, sort: 17.45 + 12.45, ghost: true },
      { kind: 'cultist', wx: 17.45, wy: 15.75, sort: 17.45 + 15.75, ghost: true },
      { kind: 'cultist', wx: 6.55, wy: 16.75, sort: 6.55 + 16.75, ghost: true },
      { kind: 'cultist', wx: 15.45, wy: 16.75, sort: 15.45 + 16.75, ghost: true }
    ];
    addDungeonLights([
      { wx: 10.45, wy: 3.55, flicker: 6 },
      { wx: 4.15, wy: 6.55, flicker: 11 },
      { wx: 10.45, wy: 8.55, flicker: 8, brazier: true },
      { wx: 11.15, wy: 13.55, flicker: 4, brazier: true },
      { wx: 5.55, wy: 15.55, flicker: 13 },
      { wx: 16.55, wy: 15.55, flicker: 9 }
    ]);
    rebuildDeathHouseObstacles();
    syncPrisonSecretGeometry();
    syncPortcullisGeometry();
  }

  function deathHouseDungeon1RoomLabel() {
    if (!player) return 'Death House · Dungeon';
    const c = Math.floor(player.wx);
    const r = Math.floor(player.wy);
    if (r <= 5 && c <= 6) return 'Death House · 22 Dungeon Access';
    if (r <= 5) return 'Death House · 23 Family Crypts';
    if (r <= 10 && c <= 7) return 'Death House · 24 Cult Initiates\' Quarters';
    if (r <= 10) return 'Death House · 25 Well & Cultists\' Quarters';
    if (r <= 15) return 'Death House · 26 Spiked Pit Corridor';
    if (c <= 4 && r <= 18) return 'Death House · 30 Stairs Down';
    if (c <= 10 && r <= 18) return 'Death House · 27 Dining Hall';
    if (c <= 14 && r <= 18) return 'Death House · 28 Larder';
    if (r <= 18) return 'Death House · 29 Ghouls\' Den';
    if (c <= 6) return 'Death House · 31 Darklord\'s Shrine';
    if (c <= 12) return 'Death House · 33 Cult Leaders\' Den';
    return cultLeaderSecretOpen() ? 'Death House · 34 Cult Leaders\' Quarters' : 'Death House · 33 Cult Leaders\' Den';
  }

  function deathHouseDungeon2RoomLabel() {
    if (!player) return 'Death House · Ritual Chamber';
    const c = Math.floor(player.wx);
    const r = Math.floor(player.wy);
    if (r <= 6 && c >= 8) return 'Death House · 35 Reliquary';
    if (c <= 6 && r <= 11) return 'Death House · 36 Prison';
    if (r <= 10) return 'Death House · 37 Portcullis';
    return 'Death House · 38 Flooded Ritual Chamber';
  }

  function updateDeathHouseDungeon1Inspect() {
    if (zone !== 7 || currentZoneId !== 'death_house_dungeon_1') return;
    const secretOpen = cultLeaderSecretOpen();
    const spots = [
      { id: 'atticstair', wx: Z7_ATTIC_STAIR_X, wy: Z7_ATTIC_STAIR_Y, near: 1.55, text: 'Attic Stair — Press Inspect [E] to take stairs' },
      { id: 'access', wx: 5.55, wy: 4.55, near: 1.15, flag: 'inspectedDungeonAccess', text: 'Dungeon Access: a spiral stair climbs to the attic. Damp stone and torch smoke fill the landing.' },
      { id: 'crypts', wx: 13.15, wy: 3.55, near: 1.55, text: 'Family crypts A–F. Inspect [E] the inscribed stone slabs.' },
      { id: 'initiates', wx: 5.15, wy: 8.55, near: 1.35, text: 'Cult initiates\' quarters: rough stone bunks and damp notes. Inspect [E] to search.' },
      { id: 'well', wx: Z7_WELL_X, wy: Z7_WELL_Y, near: 1.3, flag: 'inspectedCultWell', text: 'A dark well drops into blackness. Cultist bunks and discarded robes ring the shaft.' },
      { id: 'pit', wx: Z7_PIT_X, wy: Z7_PIT_Y, near: 1.25, flag: 'inspectedSpikedPit', text: 'Cracked floor plates hide a spiked pit. Inspect [E] for the warning, then skirt the marked tiles.' },
      { id: 'dining', wx: 8.15, wy: 17.15, near: 1.4, flag: 'inspectedDungeonDining', text: 'A bone-strewn dining hall. Something hungry still uses these tables.' },
      { id: 'larder', wx: 13.15, wy: 16.55, near: 1.25, flag: 'inspectedLarder', text: 'The larder hangs with rusted meat hooks and old chains.' },
      { id: 'ghouls', wx: 17.45, wy: 17.15, near: 1.35, flag: 'inspectedGhoulsDen', text: 'The ghouls\' den is a nest of gnawed bones. Inspect [E] to steel yourself.' },
      { id: 'ritualstair', wx: Z7_RITUAL_STAIR_X, wy: Z7_RITUAL_STAIR_Y, near: 1.45, text: 'Ritual Stair — Press Inspect [E] to take stairs' },
      { id: 'shrine', wx: Z7_SHRINE_X, wy: Z7_SHRINE_Y, near: 1.35, text: 'A statue of Strahd von Zarovich holds a glowing crystal orb. Inspect [E] to look closer.' },
      { id: 'leaders', wx: 10.15, wy: 20.55, near: 1.35, flag: 'inspectedCultLeadersDen', text: 'The cult leaders\' den. Gustav and Elisabeth Durst wait here as ghasts.' },
      secretOpen
        ? { id: 'footlocker', wx: Z7_FOOTLOCKER_X, wy: Z7_FOOTLOCKER_Y, near: 1.25, text: storyFlags.lootedCultFootlocker
          ? 'The cult footlocker is empty.'
          : 'A cult footlocker. Inspect [E] to open it.' }
        : { id: 'cult-find', wx: Z7_SECRET_DOOR_X, wy: Z7_SECRET_DOOR_Y, near: 1.25, text: 'The dungeon wall looks ordinary, but a hairline seam runs behind the stone. Inspect [E].' }
    ];

    let best = null;
    let bestDist = 99;
    spots.forEach(spot => {
      const dist = Math.hypot(player.wx - spot.wx, player.wy - spot.wy);
      if (dist >= spot.near) return;
      const stairSpot = spot.id === 'atticstair' || spot.id === 'ritualstair';
      const bestIsStair = best && (best.id === 'atticstair' || best.id === 'ritualstair');
      if (!best || (stairSpot && !bestIsStair) || (stairSpot === bestIsStair && dist < bestDist)) {
        best = spot;
        bestDist = dist;
      }
    });
    if (best) inspect = best.text;
    if (best && interactQueued) {
      if (best.flag) setFlag(best.flag, true);
      if (best.id === 'atticstair') openStairPrompt('dungeon');
      else if (best.id === 'ritualstair') openStairPrompt('ritual');
      else if (best.id === 'crypts') inspectCrypts();
      else if (best.id === 'initiates') inspectCultNotes();
      else if (best.id === 'shrine') triggerShrineShadows();
      else if (best.id === 'cult-find') discoverCultLeaderSecret();
      else if (best.id === 'footlocker') lootCultFootlocker();
      else if (best.id === 'pit') {
        banner = { text: 'Warning: the cracked plates conceal iron spikes. Cross carefully or take the hit.', life: 170 };
      } else {
        banner = { text: best.text, life: 140 };
      }
    }
  }

  function updateDeathHouseDungeon2Inspect() {
    if (zone !== 8 || currentZoneId !== 'death_house_dungeon_2') return;
    const secretOpen = prisonSecretOpen();
    const spots = [
      { id: 'ritualstair', wx: Z8_STAIR_X, wy: Z8_STAIR_Y, near: 1.55, text: 'Upper Dungeon Stair — Press Inspect [E] to take stairs' },
      { id: 'reliquary', wx: 8.55, wy: 2.75, near: 1.25, text: 'Reliquary niches hold a mummified goblin hand and a silvered skull. Inspect [E] to study them.' },
      { id: 'prison', wx: 4.15, wy: 7.15, near: 1.4, flag: 'inspectedPrison', text: 'Shackled cells line the west wing. The iron is cold and recently used.' },
      secretOpen
        ? { id: 'prison-open', wx: Z8_SECRET_DOOR_X, wy: Z8_SECRET_DOOR_Y, near: 1.25, text: 'The prison secret door stands open toward the flooded chamber.' }
        : { id: 'prison-find', wx: Z8_SECRET_DOOR_X, wy: Z8_SECRET_DOOR_Y, near: 1.25, text: 'The prison wall looks ordinary, but a hairline seam runs behind the stone. Inspect [E].' },
      { id: 'portcullis', wx: Z8_PORTCULLIS_X, wy: 9.35, near: 1.4, text: portcullisOpen()
        ? 'The iron portcullis is raised. Inspect [E] to pass the wheel.'
        : 'An iron portcullis bars the flooded chamber. Inspect [E] to turn the raised wheel.' },
      { id: 'altar', wx: Z8_ALTAR_X, wy: Z8_ALTAR_Y, near: 1.4, text: storyFlags.lorghothDefeated
        ? 'The bloodstained altar is silent. Inspect [E] to escape Death House and complete Chapter 1, or stay in the dungeon.'
        : 'A bloodstained altar on a raised octagonal dais. Cultist apparitions chant: "One must die!" Inspect [E].' },
      { id: 'chant', wx: 11.15, wy: 15.55, near: 1.6, text: storyFlags.deathHouseCleared
        ? 'The flooded chamber is still. Inspect [E] to escape Death House and complete Chapter 1, or stay in the dungeon.'
        : '"He is the Ancient. He is the Land. One must die!"' }
    ];

    let best = null;
    let bestDist = 99;
    spots.forEach(spot => {
      const dist = Math.hypot(player.wx - spot.wx, player.wy - spot.wy);
      if (dist < spot.near && dist < bestDist) {
        best = spot;
        bestDist = dist;
      }
    });
    if (best) inspect = best.text;
    if (best && interactQueued) {
      if (best.flag) setFlag(best.flag, true);
      if (best.id === 'ritualstair') openStairPrompt('ritual');
      else if (best.id === 'reliquary') inspectReliquary();
      else if (best.id === 'prison-find') discoverPrisonSecret();
      else if (best.id === 'portcullis') raisePortcullis();
      else if (best.id === 'altar') awakenLorghoth();
      else if (best.id === 'chant' && storyFlags.lorghothDefeated) showEscapePrompt();
      else banner = { text: best.text, life: 150 };
    }
  }

  function drawDungeonProp(p, x, y) {
    if (p.kind === 'dh_torch' || p.kind === 'dh_brazier') {
      const flick = 0.6 + 0.4 * Math.sin((tick + (p.flicker || 0)) / 5);
      if (p.kind === 'dh_brazier') {
        ctx.fillStyle = '#3a342c';
        ctx.fillRect(x - 8, y - 10, 16, 10);
        ctx.fillStyle = flick > 0.8 ? '#ffe08a' : '#e07030';
        ctx.fillRect(x - 5, y - 18, 10, 8);
      } else {
        ctx.fillStyle = '#4a4034';
        ctx.fillRect(x - 2, y - 22, 4, 16);
        ctx.fillStyle = flick > 0.8 ? '#ffe08a' : '#e07030';
        ctx.fillRect(x - 3, y - 28, 6, 8);
      }
      return true;
    }
    if (p.kind === 'dh_crypt') {
      ctx.fillStyle = '#4a463c';
      ctx.fillRect(x - 12, y - 16, 24, 16);
      ctx.fillStyle = '#6a665c';
      ctx.fillRect(x - 12, y - 20, 24, 5);
      ctx.fillStyle = '#d8d0c0';
      ctx.font = '7px monospace';
      ctx.fillText(p.label || 'CRYPT', x - 14, y - 8);
      return true;
    }
    if (p.kind === 'dh_bunk') {
      ctx.fillStyle = '#3a342c';
      ctx.fillRect(x - 12, y - 10, 24, 10);
      ctx.fillStyle = '#5a4030';
      ctx.fillRect(x - 10, y - 14, 20, 5);
      return true;
    }
    if (p.kind === 'dh_cultnotes') {
      ctx.fillStyle = '#c8b890';
      ctx.fillRect(x - 6, y - 6, 12, 8);
      return true;
    }
    if (p.kind === 'dh_well') {
      ctx.fillStyle = '#3a3830';
      ctx.beginPath();
      ctx.ellipse(x, y - 4, 14, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#05080a';
      ctx.beginPath();
      ctx.ellipse(x, y - 6, 9, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }
    if (p.kind === 'dh_cultrobes') {
      ctx.fillStyle = '#2a2030';
      ctx.fillRect(x - 8, y - 22, 6, 18);
      ctx.fillRect(x, y - 24, 6, 20);
      return true;
    }
    if (p.kind === 'dh_pitmark') {
      ctx.fillStyle = '#c9a227';
      ctx.font = '8px monospace';
      ctx.fillText('PIT', x - 8, y - 10);
      return true;
    }
    if (p.kind === 'dh_bonetable') {
      ctx.fillStyle = '#4a4034';
      ctx.fillRect(x - 18, y - 10, 36, 12);
      ctx.fillStyle = '#d8d0c0';
      ctx.fillRect(x - 10, y - 8, 6, 3);
      ctx.fillRect(x + 2, y - 7, 8, 3);
      return true;
    }
    if (p.kind === 'dh_meathook') {
      ctx.strokeStyle = '#8a8070';
      ctx.beginPath();
      ctx.moveTo(x, y - 28);
      ctx.lineTo(x, y - 12);
      ctx.quadraticCurveTo(x + 6, y - 8, x + 2, y - 4);
      ctx.stroke();
      return true;
    }
    if (p.kind === 'dh_bones') {
      ctx.fillStyle = '#d8d0c0';
      ctx.fillRect(x - 8, y - 4, 10, 2);
      ctx.fillRect(x - 2, y - 8, 2, 8);
      return true;
    }
    if (p.kind === 'dh_strahdstatue') {
      const flick = 0.65 + 0.35 * Math.sin((tick + 9) / 6);
      ctx.fillStyle = '#3a342c';
      ctx.fillRect(x - 8, y - 8, 16, 8);
      ctx.fillStyle = '#2a2428';
      ctx.fillRect(x - 6, y - 36, 12, 28);
      ctx.fillStyle = '#d8c8b0';
      ctx.fillRect(x - 4, y - 42, 8, 8);
      ctx.fillStyle = flick > 0.8 ? '#b8f0ff' : '#70b0d0';
      ctx.beginPath();
      ctx.arc(x + 8, y - 28, 5, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }
    if (p.kind === 'dh_cultsecretdoor' || p.kind === 'dh_prisonsecretdoor') {
      const open = p.kind === 'dh_cultsecretdoor' ? cultLeaderSecretOpen() : prisonSecretOpen();
      if (open) {
        ctx.fillStyle = '#6a6458';
        ctx.fillRect(x - 14, y - 28, 5, 28);
        ctx.fillRect(x + 9, y - 28, 5, 28);
        ctx.fillStyle = '#120c0c';
        ctx.fillRect(x - 8, y - 26, 16, 26);
      } else {
        ctx.fillStyle = '#2c2824';
        ctx.fillRect(x - 12, y - 28, 24, 28);
        ctx.strokeStyle = 'rgba(180, 190, 160, 0.35)';
        ctx.beginPath();
        ctx.moveTo(x - 2, y - 26);
        ctx.lineTo(x + 1, y - 4);
        ctx.stroke();
      }
      return true;
    }
    if (p.kind === 'dh_cultfootlocker') {
      ctx.fillStyle = storyFlags.lootedCultFootlocker ? '#3a2a1c' : '#4a3018';
      ctx.fillRect(x - 12, y - 12, 24, 12);
      ctx.strokeStyle = '#c9a227';
      ctx.strokeRect(x - 12, y - 12, 24, 12);
      return true;
    }
    if (p.kind === 'dh_relic') {
      ctx.fillStyle = '#3a3830';
      ctx.fillRect(x - 8, y - 22, 16, 22);
      ctx.fillStyle = p.relic === 'skull' ? '#d8d0c0' : '#6a5a40';
      ctx.fillRect(x - 4, y - 16, 8, 8);
      return true;
    }
    if (p.kind === 'dh_chains') {
      ctx.strokeStyle = '#8a8070';
      ctx.beginPath();
      ctx.moveTo(x, y - 24);
      ctx.lineTo(x, y - 6);
      ctx.stroke();
      ctx.strokeRect(x - 3, y - 10, 6, 5);
      return true;
    }
    if (p.kind === 'dh_portcullis') {
      ctx.strokeStyle = portcullisOpen() ? '#6a7068' : '#9aa0a8';
      ctx.lineWidth = 2;
      const top = portcullisOpen() ? y - 42 : y - 28;
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(x + i * 6, y);
        ctx.lineTo(x + i * 6, top);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(x - 20, top + 6);
      ctx.lineTo(x + 20, top + 6);
      ctx.stroke();
      return true;
    }
    if (p.kind === 'dh_wheel') {
      ctx.strokeStyle = '#8a8070';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y - 16, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 10, y - 16);
      ctx.lineTo(x + 10, y - 16);
      ctx.moveTo(x, y - 26);
      ctx.lineTo(x, y - 6);
      ctx.stroke();
      return true;
    }
    if (p.kind === 'dh_altar') {
      ctx.fillStyle = '#4a4038';
      ctx.fillRect(x - 16, y - 12, 32, 12);
      ctx.fillStyle = '#6a1820';
      ctx.fillRect(x - 12, y - 16, 24, 5);
      ctx.fillStyle = '#d8d0c0';
      ctx.fillRect(x - 3, y - 22, 6, 6);
      return true;
    }
    return false;
  }

  function updateDeathHouseAtticInspect() {
    if (zone !== 6 || currentZoneId !== 'death_house_attic') return;
    const roomOpen = childrenRoomOpen();
    const secretOpen = dungeonSecretOpen();
    const spots = [
      { id: 'hall', wx: 10.55, wy: 9.55, near: 1.35, flag: 'inspectedAtticHall', text: 'A narrow, dust-choked attic hall. Cobwebs hang from the rafters, and the secret stair drops back to the Third Floor.' },
      { id: 'atticstair', wx: Z6_ATTIC_STAIR_X, wy: Z6_ATTIC_STAIR_Y, near: 1.4, text: 'Secret Stair — Press Inspect [E] to take stairs' },
      { id: 'spare17', wx: 12.15, wy: 15.25, near: 1.35, flag: 'inspectedSpareBedroom17', text: 'A cobwebbed spare bed, dusty desk, and wardrobe. Dust motes hang in the stale air, and a floorboard creaks underfoot.' },
      { id: 'storage', wx: 4.55, wy: 8.85, near: 1.3, flag: 'inspectedAtticStorage', text: 'Attic storage: sheet-draped furniture, stacked crates, and a padlocked wooden trunk. Something stirs among the crates.' },
      { id: 'trunk', wx: Z6_TRUNK_X, wy: Z6_TRUNK_Y, near: 1.2, text: storyFlags.lootedAtticTrunk
        ? 'The attic trunk is empty. The silvered dagger and healing draught are already in your pack.'
        : 'A padlocked wooden trunk. Inspect [E] to force the rusted hasp.' },
      { id: 'spare19', wx: 4.55, wy: 3.55, near: 1.3, flag: 'inspectedSpareBedroom19', text: 'A dusty spare bed and chest sit against the west wall. The stone there feels colder than the rest of the attic.' },
      roomOpen
        ? { id: 'children-door', wx: Z6_CHILDREN_DOOR_X, wy: Z6_CHILDREN_DOOR_Y, near: 1.2, text: 'The padlock hangs open. Rose and Thorn\'s room is no longer barred.' }
        : { id: 'children-lock', wx: Z6_CHILDREN_DOOR_X, wy: 6.85, near: 1.25, text: 'A rusted padlock bars the children\'s room from the outside. Inspect [E] to pick or force it.' },
      ...(secretOpen
        ? [{ id: 'dungeonstair', wx: Z6_DUNGEON_STAIR_X, wy: Z6_DUNGEON_STAIR_Y, near: 1.55, flag: 'inspectedDungeonStair', text: 'Dungeon Stair — Press Inspect [E] to take stairs' }]
        : [{ id: 'dungeonwall', wx: 3.15, wy: 8.55, near: 1.25, text: storyFlags.metAtticRoseAndThorn
          ? 'A hairline seam runs down the west attic wall. Rose and Thorn said the monster is in the basement. Inspect [E] to search.'
          : 'The west attic wall is cold stone and old plaster. Inspect [E] to search it.' }])
    ];
    if (roomOpen) {
      spots.push(
        { id: 'children', wx: 11.55, wy: 3.55, near: 1.35, flag: 'inspectedChildrenRoom', text: 'Rose and Thorn\'s room: two small dusty beds, a toy chest, and a dollhouse of the manor. Two small skeletons lie on the floor, hugging each other. Rose and Thorn are ghosts.' },
        { id: 'skeletons', wx: 11.65, wy: 4.85, near: 1.15, text: 'Two small skeletons lie curled together on the floor, still hugging. Rose and Thorn are ghosts.' },
        { id: 'dollhouse', wx: Z6_DOLLHOUSE_X, wy: Z6_DOLLHOUSE_Y, near: 1.25, text: storyFlags.inspectedDollhouse
          ? 'The Death House dollhouse. Its tiny attic still shows the hidden stair.'
          : 'The Death House Dollhouse — an exact miniature of the manor. Inspect [E] to study it.' },
        { id: 'rose', wx: Z6_ROSE_X, wy: Z6_ROSE_Y, near: 1.2, text: 'Rose Durst\'s ghost — Press Inspect [E] to speak' },
        { id: 'thorn', wx: Z6_THORN_X, wy: Z6_THORN_Y, near: 1.2, text: 'Thorn Durst\'s ghost — Press Inspect [E] to speak' }
      );
    }

    let best = null;
    let bestDist = 99;
    spots.forEach(spot => {
      const dist = Math.hypot(player.wx - spot.wx, player.wy - spot.wy);
      if (dist >= spot.near) return;
      const stairSpot = spot.id === 'atticstair' || spot.id === 'dungeonstair';
      const bestIsStair = best && (best.id === 'atticstair' || best.id === 'dungeonstair');
      if (!best || (stairSpot && !bestIsStair) || (stairSpot === bestIsStair && dist < bestDist)) {
        best = spot;
        bestDist = dist;
      }
    });

    if (best) inspect = best.text;

    if (best && interactQueued) {
      if (best.flag) setFlag(best.flag, true);
      if (best.id === 'atticstair') {
        openStairPrompt('attic');
      } else if (best.id === 'dungeonstair') {
        openStairPrompt('dungeon');
      } else if (best.id === 'dungeonwall') {
        inspectDungeonSecretWall();
      } else if (best.id === 'children-lock') {
        unlockChildrenRoom();
      } else if (best.id === 'trunk') {
        lootAtticTrunk();
      } else if (best.id === 'dollhouse') {
        inspectDollhouse();
      } else if (best.id === 'rose' || best.id === 'thorn') {
        talkAtticChildren();
      } else {
        banner = { text: best.text, life: 130 };
      }
    }
  }


  global.Chapter1 = {
    start,
    stop,
    update,
    draw,
    queueAttack,
    queueInteract,
    queueSkill,
    handleStairKey,
    closeStairPrompt,
    get running() { return running; },
    get player() { return player; },
    get partyProgression() {
      persistActiveProgression();
      return clonePartyProgression();
    },
    get enemies() { return enemies; },
    get gatesReached() { return gatesReached; },
    get zone() { return zone; },
    get zoneId() { return currentZoneId; },
    warpToZone,
    exportState,
    applySaveState,
    syncActiveCharacter,
    applyCoopAction,
    applyCoopEnemyHit,
    applyCoopEnemies,
    applyCoopHeal,
    applyCoopZone,
    applyCoopPlayerHit,
    applyCoopXp,
    syncPartyScale,
    get remotes() { return coopRemotesInZone(); },
    get partyCount() { return coopPartyCount(); },
    get storyFlags() { return cloneFlags(storyFlags); },
    get inventory() { return inventory.slice(); },
    consumeItem,
    applyCutsceneRewards,
    hideEscapePrompt,
    launchDeathHouseEscape,
    cancelEscapeAuto,
    useInventoryItem,
    healActive,
    grantWard,
    get unlockedZones() { return unlockedZones.slice(); },
    get doorsOpen() { return doorsOpen; },
    get dialogue() { return dialogue; },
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

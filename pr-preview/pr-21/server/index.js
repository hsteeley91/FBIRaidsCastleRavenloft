'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

const PORT = Number(process.env.PORT) || 8787;
const HOST = '0.0.0.0';
const ROOT = path.resolve(__dirname, '..');
const MAX_PLAYERS = 7;
const ARENA_MAX_CONNECTIONS = 16;
const ARENA_MAX_FIGHTERS = 7;
const PARTY = ['ismark', 'hrdina', 'justinia', 'topsy', 'cliagh', 'vito', 'ireena'];
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const ARENA_TEAMS = ['crimson', 'cobalt', 'ffa', 'spectator'];
const ARENA_FORMATS = ['1v1', '2v2', '3v3', 'ffa'];
const ARENA_LEVELS = [1, 2, 3];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

const rooms = new Map();
let nextPlayerId = 1;
const TUNNEL_FILE = path.join(__dirname, 'tunnel-url.txt');
let cachedTunnelUrl = null;
let cachedTunnelMtime = 0;

function normalizePublicUrl(raw) {
  let url = String(raw || '').trim().split(/\s+/)[0] || '';
  if (!url) return null;
  url = url.replace(/\/+$/, '');
  if (/^https:\/\//i.test(url)) url = 'wss://' + url.slice(8);
  else if (/^http:\/\//i.test(url)) url = 'ws://' + url.slice(7);
  else if (!/^wss?:\/\//i.test(url)) url = 'wss://' + url.replace(/^\/+/, '');
  return url;
}

function readPublicUrl() {
  if (process.env.PUBLIC_URL) return normalizePublicUrl(process.env.PUBLIC_URL);
  try {
    const stat = fs.statSync(TUNNEL_FILE);
    if (stat.mtimeMs !== cachedTunnelMtime) {
      cachedTunnelMtime = stat.mtimeMs;
      cachedTunnelUrl = normalizePublicUrl(fs.readFileSync(TUNNEL_FILE, 'utf8'));
    }
    return cachedTunnelUrl;
  } catch (err) {
    cachedTunnelUrl = null;
    cachedTunnelMtime = 0;
    return null;
  }
}

function withPublicUrl(payload) {
  const publicUrl = readPublicUrl();
  if (publicUrl) payload.publicUrl = publicUrl;
  return payload;
}

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function sendJson(res, status, body) {
  cors(res);
  const data = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(data);
}

function safeJoin(root, reqPath) {
  const decoded = decodeURIComponent((reqPath || '/').split('?')[0]);
  const cleaned = path.normalize(decoded).replace(/^(\.\.[/\\])+/, '');
  const full = path.join(root, cleaned);
  if (!full.startsWith(root)) return null;
  return full;
}

function serveStatic(req, res) {
  let filePath = safeJoin(ROOT, req.url === '/' ? '/index.html' : req.url);
  if (!filePath) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  fs.stat(filePath, (err, stat) => {
    if (!err && stat.isDirectory()) filePath = path.join(filePath, 'index.html');
    fs.readFile(filePath, (readErr, data) => {
      if (readErr) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      cors(res);
      res.writeHead(200, {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Cache-Control': ext === '.html' || ext === '.js' ? 'no-cache' : 'public, max-age=60'
      });
      res.end(data);
    });
  });
}

function playerCount() {
  let n = 0;
  rooms.forEach(room => { n += room.players.size; });
  return n;
}

function makeRoomCode() {
  for (let attempt = 0; attempt < 40; attempt++) {
    let suffix = '';
    for (let i = 0; i < 4; i++) {
      suffix += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
    }
    const code = 'RAVEN-' + suffix;
    if (!rooms.has(code)) return code;
  }
  return 'RAVEN-' + Date.now().toString(36).slice(-4).toUpperCase();
}

function normalizeCode(raw) {
  return String(raw || '').trim().toUpperCase().replace(/\s+/g, '');
}

function normalizeChar(raw) {
  const key = String(raw || '').trim().toLowerCase();
  return PARTY.indexOf(key) >= 0 ? key : null;
}

function normalizeMode(raw) {
  return String(raw || '').trim().toLowerCase() === 'arena' ? 'arena' : 'coop';
}

function normalizeTeam(raw) {
  const key = String(raw || '').trim().toLowerCase();
  return ARENA_TEAMS.indexOf(key) >= 0 ? key : null;
}

function normalizeFormat(raw) {
  const key = String(raw || '').trim().toLowerCase();
  return ARENA_FORMATS.indexOf(key) >= 0 ? key : '1v1';
}

function normalizeLevel(raw) {
  const n = Number(raw);
  return ARENA_LEVELS.indexOf(n) >= 0 ? n : 3;
}

function maxHpForLevel(level) {
  return 12 + (Math.max(1, level || 1) - 1) * 2;
}

function isArena(room) {
  return !!(room && room.mode === 'arena');
}

function fighterCount(room) {
  let n = 0;
  room.players.forEach(p => {
    if (p.role !== 'spectator') n++;
  });
  return n;
}

function claimedChars(room) {
  const claimed = {};
  room.players.forEach(p => {
    if (isArena(room) && p.role === 'spectator') return;
    if (p.char) claimed[p.char] = p.id;
  });
  return claimed;
}

function firstUnclaimed(room, preferred) {
  const claimed = claimedChars(room);
  if (preferred && !claimed[preferred]) return preferred;
  for (let i = 0; i < PARTY.length; i++) {
    if (!claimed[PARTY[i]]) return PARTY[i];
  }
  return null;
}

function pickArenaChar(room, preferred) {
  if (room.settings && room.settings.uniqueHeroes === false) {
    return normalizeChar(preferred) || 'ismark';
  }
  return firstUnclaimed(room, normalizeChar(preferred));
}

function defaultArenaTeam(room, preferred) {
  const team = normalizeTeam(preferred);
  if (team && team !== 'spectator') return team;
  if (room.settings && room.settings.format === 'ffa') return 'ffa';
  let crimson = 0;
  let cobalt = 0;
  room.players.forEach(p => {
    if (p.role === 'spectator') return;
    if (p.team === 'crimson') crimson++;
    if (p.team === 'cobalt') cobalt++;
  });
  return crimson <= cobalt ? 'crimson' : 'cobalt';
}

function applyArenaStats(player, room) {
  const level = (room.settings && room.settings.levelPreset) || 3;
  player.level = level;
  player.maxHp = maxHpForLevel(level);
  player.hp = player.maxHp;
  player.alive = player.role !== 'spectator';
  player.charId = player.char;
}

function publicPlayer(p, room) {
  const base = {
    id: p.id,
    name: p.name,
    char: p.char,
    host: !!p.host,
    zone: p.zone || 'woods'
  };
  if (!isArena(room)) return base;
  return Object.assign(base, {
    role: p.role || 'fighter',
    team: p.team || 'ffa',
    kills: p.kills || 0,
    deaths: p.deaths || 0,
    wins: p.wins || 0,
    alive: p.alive !== false && p.role !== 'spectator',
    hp: p.hp,
    maxHp: p.maxHp,
    charId: p.charId || p.char,
    level: p.level || 3
  });
}

function roster(room) {
  return Array.from(room.players.values()).map(p => publicPlayer(p, room));
}

function publicArena(room) {
  if (!isArena(room)) return null;
  return {
    phase: room.arena.phase,
    countdown: room.arena.countdown,
    format: room.settings.format,
    levelPreset: room.settings.levelPreset,
    uniqueHeroes: room.settings.uniqueHeroes !== false,
    winner: room.arena.winner,
    winnerLabel: room.arena.winnerLabel,
    fightStartedAt: room.arena.fightStartedAt || 0,
    round: room.arena.round || 0
  };
}

function send(ws, msg) {
  if (ws && ws.readyState === 1) ws.send(JSON.stringify(msg));
}

function broadcast(room, msg, exceptId) {
  const data = JSON.stringify(msg);
  room.players.forEach(p => {
    if (exceptId && p.id === exceptId) return;
    if (p.ws && p.ws.readyState === 1) p.ws.send(data);
  });
}

function sendRoster(room) {
  const payload = {
    type: 'roster',
    room: room.code,
    hostId: room.hostId,
    mode: room.mode || 'coop',
    players: roster(room)
  };
  if (isArena(room)) {
    payload.arena = publicArena(room);
    payload.settings = room.settings;
  }
  broadcast(room, payload);
}

function sendArenaState(room) {
  if (!isArena(room)) return;
  broadcast(room, {
    type: 'arena_state',
    arena: publicArena(room),
    settings: room.settings,
    players: roster(room),
    koFeed: room.arena.koFeed.slice(-8)
  });
}

function findHost(room) {
  return room.players.get(room.hostId) || null;
}

function clearArenaTimer(room) {
  if (room && room.arena && room.arena.timer) {
    clearInterval(room.arena.timer);
    room.arena.timer = null;
  }
}

function promoteHost(room) {
  const next = room.players.values().next().value;
  if (!next) return;
  room.players.forEach(p => { p.host = false; });
  next.host = true;
  room.hostId = next.id;
  broadcast(room, {
    type: 'host_changed',
    hostId: next.id,
    name: next.name,
    char: next.char,
    players: roster(room)
  });
  sendRoster(room);
}

function leaveRoom(player) {
  if (!player || !player.room) return;
  const room = rooms.get(player.room);
  player.room = null;
  if (!room) return;
  room.players.delete(player.id);
  if (!room.players.size) {
    clearArenaTimer(room);
    rooms.delete(room.code);
    return;
  }
  broadcast(room, { type: 'peer_leave', playerId: player.id, name: player.name, char: player.char });
  if (room.hostId === player.id) promoteHost(room);
  else sendRoster(room);
  if (isArena(room) && room.arena.phase === 'fighting') checkArenaWinner(room);
}

function attachPlayer(ws) {
  const player = {
    id: 'p' + (nextPlayerId++),
    ws,
    name: 'Hunter',
    char: null,
    host: false,
    room: null,
    zone: 'woods',
    state: null,
    role: 'fighter',
    team: 'ffa',
    kills: 0,
    deaths: 0,
    wins: 0,
    alive: true,
    hp: 12,
    maxHp: 12,
    charId: null,
    level: 1
  };
  ws.player = player;
  return player;
}

function makeArenaRoom(code, hostId, msg) {
  return {
    code,
    hostId,
    mode: 'arena',
    players: new Map(),
    settings: {
      format: normalizeFormat(msg && msg.format),
      levelPreset: normalizeLevel(msg && msg.levelPreset != null ? msg.levelPreset : 3),
      uniqueHeroes: !(msg && msg.uniqueHeroes === false)
    },
    arena: {
      phase: 'lobby',
      countdown: 0,
      winner: null,
      winnerLabel: '',
      fightStartedAt: 0,
      round: 0,
      koFeed: [],
      timer: null
    }
  };
}

function handleHost(player, msg) {
  if (player.room) leaveRoom(player);
  const mode = normalizeMode(msg.mode);
  const code = makeRoomCode();
  player.name = String(msg.name || 'Hunter').slice(0, 18) || 'Hunter';
  player.host = true;
  player.room = code;
  player.zone = msg.zone || 'woods';
  player.kills = 0;
  player.deaths = 0;
  player.wins = 0;

  if (mode === 'arena') {
    const room = makeArenaRoom(code, player.id, msg);
    const wantSpectator = normalizeTeam(msg.team) === 'spectator' || msg.role === 'spectator';
    player.role = wantSpectator ? 'spectator' : 'fighter';
    player.team = wantSpectator ? 'spectator' : defaultArenaTeam(room, msg.team);
    player.char = wantSpectator ? null : (pickArenaChar(room, msg.char) || 'ismark');
    player.charId = player.char;
    applyArenaStats(player, room);
    room.players.set(player.id, player);
    rooms.set(code, room);
    send(player.ws, withPublicUrl({
      type: 'hosted',
      room: code,
      playerId: player.id,
      hostId: player.id,
      char: player.char,
      mode: 'arena',
      role: player.role,
      team: player.team,
      players: roster(room),
      arena: publicArena(room),
      settings: room.settings
    }));
    return;
  }

  const char = firstUnclaimed({ players: new Map() }, normalizeChar(msg.char)) || 'ismark';
  const room = { code, hostId: player.id, mode: 'coop', players: new Map() };
  player.char = char;
  player.role = 'fighter';
  room.players.set(player.id, player);
  rooms.set(code, room);
  send(player.ws, withPublicUrl({
    type: 'hosted',
    room: code,
    playerId: player.id,
    hostId: player.id,
    char: player.char,
    mode: 'coop',
    hostZone: player.zone || 'woods',
    players: roster(room)
  }));
}

function handleJoin(player, msg) {
  const code = normalizeCode(msg.room);
  const room = rooms.get(code);
  if (!room) {
    send(player.ws, { type: 'error', message: 'Room not found. Check the code and try again.' });
    return;
  }

  if (isArena(room)) {
    if (room.players.size >= ARENA_MAX_CONNECTIONS) {
      send(player.ws, { type: 'error', message: 'That arena is full (16/16).' });
      return;
    }
    if (player.room) leaveRoom(player);
    const wantSpectator = msg.role === 'spectator' || normalizeTeam(msg.team) === 'spectator' ||
      fighterCount(room) >= ARENA_MAX_FIGHTERS;
    player.name = String(msg.name || 'Hunter').slice(0, 18) || 'Hunter';
    player.host = false;
    player.room = code;
    player.zone = 'arena';
    player.kills = 0;
    player.deaths = 0;
    player.wins = 0;
    if (wantSpectator) {
      player.role = 'spectator';
      player.team = 'spectator';
      player.char = null;
      player.charId = null;
    } else {
      const char = pickArenaChar(room, msg.char);
      if (!char) {
        player.role = 'spectator';
        player.team = 'spectator';
        player.char = null;
        player.charId = null;
      } else {
        player.role = 'fighter';
        player.team = defaultArenaTeam(room, msg.team);
        player.char = char;
        player.charId = char;
      }
    }
    applyArenaStats(player, room);
    room.players.set(player.id, player);
    send(player.ws, withPublicUrl({
      type: 'joined',
      room: code,
      playerId: player.id,
      hostId: room.hostId,
      char: player.char,
      mode: 'arena',
      role: player.role,
      team: player.team,
      players: roster(room),
      arena: publicArena(room),
      settings: room.settings
    }));
    broadcast(room, { type: 'peer_join', player: publicPlayer(player, room) }, player.id);
    sendRoster(room);
    sendArenaState(room);
    room.players.forEach(p => {
      if (p.id !== player.id && p.state) {
        send(player.ws, Object.assign({ type: 'state', playerId: p.id }, p.state));
      }
    });
    if (room.arena.koFeed.length) {
      send(player.ws, { type: 'ko_feed', entries: room.arena.koFeed.slice(-8) });
    }
    return;
  }

  if (room.players.size >= MAX_PLAYERS) {
    send(player.ws, { type: 'error', message: 'That party is full (7/7).' });
    return;
  }
  if (player.room) leaveRoom(player);
  const char = firstUnclaimed(room, normalizeChar(msg.char));
  if (!char) {
    send(player.ws, { type: 'error', message: 'That party is full (7/7).' });
    return;
  }
  player.name = String(msg.name || 'Hunter').slice(0, 18) || 'Hunter';
  player.char = char;
  player.host = false;
  player.room = code;
  player.zone = msg.zone || 'woods';
  room.players.set(player.id, player);
  const host = findHost(room);
  send(player.ws, withPublicUrl({
    type: 'joined',
    room: code,
    playerId: player.id,
    hostId: room.hostId,
    char: player.char,
    mode: 'coop',
    hostZone: (host && ((host.state && host.state.zone) || host.zone)) || 'woods',
    players: roster(room)
  }));
  broadcast(room, { type: 'peer_join', player: publicPlayer(player, room) }, player.id);
  sendRoster(room);
  if (host && host.state) {
    send(player.ws, Object.assign({ type: 'state', playerId: host.id }, host.state));
  }
  room.players.forEach(p => {
    if (p.id !== player.id && p.state) {
      send(player.ws, Object.assign({ type: 'state', playerId: p.id }, p.state));
    }
  });
}

function handleSwitch(player, msg) {
  const room = rooms.get(player.room);
  if (!room) {
    send(player.ws, { type: 'error', message: 'Join a party before switching heroes.' });
    return;
  }
  if (isArena(room)) {
    handleArenaPick(player, { char: msg.char, team: player.team, role: player.role });
    return;
  }
  const want = normalizeChar(msg.char);
  if (!want) {
    send(player.ws, { type: 'error', message: 'Unknown character.' });
    return;
  }
  const claimed = claimedChars(room);
  if (claimed[want] && claimed[want] !== player.id) {
    send(player.ws, { type: 'error', message: 'That hero is already claimed by a teammate.' });
    send(player.ws, { type: 'switch_denied', char: player.char, requested: want });
    return;
  }
  player.char = want;
  send(player.ws, { type: 'switched', char: want });
  sendRoster(room);
}

function lobbyOpen(room) {
  return isArena(room) && (room.arena.phase === 'lobby' || room.arena.phase === 'round_over');
}

function handleArenaPick(player, msg) {
  const room = rooms.get(player.room);
  if (!isArena(room)) {
    send(player.ws, { type: 'error', message: 'Arena picks are only used in Deathmatch rooms.' });
    return;
  }
  if (!lobbyOpen(room)) {
    send(player.ws, { type: 'error', message: 'Wait until the round ends to change team or hero.' });
    return;
  }
  const wantSpectator = msg.role === 'spectator' || normalizeTeam(msg.team) === 'spectator';
  if (wantSpectator) {
    player.role = 'spectator';
    player.team = 'spectator';
    player.char = null;
    player.charId = null;
    applyArenaStats(player, room);
    send(player.ws, { type: 'arena_picked', role: player.role, team: player.team, char: player.char });
    sendRoster(room);
    sendArenaState(room);
    return;
  }
  if (player.role === 'spectator' && fighterCount(room) >= ARENA_MAX_FIGHTERS) {
    send(player.ws, { type: 'error', message: 'All 7 fighter slots are taken.' });
    return;
  }
  const wantChar = normalizeChar(msg.char) || player.char;
  if (room.settings.uniqueHeroes !== false && wantChar) {
    const claimed = claimedChars(room);
    if (claimed[wantChar] && claimed[wantChar] !== player.id) {
      send(player.ws, { type: 'error', message: 'That hero is already claimed.' });
      send(player.ws, { type: 'switch_denied', char: player.char, requested: wantChar });
      return;
    }
  }
  const char = wantChar || pickArenaChar(room, player.char);
  if (!char) {
    send(player.ws, { type: 'error', message: 'No unclaimed hero remains. Spectate or enable mirror matches.' });
    return;
  }
  player.role = 'fighter';
  player.team = defaultArenaTeam(room, msg.team || player.team);
  if (player.team === 'spectator') player.team = defaultArenaTeam(room, null);
  player.char = char;
  player.charId = char;
  applyArenaStats(player, room);
  send(player.ws, { type: 'arena_picked', role: player.role, team: player.team, char: player.char });
  send(player.ws, { type: 'switched', char: player.char });
  sendRoster(room);
  sendArenaState(room);
}

function handleArenaSettings(player, msg) {
  const room = rooms.get(player.room);
  if (!isArena(room) || room.hostId !== player.id) return;
  if (room.arena.phase === 'countdown' || room.arena.phase === 'fighting') return;
  if (msg.format) room.settings.format = normalizeFormat(msg.format);
  if (msg.levelPreset != null) room.settings.levelPreset = normalizeLevel(msg.levelPreset);
  if (msg.uniqueHeroes != null) room.settings.uniqueHeroes = !!msg.uniqueHeroes;
  room.players.forEach(p => applyArenaStats(p, room));
  sendRoster(room);
  sendArenaState(room);
}

function resetFightersForRound(room) {
  room.players.forEach(p => {
    applyArenaStats(p, room);
    if (p.role !== 'spectator') p.alive = true;
  });
}

function livingSides(room) {
  const sides = {};
  room.players.forEach(p => {
    if (p.role === 'spectator' || !p.alive) return;
    const side = p.team === 'crimson' || p.team === 'cobalt' ? p.team : ('ffa:' + p.id);
    sides[side] = (sides[side] || 0) + 1;
  });
  return sides;
}

function winnerLabel(room, winnerKey) {
  if (!winnerKey) return 'Draw';
  if (winnerKey === 'crimson') return 'Team Crimson';
  if (winnerKey === 'cobalt') return 'Team Cobalt';
  if (winnerKey.indexOf('ffa:') === 0) {
    const id = winnerKey.slice(4);
    const p = room.players.get(id);
    return p ? (p.name + ' (' + ((p.char || 'hero').replace(/^\w/, c => c.toUpperCase())) + ')') : 'Free-for-All';
  }
  return winnerKey;
}

function checkArenaWinner(room) {
  if (!isArena(room) || room.arena.phase !== 'fighting') return;
  const sides = livingSides(room);
  const keys = Object.keys(sides);
  if (keys.length > 1) return;
  clearArenaTimer(room);
  room.arena.phase = 'round_over';
  room.arena.countdown = 0;
  const winnerKey = keys[0] || null;
  room.arena.winner = winnerKey;
  room.arena.winnerLabel = winnerLabel(room, winnerKey);
  if (winnerKey) {
    room.players.forEach(p => {
      if (p.role === 'spectator') return;
      const side = p.team === 'crimson' || p.team === 'cobalt' ? p.team : ('ffa:' + p.id);
      if (side === winnerKey) p.wins = (p.wins || 0) + 1;
    });
  }
  sendRoster(room);
  sendArenaState(room);
  broadcast(room, {
    type: 'arena_round_over',
    winner: room.arena.winner,
    winnerLabel: room.arena.winnerLabel,
    players: roster(room),
    arena: publicArena(room)
  });
}

function beginFight(room) {
  clearArenaTimer(room);
  resetFightersForRound(room);
  room.arena.phase = 'fighting';
  room.arena.countdown = 0;
  room.arena.fightStartedAt = Date.now();
  room.arena.winner = null;
  room.arena.winnerLabel = '';
  sendRoster(room);
  sendArenaState(room);
  broadcast(room, { type: 'arena_fight' });
}

function startCountdown(room) {
  clearArenaTimer(room);
  resetFightersForRound(room);
  room.arena.round = (room.arena.round || 0) + 1;
  room.arena.phase = 'countdown';
  room.arena.countdown = 3;
  room.arena.winner = null;
  room.arena.winnerLabel = '';
  room.arena.koFeed = [];
  sendRoster(room);
  sendArenaState(room);
  room.arena.timer = setInterval(() => {
    if (!rooms.has(room.code)) {
      clearArenaTimer(room);
      return;
    }
    room.arena.countdown -= 1;
    if (room.arena.countdown <= 0) {
      beginFight(room);
      return;
    }
    sendArenaState(room);
  }, 1000);
}

function handleArenaStart(player) {
  const room = rooms.get(player.room);
  if (!isArena(room) || room.hostId !== player.id) return;
  if (room.arena.phase === 'countdown' || room.arena.phase === 'fighting') return;
  const fighters = [];
  room.players.forEach(p => { if (p.role !== 'spectator') fighters.push(p); });
  if (fighters.length < 1) {
    send(player.ws, { type: 'error', message: 'Need at least one fighter to start.' });
    return;
  }
  startCountdown(room);
}

function handleArenaLobby(player) {
  const room = rooms.get(player.room);
  if (!isArena(room) || room.hostId !== player.id) return;
  clearArenaTimer(room);
  room.arena.phase = 'lobby';
  room.arena.countdown = 0;
  room.arena.winner = null;
  room.arena.winnerLabel = '';
  resetFightersForRound(room);
  sendRoster(room);
  sendArenaState(room);
}

function sameTeam(a, b) {
  if (!a || !b) return false;
  if (a.team === 'ffa' || b.team === 'ffa') return false;
  if (a.team === 'spectator' || b.team === 'spectator') return false;
  return a.team && a.team === b.team;
}

function handlePvpHit(player, msg) {
  const room = rooms.get(player.room);
  if (!isArena(room) || room.arena.phase !== 'fighting') return;
  if (player.role === 'spectator' || !player.alive) return;
  const target = room.players.get(msg.targetId);
  if (!target || target.role === 'spectator' || !target.alive) return;
  if (target.id === player.id) return;
  if (sameTeam(player, target)) return;
  if (target.invulnUntil && Date.now() < target.invulnUntil) return;
  const damage = Math.max(0, Math.min(24, Number(msg.damage) || 0));
  if (damage <= 0) return;
  target.hp = Math.max(0, (target.hp == null ? target.maxHp : target.hp) - damage);
  const payload = {
    type: 'pvp_hit',
    playerId: player.id,
    attackerId: player.id,
    targetId: target.id,
    damage: damage,
    kx: Number(msg.kx) || 0,
    ky: Number(msg.ky) || 0,
    skill: String(msg.skill || 'Attack').slice(0, 32),
    hp: target.hp,
    maxHp: target.maxHp,
    name: player.name,
    char: player.char
  };
  broadcast(room, payload);
  target.invulnUntil = Date.now() + 280;
  if (target.hp <= 0) {
    applyKo(room, player, target, payload.skill);
  }
}

function applyKo(room, attacker, victim, skill) {
  if (!victim.alive) return;
  victim.alive = false;
  victim.hp = 0;
  victim.deaths = (victim.deaths || 0) + 1;
  if (attacker && attacker.id !== victim.id) attacker.kills = (attacker.kills || 0) + 1;
  const hero = kind => String(kind || 'hero').replace(/^\w/, c => c.toUpperCase());
  const text = (attacker ? attacker.name : 'The Arena') +
    (attacker && attacker.char ? ' (' + hero(attacker.char) + ')' : '') +
    ' KO\'d ' + victim.name +
    (victim.char ? ' (' + hero(victim.char) + ')' : '') +
    ' with ' + (skill || 'Attack') + '!';
  const entry = {
    text: text,
    attackerId: attacker ? attacker.id : null,
    victimId: victim.id,
    skill: skill || 'Attack',
    t: Date.now()
  };
  room.arena.koFeed.push(entry);
  if (room.arena.koFeed.length > 12) room.arena.koFeed.shift();
  broadcast(room, { type: 'pvp_ko', entry: entry, players: roster(room) });
  sendRoster(room);
  sendArenaState(room);
  checkArenaWinner(room);
}

function handlePvpHeal(player, msg) {
  const room = rooms.get(player.room);
  if (!isArena(room) || room.arena.phase !== 'fighting') return;
  if (player.role === 'spectator' || !player.alive) return;
  const amount = Math.max(0, Math.min(12, Number(msg.amount) || 0));
  const radius = Math.max(0, Math.min(4, Number(msg.radius) || 0));
  const buff = msg.buff || null;
  room.players.forEach(target => {
    if (target.role === 'spectator' || !target.alive) return;
    const self = target.id === player.id;
    const ally = sameTeam(player, target);
    if (!self && !ally) return;
    if (!self) {
      const dist = Math.hypot((target.state && target.state.wx || 0) - (msg.wx || 0), (target.state && target.state.wy || 0) - (msg.wy || 0));
      if (radius && dist > radius + 0.4) return;
    }
    target.hp = Math.min(target.maxHp, (target.hp || 0) + amount);
    send(target.ws, {
      type: 'pvp_heal',
      playerId: player.id,
      targetId: target.id,
      amount: amount,
      buff: buff,
      hp: target.hp,
      maxHp: target.maxHp
    });
  });
}

function handlePvpKo(player, msg) {
  const room = rooms.get(player.room);
  if (!isArena(room) || room.arena.phase !== 'fighting') return;
  if (player.id !== msg.victimId && player.role !== 'spectator') {
    // Victim reports their own KO; host may also confirm.
    if (room.hostId !== player.id) return;
  }
  const victim = room.players.get(msg.victimId || player.id);
  if (!victim || !victim.alive) return;
  const attacker = room.players.get(msg.attackerId) || null;
  applyKo(room, attacker, victim, msg.skill);
}

function relay(player, msg, opts) {
  const room = rooms.get(player.room);
  if (!room) return;
  const payload = Object.assign({}, msg, { playerId: player.id, char: player.char, name: player.name });
  if (opts && opts.hostOnly) {
    const host = findHost(room);
    if (host && host.id !== player.id) send(host.ws, payload);
    return;
  }
  if (opts && opts.fromHost && room.hostId !== player.id) return;
  if (opts && opts.targetId) {
    const target = room.players.get(opts.targetId);
    if (target) send(target.ws, payload);
    return;
  }
  broadcast(room, payload, player.id);
}

function onMessage(player, raw) {
  let msg;
  try {
    msg = JSON.parse(String(raw));
  } catch (err) {
    send(player.ws, { type: 'error', message: 'Bad message.' });
    return;
  }
  if (!msg || typeof msg !== 'object' || !msg.type) return;

  if (msg.type === 'host') return handleHost(player, msg);
  if (msg.type === 'join') return handleJoin(player, msg);
  if (msg.type === 'switch_char') return handleSwitch(player, msg);
  if (msg.type === 'leave') {
    leaveRoom(player);
    send(player.ws, { type: 'left' });
    return;
  }
  if (msg.type === 'ping') {
    send(player.ws, { type: 'pong', t: msg.t || Date.now() });
    return;
  }

  if (!player.room) return;
  const room = rooms.get(player.room);

  if (msg.type === 'arena_pick') return handleArenaPick(player, msg);
  if (msg.type === 'arena_settings') return handleArenaSettings(player, msg);
  if (msg.type === 'arena_start' || msg.type === 'arena_rematch') return handleArenaStart(player);
  if (msg.type === 'arena_lobby') return handleArenaLobby(player);
  if (msg.type === 'pvp_hit') return handlePvpHit(player, msg);
  if (msg.type === 'pvp_heal') return handlePvpHeal(player, msg);
  if (msg.type === 'pvp_ko') return handlePvpKo(player, msg);

  if (msg.type === 'state') {
    player.zone = msg.zone || player.zone;
    if (isArena(room)) {
      if (player.role === 'spectator') return;
      if (msg.hp != null && room.arena.phase === 'fighting') {
        // Keep server HP authoritative from pvp_hit; still relay pose.
      } else if (msg.hp != null) {
        player.hp = msg.hp;
        player.maxHp = msg.maxHp || player.maxHp;
      }
      player.state = {
        wx: msg.wx, wy: msg.wy,
        facing: msg.facing, facingX: msg.facingX, facingY: msg.facingY,
        moving: !!msg.moving, walkT: msg.walkT || 0,
        attacking: !!msg.attacking, attackT: msg.attackT || 0, attackFrame: msg.attackFrame || 0,
        hp: player.hp, maxHp: player.maxHp, level: player.level,
        downed: !player.alive, zone: 'arena',
        char: player.char, name: player.name,
        role: player.role, team: player.team, alive: !!player.alive,
        kills: player.kills, deaths: player.deaths, wins: player.wins,
        charId: player.charId
      };
      relay(player, Object.assign({ type: 'state' }, player.state));
      return;
    }
    player.state = {
      wx: msg.wx, wy: msg.wy,
      facing: msg.facing, facingX: msg.facingX, facingY: msg.facingY,
      moving: !!msg.moving, walkT: msg.walkT || 0,
      attacking: !!msg.attacking, attackT: msg.attackT || 0, attackFrame: msg.attackFrame || 0,
      hp: msg.hp, maxHp: msg.maxHp, level: msg.level,
      downed: !!msg.downed, zone: msg.zone || player.zone,
      char: player.char, name: player.name
    };
    relay(player, Object.assign({ type: 'state' }, player.state));
    return;
  }

  if (msg.type === 'enemy_hit') {
    relay(player, msg, { hostOnly: true });
    return;
  }
  if (msg.type === 'enemies_sync') {
    relay(player, msg, { fromHost: true });
    return;
  }
  if (msg.type === 'zone_change') {
    if (room && room.hostId === player.id) {
      player.zone = msg.zone || player.zone;
      relay(player, msg, { fromHost: true });
    } else {
      relay(player, msg, { hostOnly: true });
    }
    return;
  }
  if (msg.type === 'player_hit' || msg.type === 'xp') {
    relay(player, msg, { fromHost: true, targetId: msg.targetId });
    return;
  }

  if (
    msg.type === 'attack' ||
    msg.type === 'skill' ||
    msg.type === 'party_heal' ||
    msg.type === 'arena_vfx'
  ) {
    relay(player, msg);
  }
}

const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    cors(res);
    res.writeHead(204);
    res.end();
    return;
  }
  const url = (req.url || '/').split('?')[0];
  if (req.method === 'GET' && url === '/health') {
    sendJson(res, 200, withPublicUrl({ ok: true, rooms: rooms.size, players: playerCount() }));
    return;
  }
  if (req.method === 'GET') {
    serveStatic(req, res);
    return;
  }
  res.writeHead(405);
  res.end('Method not allowed');
});

const wss = new WebSocketServer({ server });

wss.on('connection', ws => {
  const player = attachPlayer(ws);
  send(ws, withPublicUrl({ type: 'hello', playerId: player.id }));
  ws.on('message', data => onMessage(player, data));
  ws.on('close', () => leaveRoom(player));
  ws.on('error', () => leaveRoom(player));
});

server.listen(PORT, HOST, () => {
  console.log('Ravenloft co-op server listening on http://' + HOST + ':' + PORT);
  console.log('Health: http://localhost:' + PORT + '/health');
  console.log('LAN play: open http://<this-pc-lan-ip>:' + PORT + '/');
  console.log('WebSocket: ws://localhost:' + PORT);
  const publicUrl = readPublicUrl();
  if (publicUrl) console.log('Public URL: ' + publicUrl);
});

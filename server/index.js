'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

const PORT = Number(process.env.PORT) || 8787;
const HOST = '0.0.0.0';
const ROOT = path.resolve(__dirname, '..');
const MAX_PLAYERS = 7;
const PARTY = ['ismark', 'hrdina', 'justinia', 'topsy', 'cliagh', 'vito', 'ireena'];
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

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

function claimedChars(room) {
  const claimed = {};
  room.players.forEach(p => {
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

function publicPlayer(p) {
  return {
    id: p.id,
    name: p.name,
    char: p.char,
    host: !!p.host,
    zone: p.zone || 'woods'
  };
}

function roster(room) {
  return Array.from(room.players.values()).map(publicPlayer);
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
  broadcast(room, {
    type: 'roster',
    room: room.code,
    hostId: room.hostId,
    players: roster(room)
  });
}

function findHost(room) {
  return room.players.get(room.hostId) || null;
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
    rooms.delete(room.code);
    return;
  }
  broadcast(room, { type: 'peer_leave', playerId: player.id, name: player.name, char: player.char });
  if (room.hostId === player.id) promoteHost(room);
  else sendRoster(room);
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
    state: null
  };
  ws.player = player;
  return player;
}

function handleHost(player, msg) {
  if (player.room) leaveRoom(player);
  const char = firstUnclaimed({ players: new Map() }, normalizeChar(msg.char)) || 'ismark';
  const code = makeRoomCode();
  const room = { code, hostId: player.id, players: new Map() };
  player.name = String(msg.name || 'Hunter').slice(0, 18) || 'Hunter';
  player.char = char;
  player.host = true;
  player.room = code;
  player.zone = msg.zone || 'woods';
  room.players.set(player.id, player);
  rooms.set(code, room);
  send(player.ws, {
    type: 'hosted',
    room: code,
    playerId: player.id,
    hostId: player.id,
    char: player.char,
    players: roster(room)
  });
}

function handleJoin(player, msg) {
  const code = normalizeCode(msg.room);
  const room = rooms.get(code);
  if (!room) {
    send(player.ws, { type: 'error', message: 'Room not found. Check the code and try again.' });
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
  send(player.ws, {
    type: 'joined',
    room: code,
    playerId: player.id,
    hostId: room.hostId,
    char: player.char,
    players: roster(room)
  });
  broadcast(room, { type: 'peer_join', player: publicPlayer(player) }, player.id);
  sendRoster(room);
  const host = findHost(room);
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

  if (msg.type === 'state') {
    player.zone = msg.zone || player.zone;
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
    const room = rooms.get(player.room);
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
    msg.type === 'party_heal'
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
    sendJson(res, 200, { ok: true, rooms: rooms.size, players: playerCount() });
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
  send(ws, { type: 'hello', playerId: player.id });
  ws.on('message', data => onMessage(player, data));
  ws.on('close', () => leaveRoom(player));
  ws.on('error', () => leaveRoom(player));
});

server.listen(PORT, HOST, () => {
  console.log('Ravenloft co-op server listening on http://' + HOST + ':' + PORT);
  console.log('Health: http://localhost:' + PORT + '/health');
  console.log('LAN play: open http://<this-pc-lan-ip>:' + PORT + '/');
  console.log('WebSocket: ws://localhost:' + PORT);
});

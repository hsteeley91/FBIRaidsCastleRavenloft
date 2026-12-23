/* Party co-op client: WebSocket rooms, gothic modal, and Chapter 1 hooks */
(function (global) {
  const PARTY = ['ismark', 'hrdina', 'justinia', 'topsy', 'cliagh', 'vito', 'ireena'];
  const NAME_KEY = 'ravenloft.coop.name';
  const URL_KEY = 'ravenloft.coop.server';
  const PAGES_INVITE = 'https://hsteeley91.github.io/FBIRaidsCastleRavenloft/';
  const STATE_HZ_MS = 55;

  let ws = null;
  let connected = false;
  let connecting = false;
  let modalOpen = false;
  let playerId = null;
  let hostId = null;
  let roomCode = '';
  let myChar = null;
  let players = [];
  let remotes = {};
  let lastStateSent = 0;
  let pendingJoinRoom = '';
  let autoJoinTried = false;
  let statusText = '';
  let lastError = '';
  let roomMode = 'coop';
  let myRole = 'fighter';
  let myTeam = 'crimson';
  let publicUrl = '';
  const LOCALHOST_HINT = 'localhost links only work on the same PC. Paste the trycloudflare.com URL for phones and friends.';
  const PHONE_CONNECT_HINT = 'On a phone or another PC, paste the host\'s invite link or trycloudflare.com URL instead of localhost.';

  function $(id) { return document.getElementById(id); }

  function isLoopbackHost(host) {
    const name = String(host || '').toLowerCase();
    return !name || name === 'localhost' || name === '127.0.0.1' || name === '::1';
  }

  function isLocalHostName() {
    const host = (global.location && global.location.hostname) || '';
    return isLoopbackHost(host) ||
      /^192\.168\./.test(host) || /^10\./.test(host) || /^172\.(1[6-9]|2\d|3[0-1])\./.test(host);
  }

  function pageIsLoopback() {
    return isLoopbackHost((global.location && global.location.hostname) || '');
  }

  function serverHost(url) {
    try {
      return new URL(normalizeServerUrl(url)).hostname;
    } catch (err) {
      return '';
    }
  }

  function isLoopbackServer(url) {
    return isLoopbackHost(serverHost(url || serverUrl()));
  }

  function httpFromWs(url) {
    return String(url || '').replace(/^ws/i, 'http');
  }

  function httpsFromWss(url) {
    return String(url || '').replace(/^wss:/i, 'https:').replace(/^ws:/i, 'http:');
  }

  function normalizeServerUrl(raw) {
    let url = String(raw || '').trim();
    if (!url) url = defaultServerUrl();
    url = url.replace(/\/+$/, '');
    if (/^https:\/\//i.test(url)) url = 'wss://' + url.slice(8);
    else if (/^http:\/\//i.test(url)) url = 'ws://' + url.slice(7);
    else if (!/^wss?:\/\//i.test(url)) {
      url = (isLocalHostName() ? 'ws://' : 'wss://') + url.replace(/^\/+/, '');
    }
    return url;
  }

  function defaultServerUrl() {
    const params = new URLSearchParams(global.location.search || '');
    const fromQuery = params.get('coop');
    if (fromQuery) return normalizeServerUrl(fromQuery);
    const saved = localStorage.getItem(URL_KEY);
    if (saved) return normalizeServerUrl(saved);
    const pageHost = (global.location && global.location.hostname) || '';
    if (pageHost && !/\.github\.io$/i.test(pageHost) && !isLoopbackHost(pageHost)) {
      const proto = global.location.protocol === 'https:' ? 'wss://' : 'ws://';
      return proto + (global.location.host || pageHost);
    }
    if (isLocalHostName()) {
      const proto = global.location.protocol === 'https:' ? 'wss://' : 'ws://';
      const host = global.location.hostname || 'localhost';
      if (global.location.port === '8787') return proto + host + ':8787';
      return 'ws://localhost:8787';
    }
    return 'ws://localhost:8787';
  }

  function roster() {
    if (typeof charData !== 'undefined' && charData && charData.length) return charData;
    return global.charData || [];
  }

  function currentCharKind() {
    if (global.Ravenloft && Ravenloft.mode === 'chapter2' && global.Chapter2 && Chapter2.player && Chapter2.player.kind) return Chapter2.player.kind;
    if (global.Chapter1 && Chapter1.player && Chapter1.player.kind) return Chapter1.player.kind;
    const idx = global.Ravenloft && global.Ravenloft.active != null ? global.Ravenloft.active : 0;
    const data = roster()[idx];
    return (data && data.kind) || 'ismark';
  }

  function charIndex(kind) {
    return roster().findIndex(c => c.kind === kind);
  }

  function playerName() {
    const input = $('coopName');
    const raw = (input && input.value) || localStorage.getItem(NAME_KEY) || 'Hunter';
    return String(raw).trim().slice(0, 18) || 'Hunter';
  }

  function serverUrl() {
    const input = $('coopServer');
    return normalizeServerUrl((input && input.value) || defaultServerUrl());
  }

  function persistFields() {
    localStorage.setItem(NAME_KEY, playerName());
  }

  function persistWorkingUrl() {
    localStorage.setItem(URL_KEY, serverUrl());
  }

  function parseInviteText(raw) {
    const text = String(raw || '').trim();
    if (!text) return null;
    let coop = '';
    let room = '';
    try {
      const url = new URL(text);
      coop = url.searchParams.get('coop') || '';
      room = url.searchParams.get('room') || '';
    } catch (err) {
      const coopMatch = text.match(/[?&]coop=([^&\s]+)/i);
      const roomMatch = text.match(/[?&]room=([^&\s]+)/i);
      if (coopMatch) coop = decodeURIComponent(coopMatch[1]);
      if (roomMatch) room = decodeURIComponent(roomMatch[1]);
    }
    if (!room) {
      const codeMatch = text.toUpperCase().match(/RAVEN-[A-Z0-9]{4}/);
      if (codeMatch) room = codeMatch[0];
    }
    if (!coop && !room) return null;
    return {
      server: coop ? normalizeServerUrl(coop) : '',
      room: room ? String(room).trim().toUpperCase() : ''
    };
  }

  function applyInviteText(raw, roomInputId, serverInputId) {
    const parsed = parseInviteText(raw);
    if (!parsed) return false;
    if (parsed.server) {
      if ($(serverInputId || 'coopServer')) $(serverInputId || 'coopServer').value = parsed.server;
      if ($('coopServer')) $('coopServer').value = parsed.server;
      if ($('arenaServer')) $('arenaServer').value = parsed.server;
    }
    if (parsed.room) {
      if ($(roomInputId || 'coopRoomInput')) $(roomInputId || 'coopRoomInput').value = parsed.room;
      pendingJoinRoom = parsed.room;
    }
    return !!(parsed.server || parsed.room);
  }

  function inviteServerUrl() {
    if (isLoopbackServer(serverUrl()) && publicUrl) return publicUrl;
    return serverUrl();
  }

  function invitePageBase() {
    if (isLoopbackServer(serverUrl()) && publicUrl) {
      return httpsFromWss(publicUrl).replace(/\/+$/, '') + '/';
    }
    if (pageIsLoopback() && global.location && global.location.origin && global.location.origin !== 'null') {
      return global.location.origin + global.location.pathname;
    }
    if (global.location && global.location.origin && global.location.origin !== 'null' &&
        !/\.github\.io$/i.test(global.location.hostname || '')) {
      return global.location.origin + global.location.pathname;
    }
    return PAGES_INVITE;
  }

  function inviteUsesLocalhost() {
    return isLoopbackServer(inviteServerUrl()) || /localhost|127\.0\.0\.1/i.test(invitePageBase());
  }

  function connectFailMessage(url) {
    if (isLoopbackServer(url) && !pageIsLoopback()) return PHONE_CONNECT_HINT;
    if (isLoopbackServer(url) && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent || '')) return PHONE_CONNECT_HINT;
    return 'Could not reach the co-op server. Is start-coop.bat running?';
  }

  function refreshPublicUrl() {
    const base = httpFromWs(serverUrl()).replace(/\/+$/, '');
    if (!base) return Promise.resolve(publicUrl);
    return fetch(base + '/health', { cache: 'no-store' }).then(res => res.json()).then(data => {
      if (data && data.publicUrl) publicUrl = normalizeServerUrl(data.publicUrl);
      return publicUrl;
    }).catch(() => publicUrl);
  }

  let lastQrKey = '';
  function drawInviteQr(canvasId, link) {
    const canvas = $(canvasId);
    if (!canvas || !global.RavenloftQR || !link) return;
    const key = canvasId + '|' + link;
    if (lastQrKey === key && canvas.width > 0) return;
    try {
      RavenloftQR.draw(canvas, link, { scale: canvasId === 'arenaQr' ? 3 : 4, quiet: 4 });
      lastQrKey = key;
    } catch (err) {}
  }

  function refreshInviteUi() {
    const live = connected && !!roomCode;
    const coopShare = $('coopInviteShare');
    const arenaShare = $('arenaInviteShare');
    if (coopShare) coopShare.hidden = !live || roomMode === 'arena';
    if (arenaShare) arenaShare.hidden = !live || roomMode !== 'arena';
    if (!live) return;
    const link = roomMode === 'arena' ? arenaInviteLink() : inviteLink();
    drawInviteQr(roomMode === 'arena' ? 'arenaQr' : 'coopQr', link);
    const hint = $(roomMode === 'arena' ? 'arenaInviteHint' : 'coopInviteHint');
    if (hint) {
      hint.textContent = inviteUsesLocalhost()
        ? LOCALHOST_HINT
        : 'Scan to join from a phone.';
    }
  }

  function setStatus(text, isError) {
    statusText = text || '';
    lastError = isError ? statusText : '';
    const el = $('coopStatus');
    if (el) {
      el.textContent = statusText;
      el.style.color = isError ? '#ff8a8a' : '#c9a227';
    }
    refreshBadge();
  }

  function claimedMap() {
    const map = {};
    players.forEach(p => {
      if (p.char) map[p.char] = p;
    });
    return map;
  }

  function claimedByOther(kind) {
    if (!connected) return null;
    const owner = claimedMap()[kind];
    if (!owner || owner.id === playerId) return null;
    return owner;
  }

  function refreshCharLocks() {
    const claimed = claimedMap();
    document.querySelectorAll('#charBtns button').forEach((btn, i) => {
      const data = roster()[i];
      if (!data) return;
      const owner = claimed[data.kind];
      const taken = !!(connected && owner && owner.id !== playerId);
      btn.disabled = taken;
      btn.classList.toggle('claimed', taken);
      btn.title = taken ? (owner.name + ' is playing ' + data.name) : '';
      const base = data.name;
      btn.textContent = taken ? base + ' · ' + owner.name : base;
    });
    document.querySelectorAll('#selectSwitcher button').forEach((btn, i) => {
      const data = roster()[i];
      if (!data) return;
      const owner = claimed[data.kind];
      const taken = !!(connected && owner && owner.id !== playerId);
      btn.disabled = taken;
      btn.classList.toggle('claimed', taken);
    });
  }

  function refreshBadge() {
    const badge = $('coopBadge');
    if (!badge) return;
    if (!connected || !roomCode) {
      badge.hidden = true;
      badge.textContent = '';
      return;
    }
    badge.hidden = false;
    badge.textContent = (roomMode === 'arena' ? 'Arena · ' : 'Co-op · ') + roomCode + ' · ' + players.length + (roomMode === 'arena' ? '/16' : '/7');
  }

  function renderRoster() {
    const box = $('coopRoster');
    if (!box) return;
    if (!connected) {
      box.innerHTML = '';
      return;
    }
    box.innerHTML = players.map(p => {
      const host = p.id === hostId || p.host ? ' <span class="coopHostTag">[HOST]</span>' : '';
      const you = p.id === playerId ? ' (you)' : '';
      const hero = (p.char || '').replace(/^\w/, c => c.toUpperCase());
      return '<div class="coopRosterRow"><strong>' + escapeHtml(p.name) + '</strong> · ' +
        escapeHtml(hero) + you + host + '</div>';
    }).join('');
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showConnectedUi() {
    const setup = $('coopSetup');
    const live = $('coopLive');
    if (setup) setup.hidden = connected;
    if (live) live.hidden = !connected;
    const codeEl = $('coopRoomCode');
    if (codeEl) codeEl.textContent = roomCode || '—';
    renderRoster();
    refreshBadge();
    refreshCharLocks();
    if (!connected) lastQrKey = '';
    refreshInviteUi();
    if (connected) refreshPublicUrl().then(() => refreshInviteUi());
  }

  function inviteLink() {
    const server = encodeURIComponent(inviteServerUrl());
    return invitePageBase() + '?coop=' + server + '&room=' + encodeURIComponent(roomCode);
  }

  function arenaInviteLink() {
    const server = encodeURIComponent(inviteServerUrl());
    return invitePageBase() + '?mode=arena&coop=' + server + '&room=' + encodeURIComponent(roomCode);
  }

  function applyAssignedChar(kind) {
    myChar = kind;
    const idx = charIndex(kind);
    if (idx < 0 || !global.switchChar) return;
    if (global.Ravenloft && global.Ravenloft.active === idx) return;
    global.switchChar(idx);
  }

  function send(msg) {
    if (ws && ws.readyState === 1) ws.send(JSON.stringify(msg));
  }

  function disconnect(silent) {
    connected = false;
    connecting = false;
    playerId = null;
    hostId = null;
    roomCode = '';
    myChar = null;
    players = [];
    remotes = {};
    roomMode = 'coop';
    myRole = 'fighter';
    myTeam = 'crimson';
    if (global.Chapter1 && Chapter1.syncPartyScale) Chapter1.syncPartyScale();
    if (global.Chapter2 && Chapter2.syncPartyScale) Chapter2.syncPartyScale();
    if (ws) {
      try { ws.close(); } catch (err) {}
    }
    ws = null;
    if (!silent) setStatus('Left the party.');
    showConnectedUi();
    refreshCharLocks();
  }

  function handleMessage(msg) {
    if (!msg || !msg.type) return;
    if (msg.type === 'hello') {
      playerId = msg.playerId;
      if (msg.publicUrl) publicUrl = normalizeServerUrl(msg.publicUrl);
      return;
    }
    if (msg.type === 'error') {
      setStatus(msg.message || 'Co-op error', true);
      return;
    }
    if (msg.type === 'hosted' || msg.type === 'joined') {
      connected = true;
      connecting = false;
      roomCode = msg.room;
      playerId = msg.playerId;
      hostId = msg.hostId;
      players = msg.players || [];
      roomMode = msg.mode === 'arena' ? 'arena' : 'coop';
      myRole = msg.role || 'fighter';
      myTeam = msg.team || (roomMode === 'arena' ? 'crimson' : 'ffa');
      if (msg.publicUrl) publicUrl = normalizeServerUrl(msg.publicUrl);
      if (msg.char) applyAssignedChar(msg.char);
      persistFields();
      persistWorkingUrl();
      setStatus(msg.type === 'hosted'
        ? (roomMode === 'arena' ? 'Arena hosted. Share the room code.' : 'Party hosted. Share the room code.')
        : ((roomMode === 'arena' ? 'Joined arena ' : 'Joined party ') + roomCode + '.'));
      showConnectedUi();
      enterMatchedRoom(msg);
      return;
    }
    if (msg.type === 'roster') {
      hostId = msg.hostId || hostId;
      players = msg.players || [];
      if (msg.mode) roomMode = msg.mode === 'arena' ? 'arena' : 'coop';
      const me = players.find(p => p.id === playerId);
      if (me && me.char) myChar = me.char;
      if (me && me.role) myRole = me.role;
      if (me && me.team) myTeam = me.team;
      Object.keys(remotes).forEach(id => {
        if (!players.some(p => p.id === id)) delete remotes[id];
      });
      showConnectedUi();
      if (roomMode === 'arena' && global.Arena && Arena.handleNet) Arena.handleNet(msg);
      if (global.Chapter1 && Chapter1.syncPartyScale) Chapter1.syncPartyScale();
      if (global.Chapter2 && Chapter2.syncPartyScale) Chapter2.syncPartyScale();
      if (roomMode !== 'arena' && !isHost()) {
        const host = hostPlayerFrom(players, hostId);
        if (host && host.zone) syncGuestToHostZone(host.zone);
      }
      return;
    }
    if (msg.type === 'peer_join') {
      setStatus((msg.player && msg.player.name ? msg.player.name : 'A hunter') + ' joined the party.');
      return;
    }
    if (msg.type === 'peer_leave') {
      if (msg.playerId) delete remotes[msg.playerId];
      setStatus((msg.name || 'A hunter') + ' left the party.');
      return;
    }
    if (msg.type === 'host_changed') {
      hostId = msg.hostId;
      players = msg.players || players;
      setStatus((msg.name || 'A teammate') + ' is now the host.');
      showConnectedUi();
      return;
    }
    if (msg.type === 'switched') {
      applyAssignedChar(msg.char);
      return;
    }
    if (msg.type === 'switch_denied') {
      if (msg.char) applyAssignedChar(msg.char);
      setStatus('That hero is already claimed by a teammate.', true);
      refreshCharLocks();
      return;
    }
    if (msg.type === 'left') {
      disconnect(true);
      return;
    }
    if (msg.type === 'state') {
      if (!msg.playerId || msg.playerId === playerId) return;
      const prev = remotes[msg.playerId] || {};
      remotes[msg.playerId] = Object.assign({}, prev, msg, {
        rx: prev.rx == null ? msg.wx : prev.rx,
        ry: prev.ry == null ? msg.wy : prev.ry
      });
      if (roomMode === 'arena' && global.Arena && Arena.handleNet) Arena.handleNet(msg);
      else if (!isHost() && msg.playerId === hostId && msg.zone) syncGuestToHostZone(msg.zone);
      return;
    }
    if (msg.type === 'attack' || msg.type === 'skill') {
      if (roomMode === 'arena' && global.Arena && Arena.handleNet) Arena.handleNet(msg);
      else if (global.Ravenloft && Ravenloft.mode === 'chapter2' && global.Chapter2 && Chapter2.applyCoopAction) Chapter2.applyCoopAction(msg);
      else if (global.Chapter1 && Chapter1.applyCoopAction) Chapter1.applyCoopAction(msg);
      return;
    }
    if (
      msg.type === 'arena_state' ||
      msg.type === 'arena_picked' ||
      msg.type === 'arena_round_over' ||
      msg.type === 'arena_fight' ||
      msg.type === 'pvp_hit' ||
      msg.type === 'pvp_heal' ||
      msg.type === 'pvp_ko' ||
      msg.type === 'ko_feed' ||
      msg.type === 'arena_vfx'
    ) {
      if (global.Arena && Arena.handleNet) Arena.handleNet(msg);
      return;
    }
    if (msg.type === 'enemy_hit') {
      if (isHost() && global.Ravenloft && Ravenloft.mode === 'chapter2' && global.Chapter2 && Chapter2.applyCoopEnemyHit) Chapter2.applyCoopEnemyHit(msg);
      else if (isHost() && global.Chapter1 && Chapter1.applyCoopEnemyHit) Chapter1.applyCoopEnemyHit(msg);
      return;
    }
    if (msg.type === 'enemies_sync') {
      if (!isHost() && global.Ravenloft && Ravenloft.mode === 'chapter2' && global.Chapter2 && Chapter2.applyCoopEnemies) Chapter2.applyCoopEnemies(msg.enemies || []);
      else if (!isHost() && global.Chapter1 && Chapter1.applyCoopEnemies) Chapter1.applyCoopEnemies(msg.enemies || []);
      return;
    }
    if (msg.type === 'party_heal') {
      if (global.Chapter1 && Chapter1.applyCoopHeal) Chapter1.applyCoopHeal(msg);
      return;
    }
    if (msg.type === 'zone_change') {
      if (!msg.zone) return;
      if (!isHost() && global.Ravenloft && Ravenloft.mode === 'chapter2' && global.Chapter2 && Chapter2.applyCoopZone) {
        Chapter2.applyCoopZone(msg.zone);
      } else if (!isHost() && global.Chapter1 && Chapter1.applyCoopZone) {
        Chapter1.applyCoopZone(msg.zone);
      } else if (isHost() && msg.playerId && msg.playerId !== playerId && global.Ravenloft && Ravenloft.mode === 'chapter2' && global.Chapter2 && Chapter2.zoneId !== msg.zone) {
        if (Chapter2.warpToZone) Chapter2.warpToZone(msg.zone);
      } else if (isHost() && msg.playerId && msg.playerId !== playerId && global.Chapter1 && Chapter1.zoneId !== msg.zone) {
        if (Chapter1.warpToZone) Chapter1.warpToZone(msg.zone);
      }
      return;
    }
    if (msg.type === 'player_hit') {
      if (global.Chapter1 && Chapter1.applyCoopPlayerHit) Chapter1.applyCoopPlayerHit(msg);
      return;
    }
    if (msg.type === 'xp') {
      if (global.Chapter1 && Chapter1.applyCoopXp) Chapter1.applyCoopXp(msg.amount || 0);
    }
  }

  function connectThen(afterOpen) {
    persistFields();
    const url = serverUrl();
    if ($('coopServer')) $('coopServer').value = url;
    if ($('arenaServer') && !$('arenaServer').value) $('arenaServer').value = url;
    if (ws && (ws.readyState === 0 || ws.readyState === 1) && connected) {
      afterOpen();
      return;
    }
    connecting = true;
    setStatus('Connecting to ' + url + '…');
    try {
      ws = new WebSocket(url);
    } catch (err) {
      connecting = false;
      setStatus('Could not open WebSocket. Check the server URL.', true);
      return;
    }
    ws.addEventListener('open', () => {
      connecting = false;
      afterOpen();
    });
    ws.addEventListener('message', ev => {
      try { handleMessage(JSON.parse(ev.data)); } catch (err) {}
    });
    ws.addEventListener('close', () => {
      const was = connected;
      connected = false;
      connecting = false;
      players = [];
      remotes = {};
      roomCode = '';
      showConnectedUi();
      if (was) setStatus('Disconnected from the co-op server.', true);
    });
    ws.addEventListener('error', () => {
      connecting = false;
      setStatus(connectFailMessage(url), true);
    });
  }

  function hostParty() {
    connectThen(() => {
      send({
        type: 'host',
        name: playerName(),
        char: currentCharKind(),
        zone: (global.Ravenloft && Ravenloft.mode === 'chapter2' && global.Chapter2 && Chapter2.zoneId) || (global.Chapter1 && Chapter1.zoneId) || 'woods'
      });
    });
  }

  function hostArena(opts) {
    const extra = opts || {};
    connectThen(() => {
      send({
        type: 'host',
        mode: 'arena',
        name: extra.name || playerName(),
        char: extra.char || currentCharKind(),
        team: extra.team || 'crimson',
        role: extra.role || 'fighter',
        format: extra.format || '1v1',
        levelPreset: extra.levelPreset == null ? 3 : extra.levelPreset
      });
    });
  }

  function joinArena(code, opts) {
    const extra = opts || {};
    const raw = String(code || ($('arenaRoomInput') && $('arenaRoomInput').value) || ($('coopRoomInput') && $('coopRoomInput').value) || pendingJoinRoom || '');
    applyInviteText(raw, 'arenaRoomInput', 'arenaServer');
    const room = String((parseInviteText(raw) && parseInviteText(raw).room) || raw)
      .trim().toUpperCase();
    if (!room || /[^A-Z0-9-]/.test(room)) {
      setStatus('Enter a room code to join.', true);
      return;
    }
    connectThen(() => {
      send({
        type: 'join',
        mode: 'arena',
        room: room,
        name: extra.name || playerName(),
        char: extra.char || currentCharKind(),
        team: extra.team || null,
        role: extra.role || 'fighter',
        zone: 'arena'
      });
    });
  }

  function joinParty(code) {
    const raw = String(code || ($('coopRoomInput') && $('coopRoomInput').value) || pendingJoinRoom || '');
    applyInviteText(raw, 'coopRoomInput', 'coopServer');
    const parsed = parseInviteText(raw);
    const room = String((parsed && parsed.room) || raw).trim().toUpperCase();
    if (!room || /[^A-Z0-9-]/.test(room)) {
      setStatus('Enter a room code to join.', true);
      return;
    }
    connectThen(() => {
      send({
        type: 'join',
        room: room,
        name: playerName(),
        char: currentCharKind(),
        zone: (global.Ravenloft && Ravenloft.mode === 'chapter2' && global.Chapter2 && Chapter2.zoneId) || (global.Chapter1 && Chapter1.zoneId) || 'woods'
      });
    });
  }

  function leaveParty() {
    send({ type: 'leave' });
    disconnect();
  }

  function leaveIfMismatched(expectedMode) {
    if (!connected) return false;
    const want = expectedMode === 'arena' ? 'arena' : 'coop';
    if (roomMode === want) return false;
    const previous = roomMode;
    send({ type: 'leave' });
    disconnect(true);
    setStatus(previous === 'arena' ? 'Left the Arena room.' : 'Left the Co-op party.');
    return true;
  }

  function hostPlayerFrom(list, id) {
    const rosterPlayers = list || players;
    return rosterPlayers.find(p => p.id === (id || hostId) || p.host) || null;
  }

  function chapterZoneId(raw) {
    if (!raw || raw === 'arena') return null;
    if (global.RavenloftZones && RavenloftZones.zone) {
      const ch2 = RavenloftZones.zone('2', raw);
      if (ch2 && ch2.id) return ch2.id;
      const def = RavenloftZones.zone('1', raw);
      return def && def.id ? def.id : null;
    }
    return String(raw);
  }

  function hostZoneFrom(msg) {
    if (msg && msg.hostZone) return chapterZoneId(msg.hostZone);
    const host = hostPlayerFrom(msg && msg.players, msg && msg.hostId);
    return host && host.zone ? chapterZoneId(host.zone) : null;
  }

  function syncGuestToHostZone(zone) {
    if (!connected || roomMode !== 'coop' || isHost()) return;
    const target = chapterZoneId(zone);
    if (!target) return;
    if (global.Ravenloft && Ravenloft.mode === 'chapter2' && global.Chapter2 && Chapter2.running) {
      if (Chapter2.zoneId === target) return;
      if (Chapter2.applyCoopZone) Chapter2.applyCoopZone(target);
      return;
    }
    if (!global.Chapter1 || !Chapter1.running) return;
    if (Chapter1.zoneId === target) return;
    if (Chapter1.applyCoopZone) Chapter1.applyCoopZone(target);
  }

  function enterMatchedRoom(msg) {
    if (roomMode === 'arena') {
      closeModal();
      if (global.Ravenloft && global.Ravenloft.mode !== 'arena' && global.Ravenloft.enterArena) {
        global.Ravenloft.enterArena({ online: true });
      }
      if (global.Arena && Arena.onJoined) Arena.onJoined(msg);
      if (global.Arena && Arena.handleNet) Arena.handleNet(msg);
      return;
    }
    const urlZone = new URLSearchParams(global.location.search).get('zone');
    const hostZone = hostZoneFrom(msg);
    const startZone = (!isHost() && hostZone) ? hostZone : (urlZone || undefined);
    if (global.Chapter1 && Chapter1.syncPartyScale) Chapter1.syncPartyScale();
    if (global.Chapter2 && Chapter2.syncPartyScale) Chapter2.syncPartyScale();
    const ch2Zone = startZone && global.RavenloftZones && RavenloftZones.zone('2', startZone);
    if (ch2Zone || (global.Ravenloft && Ravenloft.mode === 'chapter2')) {
      if (global.Ravenloft && global.Ravenloft.mode !== 'chapter2' && global.Ravenloft.enterChapter2) {
        global.Ravenloft.enterChapter2(ch2Zone ? ch2Zone.id : startZone);
      } else if (!isHost()) {
        syncGuestToHostZone(hostZone);
      }
      return;
    }
    if (global.Ravenloft && global.Ravenloft.mode !== 'chapter1' && global.Ravenloft.enterChapter1) {
      global.Ravenloft.enterChapter1(startZone);
    } else if (!isHost()) {
      syncGuestToHostZone(hostZone);
    }
  }

  function requestSwitch(kind) {
    if (!connected) return true;
    if (claimedByOther(kind)) {
      setStatus('That hero is already claimed by a teammate.', true);
      return false;
    }
    send({ type: 'switch_char', char: kind });
    return true;
  }

  function isHost() {
    return connected && playerId && playerId === hostId;
  }

  function remoteList() {
    return Object.keys(remotes).map(id => remotes[id]);
  }

  function tickRemotes() {
    Object.keys(remotes).forEach(id => {
      const r = remotes[id];
      if (r.wx == null) return;
      if (r.rx == null) r.rx = r.wx;
      if (r.ry == null) r.ry = r.wy;
      r.rx += (r.wx - r.rx) * 0.38;
      r.ry += (r.wy - r.ry) * 0.38;
    });
  }

  function maybeSendState() {
    const live = (global.Ravenloft && Ravenloft.mode === 'chapter2' && global.Chapter2 && Chapter2.running) ? Chapter2
      : ((global.Chapter1 && Chapter1.running) ? Chapter1 : null);
    if (!connected || roomMode === 'arena' || !live || !live.player) return;
    const now = Date.now();
    if (now - lastStateSent < STATE_HZ_MS) return;
    lastStateSent = now;
    const p = live.player;
    send({
      type: 'state',
      wx: p.wx, wy: p.wy,
      facing: p.facing, facingX: p.facingX, facingY: p.facingY,
      moving: !!p.moving, walkT: p.walkT || 0,
      attacking: !!p.attacking, attackT: p.attackFrameT || 0, attackFrame: p.attackFrame || 0,
      hp: p.hp, maxHp: p.maxHp, level: p.level,
      downed: !!p.downed, zone: live.zoneId || (live === Chapter2 ? 'village_square' : 'woods')
    });
  }

  function openModal() {
    const overlay = $('coopOverlay');
    if (!overlay) return;
    modalOpen = true;
    overlay.hidden = false;
    if (global.Ravenloft) global.Ravenloft.coopModalOpen = true;
    const name = $('coopName');
    const server = $('coopServer');
    if (name && !name.value) name.value = localStorage.getItem(NAME_KEY) || '';
    if (server && !server.value) server.value = defaultServerUrl();
    if (pendingJoinRoom && $('coopRoomInput')) $('coopRoomInput').value = pendingJoinRoom;
    showConnectedUi();
    if (name) name.focus();
  }

  function closeModal() {
    const overlay = $('coopOverlay');
    modalOpen = false;
    if (overlay) overlay.hidden = true;
    if (global.Ravenloft) global.Ravenloft.coopModalOpen = false;
  }

  function bindUi() {
    ['selectCoopBtn', 'playCoopBtn', 'titleCoopBtn'].forEach(id => {
      const btn = $(id);
      if (btn) btn.addEventListener('click', openModal);
    });
    const closeX = $('coopCloseX');
    const closeBtn = $('coopCloseBtn');
    if (closeX) closeX.addEventListener('click', closeModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    const overlay = $('coopOverlay');
    if (overlay) {
      overlay.addEventListener('click', e => {
        if (e.target === overlay) closeModal();
      });
    }
    const hostBtn = $('coopHostBtn');
    const joinBtn = $('coopJoinBtn');
    const leaveBtn = $('coopLeaveBtn');
    const copyBtn = $('coopCopyBtn');
    if (hostBtn) hostBtn.addEventListener('click', hostParty);
    if (joinBtn) joinBtn.addEventListener('click', () => joinParty());
    if (leaveBtn) leaveBtn.addEventListener('click', leaveParty);
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        await refreshPublicUrl();
        refreshInviteUi();
        const link = inviteLink();
        try {
          await navigator.clipboard.writeText(link);
          setStatus(inviteUsesLocalhost() ? ('Invite link copied. ' + LOCALHOST_HINT) : 'Invite link copied.');
        } catch (err) {
          const tmp = document.createElement('textarea');
          tmp.value = link;
          document.body.appendChild(tmp);
          tmp.select();
          document.execCommand('copy');
          tmp.remove();
          setStatus(inviteUsesLocalhost() ? ('Invite link copied. ' + LOCALHOST_HINT) : 'Invite link copied.');
        }
      });
    }
    const roomInput = $('coopRoomInput');
    if (roomInput) {
      roomInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') joinParty();
      });
      roomInput.addEventListener('paste', e => {
        const text = (e.clipboardData && e.clipboardData.getData('text')) || '';
        if (applyInviteText(text, 'coopRoomInput', 'coopServer')) e.preventDefault();
      });
      roomInput.addEventListener('change', () => applyInviteText(roomInput.value, 'coopRoomInput', 'coopServer'));
    }
    const arenaRoom = $('arenaRoomInput');
    if (arenaRoom) {
      arenaRoom.addEventListener('paste', e => {
        const text = (e.clipboardData && e.clipboardData.getData('text')) || '';
        if (applyInviteText(text, 'arenaRoomInput', 'arenaServer')) e.preventDefault();
      });
      arenaRoom.addEventListener('change', () => applyInviteText(arenaRoom.value, 'arenaRoomInput', 'arenaServer'));
    }
    global.addEventListener('keydown', e => {
      if (modalOpen && e.key === 'Escape') {
        e.preventDefault();
        closeModal();
      }
    });
  }

  function readLaunchParams() {
    const params = new URLSearchParams(global.location.search || '');
    const coop = params.get('coop');
    const room = params.get('room');
    if (coop && $('coopServer')) $('coopServer').value = normalizeServerUrl(coop);
    if (room) {
      pendingJoinRoom = room.trim().toUpperCase();
      if ($('coopRoomInput')) $('coopRoomInput').value = pendingJoinRoom;
    }
    const mode = params.get('mode');
    if ((coop || room) && !autoJoinTried) {
      autoJoinTried = true;
      const go = () => {
        if (mode === 'arena') {
          if (global.Ravenloft && global.Ravenloft.enterArena) global.Ravenloft.enterArena({ online: true, autoJoin: !!(coop && room) });
          if (coop && room) joinArena(pendingJoinRoom);
          return;
        }
        openModal();
        if (coop && room) joinParty(pendingJoinRoom);
      };
      const btn = document.getElementById('startBtn');
      if (btn && !btn.disabled) go();
      else {
        const timer = setInterval(() => {
          const ready = document.getElementById('startBtn');
          if (!ready || ready.disabled) return;
          clearInterval(timer);
          go();
        }, 40);
      }
    }
  }

  function wrapSwitchChar() {
    const orig = global.switchChar;
    if (!orig || orig._coopWrapped) return;
    const wrapped = function (i) {
      const data = roster()[i];
      if (connected && data && claimedByOther(data.kind)) {
        setStatus(data.name + ' is already claimed by a teammate.', true);
        return;
      }
      orig(i);
      if (connected && data) requestSwitch(data.kind);
    };
    wrapped._coopWrapped = true;
    global.switchChar = wrapped;
  }

  function boot() {
    bindUi();
    wrapSwitchChar();
    const name = $('coopName');
    const server = $('coopServer');
    if (name) name.value = localStorage.getItem(NAME_KEY) || '';
    if (server) server.value = defaultServerUrl();
    readLaunchParams();
    refreshBadge();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  global.Coop = {
    get connected() { return connected; },
    get modalOpen() { return modalOpen; },
    get roomCode() { return roomCode; },
    get playerId() { return playerId; },
    get players() { return players.slice(); },
    get partyCount() { return connected ? Math.max(1, players.length) : 1; },
    isHost,
    claimedByOther,
    remoteList,
    tickRemotes,
    maybeSendState,
    send,
    openModal,
    closeModal,
    refreshCharLocks,
    requestSwitch,
    hostParty,
    joinParty,
    hostArena,
    joinArena,
    leaveParty,
    leaveIfMismatched,
    arenaInviteLink,
    inviteLink,
    defaultServerUrl,
    parseInviteText,
    applyInviteText,
    refreshInviteUi,
    refreshPublicUrl,
    get publicUrl() { return publicUrl; },
    get mode() { return roomMode; },
    get role() { return myRole; },
    get team() { return myTeam; },
    get playerName() { return playerName(); }
  };
  global.Ravenloft = global.Ravenloft || {};
  global.Ravenloft.coopModalOpen = false;
})(window);

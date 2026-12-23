# Party Co-op Server

This folder is a tiny Node.js WebSocket server so family can play **The FBI Raids Castle Ravenloft** together from a home Windows PC. The GitHub Pages game stays the frontend; this process only relays party rooms.

Solo play is unchanged. The browser never opens a WebSocket unless someone hosts or joins a party.

## Quick start (Windows)

1. Install [Node.js LTS](https://nodejs.org/) if it is not already on the PC.
2. Double-click `start-coop.bat` in this folder.
3. Leave the window open while you play.

The launcher runs `npm install` the first time, then `node index.js` on port **8787**.

You can also start it by hand:

```bat
cd server
npm install
npm start
```

## Play on the same Wi-Fi

- On the host PC, open [http://localhost:8787/](http://localhost:8787/) **or** the GitHub Pages game.
- In the game, click **co-op**, then **Host Party**.
- Friends on the same network can:
  - open `http://HOST-LAN-IP:8787/`, or
  - open [https://hsteeley91.github.io/FBIRaidsCastleRavenloft/](https://hsteeley91.github.io/FBIRaidsCastleRavenloft/) and set Server URL to `ws://HOST-LAN-IP:8787`.

Find the LAN IP with `ipconfig` (IPv4 Address).

## Play from outside the house (Cloudflare Quick Tunnel)

GitHub Pages is HTTPS, so remote guests need **wss://**. A free Cloudflare Quick Tunnel does that with no router port forwarding.

1. Install [cloudflared](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/).
2. Keep the co-op server running.
3. In a second terminal:

```bat
cloudflared tunnel --url http://localhost:8787
```

4. `start-coop.bat` starts `node start-tunnel.js` when `cloudflared` is on PATH. The helper writes the printed URL to `server/tunnel-url.txt`.
5. The game reads that public `wss://` URL from the server, so **Copy Invite Link** and the host QR code work on phones without pasting the tunnel URL on the PC.
6. Guests can scan the QR code, open the invite link, or paste the full invite URL into **Room Code**.

Quick Tunnel URLs change each time `cloudflared` starts. Share the new link after a restart.

## In-game flow

1. Click **co-op** beside **save / load** and **patch notes**.
2. Optional: set a player name.
3. **Host Party** shows a room code such as `RAVEN-4F9A`.
4. Guests enter that code and **Join Party**.
5. Each player claims a different hero. Claimed heroes stay locked for teammates.
6. Enter Chapter 1. Nearby hunters appear with sprites, nameplates, and HP bars.

The host runs enemy AI. Guest hits are sent to the host, then HP and deaths sync back. When the host changes zones, the party travels together.

Enemy HP scales with party size: 2 hunters fight 1.6× HP foes, 3 hunters 2.2×, and so on. Parties of 3–4 also meet one extra enemy on zone enter; 5–7 meet two. Solo play keeps the original HP and enemy counts.

## Health check

[http://localhost:8787/health](http://localhost:8787/health) returns `{ "ok": true, "rooms": 0, "players": 0 }` and includes `publicUrl` when a tunnel URL is available.

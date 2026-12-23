'use strict';

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 8787;
const OUT = path.join(__dirname, 'tunnel-url.txt');
const URL_RE = /https:\/\/[a-z0-9-]+\.trycloudflare\.com/i;

function writeTunnelUrl(text) {
  const match = String(text || '').match(URL_RE);
  if (!match) return;
  const url = match[0].replace(/\/+$/, '');
  let previous = '';
  try { previous = fs.readFileSync(OUT, 'utf8').trim(); } catch (err) {}
  if (previous === url) return;
  fs.writeFileSync(OUT, url + '\n');
  console.log('Wrote public tunnel URL to tunnel-url.txt: ' + url);
}

const child = spawn('cloudflared', ['tunnel', '--url', 'http://localhost:' + PORT], {
  stdio: ['ignore', 'pipe', 'pipe']
});

child.on('error', err => {
  console.error('Could not start cloudflared. Install it and make sure it is on PATH.');
  console.error(err.message);
  process.exit(1);
});

child.stdout.on('data', chunk => {
  const text = chunk.toString();
  process.stdout.write(text);
  writeTunnelUrl(text);
});
child.stderr.on('data', chunk => {
  const text = chunk.toString();
  process.stderr.write(text);
  writeTunnelUrl(text);
});
child.on('exit', code => {
  process.exit(code == null ? 1 : code);
});

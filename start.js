// Starts the game server and a free Cloudflare tunnel so friends can join from anywhere.
'use strict';
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const https = require('https');
const { PUBLIC } = require('./server.js');
const PORT = process.env.PORT || require('./config.json').port || 8095;
const LOCAL = `http://localhost:${PORT}`;
const BIN = path.join(__dirname, 'bin', process.platform === 'win32' ? 'cloudflared.exe' : 'cloudflared');
const LOG = path.join(__dirname, 'cloudflared.log');
const openUrl = u => { try { const p = spawn(process.platform === 'win32' ? 'cmd' : 'xdg-open', process.platform === 'win32' ? ['/c', 'start', '', u] : [u], { detached: true, stdio: 'ignore' }); p.on('error', () => { }); p.unref(); } catch { } };
const lanIps = () => Object.values(require('os').networkInterfaces()).flat().filter(i => i && i.family === 'IPv4' && !i.internal).map(i => `http://${i.address}:${PORT}`);

function findCloudflared() {
  const c = [process.env.CLOUDFLARED, BIN,
    'C:\\Program Files (x86)\\cloudflared\\cloudflared.exe', 'C:\\Program Files\\cloudflared\\cloudflared.exe',
    path.join(process.env.LOCALAPPDATA || '', 'Microsoft', 'WinGet', 'Links', 'cloudflared.exe')].filter(Boolean);
  return c.find(p => { try { return fs.statSync(p).size > 1e6; } catch { return false; } });
}
function download(url, dest, hops = 0) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'koora-challenge' } }, res => {
      if ([301, 302, 303, 307, 308].includes(res.statusCode) && hops < 6) { res.resume(); return resolve(download(res.headers.location, dest, hops + 1)); }
      if (res.statusCode !== 200) { res.resume(); return reject(new Error('HTTP ' + res.statusCode)); }
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      const tmp = dest + '.part', f = fs.createWriteStream(tmp);
      res.pipe(f); f.on('finish', () => f.close(() => { fs.renameSync(tmp, dest); resolve(dest); })); f.on('error', reject);
    }).on('error', reject);
  });
}
async function getCloudflared() {
  let exe = findCloudflared();
  if (exe) return exe;
  if (process.platform !== 'win32') return 'cloudflared';
  console.log('Downloading cloudflared (one time, ~60 MB)...');
  return download('https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe', BIN);
}

// New quick-tunnel names take a little while to appear in DNS. Check with public DNS (not the PC's cache).
async function waitReachable(url) {
  return Promise.race([checkLoop(url), new Promise(r => setTimeout(() => r(false), 60000))]);
}
async function checkLoop(url, tries = 20) {
  const dns = require('dns'); const r = new dns.promises.Resolver(); r.setServers(['1.1.1.1', '8.8.8.8']);
  const host = new URL(url).hostname;
  for (let i = 0; i < tries; i++) {
    try {
      const [ip] = await r.resolve4(host);
      const ok = await new Promise(res => {
        const req = https.get({ host: ip, servername: host, path: '/api/health', headers: { Host: host }, timeout: 5000 }, x => { x.resume(); res(x.statusCode === 200); });
        req.on('error', () => res(false)); req.on('timeout', () => { req.destroy(); res(false); });
      });
      if (ok) return true;
    } catch { }
    await new Promise(r2 => setTimeout(r2, 3000));
  }
  return false;
}

function tunnel(exe, attempt = 1) {
  console.log(`Starting public link (try ${attempt})...`);
  const log = fs.createWriteStream(LOG, { flags: 'a' });
  const cf = spawn(exe, ['tunnel', '--no-autoupdate', '--protocol', 'http2', '--edge-ip-version', '4', '--url', LOCAL], { windowsHide: true });
  let found = false;
  const onData = d => {
    log.write(d);
    const m = String(d).match(/https:\/\/(?!api\.)[a-z0-9-]+\.trycloudflare\.com/g);
    if (m && !found) {
      found = true;
      console.log('Got link ' + m[0] + ' - checking it works from the internet...');
      waitReachable(m[0]).then(ok => {
        PUBLIC.url = m[0];
        fs.writeFileSync(path.join(__dirname, 'public-link.txt'), m[0] + '\n');
        console.log('\n==================================================');
        console.log('  SHARE THIS LINK WITH FRIENDS:');
        console.log('  ' + m[0]);
        if (!ok) console.log('  (may need 1-2 more minutes before it opens)');
        console.log('==================================================');
        console.log('Tip: use the "Share link" button inside the room, it sends this link.\n');
      });
    }
  };
  cf.stdout.on('data', onData); cf.stderr.on('data', onData);
  let failed = false;
  cf.on('error', e => { failed = true; console.log('cloudflared failed to start: ' + e.message); fallback(); });
  cf.on('exit', code => {
    PUBLIC.url = null; if (failed) return;
    const wait = Math.min(60, 5 * attempt);
    console.log(`Cloudflare did not give a link yet (busy or slow), retrying in ${wait}s... (see cloudflared.log)`);
    if (attempt === 3) fallback();
    setTimeout(() => tunnel(exe, attempt + 1), wait * 1000);
  });
  process.on('exit', () => { try { cf.kill(); } catch { } });
}
let fellBack = false;
function fallback() {
  if (fellBack) return; fellBack = true;
  console.log('Meanwhile you can play on this PC / same Wi-Fi:');
  console.log(`\nNo public link. Friends on the same Wi-Fi can open: ${lanIps().join('  ') || `http://<PC-IP>:${PORT}`}`);
}

if (process.argv.includes('--local')) { console.log('Same Wi-Fi link(s): ' + lanIps().join('  ')); openUrl(LOCAL); }
else { openUrl(LOCAL); getCloudflared().then(exe => tunnel(exe)).catch(e => { console.log('Could not get cloudflared: ' + e.message); fallback(); }); }

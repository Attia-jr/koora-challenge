// Koora Challenge - multiplayer football guessing game server.
// Zero dependencies: plain Node http + Server-Sent Events.
// Run: node server.js   (port from config.json, default 8095)
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = __dirname;
const PUB = path.join(ROOT, 'public');
const DATA = path.join(ROOT, 'data');

function readJson(f) { return JSON.parse(fs.readFileSync(f, 'utf8')); }
let CONFIG = readJson(path.join(ROOT, 'config.json'));
let BANK = loadBank();

function loadBank() {
  const b = {
    players: readJson(path.join(DATA, 'players.json')),
    clubs: readJson(path.join(DATA, 'clubs.json')),
    quiz: readJson(path.join(DATA, 'quiz.json')),
    oddone: readJson(path.join(DATA, 'oddone.json')),
  };
  for (const p of b.players) {
    p._keys = [...new Set([p.names.en, p.names.ar, ...(p.aliases || [])].map(norm).filter(Boolean))];
    for (const c of p.career || []) if (!b.clubs[c]) console.warn(`[bank] player ${p.id}: unknown club key "${c}" in clubs.json`);
  }
  console.log(`[bank] ${b.players.length} players, ${b.quiz.length} quiz questions, ${b.oddone.length} odd-one-out sets, ${Object.keys(b.clubs).length} clubs`);
  return b;
}

// ---------- name matching (Arabic + English, typo tolerant) ----------
function norm(s) {
  if (!s) return '';
  s = String(s).toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
  s = s.replace(/[ً-ٰٟـ]/g, '')       // tashkeel + tatweel
    .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ء/g, '');
  s = s.replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  s = s.split(' ').map(w => (w.startsWith('ال') && w.length > 3 ? w.slice(2) : w)).join(' ');
  return s.replace(/\s+/g, '');
}
function lev(a, b) {
  if (a === b) return 0;
  const m = a.length, n = b.length;
  if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, i) => i), cur = new Array(n + 1);
  for (let i = 1; i <= m; i++) {
    cur[0] = i;
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    [prev, cur] = [cur, prev];
  }
  return prev[n];
}
function tolerance(len) { return len <= 3 ? 0 : len <= 5 ? 1 : len <= 9 ? 2 : 3; }
function isMatch(guess, player) {
  const g = norm(guess);
  if (g.length < 3) return false;
  let best = Infinity, ok = false;
  for (const k of player._keys) { const d = lev(g, k); if (d < best) best = d; if (d <= tolerance(k.length)) ok = true; }
  if (!ok) return false;
  // reject if the guess is clearly a different player's name (e.g. "Ronaldo" when the answer is Ronaldinho)
  for (const o of BANK.players) if (o.id !== player.id && o._keys && o._keys.some(k => lev(g, k) < best)) return false;
  return true;
}

// ---------- helpers ----------
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const now = () => Date.now();
const rooms = new Map();
const PUBLIC = { url: null }; // set by start.js when the Cloudflare tunnel is up
function newCode() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  let c; do { c = Array.from({ length: 4 }, () => A[Math.floor(Math.random() * A.length)]).join(''); } while (rooms.has(c));
  return c;
}
const cleanName = s => String(s || '').replace(/[<>]/g, '').trim().slice(0, 18) || 'Player';

// ---------- match building ----------
const TYPES = ['clues', 'career', 'quiz', 'oddone'];
const LEVELS = { easy: 1, medium: 2, hard: 3 };
// shuffle, then prefer items closest to the chosen difficulty (fills from nearby levels if a level runs short)
function byLevel(arr, diff) {
  const t = LEVELS[diff]; const a = shuffle(arr);
  return t ? a.map(x => [Math.abs((x.level || 2) - t), Math.random(), x]).sort((p, q) => p[0] - q[0] || p[1] - q[1]).map(p => p[2]) : a;
}
function buildMatch(room) {
  const s = room.settings;
  const preset = CONFIG.presets[s.preset] || CONFIG.presets.standard;
  const used = new Set();
  const stages = [];
  const pickPlayers = (n, filter) => {
    const pool = byLevel(BANK.players.filter(p => !used.has(p.id) && filter(p)), s.difficulty);
    const out = pool.slice(0, n); out.forEach(p => used.add(p.id)); return out;
  };
  for (const t of TYPES) {
    if (!s.types.includes(t)) continue;
    const n = preset[t] || 0; if (!n) continue;
    let items = [];
    if (t === 'clues') items = pickPlayers(n, p => (p.clues || []).length >= 3).map(p => ({ player: p }));
    if (t === 'career') items = pickPlayers(n, p => (p.career || []).length >= 3).map(p => ({ player: p }));
    if (t === 'quiz') items = byLevel(BANK.quiz, s.difficulty).slice(0, n).map(q => ({ q }));
    if (t === 'oddone') items = byLevel(BANK.oddone, s.difficulty).slice(0, n).map(q => ({ q }));
    if (items.length) stages.push({ type: t, items, mult: 1 });
  }
  if (s.finalRound && preset.final) {
    const fp = pickPlayers(preset.final, p => (p.clues || []).length >= 3);
    if (fp.length) stages.push({ type: 'clues', items: fp.map(p => ({ player: p })), mult: 2, final: true });
  }
  return stages;
}

// ---------- room engine ----------
function createRoom(hostName) {
  const code = newCode();
  const room = {
    code, hostId: null, players: new Map(), phase: 'lobby',
    settings: { preset: 'standard', difficulty: 'mixed', types: TYPES.slice(), finalRound: true, stepSeconds: CONFIG.stepSeconds, choiceSeconds: CONFIG.choiceSeconds },
    stages: [], si: 0, ri: 0, round: null, timer: null, lastActive: now(), feed: [], lastReveal: null,
  };
  rooms.set(code, room);
  const p = addPlayer(room, hostName);
  room.hostId = p.id;
  return { room, p };
}
function addPlayer(room, name) {
  const p = { id: crypto.randomUUID(), token: crypto.randomUUID(), name: cleanName(name), score: 0, streak: 0, best: 0, correct: 0, lockUntil: 0, clients: new Set(), joinedAt: now() };
  room.players.set(p.id, p);
  return p;
}
const isOn = p => now() - (p.lastSeen || 0) < 7000;
function online(room) { return [...room.players.values()].filter(isOn); }
function setTimer(room, ms, fn) { clearTimeout(room.timer); room.timer = setTimeout(() => { try { fn(); } catch (e) { console.error(e); } }, ms); }

function startMatch(room) {
  room.stages = buildMatch(room);
  if (!room.stages.length) return false;
  for (const p of room.players.values()) { p.score = 0; p.streak = 0; p.best = 0; p.correct = 0; p.lockUntil = 0; }
  room.si = 0; room.ri = 0; room.lastReveal = null;
  stageIntro(room);
  return true;
}
function totalRounds(room) { return room.stages.reduce((a, s) => a + s.items.length, 0); }
function roundNumber(room) { let n = 0; for (let i = 0; i < room.si; i++) n += room.stages[i].items.length; return n + room.ri + 1; }

function stageIntro(room) {
  room.phase = 'intro'; room.round = null; room.feed = [];
  room.introEndsAt = now() + CONFIG.introSeconds * 1000;
  broadcast(room);
  setTimer(room, CONFIG.introSeconds * 1000, () => startRound(room));
}
function startRound(room) {
  const st = room.stages[room.si];
  const item = st.items[room.ri];
  const r = { type: st.type, mult: st.mult, final: !!st.final, step: 0, answers: [], winner: null, startedAt: now() };
  if (st.type === 'clues' || st.type === 'career') {
    r.player = item.player;
    r.steps = st.type === 'clues' ? item.player.clues.slice(0, 5) : item.player.career.map(k => BANK.clubs[k] || { en: k, ar: k });
    r.stepMs = room.settings.stepSeconds * 1000;
    r.stepEndsAt = now() + r.stepMs;
    setTimer(room, r.stepMs, () => nextStep(room));
  } else {
    r.q = item.q;
    // shuffle option order but keep the answer index
    const order = shuffle(item.q.options.map((_, i) => i));
    r.order = order;
    r.endsAt = now() + room.settings.choiceSeconds * 1000;
    r.choiceMs = room.settings.choiceSeconds * 1000;
    setTimer(room, r.choiceMs, () => reveal(room));
  }
  room.round = r; room.phase = 'question'; room.feed = [];
  for (const p of room.players.values()) p.lockUntil = 0;
  broadcast(room);
}
function nextStep(room) {
  const r = room.round; if (!r || room.phase !== 'question') return;
  if (r.step + 1 >= r.steps.length) return reveal(room);
  r.step++; r.stepEndsAt = now() + r.stepMs;
  setTimer(room, r.stepMs, () => nextStep(room));
  broadcast(room);
}
function stepPoints(r) {
  const n = r.steps.length;
  const base = CONFIG.points.guessMax - Math.round((CONFIG.points.guessMax - CONFIG.points.guessMin) * (r.step / Math.max(1, n - 1)));
  const frac = Math.max(0, Math.min(1, (r.stepEndsAt - now()) / r.stepMs));
  const speed = Math.round(CONFIG.points.speedBonusMax * frac);
  return { base, speed };
}
function streakMult(streak) { return 1 + Math.min(CONFIG.points.streakStep * Math.max(0, streak - 1), CONFIG.points.streakMaxExtra); }

function guess(room, p, text) {
  const r = room.round;
  if (room.phase !== 'question' || !r || (r.type !== 'clues' && r.type !== 'career')) return { error: 'not_now' };
  if (now() < p.lockUntil) return { error: 'locked', until: p.lockUntil };
  text = String(text || '').trim().slice(0, 40);
  if (!text) return { error: 'empty' };
  if (isMatch(text, r.player)) {
    const { base, speed } = stepPoints(r);
    p.streak++; p.correct++; p.best = Math.max(p.best, p.streak);
    const mult = streakMult(p.streak);
    const pts = Math.round((base + speed) * mult * r.mult);
    p.score += pts;
    for (const o of room.players.values()) if (o !== p) o.streak = 0;
    r.winner = { id: p.id, name: p.name, pts, base, speed, mult, step: r.step + 1, ms: now() - r.startedAt };
    room.feed.push({ name: p.name, ok: true });
    reveal(room);
    return { ok: true, pts };
  }
  const pen = CONFIG.points.wrongPenalty;
  p.score = Math.max(0, p.score - pen);
  p.lockUntil = now() + CONFIG.wrongLockSeconds * 1000;
  room.feed.push({ name: p.name, text, ok: false });
  if (room.feed.length > 30) room.feed.shift();
  broadcast(room);
  return { ok: false, penalty: pen, until: p.lockUntil };
}
function choose(room, p, idx) {
  const r = room.round;
  if (room.phase !== 'question' || !r || (r.type !== 'quiz' && r.type !== 'oddone')) return { error: 'not_now' };
  if (r.answers.find(a => a.id === p.id)) return { error: 'already' };
  idx = Number(idx);
  if (!(idx >= 0 && idx < r.q.options.length)) return { error: 'bad' };
  const ms = now() - r.startedAt;
  const correct = idx === r.q.answer;
  r.answers.push({ id: p.id, name: p.name, idx, correct, ms });
  room.feed.push({ name: p.name, answered: true });
  const on = online(room);
  if (on.every(o => r.answers.find(a => a.id === o.id))) reveal(room); else broadcast(room);
  return { ok: true };
}
function reveal(room) {
  const r = room.round; if (!r || room.phase !== 'question') return;
  clearTimeout(room.timer);
  const summary = { type: r.type, final: r.final, mult: r.mult };
  if (r.type === 'clues' || r.type === 'career') {
    if (!r.winner) for (const p of room.players.values()) p.streak = 0;
    summary.answer = r.player.names; summary.winner = r.winner;
    summary.steps = r.steps; summary.stepsShown = r.step + 1;
    summary.fact = r.player.fact || null;
  } else {
    const correctOnes = r.answers.filter(a => a.correct).sort((a, b) => a.ms - b.ms);
    const P = CONFIG.points;
    summary.results = r.answers.slice().sort((a, b) => a.ms - b.ms).map(a => {
      const p = room.players.get(a.id); let pts = 0;
      if (a.correct && p) {
        const frac = Math.max(0, 1 - a.ms / r.choiceMs);
        p.streak++; p.correct++; p.best = Math.max(p.best, p.streak);
        pts = Math.round((P.choiceBase + P.choiceSpeedMax * frac + (correctOnes[0] === a ? P.fastestBonus : 0)) * streakMult(p.streak) * r.mult);
        p.score += pts;
      } else if (p) p.streak = 0;
      return { name: a.name, idx: a.idx, correct: a.correct, ms: a.ms, pts, fastest: correctOnes[0] === a };
    });
    const answered = new Set(r.answers.map(a => a.id));
    for (const p of room.players.values()) if (!answered.has(p.id)) p.streak = 0;
    summary.q = r.q; summary.answerIdx = r.q.answer; summary.order = r.order;
  }
  room.lastReveal = summary;
  room.phase = 'reveal';
  room.revealEndsAt = now() + CONFIG.revealSeconds * 1000;
  broadcast(room);
  setTimer(room, CONFIG.revealSeconds * 1000, () => advance(room));
}
function advance(room) {
  const st = room.stages[room.si];
  if (room.ri + 1 < st.items.length) { room.ri++; return startRound(room); }
  if (room.si + 1 < room.stages.length) { room.si++; room.ri = 0; return stageIntro(room); }
  room.phase = 'end'; room.round = null; clearTimeout(room.timer);
  broadcast(room);
}

// ---------- state for clients ----------
function view(room, me) {
  const r = room.round;
  const st = room.stages[room.si];
  const v = {
    now: now(), code: room.code, phase: room.phase, me: me.id, host: room.hostId, settings: room.settings,
    presets: Object.keys(CONFIG.presets), types: TYPES,
    players: [...room.players.values()].map(p => ({ id: p.id, name: p.name, score: p.score, streak: p.streak, best: p.best, correct: p.correct, online: isOn(p) }))
      .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name)),
    feed: room.feed.slice(-8), lockUntil: me.lockUntil,
  };
  if (room.phase !== 'lobby') {
    v.stage = st ? { type: st.type, final: !!st.final, mult: st.mult, index: room.si + 1, count: room.stages.length, rounds: st.items.length, ri: room.ri + 1 } : null;
    v.roundNo = roundNumber(room); v.totalRounds = totalRounds(room);
    v.stagesPlan = room.stages.map(s => ({ type: s.type, n: s.items.length, final: !!s.final }));
  }
  if (room.phase === 'intro') v.introEndsAt = room.introEndsAt;
  if (room.phase === 'question' && r) {
    if (r.type === 'clues' || r.type === 'career') {
      v.q = { type: r.type, steps: r.steps.slice(0, r.step + 1), stepCount: r.steps.length, step: r.step + 1, stepEndsAt: r.stepEndsAt, stepMs: r.stepMs, next: stepPoints(r).base * r.mult };
    } else {
      const mine = r.answers.find(a => a.id === me.id);
      v.q = { type: r.type, text: r.q.text || null, options: r.order.map(i => ({ i, t: r.q.options[i] })), endsAt: r.endsAt, ms: r.choiceMs, mine: mine ? mine.idx : null, answeredCount: r.answers.length };
    }
  }
  if (room.phase === 'reveal') { v.reveal = room.lastReveal; v.revealEndsAt = room.revealEndsAt; }
  return v;
}
function send(res, v) { res.write(`data: ${JSON.stringify(v)}\n\n`); }
function broadcast(room) {
  room.lastActive = now();
  for (const p of room.players.values()) { if (!p.clients.size) continue; const v = view(room, p); for (const c of p.clients) send(c, v); }
}

// ---------- http ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };
function json(res, code, obj) { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); }
function body(req) {
  return new Promise(resolve => { let d = ''; req.on('data', c => { d += c; if (d.length > 1e4) req.destroy(); }); req.on('end', () => { try { resolve(JSON.parse(d || '{}')); } catch { resolve({}); } }); });
}
function auth(b) {
  const room = rooms.get(String(b.room || '').toUpperCase());
  if (!room) return {};
  const p = room.players.get(b.pid);
  if (!p || p.token !== b.token) return { room };
  return { room, p };
}

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  try {
    if (req.method === 'GET' && u.pathname === '/events') {
      const { room, p } = auth({ room: u.searchParams.get('room'), pid: u.searchParams.get('pid'), token: u.searchParams.get('token') });
      if (!p) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache, no-transform', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
      if (res.socket) res.socket.setNoDelay(true);
      res.write(': hi\n\n');
      p.clients.add(res); p.lastSeen = now();
      broadcast(room);
      const ka = setInterval(() => res.write(': ka\n\n'), 15000);
      req.on('close', () => { clearInterval(ka); p.clients.delete(res);  broadcast(room); });
      return;
    }
    if (req.method === 'POST' && u.pathname.startsWith('/api/')) {
      const b = await body(req);
      const act = u.pathname.slice(5);
      if (act === 'create') { const { room, p } = createRoom(b.name); p.lastSeen = now(); return json(res, 200, { room: room.code, pid: p.id, token: p.token }); }
      if (act === 'join') {
        const room = rooms.get(String(b.room || '').toUpperCase().trim());
        if (!room) return json(res, 404, { error: 'no_room' });
        const mine = room.players.get(b.pid);
        if (mine && mine.token === b.token) { if (b.name) mine.name = cleanName(b.name); broadcast(room); return json(res, 200, { room: room.code, pid: mine.id, token: mine.token }); }
        const same = [...room.players.values()].find(x => x.id !== room.hostId && x.name.toLowerCase() === cleanName(b.name).toLowerCase());
        if (same) { same.token = crypto.randomUUID(); for (const c of same.clients) c.end(); same.clients.clear(); same.lastSeen = now(); broadcast(room); return json(res, 200, { room: room.code, pid: same.id, token: same.token }); }
        if (room.players.size >= CONFIG.maxPlayers) return json(res, 400, { error: 'full' });
        const p = addPlayer(room, b.name); p.lastSeen = now(); broadcast(room);
        return json(res, 200, { room: room.code, pid: p.id, token: p.token });
      }
      const { room, p } = auth(b);
      if (!room) return json(res, 404, { error: 'no_room' });
      if (!p) return json(res, 403, { error: 'auth' });
      p.lastSeen = now();
      const isHost = p.id === room.hostId;
      if (act === 'settings') {
        if (!isHost || room.phase !== 'lobby') return json(res, 403, { error: 'host_only' });
        const s = room.settings, n = b.settings || {};
        if (CONFIG.presets[n.preset]) s.preset = n.preset;
        if (Array.isArray(n.types)) s.types = TYPES.filter(t => n.types.includes(t));
        if (['easy', 'medium', 'hard', 'mixed'].includes(n.difficulty)) s.difficulty = n.difficulty;
        if (typeof n.finalRound === 'boolean') s.finalRound = n.finalRound;
        if ([8, 10, 12, 15, 20].includes(+n.stepSeconds)) s.stepSeconds = +n.stepSeconds;
        if ([10, 12, 15, 20].includes(+n.choiceSeconds)) s.choiceSeconds = +n.choiceSeconds;
        broadcast(room); return json(res, 200, { ok: true });
      }
      if (act === 'start') {
        if (!isHost) return json(res, 403, { error: 'host_only' });
        if (room.phase !== 'lobby' && room.phase !== 'end') return json(res, 400, { error: 'running' });
        if (!startMatch(room)) return json(res, 400, { error: 'empty_match' });
        return json(res, 200, { ok: true });
      }
      if (act === 'lobby') { if (!isHost) return json(res, 403, { error: 'host_only' }); clearTimeout(room.timer); room.phase = 'lobby'; room.round = null; broadcast(room); return json(res, 200, { ok: true }); }
      if (act === 'skip') { if (!isHost || room.phase !== 'question') return json(res, 403, { error: 'host_only' }); reveal(room); return json(res, 200, { ok: true }); }
      if (act === 'kick') { if (!isHost || b.target === p.id) return json(res, 403, { error: 'host_only' }); const t = room.players.get(b.target); if (t) { for (const c of t.clients) c.end(); room.players.delete(t.id); } broadcast(room); return json(res, 200, { ok: true }); }
      if (act === 'guess') return json(res, 200, guess(room, p, b.text));
      if (act === 'choose') return json(res, 200, choose(room, p, b.idx));
      if (act === 'leave') { for (const c of p.clients) c.end(); room.players.delete(p.id); if (room.hostId === p.id) { const n = room.players.values().next().value; room.hostId = n ? n.id : null; } broadcast(room); return json(res, 200, { ok: true }); }
      return json(res, 404, { error: 'unknown' });
    }
    if (req.method === 'GET' && u.pathname === '/api/state') {
      const { room, p } = auth({ room: u.searchParams.get('room'), pid: u.searchParams.get('pid'), token: u.searchParams.get('token') });
      if (!p) return json(res, 404, { error: 'gone' });
      const was = isOn(p); p.lastSeen = now(); if (!was) broadcast(room);
      return json(res, 200, view(room, p));
    }
    if (req.method === 'GET' && u.pathname === '/api/check') { const a = auth({ room: u.searchParams.get('room'), pid: u.searchParams.get('pid'), token: u.searchParams.get('token') }); return json(res, 200, { ok: !!a.p }); }
    if (req.method === 'GET' && u.pathname === '/api/info') return json(res, 200, { publicUrl: PUBLIC.url || null });
    if (req.method === 'GET' && u.pathname === '/api/health') return json(res, 200, { ok: true, rooms: rooms.size, players: BANK.players.length });
    if (req.method === 'GET') {
      let f = path.normalize(path.join(PUB, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname)));
      if (!f.startsWith(PUB + path.sep)) { res.writeHead(403); return res.end(); }
      fs.readFile(f, (err, data) => {
        if (err) { res.writeHead(404); return res.end('Not found'); }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
        res.end(data);
      });
      return;
    }
    res.writeHead(405); res.end();
  } catch (e) { console.error(e); json(res, 500, { error: 'server' }); }
});

// clean idle rooms; reload data files when they change
setInterval(() => {
  for (const r of rooms.values()) {
    if (r.phase !== 'lobby' && r.phase !== 'end') continue;
    let changed = false;
    for (const p of [...r.players.values()]) if (now() - (p.lastSeen || p.joinedAt) > 45000 && p.id !== r.hostId) { r.players.delete(p.id); changed = true; }
    if (changed) broadcast(r);
  }
}, 10000);
setInterval(() => {
  for (const [c, r] of rooms) if (online(r).length === 0 && now() - r.lastActive > 30 * 60 * 1000) { clearTimeout(r.timer); rooms.delete(c); }
}, 60 * 1000);
let reloadT;
try { fs.watch(DATA, () => { clearTimeout(reloadT); reloadT = setTimeout(() => { try { BANK = loadBank(); } catch (e) { console.error('[bank] reload failed, keeping old data:', e.message); } }, 500); }); } catch { }

const PORT = process.env.PORT || CONFIG.port || 8095;
server.on('error', e => {
  if (e.code === 'EADDRINUSE') {
    console.log(`\n*** Port ${PORT} is already in use: an older copy of the game is still running. Close it (or restart the PC) and run again.`);
    process.exit(1);
  }
  throw e;
});
server.listen(PORT, () => console.log(`Koora Challenge running on http://localhost:${PORT}`));
module.exports = { norm, isMatch, lev, PUBLIC };

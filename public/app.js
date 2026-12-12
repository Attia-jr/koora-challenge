'use strict';
// ---------- i18n ----------
const T = {
  ar: {
    title: 'تحدي الكورة', lang: 'English', yourName: 'اسمك', namePh: 'اكتب اسمك', create: 'اعمل أوضة جديدة', join: 'ادخل', codePh: 'كود الأوضة',
    or: 'أو', tagline: 'ماتش كامل من ألعاب كورة. اللي يجاوب أسرع ياخد النقط!',
    room: 'كود الأوضة', share: 'ابعت اللينك', copy: 'انسخ اللينك', copied: 'اتنسخ ✅', players: 'اللاعيبة', host: 'الهوست',
    waitingHost: 'مستنيين الهوست يبدأ الماتش...', start: 'ابدأ الماتش ▶', settings: 'إعدادات الماتش', length: 'طول الماتش',
    quick: 'سريع', standard: 'عادي', long: 'طويل', difficulty: 'المستوى', easy: 'سهل 🟢', medium: 'متوسط 🟡', hard: 'صعب 🔴', mixed: 'مكس 🎲', games: 'الألعاب', finalRound: 'جولة نهائية بنقط دبل', secPerClue: 'ثواني لكل تلميح', secPerQ: 'ثواني لكل سؤال',
    g_clues: '5 تلميحات', g_career: 'مسيرة اللاعب', g_quiz: 'أسئلة سريعة', g_oddone: 'مين الغريب؟',
    d_clues: 'التلميحات بتظهر واحدة ورا التانية. اكتب اسم اللاعب. أول واحد يجاوب صح ياخد النقط، وكل ما تجاوب بدري تاخد أكتر.',
    d_career: 'الأندية اللي لعب لها بتظهر بالترتيب. اعرف مين اللاعب قبل الباقيين.',
    d_quiz: 'سؤال و4 اختيارات. كل اللي يجاوب صح ياخد نقط، والأسرع ياخد أكتر + بونص.',
    d_oddone: '4 اختيارات، واحد منهم مش زي الباقيين. اختاره بسرعة!',
    d_final: 'الجولة النهائية: النقط دبل! كل حاجة ممكن تتقلب.',
    final: 'النهائي', x2: 'نقط ×2', roundOf: (a, b) => `جولة ${a} من ${b}`, clue: 'تلميح', worth: n => `قيمتها دلوقتي: ${n} نقطة`,
    guessPh: 'مين اللاعب؟', send: 'جاوب', locked: s => `غلط! استنى ${s} ث`, wrongPen: p => `غلط ❌ -${p}`, correct: p => `صح! +${p} 🎉`,
    oddQ: 'مين الغريب فيهم؟', answered: n => `${n} جاوبوا`, waitOthers: 'جاوبت ✅ مستنيين الباقيين...',
    answerWas: 'الإجابة', nobody: 'محدش عرفها 😅', got: (n, p) => `<b>${n}</b> جابها وخد <span class="pts">+${p}</span>`, atClue: s => `من التلميح رقم ${s}`,
    speed: 'سرعة', streak: 'ستريك', fastest: '⚡ الأسرع', next: 'الجولة الجاية بعد', scoreboard: 'الترتيب', end: 'نهاية الماتش 🏆',
    again: 'ماتش جديد', lobby: 'ارجع للأوضة', leave: 'اخرج', best: 'أحسن ستريك', correctN: 'إجابات صح', you: 'إنت',
    noRoom: 'الأوضة دي مش موجودة', full: 'الأوضة مليانة', needName: 'اكتب اسمك الأول', skip: 'تخطي ⏭', conn: 'بيتوصل...', kick: 'طرد',
    stageOf: (a, b) => `المرحلة ${a} من ${b}`, rounds: n => `${n} جولات`, startsIn: 'بتبدأ بعد', winner: 'البطل', pts: 'نقطة', why: 'ليه؟', sec: 'ث',
    shareText: (c, u) => `تعالى العب معايا تحدي الكورة ⚽ كود الأوضة ${c}\n${u}`, emptyMatch: 'اختار لعبة واحدة على الأقل'
  },
  en: {
    title: 'Koora Challenge', lang: 'عربي', yourName: 'Your name', namePh: 'Type your name', create: 'Create a new room', join: 'Join', codePh: 'Room code',
    or: 'or', tagline: 'A full match of football mini-games. Fastest correct answer takes the points!',
    room: 'Room code', share: 'Share link', copy: 'Copy link', copied: 'Copied ✅', players: 'Players', host: 'Host',
    waitingHost: 'Waiting for the host to start...', start: 'Start match ▶', settings: 'Match settings', length: 'Match length',
    quick: 'Quick', standard: 'Standard', long: 'Long', difficulty: 'Difficulty', easy: 'Easy 🟢', medium: 'Medium 🟡', hard: 'Hard 🔴', mixed: 'Mixed 🎲', games: 'Mini-games', finalRound: 'Final round with double points', secPerClue: 'Seconds per clue', secPerQ: 'Seconds per question',
    g_clues: '5 Clues', g_career: 'Career Path', g_quiz: 'Quick Quiz', g_oddone: 'Odd One Out',
    d_clues: 'Clues appear one by one. Type the player\'s name. First correct answer takes the points, earlier = more points.',
    d_career: 'The player\'s clubs appear in order. Name him before everyone else.',
    d_quiz: 'One question, 4 options. Everyone who is right scores, faster = more, plus a bonus for the fastest.',
    d_oddone: '4 options, one doesn\'t belong. Pick it fast!',
    d_final: 'Final round: double points! Anything can happen.',
    final: 'FINAL', x2: 'Points ×2', roundOf: (a, b) => `Round ${a} of ${b}`, clue: 'Clue', worth: n => `Worth now: ${n} pts`,
    guessPh: 'Who is the player?', send: 'Guess', locked: s => `Wrong! Wait ${s}s`, wrongPen: p => `Wrong ❌ -${p}`, correct: p => `Correct! +${p} 🎉`,
    oddQ: 'Which one is the odd one out?', answered: n => `${n} answered`, waitOthers: 'Answered ✅ waiting for others...',
    answerWas: 'Answer', nobody: 'Nobody got it 😅', got: (n, p) => `<b>${n}</b> got it: <span class="pts">+${p}</span>`, atClue: s => `on clue ${s}`,
    speed: 'speed', streak: 'streak', fastest: '⚡ Fastest', next: 'Next round in', scoreboard: 'Standings', end: 'Full time 🏆',
    again: 'New match', lobby: 'Back to room', leave: 'Leave', best: 'Best streak', correctN: 'Correct', you: 'you',
    noRoom: 'Room not found', full: 'Room is full', needName: 'Enter your name first', skip: 'Skip ⏭', conn: 'Connecting...', kick: 'Kick',
    stageOf: (a, b) => `Stage ${a} of ${b}`, rounds: n => `${n} rounds`, startsIn: 'Starts in', winner: 'Champion', pts: 'pts', why: 'Why?', sec: 's',
    shareText: (c, u) => `Play Koora Challenge with me ⚽ Room code ${c}\n${u}`, emptyMatch: 'Pick at least one mini-game'
  }
};
const ICON = { clues: '🕵️', career: '🧳', quiz: '⚡', oddone: '🧩' };
let lang = localStorage.getItem('kc_lang') || 'ar';
const t = (k, ...a) => { const v = T[lang][k]; return typeof v === 'function' ? v(...a) : (v ?? k); };
const L = o => (o && typeof o === 'object') ? (o[lang] ?? o.en ?? '') : (o ?? '');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = s => document.querySelector(s);
const app = $('#app');

function applyLang() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = t(e.dataset.t));
  $('#langBtn').textContent = t('lang');
  render(true);
}
$('#langBtn').onclick = () => { lang = lang === 'ar' ? 'en' : 'ar'; localStorage.setItem('kc_lang', lang); applyLang(); };

// ---------- sound ----------
let actx;
function beep(type) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const seq = { ok: [[660, .08], [880, .08], [1320, .16]], bad: [[220, .18]], tick: [[900, .05]], clue: [[520, .07], [700, .07]], end: [[523, .12], [659, .12], [784, .12], [1046, .3]] }[type] || [];
    let at = actx.currentTime;
    for (const [f, d] of seq) { const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = f; o.type = 'triangle'; g.gain.setValueAtTime(.12, at); g.gain.exponentialRampToValueAtTime(.001, at + d); o.connect(g).connect(actx.destination); o.start(at); o.stop(at + d); at += d; }
  } catch { }
}
function toast(msg, cls = '', ms = 1600) { const el = $('#toast'); el.className = 'toast ' + cls; el.innerHTML = msg; clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.add('hidden'), ms); }

// ---------- session & api ----------
let S = JSON.parse(localStorage.getItem('kc_sess') || 'null'); // {room,pid,token}
let state = null, offset = 0, es = null, PUBLIC_URL = null;
function loadInfo() { fetch('/api/info').then(r => r.json()).then(i => { if (i.publicUrl && i.publicUrl !== PUBLIC_URL) { PUBLIC_URL = i.publicUrl; uiKey = ''; render(); } }).catch(() => { }); }
loadInfo(); setInterval(() => { if (!PUBLIC_URL) loadInfo(); }, 5000);
async function api(act, data = {}) {
  const r = await fetch('/api/' + act, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...(S || {}), ...data }) });
  return r.json().catch(() => ({ error: 'server' }));
}
function saveSess(s) { S = s; localStorage.setItem('kc_sess', JSON.stringify(s)); localStorage.setItem('kc_last', JSON.stringify(s)); }
function busy(on) { ['#cr', '#jn'].forEach(id => { const b = $(id); if (b) b.disabled = on; }); }
function connect() {
  if (!state) app.innerHTML = `<div class="card center mut">${t('conn')}</div>`;
  if (es) es.close();
  es = new EventSource(`/events?room=${encodeURIComponent(S.room)}&pid=${encodeURIComponent(S.pid)}&token=${encodeURIComponent(S.token)}`);
  es.onmessage = e => { lastSse = Date.now(); const s = JSON.parse(e.data); offset = s.now - Date.now(); onState(s); };
  es.onerror = () => {
    if (!es || es.readyState !== EventSource.CLOSED) return; // browser retries by itself
    es = null;
    // connection dropped for good (tunnel hiccup / server restart): reconnect if our seat still exists
    fetch(`/api/check?room=${encodeURIComponent(S.room)}&pid=${encodeURIComponent(S.pid)}&token=${encodeURIComponent(S.token)}`)
      .then(r => r.json()).then(c => {
        if (c.ok) setTimeout(connect, 1000);
        else { const code = S && S.room; state = null; localStorage.removeItem('kc_sess'); S = null; showHome(code); }
      }).catch(() => setTimeout(connect, 2000));
  };
  history.replaceState(null, '', '?room=' + S.room);
}
const snow = () => Date.now() + offset;
let lastSse = 0, polling = false;
setInterval(async () => {
  if (!S || polling) return; polling = true;
  try {
    const r = await fetch(`/api/state?room=${encodeURIComponent(S.room)}&pid=${encodeURIComponent(S.pid)}&token=${encodeURIComponent(S.token)}`, { cache: 'no-store' });
    if (r.status === 404) { if (es) es.close(); es = null; const code = S.room; state = null; localStorage.removeItem('kc_sess'); S = null; showHome(code); }
    else if (r.ok && Date.now() - lastSse > 2500) { const s = await r.json(); offset = s.now - Date.now(); onState(s); }
  } catch { } finally { polling = false; }
}, 1500);

// ---------- render ----------
let prev = null, uiKey = '';
function onState(s) {
  const p = prev; prev = state = s;
  if (p && s.phase === 'question' && s.q && p.q && s.q.step > p.q.step) beep('clue');
  if (p && p.phase !== 'end' && s.phase === 'end') beep('end');
  render();
}
function me() { return state.players.find(p => p.id === state.me) || { score: 0, streak: 0 }; }
function isHost() { return state.host === state.me; }

function render(force) {
  if (!state) return;
  const s = state, m = me();
  const ms = $('#myScore'); ms.classList.toggle('hidden', s.phase === 'lobby'); ms.textContent = `${m.score} ${m.streak > 1 ? '🔥' + m.streak : ''}`;
  // Only rebuild when structure changes; timers update in the tick loop
  const key = [lang, s.phase, s.roundNo, s.q && s.q.step, s.q && s.q.mine, s.q && s.q.answeredCount, JSON.stringify(s.players.map(p => [p.id, p.score, p.online, p.name])), JSON.stringify(s.feed), s.lockUntil, JSON.stringify(s.settings), s.host].join('|');
  if (!force && key === uiKey) return;
  const keepInput = document.activeElement && document.activeElement.id === 'g' ? document.activeElement.value : null;
  uiKey = key;
  ({ lobby: vLobby, intro: vIntro, question: vQuestion, reveal: vReveal, end: vEnd }[s.phase] || vLobby)();
  if (keepInput !== null && $('#g')) { const g = $('#g'); g.value = keepInput; g.focus(); }
}

function showHome(code) {
  state = null; uiKey = '';
  $('#myScore').classList.add('hidden');
  const name = localStorage.getItem('kc_name') || '';
  app.innerHTML = `
  <div class="hero"><div class="big">⚽🏆</div><h1>${t('title')}</h1><div class="mut">${t('tagline')}</div></div>
  <div class="card">
    <div class="lbl">${t('yourName')}</div><input id="nm" maxlength="18" placeholder="${t('namePh')}" value="${esc(name)}">
    <div style="height:12px"></div>
    <button id="cr">${t('create')}</button>
    <div class="or">${t('or')}</div>
    <div class="row"><input id="cd" class="ltr" maxlength="4" placeholder="${t('codePh')}" value="${esc(code || '')}" style="text-transform:uppercase;text-align:center;letter-spacing:4px;font-weight:800"><button id="jn" class="blue" style="flex:.6">${t('join')}</button></div>
  </div>`;
  const nm = () => { const v = $('#nm').value.trim(); if (!v) { toast(t('needName'), 'bad'); $('#nm').focus(); return null; } localStorage.setItem('kc_name', v); return v; };
  $('#cr').onclick = async () => { const n = nm(); if (!n) return; busy(true); const r = await api('create', { name: n }); busy(false); if (r.pid) { saveSess(r); connect(); } };
  $('#jn').onclick = async () => {
    const n = nm(); if (!n) return; const c = $('#cd').value.trim().toUpperCase();
    const old = JSON.parse(localStorage.getItem('kc_last') || 'null'); busy(true);
    const r = await api('join', { name: n, room: c, pid: old && old.room === c ? old.pid : null, token: old && old.room === c ? old.token : null });
    busy(false);
    if (r.pid) { saveSess(r); connect(); } else toast(t(r.error === 'full' ? 'full' : 'noRoom'), 'bad');
  };
  if (code) $('#nm').focus();
}

function plist(withScore, kick) {
  return `<ul class="plist">${state.players.map((p, i) => `<li><span class="dot ${p.online ? '' : 'off'}"></span>
    ${withScore ? `<b>${i + 1}</b>` : ''}<span class="nm">${esc(p.name)} ${p.id === state.host ? '👑' : ''} ${p.id === state.me ? `<span class="mut small">(${t('you')})</span>` : ''} ${p.streak > 1 ? '🔥' + p.streak : ''}</span>
    ${withScore ? `<span class="sc">${p.score}</span>` : ''}
    ${kick && p.id !== state.me ? `<button class="ghost small" data-kick="${p.id}">${t('kick')}</button>` : ''}</li>`).join('')}</ul>`;
}
function bindKick() { app.querySelectorAll('[data-kick]').forEach(b => b.onclick = () => api('kick', { target: b.dataset.kick })); }

function vLobby() {
  const s = state, h = isHost(), st = s.settings;
  const link = `${PUBLIC_URL || location.origin}/?room=${s.code}`;
  const chip = (on, attr, label) => `<span class="chip ${on ? 'on' : ''}" ${attr}>${label}</span>`;
  app.innerHTML = `
  <div class="card center"><div class="lbl">${t('room')}</div><div class="code">${s.code}</div>
    <div class="row" style="margin-top:10px"><button class="ghost" id="cp">${t('copy')}</button><button class="blue" id="sh">${t('share')}</button></div></div>
  <div class="card"><h2>${t('players')} (${s.players.length})</h2>${plist(false, h)}</div>
  ${h ? `<div class="card"><h2>${t('settings')}</h2>
    <div class="lbl">${t('length')}</div><div class="chips">${s.presets.map(p => chip(st.preset === p, `data-preset="${p}"`, t(p))).join('')}</div>
    <div class="lbl">${t('difficulty')}</div><div class="chips">${['easy', 'medium', 'hard', 'mixed'].map(d => chip(st.difficulty === d, `data-diff="${d}"`, t(d))).join('')}</div>
    <div class="lbl">${t('games')}</div><div class="chips">${s.types.map(g => chip(st.types.includes(g), `data-type="${g}"`, ICON[g] + ' ' + t('g_' + g))).join('')}</div>
    <div class="lbl">&nbsp;</div><div class="chips">${chip(st.finalRound, 'data-final', '🔥 ' + t('finalRound'))}</div>
    <div class="lbl">${t('secPerClue')}</div><div class="chips">${[8, 10, 12, 15, 20].map(n => chip(st.stepSeconds === n, `data-step="${n}"`, n)).join('')}</div>
    <div class="lbl">${t('secPerQ')}</div><div class="chips">${[10, 12, 15, 20].map(n => chip(st.choiceSeconds === n, `data-choice="${n}"`, n)).join('')}</div>
    <div style="height:14px"></div><button id="go">${t('start')}</button></div>`
      : `<div class="card center mut">${t('waitingHost')}<div style="margin-top:8px"><span class="badge">${t(st.difficulty)}</span> <span class="badge">${t(st.preset)}</span></div></div>`}
  <button class="ghost" id="lv">${t('leave')}</button>`;
  $('#cp').onclick = () => { navigator.clipboard?.writeText(link).then(() => toast(t('copied'), 'ok')).catch(() => prompt('', link)); };
  $('#sh').onclick = () => { const txt = t('shareText', s.code, link); if (navigator.share) navigator.share({ text: txt }).catch(() => { }); else window.open('https://wa.me/?text=' + encodeURIComponent(txt)); };
  $('#lv').onclick = async () => { await api('leave'); es && es.close(); localStorage.removeItem('kc_sess'); S = null; history.replaceState(null, '', '/'); showHome(); };
  bindKick();
  if (!h) return;
  const set = n => api('settings', { settings: { ...st, ...n } });
  app.querySelectorAll('[data-preset]').forEach(e => e.onclick = () => set({ preset: e.dataset.preset }));
  app.querySelectorAll('[data-type]').forEach(e => e.onclick = () => { const ty = e.dataset.type; set({ types: st.types.includes(ty) ? st.types.filter(x => x !== ty) : [...st.types, ty] }); });
  app.querySelectorAll('[data-diff]').forEach(e => e.onclick = () => set({ difficulty: e.dataset.diff }));
  app.querySelector('[data-final]').onclick = () => set({ finalRound: !st.finalRound });
  app.querySelectorAll('[data-step]').forEach(e => e.onclick = () => set({ stepSeconds: +e.dataset.step }));
  app.querySelectorAll('[data-choice]').forEach(e => e.onclick = () => set({ choiceSeconds: +e.dataset.choice }));
  $('#go').onclick = async () => { beep('tick'); const r = await api('start'); if (r.error === 'empty_match') toast(t('emptyMatch'), 'bad'); };
}

function stageBadge() {
  const st = state.stage; if (!st) return '';
  return `${st.final ? `<span class="badge final">🔥 ${t('final')} · ${t('x2')}</span>` : `<span class="badge">${ICON[st.type]} ${t('g_' + st.type)}</span>`}`;
}
function miniBoard() {
  return `<div class="mini">${state.players.filter(p => p.online || p.score).slice(0, 12).map((p, i) => `<span class="${p.id === state.me ? 'me' : ''}">${i + 1}. ${esc(p.name)} <b>${p.score}</b>${p.streak > 1 ? ' 🔥' + p.streak : ''}</span>`).join('')}</div>`;
}

function vIntro() {
  const st = state.stage;
  app.innerHTML = `<div class="card intro">
    <div class="mut">${t('stageOf', st.index, st.count)} · ${t('rounds', st.rounds)} · ${t(state.settings.difficulty)}</div>
    <div class="ic">${st.final ? '🔥' : ICON[st.type]}</div>
    <div class="nm">${st.final ? t('final') + ' · ' + t('g_' + st.type) : t('g_' + st.type)}</div>
    <div class="mut">${st.final ? t('d_final') : t('d_' + st.type)}</div>
    <div style="margin-top:16px" class="mut small">${t('startsIn')}</div><div class="count" id="cnt"></div>
    <div class="plan">${state.stagesPlan.map((x, i) => `<span class="badge" style="${i + 1 === st.index ? 'border-color:var(--acc);color:var(--acc)' : 'opacity:.6'}">${x.final ? '🔥' : ICON[x.type]} ${x.n}</span>`).join('')}</div>
  </div>${miniBoard()}`;
}

function vQuestion() {
  const s = state, q = s.q, h = isHost();
  const head = `<div class="meta"><span>${t('roundOf', s.roundNo, s.totalRounds)}</span>${stageBadge()}</div>`;
  if (q.type === 'clues' || q.type === 'career') {
    const career = q.type === 'career';
    const items = q.steps.map((c, i) => `<li class="${i === q.steps.length - 1 ? 'new' : ''}"><b>${i + 1}</b><span>${esc(L(c))}</span></li>`);
    app.innerHTML = `${head}
    <div class="card">
      <div class="meta"><span>${career ? '🧳 ' + t('g_career') : `${t('clue')} ${q.step}/${q.stepCount}`}</span><span class="pill">${t('worth', q.next)}</span></div>
      <div class="bar" id="bar"><i></i></div>
      <ul class="clues ${career ? 'career' : ''}">${career ? items.join('<div class="arrow">⬇</div>') : items.join('')}</ul>
      <div class="feed">${s.feed.map(f => f.ok ? `<span>✅ ${esc(f.name)}</span>` : `<span>${esc(f.name)}: <span class="x">${esc(f.text)}</span></span>`).join('')}</div>
      <form class="guess" id="gf"><input id="g" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="${t('guessPh')}"><button id="gb">${t('send')}</button></form>
      <div class="small mut center" id="lock"></div>
    </div>${miniBoard()}${h ? `<div style="height:8px"></div><button class="ghost small" id="sk">${t('skip')}</button>` : ''}`;
    $('#gf').onsubmit = async e => {
      e.preventDefault(); const inp = $('#g'); const v = inp.value.trim(); if (!v) return;
      if (snow() < state.lockUntil) return;
      inp.value = '';
      const r = await api('guess', { text: v });
      if (r.ok) { beep('ok'); toast(t('correct', r.pts), 'ok', 2200); }
      else if (r.ok === false) { beep('bad'); toast(t('wrongPen', r.penalty), 'bad'); $('#gf').classList.add('shake'); setTimeout(() => $('#gf') && $('#gf').classList.remove('shake'), 400); }
    };
    if (!('ontouchstart' in window)) $('#g').focus();
  } else {
    const answered = q.mine !== null && q.mine !== undefined;
    app.innerHTML = `${head}
    <div class="card">
      <h2>${q.type === 'oddone' ? '🧩 ' + t('oddQ') : '⚡ ' + esc(L(q.text))}</h2>
      <div class="bar" id="bar"><i></i></div>
      <div class="opts">${q.options.map(o => `<button data-i="${o.i}" class="${q.mine === o.i ? 'sel' : ''}" ${answered ? 'disabled' : ''}>${esc(L(o.t))}</button>`).join('')}</div>
      <div class="small mut center" style="margin-top:10px">${answered ? t('waitOthers') + ' · ' : ''}${t('answered', q.answeredCount)}</div>
    </div>${miniBoard()}${h ? `<div style="height:8px"></div><button class="ghost small" id="sk">${t('skip')}</button>` : ''}`;
    app.querySelectorAll('.opts button').forEach(b => b.onclick = async () => { beep('tick'); app.querySelectorAll('.opts button').forEach(x => x.disabled = true); b.classList.add('sel'); await api('choose', { idx: +b.dataset.i }); });
  }
  const sk = $('#sk'); if (sk) sk.onclick = () => api('skip');
}

function vReveal() {
  const s = state, r = s.reveal;
  let body = '';
  if (r.type === 'clues' || r.type === 'career') {
    const w = r.winner;
    body = `<div class="lbl center">${t('answerWas')}</div><div class="answer">${esc(L(r.answer))}</div>
      <div class="win">${w ? t('got', esc(w.name), w.pts) + `<div class="small mut">${t('atClue', w.step)} · ${t('speed')} +${w.speed}${w.mult > 1 ? ` · ${t('streak')} ×${w.mult}` : ''}${r.mult > 1 ? ` · ×${r.mult}` : ''} · ${(w.ms / 1000).toFixed(1)}${t('sec')}</div>` : t('nobody')}</div>
      ${r.type === 'career' ? `<div class="small mut center" style="margin-top:8px">${r.steps.map(x => esc(L(x))).join(' → ')}</div>` : ''}`;
  } else {
    const correct = r.q.options[r.answerIdx];
    body = `${r.type === 'quiz' ? `<div class="mut center">${esc(L(r.q.text))}</div>` : ''}
      <div class="lbl center">${t('answerWas')}</div><div class="answer">${esc(L(correct))}</div>
      ${r.q.why ? `<div class="center mut">${esc(L(r.q.why))}</div>` : ''}
      <table class="res">${r.results.map(x => `<tr><td>${x.correct ? '✅' : '❌'} ${esc(x.name)} ${x.fastest ? t('fastest') : ''}</td><td class="mut ltr">${(x.ms / 1000).toFixed(1)}${t('sec')}</td><td class="pts">${x.pts ? '+' + x.pts : ''}</td></tr>`).join('') || `<tr><td class="mut">${t('nobody')}</td></tr>`}</table>`;
  }
  app.innerHTML = `<div class="meta"><span>${t('roundOf', s.roundNo, s.totalRounds)}</span>${stageBadge()}</div>
    <div class="card">${body}<div class="small mut center" style="margin-top:12px">${t('next')} <b id="cnt"></b></div></div>
    <div class="card"><h2>${t('scoreboard')}</h2>${plist(true)}</div>`;
}

function vEnd() {
  const s = state, ps = s.players, h = isHost();
  const pod = (p, cls, medal) => p ? `<div class="pod ${cls}"><div class="n">${esc(p.name)}</div><div class="s">${p.score}</div><div class="blk">${medal}</div></div>` : '<div class="pod"></div>';
  app.innerHTML = `<div class="center"><h1>${t('end')}</h1>${ps[0] ? `<div class="mut">${t('winner')}: <b style="color:var(--acc)">${esc(ps[0].name)}</b></div>` : ''}</div>
    <div class="podium">${pod(ps[1], 'p2', '🥈')}${pod(ps[0], 'p1', '🥇')}${pod(ps[2], 'p3', '🥉')}</div>
    <div class="card"><table class="res">${ps.map((p, i) => `<tr><td><b>${i + 1}</b> ${esc(p.name)} ${p.id === s.me ? `<span class="mut small">(${t('you')})</span>` : ''}</td><td class="mut small">✅ ${p.correct} · 🔥 ${p.best}</td><td class="pts">${p.score}</td></tr>`).join('')}</table>
    <div class="small mut" style="margin-top:6px">✅ ${t('correctN')} · 🔥 ${t('best')}</div></div>
    ${h ? `<div class="row"><button id="ag">${t('again')}</button><button class="ghost" id="lb">${t('lobby')}</button></div>` : `<div class="card center mut">${t('waitingHost')}</div>`}`;
  if (h) { $('#ag').onclick = () => api('start'); $('#lb').onclick = () => api('lobby'); }
}

// ---------- timers ----------
setInterval(() => {
  if (!state) return;
  const s = state, n = snow();
  const bar = $('#bar');
  if (s.phase === 'question' && s.q && bar) {
    const end = s.q.stepEndsAt || s.q.endsAt, dur = s.q.stepMs || s.q.ms;
    const f = Math.max(0, Math.min(1, (end - n) / dur));
    bar.firstElementChild.style.width = (f * 100) + '%'; bar.classList.toggle('warn', f < .25);
  }
  const lk = $('#lock');
  if (lk) { const left = Math.ceil((s.lockUntil - n) / 1000); lk.textContent = left > 0 ? t('locked', left) : ''; const gb = $('#gb'); if (gb) gb.disabled = left > 0; }
  const cnt = $('#cnt');
  if (cnt) { const end = s.phase === 'intro' ? s.introEndsAt : s.revealEndsAt; cnt.textContent = Math.max(0, Math.ceil((end - n) / 1000)); }
}, 150);

// ---------- boot ----------
document.querySelectorAll('[data-t]').forEach(e => e.textContent = t(e.dataset.t));
$('#langBtn').textContent = t('lang');
document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
const urlRoom = (new URLSearchParams(location.search).get('room') || '').toUpperCase();
const last = JSON.parse(localStorage.getItem('kc_last') || 'null');
if (!S && last && urlRoom && last.room === urlRoom) S = last;
if (S && (!urlRoom || urlRoom === S.room)) { app.innerHTML = `<div class="card center mut">${t('conn')}</div>`; connect(); }
else showHome(urlRoom);

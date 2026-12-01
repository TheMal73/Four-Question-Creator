(function () {
  'use strict';

  const TOPICS = window.GCSE_TOPICS;
  const byId = new Map(TOPICS.map((t) => [t.id, t]));
  const GROUPS = [...new Set(TOPICS.map((t) => t.group))];
  const DEFAULT = { topics: ['addFrac', 'expandDouble', 'percentOf', 'pythagoras'], perQ: 1, titles: true, style: 'fluency', ctx: 'general' };
  // Question styles: short fluency questions, or exam-style 3-mark questions in context.
  const STYLES = { fluency: 'Fluency', F: 'Grade 3-4', H: 'Grade 4+' };
  const validStyle = (v) => (v === 'F' || v === 'H' ? v : 'fluency');
  // Vocational contexts for exam-style questions: 'general', 'mixed', or one area's id.
  const CONTEXTS = window.GCSE_CONTEXTS || [];
  const VOC = window.GCSE_VOCATIONAL || {};
  const ctxById = new Map(CONTEXTS.map((c) => [c.id, c]));
  const validCtx = (v) => (v === 'mixed' || ctxById.has(v) ? v : 'general');
  const LETTERS = 'abc';
  const STORE_KEY = 'fqc-config';

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } },
  };

  const state = { ...DEFAULT, resolved: [], sets: [], revealed: [false, false, false, false], expanded: null };
  const ICON_EXPAND = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3h7v7M10 21H3v-7M21 3l-7.5 7.5M3 21l7.5-7.5"/></svg>';
  const ICON_REDUCE = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg>';

  const $ = (id) => document.getElementById(id);
  const grid = $('grid');
  const setup = $('setup');
  const form = $('setupForm');

  // ---------- config <-> URL ----------
  function validConfig(c) {
    return c && Array.isArray(c.topics) && c.topics.length === 4 &&
      c.topics.every((id) => id === 'random' || byId.has(id));
  }
  function parseHash() {
    const p = new URLSearchParams(location.hash.slice(1));
    const cfg = {
      topics: (p.get('q') || '').split(','),
      perQ: Math.min(3, Math.max(1, parseInt(p.get('n'), 10) || 1)),
      titles: p.get('h') !== '0',
      style: validStyle(p.get('s')),
      ctx: validCtx(p.get('c')),
    };
    return validConfig(cfg) ? cfg : null;
  }
  const hashFor = (c) => `q=${c.topics.join(',')}&n=${c.perQ}${c.titles ? '' : '&h=0'}${validStyle(c.style) !== 'fluency' ? `&s=${c.style}` : ''}${validCtx(c.ctx) !== 'general' ? `&c=${c.ctx}` : ''}`;
  function savedConfig() {
    try { const c = JSON.parse(store.get(STORE_KEY)); return validConfig(c) ? c : null; } catch (e) { return null; }
  }

  // ---------- quadrants ----------
  for (let i = 0; i < 4; i++) {
    const s = document.createElement('section');
    s.className = `quad c${i + 1}`;
    s.dataset.i = i;
    s.innerHTML = `
      <div class="qhead">
        <span class="badge">${i + 1}</span>
        <h2 class="qtitle"></h2>
        <div class="qactions">
          <button type="button" class="qbtn new" title="New question" aria-label="New question for quadrant ${i + 1}">↻</button>
          <button type="button" class="qbtn reveal" aria-pressed="false">Answer</button>
          <button type="button" class="qbtn expand" aria-pressed="false" title="Enlarge to full screen" aria-label="Enlarge question ${i + 1} to full screen">${ICON_EXPAND}</button>
        </div>
      </div>
      <div class="qbody"></div>
      <div class="qans" hidden></div>`;
    grid.appendChild(s);
  }

  grid.addEventListener('click', (e) => {
    const s = e.target.closest('.quad');
    if (!s) return;
    const i = Number(s.dataset.i);
    if (e.target.closest('.new')) refresh(i);
    else if (e.target.closest('.reveal')) toggleReveal(i);
    else if (e.target.closest('.expand')) toggleExpand(i);
  });

  // ---------- enlarge one question ----------
  function setExpanded(i, on) {
    const s = grid.children[i], b = s.querySelector('.expand');
    s.classList.toggle('expanded', on);
    b.setAttribute('aria-pressed', String(on));
    b.innerHTML = on ? ICON_REDUCE : ICON_EXPAND;
    b.title = on ? 'Reduce to normal size (Esc)' : 'Enlarge to full screen';
    b.setAttribute('aria-label', `${on ? 'Reduce' : 'Enlarge'} question ${i + 1}`);
  }
  function toggleExpand(i) {
    const prev = state.expanded;
    if (prev !== null) setExpanded(prev, false);
    state.expanded = prev === i ? null : i;
    if (state.expanded !== null) setExpanded(i, true);
    document.body.classList.toggle('has-expanded', state.expanded !== null);
    grid.children[i].querySelector('.expand').focus();
  }

  function generateSet(id, count) {
    const t = byId.get(id), out = [];
    const exam = state.style !== 'fluency' && t.exam ? t.exam[state.style] : null;
    let gen = exam || t.gen;
    if (exam && state.ctx !== 'general' && VOC[id]) {
      // Use a vocational version when this topic has one for the chosen area (or any area, for "mixed").
      const packs = state.ctx === 'mixed' ? CONTEXTS.slice().sort(() => Math.random() - 0.5) : [ctxById.get(state.ctx)];
      gen = () => {
        for (const P of packs.slice().sort(() => Math.random() - 0.5)) {
          const qa = VOC[id](P, state.style);
          if (qa) return qa;
        }
        return exam();
      };
    }
    for (let tries = 0; out.length < count && tries < 60; tries++) {
      const qa = gen();
      if (!out.some((o) => o.q === qa.q)) out.push(qa);
    }
    return out;
  }

  function refresh(i) {
    const sel = state.topics[i];
    let id = sel;
    if (sel === 'random') {
      const used = state.resolved.filter((_, j) => j !== i);
      const pool = TOPICS.filter((t) => !used.includes(t.id));
      id = pool[Math.floor(Math.random() * pool.length)].id;
    }
    state.resolved[i] = id;
    state.sets[i] = generateSet(id, state.perQ);
    state.revealed[i] = false;
    render(i);
  }

  function refreshAll() { for (let i = 0; i < 4; i++) refresh(i); }

  function render(i) {
    const s = grid.children[i];
    const t = byId.get(state.resolved[i]);
    const set = state.sets[i];
    const multi = set.length > 1;
    const tier = state.style !== 'fluency' ? ` · ${STYLES[state.style]}` : '';
    s.querySelector('.qtitle').textContent = (state.titles ? t.name : `Question ${i + 1}`) + tier;
    const body = s.querySelector('.qbody');
    body.className = `qbody n${set.length}${state.style !== 'fluency' ? ' ctx' : ''}`;
    body.innerHTML = set.map((qa, j) =>
      `<div class="qitem">${multi ? `<span class="qlabel">(${LETTERS[j]})</span>` : ''}<div class="qcontent">${qa.q}</div></div>`).join('');
    s.querySelector('.qans').innerHTML = set.map((qa, j) =>
      `<div>${multi ? `<b>(${LETTERS[j]})</b> ` : ''}${qa.a}</div>`).join('');
    applyReveal(i);
  }

  function applyReveal(i) {
    const s = grid.children[i];
    const on = state.revealed[i];
    s.querySelector('.qans').hidden = !on;
    const b = s.querySelector('.reveal');
    b.setAttribute('aria-pressed', String(on));
    b.textContent = on ? 'Hide' : 'Answer';
    $('btnAnswers').textContent = state.revealed.every(Boolean) ? 'Hide answers' : 'Show answers';
  }

  function toggleReveal(i) { state.revealed[i] = !state.revealed[i]; applyReveal(i); }
  function toggleAll() {
    const show = !state.revealed.every(Boolean);
    for (let i = 0; i < 4; i++) { state.revealed[i] = show; applyReveal(i); }
  }

  // ---------- setup dialog ----------
  const selects = [0, 1, 2, 3].map((i) => form.elements[`t${i}`]);
  const optionsHTML = `<option value="random">🎲 Random topic</option>` + GROUPS.map((g) =>
    `<optgroup label="${g}">${TOPICS.filter((t) => t.group === g)
      .map((t) => `<option value="${t.id}">${t.name}${t.tier === 'H' ? ' (Higher)' : ''}</option>`).join('')}</optgroup>`).join('');
  selects.forEach((sel) => { sel.innerHTML = optionsHTML; });

  function fillForm(cfg) {
    selects.forEach((sel, i) => { sel.value = cfg.topics[i]; });
    form.elements.perQ.value = String(cfg.perQ);
    form.elements.titles.checked = cfg.titles;
  }
  function readForm() {
    return {
      topics: selects.map((s) => s.value),
      perQ: Number(form.elements.perQ.value),
      titles: form.elements.titles.checked,
      style: state.style,
      ctx: state.ctx,
    };
  }
  function applyConfig(cfg) {
    state.topics = cfg.topics.slice();
    state.perQ = cfg.perQ;
    state.titles = cfg.titles;
    state.style = validStyle(cfg.style);
    state.ctx = validCtx(cfg.ctx);
    drawStyle();
    state.resolved = [];
    store.set(STORE_KEY, JSON.stringify(cfg));
    history.replaceState(null, '', '#' + hashFor(cfg));
    refreshAll();
  }
  function openSetup() {
    if (state.expanded !== null) toggleExpand(state.expanded);
    fillForm({ topics: state.topics, perQ: state.perQ, titles: state.titles });
    if (!setup.open) setup.showModal();
  }

  form.addEventListener('submit', () => applyConfig(readForm()));
  setup.addEventListener('cancel', (e) => { if (!state.sets.length) e.preventDefault(); });

  $('btnRandomAll').addEventListener('click', () => {
    const ids = TOPICS.map((t) => t.id).sort(() => Math.random() - 0.5);
    selects.forEach((sel, i) => { sel.value = ids[i]; });
  });

  $('btnCopy').addEventListener('click', async (e) => {
    const url = location.href.split('#')[0] + '#' + hashFor(readForm());
    const btn = e.currentTarget, old = btn.textContent;
    try { await navigator.clipboard.writeText(url); btn.textContent = 'Link copied!'; }
    catch (err) { window.prompt('Copy this link:', url); }
    setTimeout(() => { btn.textContent = old; }, 1800);
  });

  // ---------- question style (fluency / exam-style Grade 3-4 / Grade 4+) ----------
  const styleBtns = [...document.querySelectorAll('.seg-btn')];
  const ctxSel = $('ctxSel');
  ctxSel.innerHTML = '<option value="general">General</option><option value="mixed">Mixed vocational</option>'
    + `<optgroup label="Vocational area">${CONTEXTS.map((c) => `<option value="${c.id}">${c.label}</option>`).join('')}</optgroup>`;
  function drawStyle() {
    styleBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.style === state.style)));
    ctxSel.value = state.ctx;
    ctxSel.classList.toggle('muted', state.style === 'fluency');
    ctxSel.title = state.style === 'fluency'
      ? 'Contexts apply to the Grade 3-4 and Grade 4+ exam-style questions'
      : 'Context for the exam-style questions';
  }
  const current = () => ({ topics: state.topics, perQ: state.perQ, titles: state.titles, style: state.style, ctx: state.ctx });
  function setStyle(v) {
    if (validStyle(v) === state.style) return;
    applyConfig({ ...current(), style: v });
  }
  styleBtns.forEach((b) => b.addEventListener('click', () => setStyle(b.dataset.style)));
  ctxSel.addEventListener('change', () => {
    const c = validCtx(ctxSel.value);
    // Contexts only apply to exam-style questions, so choosing one switches Fluency to Grade 3-4.
    applyConfig({ ...current(), ctx: c, style: c !== 'general' && state.style === 'fluency' ? 'F' : state.style });
  });

  // ---------- header controls ----------
  $('btnNew').addEventListener('click', refreshAll);
  $('btnAnswers').addEventListener('click', toggleAll);
  $('btnTopics').addEventListener('click', openSetup);

  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
  }
  $('btnFull').addEventListener('click', toggleFullscreen);

  const theme = store.get('fqc-theme');
  if (theme) document.documentElement.dataset.theme = theme;
  $('btnTheme').addEventListener('click', () => {
    const dark = document.documentElement.dataset.theme
      ? document.documentElement.dataset.theme === 'dark'
      : window.matchMedia('(prefers-color-scheme: dark)').matches;
    const next = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    store.set('fqc-theme', next);
  });

  // ---------- timer ----------
  const timerBtn = $('timerBtn'), timerLen = $('timerLen');
  let remaining = Number(timerLen.value), ticking = null;
  const fmtTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  // Big timer in the centre of the screen, with a ring showing the time left.
  const bigTimer = $('bigTimer');
  function drawTimer() {
    timerBtn.textContent = (ticking ? '⏸ ' : '▶ ') + fmtTime(remaining);
    timerBtn.classList.toggle('done', remaining === 0);
    timerBtn.classList.toggle('running', !!ticking);
    const total = Number(timerLen.value), started = ticking || remaining < total;
    bigTimer.querySelector('.bt-time').textContent = fmtTime(remaining);
    bigTimer.querySelector('.bt-hint').textContent = remaining === 0 ? "Time's up!" : ticking ? 'Pause' : started ? 'Paused' : 'Start';
    bigTimer.style.setProperty('--p', String(remaining === 0 ? 1 : total ? remaining / total : 0));
    bigTimer.classList.toggle('running', !!ticking);
    bigTimer.classList.toggle('warn', remaining > 0 && remaining <= 30 && started);
    bigTimer.classList.toggle('done', remaining === 0);
  }
  bigTimer.addEventListener('click', () => timerBtn.click());
  let bigOn = store.get('fqc-bigtimer') !== 'off';
  function drawBig() {
    document.body.classList.toggle('bigtimer-on', bigOn);
    $('btnBigTimer').setAttribute('aria-pressed', String(bigOn));
  }
  $('btnBigTimer').addEventListener('click', () => { bigOn = !bigOn; store.set('fqc-bigtimer', bigOn ? 'on' : 'off'); drawBig(); });
  drawBig();
  function stopTimer() { clearInterval(ticking); ticking = null; }
  function resetTimer() { stopTimer(); stopAlarm(); remaining = Number(timerLen.value); drawTimer(); }

  // End-of-timer alarm: sounds/timer-end.mp3, played 3 times (about 11 seconds) unless stopped.
  // If the browser blocks it, the synthesised buzzer is used instead.
  const alarm = new Audio('sounds/timer-end.mp3');
  alarm.preload = 'auto';
  let alarmPlays = 0, primed = false;
  alarm.addEventListener('ended', () => {
    alarmPlays -= 1;
    if (alarmPlays > 0) { alarm.currentTime = 0; alarm.play().catch(() => {}); }
  });
  // Browsers (especially on iPads and iPhones) only allow sound that follows a click,
  // so the alarm is unlocked silently when the timer is first started.
  function primeAlarm() {
    if (primed) return;
    primed = true;
    alarm.muted = true;
    alarm.play().then(() => { alarm.pause(); alarm.currentTime = 0; alarm.muted = false; })
      .catch(() => { alarm.muted = false; });
  }
  function playAlarm(times = 3) {
    if (!soundOn) return;
    alarmPlays = times;
    alarm.muted = false;
    alarm.currentTime = 0;
    alarm.play().catch(() => buzz());
  }
  function stopAlarm() { alarmPlays = 0; alarm.pause(); try { alarm.currentTime = 0; } catch (e) { /* not loaded yet */ } }
  // Buzzer: synthesised with the Web Audio API (no sound file). Browsers only allow audio
  // after a click, so the audio context is created when the timer is started.
  const soundBtn = $('soundBtn');
  let audioCtx = null, soundOn = store.get('fqc-sound') !== 'off';
  function ensureAudio() {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
    } catch (e) { audioCtx = null; }
  }
  function buzz(pulses = 3, len = 0.38) {
    if (!soundOn || !audioCtx) return;
    const t0 = audioCtx.currentTime + 0.02;
    for (let i = 0; i < pulses; i++) {
      const start = t0 + i * (len + 0.12), g = audioCtx.createGain();
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(0.22, start + 0.02);
      g.gain.setValueAtTime(0.22, start + len - 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, start + len);
      g.connect(audioCtx.destination);
      [[ 'square', 170 ], [ 'sawtooth', 174 ]].forEach(([type, f]) => {
        const o = audioCtx.createOscillator();
        o.type = type; o.frequency.value = f; o.connect(g); o.start(start); o.stop(start + len + 0.02);
      });
    }
  }
  function drawSound() {
    soundBtn.textContent = soundOn ? '🔔' : '🔕';
    soundBtn.setAttribute('aria-pressed', String(soundOn));
    soundBtn.title = soundOn ? 'Buzzer at zero: on (click to mute)' : 'Buzzer at zero: off (click to turn on)';
  }
  soundBtn.addEventListener('click', () => {
    soundOn = !soundOn;
    store.set('fqc-sound', soundOn ? 'on' : 'off');
    drawSound();
    if (soundOn) { ensureAudio(); primed = true; playAlarm(1); } else stopAlarm(); // preview so the volume can be checked
  });
  drawSound();

  timerBtn.addEventListener('click', () => {
    ensureAudio();
    primeAlarm();
    stopAlarm();
    if (ticking) { stopTimer(); drawTimer(); return; }
    if (remaining === 0) remaining = Number(timerLen.value);
    ticking = setInterval(() => {
      remaining = Math.max(0, remaining - 1);
      if (remaining === 0) { stopTimer(); playAlarm(); }
      drawTimer();
    }, 1000);
    drawTimer();
  });
  $('timerReset').addEventListener('click', resetTimer);
  timerLen.addEventListener('change', resetTimer);
  drawTimer();

  // ---------- question text size ----------
  const SIZES = [0.7, 0.8, 0.9, 1, 1.15, 1.3, 1.5, 1.75, 2];
  let sizeIdx = SIZES.indexOf(Number(store.get('fqc-size')));
  if (sizeIdx < 0) sizeIdx = SIZES.indexOf(1);
  function applySize() {
    const v = SIZES[sizeIdx];
    document.documentElement.style.setProperty('--qscale', String(v));
    $('fsReset').textContent = `${Math.round(v * 100)}%`;
    $('fsDown').disabled = sizeIdx === 0;
    $('fsUp').disabled = sizeIdx === SIZES.length - 1;
    store.set('fqc-size', String(v));
  }
  const changeSize = (d) => { sizeIdx = Math.min(SIZES.length - 1, Math.max(0, sizeIdx + d)); applySize(); };
  $('fsDown').addEventListener('click', () => changeSize(-1));
  $('fsUp').addEventListener('click', () => changeSize(1));
  $('fsReset').addEventListener('click', () => { sizeIdx = SIZES.indexOf(1); applySize(); });
  applySize();

  // ---------- printable worksheet ----------
  const printDlg = $('printDlg'), printForm = $('printForm'), sheet = $('printSheet');
  const PRINT_KEY = 'fqc-print';
  const esc = (str) => str.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function openPrint() {
    if (setup.open || !state.resolved.length) return;
    if (state.expanded !== null) toggleExpand(state.expanded);
    $('printTopics').innerHTML = state.resolved.map((id) => `<li>${esc(byId.get(id).name)}</li>`).join('');
    try {
      const saved = JSON.parse(store.get(PRINT_KEY));
      if (saved) {
        printForm.elements.title.value = saved.title || 'Fluency practice';
        printForm.elements.count.value = String(saved.count || 6);
        ['nameLine', 'space', 'answers'].forEach((k) => { if (k in saved) printForm.elements[k].checked = saved[k]; });
      }
    } catch (e) { /* ignore bad saved options */ }
    // Swap between the two default titles to match the question style, but keep a custom title.
    const titleEl = printForm.elements.title;
    if (['', 'Fluency practice', 'Exam practice'].includes(titleEl.value.trim())) {
      titleEl.value = state.style === 'fluency' ? 'Fluency practice' : 'Exam practice';
    }
    printDlg.showModal();
  }

  function buildSheet(o) {
    const sets = state.resolved.map((id) => generateSet(id, o.count));
    const title = esc(o.title || 'Fluency practice');
    const exam = state.style !== 'fluency';
    const tier = exam ? ` <span class="ws-tier">${STYLES[state.style]}</span>` : '';
    let html = `<header class="ws-head"><h1>${title}</h1>`
      + (o.nameLine ? '<div class="ws-name"><span>Name</span><span>Date</span></div>' : '') + '</header>';
    sets.forEach((set, i) => {
      html += `<section class="ws-sec c${i + 1}"><h2><span class="ws-num">${i + 1}</span>${esc(byId.get(state.resolved[i]).name)}${tier}</h2>`
        + `<ol class="ws-qs${o.space ? ' space' : ''}${exam ? ' ctx' : ''}">${set.map((qa) => `<li><div class="ws-q">${qa.q}</div></li>`).join('')}</ol></section>`;
    });
    if (o.answers) {
      html += `<section class="ws-answers"><h1>${title}: answers</h1>`
        + sets.map((set, i) => `<div class="ws-asec c${i + 1}${exam ? ' ctx' : ''}"><h2><span class="ws-num">${i + 1}</span>${esc(byId.get(state.resolved[i]).name)}</h2>`
          + `<ol>${set.map((qa) => `<li><span class="ws-a">${qa.a}</span></li>`).join('')}</ol></div>`).join('')
        + '</section>';
    }
    sheet.innerHTML = html;
  }

  printForm.addEventListener('submit', () => {
    const o = {
      title: printForm.elements.title.value.trim(),
      count: Number(printForm.elements.count.value),
      nameLine: printForm.elements.nameLine.checked,
      space: printForm.elements.space.checked,
      answers: printForm.elements.answers.checked,
    };
    store.set(PRINT_KEY, JSON.stringify(o));
    buildSheet(o);
    // Let the dialog close before the print preview opens.
    setTimeout(() => { document.body.classList.add('printing-sheet'); window.print(); }, 60);
  });
  window.addEventListener('afterprint', () => document.body.classList.remove('printing-sheet'));
  $('printCancel').addEventListener('click', () => printDlg.close());
  $('btnPrint').addEventListener('click', openPrint);

  // ---------- keyboard ----------
  document.addEventListener('keydown', (e) => {
    if (setup.open || printDlg.open || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape' && state.expanded !== null) { e.preventDefault(); toggleExpand(state.expanded); return; }
    if (e.target.closest && e.target.closest('input, select, textarea')) return;
    const k = e.key.toLowerCase();
    if (k === 'a' || k === ' ') { e.preventDefault(); toggleAll(); }
    else if (k === 'n') refreshAll();
    else if (k === 't') { e.preventDefault(); openSetup(); }
    else if (k === 'f') toggleFullscreen();
    else if (k === 'p') { e.preventDefault(); openPrint(); }
    else if (k === '-' || k === '_') changeSize(-1);
    else if (k === '+' || k === '=') changeSize(1);
    else if (['1', '2', '3', '4'].includes(k)) toggleReveal(Number(k) - 1);
  });

  window.addEventListener('hashchange', () => {
    const cfg = parseHash();
    if (cfg) applyConfig(cfg);
  });

  // ---------- start ----------
  const fromHash = parseHash();
  if (fromHash) {
    applyConfig(fromHash);
  } else {
    const cfg = savedConfig() || DEFAULT;
    state.topics = cfg.topics.slice(); state.perQ = cfg.perQ; state.titles = cfg.titles;
    state.style = validStyle(cfg.style); state.ctx = validCtx(cfg.ctx); drawStyle();
    openSetup();
  }
})();

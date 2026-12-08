'use strict';
/* Общий движок. Алгоритм заранее записывает историю шагов (список событий).
   Шаг вперёд и назад = движение указателя E.i по этой истории.
   Событие: { l: номер строки кода, msg: пояснение, f: частота звука, ...данные вкладки }
   Код: rows = [[JavaScript, Python, PHP], ...], null = в этом языке строки нет. */

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const rnd = k => Math.floor(Math.random() * k);
const LANGS = ['JavaScript', 'Python', 'PHP'];
const E = { hist: [], rows: [], draw: null, i: 0, timer: null };
const TABS = {};              // имя вкладки -> { init }
let actx = null;

function beep(freq) {
  if (!$('snd').checked || !freq) return;
  actx = actx || new AudioContext();
  const o = actx.createOscillator(), g = actx.createGain();
  o.frequency.value = freq;
  g.gain.value = 0.05;
  o.connect(g); g.connect(actx.destination);
  o.start(); o.stop(actx.currentTime + 0.08);
}

// три языка друг под другом, в каждом подсвечивается строка l
function showCode(l) {
  $('code').innerHTML = LANGS.map((name, L) => {
    let k = 0;
    const lines = E.rows.map((r, n) => r[L] == null ? '' :
      `<div class="line${n === l ? ' on' : ''}"><i>${++k}</i>${esc(r[L])}</div>`).join('');
    return `<h3>${name}</h3><div class="blk">${lines}</div>`;
  }).join('');
}

function go(i, quiet) {
  E.i = Math.max(0, Math.min(E.hist.length - 1, i));
  const ev = E.hist[E.i];
  showCode(ev.l);
  $('say').textContent = ev.msg;
  $('say').classList.toggle('err', !!ev.err);
  $('step').textContent = `шаг ${E.i + 1} / ${E.hist.length}`;
  E.draw(ev);
  if (!quiet) beep(ev.f);
}

function load(rows, hist, draw) {
  stop();
  E.rows = rows; E.hist = hist; E.draw = draw;
  go(0, true);
}

function stop() { clearInterval(E.timer); E.timer = null; $('auto').textContent = 'Авто'; }
function start() {
  if (E.i >= E.hist.length - 1) go(0, true);
  $('auto').textContent = 'Пауза';
  E.timer = setInterval(() => (E.i < E.hist.length - 1 ? go(E.i + 1) : stop()), 1600 - +$('speed').value);
}

function showViews(...ids) {
  document.querySelectorAll('.view').forEach(v => { v.hidden = !ids.includes(v.id); });
}

function openTab(name) {
  if (!TABS[name]) name = 'recursion';
  stop();
  document.querySelectorAll('.tab').forEach(t => { t.hidden = t.dataset.tab !== name; });
  document.querySelectorAll('#tabs a').forEach(a => a.classList.toggle('on', a.hash === '#' + name));
  $('hint').textContent = '';
  TABS[name].init();
}

$('first').onclick = () => go(0, true);
$('last').onclick = () => go(E.hist.length - 1, true);
$('back').onclick = () => go(E.i - 1);
$('fwd').onclick = () => go(E.i + 1);
$('auto').onclick = () => (E.timer ? stop() : start());
$('speed').oninput = () => { if (E.timer) { stop(); start(); } };
addEventListener('hashchange', () => openTab(location.hash.slice(1)));
document.addEventListener('keydown', e => {
  if (/INPUT|SELECT/.test(e.target.tagName)) return;
  if (e.key === 'ArrowRight') go(E.i + 1);
  else if (e.key === 'ArrowLeft') go(E.i - 1);
  else if (e.key === ' ') { e.preventDefault(); E.timer ? stop() : start(); }
});

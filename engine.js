'use strict';
/* Общий движок. Алгоритм заранее записывает историю шагов (список событий).
   Шаг вперёд и назад = движение указателя E.i по этой истории.
   Событие: { l: номер строки кода, msg: пояснение, f: частота звука, ...данные вкладки }
   Код: rows = [[JavaScript, Python, PHP], ...], null = в этом языке строки нет. */

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const rnd = k => Math.floor(Math.random() * k);
const LANGS = ['JavaScript', 'Python', 'PHP', 'Java', 'C++', 'C#'];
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

// код выбранного языка; подсвечивается строка l
function showCode(l) {
  const L = $('lang').selectedIndex, box = $('code');
  let k = 0;
  box.innerHTML = '<div class="blk">' + E.rows.map((r, n) => r[L] == null ? '' :
    `<div class="line${n === l ? ' on' : ''}"><i>${++k}</i>${esc(r[L])}</div>`).join('') + '</div>';
  const on = box.querySelector('.line.on');       // подсвеченная строка должна оставаться в видимой части панели
  if (on && box.scrollHeight > box.clientHeight) {
    const r = on.getBoundingClientRect(), c = box.getBoundingClientRect();
    if (r.top < c.top + 4 || r.bottom > c.bottom - 4) box.scrollTop += r.top - c.top - box.clientHeight / 3;
  }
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
  renderCompare();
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
  E.tab = name;
  $('cmpwrap').hidden = !TABS[name].compare;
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


/* ---------- высота панели управления, ошибки и версия сборки ---------- */
if (window.ResizeObserver) {
  new ResizeObserver(() => document.documentElement.style.setProperty('--ctl-h', $('ctlbar').offsetHeight + 'px')).observe($('ctlbar'));
}

const BUILD = 11;
(window.FILE_VER = window.FILE_VER || {}).engine = BUILD;

function showErr(msg) {
  let b = document.getElementById('errbar');
  if (!b) { b = document.createElement('div'); b.id = 'errbar'; document.body.prepend(b); }
  b.textContent = '⚠ ' + msg;
}
addEventListener('error', ev => showErr(`${ev.message} (${(ev.filename || '').split('/').pop()}:${ev.lineno})`));

function checkBuild() {                      // все файлы проекта должны быть одной версии
  const have = window.FILE_VER || {};
  const bad = ['engine', 'langs', 'recursion', 'sort', 'search', 'graph'].filter(k => have[k] !== BUILD).map(k => k + '.js');
  if (getComputedStyle(document.documentElement).getPropertyValue('--build').trim() !== String(BUILD)) bad.push('style.css');
  if (bad.length) showErr(`Файлы разных версий (нужна версия ${BUILD}). Замените свежими и нажмите Ctrl+Shift+R: ${bad.join(', ')}`);
}

/* ---------- сравнение всех алгоритмов вкладки ----------
   Вкладка отдаёт compare() -> { title, cols: [...], rows: [{ k, name, vals: [...], cx, cur }], foot }.
   Числа рисуются столбиками относительно максимума в своём столбце; клик по строке выбирает алгоритм. */
function renderCompare() {
  const box = $('cmpbox'), t = TABS[E.tab];
  if (!$('cmp').checked || !t || !t.compare) { box.hidden = true; return; }
  const d = t.compare();
  const max = d.cols.map((_, c) => Math.max(1, ...d.rows.map(r => +r.vals[c] || 0)));
  box.hidden = false;
  box.innerHTML = `<h3>${esc(d.title)}</h3><div class="tw"><table><thead><tr><th>Алгоритм</th>` +
    d.cols.map(c => `<th>${esc(c)}</th>`).join('') + `<th>Сложность</th></tr></thead><tbody>` +
    d.rows.map(r => `<tr data-k="${r.k}" class="${r.cur ? 'cur' : ''}"><td>${esc(r.name)}</td>` +
      r.vals.map((v, c) => typeof v === 'number'
        ? `<td><span class="mb"><i style="width:${(v / max[c]) * 100}%"></i></span>${v}</td>`
        : `<td>${esc(v)}</td>`).join('') + `<td>${esc(r.cx)}</td></tr>`).join('') +
    `</tbody></table></div>` + (d.foot ? `<p>${esc(d.foot)}</p>` : '');
}
$('cmp').onchange = () => { const t = TABS[E.tab]; if (t && t.rebuild) t.rebuild(); };
$('cmpbox').onclick = e => { const row = e.target.closest('tr[data-k]'); if (row) pickAlgo(row.dataset.k); };

/* ---------- язык кода: выпадающий список ---------- */
LANGS.forEach(l => $('lang').add(new Option(l, l)));
try { const saved = localStorage.getItem('codeLang'); if (LANGS.includes(saved)) $('lang').value = saved; } catch (e) {}
$('lang').onchange = () => {
  try { localStorage.setItem('codeLang', $('lang').value); } catch (e) {}
  showCode(E.hist[E.i].l);
};

/* ---------- режим «все алгоритмы сразу» ----------
   Каждый алгоритм строит свою историю. combine() склеивает их в одну: на шаге i каждое окно
   показывает своё i-е событие (или последнее, если алгоритм уже закончил). Код, пояснение и звук берутся у выбранного. */
const MULTI_HINT = 'Все алгоритмы идут одновременно на одних и тех же данных. Нажмите на заголовок окна, чтобы увидеть код этого алгоритма.';
const titlesOf = obj => Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, v.title]));

function combine(keys, hists, sel) {
  const n = Math.max(...hists.map(h => h.length)), s = keys.indexOf(sel);
  return Array.from({ length: n }, (_, i) => {
    const evs = hists.map(h => h[Math.min(i, h.length - 1)]), cur = evs[s];
    return { keys, sel, evs, l: cur.l, msg: cur.msg, f: cur.f, err: cur.err };
  });
}

function drawPanels(ev, titles, body) {
  $('multi').innerHTML = ev.keys.map((k, j) =>
    `<div class="pn${k === ev.sel ? ' sel' : ''}" data-k="${k}"><h4>${esc(titles[k])}</h4>${body(ev.evs[j])}</div>`).join('');
}

function pickAlgo(k) {                       // выбрать алгоритм и остаться на том же шаге
  const t = TABS[E.tab];
  if (!t || !t.sel) return;
  const i = E.i, s = $(t.sel);
  s.value = k; s.dispatchEvent(new Event('change'));
  go(i, true);
}
$('multi').addEventListener('click', e => {
  const h = e.target.closest('.pn h4');
  if (h) pickAlgo(h.parentNode.dataset.k);
});

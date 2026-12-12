'use strict';
/* Вкладка «Сортировка». Номер строки l в событии = номер строки в rows (с нуля). */
const SORTS = {
  bubble: {
    title: 'Пузырьком',
    rows: [
      ['function bubble(a) {', 'def bubble(a):', 'function bubble(&$a) {'],
      ['  for (let i = 0; i < a.length; i++)', '    for i in range(len(a)):', '  for ($i = 0; $i < count($a); $i++)'],
      ['    for (let j = 0; j < a.length - i - 1; j++)', '        for j in range(len(a) - i - 1):', '    for ($j = 0; $j < count($a) - $i - 1; $j++)'],
      ['      if (a[j] > a[j + 1])', '            if a[j] > a[j + 1]:', '      if ($a[$j] > $a[$j + 1])'],
      ['        [a[j], a[j + 1]] = [a[j + 1], a[j]];', '                a[j], a[j + 1] = a[j + 1], a[j]', '        [$a[$j], $a[$j + 1]] = [$a[$j + 1], $a[$j]];'],
      ['}', null, '}']
    ],
    run(a, X) {
      const n = a.length;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n - i - 1; j++) { X.cmp(j, j + 1, 3); if (a[j] > a[j + 1]) X.swap(j, j + 1, 4); }
    }
  },
  selection: {
    title: 'Выбором',
    rows: [
      ['function selection(a) {', 'def selection(a):', 'function selection(&$a) {'],
      ['  for (let i = 0; i < a.length - 1; i++) {', '    for i in range(len(a) - 1):', '  for ($i = 0; $i < count($a) - 1; $i++) {'],
      ['    let m = i;', '        m = i', '    $m = $i;'],
      ['    for (let j = i + 1; j < a.length; j++)', '        for j in range(i + 1, len(a)):', '    for ($j = $i + 1; $j < count($a); $j++)'],
      ['      if (a[j] < a[m]) m = j;', '            if a[j] < a[m]: m = j', '      if ($a[$j] < $a[$m]) $m = $j;'],
      ['    [a[i], a[m]] = [a[m], a[i]];', '        a[i], a[m] = a[m], a[i]', '    [$a[$i], $a[$m]] = [$a[$m], $a[$i]];'],
      ['  }', null, '  }'],
      ['}', null, '}']
    ],
    run(a, X) {
      const n = a.length;
      for (let i = 0; i < n - 1; i++) {
        let m = i;
        for (let j = i + 1; j < n; j++) { X.cmp(j, m, 4); if (a[j] < a[m]) m = j; }
        if (m !== i) X.swap(i, m, 5);
      }
    }
  },
  insertion: {
    title: 'Вставками',
    rows: [
      ['function insertion(a) {', 'def insertion(a):', 'function insertion(&$a) {'],
      ['  for (let i = 1; i < a.length; i++)', '    for i in range(1, len(a)):', '  for ($i = 1; $i < count($a); $i++)'],
      ['    for (let j = i; j > 0; j--) {', '        for j in range(i, 0, -1):', '    for ($j = $i; $j > 0; $j--) {'],
      ['      if (a[j - 1] <= a[j]) break;', '            if a[j - 1] <= a[j]: break', '      if ($a[$j - 1] <= $a[$j]) break;'],
      ['      [a[j - 1], a[j]] = [a[j], a[j - 1]];', '            a[j - 1], a[j] = a[j], a[j - 1]', '      [$a[$j - 1], $a[$j]] = [$a[$j], $a[$j - 1]];'],
      ['    }', null, '    }'],
      ['}', null, '}']
    ],
    run(a, X) {
      for (let i = 1; i < a.length; i++)
        for (let j = i; j > 0; j--) { X.cmp(j - 1, j, 3); if (a[j - 1] <= a[j]) break; X.swap(j - 1, j, 4); }
    }
  },
  quick: {
    title: 'Быстрая (рекурсивная)',
    rows: [
      ['function quick(a, lo, hi) {', 'def quick(a, lo, hi):', 'function quick(&$a, $lo, $hi) {'],
      ['  if (lo >= hi) return;', '    if lo >= hi: return', '  if ($lo >= $hi) return;'],
      ['  const p = a[hi]; let s = lo;', '    p, s = a[hi], lo', '  $p = $a[$hi]; $s = $lo;'],
      ['  for (let j = lo; j < hi; j++)', '    for j in range(lo, hi):', '  for ($j = $lo; $j < $hi; $j++)'],
      ['    if (a[j] < p) { [a[s], a[j]] = [a[j], a[s]]; s++; }', '        if a[j] < p: a[s], a[j] = a[j], a[s]; s += 1', '    if ($a[$j] < $p) { [$a[$s], $a[$j]] = [$a[$j], $a[$s]]; $s++; }'],
      ['  [a[s], a[hi]] = [a[hi], a[s]];', '    a[s], a[hi] = a[hi], a[s]', '  [$a[$s], $a[$hi]] = [$a[$hi], $a[$s]];'],
      ['  quick(a, lo, s - 1); quick(a, s + 1, hi);', '    quick(a, lo, s - 1); quick(a, s + 1, hi)', '  quick($a, $lo, $s - 1); quick($a, $s + 1, $hi);'],
      ['}', null, '}']
    ],
    run(a, X) {
      (function q(lo, hi) {
        if (lo >= hi) return;
        const p = a[hi]; let s = lo;
        for (let j = lo; j < hi; j++) {
          X.cmp(j, hi, 4, true);
          if (a[j] < p) { if (s !== j) X.swap(s, j, 4); s++; }
        }
        if (s !== hi) X.swap(s, hi, 5);
        q(lo, s - 1); q(s + 1, hi);
      })(0, a.length - 1);
    }
  }
};

let base = [];

function newData() {
  const n = +$('ssize').value, d = $('sdata').value;
  base = Array.from({ length: n }, (_, k) => k + 1);
  if (d === 'rnd') for (let k = n - 1; k > 0; k--) { const r = rnd(k + 1); [base[k], base[r]] = [base[r], base[k]]; }
  if (d === 'rev') base.reverse();
  if (d === 'near') for (let k = 0; k < Math.ceil(n / 8); k++) { const x = rnd(n), y = rnd(n); [base[x], base[y]] = [base[y], base[x]]; }
  buildSort();
}

function histSort(key) {
  const A = SORTS[key], a = base.slice(), n = a.length, hist = [], st = { c: 0, s: 0 };
  const push = (t, i, j, l, msg) => hist.push({
    t, i, j, l, msg, a: a.slice(), c: st.c, s: st.s, f: i >= 0 ? 200 + a[i] * (1000 / n) : 0
  });
  const X = {
    cmp(i, j, l, pivot) {
      st.c++;
      const rel = a[i] < a[j] ? '<' : a[i] > a[j] ? '>' : '=';
      push('cmp', i, j, l, pivot
        ? `Сравниваем ${a[i]} с опорным ${a[j]}: ${a[i]} ${rel} ${a[j]}`
        : `Сравниваем ${a[i]} и ${a[j]}: ${a[i]} ${rel} ${a[j]}`);
    },
    swap(i, j, l) {
      const m = `Меняем местами ${a[i]} и ${a[j]}`;
      [a[i], a[j]] = [a[j], a[i]]; st.s++;
      push('swap', i, j, l, m);
    }
  };
  push('start', -1, -1, 0, 'Исходный массив');
  A.run(a, X);
  push('end', -1, -1, 0, 'Готово: массив отсортирован');
  return hist;
}

function buildSort() {
  const key = $('salgo').value, rows = extraStatic(key, SORTS[key].rows);
  if (!$('cmp').checked) {
    showViews('barsView'); $('hint').textContent = '';
    load(rows, histSort(key), drawSort);
    return;
  }
  const keys = Object.keys(SORTS);
  showViews('multiView'); $('hint').textContent = MULTI_HINT;
  load(rows, combine(keys, keys.map(histSort), key), drawSortAll);
}

const barCols = ev => ev.a.map((v, k) => {
  const c = ev.t === 'end' ? 'd' : (k === ev.i || k === ev.j) ? (ev.t === 'swap' ? 's' : 'c') : '';
  return `<div class="b ${c}"><i style="height:${(v / ev.a.length) * 86}%"></i><span>${v}</span></div>`;
}).join('');
const sortStats = ev => `Сравнений: ${ev.c} · Обменов: ${ev.s}`;

function drawSort(ev) {
  $('bars').classList.toggle('dense', ev.a.length > 28);
  $('bars').innerHTML = barCols(ev);
  $('stats').textContent = sortStats(ev);
}
function drawSortAll(ev) {
  drawPanels(ev, titlesOf(SORTS), e => `<div class="bars${e.a.length > 28 ? ' dense' : ''}">${barCols(e)}</div><div class="pst">${sortStats(e)}</div>`);
}

Object.entries(SORTS).forEach(([k, a]) => $('salgo').add(new Option(a.title, k)));
$('salgo').onchange = buildSort;
$('sdata').onchange = $('ssize').oninput = $('sshuffle').onclick = newData;
const SORT_CX = { bubble: 'O(n²)', selection: 'O(n²)', insertion: 'O(n²), лучший случай O(n)', quick: 'O(n log n), худший O(n²)' };
function sortCompare() {
  const cur = $('salgo').value;
  return {
    title: `Сравнение на одних и тех же данных (${base.length} элементов)`,
    cols: ['Сравнений', 'Обменов'],
    rows: Object.keys(SORTS).map(k => {
      const a = base.slice(); let c = 0, s = 0;
      SORTS[k].run(a, { cmp() { c++; }, swap(i, j) { [a[i], a[j]] = [a[j], a[i]]; s++; } });
      return { k, name: SORTS[k].title, vals: [c, s], cx: SORT_CX[k], cur: k === cur };
    }),
    foot: 'Смените данные и сравните ещё раз: на почти отсортированном массиве вставки почти не делают обменов, а пузырёк всё равно делает все сравнения.'
  };
}
TABS.sort = { init() { newData(); }, compare: sortCompare, sel: 'salgo', rebuild: buildSort };

(window.FILE_VER = window.FILE_VER || {}).sort = 11;

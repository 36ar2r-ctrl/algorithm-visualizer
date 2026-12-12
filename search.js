'use strict';
/* Вкладка «Поиск». Номер строки l в событии = номер строки в rows (с нуля). */
const FINDS = {
  linear: {
    title: 'Линейный',
    rows: [
      ['function linear(a, x) {', 'def linear(a, x):', 'function linear($a, $x) {'],
      ['  for (let i = 0; i < a.length; i++)', '    for i in range(len(a)):', '  for ($i = 0; $i < count($a); $i++)'],
      ['    if (a[i] === x) return i;', '        if a[i] == x: return i', '    if ($a[$i] === $x) return $i;'],
      ['  return -1;', '    return -1', '  return -1;'],
      ['}', null, '}']
    ],
    run(a, x, add) {
      add('start', -1, null, null, 1, 'Проверяем элементы по порядку, с начала');
      for (let i = 0; i < a.length; i++) {
        if (a[i] === x) { add('found', i, null, null, 2, `a[${i}] = ${a[i]}: нашли`); return; }
        add('chk', i, null, null, 2, `a[${i}] = ${a[i]}, это не ${x}`);
      }
      add('none', -1, null, null, 3, `Числа ${x} нет в массиве`);
    }
  },
  binary: {
    title: 'Бинарный (нужен отсортированный массив)',
    rows: [
      ['function binary(a, x) {', 'def binary(a, x):', 'function binary($a, $x) {'],
      ['  let lo = 0, hi = a.length - 1;', '    lo, hi = 0, len(a) - 1', '  $lo = 0; $hi = count($a) - 1;'],
      ['  while (lo <= hi) {', '    while lo <= hi:', '  while ($lo <= $hi) {'],
      ['    const mid = Math.floor((lo + hi) / 2);', '        mid = (lo + hi) // 2', '    $mid = intdiv($lo + $hi, 2);'],
      ['    if (a[mid] === x) return mid;', '        if a[mid] == x: return mid', '    if ($a[$mid] === $x) return $mid;'],
      ['    if (a[mid] < x) lo = mid + 1;', '        if a[mid] < x: lo = mid + 1', '    if ($a[$mid] < $x) $lo = $mid + 1;'],
      ['    else hi = mid - 1;', '        else: hi = mid - 1', '    else $hi = $mid - 1;'],
      ['  }', null, '  }'],
      ['  return -1;', '    return -1', '  return -1;'],
      ['}', null, '}']
    ],
    run(a, x, add) {
      let lo = 0, hi = a.length - 1;
      add('start', -1, lo, hi, 1, 'Массив отсортирован: это обязательное условие. Границы: весь массив');
      while (lo <= hi) {
        const mid = Math.floor((lo + hi) / 2);
        add('chk', mid, lo, hi, 3, `Берём середину: a[${mid}] = ${a[mid]}`);
        if (a[mid] === x) { add('found', mid, lo, hi, 4, `${a[mid]} = ${x}: нашли`); return; }
        if (a[mid] < x) { lo = mid + 1; add('chk', -1, lo, hi, 5, `${a[mid]} < ${x}: ищем правее, левую часть отбрасываем`); }
        else { hi = mid - 1; add('chk', -1, lo, hi, 6, `${a[mid]} > ${x}: ищем левее, правую часть отбрасываем`); }
      }
      add('none', -1, lo, hi, 8, `Область поиска пуста: числа ${x} нет в массиве`);
    }
  }
};

let arr = [];

function newArr() {
  let v = 0;
  arr = Array.from({ length: 15 }, () => (v += 1 + rnd(9)));
  // в 4 случаях из 5 ищем число, которое есть в массиве
  $('qx').value = rnd(5) ? arr[rnd(arr.length)] : arr[rnd(arr.length)] + 1;
  buildFind();
}

function histFind(key) {
  const x = +$('qx').value, hist = []; let n = 0;
  FINDS[key].run(arr, x, (t, i, lo, hi, l, msg) => {
    if ((t === 'chk' && i >= 0) || (t === 'found' && key === 'linear')) n++;     // сколько элементов уже проверено
    hist.push({ t, i, lo, hi, l, msg, n, f: i >= 0 ? 200 + arr[i] * 6 : 0 });
  });
  return hist;
}

function buildFind() {
  const key = $('qalgo').value, rows = extraStatic(key, FINDS[key].rows);
  if (!$('cmp').checked) {
    showViews('cellsView'); $('hint').textContent = '';
    load(rows, histFind(key), drawFind);
    return;
  }
  const keys = Object.keys(FINDS);
  showViews('multiView'); $('hint').textContent = MULTI_HINT;
  load(rows, combine(keys, keys.map(histFind), key), drawFindAll);
}

const cellsHtml = ev => {
  const bin = ev.lo != null;
  return arr.map((v, k) => {
    const cls = ['cell'];
    if (bin && (k < ev.lo || k > ev.hi)) cls.push('out');
    if (k === ev.i) cls.push(ev.t === 'found' ? 'hit' : 'mid');
    const tag = [bin && k === ev.lo ? 'lo' : '', k === ev.i && ev.t !== 'found' ? (bin ? 'mid' : 'i') : '',
                 bin && k === ev.hi ? 'hi' : ''].filter(Boolean).join('/');
    return `<div class="${cls.join(' ')}">${v}${tag ? `<small>${tag}</small>` : ''}</div>`;
  }).join('');
};
function drawFind(ev) { $('cells').innerHTML = cellsHtml(ev); }
function drawFindAll(ev) {
  drawPanels(ev, titlesOf(FINDS), e => `<div class="cells">${cellsHtml(e)}</div><div class="pst">Проверено элементов: ${e.n}</div>`);
}

Object.entries(FINDS).forEach(([k, a]) => $('qalgo').add(new Option(a.title, k)));
$('qalgo').onchange = $('qx').oninput = buildFind;
$('qnew').onclick = newArr;
function findCompare() {
  const cur = $('qalgo').value, x = +$('qx').value;
  return {
    title: `Сравнение при поиске числа ${x} в массиве из ${arr.length} элементов`,
    cols: ['Проверено элементов', 'Результат'],
    rows: Object.keys(FINDS).map(k => {
      let n = 0, res = 'не найдено';
      FINDS[k].run(arr, x, (t, i) => {
        if (t === 'chk' && i >= 0) n++;
        if (t === 'found') { if (k === 'linear') n++; res = `индекс ${i}`; }
      });
      return { k, name: FINDS[k].title, vals: [n, res], cx: k === 'binary' ? 'O(log n)' : 'O(n)', cur: k === cur };
    }),
    foot: 'Разница растёт с размером: в массиве из миллиона чисел линейный поиск проверит до 1 000 000 элементов, бинарный не больше 20.'
  };
}
TABS.search = { init() { newArr(); }, compare: findCompare, sel: 'qalgo', rebuild: buildFind };

(window.FILE_VER = window.FILE_VER || {}).search = 11;

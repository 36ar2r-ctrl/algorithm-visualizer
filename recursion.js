'use strict';
/* Вкладка «Рекурсия».
   R(ключ, js, python, php): строка кода на трёх языках. Ключ связывает строку с событием (at).
   null = в языке строки нет; php не указан = как js. */
const MAX_STEPS = 6000;
const ORDER_NAMES = { before: 'до вызовов', between: 'между вызовами', after: 'после вызовов', any: '' };
const R = (k, js, py, php) => [js, py, php === undefined ? js : php, k];
const slot = (order, name, row) => (order === name ? [row] : []);
const END = R(null, '}', null);
const midPt = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];

const HINT3 = {
  before: 'Действие стоит до вызовов: узел срабатывает при входе, порядок сверху вниз.',
  between: 'Действие между вызовами: сначала левая часть, потом узел, потом правая.',
  after: 'Действие стоит после вызовов: узел срабатывает при выходе, порядок снизу вверх.'
};

const ALGOS = {
  factorial: {
    title: 'Факториал', kind: 'calls', fn: 'factorial', act: 'Вывод n', gap: 44,
    param: { label: 'n', min: 1, max: 12, def: 5 }, orders: ['before', 'after'],
    label: a => a[0],
    hints: {
      before: 'Число выводится до рекурсивного вызова: спускаемся вниз и печатаем 5 4 3 2 1.',
      after: 'Число выводится после возврата: сначала спуск до базы, потом печать 1 2 3 4 5.'
    },
    rows: o => [
      R('enter', 'function factorial(n) {', 'def factorial(n):', 'function factorial($n) {'),
      R('base', '  if (n <= 1) return 1;', '    if n <= 1: return 1', '  if ($n <= 1) return 1;'),
      ...slot(o, 'before', R('act', '  console.log(n);', '    print(n)', '  echo $n;')),
      ...(o === 'before'
        ? [R('ret', '  return n * factorial(n - 1);', '    return n * factorial(n - 1)', '  return $n * factorial($n - 1);')]
        : [R('rec', '  const r = factorial(n - 1);', '    r = factorial(n - 1)', '  $r = factorial($n - 1);'),
           R('act', '  console.log(n);', '    print(n)', '  echo $n;'),
           R('ret', '  return n * r;', '    return n * r', '  return $n * $r;')]),
      END
    ],
    gen: function* (n, order) {
      let c = 0;
      function* f(k, p) {
        const id = ++c;
        yield { t: 'call', id, p, args: [k], at: 'enter' };
        if (k <= 1) { yield { t: 'ret', id, v: 1, at: 'base' }; return 1; }
        if (order === 'before') yield { t: 'act', id, text: String(k), at: 'act' };
        const r = yield* f(k - 1, id);
        if (order === 'after') yield { t: 'act', id, text: String(k), at: 'act' };
        const v = k * r;
        yield { t: 'ret', id, v, at: 'ret' };
        return v;
      }
      yield* f(n, 0);
    }
  },

  fib: {
    title: 'Фибоначчи', kind: 'calls', fn: 'fib', act: 'Вывод n', gap: 44,
    param: { label: 'n', min: 1, max: 10, def: 5 }, orders: ['before', 'between', 'after'],
    label: a => a[0], hints: HINT3,
    rows: o => [
      R('enter', 'function fib(n) {', 'def fib(n):', 'function fib($n) {'),
      R('base', '  if (n < 2) return n;', '    if n < 2: return n', '  if ($n < 2) return $n;'),
      ...slot(o, 'before', R('act', '  console.log(n);', '    print(n)', '  echo $n;')),
      R('rec1', '  const a = fib(n - 1);', '    a = fib(n - 1)', '  $a = fib($n - 1);'),
      ...slot(o, 'between', R('act', '  console.log(n);', '    print(n)', '  echo $n;')),
      R('rec2', '  const b = fib(n - 2);', '    b = fib(n - 2)', '  $b = fib($n - 2);'),
      ...slot(o, 'after', R('act', '  console.log(n);', '    print(n)', '  echo $n;')),
      R('ret', '  return a + b;', '    return a + b', '  return $a + $b;'),
      END
    ],
    gen: function* (n, order) {
      let c = 0;
      function* f(k, p) {
        const id = ++c;
        yield { t: 'call', id, p, args: [k], at: 'enter' };
        if (k < 2) { yield { t: 'ret', id, v: k, at: 'base' }; return k; }
        const act = () => ({ t: 'act', id, text: String(k), at: 'act' });
        if (order === 'before') yield act();
        const x = yield* f(k - 1, id);
        if (order === 'between') yield act();
        const y = yield* f(k - 2, id);
        if (order === 'after') yield act();
        yield { t: 'ret', id, v: x + y, at: 'ret' };
        return x + y;
      }
      yield* f(n, 0);
    }
  },

  hanoi: {
    title: 'Ханойские башни', kind: 'calls', fn: 'hanoi', act: 'Ход диска', gap: 44,
    param: { label: 'дисков', min: 1, max: 5, def: 3 }, orders: ['before', 'between', 'after'],
    label: a => a[0], outLabel: 'Ходы',
    pegs0: n => [Array.from({ length: n }, (_, j) => n - j), [], []],
    hints: {
      before: 'Ход до рекурсии: неверно. Большой диск двигают, пока на нём лежат другие (красные ходы).',
      between: 'Верно: n-1 дисков на запасной стержень, затем большой диск, затем n-1 дисков сверху.',
      after: 'Ход после рекурсии: неверно, ходы нарушают правила (красные).'
    },
    rows: o => [
      R('enter', 'function hanoi(n, a, c, b) {', 'def hanoi(n, a, c, b):', 'function hanoi($n, $a, $c, $b) {'),
      R('base', '  if (n === 0) return;', '    if n == 0: return', '  if ($n === 0) return;'),
      ...slot(o, 'before', R('act', '  move(n, a, c);', '    move(n, a, c)', '  move($n, $a, $c);')),
      R('rec1', '  hanoi(n - 1, a, b, c);', '    hanoi(n - 1, a, b, c)', '  hanoi($n - 1, $a, $b, $c);'),
      ...slot(o, 'between', R('act', '  move(n, a, c);', '    move(n, a, c)', '  move($n, $a, $c);')),
      R('rec2', '  hanoi(n - 1, b, c, a);', '    hanoi(n - 1, b, c, a)', '  hanoi($n - 1, $b, $c, $a);'),
      ...slot(o, 'after', R('act', '  move(n, a, c);', '    move(n, a, c)', '  move($n, $a, $c);')),
      END
    ],
    gen: function* (n, order) {
      const pegs = { A: Array.from({ length: n }, (_, j) => n - j), B: [], C: [] };
      const snap = () => ['A', 'B', 'C'].map(k => [...pegs[k]]);
      let c = 0;
      function* h(k, a, to, via, p) {
        const id = ++c;
        yield { t: 'call', id, p, args: [k, a, to, via], at: 'enter' };
        if (k === 0) { yield { t: 'ret', id, v: null, at: 'base' }; return; }
        const move = function* () {
          const bad = pegs[a].at(-1) !== k || (pegs[to].length > 0 && pegs[to].at(-1) < k);
          for (const key in pegs) { const ix = pegs[key].indexOf(k); if (ix >= 0) pegs[key].splice(ix, 1); }
          pegs[to].push(k);
          yield { t: 'act', id, text: `диск ${k}: ${a}→${to}`, bad, pegs: snap(), at: 'act' };
        };
        if (order === 'before') yield* move();
        yield* h(k - 1, a, via, to, id);
        if (order === 'between') yield* move();
        yield* h(k - 1, via, to, a, id);
        if (order === 'after') yield* move();
        yield { t: 'ret', id, v: null, at: 'rec2' };
      }
      yield* h(n, 'A', 'C', 'B', 0);
    }
  },

  perm: {
    title: 'Перестановки', kind: 'calls', fn: 'permute', act: 'Вывод', gap: 58, quote: true,
    param: { label: 'букв', min: 1, max: 5, def: 3 }, orders: ['any'],
    label: a => a[0] || '∅', outLabel: 'Перестановки',
    hints: { any: 'Перебор с возвратом: на каждом уровне выбираем букву из оставшихся, на листе выводим результат.' },
    rows: () => [
      R('enter', 'function permute(path, rest) {', 'def permute(path, rest):', 'function permute($path, $rest) {'),
      R('act', '  if (rest === "") { console.log(path); return; }', '    if not rest: print(path); return',
        '  if ($rest === "") { echo $path; return; }'),
      R('loop', '  for (const x of rest)', '    for x in rest:', '  foreach (str_split($rest) as $x)'),
      R('rec', '    permute(path + x, rest.replace(x, ""));', '        permute(path + x, rest.replace(x, "", 1))',
        '    permute($path . $x, preg_replace("/$x/", "", $rest, 1));'),
      END
    ],
    gen: function* (n) {
      let c = 0;
      function* p(path, rest, par) {
        const id = ++c;
        yield { t: 'call', id, p: par, args: [path, rest], at: 'enter' };
        if (!rest) {
          yield { t: 'act', id, text: path, at: 'act' };
          yield { t: 'ret', id, v: null, at: 'act' };
          return;
        }
        for (const x of rest) yield* p(path + x, rest.replace(x, ''), id);
        yield { t: 'ret', id, v: null, at: 'rec' };
      }
      yield* p('', 'ABCDE'.slice(0, n), 0);
    }
  },

  overflow: {
    title: 'Переполнение стека', kind: 'calls', fn: 'f', act: '', gap: 44,
    optLabel: 'добавить условие остановки',
    param: { label: 'лимит стека', min: 6, max: 20, def: 8 }, orders: ['any'],
    label: a => a[0],
    hints: { any: 'Без условия остановки вызовы не кончаются, и стек растёт до лимита среды. Включите галочку: рекурсия остановится сама.' },
    rows: (o, stop, lim) => [
      R(null, `// лимит стека: ${lim} вызовов (задаёт среда, не код)`,
              `# лимит стека: ${lim} вызовов (sys.setrecursionlimit)`),
      R('enter', 'function f(n) {', 'def f(n):', 'function f($n) {'),
      ...(stop ? [R('base', '  if (n >= 5) return;', '    if n >= 5: return', '  if ($n >= 5) return;')] : []),
      R('rec', '  return f(n + 1);', '    return f(n + 1)', '  return f($n + 1);'),
      END
    ],
    gen: function* (lim, order, stop) {
      let c = 0, failed = false;
      function* f(k, p) {
        const id = ++c;
        yield { t: 'call', id, p, args: [k], at: 'enter' };
        if (stop && k >= 5) { yield { t: 'ret', id, v: null, at: 'base' }; return; }
        if (c >= lim) {
          failed = true;
          yield { t: 'err', id, text: 'RecursionError: превышена максимальная глубина рекурсии', at: 'rec' };
          return;
        }
        yield* f(k + 1, id);
        if (!failed) yield { t: 'ret', id, v: null, at: 'rec' };
      }
      yield* f(1, 0);
    }
  },

  tree: {
    title: 'Фрактал: дерево', kind: 'canvas', act: 'Рисование ствола',
    param: { label: 'глубина', min: 1, max: 10, def: 6 }, orders: ['before', 'between', 'after'],
    hints: {
      before: 'Ствол до веток: дерево растёт от корня.',
      between: 'Ствол между ветками: сначала вся левая часть, потом ствол, потом правая.',
      after: 'Ствол после веток: сначала кончики, ствол рисуется последним.'
    },
    rows: o => [
      R('enter', 'function tree(x, y, len, angle, depth) {', 'def tree(x, y, length, angle, depth):', 'function tree($x, $y, $len, $angle, $depth) {'),
      R('base', '  if (depth === 0) return;', '    if depth == 0: return', '  if ($depth === 0) return;'),
      R('tip', '  const [x2, y2] = tip(x, y, len, angle);', '    x2, y2 = tip(x, y, length, angle)', '  [$x2, $y2] = tip($x, $y, $len, $angle);'),
      ...slot(o, 'before', R('act', '  drawLine(x, y, x2, y2);', '    draw_line(x, y, x2, y2)', '  drawLine($x, $y, $x2, $y2);')),
      R('rec1', '  tree(x2, y2, len * 0.72, angle + 0.45, depth - 1);', '    tree(x2, y2, length * 0.72, angle + 0.45, depth - 1)', '  tree($x2, $y2, $len * 0.72, $angle + 0.45, $depth - 1);'),
      ...slot(o, 'between', R('act', '  drawLine(x, y, x2, y2);', '    draw_line(x, y, x2, y2)', '  drawLine($x, $y, $x2, $y2);')),
      R('rec2', '  tree(x2, y2, len * 0.72, angle - 0.45, depth - 1);', '    tree(x2, y2, length * 0.72, angle - 0.45, depth - 1)', '  tree($x2, $y2, $len * 0.72, $angle - 0.45, $depth - 1);'),
      ...slot(o, 'after', R('act', '  drawLine(x, y, x2, y2);', '    draw_line(x, y, x2, y2)', '  drawLine($x, $y, $x2, $y2);')),
      END
    ],
    gen: function* (D, order) {
      function* g(x, y, len, ang, d) {
        if (d === 0) return;
        const x2 = x + len * Math.cos(ang), y2 = y - len * Math.sin(ang);
        const e = { t: 'draw', shape: 'line', pts: [[x, y], [x2, y2]], w: Math.max(1, d * 0.9), lvl: D - d + 1, at: 'act' };
        if (order === 'before') yield e;
        yield* g(x2, y2, len * 0.72, ang + 0.45, d - 1);
        if (order === 'between') yield e;
        yield* g(x2, y2, len * 0.72, ang - 0.45, d - 1);
        if (order === 'after') yield e;
      }
      yield* g(300, 470, 105, Math.PI / 2, D);
    }
  },

  sierpinski: {
    title: 'Фрактал: треугольник Серпинского', kind: 'canvas', act: 'Рисование треугольника',
    param: { label: 'глубина', min: 1, max: 7, def: 5 }, orders: ['before', 'between', 'after'],
    hints: {
      before: 'Треугольник до вызовов: сначала большие, потом всё мельче.',
      between: 'Треугольник после первого вызова и до остальных двух.',
      after: 'Треугольник после вызовов: сначала самые мелкие, большой последним.'
    },
    rows: o => [
      R('enter', 'function sierpinski(a, b, c, depth) {', 'def sierpinski(a, b, c, depth):', 'function sierpinski($a, $b, $c, $depth) {'),
      R('base', '  if (depth === 0) return;', '    if depth == 0: return', '  if ($depth === 0) return;'),
      R('mids', '  const [ab, bc, ca] = mids(a, b, c);', '    ab, bc, ca = mids(a, b, c)', '  [$ab, $bc, $ca] = mids($a, $b, $c);'),
      ...slot(o, 'before', R('act', '  drawTriangle(a, b, c);', '    draw_triangle(a, b, c)', '  drawTriangle($a, $b, $c);')),
      R('rec1', '  sierpinski(a, ab, ca, depth - 1);', '    sierpinski(a, ab, ca, depth - 1)', '  sierpinski($a, $ab, $ca, $depth - 1);'),
      ...slot(o, 'between', R('act', '  drawTriangle(a, b, c);', '    draw_triangle(a, b, c)', '  drawTriangle($a, $b, $c);')),
      R('rec2', '  sierpinski(ab, b, bc, depth - 1);', '    sierpinski(ab, b, bc, depth - 1)', '  sierpinski($ab, $b, $bc, $depth - 1);'),
      R('rec3', '  sierpinski(ca, bc, c, depth - 1);', '    sierpinski(ca, bc, c, depth - 1)', '  sierpinski($ca, $bc, $c, $depth - 1);'),
      ...slot(o, 'after', R('act', '  drawTriangle(a, b, c);', '    draw_triangle(a, b, c)', '  drawTriangle($a, $b, $c);')),
      END
    ],
    gen: function* (D, order) {
      function* s(a, b, c, d) {
        if (d === 0) return;
        const ab = midPt(a, b), bc = midPt(b, c), ca = midPt(c, a);
        const e = { t: 'draw', shape: 'tri', pts: [a, b, c], w: 1.2, lvl: D - d + 1, at: 'act' };
        if (order === 'before') yield e;
        yield* s(a, ab, ca, d - 1);
        if (order === 'between') yield e;
        yield* s(ab, b, bc, d - 1);
        yield* s(ca, bc, c, d - 1);
        if (order === 'after') yield e;
      }
      yield* s([300, 20], [50, 455], [550, 455], D);
    }
  },

  koch: {
    title: 'Фрактал: кривая Коха', kind: 'canvas', act: 'Рисование отрезка',
    param: { label: 'глубина', min: 0, max: 6, def: 3 }, orders: ['any'],
    hints: { any: 'Каждый отрезок заменяется четырьмя. Рисуются только отрезки базового уровня, слева направо.' },
    rows: () => [
      R('enter', 'function koch(a, b, depth) {', 'def koch(a, b, depth):', 'function koch($a, $b, $depth) {'),
      R('act', '  if (depth === 0) return drawLine(a, b);', '    if depth == 0: return draw_line(a, b)', '  if ($depth === 0) return drawLine($a, $b);'),
      R('split', '  const [p, q, r] = split(a, b);', '    p, q, r = split(a, b)', '  [$p, $q, $r] = split($a, $b);'),
      R('rec', '  koch(a, p, depth - 1); koch(p, q, depth - 1);', '    koch(a, p, depth - 1); koch(p, q, depth - 1)', '  koch($a, $p, $depth - 1); koch($p, $q, $depth - 1);'),
      R('rec2', '  koch(q, r, depth - 1); koch(r, b, depth - 1);', '    koch(q, r, depth - 1); koch(r, b, depth - 1)', '  koch($q, $r, $depth - 1); koch($r, $b, $depth - 1);'),
      END
    ],
    gen: function* (D) {
      function* k(a, b, d) {
        if (d === 0) { yield { t: 'draw', shape: 'line', pts: [a, b], w: 1.5, at: 'act' }; return; }
        const dx = (b[0] - a[0]) / 3, dy = (b[1] - a[1]) / 3;
        const p = [a[0] + dx, a[1] + dy], r = [a[0] + 2 * dx, a[1] + 2 * dy];
        const q = [p[0] + dx * 0.5 + dy * 0.866, p[1] + dy * 0.5 - dx * 0.866];
        yield* k(a, p, d - 1); yield* k(p, q, d - 1); yield* k(q, r, d - 1); yield* k(r, b, d - 1);
      }
      yield* k([40, 380], [560, 380], D);
    }
  }
};

const S = { a: null, layout: null, drawn: 0, fresh: true, P: 0 };

function rebuild() {
  const a = S.a, P = +$('rparam').value, order = $('rorder').value || a.orders[0], opt = $('ropt').checked;
  $('rpv').textContent = P;
  const hist = []; let cut = false;
  for (const e of a.gen(P, order, opt)) {
    if (hist.length >= MAX_STEPS) { cut = true; break; }
    hist.push(e);
  }
  const rows = extraRec(S.key, a.rows(order, opt, P), order);
  const idx = {};
  rows.forEach((r, n) => { if (r[6] && !(r[6] in idx)) idx[r[6]] = n; });
  let depth = 0;
  hist.forEach(e => {                       // номер строки и тон звука (выше при большей глубине)
    e.l = idx[e.at] ?? 0;
    if (e.t === 'call') depth++;
    e.f = 200 + depth * 50;
    if (e.t === 'ret') depth--;
    e.msg = describe(e); e.err = e.t === 'err' || !!e.bad;
  });
  S.P = P; S.drawn = 0; S.fresh = true;
  if (a.kind === 'calls') S.layout = layoutTree(hist, a);
  $('hint').textContent = a.hints[order] || a.hints.any + (cut ? ' ' + '(шаги обрезаны лимитом)' : '');
  load(rows, hist, drawRec);
}

// позиции узлов считаются один раз по всей истории, поэтому дерево не «прыгает»
function layoutTree(hist, a) {
  const nodes = new Map(); let root = null;
  for (const e of hist) {
    if (e.t !== 'call') continue;
    const n = { id: e.id, p: e.p, args: e.args, kids: [], label: a.label(e.args) };
    nodes.set(e.id, n);
    if (e.p) nodes.get(e.p).kids.push(n); else root = n;
  }
  let leaf = 0, maxD = 0;
  (function pos(n, d) {
    n.d = d; maxD = Math.max(maxD, d);
    if (!n.kids.length) n.x = leaf++;
    else { n.kids.forEach(k => pos(k, d + 1)); n.x = (n.kids[0].x + n.kids.at(-1).x) / 2; }
  })(root, 0);
  for (const n of nodes.values()) { n.X = 30 + n.x * a.gap; n.Y = 30 + n.d * 62; }
  return { nodes, W: Math.max(leaf * a.gap + 60, 200), H: (maxD + 1) * 62 + 30 };
}

const fmt = (a, args) => args.map(x => (a.quote ? `"${x}"` : x)).join(', ');

function describe(ev) {
  const a = S.a;
  switch (ev.t) {
    case 'call': return `Вызов ${a.fn}(${fmt(a, ev.args)})`;
    case 'ret':
      if (ev.at === 'base') return `Базовый случай → ${ev.v ?? 'возврат'}`;
      return ev.v == null ? 'Возврат из вызова' : `Возврат значения ${ev.v}`;
    case 'act': return `${a.act}: ${ev.text}` + (ev.bad ? ' — нарушение правил!' : '');
    case 'err': return ev.text;
    default: return `${ev.shape === 'tri' ? 'Рисуем треугольник' : 'Рисуем отрезок'}` + (ev.lvl ? `, уровень ${ev.lvl}` : '');
  }
}

function drawRec(ev) { if (S.a.kind === 'calls') renderCalls(ev); else renderCanvas(ev); }

function renderCalls(ev) {
  const a = S.a, { nodes, W, H } = S.layout;
  const seen = new Set(), val = new Map(), stack = [], out = [];
  let pegs = a.pegs0 ? a.pegs0(S.P) : null, prevRet = false;

  for (let k = 0; k <= E.i; k++) {           // стек и состояние узлов - проигрыванием истории
    const e = E.hist[k];
    if (prevRet) { stack.pop(); prevRet = false; }
    if (e.t === 'call') { seen.add(e.id); stack.push({ args: e.args }); }
    else if (e.t === 'ret') { const f = stack.at(-1); f.done = true; f.v = e.v; val.set(e.id, e.v); prevRet = true; }
    else if (e.t === 'act') { out.push(e); if (e.pegs) pegs = e.pegs; }
  }

  let svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><g>`;
  for (const n of nodes.values()) {
    if (!seen.has(n.id) || !n.p) continue;
    const q = nodes.get(n.p);
    svg += `<line x1="${q.X}" y1="${q.Y + 14}" x2="${n.X}" y2="${n.Y - 14}"/>`;
  }
  svg += '</g>';
  for (const n of nodes.values()) {
    if (!seen.has(n.id)) continue;
    const cls = n.id === ev.id ? 'active' : val.has(n.id) ? 'done' : 'open';
    const w = Math.max(30, n.label.length * 7 + 14), v = val.get(n.id);
    svg += `<g class="n ${cls}"><title>${esc(a.fn)}(${esc(fmt(a, n.args))})</title>` +
      `<rect x="${n.X - w / 2}" y="${n.Y - 14}" width="${w}" height="28" rx="8"/>` +
      `<text x="${n.X}" y="${n.Y + 4}">${esc(n.label)}</text>` +
      (v != null ? `<text class="v" x="${n.X}" y="${n.Y + 28}">${esc(v)}</text>` : '') + '</g>';
  }
  const box = $('treebox');
  box.innerHTML = svg + '</svg>';
  const cur = nodes.get(ev.id);
  if (cur) box.scrollTo({ left: cur.X - box.clientWidth / 2, top: cur.Y - box.clientHeight / 2 });

  $('stack').innerHTML = [...stack].reverse().map((f, j) =>
    `<div class="frame${f.done ? ' done' : ''}${j === 0 ? ' top' : ''}">${esc(a.fn)}(${esc(fmt(a, f.args))})` +
    `${f.done ? ' → ' + (f.v == null ? 'готово' : esc(f.v)) : ''}</div>`).join('');

  let ex = '';
  if (pegs) ex += '<div class="pegs">' + pegs.map((p, j) =>
    `<div class="peg"><div class="disks">${p.map(d =>
      `<div class="disk" style="width:${24 + d * 20}px;background:hsl(${d * 55} 70% 55%)">${d}</div>`).join('')}</div><b>${'ABC'[j]}</b></div>`).join('') + '</div>';
  if (out.length) ex += `<div class="out"><h3>${a.outLabel || 'Вывод'}</h3>` +
    out.map(e => `<span class="${e.bad ? 'bad' : ''}">${esc(e.text)}</span>`).join('') + '</div>';
  $('extra').innerHTML = ex;
}

function shape(c, e, t, hl) {
  c.strokeStyle = hl ? '#fff' : `hsl(${t * 280} 80% 60%)`;
  c.lineWidth = hl ? 3 : e.w;
  c.beginPath();
  e.pts.forEach((p, j) => (j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
  if (e.shape === 'tri') c.closePath();
  c.stroke();
}

// рисуем только новые фигуры; при шаге назад перерисовываем с нуля
function renderCanvas(ev) {
  const c = $('cv').getContext('2d'), h = $('hl').getContext('2d');
  if (E.i + 1 < S.drawn || S.fresh) { c.clearRect(0, 0, 600, 480); S.drawn = 0; S.fresh = false; }
  for (; S.drawn <= E.i; S.drawn++) shape(c, E.hist[S.drawn], S.drawn / E.hist.length, false);
  h.clearRect(0, 0, 600, 480);
  shape(h, ev, 1, true);
}

function setAlgo(key) {
  const a = S.a = ALGOS[key], p = a.param;
  S.key = key;
  Object.assign($('rparam'), { min: p.min, max: p.max, value: p.def });
  $('rplabel').textContent = p.label;
  $('rorder').innerHTML = '';
  a.orders.forEach(o => $('rorder').add(new Option(`${a.act}: ${ORDER_NAMES[o]}`, o)));
  $('rowrap').hidden = a.orders.length < 2;
  $('roptwrap').hidden = !a.optLabel;
  $('roptlabel').textContent = a.optLabel || '';
  $('ropt').checked = false;
  showViews(a.kind === 'calls' ? 'callsView' : 'canvasView');
  rebuild();
}

Object.entries(ALGOS).forEach(([k, a]) => $('ralgo').add(new Option(a.title, k)));
$('ralgo').onchange = e => setAlgo(e.target.value);
$('rparam').oninput = $('rorder').onchange = $('ropt').onchange = rebuild;
TABS.recursion = { init: () => setAlgo($('ralgo').value) };

// холст рисуем в удвоенном разрешении на «ретина»-экранах, чтобы линии не размывались
const DPR = Math.min(window.devicePixelRatio || 1, 2);
['cv', 'hl'].forEach(id => {
  const c = $(id);
  c.width = 600 * DPR; c.height = 480 * DPR;
  c.getContext('2d').setTransform(DPR, 0, 0, DPR, 0, 0);
});
(window.FILE_VER = window.FILE_VER || {}).recursion = 11;

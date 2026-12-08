'use strict';
/* Вкладка «Графы»: поиск пути на сетке. Клетка = число r * COLS + c.
   События: open (клетка попала в очередь/стек), visit (клетку взяли), back (тупик), found (путь), none. */
const COLS = 24, ROWS = 14, N = COLS * ROWS;
const START = 7 * COLS + 3, GOAL = 7 * COLS + 20;
const rc = n => [Math.floor(n / COLS), n % COLS];
const cname = n => `[${rc(n)[0]}, ${rc(n)[1]}]`;
const wall = new Array(N).fill(false);
let paint = null;

function nbrs(n) {                          // соседи: вверх, вправо, вниз, влево
  const [r, c] = rc(n), out = [];
  if (r > 0) out.push(n - COLS);
  if (c < COLS - 1) out.push(n + 1);
  if (r < ROWS - 1) out.push(n + COLS);
  if (c > 0) out.push(n - 1);
  return out.filter(m => !wall[m]);
}
const pathTo = (par, n) => { const p = [n]; while (par[n] !== undefined) { n = par[n]; p.push(n); } return p.reverse(); };

const GRAPHS = {
  bfs: {
    title: 'Обход в ширину (BFS)',
    hint: 'Волна расходится от старта слоями. Первый найденный путь всегда самый короткий.',
    rows: [
      ['function bfs(start, goal) {', 'def bfs(start, goal):', 'function bfs($start, $goal) {'],
      ['  const queue = [start], seen = new Set([start]);', '    queue, seen = deque([start]), {start}', '  $queue = [$start]; $seen = [$start => true];'],
      ['  while (queue.length) {', '    while queue:', '  while ($queue) {'],
      ['    const cur = queue.shift();', '        cur = queue.popleft()', '    $cur = array_shift($queue);'],
      ['    if (cur === goal) return path(cur);', '        if cur == goal: return path(cur)', '    if ($cur === $goal) return path($cur);'],
      ['    for (const nb of neighbors(cur))', '        for nb in neighbors(cur):', '    foreach (neighbors($cur) as $nb)'],
      ['      if (!seen.has(nb)) { seen.add(nb); parent[nb] = cur; queue.push(nb); }', '            if nb not in seen: seen.add(nb); parent[nb] = cur; queue.append(nb)', '      if (!isset($seen[$nb])) { $seen[$nb] = true; $parent[$nb] = $cur; $queue[] = $nb; }'],
      ['  }', null, '  }'],
      ['  return null;', '    return None', '  return null;'],
      ['}', null, '}']
    ],
    run(add) {
      const q = [START], seen = new Set([START]), par = {};
      add('open', START, 1, 'Кладём старт в очередь');
      while (q.length) {
        const cur = q.shift();
        add('visit', cur, 3, `Берём из очереди клетку ${cname(cur)}`);
        if (cur === GOAL) { add('found', cur, 4, 'Дошли до цели: путь найден', pathTo(par, cur)); return; }
        for (const nb of nbrs(cur)) if (!seen.has(nb)) {
          seen.add(nb); par[nb] = cur; q.push(nb);
          add('open', nb, 6, `Добавляем в очередь соседа ${cname(nb)}`);
        }
      }
      add('none', -1, 8, 'Очередь пуста: пути нет');
    }
  },

  dfs: {
    title: 'Обход в глубину (DFS, рекурсия)',
    hint: 'Идём вглубь до тупика, потом возвращаемся. Путь находится, но обычно не самый короткий: сравните с BFS.',
    rows: [
      ['function dfs(cur) {', 'def dfs(cur):', 'function dfs($cur) {'],
      [null, null, '  global $goal, $seen;'],
      ['  if (cur === goal) return true;', '    if cur == goal: return True', '  if ($cur === $goal) return true;'],
      ['  seen.add(cur);', '    seen.add(cur)', '  $seen[$cur] = true;'],
      ['  for (const nb of neighbors(cur))', '    for nb in neighbors(cur):', '  foreach (neighbors($cur) as $nb)'],
      ['    if (!seen.has(nb) && dfs(nb)) return true;', '        if nb not in seen and dfs(nb): return True', '    if (!isset($seen[$nb]) && dfs($nb)) return true;'],
      ['  return false;', '    return False', '  return false;'],
      ['}', null, '}']
    ],
    run(add) {
      const seen = new Set(), stack = [];
      function dfs(cur) {
        stack.push(cur);
        if (cur === GOAL) { add('found', cur, 2, 'Дошли до цели: путь найден', stack.slice()); return true; }
        seen.add(cur);
        add('visit', cur, 3, `Посещаем клетку ${cname(cur)}`);
        for (const nb of nbrs(cur)) if (!seen.has(nb)) {
          add('open', nb, 5, `Переходим в соседнюю клетку ${cname(nb)}`);
          if (dfs(nb)) return true;
        }
        stack.pop();
        add('back', cur, 6, `Тупик в ${cname(cur)}: возвращаемся назад`);
        return false;
      }
      add('open', START, 0, 'Начинаем со старта');
      if (!dfs(START)) add('none', -1, 6, 'Все пути перебраны: пути нет');
    }
  },

  astar: {
    title: 'Поиск пути A*',
    hint: 'Как BFS, но первой берётся клетка с наименьшей оценкой g + h (пройдено + расстояние до цели). Посещает меньше клеток.',
    rows: [
      ['function astar(start, goal) {', 'def astar(start, goal):', 'function astar($start, $goal) {'],
      ['  const open = [start]; g[start] = 0;', '    open_, g = [start], {start: 0}', '  $open = [$start]; $g = [$start => 0];'],
      ['  while (open.length) {', '    while open_:', '  while ($open) {'],
      ['    const cur = popMin(open, n => g[n] + h(n, goal));', '        cur = min(open_, key=lambda n: g[n] + h(n, goal)); open_.remove(cur)', '    $cur = popMin($open, fn($n) => $g[$n] + h($n, $goal));'],
      ['    if (cur === goal) return path(cur);', '        if cur == goal: return path(cur)', '    if ($cur === $goal) return path($cur);'],
      ['    for (const nb of neighbors(cur))', '        for nb in neighbors(cur):', '    foreach (neighbors($cur) as $nb)'],
      ['      if (g[cur] + 1 < (g[nb] ?? Infinity)) { g[nb] = g[cur] + 1; parent[nb] = cur; open.push(nb); }', '            if g[cur] + 1 < g.get(nb, 1e9): g[nb] = g[cur] + 1; parent[nb] = cur; open_.append(nb)', '      if ($g[$cur] + 1 < ($g[$nb] ?? INF)) { $g[$nb] = $g[$cur] + 1; $parent[$nb] = $cur; $open[] = $nb; }'],
      ['  }', null, '  }'],
      ['  return null;', '    return None', '  return null;'],
      ['}', null, '}']
    ],
    run(add) {
      const [gr, gc] = rc(GOAL);
      const h = n => Math.abs(rc(n)[0] - gr) + Math.abs(rc(n)[1] - gc);
      const g = { [START]: 0 }, open = [START], par = {};
      add('open', START, 1, 'Кладём старт в список кандидатов');
      while (open.length) {
        let k = 0;
        open.forEach((n, i) => { if (g[n] + h(n) < g[open[k]] + h(open[k])) k = i; });
        const cur = open.splice(k, 1)[0];
        add('visit', cur, 3, `Берём клетку ${cname(cur)} с наименьшей оценкой f = ${g[cur]} + ${h(cur)} = ${g[cur] + h(cur)}`);
        if (cur === GOAL) { add('found', cur, 4, 'Дошли до цели: путь найден', pathTo(par, cur)); return; }
        for (const nb of nbrs(cur)) if (g[cur] + 1 < (g[nb] ?? Infinity)) {
          g[nb] = g[cur] + 1; par[nb] = cur; open.push(nb);
          add('open', nb, 6, `Сосед ${cname(nb)}: g = ${g[nb]}, h = ${h(nb)}`);
        }
      }
      add('none', -1, 8, 'Кандидатов не осталось: пути нет');
    }
  }
};

function buildGraph() {
  const G = GRAPHS[$('galgo').value], hist = [];
  G.run((t, cell, l, msg, path) => hist.push({
    t, cell, l, msg, path, f: cell >= 0 ? 200 + rc(cell)[1] * 20 : 0, err: t === 'none'
  }));
  $('hint').textContent = G.hint + ' Стены рисуются мышью: нажмите на сетку и ведите.';
  load(G.rows, hist, drawGraph);
}

function drawGraph(ev) {
  const st = new Array(N).fill(0);          // 1 = в очереди, 2 = посещена; восстанавливаем проигрыванием истории
  let path = [];
  for (let k = 0; k <= E.i; k++) {
    const e = E.hist[k];
    if (e.t === 'open') st[e.cell] = st[e.cell] || 1;
    else if (e.t === 'visit') st[e.cell] = 2;
    else if (e.t === 'found') path = e.path;
  }
  const on = new Set(path);
  $('grid').innerHTML = Array.from({ length: N }, (_, n) => {
    let c = 'g';
    if (wall[n]) c += ' w';
    else if (n === START) c += ' st';
    else if (n === GOAL) c += ' gl';
    else if (on.has(n)) c += ' p';
    else if (st[n] === 2) c += ' v';
    else if (st[n] === 1) c += ' o';
    if (n === ev.cell && ev.t !== 'found') c += ' cu';
    return `<div class="${c}" data-c="${n}"></div>`;
  }).join('');
  $('gstats').textContent = `Посещено клеток: ${st.filter(v => v === 2).length}` +
    (path.length ? ` · Длина пути: ${path.length - 1} шагов` : '') + (ev.t === 'none' ? ' · Пути нет' : '');
}

// рисование стен: нажали на клетку и ведём
const cellOf = e => (e.target.dataset && e.target.dataset.c !== undefined ? +e.target.dataset.c : null);
$('grid').onpointerdown = e => {
  const c = cellOf(e);
  if (c === null || c === START || c === GOAL) return;
  e.target.releasePointerCapture?.(e.pointerId);
  paint = !wall[c]; wall[c] = paint;
  buildGraph();
  e.preventDefault();
};
$('grid').onpointerover = e => {
  const c = cellOf(e);
  if (paint === null || c === null || c === START || c === GOAL || wall[c] === paint) return;
  wall[c] = paint;
  buildGraph();
};
addEventListener('pointerup', () => { paint = null; });

Object.entries(GRAPHS).forEach(([k, g]) => $('galgo').add(new Option(g.title, k)));
$('galgo').onchange = buildGraph;
$('gclear').onclick = () => { wall.fill(false); buildGraph(); };
$('grandom').onclick = () => {
  for (let n = 0; n < N; n++) wall[n] = n !== START && n !== GOAL && Math.random() < 0.28;
  buildGraph();
};
TABS.graph = { init() { showViews('gridView'); buildGraph(); } };

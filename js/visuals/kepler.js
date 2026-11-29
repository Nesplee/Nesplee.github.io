import { el, reduced } from './svg.js?v=95cab82abe';

// Kepler bento: illustrative animations, one per mission tile. No real data, no internal names.
export function mount(root, { t, onLangChange, currentLang }) {
  const $ = (k) => root.querySelector(`[data-kp="${k}"]`);
  const still = reduced();
  const visible = () => { const r = root.getBoundingClientRect(); return !document.hidden && r.bottom > 0 && r.top < innerHeight; };
  const every = (ms, fn) => { if (!still) setInterval(() => { if (visible()) fn(); }, ms); };
  const pick = (n) => Math.floor(Math.random() * n);
  root.classList.add('on');

  // ETL runs: AMC flows exist from the start; the two flows I added start partway (dashed before)
  const COLS = 16, TODAY = COLS - 1;
  const flows = [['AMC · SFTP', 'kp.existing', 0], ['AMC · API', 'kp.existing', 0], ['kp.strat', 'kp.added', 6], ['kp.indices', 'kp.added', 9]];
  const grid = [];
  function drawRuns() {
    const runs = $('runs');
    runs.replaceChildren();
    grid.length = 0;
    for (const [name, tag, start] of flows) {
      const lbl = document.createElement('span');
      lbl.className = 'lbl';
      const em = document.createElement('em');
      em.textContent = t(tag);
      if (tag === 'kp.added') em.className = 'new';
      lbl.append(name.startsWith('kp.') ? t(name) : name, em);
      const row = document.createElement('div');
      row.className = 'row';
      const cells = Array.from({ length: COLS }, (_, c) => {
        const i = document.createElement('i');
        i.className = c < start ? 'na' : c === TODAY ? 'ok' : Math.random() < 0.04 ? 'retry' : 'ok';
        return i;
      });
      row.append(...cells);
      runs.append(lbl, row);
      grid.push(cells);
    }
  }
  let k = 0;
  every(700, () => { // today's run goes through the flows one by one
    grid.forEach((cells, j) => { cells[TODAY].className = j < k ? 'ok' : j === k ? 'run' : ''; });
    k = (k + 1) % (grid.length + 1);
  });

  // price control: counter, then a log of checks
  // the figure is the one written in the texts (kp.etl, kp.ctrld): more than 5,000 products
  const count = $('count'), TOTAL = 5000;
  const num = (v) => v.toLocaleString(currentLang() === 'fr' ? 'fr-FR' : 'en-GB');
  let counted = still;
  const showCount = () => { if (counted) count.textContent = `${num(TOTAL)}+`; };
  if (!still) {
    let t0 = null;
    const up = (ts) => {
      t0 ??= ts;
      const p = Math.min(1, (ts - t0) / 2400);
      if (p < 1) { count.textContent = num(Math.round(TOTAL * (1 - (1 - p) ** 3))); requestAnimationFrame(up); } else { counted = true; showCount(); }
    };
    requestAnimationFrame(up);
  }
  const checks = ['kp.ok', 'kp.ok', 'kp.bad', 'kp.ok'];
  let li = 0;
  const logLine = () => {
    const key = checks[li++ % checks.length], d = document.createElement('div');
    d.textContent = t(key);
    if (key === 'kp.bad') d.className = 'x';
    $('plog').prepend(d);
    while ($('plog').children.length > 3) $('plog').lastChild.remove();
  };
  every(1100, logLine);

  // n8n executions
  const workflows = ['kp.w1', 'kp.w3', 'kp.w2', 'kp.w4'];
  let wi = 0;
  const addExec = () => {
    const d = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span');
    b.textContent = '✓';
    s.textContent = t(workflows[wi++ % workflows.length]);
    d.append(b, s);
    $('exec').prepend(d);
    while ($('exec').children.length > 4) $('exec').lastChild.remove();
  };
  every(1800, addExec);

  // terminal: a repetitive task becomes one command
  const script = [['p', 'kp.task'], ['m', 'kp.tool'], ['ok', 'kp.one']];
  let typing = 0;
  async function type() {
    const my = ++typing, term = $('term'), wait = (ms) => new Promise((r) => setTimeout(r, ms));
    term.replaceChildren();
    for (const [cls, key] of script) {
      const s = document.createElement('span');
      s.className = cls;
      term.append(s, '\n');
      if (still) { s.textContent = t(key); continue; }
      for (const ch of t(key)) { if (my !== typing) return; s.textContent += ch; await wait(45); }
      await wait(300);
    }
    if (still) return;
    const c = document.createElement('span');
    c.className = 'cursor';
    term.append(c);
    await wait(3000);
    while (!visible()) { await wait(500); if (my !== typing) return; }
    if (my === typing) type();
  }

  // structured-products grid fills cell by cell
  let cells = [], ci = 0;
  function drawSheet() {
    const sheet = $('sheet');
    sheet.replaceChildren();
    cells = [];
    const head = [t('kp.product'), ...Array.from({ length: 5 }, (_, i) => `${t('kp.field')} ${i + 1}`)];
    for (const h of head) { const s = document.createElement('span'); s.className = 'h'; s.textContent = h; sheet.append(s); }
    for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) {
      const s = document.createElement('span');
      if (c === 0) s.textContent = `${t('kp.product')} ${r + 1}`;
      else { if (still) s.className = 'f'; cells.push(s); }
      sheet.append(s);
    }
    ci = 0;
  }
  every(160, () => {
    if (ci >= cells.length) { cells.forEach((s) => { s.className = ''; }); ci = 0; return; }
    cells[ci++].className = 'f';
  });

  // monitoring LEDs: one service sometimes flags, then recovers
  function drawLeds() {
    $('leds').replaceChildren(...['vm-1', 'vm-2', 'vm-3', 'a', 'b', 'c'].map((n, i) => {
      const d = document.createElement('div'), b = document.createElement('b');
      b.className = `d${i % 4}`;
      d.append(b, n.length === 1 ? `${t('kp.service')} ${n}` : n);
      return d;
    }));
  }
  every(3000, () => {
    const b = $('leds').querySelectorAll('b')[pick(6)];
    b.classList.add('warn');
    setTimeout(() => b.classList.remove('warn'), 1500);
  });

  // four teams around the daily: exchanges go both ways along curved links, under the hub; every few
  // seconds the daily reaches all four teams at once and they answer
  const HUB = [100, 55], R = 16, DUR = 950;
  const teams = [[30, 22], [170, 22], [30, 88], [170, 88]];
  let wires, links = [], groups = [], hub = null;
  const pulses = new Set();
  let raf = 0;
  function drawOrbit() {
    const svg = $('orbit');
    svg.replaceChildren();
    pulses.clear();
    wires = el(svg, 'g');
    links = teams.map(([x, y]) => el(wires, 'path', { class: 'link', d: `M${HUB[0]} ${HUB[1]} Q${(HUB[0] + x) / 2} ${HUB[1] + (y - HUB[1]) * 0.1} ${x} ${y}` }));
    groups = teams.map(([x, y]) => {
      const g = el(svg, 'g', { class: 'team', transform: `translate(${x} ${y})` });
      el(g, 'circle', { class: 'ring', r: 10 });
      for (const [dx, dy] of [[-3.6, 2.4], [3.6, 2.4], [0, -3.4]]) el(g, 'circle', { class: 'who', cx: dx, cy: dy, r: 2.3 });
      return g;
    });
    hub = el(svg, 'g', { class: 'hub' });
    el(hub, 'circle', { class: 'halo', cx: HUB[0], cy: HUB[1], r: R });
    el(hub, 'circle', { class: 'core', cx: HUB[0], cy: HUB[1], r: R });
    el(hub, 'text', { x: HUB[0], y: HUB[1] + 3.5, 'text-anchor': 'middle', class: 'me' }, t('kp.me'));
  }
  const flash = (node, ms = 450) => { node.classList.add('hit'); clearTimeout(node.hitTimer); node.hitTimer = setTimeout(() => node.classList.remove('hit'), ms); };
  function frame(now) {
    raf = 0;
    for (const p of pulses) {
      const k = Math.min(1, (now - p.t0) / DUR), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      const path = links[p.i], len = path.getTotalLength(), pt = path.getPointAtLength(len * (p.inward ? 1 - e : e));
      p.dot.setAttribute('cx', pt.x); p.dot.setAttribute('cy', pt.y);
      if (k === 1) { pulses.delete(p); p.dot.remove(); if (!p.inward) flash(groups[p.i]); p.then?.(); }
    }
    if (pulses.size) raf = requestAnimationFrame(frame);
  }
  function send(i, inward, then) {
    if (!wires?.isConnected) return;
    const dot = el(wires, 'circle', { class: 'pulse', r: 2.6, cx: HUB[0], cy: HUB[1] });
    pulses.add({ i, inward, dot, then, t0: performance.now() });
    raf ||= requestAnimationFrame(frame);
  }
  let tick = 0;
  every(900, () => {
    if (++tick % 7 === 0) { // the daily: everyone at once, then the answers come back
      flash(hub, 900);
      teams.forEach((_, i) => send(i, false, () => setTimeout(() => send(i, true), 250 + i * 90)));
    } else if (tick % 7 < 6) send(pick(4), Math.random() < 0.5);
  });

  const all = () => {
    drawRuns(); drawSheet(); drawLeds(); drawOrbit(); type(); showCount();
    $('plog').replaceChildren(); for (let n = 0; n < 3; n++) logLine();
    $('exec').replaceChildren(); for (let n = 0; n < 4; n++) addExec();
  };
  all();
  onLangChange(all);
}

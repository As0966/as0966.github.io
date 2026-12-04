(function () {
  const root = document.getElementById('thruster-demo');
  if (!root || !window.ThrusterSim) return;
  const Sim = window.ThrusterSim;
  const ENV = 0.25;                       // safety envelope half-width (m)
  const COL = { ink: '#102A3A', sea: '#0B6E79', blind: '#B8661C', line: '#DCE3E8', tube: 'rgba(11,110,121,.10)', grid: '#EEF2F4', mist: '#7B8D9A' };

  const world = root.querySelector('canvas.demo-world');
  const plot = root.querySelector('canvas.demo-plot');
  const sliders = [...root.querySelectorAll('input[data-thr]')];
  const curr = root.querySelector('input[data-current]');
  const stats = { aware: root.querySelector('[data-stat="aware"]'), blind: root.querySelector('[data-stat="blind"]') };
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let a, b, t, hist, trailA, trailB, running = false, visible = false;
  function reset() {
    a = Sim.makeVehicle(true); b = Sim.makeVehicle(false);
    t = 0; hist = []; trailA = []; trailB = [];
  }
  reset();

  function health() { return sliders.map(s => s.value / 100); }
  function syncLabels() {
    sliders.forEach(s => { s.closest('label').querySelector('output').textContent = s.value + '%'; });
    curr.closest('label').querySelector('output').textContent = (curr.value / 100).toFixed(2) + ' m/s';
    drawLayout();
  }
  sliders.forEach(s => s.addEventListener('input', syncLabels));
  curr.addEventListener('input', syncLabels);
  root.querySelector('[data-act="break"]').addEventListener('click', () => { sliders[2].value = 0; syncLabels(); start(); });
  root.querySelector('[data-act="repair"]').addEventListener('click', () => { sliders.forEach(s => (s.value = 100)); syncLabels(); });
  root.querySelector('[data-act="reset"]').addEventListener('click', () => { reset(); draw(); });
  const playBtn = root.querySelector('[data-act="play"]');
  playBtn.addEventListener('click', () => (running ? stop() : start()));

  function fit(c) {
    const r = c.getBoundingClientRect(), d = window.devicePixelRatio || 1;
    c.width = Math.round(r.width * d); c.height = Math.round(r.height * d);
    const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); return [g, r.width, r.height];
  }

  function drawWorld() {
    const [g, W, H] = fit(world);
    const sc = Math.min(W / 8.4, H / 4.2), cx = W / 2, cy = H / 2;
    const X = x => cx + x * sc, Y = y => cy + y * sc;
    g.clearRect(0, 0, W, H);
    // grid
    g.strokeStyle = COL.grid; g.lineWidth = 1;
    for (let x = -4; x <= 4; x++) { g.beginPath(); g.moveTo(X(x), 0); g.lineTo(X(x), H); g.stroke(); }
    for (let y = -2; y <= 2; y++) { g.beginPath(); g.moveTo(0, Y(y)); g.lineTo(W, Y(y)); g.stroke(); }
    // envelope tube and path
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = COL.tube; g.lineWidth = 2 * ENV * sc;
    pathRef(g, X, Y); g.stroke();
    g.strokeStyle = COL.sea; g.globalAlpha = .45; g.setLineDash([4, 5]); g.lineWidth = 1.2;
    pathRef(g, X, Y); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
    // trails
    trail(g, trailB, COL.blind, X, Y); trail(g, trailA, COL.sea, X, Y);
    // target
    const ref = Sim.reference(t);
    g.fillStyle = COL.ink; g.beginPath(); g.arc(X(ref.x), Y(ref.y), 3, 0, 7); g.fill();
    vehicle(g, b, COL.blind, X, Y, sc); vehicle(g, a, COL.sea, X, Y, sc);
  }
  function pathRef(g, X, Y) {
    g.beginPath();
    for (let i = 0; i <= 240; i++) { const r = Sim.reference((i / 240) * Sim.P.T); i ? g.lineTo(X(r.x), Y(r.y)) : g.moveTo(X(r.x), Y(r.y)); }
  }
  function trail(g, tr, c, X, Y) {
    if (tr.length < 2) return;
    g.strokeStyle = c; g.lineWidth = 2; g.globalAlpha = .8; g.beginPath();
    tr.forEach((p, i) => (i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))));
    g.stroke(); g.globalAlpha = 1;
  }
  function vehicle(g, v, c, X, Y, sc) {
    const h = health();
    g.save(); g.translate(X(v.x), Y(v.y)); g.rotate(v.psi);
    const L = 0.46 * sc, Wd = 0.34 * sc;
    g.fillStyle = c; g.globalAlpha = .9; g.fillRect(-L / 2, -Wd / 2, L, Wd); g.globalAlpha = 1;
    g.fillStyle = '#fff'; g.fillRect(L / 2 - 4, -Wd / 4, 3, Wd / 2);            // nose
    Sim.THR.forEach((th, i) => {
      g.beginPath(); g.arc(th.p[0] * sc * 1.3, th.p[1] * sc * 1.3, Math.max(2.5, sc * 0.045), 0, 7);
      g.fillStyle = h[i] < 0.05 ? '#C0392B' : h[i] < 0.99 ? '#E6A23C' : '#fff'; g.fill();
    });
    g.restore();
  }

  function drawPlot() {
    const [g, W, H] = fit(plot);
    g.clearRect(0, 0, W, H);
    const pad = 28, top = 8, Hh = H - pad - top, span = 40, ymax = 0.6;
    const t0 = Math.max(0, t - span);
    const X = s => pad + ((s - t0) / span) * (W - pad - 8), Y = e => top + Hh - (Math.min(e, ymax) / ymax) * Hh;
    g.font = '11px "IBM Plex Sans", system-ui, sans-serif'; g.fillStyle = COL.mist;
    [0, 0.2, 0.4, 0.6].forEach(e => { g.fillText(e.toFixed(1), 2, Y(e) + 4); g.strokeStyle = COL.grid; g.beginPath(); g.moveTo(pad, Y(e)); g.lineTo(W, Y(e)); g.stroke(); });
    g.fillText('error (m) over the last 40 s', pad + 4, H - 8);
    g.strokeStyle = COL.ink; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(pad, Y(ENV)); g.lineTo(W, Y(ENV)); g.stroke(); g.setLineDash([]);
    g.fillStyle = COL.ink; g.fillText('envelope', W - 60, Y(ENV) - 4);
    [['b', COL.blind], ['a', COL.sea]].forEach(([k, c]) => {
      g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); let first = true;
      hist.forEach(p => { if (p[0] < t0) return; first ? g.moveTo(X(p[0]), Y(p[k === 'a' ? 1 : 2])) : g.lineTo(X(p[0]), Y(p[k === 'a' ? 1 : 2])); first = false; });
      g.stroke();
    });
  }

  function drawLayout() {
    const h = health();
    root.querySelectorAll('.thr-dot').forEach((d, i) => { d.dataset.state = h[i] < 0.05 ? 'dead' : h[i] < 0.99 ? 'weak' : 'ok'; });
  }

  function draw() {
    drawWorld(); drawPlot();
    const f = v => `largest error ${v.maxErr.toFixed(2)} m · outside envelope ${v.outside.toFixed(1)} s`;
    stats.aware.textContent = f(a); stats.blind.textContent = f(b);
  }

  let last = 0;
  function frame(now) {
    if (!running) return;
    const steps = Math.min(40, Math.round(((now - last) / 1000) / 0.005) || 1) * 2; // 2x real time
    last = now;
    const h = health(), c = curr.value / 100;
    for (let i = 0; i < steps; i++) {
      Sim.step(a, t, 0.005, h, c); Sim.step(b, t, 0.005, h, c); t += 0.005;
      if (t > 6) { [a, b].forEach(v => { v.maxErr = Math.max(v.maxErr, v.err); if (v.err > ENV) v.outside += 0.005; }); }
    }
    hist.push([t, a.err, b.err]); if (hist.length > 3000) hist.shift();
    trailA.push([a.x, a.y]); trailB.push([b.x, b.y]);
    if (trailA.length > 700) { trailA.shift(); trailB.shift(); }
    draw();
    requestAnimationFrame(frame);
  }
  function start() { if (running) return; running = true; playBtn.textContent = 'Pause'; last = performance.now(); requestAnimationFrame(frame); }
  function stop() { running = false; playBtn.textContent = 'Run'; }

  new IntersectionObserver(es => es.forEach(e => {
    visible = e.isIntersecting;
    if (visible && !reduce && t === 0) start();
    if (!visible) stop();
  }), { threshold: 0.3 }).observe(root);
  window.addEventListener('resize', draw);
  syncLabels(); draw();
})();

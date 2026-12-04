// Planar (surge, sway, yaw) model of a BlueROV2-like vehicle with four vectored thrusters.
// Textbook physics and a PID controller; the only difference between the two vehicles
// is whether the thrust allocation knows each thruster's health. This is NOT the AHAP controller.
(function (root) {
  const S = Math.SQRT1_2;
  // Thruster positions [x fwd, y starboard] (m) and unit directions in the body frame.
  const THR = [
    { p: [0.156, 0.111], d: [S, -S] },   // T1 front-right
    { p: [0.156, -0.111], d: [S, S] },   // T2 front-left
    { p: [-0.156, 0.111], d: [S, S] },   // T3 rear-right
    { p: [-0.156, -0.111], d: [S, -S] }, // T4 rear-left
  ];
  // B maps 4 thrusts to body wrench [X, Y, N].
  const B = [[], [], []];
  THR.forEach((t, i) => {
    B[0][i] = t.d[0];
    B[1][i] = t.d[1];
    B[2][i] = t.p[0] * t.d[1] - t.p[1] * t.d[0];
  });
  const P = { m: 20, Iz: 0.6, dl: 6, dq: 18, dr: 1.5, drq: 1.2, umax: 30, A: 3.0, T: 40 };
  const G = { kp: 90, kd: 55, ki: 12, kpy: 10, kdy: 4, kiy: 1 };

  function inv3(a) {
    const [[a0, a1, a2], [b0, b1, b2], [c0, c1, c2]] = a;
    const d = a0 * (b1 * c2 - b2 * c1) - a1 * (b0 * c2 - b2 * c0) + a2 * (b0 * c1 - b1 * c0);
    const k = 1 / d;
    return [
      [(b1 * c2 - b2 * c1) * k, (a2 * c1 - a1 * c2) * k, (a1 * b2 - a2 * b1) * k],
      [(b2 * c0 - b0 * c2) * k, (a0 * c2 - a2 * c0) * k, (a2 * b0 - a0 * b2) * k],
      [(b0 * c1 - b1 * c0) * k, (a1 * c0 - a0 * c1) * k, (a0 * b1 - a1 * b0) * k],
    ];
  }
  // Weighted pseudo-inverse of B*diag(h): commands thrust where it is effective.
  function allocate(tau, h) {
    const Bh = B.map(row => row.map((v, i) => v * h[i]));
    const BBt = [0, 1, 2].map(r => [0, 1, 2].map(c => Bh[r].reduce((s, v, i) => s + v * Bh[c][i], 0) + (r === c ? 1e-4 : 0)));
    const lam = inv3(BBt).map(row => row[0] * tau[0] + row[1] * tau[1] + row[2] * tau[2]);
    return [0, 1, 2, 3].map(i => Bh[0][i] * lam[0] + Bh[1][i] * lam[1] + Bh[2][i] * lam[2]);
  }

  function reference(t) {
    const w = (2 * Math.PI) / P.T, s = Math.sin(w * t), c = Math.cos(w * t);
    return {
      x: P.A * s, y: P.A * s * c,
      vx: P.A * w * c, vy: P.A * w * (c * c - s * s),
      ax: -P.A * w * w * s, ay: -4 * P.A * w * w * s * c,
    };
  }

  function makeVehicle(aware) {
    return { aware, x: 0, y: 0, psi: 0, vx: 0, vy: 0, r: 0, ix: 0, iy: 0, ipsi: 0, u: [0, 0, 0, 0], err: 0, maxErr: 0, outside: 0 };
  }

  function step(v, t, dt, health, current) {
    const ref = reference(t);
    const ex = ref.x - v.x, ey = ref.y - v.y, epsi = Math.atan2(Math.sin(-v.psi), Math.cos(-v.psi));
    v.ix += ex * dt; v.iy += ey * dt; v.ipsi += epsi * dt;
    // World-frame force demand, rotated into the body frame.
    const fx = P.m * ref.ax + G.kp * ex + G.kd * (ref.vx - v.vx) + G.ki * v.ix;
    const fy = P.m * ref.ay + G.kp * ey + G.kd * (ref.vy - v.vy) + G.ki * v.iy;
    const n = G.kpy * epsi - G.kdy * v.r + G.kiy * v.ipsi;
    const c = Math.cos(v.psi), s = Math.sin(v.psi);
    const tau = [c * fx + s * fy, -s * fx + c * fy, n];
    const known = v.aware ? health : [1, 1, 1, 1];
    const cmd = allocate(tau, known).map(u => Math.max(-P.umax, Math.min(P.umax, u)));
    v.u = cmd.map((u, i) => u * health[i]);               // what the thrusters really deliver
    const X = B[0].reduce((a, b, i) => a + b * v.u[i], 0);
    const Y = B[1].reduce((a, b, i) => a + b * v.u[i], 0);
    const N = B[2].reduce((a, b, i) => a + b * v.u[i], 0);
    const Fx = c * X - s * Y, Fy = s * X + c * Y;           // back to world
    const rvx = v.vx - current, rvy = v.vy;
    const sp = Math.hypot(rvx, rvy);
    v.vx += dt * (Fx - (P.dl + P.dq * sp) * rvx) / P.m;
    v.vy += dt * (Fy - (P.dl + P.dq * sp) * rvy) / P.m;
    v.r += dt * (N - (P.dr + P.drq * Math.abs(v.r)) * v.r) / P.Iz;
    v.x += dt * v.vx; v.y += dt * v.vy; v.psi += dt * v.r;
    v.err = Math.hypot(ex, ey);
    return ref;
  }

  root.ThrusterSim = { THR, P, reference, makeVehicle, step };
  if (typeof module !== 'undefined') module.exports = root.ThrusterSim;
})(typeof window !== 'undefined' ? window : globalThis);

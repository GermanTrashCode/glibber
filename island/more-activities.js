// Was die Glibbis mit der Deko aus more-items.js anstellen. Aufbau wie activities in residents.js.
class MoreActivities {
  static of(home) {
    const { inOut, ease, every } = Residents,
      { world } = home,
      RAINBOW = ['#ff4058', '#ffe02e', '#4be03a', '#2fa8ff', '#ff5cae'];
    // Wechselt allmählich von seinem Platz an die Stelle x, y, z neben der Deko
    const go = (v, p, e, x, y, z) => {
      v.x += (p.x + x - v.x) * e;
      v.z += (p.z + z - v.z) * e;
      v.y += y * e + Math.sin(e * Math.PI) * 0.5;
    };
    const list = {
      trampolin: {
        at: [[0.2, 1.3]],
        len: 8,
        run: (o, p, t, v) => {
          const e = inOut(t, 8, 0.6),
            h = Math.abs(Math.sin(t * 3.4));
          go(v, p, e, 0, 0.42, 0);
          if (e < 1) return;
          v.y += h * 1.7;
          v.q = h < 0.2 ? -0.28 : 0.1;
          v.rz = Math.floor((t * 3.4) / Math.PI) % 2 ? ((t * 3.4) % Math.PI) * 2 : 0;
          p.r.scale.y = 0.92 * (1 - Math.max(0, 0.25 - h) * 0.5);
        }
      },
      eisstand: {
        at: [
          [-0.45, 1.05],
          [0.45, 1.05]
        ],
        len: 6,
        turn: 1,
        run: (o, p, t, v, dt) => {
          v.q = Math.max(0, Math.sin(t * 7)) * 0.12;
          v.shut = t % 2 > 1.5;
          if (every(o, dt, 0.5))
            home.puff(
              v.x,
              1.1,
              v.z,
              ['#ff7fb0', '#8be8b0', '#ffe27a'][Math.floor(t * 2) % 3],
              0.3,
              1.4,
              0.2,
              3,
              0.7,
              0.1
            );
        }
      },
      schaukel: {
        at: [[0.1, 1.2]],
        len: 9,
        run: (o, p, t, v) => {
          const e = inOut(t, 9, 0.7),
            a = Math.sin(t * 2.6) * 0.75 * e;
          go(v, p, e, 0, 1.8 - Math.cos(a) * 1.25, Math.sin(a) * 1.25);
          v.rx = a;
          v.shut = a > 0.5;
        }
      },
      rutsche: {
        at: [[-1, 0.55]],
        len: 5.5,
        run: (o, p, t, v) => {
          const up = ease(t / 1.6),
            down = ease((t - 2) / 1.1),
            back = ease((t - 4.4) / 1),
            x = -0.62 + down * 1.55,
            y = Math.max(0.2, 1.42 - down * 1.25);
          go(v, p, up * (1 - back), x, up < 1 ? up * 1.42 : y, 0);
          v.ry = 1.2;
          v.q = down > 0 && down < 1 ? -0.12 : 0;
        }
      },
      huepfburg: {
        at: [
          [-0.35, 1.25],
          [0.35, 1.25]
        ],
        len: 8,
        run: (o, p, t, v) => {
          const e = inOut(t, 8, 0.6),
            k = Math.sign(v.x - p.x),
            h = Math.abs(Math.sin(t * 4.2 + (k > 0 ? 1.2 : 0)));
          go(v, p, e, k * 0.34, 0.42, 0.1);
          if (e < 1) return;
          v.y += h * 0.75;
          v.q = h < 0.25 ? -0.2 : 0.06;
          p.r.scale.y = 0.92 + Math.sin(t * 8.4) * 0.025;
        }
      },
      disco: {
        at: [
          [0.55, 1.15],
          [-0.55, 1.15]
        ],
        len: 9,
        run: (o, p, t, v, dt) => {
          const e = inOut(t, 9, 0.6);
          go(v, p, e, Math.sign(v.x - p.x) * 0.45, 0.14, 0.35);
          v.y += Math.abs(Math.sin(t * 6)) * 0.22;
          v.rz = Math.sin(t * 6) * 0.25;
          v.ry = t > 4 && t < 5.5 ? (t - 4) * 8.4 : Math.sin(t * 3) * 0.6;
          p.boost = 1 + e * 2;
          if (every(o, dt, 0.18))
            home.puff(
              p.x,
              1.5,
              p.z,
              RAINBOW[Math.floor(t * 6) % 5],
              Math.cos(t * 7) * 2.4,
              -0.6,
              Math.sin(t * 7) * 2.4,
              0,
              0.7,
              0.09
            );
        }
      },
      pyramide: {
        at: [[0.2, 1.35]],
        len: 8,
        run: (o, p, t, v) => {
          const e = inOut(t, 8, 1.8);
          go(v, p, e, 0, 1.68, 0.1);
          v.y += e > 0 && e < 1 ? Math.abs(Math.sin(t * 9)) * 0.18 : 0;
          v.s = 1 - e * 0.15;
          if (e > 0.98) v.ry = Math.sin(t * 1.5) * 1.3;
        }
      },
      vulkan: {
        at: [
          [1.3, 0.55],
          [-1.3, 0.55]
        ],
        len: 6,
        run: (o, p, t, v) => {
          const jump = Math.max(0, Math.min(1, (t - 2) / 0.6));
          v.y += Math.sin(jump * Math.PI) * 1.1;
          v.rz = t > 2.6 ? Math.sin(t * 22) * 0.05 : 0;
          if (t < 2 || o.did) return;
          o.did = 1;
          p.jolt = 0.7;
          for (let i = 0; i < 18; i++)
            home.puff(
              p.x,
              1.2,
              p.z,
              ['#ff5a1f', '#ffb02e', '#ffe14a'][i % 3],
              Math.cos(i * 2.4) * 1.5,
              4 + (i % 4) * 0.7,
              Math.sin(i * 2.4) * 1.5,
              9,
              1,
              0.13
            );
        }
      },
      rakete: {
        at: [[0.2, 1.1]],
        len: 9,
        run: (o, p, t, v, dt) => {
          const on = ease(t / 0.9) * ease((8.9 - t) / 0.9),
            fly = ease((t - 1.6) / 2.2) * ease((7.4 - t) / 2);
          go(v, p, on, 0, 0.5, 0);
          v.s = Math.max(0.02, 1 - on * 1.2);
          p.r.position.y = 0.06 + fly * 5.5;
          p.r.position.x = p.x + (t > 1 && t < 1.7 ? Math.sin(t * 60) * 0.03 : 0);
          if (t > 1.2 && t < 7.4 && every(o, dt, 0.035))
            home.puff(
              p.x + Math.sin(t * 40) * 0.1,
              p.r.position.y + 0.25,
              p.z,
              (t * 30) % 2 < 1 ? '#ff9a1f' : '#ffe14a',
              Math.sin(t * 31) * 0.5,
              -2.2,
              0.3,
              0,
              0.5,
              0.15
            );
        }
      },
      kristallturm: {
        at: [
          [0.9, 0.85],
          [-0.9, 0.85]
        ],
        len: 7,
        run: (o, p, t, v, dt) => {
          const e = inOut(t, 7, 1.4);
          v.y += e * (0.9 + Math.sin(t * 2) * 0.15);
          v.ry = e * t * 1.6;
          v.shut = e > 0.9;
          p.boost = 1 + e * 3;
          if (every(o, dt, 0.16))
            home.puff(
              v.x,
              v.y + 0.3,
              v.z,
              ['#ff7fd0', '#46d6ff', '#ffe14a'][Math.floor(t * 6) % 3],
              0,
              1,
              0,
              0,
              0.8,
              0.08
            );
        }
      }
    };
    list.teich = home.activities.brunnen;
    list.sternentor = home.activities.loch;
    return list;
  }
  // Was eine Aktivität an der Deko verstellt hat, steht danach wieder richtig
  static tidy(p) {
    p.r.position.set(p.x, 0.06, p.z);
  }
}

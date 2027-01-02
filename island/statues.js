// Gelöste Bilder stehen als lebendige 3D-Figuren auf der Insel, die übrigen nur als Schattenriss.
const Statues = (() => {
  const T = THREE;
  const M = new T.Matrix4();
  const Q = new T.Quaternion();
  const P = new T.Vector3();
  const S = new T.Vector3();
  const C = new T.Color();
  class Statues {
    static SIZE = 15;
    static MOVES = {
      Herz: 'beat',
      Melone: 'rock',
      Fisch: 'leap',
      Pilz: 'squash',
      Erdbeere: 'hop',
      Donut: 'spin',
      Blume: 'sway',
      Kaktus: 'sway',
      Eis: 'rock',
      Eule: 'nod',
      Rakete: 'rocket',
      Stern: 'spin',
      Pinguin: 'waddle',
      Apfel: 'hop',
      Käfer: 'crawl',
      Krone: 'float',
      Torte: 'squash',
      Ballon: 'float',
      Auto: 'drive',
      Frosch: 'leap',
      Seestern: 'spin',
      Wal: 'leap',
      Palme: 'sway',
      Qualle: 'float',
      Truhe: 'squash',
      Krabbe: 'crawl',
      Muschel: 'nod',
      Anker: 'rock',
      Krake: 'squash',
      Schiff: 'drive',
      Gespenst: 'float',
      Mond: 'float',
      Hexenhut: 'hop',
      Kürbis: 'rock',
      Spinne: 'crawl',
      Trank: 'rock',
      Fledermaus: 'float',
      Burg: 'squash',
      Vulkan: 'beat',
      Drache: 'nod',
      Schneeflocke: 'spin',
      Handschuh: 'rock',
      Tannenbaum: 'sway',
      Eisbär: 'waddle',
      Schlitten: 'drive',
      Iglu: 'squash',
      Mütze: 'hop',
      Rentier: 'nod',
      Schlittschuh: 'crawl',
      Robbe: 'leap',
      Planet: 'spin',
      Astronaut: 'float',
      Alien: 'waddle',
      Satellit: 'float',
      Komet: 'leap',
      Sonne: 'beat',
      Mondauto: 'drive',
      Erde: 'spin',
      Teleskop: 'nod',
      Raumstation: 'squash',
      ...MoreLands.MOVES
    };

    constructor(world) {
      this.world = world;
      this.shadow = null;
      this.glow = null;
      this.stone = null;
      this.box = null;
    }
    // Figur aus Blöcken: in der Mitte dicker als am Rand, damit sie rund wirkt
    // picture: Picture oder nur sein Name
    create(picture, round, dark) {
      const b = (picture instanceof Picture ? picture : new Picture(picture)).drawFigure(Statues.SIZE),
        full = i => i >= 0 && b[i],
        cells = [];
      let lo = 0,
        x0 = Statues.SIZE,
        x1 = 0;
      b.forEach((c, i) => {
        if (c) {
          lo = Math.max(lo, (i / Statues.SIZE) | 0);
          x0 = Math.min(x0, i % Statues.SIZE);
          x1 = Math.max(x1, i % Statues.SIZE);
        }
      });
      b.forEach((c, i) => {
        if (!c) return;
        let d = 1;
        const x = i % Statues.SIZE,
          y = (i / Statues.SIZE) | 0;
        for (; d < 4; d++) {
          let ok = 1;
          for (let a = -d; a <= d && ok; a++)
            for (let e = -d; e <= d; e++)
              if (
                Math.abs(a) + Math.abs(e) <= d &&
                (x + a < 0 ||
                  x + a >= Statues.SIZE ||
                  y + e < 0 ||
                  y + e >= Statues.SIZE ||
                  !full((y + e) * Statues.SIZE + x + a))
              ) {
                ok = 0;
                break;
              }
          if (!ok) break;
        }
        cells.push([x, y, c, d, !(y && b[i - Statues.SIZE])]);
      });
      const m = new T.InstancedMesh(this.box, dark ? this.shadow : this.stone, cells.length),
        u = 2.75 / Statues.SIZE;
      const gold = round >= World.LANDS.length;
      cells.forEach(([x, y, c, d, crest], i) => {
        M.compose(
          P.set((x - (x0 + x1) / 2) * u, (lo - y + 0.5) * u, 0),
          Q.identity(),
          S.set(u * 1.01, u * 1.01, u * (1.1 + d * 1.25))
        );
        m.setMatrixAt(i, M);
        C.set(Picture.COLORS[c]);
        if (World.LANDS[round % World.LANDS.length].snow && crest) C.set('#ffffff');
        if (gold) C.lerp(new T.Color('#ffc21a'), 0.45);
        m.setColorAt(i, C);
      });
      if (dark) m.instanceColor = null;
      return m;
    }
    // Ein Sprung mit Ausholen, Flug, Landen und Nachfedern. c läuft von 0 bis 1, zurück kommen Höhe und Streckung.
    static jump(c) {
      if (c < 0.2) return [0, -0.16 * Math.sin(((c / 0.2) * Math.PI) / 2) ** 2];
      if (c < 0.55) {
        const q = (c - 0.2) / 0.35;
        return [4 * q * (1 - q), -0.16 + 0.28 * Math.min(1, q * 5) - 0.12 * q];
      }
      const q = (c - 0.55) / 0.45;
      return [0, -0.2 * Math.exp(-q * 6) * Math.cos(q * 15)];
    }
    animate(f) {
      // jede Figur bewegt sich auf ihre Art
      const b = f.body,
        t = this.world.now + f.t,
        k = this.world.gfx.calm ? 0 : 1,
        s = Math.sin,
        y0 = 0.1;
      b.position.set(0, y0, 0);
      b.rotation.set(0, 0, 0);
      b.scale.set(1, 1, 1);
      const hop = (h, len) => {
        const [y, q] = Statues.jump((t / len) % 1);
        b.position.y = y0 + y * h;
        b.scale.set(1 - q * 0.8, 1 + q, 1 - q * 0.4);
        return y;
      };
      if (!k) return;
      ({
        beat: () => {
          const q = 1 + Math.max(0, s(t * 5)) ** 6 * 0.14;
          b.scale.set(q, q, q);
        },
        rock: () => {
          b.rotation.z = s(t * 2.2) * 0.16;
          b.position.y += Math.abs(s(t * 2.2)) * 0.08;
        },
        squash: () => {
          const q = s(t * 4) * 0.06;
          b.scale.set(1 - q, 1 + q, 1 - q);
        },
        hop: () => hop(0.75, 1.5),
        spin: () => {
          b.rotation.y = s(t * 0.8) * 1.1;
          b.position.y += 0.25 + s(t * 2) * 0.12;
        },
        sway: () => {
          b.rotation.z = s(t * 1.7) * 0.1;
          b.rotation.y = s(t * 0.9) * 0.25;
        },
        nod: () => {
          b.rotation.z = Math.tanh(s(t * 0.9) * 5) * 0.14;
          const q = Math.max(0, s(t * 2.7)) ** 3 * 0.05;
          b.scale.set(1 + q, 1 - q, 1);
        },
        waddle: () => {
          b.rotation.z = s(t * 6) * 0.13;
          b.position.x = s(t * 0.7) * 0.55;
          b.position.y += Math.abs(s(t * 6)) * 0.07;
          b.rotation.y = Math.cos(t * 0.7) * 0.45;
        },
        crawl: () => {
          b.position.x = s(t * 0.8) * 0.6;
          b.position.z = Math.cos(t * 0.8) * 0.3;
          b.rotation.z = s(t * 9) * 0.05;
        },
        float: () => {
          b.position.y += 0.45 + s(t * 1.3) * 0.3;
          b.rotation.y = s(t * 0.6) * 0.5;
        },
        drive: () => {
          const q = s(t * 0.9);
          b.position.x = q * 0.7;
          b.position.y += Math.abs(s(t * 14)) * 0.04;
          b.rotation.y = -0.35 + q * 0.1;
        },
        leap: () => {
          const c = (t / 2.6) % 1;
          hop(1.5, 2.6);
          b.rotation.z = c > 0.2 && c < 0.55 ? s(((c - 0.2) / 0.35) * Math.PI * 2) * 0.22 : 0;
        },
        rocket: () => {
          const c = (t % 7) / 7,
            u = c < 0.4 ? (c / 0.4) ** 2 : c < 0.5 ? 1 : c < 0.85 ? 1 - ((c - 0.5) / 0.35) ** 0.6 : 0;
          b.position.y += u * 6.5;
          b.position.x = c > 0.9 || c < 0.05 ? s(t * 40) * 0.03 : 0;
          if (u > 0.01 && this.world.sparks.length < 120)
            this.world.sparks.push({
              x: f.x,
              y: b.position.y - 0.1,
              z: f.z,
              vx: (Math.random() - 0.5) * 1.2,
              vy: -2.2,
              vz: Math.random() - 0.5,
              c: Math.random() < 0.5 ? '#ff9a1f' : '#ffe14a',
              t: 0,
              len: 0.5,
              s: 0.17
            });
        }
      })[Statues.MOVES[f.name]]();
    }
  }
  return Statues;
})();

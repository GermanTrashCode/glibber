// Die Tiere von der Insel und aus dem Laden: großer Kopf, kleine Pfoten, Umriss wie bei den Glibbis. Vorne ist +z.
const PetModels = (() => {
  const T = THREE;
  const INK = '#1b1526';
  const ball = (...a) => Shapes.ball(...a);
  // Kapsel oder Kegel zwischen zwei Punkten: für Ohren, Beine, Schwänze und Hörner
  const limb = (from, to, r1, r2 = r1) => {
    const a = new T.Vector3(...from),
      d = new T.Vector3(...to).sub(a),
      turn = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize());
    return new T.CylinderGeometry(r2, r1, d.length(), 14)
      .translate(0, d.length() / 2, 0)
      .applyQuaternion(turn)
      .translate(...from);
  };
  const tilted = (geo, x, y, z, rx = 0, ry = 0, rz = 0) => Shapes.put(geo, x, y, z, 1, 1, 1, rx, ry, rz);
  const both = make => [-1, 1].flatMap(make);

  // Ein Kopf als Ellipsoid. Alles im Gesicht sitzt genau auf seiner Oberfläche.
  class Head {
    constructor(y, z, rx, ry, rz) {
      Object.assign(this, { y, z, rx, ry, rz });
    }
    ball(color) {
      return [ball(0, this.y, this.z, this.rx, this.ry, this.rz, 24), color, 1];
    }
    // Tiefe der Oberfläche an der Stelle x, dy neben der Mitte
    depth(x, dy) {
      return this.z + this.rz * Math.sqrt(Math.max(0, 1 - (x / this.rx) ** 2 - (dy / this.ry) ** 2));
    }
    dot(x, dy, r, h, color, out = 0) {
      return [ball(x, this.y + dy, this.depth(x, dy) + out, r, h, 0.035, 12), color];
    }
    // Große, glänzende Augen und rote Backen. out schiebt die Augen vor einen hellen Fleck im Gesicht
    face({ x = 0.19, dy = 0.02, r = 0.085, blush = '#ff9db8', out = 0 } = {}) {
      return both(s => [
        this.dot(s * x, dy, r, r * 1.25, INK, out),
        this.dot(s * x - 0.025, dy + r * 0.5, r * 0.38, r * 0.42, '#ffffff', out + 0.03),
        this.dot(s * x + 0.03, dy - r * 0.55, r * 0.18, r * 0.2, '#ffffff', out + 0.03),
        this.dot(s * (x + 0.12), dy - 0.13, 0.065, 0.042, blush)
      ]);
    }
    // Lächeln aus kleinen Punkten
    smile(dy, w = 0.07, out = 0) {
      return [-2, -1, 0, 1, 2].map(i =>
        this.dot((i / 2) * w, dy + (Math.abs(i) / 2) ** 2 * w * 0.5, 0.017, 0.015, INK, out)
      );
    }
  }
  const paws = (x, z, r, color) => both(s => [[ball(s * x, r * 0.62, z, r, r * 0.66, r * 1.25, 14), color, 1]]);

  class PetModels {
    static TOOLS = { Head, limb, tilted, both, paws, INK };
    static cache = {};
    // Teile [Form, Farbe, Umriss?]. hop, slow, fly, big: wie das Tier sich bewegt und wie groß es wirkt
    // prettier-ignore
    static MAKE = {
      hase: () => {
        const head = new Head(0.74, 0.08, 0.37, 0.33, 0.32);
        return { hop: 1, parts: [
          [ball(0, 0.3, -0.04, 0.27, 0.27, 0.27, 20), '#ffffff', 1],
          [ball(0, 0.28, 0.08, 0.18, 0.19, 0.17), '#ffe9f1'],
          [ball(0, 0.27, -0.33, 0.12, 0.12, 0.12), '#ffe9f1', 1],
          head.ball('#ffffff'),
          ...both(s => [
            [tilted(ball(0, 0, 0, 0.105, 0.31, 0.075, 16), s * 0.17, 1.24, 0.02, 0, 0, -s * 0.2), '#ffffff', 1],
            [tilted(ball(0, 0, 0, 0.06, 0.22, 0.05, 12), s * 0.17, 1.24, 0.06, 0, 0, -s * 0.2), '#ff9dbf'],
            [ball(s * 0.17, 0.33, 0.22, 0.075, 0.09, 0.08), '#ffffff', 1]
          ]),
          ...paws(0.16, 0.12, 0.12, '#ffffff'),
          ...head.face(),
          head.dot(-0.055, -0.13, 0.075, 0.055, '#fff4f8'), head.dot(0.055, -0.13, 0.075, 0.055, '#fff4f8'),
          head.dot(0, -0.085, 0.042, 0.03, '#ff6f9f', 0.03),
          head.dot(0, -0.19, 0.035, 0.045, '#ffffff', 0.01)
        ] };
      },
      ente: () => {
        const head = new Head(0.76, 0.08, 0.34, 0.32, 0.31);
        return { parts: [
          [ball(0, 0.32, -0.04, 0.33, 0.27, 0.36, 20), '#ffd21f', 1],
          [ball(0, 0.28, 0.12, 0.22, 0.19, 0.22), '#fff0a3'],
          [tilted(ball(0, 0, 0, 0.13, 0.09, 0.17), 0, 0.46, -0.38, 0.6), '#ffd21f', 1],
          head.ball('#ffd21f'),
          // Tolle
          [limb([0, 1.03, 0.06], [0.03, 1.22, -0.02], 0.045, 0.02), '#ffd21f', 1],
          [limb([0.04, 1.03, 0.04], [0.15, 1.17, -0.02], 0.04, 0.02), '#ffd21f', 1],
          ...both(s => [
            [tilted(ball(0, 0, 0, 0.08, 0.17, 0.2), s * 0.32, 0.36, -0.03, 0.3, 0, s * 0.35), '#ffb90a', 1]
          ]),
          ...paws(0.14, 0.12, 0.12, '#ff8412'),
          ...head.face({ x: 0.17, dy: 0.05, blush: '#ff9a5c' }),
          // breiter Schnabel, leicht offen
          [ball(0, 0.71, 0.45, 0.15, 0.052, 0.14, 16), '#ff8412', 1],
          [ball(0, 0.66, 0.41, 0.11, 0.04, 0.1, 14), '#d95a08', 1],
          [ball(-0.04, 0.755, 0.5, 0.018, 0.01, 0.018, 6), '#b34700'], [ball(0.04, 0.755, 0.5, 0.018, 0.01, 0.018, 6), '#b34700']
        ] };
      },
      katze: () => {
        const head = new Head(0.72, 0.12, 0.38, 0.32, 0.31), fur = '#ff9430', dark = '#e0670f';
        return { parts: [
          [ball(0, 0.3, -0.08, 0.25, 0.25, 0.29, 20), fur, 1],
          [ball(0, 0.27, 0.08, 0.16, 0.17, 0.15), '#fff3e0'],
          head.ball(fur),
          ...both(s => [
            [limb([s * 0.23, 0.92, 0.1], [s * 0.3, 1.2, 0.08], 0.13, 0.015), fur, 1],
            [limb([s * 0.235, 0.95, 0.16], [s * 0.29, 1.12, 0.135], 0.07, 0.01), '#ffb3c7'],
            head.dot(s * 0.07, -0.13, 0.095, 0.07, '#fff3e0'),
            // Streifen und Schnurrhaare
            head.dot(s * 0.31, 0.08, 0.05, 0.018, dark, 0.005),
            [limb([s * 0.2, 0.62, 0.38], [s * 0.45, 0.65, 0.36], 0.01, 0.006), INK],
            [limb([s * 0.2, 0.58, 0.38], [s * 0.43, 0.55, 0.36], 0.01, 0.006), INK]
          ]),
          head.dot(0, 0.24, 0.026, 0.07, dark), head.dot(-0.085, 0.235, 0.022, 0.05, dark), head.dot(0.085, 0.235, 0.022, 0.05, dark),
          // Schwanz ringelt sich hoch
          [limb([0, 0.25, -0.3], [0.14, 0.4, -0.47], 0.07), fur, 1], [ball(0.14, 0.4, -0.47, 0.072, 0.072, 0.072), fur, 1],
          [limb([0.14, 0.4, -0.47], [0.16, 0.66, -0.44], 0.07), fur, 1], [ball(0.16, 0.7, -0.43, 0.08, 0.09, 0.08), '#fff3e0', 1],
          ...paws(0.14, 0.14, 0.1, '#fff3e0'),
          ...head.face({ x: 0.18, dy: 0.03 }),
          head.dot(0, -0.08, 0.035, 0.026, '#ff6f9f', 0.03),
          ...both(s => head.smile(-0.145, 0.04, 0.025).map(([g, c]) => [g.translate(s * 0.04, 0, 0), c]))
        ] };
      },
      kroete: () => {
        const head = new Head(0.56, 0.42, 0.28, 0.26, 0.25), skin = '#8be35f', shell = '#1f9a5a';
        return { slow: 1, parts: [
          [ball(0, 0.36, -0.1, 0.43, 0.36, 0.43, 24), shell, 1],
          [ball(0, 0.22, -0.1, 0.47, 0.09, 0.47, 24), '#ffd873', 1],
          // Platten auf dem Panzer
          [ball(0, 0.68, -0.14, 0.15, 0.06, 0.14, 12), '#5fd484'],
          ...[0, 1, 2, 3, 4, 5].map(i => {
            const a = i * 1.047 + 0.52;
            return [ball(Math.cos(a) * 0.32, 0.53, -0.1 + Math.sin(a) * 0.31, 0.1, 0.09, 0.1, 12), '#5fd484'];
          }),
          head.ball(skin),
          ...both(s => [
            [ball(s * 0.33, 0.1, 0.2, 0.13, 0.1, 0.15), skin, 1],
            [ball(s * 0.33, 0.1, -0.38, 0.12, 0.1, 0.13), skin, 1]
          ]),
          [ball(0, 0.18, -0.56, 0.06, 0.05, 0.1), skin, 1],
          ...head.face({ x: 0.14, dy: 0.04, r: 0.072 }),
          ...head.smile(-0.1, 0.07)
        ] };
      },
      biene: () => {
        const head = new Head(0.5, 0.2, 0.33, 0.31, 0.29);
        return { fly: 1, parts: [
          [ball(0, 0.42, -0.2, 0.28, 0.27, 0.36, 22), '#ffce1f', 1],
          // Streifen liegen knapp auf dem Hinterleib
          ...[-0.24, -0.4].map((z, i) => {
            const r = Math.sqrt(1 - ((z + 0.2) / 0.36) ** 2);
            return [new T.CylinderGeometry(0.29 * r - i * 0.012, 0.29 * r, 0.08, 24).rotateX(Math.PI / 2).translate(0, 0.42, z), INK];
          }),
          [limb([0, 0.42, -0.54], [0, 0.4, -0.7], 0.05, 0.005), INK, 1],
          head.ball('#ffce1f'),
          ...both(s => [
            [limb([s * 0.1, 0.76, 0.2], [s * 0.19, 1, 0.27], 0.022), INK],
            [ball(s * 0.19, 1.02, 0.28, 0.062, 0.062, 0.062), INK],
            [tilted(ball(0, 0, 0, 0.17, 0.27, 0.035, 18), s * 0.28, 0.86, -0.2, -0.35, 0, -s * 0.75), '#dff6ff', 1],
            [tilted(ball(0, 0, 0, 0.11, 0.18, 0.03, 14), s * 0.33, 0.62, -0.32, -0.35, 0, -s * 1.3), '#bfeaff', 1],
            [ball(s * 0.13, 0.16, 0.06, 0.055, 0.06, 0.055), INK]
          ]),
          ...head.face({ x: 0.16 }),
          ...head.smile(-0.12, 0.07)
        ] };
      },
      dino: () => {
        const head = new Head(0.88, 0.1, 0.38, 0.33, 0.33), skin = '#2fcf74';
        return { slow: 1, parts: [
          [ball(0, 0.36, -0.06, 0.31, 0.33, 0.3, 22), skin, 1],
          [ball(0, 0.32, 0.08, 0.21, 0.24, 0.19, 16), '#dcfaa8'],
          [limb([0, 0.28, -0.2], [0, 0.2, -0.55], 0.2, 0.1), skin, 1],
          [limb([0, 0.2, -0.55], [0, 0.36, -0.8], 0.1, 0.02), skin, 1],
          head.ball(skin),
          [ball(0, 0.78, 0.32, 0.24, 0.165, 0.18, 18), skin, 1],
          [ball(-0.07, 0.86, 0.47, 0.02, 0.016, 0.016, 6), '#14703d'], [ball(0.07, 0.86, 0.47, 0.02, 0.016, 0.016, 6), '#14703d'],
          // Zacken vom Kopf bis zum Schwanz
          ...[[1.2, 0.04, 0.12, 0], [1.12, -0.18, 0.12, -0.6], [0.88, -0.28, 0.11, -1.2], [0.6, -0.36, 0.11, -1.1], [0.42, -0.46, 0.09, -0.6]].map(([y, z, r, turn]) => [
            tilted(new T.ConeGeometry(r, r * 2.1, 10), 0, y + 0.03, z, turn), '#ff8a1f', 1]),
          ...both(s => [
            [tilted(ball(0, 0, 0, 0.065, 0.12, 0.065), s * 0.29, 0.45, 0.12, -0.7, 0, s * 0.5), skin, 1],
            [ball(s * 0.17, 0.1, 0.08, 0.14, 0.11, 0.17), '#22b562', 1],
            [ball(s * 0.05, 0.695, 0.475, 0.022, 0.03, 0.015, 6), '#ffffff']
          ]),
          ...head.face({ x: 0.2, dy: 0.07, r: 0.08 }),
          ...[-2, -1, 0, 1, 2].map(i => [ball(i * 0.05, 0.71 + (i / 2) ** 2 * 0.035, 0.49 - Math.abs(i) * 0.012, 0.022, 0.014, 0.014, 6), INK])
        ] };
      },
      einhorn: () => {
        const head = new Head(0.86, 0.18, 0.34, 0.31, 0.32), RAINBOW = ['#ff4f78', '#ff9a1f', '#ffe02e', '#4be03a', '#2fa8ff', '#a24bff'];
        return { hop: 1, parts: [
          [ball(0, 0.42, -0.1, 0.27, 0.25, 0.34, 20), '#ffffff', 1],
          ...both(s => [0.1, -0.3].flatMap(z => [
            [limb([s * 0.15, 0.32, z], [s * 0.16, 0.1, z], 0.09, 0.085), '#ffffff', 1],
            [limb([s * 0.16, 0.12, z], [s * 0.16, 0, z], 0.095, 0.1), '#ffb3d9', 1]
          ])),
          head.ball('#ffffff'),
          [ball(0, 0.75, 0.42, 0.2, 0.15, 0.13, 16), '#ffd6e6', 1],
          [ball(-0.07, 0.78, 0.545, 0.02, 0.026, 0.012, 6), '#c9608d'], [ball(0.07, 0.78, 0.545, 0.02, 0.026, 0.012, 6), '#c9608d'],
          ...both(s => [
            [limb([s * 0.22, 1.08, 0.12], [s * 0.3, 1.32, 0.1], 0.085, 0.015), '#ffffff', 1],
            [limb([s * 0.225, 1.1, 0.165], [s * 0.285, 1.25, 0.14], 0.045, 0.01), '#ffb3d9']
          ]),
          [limb([0, 1.13, 0.32], [0, 1.56, 0.46], 0.085, 0.008), '#ffc81a', 1],
          ...[0.25, 0.5, 0.72].map(k => [tilted(new T.TorusGeometry(0.08 * (1 - k) + 0.012, 0.014, 6, 16).rotateX(Math.PI / 2), 0, 1.13 + k * 0.43, 0.32 + k * 0.14, 0.31), '#ff9a1f']),
          // Mähne und Schweif in Regenbogenfarben
          ...RAINBOW.map((c, i) => [ball(i ? 0.05 * (i % 2 ? 1 : -1) : 0, 1.2 - i * 0.135, 0.12 - Math.sin((i / 5) * Math.PI * 0.75) * 0.3, 0.135, 0.125, 0.125, 14), c, 1]),
          ...RAINBOW.slice(0, 4).map((c, i) => [ball(-0.1 - i * 0.075, 1.14 - i * 0.1, 0.36 - i * 0.05, 0.085, 0.09, 0.08, 12), c, 1]),
          ...RAINBOW.slice(0, 5).map((c, i) => [ball((i % 2 ? 1 : -1) * 0.03, 0.56 - i * 0.09, -0.45 - Math.sin((i / 4) * Math.PI) * 0.12, 0.095, 0.095, 0.095, 12), c, 1]),
          ...head.face({ x: 0.2, dy: 0.05, r: 0.082 })
        ] };
      },
      drache: () => {
        const head = new Head(0.8, 0.16, 0.37, 0.32, 0.32), skin = '#5b2a86', dark = '#3a1660', fire = '#ff5a1f';
        // Flügel: Haut zwischen drei Fingern
        const wing = s => {
          const shape = new T.Shape();
          shape.moveTo(0, 0);
          for (const [x, y] of [[0.3, 0.42], [0.78, 0.5], [0.66, 0.22], [0.5, 0.26], [0.42, 0.02], [0.24, 0.08], [0.1, -0.14]]) shape.lineTo(x * s, y);
          return tilted(new T.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: false }), s * 0.2, 0.5, -0.24, 0, -s * 0.35);
        };
        return { fly: 1, big: 1, parts: [
          [ball(0, 0.34, -0.04, 0.29, 0.29, 0.31, 22), skin, 1],
          [ball(0, 0.3, 0.1, 0.19, 0.21, 0.19, 16), '#ffb03a'],
          [limb([0, 0.28, -0.2], [0.05, 0.12, -0.55], 0.17, 0.08), skin, 1],
          [limb([0.05, 0.12, -0.55], [0.14, 0.26, -0.78], 0.08, 0.03), skin, 1],
          [limb([0.14, 0.22, -0.74], [0.2, 0.48, -0.94], 0.12, 0.005), fire, 1],
          head.ball(skin),
          [ball(0, 0.7, 0.4, 0.21, 0.135, 0.14, 16), '#7a3fb0', 1],
          [ball(-0.07, 0.76, 0.525, 0.022, 0.018, 0.014, 6), dark], [ball(0.07, 0.76, 0.525, 0.022, 0.018, 0.014, 6), dark],
          ...both(s => [
            [wing(s), '#c22a4e', 1],
            [limb([s * 0.2, 0.5, -0.24], [s * 0.86, 1, -0.02], 0.045, 0.02), dark, 1],
            [limb([s * 0.19, 1.05, 0.1], [s * 0.3, 1.36, -0.06], 0.085, 0.01), '#ffc43a', 1],
            [ball(s * 0.36, 0.86, 0.06, 0.05, 0.11, 0.09), dark, 1],
            [ball(s * 0.27, 0.36, 0.17, 0.065, 0.09, 0.08), skin, 1],
            [ball(s * 0.16, 0.08, 0.06, 0.13, 0.09, 0.16), dark, 1],
            [tilted(new T.ConeGeometry(0.028, 0.075, 8), s * 0.09, 0.595, 0.49, Math.PI), '#ffffff'],
            // Augen glühen, die Brauen schauen frech
            head.dot(s * 0.19, 0.06, 0.095, 0.11, '#ffe23a'),
            head.dot(s * 0.18, 0.055, 0.045, 0.088, INK, 0.02),
            head.dot(s * 0.18 - 0.02, 0.1, 0.025, 0.028, '#ffffff', 0.045),
            [tilted(ball(0, 0, 0, 0.12, 0.028, 0.04, 10), s * 0.19, 0.99, head.depth(0.19, 0.17) + 0.02, 0, 0, s * 0.35), dark]
          ]),
          ...[[1.13, 0.1, 0.09, 0], [1.05, -0.1, 0.09, -0.6], [0.6, -0.33, 0.08, -1.2]].map(([y, z, r, turn]) => [tilted(new T.ConeGeometry(r, r * 2.2, 10), 0, y + 0.03, z, turn), fire, 1])
        ] };
      }
    };
    static geo(id) {
      if (PetModels.cache[id]) return PetModels.cache[id];
      const { parts, ...rest } = PetModels.MAKE[id]();
      return (PetModels.cache[id] = {
        ...rest,
        body: Shapes.merge(parts.map(([g, c]) => [g, c])),
        hull: Shapes.hull(Shapes.smooth(Shapes.merge(parts.filter(p => p[2]).map(([g]) => [g]))), 0.03)
      });
    }
  }
  return PetModels;
})();

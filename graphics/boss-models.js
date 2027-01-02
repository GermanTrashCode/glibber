// Die Figuren der Bosse. Dieselben Modelle schweben im Level, laufen als Begleiter über die Insel und sitzen auf den Knöpfen.
const BossModels = (() => {
  const T = THREE;
  const ball = (...a) => Shapes.ball(...a);
  const box = (w, h, d, x, y, z, r = 0.08, tilt = 0) =>
    Shapes.put(Shapes.rbox(w, h, d, Math.min(r, w / 2.1, h / 2.1, d / 2.1), 2), x, y, z, 1, 1, 1, 0, 0, tilt);
  const cone = (r, h, x, y, z, tilt = 0, turn = 0) =>
    Shapes.put(new T.ConeGeometry(r, h, 12), x, y, z, 1, 1, 1, turn, 0, tilt);
  const both = make => [-1, 1].flatMap(make);
  const eyes = (x, y, z, r, look = 0.16) =>
    both(s => [
      [ball(s * x, y, z, r, r * 1.08, r * 0.7, 16), '#ffffff'],
      [ball(s * (x - 0.05), y - 0.03, z + look, r * 0.45, r * 0.52, 0.07, 10), '#16111c'],
      [ball(s * (x - 0.05) - 0.04, y + 0.05, z + look + 0.05, r * 0.15, r * 0.15, 0.03, 6), '#ffffff']
    ]);
  class BossModels {
    static cache = {};
    // Teile [Form, Farbe, Umriss?]. fly: schwebt auch als Begleiter
    static MAKE = {
      brummer: () => ({
        fly: 1,
        wings: 1,
        parts: [
          [ball(0, 0, 0, 1.15, 1, 0.8, 22), '#7a35d6', 1],
          [ball(0, -0.25, 0.28, 0.8, 0.66, 0.62, 18), '#c79bff'],
          ...both(s => [
            [cone(0.2, 0.75, s * 0.62, 1.12, 0, -s * 0.45), '#ffd23a', 1],
            [ball(s * 0.42, 0.42, 0.62, 0.3, 0.3, 0.2, 16), '#ffffff'],
            [ball(s * 0.36, 0.38, 0.8, 0.13, 0.15, 0.06), '#16111c'],
            [box(0.62, 0.15, 0.16, s * 0.42, 0.74, 0.72, 0.06, s * 0.42), '#4a1b96'],
            [ball(s * 1.1, -0.3, 0.2, 0.24, 0.2, 0.22), '#4a1b96', 1],
            [ball(s * 0.45, -0.98, 0.2, 0.28, 0.18, 0.3), '#4a1b96', 1],
            [cone(0.08, 0.2, s * 0.2, 0.08, 0.88, 0, Math.PI), '#ffffff']
          ])
        ]
      }),
      tinto: () => ({
        parts: [
          [ball(0, 0.3, 0, 1.02, 1.05, 0.8, 24), '#ff4f7b', 1],
          [ball(0, -0.32, 0.24, 0.82, 0.6, 0.62, 18), '#ffa9bf'],
          ...both(s => [
            // Arme rollen sich nach außen auf
            ...[0, 1, 2].flatMap(k => {
              const x = 0.28 + k * 0.38,
                z = 0.32 - k * 0.22;
              return [
                [ball(s * x, -0.86 + k * 0.05, z, 0.25, 0.3, 0.25, 12), '#ff4f7b', 1],
                [ball(s * (x + 0.13), -1.1 + k * 0.12, z + 0.05, 0.2, 0.2, 0.2, 12), '#ff4f7b', 1],
                [ball(s * (x + 0.33), -1.08 + k * 0.2, z + 0.08, 0.15, 0.15, 0.15, 10), '#e0305f', 1],
                [ball(s * (x + 0.14), -1.06 + k * 0.12, z + 0.24, 0.09, 0.09, 0.05, 8), '#ffd3de']
              ];
            }),
            [ball(s * 0.62, 0.95, 0.36, 0.17, 0.15, 0.1, 10), '#ff8dab']
          ]),
          [ball(0.12, 1.16, 0.32, 0.13, 0.1, 0.1, 10), '#ff8dab'],
          ...eyes(0.4, 0.46, 0.66, 0.3),
          ...both(s => [[box(0.5, 0.13, 0.14, s * 0.42, 0.84, 0.74, 0.05, s * 0.3), '#a31a45']]),
          // spitzer Mund, daran ein Tropfen Tinte
          [ball(0, 0.12, 0.84, 0.15, 0.13, 0.12, 12), '#e0305f'],
          [ball(0, 0.12, 0.95, 0.07, 0.07, 0.04, 8), '#16111c']
        ]
      }),
      buhu: () => ({
        fly: 1,
        parts: [
          [ball(0, 0.28, 0, 0.98, 1, 0.76, 24), '#efeaff', 1],
          [Shapes.put(new T.CylinderGeometry(0.96, 1.08, 0.9, 24), 0, -0.3, 0, 1, 1, 0.76), '#efeaff', 1],
          // welliger Saum
          ...[-3, -2, -1, 0, 1, 2, 3].map(i => [
            ball(i * 0.31, -0.8 - (i % 2 ? 0.12 : 0), 0.36 - Math.abs(i) * 0.09, 0.24, 0.27, 0.36, 12),
            '#efeaff',
            1
          ]),
          ...both(s => [
            [ball(s * 1.08, 0.02, 0.24, 0.32, 0.17, 0.19, 12), '#efeaff', 1],
            [ball(s * 0.36, 0.44, 0.68, 0.2, 0.28, 0.13, 14), '#2a1a4a'],
            [ball(s * 0.32, 0.54, 0.8, 0.07, 0.09, 0.03, 8), '#ffffff'],
            [ball(s * 0.66, 0.16, 0.6, 0.15, 0.09, 0.08, 10), '#ff9ccb']
          ]),
          [ball(0, 0.1, 0.73, 0.2, 0.17, 0.09, 14), '#2a1a4a'],
          [ball(0, 0.03, 0.8, 0.12, 0.08, 0.05, 10), '#ff5a7a'],
          // schiefer Zylinder
          [Shapes.put(new T.CylinderGeometry(0.62, 0.62, 0.1, 22), 0.24, 1.2, 0, 1, 1, 1, 0, 0, -0.24), '#6a35c8', 1],
          [Shapes.put(new T.CylinderGeometry(0.42, 0.38, 0.6, 22), 0.32, 1.52, 0, 1, 1, 1, 0, 0, -0.24), '#6a35c8', 1],
          [Shapes.put(new T.CylinderGeometry(0.42, 0.42, 0.14, 22), 0.27, 1.32, 0, 1, 1, 1, 0, 0, -0.24), '#ffd23a']
        ]
      }),
      frosti: () => ({
        parts: [
          [ball(0, -0.06, 0, 1.12, 1.06, 0.8, 24), '#e6f3ff', 1],
          // Fellzotteln
          ...Array.from({ length: 11 }, (_, i) => {
            const a = (i / 11) * Math.PI * 2 + 0.28;
            return [
              cone(0.24, 0.5, Math.cos(a) * 1.05, -0.06 + Math.sin(a) * 1, 0, a - Math.PI / 2),
              i % 2 ? '#e6f3ff' : '#cfe5fb',
              1
            ];
          }),
          [ball(0, 0.36, 0.42, 0.74, 0.48, 0.44, 20), '#7cc4f5'],
          [ball(0, -0.42, 0.42, 0.62, 0.46, 0.46, 18), '#ffffff'],
          ...eyes(0.3, 0.48, 0.74, 0.22, 0.13),
          ...both(s => [
            [cone(0.17, 0.62, s * 0.72, 1.06, 0.1, -s * 0.5), '#9adcff', 1],
            [box(0.46, 0.17, 0.18, s * 0.32, 0.78, 0.8, 0.07, s * 0.36), '#ffffff'],
            [ball(s * 1.12, -0.42, 0.3, 0.3, 0.34, 0.28, 14), '#7cc4f5', 1],
            [ball(s * 0.5, -1.02, 0.28, 0.34, 0.2, 0.36, 14), '#7cc4f5', 1],
            [cone(0.08, 0.2, s * 0.17, 0.18, 0.9), '#ffffff']
          ]),
          [box(0.52, 0.09, 0.08, 0, 0.1, 0.86, 0.04), '#1d3a66']
        ]
      }),
      magnetron: () => ({
        parts: [
          [box(1.9, 1.35, 1.2, 0, 0.14, 0, 0.3), '#9aa7c4', 1],
          [box(1.6, 0.76, 0.2, 0, 0.42, 0.58, 0.14), '#1a2140'],
          [box(1.05, 0.55, 0.16, 0, -0.28, 0.58, 0.1), '#dfe6f5'],
          ...both(s => [
            [ball(s * 0.4, 0.46, 0.68, 0.2, 0.2, 0.06, 16), '#4df0ff'],
            [ball(s * 0.36, 0.46, 0.73, 0.08, 0.1, 0.03, 10), '#0c2b4a'],
            [box(0.4, 0.1, 0.1, s * 0.42, 0.75, 0.7, 0.03, s * 0.3), '#ff3b55'],
            // Magnethände
            [ball(s * 1.1, 0, 0, 0.18, 0.18, 0.18, 12), '#5d6a8a', 1],
            [box(0.32, 0.5, 0.34, s * 1.32, -0.18, 0.12, 0.1), '#ff3b55', 1],
            [box(0.13, 0.2, 0.34, s * 1.22, -0.5, 0.12, 0.04), '#ffffff', 1],
            [box(0.13, 0.2, 0.34, s * 1.42, -0.5, 0.12, 0.04), '#ffffff', 1],
            [box(0.5, 0.36, 0.8, s * 0.48, -0.78, 0.05, 0.14), '#5d6a8a', 1],
            [ball(s * 0.78, 0.68, 0.5, 0.07, 0.07, 0.05, 8), '#5d6a8a']
          ]),
          ...[-2, -1, 0, 1, 2].map(i => [box(0.09, 0.12, 0.05, i * 0.13, 0.16, 0.69, 0.02), '#4df0ff']),
          // großer Hufeisenmagnet auf dem Kopf
          [Shapes.put(new T.TorusGeometry(0.4, 0.15, 12, 22, Math.PI), 0, 1.06, 0, 1, 1, 1, Math.PI), '#ff3b55', 1],
          ...both(s => [
            [Shapes.put(new T.CylinderGeometry(0.15, 0.15, 0.3, 14), s * 0.4, 1.2, 0), '#ff3b55', 1],
            [Shapes.put(new T.CylinderGeometry(0.15, 0.15, 0.18, 14), s * 0.4, 1.42, 0), '#ffffff', 1]
          ])
        ]
      }),
      fauchi: () => ({
        fly: 1,
        parts: [
          [ball(0, 0, 0, 1.06, 1, 0.8, 24), '#ff5a1f', 1],
          [ball(0, -0.34, 0.26, 0.76, 0.6, 0.62, 18), '#ffd98a'],
          [ball(0, 0.16, 0.7, 0.5, 0.3, 0.36, 18), '#ff7d3a', 1],
          ...eyes(0.4, 0.58, 0.6, 0.25, 0.14),
          ...both(s => [
            [ball(s * 0.17, 0.28, 1.02, 0.07, 0.06, 0.05, 8), '#8a1f08'],
            [box(0.46, 0.14, 0.16, s * 0.42, 0.9, 0.7, 0.05, s * 0.4), '#c2300c'],
            [cone(0.18, 0.7, s * 0.55, 1.18, 0, -s * 0.35), '#fff0c8', 1],
            // Flügel
            [ball(s * 1.25, 0.42, -0.3, 0.5, 0.2, 0.08, 14), '#c2300c', 1],
            [ball(s * 1.42, 0.16, -0.3, 0.36, 0.17, 0.08, 14), '#ffb02e', 1],
            [ball(s * 1.02, -0.3, 0.3, 0.2, 0.26, 0.2, 12), '#ff5a1f', 1],
            [ball(s * 0.46, -0.98, 0.25, 0.3, 0.18, 0.34, 12), '#c2300c', 1],
            [cone(0.07, 0.17, s * 0.2, -0.06, 0.98, 0, Math.PI), '#ffffff']
          ]),
          ...[0, 1, 2].map(i => [cone(0.17, 0.44, 0, 1.18 - i * 0.16, -i * 0.3, 0, -i * 0.5), '#ffb02e', 1])
        ]
      }),
      glimma: () => ({
        fly: 1,
        parts: [
          [ball(0, -0.05, 0, 1.12, 1, 0.82, 24), '#1f6f8f', 1],
          [ball(0, -0.3, 0.28, 0.84, 0.62, 0.6, 18), '#8fe0e0'],
          ...eyes(0.42, 0.42, 0.66, 0.29),
          // breites Maul mit Zähnen
          [box(1.1, 0.16, 0.14, 0, 0.02, 0.84, 0.06), '#0d2a3a'],
          ...[-2, -1, 0, 1, 2].map(i => [cone(0.08, 0.2, i * 0.2, 0.03, 0.93, 0, i % 2 ? 0 : Math.PI), '#ffffff']),
          // Angel mit Laterne
          ...[0, 1, 2, 3, 4, 5].map(i => [
            ball(0.06 + i * 0.1, 0.95 + Math.sin(i * 0.55) * 0.42, 0.1 + i * 0.12, 0.085, 0.1, 0.085, 10),
            '#1f6f8f',
            1
          ]),
          [ball(0.66, 1.04, 0.8, 0.25, 0.25, 0.25, 16), '#fff27a', 1],
          [ball(0.6, 1.12, 1, 0.08, 0.08, 0.04, 8), '#ffffff'],
          ...both(s => [
            [ball(s * 1.24, -0.05, -0.05, 0.34, 0.28, 0.1, 14), '#ff7fb0', 1],
            [ball(s * 0.5, 0.79, 0.62, 0.28, 0.07, 0.1, 10), '#124a62'],
            [ball(s * 0.78, 0.02, 0.6, 0.15, 0.09, 0.08, 10), '#ff9ccb']
          ]),
          [ball(0, 0.95, -0.35, 0.1, 0.4, 0.36, 12), '#ff7fb0', 1]
        ]
      }),
      kranko: () => ({
        parts: [
          [box(1.8, 1.25, 1.15, 0, 0.1, 0, 0.26), '#ffc21a', 1],
          [box(1.5, 0.66, 0.2, 0, 0.36, 0.56, 0.14), '#22304e'],
          [box(1, 0.5, 0.16, 0, -0.3, 0.56, 0.1), '#fff3c8'],
          ...both(s => [
            [ball(s * 0.36, 0.38, 0.67, 0.2, 0.22, 0.06, 16), '#ffffff'],
            [ball(s * 0.33, 0.36, 0.72, 0.1, 0.12, 0.03, 10), '#16111c'],
            [box(0.4, 0.1, 0.1, s * 0.38, 0.68, 0.68, 0.03, s * 0.25), '#ff7a1f'],
            // Ketten unten
            [box(0.5, 0.42, 1.2, s * 0.62, -0.78, 0, 0.18), '#3a4462', 1],
            ...[-0.3, 0.05, 0.4].map(z => [ball(s * 0.88, -0.78, z, 0.05, 0.13, 0.13, 10), '#9aa7c4']),
            [ball(s * 0.72, -0.12, 0.6, 0.07, 0.07, 0.05, 8), '#8a5a10']
          ]),
          ...[-2, -1, 0, 1, 2].map(i => [
            box(0.16, 0.12, 0.05, i * 0.2, 0.78, 0.6, 0.02),
            i % 2 ? '#22304e' : '#ffc21a'
          ]),
          // Kranarm mit Haken
          [box(0.3, 0.8, 0.3, -0.5, 1.05, -0.1, 0.08), '#ff7a1f', 1],
          [box(1.75, 0.2, 0.24, 0.25, 1.5, -0.1, 0.07), '#ff7a1f', 1],
          [box(0.05, 0.42, 0.05, 0.95, 1.22, -0.1, 0.02), '#3a4462'],
          [
            Shapes.put(
              new T.TorusGeometry(0.16, 0.06, 10, 18, Math.PI * 1.4),
              0.95,
              0.88,
              -0.1,
              1,
              1,
              1,
              0,
              0,
              Math.PI
            ),
            '#ff3b55',
            1
          ],
          [ball(-0.5, 1.56, -0.1, 0.13, 0.13, 0.13, 10), '#ff3b55', 1]
        ]
      }),
      prismo: () => {
        const gem = (w, h, x, y, z, tilt = 0) =>
          Shapes.put(new T.OctahedronGeometry(1, 0), x, y, z, w, h, w * 0.8, 0, 0, tilt);
        return {
          fly: 1,
          parts: [
            // geschliffener Körper in zwei Farben
            [new T.CylinderGeometry(0.62, 1.16, 0.75, 8).scale(1, 1, 0.75).translate(0, 0.52, 0), '#b47bff', 1],
            [new T.CylinderGeometry(1.16, 0.42, 1.15, 8).scale(1, 1, 0.75).translate(0, -0.42, 0), '#7a4bf0', 1],
            [new T.CylinderGeometry(1.18, 1.18, 0.07, 8).scale(1, 1, 0.76).translate(0, 0.15, 0), '#e9d8ff'],
            ...eyes(0.38, 0.34, 0.74, 0.25, 0.14),
            ...both(s => [
              [box(0.44, 0.12, 0.14, s * 0.4, 0.66, 0.78, 0.04, s * 0.36), '#3d1f9e'],
              [gem(0.18, 0.46, s * 1.32, -0.05, 0.1, -s * 0.5), '#46e0ff', 1],
              [gem(0.14, 0.34, s * 1.5, 0.45, 0, -s * 0.9), '#ff7fd0', 1]
            ]),
            [box(0.42, 0.09, 0.08, 0, 0.02, 0.88, 0.03), '#2a1266'],
            // Krone aus Kristallen in allen Farben
            ...[-2, -1, 0, 1, 2].map(i => [
              gem(0.17, 0.5 - Math.abs(i) * 0.09, i * 0.3, 1.24 - Math.abs(i) * 0.07, 0.05, -i * 0.2),
              ['#ff4f78', '#ffe14a', '#ffffff', '#4be08a', '#46c4ff'][i + 2],
              1
            ]),
            [new T.CylinderGeometry(0.7, 0.66, 0.16, 8).scale(1, 1, 0.75).translate(0, 0.93, 0), '#ffc81a', 1]
          ]
        };
      }
    };
    // { body, hull, fly, wings }, Mitte bei 0, etwa 2,4 breit
    static geo(kind) {
      if (BossModels.cache[kind]) return BossModels.cache[kind];
      const { parts, ...rest } = BossModels.MAKE[kind]();
      return (BossModels.cache[kind] = {
        ...rest,
        body: Shapes.merge(parts.map(([g, c]) => [g, c])),
        hull: Shapes.hull(Shapes.smooth(Shapes.merge(parts.filter(p => p[2]).map(([g]) => [g]))), 0.08)
      });
    }
  }
  return BossModels;
})();

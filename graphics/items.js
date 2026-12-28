// Alles, was es im Shop gibt: Preise, Texte und die 3D-Modelle dazu. Nichts hiervon verändert ein Level dauerhaft.
const Items = (() => {
  const T = THREE;
  const cyl = (a, b, h, x, y, z, s = 16) => new T.CylinderGeometry(a, b, h, s).translate(x, y, z);
  const cone = (r, h, x, y, z, s = 16) => new T.ConeGeometry(r, h, s).translate(x, y, z);
  const box = (w, h, d, x, y, z, r = 0.06) =>
    Shapes.rbox(w, h, d, Math.min(r, w / 2.1, h / 2.1, d / 2.1), 1).translate(x, y, z);
  const ball = (...a) => Shapes.ball(...a);
  const ring = (r, t, x, y, z, rx = 0, arc = Math.PI * 2) =>
    new T.TorusGeometry(r, t, 8, 26, arc).rotateX(rx).translate(x, y, z);
  const legs = (c, x, z, h, r = 0.08) =>
    [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1]
    ].map(([a, b]) => [cyl(r, r, h, a * x, h / 2, b * z, 8), c]);
  const eyes = (x, y, z, r = 0.05) => [-1, 1].map(s => [ball(s * x, y, z, r, r * 1.2, r * 0.7, 8), '#20222e']);
  class Items {
    static cache = {};
    // Modelle geben { body, spin?, at?, axis?, speed?, fx? } zurück, vorne ist +z
    static DECO = {
      laterne: {
        name: 'Laterne',
        cost: 90,
        make: () => ({
          body: [
            [cyl(0.22, 0.3, 0.14, 0, 0.07, 0), '#3b3f55'],
            [cyl(0.06, 0.08, 1.3, 0, 0.75, 0), '#3b3f55'],
            [ball(0, 1.5, 0, 0.24, 0.27, 0.24), '#ffe27a'],
            [cone(0.32, 0.22, 0, 1.85, 0), '#3b3f55']
          ]
        })
      },
      feuer: {
        name: 'Lagerfeuer',
        cost: 120,
        make: () => ({
          body: [
            ...[0, 1, 2, 3, 4, 5].map(i => [
              ball(Math.cos(i * 1.05) * 0.5, 0.1, Math.sin(i * 1.05) * 0.5, 0.16, 0.12, 0.16, 8),
              '#8d93a6'
            ]),
            [cyl(0.09, 0.09, 0.9, 0, 0.16, 0).rotateZ(0), '#7a4a2a'],
            [cone(0.3, 0.8, 0, 0.5, 0, 10), '#ff7a1a'],
            [cone(0.18, 0.55, 0, 0.42, 0.12, 10), '#ffd42e']
          ],
          fx: 'fire'
        })
      },
      zelt: {
        name: 'Zelt',
        cost: 150,
        make: () => ({
          body: [
            [new T.ConeGeometry(0.95, 1.25, 4).rotateY(Math.PI / 4).translate(0, 0.62, 0), '#ff5a5a'],
            [new T.ConeGeometry(0.42, 0.85, 3).translate(0, 0.42, 0.42), '#5a1c2c'],
            [cyl(0.03, 0.03, 0.4, 0, 1.4, 0), '#7a4a2a'],
            [box(0.3, 0.18, 0.04, 0.16, 1.5, 0), '#ffd42e']
          ]
        })
      },
      schnee: {
        name: 'Schneemann',
        cost: 170,
        make: () => ({
          body: [
            [ball(0, 0.4, 0, 0.5, 0.45, 0.5), '#ffffff'],
            [ball(0, 1, 0, 0.36, 0.34, 0.36), '#ffffff'],
            [cyl(0.36, 0.36, 0.06, 0, 1.27, 0), '#262a3a'],
            [cyl(0.22, 0.24, 0.34, 0, 1.45, 0), '#262a3a'],
            [
              cone(0.06, 0.34, 0, 0, 0)
                .rotateX(Math.PI / 2)
                .translate(0, 1, 0.46),
              '#ff8a1f'
            ],
            [ball(-0.12, 1.09, 0.31, 0.045, 0.05, 0.04, 6), '#20222e'],
            [ball(0.12, 1.09, 0.31, 0.045, 0.05, 0.04, 6), '#20222e'],
            [ring(0.33, 0.07, 0, 0.74, 0, Math.PI / 2), '#ff4058']
          ]
        })
      },
      brunnen: {
        name: 'Brunnen',
        cost: 260,
        make: () => ({
          body: [
            [cyl(0.85, 0.92, 0.34, 0, 0.17, 0, 22), '#c9cede'],
            [cyl(0.72, 0.72, 0.06, 0, 0.35, 0, 22), '#46c4ff'],
            [cyl(0.12, 0.16, 0.8, 0, 0.6, 0), '#c9cede'],
            [cyl(0.4, 0.22, 0.16, 0, 1, 0), '#dfe3ee'],
            [cyl(0.33, 0.33, 0.04, 0, 1.09, 0), '#7fdcff']
          ],
          fx: 'water'
        })
      },
      muehle: {
        name: 'Windmühle',
        cost: 420,
        make: () => ({
          body: [
            [cyl(0.36, 0.56, 1.35, 0, 0.67, 0, 12), '#fff3dd'],
            [cone(0.5, 0.5, 0, 1.6, 0, 12), '#e0523a'],
            [box(0.26, 0.45, 0.06, 0, 0.3, 0.52), '#7a4a2a'],
            [ball(0, 1.05, 0.4, 0.1, 0.1, 0.06, 8), '#46c4ff']
          ],
          spin: [
            [ball(0, 0, 0.05, 0.09, 0.09, 0.09, 8), '#7a4a2a'],
            ...[0, 1, 2, 3].map(i => [
              box(0.2, 0.85, 0.05, 0, 0.5, 0).rotateZ((i * Math.PI) / 2),
              i % 2 ? '#ffffff' : '#ffd42e'
            ])
          ],
          at: [0, 1.35, 0.52],
          axis: 'z',
          speed: 1.4
        })
      },
      turm: {
        name: 'Leuchtturm',
        cost: 650,
        make: () => ({
          body: [
            [cyl(0.62, 0.72, 0.2, 0, 0.1, 0), '#9298aa'],
            [cyl(0.46, 0.56, 0.45, 0, 0.42, 0), '#ffffff'],
            [cyl(0.39, 0.46, 0.45, 0, 0.87, 0), '#ff4058'],
            [cyl(0.33, 0.39, 0.45, 0, 1.32, 0), '#ffffff'],
            [cyl(0.42, 0.42, 0.07, 0, 1.58, 0), '#3b3f55'],
            [cyl(0.22, 0.22, 0.3, 0, 1.76, 0), '#ffe27a'],
            [cone(0.34, 0.3, 0, 2.06, 0), '#ff4058']
          ],
          spin: [[new T.ConeGeometry(0.3, 1.5, 12, 1, true).rotateZ(Math.PI / 2).translate(0.85, 0, 0), '#fff2a8']],
          at: [0, 1.76, 0],
          axis: 'y',
          speed: 1.1,
          glow: 1
        })
      },
      bogen: {
        name: 'Regenbogen',
        cost: 800,
        make: () => ({
          body: [
            ...['#ff4058', '#ff9a1f', '#ffe02e', '#4be03a', '#2fa8ff', '#a24bff'].map((c, i) => [
              ring(1.12 - i * 0.1, 0.055, 0, 0.1, 0, 0, Math.PI),
              c
            ]),
            ...[-1, 1].flatMap(s => [
              [ball(s * 0.87, 0.14, 0.05, 0.34, 0.2, 0.26), '#ffffff'],
              [ball(s * 1.1, 0.1, 0, 0.22, 0.15, 0.2), '#ffffff']
            ])
          ]
        })
      },
      rad: {
        name: 'Riesenrad',
        cost: 1200,
        make: () => ({
          body: [
            ...[-1, 1].flatMap(z =>
              [-1, 1].map(x => [
                cyl(0.05, 0.07, 1.5, 0, 0.72, 0)
                  .applyMatrix4(new T.Matrix4().makeRotationZ(x * 0.38))
                  .translate(x * 0.27, 0, z * 0.3),
                '#ffffff'
              ])
            ),
            [box(1.5, 0.12, 0.9, 0, 0.06, 0), '#7a5bff']
          ],
          spin: [
            [ring(0.95, 0.05, 0, 0, 0), '#ffd42e'],
            [cyl(0.1, 0.1, 0.5, 0, 0, 0).rotateX(Math.PI / 2), '#ffffff'],
            ...[0, 1, 2, 3].map(i => [cyl(0.028, 0.028, 1.9, 0, 0, 0, 6).rotateZ((i * Math.PI) / 4), '#ffd42e']),
            ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => [
              ball(Math.cos(i * 0.785) * 0.95, Math.sin(i * 0.785) * 0.95, 0, 0.17, 0.17, 0.2, 8),
              ['#ff4058', '#2fa8ff', '#4be03a', '#ff8ac4'][i % 4]
            ])
          ],
          at: [0, 1.42, 0],
          axis: 'z',
          speed: 0.5
        })
      },
      ufo: {
        name: 'UFO',
        make: () => ({
          body: [
            [ball(0, 1.5, 0, 0.95, 0.2, 0.95, 22), '#b9c4dc'],
            [ball(0, 1.62, 0, 0.45, 0.4, 0.45, 18), '#5ff0ff'],
            [ball(0, 1.36, 0, 0.5, 0.12, 0.5, 16), '#6b7694'],
            ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => [
              ball(Math.cos(i * 0.785) * 0.8, 1.47, Math.sin(i * 0.785) * 0.8, 0.09, 0.09, 0.09, 8),
              i % 2 ? '#ffe14a' : '#ff4fa3'
            ]),
            [ball(-0.12, 1.66, 0.4, 0.05, 0.09, 0.04, 6), '#20222e'],
            [ball(0.12, 1.66, 0.4, 0.05, 0.09, 0.04, 6), '#20222e']
          ],
          spin: [[new T.ConeGeometry(0.75, 1.3, 20, 1, true).translate(0, 0, 0), '#b8ffb0']],
          at: [0, 0.7, 0],
          axis: 'y',
          speed: 1,
          glow: 1
        })
      },
      loch: {
        name: 'Schwarzes Loch',
        make: () => ({
          body: [
            [cyl(0.5, 0.7, 0.3, 0, 0.15, 0, 8), '#2a1838'],
            ...[0, 1, 2, 3].map(i => [
              cone(0.12, 0.55, Math.cos(i * 1.57 + 0.78) * 0.55, 0.45, Math.sin(i * 1.57 + 0.78) * 0.55, 5),
              '#4a2270'
            ]),
            [ball(0, 1.3, 0, 0.48, 0.48, 0.48, 20), '#050208']
          ],
          spin: [
            [new T.TorusGeometry(0.72, 0.09, 6, 32).rotateX(Math.PI / 2).scale(1, 0.35, 1), '#ffb02e'],
            [new T.TorusGeometry(0.92, 0.07, 6, 32).rotateX(Math.PI / 2).scale(1, 0.35, 1), '#ff3b1f'],
            [new T.TorusGeometry(1.1, 0.045, 6, 32).rotateX(Math.PI / 2).scale(1, 0.35, 1), '#a21df2'],
            [ball(1.1, 0, 0, 0.1, 0.1, 0.1, 8), '#ffffff'],
            [ball(-0.92, 0, 0, 0.08, 0.08, 0.08, 8), '#ffe14a']
          ],
          at: [0, 1.3, 0],
          axis: 'y',
          speed: 2.6,
          fx: 'dark'
        })
      },
      vogelhaus: {
        name: 'Vogelhaus',
        make: () => ({
          body: [
            [cyl(0.07, 0.09, 1.1, 0, 0.55, 0), '#8a5a35'],
            [box(0.7, 0.6, 0.6, 0, 1.35, 0), '#ffd98a'],
            [new T.ConeGeometry(0.66, 0.42, 4).rotateY(Math.PI / 4).translate(0, 1.85, 0), '#ff5a7a'],
            [ball(0, 1.4, 0.29, 0.15, 0.15, 0.05, 12), '#5a3420'],
            [
              cyl(0.03, 0.03, 0.2, 0, 0, 0, 6)
                .rotateX(Math.PI / 2)
                .translate(0, 1.16, 0.38),
              '#8a5a35'
            ],
            [ball(0.55, 1.72, 0.15, 0.15, 0.14, 0.18, 10), '#46c4ff'],
            [ball(0.55, 1.88, 0.24, 0.11, 0.11, 0.11, 10), '#46c4ff'],
            [
              cone(0.04, 0.12, 0, 0, 0, 6)
                .rotateX(Math.PI / 2)
                .translate(0.55, 1.87, 0.38),
              '#ff8a1f'
            ],
            [box(0.5, 0.04, 0.12, 0.5, 1.58, 0.15, 0.02), '#8a5a35']
          ]
        })
      },
      planschbecken: {
        name: 'Planschbecken',
        make: () => ({
          body: [
            [cyl(0.88, 0.88, 0.1, 0, 0.14, 0, 24), '#46d6ff'],
            [ring(0.88, 0.13, 0, 0.13, 0, Math.PI / 2), '#ff5cae'],
            [ring(0.86, 0.12, 0, 0.31, 0, Math.PI / 2), '#ffe14a'],
            [ball(0.4, 0.36, 0.3, 0.16, 0.12, 0.2, 10), '#ffd92e'],
            [ball(0.4, 0.53, 0.42, 0.11, 0.11, 0.11, 10), '#ffd92e'],
            [ball(0.4, 0.51, 0.54, 0.06, 0.03, 0.05, 6), '#ff8a1f']
          ],
          fx: 'water'
        })
      },
      flugdrachen: {
        name: 'Flugdrachen',
        make: () => ({
          body: [
            [cyl(0.32, 0.38, 0.14, 0, 0.07, 0), '#8a5a35'],
            [cyl(0.05, 0.05, 0.6, 0, 0.4, 0, 8), '#7a4a2a']
          ],
          spin: [
            [cyl(0.016, 0.016, 1.55, 0, 0, 0, 5).rotateZ(-0.42).translate(0.32, 0.72, 0), '#ffffff'],
            [
              box(0.66, 0.66, 0.06, 0, 0, 0, 0.02)
                .rotateZ(Math.PI / 4)
                .scale(0.85, 1.15, 1)
                .translate(0.68, 1.6, 0),
              '#ff4058'
            ],
            [
              box(0.3, 0.3, 0.09, 0, 0, 0, 0.02)
                .rotateZ(Math.PI / 4)
                .scale(0.85, 1.15, 1)
                .translate(0.68, 1.6, 0),
              '#ffd42e'
            ],
            ...[0, 1, 2, 3].map(i => [
              ball(0.72 + Math.sin(i * 1.7) * 0.09, 0.98 - i * 0.15, 0, 0.1, 0.05, 0.04, 8),
              ['#46c4ff', '#ffd42e', '#4be03a', '#ff5cae'][i]
            ])
          ],
          at: [0, 0.6, 0],
          axis: 'y',
          speed: 0.55
        })
      },
      schneekugel: {
        name: 'Schneekugel',
        make: () => ({
          body: [
            [cyl(0.62, 0.74, 0.3, 0, 0.15, 0, 24), '#b5342f'],
            [ring(0.62, 0.05, 0, 0.3, 0, Math.PI / 2), '#ffd42e'],
            [ball(0, 0.95, 0, 0.74, 0.74, 0.74, 24), '#bfe6ff'],
            [ball(0, 0.62, 0.3, 0.6, 0.2, 0.48, 18), '#ffffff'],
            [cone(0.24, 0.42, 0, 0.98, 0.62, 10), '#2f8f5a'],
            [cone(0.17, 0.32, 0, 1.2, 0.6, 10), '#3fb070'],
            [ball(0, 1.4, 0.58, 0.05, 0.05, 0.05, 6), '#ffd42e'],
            [box(0.24, 0.2, 0.12, -0.36, 0.86, 0.6, 0.03), '#ff8a5a'],
            [new T.ConeGeometry(0.2, 0.16, 4).rotateY(Math.PI / 4).translate(-0.36, 1.02, 0.6), '#ffffff'],
            ...[0, 1, 2, 3, 4, 5, 6].map(i => {
              const a = i * 0.9 - 2.7 + (i % 2) * 0.2,
                y = 1.05 + (i % 3) * 0.2,
                r = Math.sqrt(Math.max(0.04, 0.56 - (y - 0.95) ** 2));
              return [ball(Math.sin(a) * r, y, Math.cos(a) * r, 0.045, 0.045, 0.045, 6), '#ffffff'];
            }),
            [ball(-0.38, 1.42, 0.42, 0.1, 0.14, 0.05, 8), '#ffffff']
          ]
        })
      },
      gruselkuerbis: {
        name: 'Gruselkürbis',
        make: () => ({
          body: [
            ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => [
              ball(Math.sin(i * 0.785) * 0.4, 0.62, Math.cos(i * 0.785) * 0.4, 0.42, 0.6, 0.42, 14),
              i % 2 ? '#ff8a1f' : '#f5760f'
            ]),
            [cyl(0.07, 0.12, 0.34, 0.03, 1.3, 0, 8), '#3f8a3a'],
            ...[-1, 1].map(s => [
              new T.ConeGeometry(0.17, 0.26, 3).rotateX(0.12).translate(s * 0.27, 0.8, 0.8),
              '#ffe14a'
            ]),
            [box(0.66, 0.13, 0.08, 0, 0.44, 0.79, 0.04), '#ffe14a'],
            ...[-1, 1].map(s => [ball(s * 0.36, 0.52, 0.74, 0.08, 0.13, 0.08, 8), '#ffe14a']),
            [box(0.1, 0.1, 0.1, -0.12, 0.49, 0.8, 0.02), '#f5760f'],
            [box(0.1, 0.1, 0.1, 0.14, 0.4, 0.8, 0.02), '#f5760f']
          ],
          fx: 'fire'
        })
      },
      geschenke: {
        name: 'Geschenkestapel',
        make: () => ({
          body: [
            ...[
              [0.8, 0.6, -0.35, 0.3, 0, '#ff4058', '#ffd42e'],
              [0.7, 0.5, 0.45, 0.25, 0.12, '#2fa8ff', '#ffffff'],
              [0.6, 0.5, 0, 0.8, 0.02, '#38c65a', '#ff4058']
            ].flatMap(([w, h, x, y, z, c, band]) => [
              [box(w, h, w * 0.9, x, y, z), c],
              [box(w * 0.18, h + 0.03, w * 0.92, x, y, z, 0.02), band],
              [box(w + 0.03, h + 0.02, w * 0.17, x, y, z, 0.02), band]
            ]),
            [ball(-0.14, 1.13, 0.02, 0.16, 0.1, 0.07, 10), '#ff4058'],
            [ball(0.14, 1.13, 0.02, 0.16, 0.1, 0.07, 10), '#ff4058'],
            [ball(0, 1.1, 0.03, 0.07, 0.07, 0.07, 8), '#c91f3c']
          ]
        })
      }
    };
    static PET = {
      hase: {
        name: 'Hase',
        cost: 160,
        make: () => ({
          hop: 1,
          body: [
            [ball(0, 0.3, -0.05, 0.27, 0.27, 0.34), '#ffffff'],
            [ball(0, 0.62, 0.22, 0.22, 0.21, 0.2), '#ffffff'],
            [ball(-0.1, 0.98, 0.17, 0.07, 0.24, 0.05, 8), '#ffd3e2'],
            [ball(0.1, 0.98, 0.17, 0.07, 0.24, 0.05, 8), '#ffd3e2'],
            [ball(0, 0.32, -0.4, 0.11, 0.11, 0.11, 8), '#ffffff'],
            [ball(0, 0.58, 0.42, 0.04, 0.03, 0.03, 6), '#ff7da8'],
            [ball(-0.14, 0.07, 0.15, 0.1, 0.07, 0.15, 8), '#f2f2f8'],
            [ball(0.14, 0.07, 0.15, 0.1, 0.07, 0.15, 8), '#f2f2f8'],
            ...eyes(0.1, 0.67, 0.39)
          ]
        })
      },
      ente: {
        name: 'Ente',
        cost: 200,
        make: () => ({
          body: [
            [ball(0, 0.32, 0, 0.28, 0.24, 0.38), '#ffd92e'],
            [ball(0, 0.68, 0.24, 0.2, 0.2, 0.2), '#ffd92e'],
            [ball(0, 0.64, 0.46, 0.13, 0.05, 0.13, 8), '#ff8a1f'],
            [ball(0, 0.42, -0.38, 0.1, 0.1, 0.12, 8), '#ffd92e'],
            [ball(-0.27, 0.34, -0.02, 0.06, 0.14, 0.22, 8), '#ffbf12'],
            [ball(0.27, 0.34, -0.02, 0.06, 0.14, 0.22, 8), '#ffbf12'],
            [ball(-0.12, 0.05, 0.06, 0.1, 0.04, 0.14, 8), '#ff8a1f'],
            [ball(0.12, 0.05, 0.06, 0.1, 0.04, 0.14, 8), '#ff8a1f'],
            ...eyes(0.11, 0.74, 0.39)
          ]
        })
      },
      katze: {
        name: 'Katze',
        cost: 280,
        make: () => ({
          body: [
            ...legs('#ff9a3c', 0.16, 0.22, 0.26),
            [ball(0, 0.4, 0, 0.24, 0.21, 0.38), '#ff9a3c'],
            [ball(0, 0.68, 0.36, 0.24, 0.21, 0.2), '#ff9a3c'],
            [cone(0.09, 0.2, -0.14, 0.92, 0.34, 4), '#e8782a'],
            [cone(0.09, 0.2, 0.14, 0.92, 0.34, 4), '#e8782a'],
            [ball(0, 0.61, 0.53, 0.11, 0.08, 0.06, 8), '#ffffff'],
            [ball(0, 0.64, 0.59, 0.03, 0.025, 0.02, 6), '#ff7da8'],
            [cyl(0.045, 0.06, 0.5, 0, 0.66, -0.42, 8), '#e8782a'],
            ...eyes(0.1, 0.73, 0.52)
          ]
        })
      },
      kroete: {
        name: 'Schildkröte',
        cost: 320,
        make: () => ({
          slow: 1,
          body: [
            ...legs('#7fd06a', 0.3, 0.26, 0.2, 0.1),
            [ball(0, 0.32, 0, 0.42, 0.3, 0.48), '#3a9a55'],
            [ball(0, 0.42, 0, 0.3, 0.26, 0.34), '#59c06e'],
            [ball(0, 0.4, 0.6, 0.17, 0.16, 0.19), '#8fe07a'],
            ...eyes(0.08, 0.46, 0.74)
          ]
        })
      },
      biene: {
        name: 'Biene',
        cost: 380,
        make: () => ({
          fly: 1,
          body: [
            [ball(0, 0.3, 0, 0.24, 0.23, 0.32), '#ffd92e'],
            [
              cyl(0.235, 0.235, 0.09, 0, 0, 0)
                .rotateX(Math.PI / 2)
                .translate(0, 0.3, -0.06),
              '#262a33'
            ],
            [
              cyl(0.18, 0.18, 0.08, 0, 0, 0)
                .rotateX(Math.PI / 2)
                .translate(0, 0.3, -0.21),
              '#262a33'
            ],
            [ball(-0.24, 0.56, -0.02, 0.22, 0.03, 0.13, 8), '#e4f6ff'],
            [ball(0.24, 0.56, -0.02, 0.22, 0.03, 0.13, 8), '#e4f6ff'],
            ...eyes(0.1, 0.36, 0.27)
          ]
        })
      },
      dino: {
        name: 'Dino',
        cost: 950,
        make: () => ({
          slow: 1,
          body: [
            [cyl(0.15, 0.13, 0.36, -0.2, 0.18, 0), '#28a860'],
            [cyl(0.15, 0.13, 0.36, 0.2, 0.18, 0), '#28a860'],
            [ball(0, 0.62, -0.05, 0.36, 0.4, 0.4), '#38cc74'],
            [ball(0, 0.55, 0.16, 0.24, 0.3, 0.24), '#d9f7b0'],
            [ball(0, 1.2, 0.22, 0.32, 0.27, 0.34), '#38cc74'],
            [ball(0, 1.1, 0.46, 0.24, 0.15, 0.2), '#38cc74'],
            [cone(0.2, 0.8, 0, 0, 0, 10).rotateX(-1.9).translate(0, 0.34, -0.6), '#38cc74'],
            ...[
              [1.52, 0.1],
              [1.3, -0.12],
              [0.98, -0.34],
              [0.66, -0.46]
            ].map(([y, z]) => [cone(0.1, 0.24, 0, y, z, 4), '#ff8a1f']),
            ...eyes(0.17, 1.3, 0.48, 0.06)
          ]
        })
      },
      einhorn: {
        name: 'Einhorn',
        make: () => ({
          hop: 1,
          body: [
            ...legs('#ffffff', 0.17, 0.26, 0.34, 0.075),
            [ball(0, 0.5, 0, 0.26, 0.24, 0.42), '#ffffff'],
            [ball(0, 0.78, 0.3, 0.15, 0.28, 0.16), '#ffffff'],
            [ball(0, 1, 0.44, 0.19, 0.18, 0.26), '#ffffff'],
            [ball(0, 0.94, 0.64, 0.13, 0.1, 0.1, 10), '#ffd3e2'],
            [cone(0.07, 0.42, 0, 0, 0, 8).rotateX(0.45).translate(0, 1.32, 0.52), '#ffc81a'],
            ...['#ff4058', '#ff9a1f', '#ffe02e', '#4be03a', '#2fa8ff', '#a24bff'].map((c, i) => [
              ball(0, 1.18 - i * 0.1, 0.24 - i * 0.055, 0.09, 0.1, 0.1, 8),
              c
            ]),
            ...['#ff5cae', '#2fa8ff', '#a24bff'].map((c, i) => [
              ball((i - 1) * 0.07, 0.5 - i * 0.05, -0.5, 0.06, 0.2, 0.1, 8),
              c
            ]),
            ...eyes(0.15, 1.05, 0.55, 0.045)
          ]
        })
      },
      drache: {
        name: 'Schattendrache',
        make: () => ({
          fly: 1,
          big: 1,
          body: [
            [ball(0, 0.4, 0, 0.3, 0.28, 0.46), '#2a1430'],
            [ball(0, 0.34, 0.12, 0.22, 0.22, 0.34), '#ff3b1f'],
            [ball(0, 0.72, 0.46, 0.23, 0.21, 0.24), '#2a1430'],
            [ball(0, 0.64, 0.68, 0.16, 0.11, 0.15), '#3d1c46'],
            [cone(0.07, 0.34, 0, 0, 0, 6).rotateX(-0.6).translate(-0.14, 1, 0.34), '#ffb02e'],
            [cone(0.07, 0.34, 0, 0, 0, 6).rotateX(-0.6).translate(0.14, 1, 0.34), '#ffb02e'],
            [cone(0.16, 0.8, 0, 0, 0, 8).rotateX(-1.75).translate(0, 0.42, -0.75), '#2a1430'],
            [cone(0.13, 0.22, 0, 0.52, -1.14, 4), '#ff3b1f'],
            ...[-1, 1].flatMap(s => [
              [
                new T.ConeGeometry(0.48, 1.05, 3)
                  .scale(1, 1, 0.09)
                  .rotateZ(-s * 1.15)
                  .translate(s * 0.72, 0.8, -0.1),
                '#a30d24'
              ],
              [
                new T.ConeGeometry(0.3, 0.7, 3)
                  .scale(1, 1, 0.1)
                  .rotateZ(-s * 1.7)
                  .translate(s * 0.62, 0.55, -0.16),
                '#ff3b1f'
              ],
              [ball(s * 0.12, 0.78, 0.63, 0.06, 0.06, 0.05, 8), '#ffe14a'],
              [ball(s * 0.12, 0.78, 0.67, 0.02, 0.05, 0.02, 6), '#16111c']
            ]),
            ...[0, 1, 2].map(i => [cone(0.08, 0.2, 0, 0.72 - i * 0.04, 0.1 - i * 0.24, 4), '#ff3b1f'])
          ]
        })
      }
    };
    // Hüte sitzen auf dem Kopf eines Glibbis (Kopf endet bei y = 1)
    static HAT = {
      party: {
        name: 'Partyhut',
        cost: 120,
        make: () => [
          [cone(0.42, 0.95, 0, 1.36, 0), '#ff4fa3'],
          [ring(0.32, 0.05, 0, 1.13, 0, Math.PI / 2), '#ffd42e'],
          [ring(0.2, 0.05, 0, 1.42, 0, Math.PI / 2), '#46c4ff'],
          [ball(0, 1.86, 0, 0.13, 0.13, 0.13, 8), '#ffffff']
        ]
      },
      schleife: {
        name: 'Schleife',
        cost: 150,
        make: () => [
          [ball(-0.34, 1.12, 0.3, 0.3, 0.22, 0.12), '#ff4058'],
          [ball(0.34, 1.12, 0.3, 0.3, 0.22, 0.12), '#ff4058'],
          [ball(0, 1.12, 0.36, 0.13, 0.13, 0.12, 8), '#c91f3c']
        ]
      },
      koch: {
        name: 'Kochmütze',
        cost: 190,
        make: () => [
          [cyl(0.48, 0.46, 0.4, 0, 1.1, 0), '#ffffff'],
          [ball(-0.28, 1.45, 0, 0.34, 0.28, 0.34), '#ffffff'],
          [ball(0.28, 1.45, 0, 0.34, 0.28, 0.34), '#ffffff'],
          [ball(0, 1.54, 0.1, 0.36, 0.3, 0.36), '#f3f3fa']
        ]
      },
      brille: {
        name: 'Sonnenbrille',
        cost: 220,
        make: () => [
          [ball(-0.36, 0.5, 0.87, 0.31, 0.24, 0.08), '#14151f'],
          [ball(0.36, 0.5, 0.87, 0.31, 0.24, 0.08), '#14151f'],
          [box(0.3, 0.07, 0.06, 0, 0.56, 0.92, 0.02), '#14151f'],
          [ball(-0.45, 0.58, 0.94, 0.09, 0.05, 0.02, 8), '#8fb4ff'],
          [ball(0.27, 0.58, 0.94, 0.09, 0.05, 0.02, 8), '#8fb4ff']
        ]
      },
      kopfhoerer: {
        name: 'Kopfhörer',
        cost: 300,
        make: () => [
          [ring(1.02, 0.08, 0, 0.18, 0, 0, Math.PI), '#2f3550'],
          [ball(-1.02, 0.22, 0, 0.17, 0.32, 0.32), '#ff4fa3'],
          [ball(1.02, 0.22, 0, 0.17, 0.32, 0.32), '#ff4fa3']
        ]
      },
      zylinder: {
        name: 'Zylinder',
        cost: 340,
        make: () => [
          [cyl(0.72, 0.72, 0.09, 0, 1, 0, 22), '#23263a'],
          [cyl(0.45, 0.42, 0.75, 0, 1.4, 0, 22), '#23263a'],
          [cyl(0.44, 0.44, 0.15, 0, 1.13, 0, 22), '#ff4058']
        ]
      },
      wikinger: {
        name: 'Wikingerhelm',
        cost: 450,
        make: () => [
          [
            new T.SphereGeometry(0.66, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.85, 0.9).translate(0, 0.92, 0),
            '#aab3c6'
          ],
          [ring(0.63, 0.07, 0, 0.95, 0, Math.PI / 2), '#e0a030'],
          [cone(0.15, 0.62, 0, 0, 0, 10).rotateZ(0.7).translate(-0.76, 1.36, 0), '#fff3dd'],
          [cone(0.15, 0.62, 0, 0, 0, 10).rotateZ(-0.7).translate(0.76, 1.36, 0), '#fff3dd']
        ]
      },
      zauber: {
        name: 'Zauberhut',
        cost: 600,
        make: () => [
          [cyl(0.82, 0.82, 0.08, 0, 0.98, 0, 22), '#4a34c8'],
          [cone(0.5, 1, 0, 1.5, 0), '#5b42e6'],
          [ring(0.45, 0.06, 0, 1.08, 0, Math.PI / 2), '#ffd42e'],
          [ball(0.2, 1.4, 0.3, 0.08, 0.08, 0.05, 6), '#ffe27a'],
          [ball(-0.1, 1.62, 0.24, 0.06, 0.06, 0.05, 6), '#ffe27a']
        ]
      },
      krone: {
        name: 'Krone',
        cost: 1000,
        make: () => [
          [cyl(0.52, 0.46, 0.3, 0, 1.08, 0, 20), '#ffc81a'],
          ...[0, 1, 2, 3, 4, 5].map(i => [
            cone(0.15, 0.42, Math.cos(i * 1.047 + 0.52) * 0.44, 1.4, Math.sin(i * 1.047 + 0.52) * 0.44, 6),
            '#ffc81a'
          ]),
          ...[0, 1, 2, 3, 4, 5].map(i => [
            ball(Math.cos(i * 1.047 + 0.52) * 0.5, 1.1, Math.sin(i * 1.047 + 0.52) * 0.5, 0.08, 0.08, 0.08, 8),
            i % 2 ? '#ff4058' : '#2fa8ff'
          ])
        ]
      },
      heilig: {
        name: 'Heiligenschein',
        make: () => [
          [new T.TorusGeometry(0.58, 0.1, 10, 30).rotateX(Math.PI / 2 + 0.18).translate(0, 1.62, 0), '#ffe14a'],
          ...[-1, 1].flatMap(s =>
            [0, 1, 2].map(i => [
              ball(0, 0, 0, 0.42 - i * 0.07, 0.13, 0.07, 10)
                .rotateZ(s * (0.75 - i * 0.42))
                .translate(s * (1.3 - i * 0.04), 0.42 - i * 0.24, -0.3),
              i % 2 ? '#e4f0ff' : '#ffffff'
            ])
          )
        ]
      },
      weihnacht: {
        name: 'Wichtelmütze',
        make: () => [
          [ring(0.55, 0.15, 0, 1.02, 0, Math.PI / 2), '#ffffff'],
          [cone(0.54, 0.8, 0, 1.4, 0), '#e0182c'],
          [ball(0.26, 1.74, 0, 0.3, 0.17, 0.2, 10), '#e0182c'],
          [ball(0.56, 1.62, 0.06, 0.17, 0.17, 0.17, 10), '#ffffff']
        ]
      },
      blumen: {
        name: 'Blumenkranz',
        make: () => [
          [ring(0.7, 0.07, 0, 0.98, 0, Math.PI / 2), '#2fae4a'],
          ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap(i => {
            const a = i * 0.785,
              x = Math.sin(a) * 0.72,
              z = Math.cos(a) * 0.72;
            return [
              [ball(x, 1.04, z, 0.19, 0.15, 0.19, 8), ['#ff5cae', '#ffffff', '#ffb02e', '#a24bff'][i % 4]],
              [ball(x * 1.12, 1.1, z * 1.12, 0.08, 0.09, 0.08, 6), i % 4 === 2 ? '#ffffff' : '#ffe14a']
            ];
          })
        ]
      },
      pilz: {
        name: 'Pilzhut',
        make: () => [
          [
            new T.SphereGeometry(0.95, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2)
              .scale(1, 0.85, 0.95)
              .translate(0, 0.95, 0),
            '#ff4058'
          ],
          [cyl(0.93, 0.8, 0.1, 0, 0.93, 0, 22), '#fff3dd'],
          ...[
            [0, 1.6, 0.42],
            [-0.52, 1.42, 0.4],
            [0.55, 1.38, 0.42],
            [-0.2, 1.24, 0.82],
            [0.32, 1.2, 0.8],
            [0.05, 1.74, -0.2]
          ].map(([x, y, z], i) => [ball(x, y, z, 0.16 - (i % 3) * 0.02, 0.1, 0.13, 8), '#ffffff'])
        ]
      },
      cowboy: {
        name: 'Cowboyhut',
        make: () => [
          [cyl(1.02, 1.02, 0.08, 0, 1, 0, 26), '#a8612c'],
          [ball(-0.95, 1.08, 0, 0.16, 0.14, 0.62, 10), '#a8612c'],
          [ball(0.95, 1.08, 0, 0.16, 0.14, 0.62, 10), '#a8612c'],
          [cyl(0.46, 0.56, 0.62, 0, 1.33, 0, 18), '#b9703a'],
          [ball(-0.2, 1.64, 0, 0.27, 0.14, 0.42, 10), '#b9703a'],
          [ball(0.2, 1.64, 0, 0.27, 0.14, 0.42, 10), '#b9703a'],
          [cyl(0.57, 0.58, 0.13, 0, 1.11, 0, 18), '#5a2f16'],
          [ball(0, 1.12, 0.57, 0.1, 0.1, 0.04, 8), '#ffd42e']
        ]
      },
      pirat: {
        name: 'Piratenhut',
        make: () => [
          [ball(0, 1.12, 0, 0.95, 0.3, 0.5, 18), '#262a3a'],
          [ball(0, 1.42, 0.06, 0.56, 0.36, 0.3, 16), '#262a3a'],
          [new T.TorusGeometry(0.93, 0.05, 8, 24, Math.PI).scale(1, 0.62, 1).translate(0, 1.12, 0.3), '#ffd42e'],
          [ball(0, 1.42, 0.38, 0.17, 0.16, 0.07, 10), '#ffffff'],
          [box(0.17, 0.1, 0.08, 0, 1.27, 0.39, 0.03), '#ffffff'],
          [ball(-0.06, 1.43, 0.45, 0.04, 0.05, 0.03, 6), '#262a3a'],
          [ball(0.06, 1.43, 0.45, 0.04, 0.05, 0.03, 6), '#262a3a'],
          [ball(0.37, 0.5, 0.88, 0.27, 0.25, 0.07, 14), '#262a3a'],
          [box(1.1, 0.07, 0.06, -0.1, 0.78, 0.86, 0.02).rotateZ(0.12), '#262a3a']
        ]
      },
      taucher: {
        name: 'Taucherbrille',
        make: () => [
          [box(1.42, 0.72, 0.2, 0, 0.5, 0.8, 0.2), '#ff8a1f'],
          [box(1.18, 0.5, 0.1, 0, 0.5, 0.9, 0.16), '#7fe6ff'],
          [ball(-0.36, 0.62, 0.95, 0.14, 0.06, 0.02, 8), '#ffffff'],
          [cyl(0.09, 0.09, 1.5, 1.08, 0.9, 0.3, 10), '#ffd42e'],
          [cyl(0.1, 0.1, 0.3, 1.08, 1.72, 0.3, 10), '#ff4058'],
          [ring(1, 0.07, 0, 0.5, 0, Math.PI / 2).scale(1.02, 1, 0.82), '#262a3a']
        ]
      },
      hai: {
        name: 'Haikapuze',
        make: () => [
          [
            new T.SphereGeometry(1.06, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.42)
              .scale(1, 1, 0.92)
              .translate(0, 0.28, -0.05),
            '#5b87b8'
          ],
          [new T.ConeGeometry(0.42, 0.85, 4).scale(0.3, 1, 1).rotateX(-0.35).translate(0, 1.55, -0.2), '#48719f'],
          ...[-3, -2, -1, 0, 1, 2, 3].map(i => [
            new T.ConeGeometry(0.11, 0.24, 4)
              .rotateX(Math.PI)
              .translate(i * 0.21, 0.86 - Math.abs(i) * 0.035, 0.84 - Math.abs(i) * 0.07),
            '#ffffff'
          ]),
          ...[-1, 1].flatMap(s => [
            [ball(s * 0.5, 1.12, 0.5, 0.15, 0.15, 0.12, 10), '#ffffff'],
            [ball(s * 0.5, 1.13, 0.6, 0.07, 0.08, 0.05, 8), '#16111c']
          ])
        ]
      },
      horn: {
        name: 'Regenbogenhorn',
        make: () => [
          ...['#ff4058', '#ff9a1f', '#ffe02e', '#4be03a', '#2fa8ff', '#a24bff'].map((c, i) => [
            cyl(0.27 - i * 0.045, 0.31 - i * 0.045, 0.2, 0, 1.05 + i * 0.19, 0.25, 14),
            c
          ]),
          [cone(0.05, 0.16, 0, 2.17, 0.25, 8), '#ffffff'],
          ...[-1, 1].flatMap(s => [
            [cone(0.17, 0.42, s * 0.55, 1.12, 0, 8), '#ffffff'],
            [cone(0.09, 0.26, s * 0.55, 1.1, 0.1, 8), '#ff8ac4']
          ]),
          ...['#ff5cae', '#a24bff', '#2fa8ff', '#4be03a'].map((c, i) => [
            ball(0, 1.12 - i * 0.24, -0.62 - i * 0.12, 0.2, 0.22, 0.2, 10),
            c
          ])
        ]
      },
      fluegel: {
        name: 'Schmetterlingsflügel',
        make: () => [
          ...[-1, 1].flatMap(s => [
            [
              ball(0, 0, 0, 0.62, 0.42, 0.07, 14)
                .rotateZ(s * 0.6)
                .translate(s * 1.25, 0.95, -0.35),
              '#ff8a1f'
            ],
            [
              ball(0, 0, 0, 0.36, 0.22, 0.08, 12)
                .rotateZ(s * 0.6)
                .translate(s * 1.32, 1, -0.32),
              '#ffe14a'
            ],
            [
              ball(0, 0, 0, 0.42, 0.3, 0.07, 14)
                .rotateZ(-s * 0.5)
                .translate(s * 1.12, 0.28, -0.35),
              '#ff5cae'
            ],
            [
              ball(0, 0, 0, 0.2, 0.14, 0.08, 10)
                .rotateZ(-s * 0.5)
                .translate(s * 1.17, 0.26, -0.32),
              '#ffffff'
            ],
            [
              cyl(0.03, 0.03, 0.55, 0, 0, 0, 6)
                .rotateZ(-s * 0.4)
                .translate(s * 0.3, 1.25, 0.2),
              '#2b1c3a'
            ],
            [ball(s * 0.42, 1.54, 0.2, 0.1, 0.1, 0.1, 8), '#ff5cae']
          ])
        ]
      },
      stroh: {
        name: 'Strohhut',
        make: () => [
          [cyl(1.12, 1.16, 0.07, 0, 0.99, 0, 28), '#f0cd70'],
          [ring(1.13, 0.05, 0, 0.99, 0, Math.PI / 2), '#d9ac45'],
          [cyl(0.5, 0.6, 0.5, 0, 1.25, 0, 20), '#f7da8a'],
          [ball(0, 1.5, 0, 0.5, 0.12, 0.5, 18), '#f7da8a'],
          [cyl(0.6, 0.62, 0.14, 0, 1.09, 0, 20), '#ff5a5a'],
          ...[0, 1, 2, 3, 4].map(i => [
            ball(0.4 + Math.cos(i * 1.257) * 0.13, 1.16 + Math.sin(i * 1.257) * 0.13, 0.52, 0.09, 0.09, 0.05, 8),
            '#ffffff'
          ]),
          [ball(0.4, 1.16, 0.56, 0.08, 0.08, 0.05, 8), '#ffd42e']
        ]
      },
      eichel: {
        name: 'Eichelhut',
        make: () => [
          [
            new T.SphereGeometry(0.98, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2)
              .scale(1, 0.72, 0.95)
              .translate(0, 0.85, 0),
            '#8a5428'
          ],
          [ring(0.92, 0.12, 0, 0.88, 0, Math.PI / 2).scale(1, 1, 0.95), '#6e3f1c'],
          ...[0, 1, 2].flatMap(k =>
            Array.from({ length: 12 - k * 3 }, (_, i) => {
              const a = (i / (12 - k * 3)) * Math.PI * 2 + k * 0.3,
                r = 0.88 - k * 0.24;
              return [
                ball(Math.sin(a) * r, 1.1 + k * 0.2, Math.cos(a) * r * 0.95, 0.15, 0.1, 0.15, 6),
                k % 2 ? '#9c6430' : '#a86f38'
              ];
            })
          ),
          [cyl(0.07, 0.1, 0.42, 0.04, 1.72, 0, 8).rotateZ(-0.08), '#5a3417'],
          [ball(0.42, 1.78, 0, 0.3, 0.05, 0.16, 10).rotateZ(0.05), '#e0861f']
        ]
      },
      pudel: {
        name: 'Pudelmütze',
        make: () => [
          [
            new T.SphereGeometry(0.88, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2)
              .scale(1, 0.95, 0.95)
              .translate(0, 0.86, 0),
            '#2f7be8'
          ],
          [ring(0.85, 0.15, 0, 0.92, 0, Math.PI / 2).scale(1, 1, 0.95), '#ffffff'],
          [ring(0.76, 0.07, 0, 1.25, 0, Math.PI / 2).scale(1, 1, 0.95), '#ff4058'],
          [ring(0.6, 0.06, 0, 1.45, 0, Math.PI / 2).scale(1, 1, 0.95), '#ffffff'],
          [ball(0, 1.84, 0, 0.3, 0.28, 0.3, 14), '#ffffff'],
          ...[0, 1, 2, 3, 4].map(i => [
            ball(Math.cos(i * 1.257) * 0.2, 1.88, Math.sin(i * 1.257) * 0.2, 0.15, 0.15, 0.15, 8),
            '#e4eeff'
          ])
        ]
      },
      kuerbiskopf: {
        name: 'Kürbiskopf',
        make: () => [
          ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => [
            ball(Math.sin(i * 0.785) * 0.48, 1.28, Math.cos(i * 0.785) * 0.45, 0.42, 0.46, 0.42, 14),
            i % 2 ? '#ff8a1f' : '#f5760f'
          ]),
          [cyl(0.07, 0.12, 0.32, 0, 1.82, 0, 8).rotateZ(-0.06), '#3f8a3a'],
          [ball(0.3, 1.78, 0.05, 0.2, 0.05, 0.13, 8), '#4fb052'],
          ...[-1, 1].map(s => [new T.ConeGeometry(0.13, 0.2, 3).translate(s * 0.24, 1.42, 0.84), '#2b1040']),
          [box(0.52, 0.1, 0.08, 0, 1.16, 0.86, 0.03), '#2b1040'],
          [box(0.09, 0.08, 0.1, -0.1, 1.19, 0.87, 0.02), '#f5760f'],
          [box(0.09, 0.08, 0.1, 0.12, 1.13, 0.87, 0.02), '#f5760f']
        ]
      },
      geweih: {
        name: 'Rentiergeweih',
        make: () => [
          ...[-1, 1].flatMap(s => [
            [
              cyl(0.07, 0.09, 0.75, 0, 0, 0, 8)
                .rotateZ(-s * 0.45)
                .translate(s * 0.55, 1.25, 0),
              '#8a5a35'
            ],
            [
              cyl(0.05, 0.07, 0.55, 0, 0, 0, 8)
                .rotateZ(s * 0.1)
                .translate(s * 0.7, 1.75, 0),
              '#8a5a35'
            ],
            [
              cyl(0.045, 0.06, 0.42, 0, 0, 0, 8)
                .rotateZ(-s * 1.15)
                .translate(s * 0.86, 1.52, 0),
              '#8a5a35'
            ],
            [
              cyl(0.04, 0.055, 0.32, 0, 0, 0, 8)
                .rotateZ(s * 0.95)
                .translate(s * 0.5, 1.72, 0),
              '#8a5a35'
            ],
            [
              ball(0, 0, 0, 0.3, 0.14, 0.09, 10)
                .rotateZ(-s * 0.35)
                .translate(s * 0.95, 0.88, 0),
              '#b9793f'
            ],
            [
              ball(0, 0, 0, 0.18, 0.08, 0.06, 8)
                .rotateZ(-s * 0.35)
                .translate(s * 0.97, 0.88, 0.06),
              '#ffd3c0'
            ]
          ]),
          [ball(0, 0.42, 0.95, 0.17, 0.16, 0.13, 12), '#ff1f3d'],
          [ball(-0.05, 0.48, 1.06, 0.045, 0.04, 0.02, 6), '#ffffff']
        ]
      },
      schatten: {
        name: 'Schattenkrone',
        make: () => [
          [cyl(0.6, 0.5, 0.26, 0, 1.06, 0, 10), '#1a0c22'],
          ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => {
            const a = i * 0.785;
            return [
              cone(0.12, i % 2 ? 0.5 : 0.95, Math.sin(a) * 0.54, i % 2 ? 1.38 : 1.6, Math.cos(a) * 0.54, 5),
              i % 2 ? '#3a1250' : '#1a0c22'
            ];
          }),
          ...[0, 2, 4, 6].map(i => [
            ball(Math.sin(i * 0.785) * 0.58, 1.1, Math.cos(i * 0.785) * 0.58, 0.1, 0.12, 0.1, 8),
            '#ff1f3d'
          ]),
          [ball(0, 1.75, 0, 0.2, 0.2, 0.2, 12), '#ff1f3d'],
          [new T.TorusGeometry(0.36, 0.035, 6, 26).rotateX(1.2).translate(0, 1.75, 0), '#a21df2'],
          [new T.TorusGeometry(0.36, 0.035, 6, 26).rotateX(1.9).translate(0, 1.75, 0), '#ff7a1f']
        ]
      },
      daemon: {
        name: 'Dämonenhörner',
        make: () => [
          ...[-1, 1].flatMap(s => [
            [ball(s * 0.5, 1, 0.1, 0.22, 0.16, 0.22, 12), '#2a0a12'],
            [
              cyl(0.13, 0.2, 0.5, 0, 0, 0, 10)
                .rotateZ(-s * 0.7)
                .translate(s * 0.68, 1.2, 0.1),
              '#a30d24'
            ],
            [
              cyl(0.07, 0.13, 0.42, 0, 0, 0, 10)
                .rotateZ(-s * 0.1)
                .translate(s * 0.86, 1.55, 0.1),
              '#e0182c'
            ],
            [
              cone(0.07, 0.4, 0, 0, 0, 10)
                .rotateZ(s * 0.5)
                .translate(s * 0.79, 1.92, 0.1),
              '#ffb02e'
            ]
          ]),
          [cone(0.16, 0.5, 0, 1.3, 0.15, 8), '#ff5a1f'],
          [cone(0.09, 0.32, 0, 1.24, 0.24, 8), '#ffd42e'],
          ...[-1, 1].map(s => [
            box(0.42, 0.1, 0.08, 0, 0, 0, 0.03)
              .rotateZ(s * 0.42)
              .translate(s * 0.36, 0.82, 0.88),
            '#2a0a12'
          ])
        ]
      }
    };
    // Seltenheiten und Freischalt-Plan: Spielerlevel, Seltenheit, Preis, Jahreszeit
    static TIERS = ['Normal', 'Rare', 'Epic', 'Legendary', 'Forbidden'];
    static PLAN = {
      laterne: [2, 0, 80],
      hase: [3, 0, 120],
      party: [3, 0, 100],
      feuer: [4, 0, 120],
      schleife: [5, 0, 130],
      zelt: [6, 0, 150],
      ente: [6, 0, 180],
      koch: [7, 0, 160],
      schnee: [8, 1, 260],
      brille: [9, 1, 280],
      katze: [10, 1, 380],
      brunnen: [11, 1, 360],
      kopfhoerer: [12, 1, 340],
      kroete: [13, 1, 420],
      muehle: [14, 1, 480],
      zylinder: [14, 1, 400],
      biene: [15, 2, 650],
      wikinger: [16, 2, 650],
      ufo: [17, 2, 800],
      turm: [18, 2, 850],
      zauber: [19, 2, 750],
      bogen: [20, 3, 1200],
      einhorn: [21, 3, 1400],
      krone: [22, 3, 1500],
      rad: [23, 3, 1600],
      dino: [24, 3, 1500],
      heilig: [26, 3, 1400],
      daemon: [25, 4, 2000],
      weihnacht: [4, 0, 120],
      blumen: [7, 0, 150],
      pilz: [9, 1, 240],
      cowboy: [11, 1, 320],
      pirat: [13, 1, 380],
      taucher: [16, 2, 600],
      hai: [19, 2, 780],
      horn: [25, 3, 1450],
      schatten: [29, 4, 2600],
      drache: [28, 4, 2500],
      loch: [30, 4, 3000],
      // Ware der Jahreszeiten, das vierte Feld sagt wann
      fluegel: [2, 1, 300, 'spring'],
      vogelhaus: [2, 1, 340, 'spring'],
      stroh: [2, 1, 300, 'summer'],
      planschbecken: [2, 1, 340, 'summer'],
      eichel: [2, 1, 300, 'autumn'],
      flugdrachen: [2, 1, 340, 'autumn'],
      pudel: [2, 1, 300, 'winter'],
      schneekugel: [2, 1, 340, 'winter'],
      kuerbiskopf: [2, 2, 450, 'halloween'],
      gruselkuerbis: [2, 2, 500, 'halloween'],
      geweih: [2, 2, 450, 'xmas'],
      geschenke: [2, 2, 500, 'xmas']
    };
    // Ausbauten wirken nur außerhalb der Rätsel
    static UP = {
      schatz: {
        name: 'Schatztruhe',
        cost: [250, 500, 900, 1400, 2000],
        text: n => tr('Jeder Sieg bringt {n} % mehr Münzen.', { n: n * 10 })
      },
      platz: {
        name: 'Bauplätze',
        cost: [300, 700],
        text: n => tr('{n} Plätze für Deko auf jeder Insel.', { n: 4 + n * 2 })
      }
    };

    // später ergänzte Kostüme, die alte Spielstände als neu gezeigt bekommen
    static NEW2 = ['weihnacht', 'blumen', 'pilz', 'cowboy', 'pirat', 'taucher', 'hai', 'horn', 'schatten'];
    static slots(up) {
      return 4 + (up || 0) * 2;
    }
    static geo(k, id) {
      if (k === 'boss') return BossModels.geo(id);
      const key = k + id;
      if (Items.cache[key]) return Items.cache[key];
      const src = { deco: Items.DECO, pet: Items.PET, hat: Items.HAT }[k][id].make();
      if (k === 'hat') return (Items.cache[key] = { body: Shapes.merge(src) });
      return (Items.cache[key] = { ...src, body: Shapes.merge(src.body), spin: src.spin && Shapes.merge(src.spin) });
    }
  }
  // Freischaltung und Preise aus dem Plan eintragen
  for (const list of [Items.DECO, Items.PET, Items.HAT])
    for (const id in list) [list[id].lv, list[id].tier, list[id].cost, list[id].season] = Items.PLAN[id];
  Object.assign(Items.UP.schatz, { lv: 5, tier: 1 });
  Object.assign(Items.UP.platz, { lv: 8, tier: 1 });
  return Items;
})();

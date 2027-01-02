// Deko und Kostüme für die Spielerlevel ab 31. Aufbau der Modelle wie in items.js.
const MoreItems = (() => {
  const T = THREE;
  const cyl = (a, b, h, x, y, z, s = 16) => new T.CylinderGeometry(a, b, h, s).translate(x, y, z);
  const cone = (r, h, x, y, z, s = 16) => new T.ConeGeometry(r, h, s).translate(x, y, z);
  const box = (w, h, d, x, y, z, r = 0.06) =>
    Shapes.rbox(w, h, d, Math.min(r, w / 2.1, h / 2.1, d / 2.1), 1).translate(x, y, z);
  const ball = (...a) => Shapes.ball(...a);
  const ring = (r, t, x, y, z, rx = 0, arc = Math.PI * 2) =>
    new T.TorusGeometry(r, t, 8, 26, arc).rotateX(rx).translate(x, y, z);
  const flat = Math.PI / 2;
  const both = make => [-1, 1].flatMap(make);
  const around = (n, make) => Array.from({ length: n }, (_, i) => make((i / n) * Math.PI * 2, i)).flat();
  // Kuppel, offen nach unten
  const dome = (r, x, y, z, s = 22) =>
    new T.SphereGeometry(r, s, 10, 0, Math.PI * 2, 0, Math.PI / 2).translate(x, y, z);
  const gem = (r, h, x, y, z, tilt = 0) =>
    new T.OctahedronGeometry(1, 0).scale(r, h, r).rotateZ(tilt).translate(x, y, z);

  class MoreItems {
    // Große Hauben sitzen weiter hinten, damit die Augen frei bleiben
    static back(parts) {
      return parts.map(([shape, color]) => [shape.rotateX(-0.34).translate(0, 0.14, 0.08), color]);
    }
    static DECO = {
      trampolin: {
        name: 'Trampolin',
        make: () => ({
          body: [
            ...around(6, a => [[cyl(0.05, 0.05, 0.45, Math.cos(a) * 0.82, 0.22, Math.sin(a) * 0.82, 8), '#5d6a8a']]),
            [ring(0.86, 0.11, 0, 0.46, 0, flat), '#ff4fa3'],
            [cyl(0.78, 0.78, 0.05, 0, 0.45, 0, 26), '#2b3350'],
            [ring(0.4, 0.035, 0, 0.48, 0, flat), '#46d6ff'],
            [cyl(0.14, 0.14, 0.02, 0, 0.485, 0, 18), '#ffd42e']
          ]
        })
      },
      eisstand: {
        name: 'Eisstand',
        make: () => ({
          body: [
            [box(1.25, 0.7, 0.7, 0, 0.45, 0), '#ff9ccb'],
            [box(1.35, 0.1, 0.82, 0, 0.84, 0, 0.04), '#ffffff'],
            ...[-2, -1, 0, 1, 2].map(i => [box(0.12, 0.6, 0.04, i * 0.25, 0.45, 0.35, 0.01), '#ffffff']),
            ...both(s => [
              [cyl(0.035, 0.035, 1, s * 0.56, 1.3, 0, 8), '#fff3dd'],
              [cyl(0.17, 0.17, 0.08, s * 0.42, 0.14, 0.38, 14).rotateX(0), '#5d6a8a']
            ]),
            ...[-3, -2, -1, 0, 1, 2, 3].map(i => [
              box(0.205, 0.12, 0.95, i * 0.2, 1.82 - Math.abs(i) * 0.015, 0, 0.04),
              i % 2 ? '#ff4058' : '#ffffff'
            ]),
            ...[
              ['#ff7fb0', -0.34],
              ['#8be8b0', 0],
              ['#ffe27a', 0.34]
            ].map(([c, x]) => [ball(x, 0.95, 0.1, 0.14, 0.13, 0.14, 12), c]),
            [cone(0.14, 0.34, 0, 2, 0, 12).rotateX(0), '#d99a5b'],
            [ball(0, 2.25, 0, 0.19, 0.17, 0.19, 14), '#ff7fb0'],
            [ball(0.05, 2.42, 0.03, 0.06, 0.06, 0.06, 8), '#ff1f3c']
          ]
        })
      },
      schaukel: {
        name: 'Schaukel',
        make: () => ({
          body: [
            ...both(s =>
              both(z => [
                [
                  cyl(0.06, 0.07, 1.9, 0, 0, 0, 8)
                    .rotateX(z * 0.28)
                    .translate(s * 0.72, 0.92, z * -0.27),
                  '#ff8a1f'
                ]
              ])
            ),
            [cyl(0.07, 0.07, 1.62, 0, 0, 0, 10).rotateZ(flat).translate(0, 1.84, 0), '#ffd42e'],
            ...both(s => [
              [cyl(0.018, 0.018, 1.3, s * 0.3, 1.18, 0, 6), '#5d6a8a'],
              [ball(s * 0.82, 1.84, 0, 0.11, 0.11, 0.11, 10), '#ff4058']
            ]),
            [box(0.78, 0.08, 0.34, 0, 0.52, 0, 0.03), '#2fa8ff']
          ]
        })
      },
      teich: {
        name: 'Seerosenteich',
        make: () => ({
          body: [
            ...around(11, (a, i) => [
              [
                ball(Math.cos(a) * 0.92, 0.1, Math.sin(a) * 0.78, 0.2, 0.14 + (i % 3) * 0.03, 0.18, 9),
                ['#a8b0c4', '#8d93a6', '#c3c9d8'][i % 3]
              ]
            ]),
            [cyl(0.9, 0.9, 0.08, 0, 0.1, 0, 26).scale(1, 1, 0.85), '#2fb8e8'],
            ...[
              [-0.4, 0.15],
              [0.38, -0.25],
              [0.25, 0.4]
            ].flatMap(([x, z], i) => [
              [cyl(0.24, 0.24, 0.03, x, 0.16, z, 16), '#2fae4a'],
              ...(i < 2
                ? around(6, a => [
                    [ball(x + Math.cos(a) * 0.1, 0.24, z + Math.sin(a) * 0.1, 0.08, 0.11, 0.08, 8), '#ff9ccb']
                  ])
                : [
                    [ball(x, 0.27, z, 0.13, 0.1, 0.13, 10), '#4be03a'],
                    ...both(s => [[ball(x + s * 0.07, 0.37, z + 0.04, 0.05, 0.05, 0.05, 8), '#ffffff']])
                  ])
            ]),
            ...[-0.75, -0.62, -0.5].map((x, i) => [cyl(0.025, 0.03, 0.9 + i * 0.16, x, 0.5, -0.5, 6), '#2f8f4a']),
            ...[-0.75, -0.62, -0.5].map((x, i) => [ball(x, 0.95 + i * 0.1, -0.5, 0.06, 0.16, 0.06, 8), '#7a4a2a'])
          ],
          fx: 'water'
        })
      },
      rutsche: {
        name: 'Rutsche',
        make: () => ({
          body: [
            ...both(s => [
              [cyl(0.045, 0.045, 1.5, -0.62, 0.75, s * 0.24, 8), '#2fa8ff'],
              [
                box(1.55, 0.12, 0.07, 0, 0, 0, 0.03)
                  .rotateZ(-0.78)
                  .translate(0.1, 0.82, s * 0.26),
                '#ffb02e'
              ],
              [box(0.45, 0.12, 0.07, 0.8, 0.22, s * 0.26, 0.03), '#ffb02e']
            ]),
            ...[0.3, 0.6, 0.9, 1.2].map(y => [
              cyl(0.03, 0.03, 0.48, 0, 0, 0, 6).rotateX(flat).translate(-0.62, y, 0),
              '#ffffff'
            ]),
            [box(0.42, 0.08, 0.56, -0.55, 1.38, 0, 0.03), '#2fa8ff'],
            [box(1.5, 0.06, 0.48, 0, 0, 0, 0.02).rotateZ(-0.78).translate(0.1, 0.77, 0), '#ff4058'],
            [box(0.5, 0.06, 0.48, 0.82, 0.18, 0, 0.02), '#ff4058'],
            ...both(s => [[cyl(0.03, 0.03, 0.4, -0.38, 1.58, s * 0.24, 6), '#2fa8ff']])
          ]
        })
      },
      huepfburg: {
        name: 'Hüpfburg',
        make: () => ({
          body: [
            [box(1.7, 0.34, 1.3, 0, 0.2, 0, 0.14), '#ff5cae'],
            [box(1.3, 0.1, 0.95, 0, 0.4, 0.08, 0.05), '#ffe14a'],
            [box(1.5, 0.75, 0.24, 0, 0.72, -0.5, 0.1), '#a24bff'],
            ...both(s => [
              [box(0.22, 0.5, 1, s * 0.74, 0.58, 0, 0.1), '#46c4ff'],
              ...[-0.5, 0.5].flatMap(z => [
                [cyl(0.2, 0.23, 1, s * 0.74, 0.72, z, 14), '#ff8a1f'],
                [cone(0.28, 0.46, s * 0.74, 1.44, z, 14), '#ff4058'],
                [ball(s * 0.74, 1.7, z, 0.07, 0.07, 0.07, 8), '#ffe14a']
              ])
            ]),
            ...[-0.3, 0, 0.3].map(x => [box(0.18, 0.2, 0.24, x, 1.15, -0.5, 0.06), '#a24bff'])
          ]
        })
      },
      disco: {
        name: 'Discokugel',
        make: () => ({
          body: [
            [cyl(0.9, 0.95, 0.14, 0, 0.07, 0, 8), '#2b2450'],
            ...around(8, (a, i) => [
              [
                box(0.32, 0.03, 0.32, Math.cos(a) * 0.58, 0.155, Math.sin(a) * 0.58, 0.01),
                ['#ff4fa3', '#46d6ff', '#ffe14a', '#4be03a'][i % 4]
              ]
            ]),
            [box(0.3, 0.03, 0.3, 0, 0.155, 0, 0.01), '#ffffff'],
            [cyl(0.05, 0.05, 2.1, -0.72, 1.1, -0.5, 8), '#8d93a6'],
            [cyl(0.04, 0.04, 0.95, 0, 0, 0, 8).rotateZ(flat).rotateY(-0.6).translate(-0.36, 2.12, -0.25), '#8d93a6'],
            [cyl(0.02, 0.02, 0.25, 0, 2, 0, 6), '#8d93a6']
          ],
          spin: [
            [ball(0, 0, 0, 0.42, 0.42, 0.42, 20), '#b9c6e8'],
            ...[-0.28, -0.14, 0, 0.14, 0.28].flatMap((y, k) =>
              around(10, (a, i) => {
                const r = Math.sqrt(0.43 * 0.43 - y * y);
                return [
                  [
                    box(0.1, 0.09, 0.04, 0, 0, r, 0.01)
                      .rotateY(a + k * 0.3)
                      .translate(0, y, 0),
                    (i + k) % 3 ? '#ffffff' : ['#ff9ccb', '#8fe4ff', '#ffe98a'][k % 3]
                  ]
                ];
              })
            )
          ],
          at: [0, 1.5, 0],
          axis: 'y',
          speed: 1.2
        })
      },
      pyramide: {
        name: 'Goldpyramide',
        make: () => ({
          body: [
            ...[0, 1, 2, 3].map(i => [
              box(1.7 - i * 0.4, 0.34, 1.5 - i * 0.35, 0, 0.17 + i * 0.33, 0, 0.03),
              i % 2 ? '#ffd36b' : '#f2b53a'
            ]),
            [new T.ConeGeometry(0.3, 0.45, 4).rotateY(flat / 2).translate(0, 1.55, 0), '#ffe98a'],
            [box(0.34, 0.5, 0.1, 0, 0.25, 0.74, 0.02), '#5a3420'],
            [box(0.5, 0.1, 0.14, 0, 0.54, 0.74, 0.03), '#2fa8ff'],
            [ball(0, 0.98, 0.45, 0.13, 0.09, 0.05, 10), '#ffffff'],
            [ball(0, 0.98, 0.49, 0.06, 0.07, 0.04, 8), '#1a73c8']
          ]
        })
      },
      vulkan: {
        name: 'Mini-Vulkan',
        make: () => ({
          body: [
            [cyl(0.34, 0.98, 1.1, 0, 0.55, 0, 11), '#6a4038'],
            [cyl(0.38, 0.5, 0.2, 0, 1.06, 0, 11), '#52302c'],
            [cyl(0.29, 0.29, 0.05, 0, 1.16, 0, 14), '#ffb02e'],
            ...[
              [0.15, 0.95, 0.42, 0.1, 0.34],
              [0.24, 0.6, 0.66, 0.11, 0.26],
              [-0.36, 0.86, 0.34, 0.09, 0.3],
              [-0.5, 0.52, 0.52, 0.1, 0.22],
              [0.5, 0.75, 0.12, 0.09, 0.3]
            ].map(([x, y, z, r, h]) => [ball(x, y, z, r, h, 0.12, 9), '#ff5a1f']),
            ...around(7, (a, i) => [
              [ball(Math.cos(a) * 1, 0.1, Math.sin(a) * 1, 0.16, 0.13, 0.16, 8), i % 2 ? '#3f2a2c' : '#4fb52e']
            ])
          ],
          fx: 'fire'
        })
      },
      rakete: {
        name: 'Rakete',
        make: () => ({
          body: [
            [cyl(0.62, 0.72, 0.1, 0, 0.05, 0, 18), '#5d6a8a'],
            [cyl(0.33, 0.28, 1, 0, 0.9, 0, 18), '#ffffff'],
            [cyl(0.335, 0.335, 0.14, 0, 1.22, 0, 18), '#ff4058'],
            [cone(0.33, 0.56, 0, 1.68, 0, 18), '#ff4058'],
            [cyl(0.2, 0.3, 0.2, 0, 0.3, 0, 14), '#3b3f55'],
            [ball(0, 0.94, 0.29, 0.16, 0.16, 0.07, 14), '#46d6ff'],
            [ring(0.17, 0.035, 0, 0.94, 0.31), '#ffd42e'],
            ...around(3, a => [
              [box(0.08, 0.6, 0.4, 0, 0.42, 0.4, 0.03).rotateY(a), '#ff4058'],
              [ball(0, 0.16, 0.56, 0.08, 0.1, 0.1, 8).rotateY(a), '#ffd42e']
            ])
          ]
        })
      },
      kristallturm: {
        name: 'Kristallturm',
        make: () => ({
          body: [
            [cyl(0.78, 0.9, 0.22, 0, 0.11, 0, 8), '#5b4a8a'],
            [gem(0.26, 0.75, 0.48, 0.62, 0.2, -0.3), '#ff7fd0'],
            [gem(0.24, 0.65, -0.5, 0.55, 0.16, 0.34), '#46d6ff'],
            [gem(0.2, 0.5, 0.1, 0.45, 0.52, -0.08), '#b98aff'],
            [gem(0.3, 0.9, 0, 0.8, -0.25), '#a24bff']
          ],
          spin: [
            [gem(0.34, 0.5, 0, 0, 0), '#e8fbff'],
            ...around(4, (a, i) => [
              [
                gem(0.1, 0.16, Math.cos(a) * 0.72, 0, Math.sin(a) * 0.72),
                ['#ff7fd0', '#46d6ff', '#ffe14a', '#8be85f'][i]
              ]
            ])
          ],
          at: [0, 1.95, 0],
          axis: 'y',
          speed: 1.1
        })
      },
      sternentor: {
        name: 'Sternentor',
        make: () => ({
          body: [
            [box(1.3, 0.2, 0.7, 0, 0.1, 0, 0.05), '#3a2a66'],
            [box(0.9, 0.16, 0.6, 0, 0.26, 0, 0.05), '#4d3a86'],
            [ring(0.78, 0.15, 0, 1.16, 0), '#2b1d55'],
            [ring(0.78, 0.06, 0, 1.16, 0.12), '#ffd42e'],
            ...around(8, (a, i) => [
              [gem(0.09, 0.14, Math.cos(a) * 0.8, 1.16 + Math.sin(a) * 0.8, 0.17), i % 2 ? '#ff4fa3' : '#46f0ff']
            ])
          ],
          spin: [
            [cyl(0.66, 0.66, 0.05, 0, 0, 0, 30).rotateX(flat), '#3d1fb8'],
            ...around(18, (a, i) => {
              const r = 0.1 + (i % 6) * 0.095;
              return [
                [
                  ball(
                    Math.cos((i % 6) * 0.75 + Math.floor(i / 6) * 2.094) * r,
                    Math.sin((i % 6) * 0.75 + Math.floor(i / 6) * 2.094) * r,
                    0.04,
                    0.1 - (i % 6) * 0.008,
                    0.1 - (i % 6) * 0.008,
                    0.03,
                    8
                  ),
                  ['#ffffff', '#8fe4ff', '#c79bff'][Math.floor((i % 6) / 2)]
                ]
              ];
            })
          ],
          at: [0, 1.16, 0],
          axis: 'z',
          speed: 1.8,
          fx: 'dark'
        })
      }
    };
    static HAT = {
      propeller: {
        name: 'Propellermütze',
        make: () => [
          ...[0, 1, 2, 3, 4, 5].map(i => [
            new T.SphereGeometry(0.66, 6, 9, (i * Math.PI) / 3, Math.PI / 3, 0, flat)
              .scale(1, 0.8, 1)
              .translate(0, 0.93, 0),
            ['#ff4058', '#ffe14a', '#2fa8ff'][i % 3]
          ]),
          [ball(0, 0.96, 0.6, 0.42, 0.06, 0.3, 12), '#ff4058'],
          [cyl(0.04, 0.04, 0.24, 0, 1.55, 0, 8), '#5d6a8a'],
          ...both(s => [[ball(s * 0.34, 1.68, 0, 0.34, 0.04, 0.12, 12), s > 0 ? '#4be03a' : '#ff8a1f']]),
          [ball(0, 1.69, 0, 0.08, 0.08, 0.08, 8), '#ffffff']
        ]
      },
      sombrero: {
        name: 'Sombrero',
        make: () => [
          [cyl(1.25, 1.1, 0.1, 0, 1, 0, 28), '#ffc44a'],
          [ring(1.22, 0.09, 0, 1.08, 0, flat), '#ff4058'],
          [cyl(0.3, 0.55, 0.75, 0, 1.4, 0, 18), '#ffc44a'],
          [ball(0, 1.77, 0, 0.3, 0.12, 0.3, 14), '#ffc44a'],
          [ring(0.53, 0.07, 0, 1.15, 0, flat), '#2fae4a'],
          [ring(0.44, 0.05, 0, 1.4, 0, flat), '#ff4058'],
          ...around(12, (a, i) => [
            [ball(Math.cos(a) * 1.25, 0.94, Math.sin(a) * 1.25, 0.08, 0.1, 0.08, 7), i % 2 ? '#2fae4a' : '#ffffff']
          ])
        ]
      },
      detektiv: {
        name: 'Detektivmütze',
        make: () => [
          [dome(0.66, 0, 0.92, 0).scale(1, 1, 0.95), '#a9805a'],
          ...[-0.35, 0, 0.35].map(x => [
            new T.TorusGeometry(Math.sqrt(0.45 - x * x), 0.025, 6, 20, Math.PI).rotateY(flat).translate(x, 0.92, 0),
            '#6e4a2c'
          ]),
          [ball(0, 0.95, 0.66, 0.44, 0.06, 0.34, 14), '#8f6843'],
          [ball(0, 0.95, -0.66, 0.44, 0.06, 0.34, 14), '#8f6843'],
          ...both(s => [[ball(s * 0.12, 1.62, 0, 0.13, 0.08, 0.08, 10), '#6e4a2c']]),
          // Lupe
          [ring(0.3, 0.06, 0.36, 0.5, 0.98), '#ffd42e'],
          [cyl(0.05, 0.05, 0.4, 0, 0, 0, 8).rotateZ(0.6).translate(0.62, 0.12, 1), '#6e4a2c']
        ]
      },
      clown: {
        name: 'Clownsperücke',
        make: () => [
          ...both(s => [
            [ball(s * 0.72, 1, -0.05, 0.4, 0.4, 0.4, 14), '#ff4fa3'],
            [ball(s * 0.95, 0.62, -0.05, 0.32, 0.32, 0.32, 14), '#46c4ff'],
            [ball(s * 0.38, 1.28, -0.1, 0.36, 0.34, 0.36, 14), '#4be03a']
          ]),
          [ball(0, 1.36, -0.1, 0.32, 0.3, 0.34, 14), '#ffe14a'],
          [cone(0.24, 0.5, 0.1, 1.82, 0, 14), '#a24bff'],
          [ball(0.1, 2.1, 0, 0.09, 0.09, 0.09, 8), '#ffffff'],
          [ball(0, 0.36, 1, 0.19, 0.18, 0.16, 14), '#ff1f3c'],
          [ball(-0.06, 0.43, 1.13, 0.05, 0.04, 0.03, 6), '#ffffff']
        ]
      },
      ananas: {
        name: 'Ananashut',
        make: () => [
          [ball(0, 1.28, 0, 0.55, 0.52, 0.55, 18), '#ffc21a'],
          ...[0.98, 1.2, 1.42, 1.6].flatMap((y, k) =>
            around(9, a => {
              const r = 0.55 * Math.sqrt(1 - ((y - 1.28) / 0.52) ** 2);
              return [
                [ball(Math.cos(a + k * 0.35) * r, y, Math.sin(a + k * 0.35) * r, 0.06, 0.06, 0.06, 6), '#e0861a']
              ];
            })
          ),
          ...around(6, a => [
            [cone(0.13, 0.55, 0, 0.27, 0, 6).rotateX(0.55).rotateY(a).translate(0, 1.72, 0), '#2fae4a']
          ]),
          [cone(0.13, 0.7, 0, 2.08, 0, 6), '#4fd66f']
        ]
      },
      popcorn: {
        name: 'Popcorneimer',
        make: () => [
          [cyl(0.62, 0.46, 0.7, 0, 1.24, 0, 20), '#ffffff'],
          ...around(8, a => [
            [box(0.16, 0.7, 0.05, 0, 0, 0.56, 0.01).rotateX(-0.22).rotateY(a).translate(0, 1.24, 0), '#ff4058']
          ]),
          ...around(8, (a, i) => [
            [ball(Math.cos(a) * 0.42, 1.66, Math.sin(a) * 0.42, 0.2, 0.18, 0.2, 9), i % 2 ? '#fff3c4' : '#ffe27a']
          ]),
          ...around(4, (a, i) => [
            [ball(Math.cos(a) * 0.2, 1.84, Math.sin(a) * 0.2, 0.19, 0.18, 0.19, 9), i % 2 ? '#fff3c4' : '#ffe27a']
          ]),
          [ball(0.66, 1.78, 0.2, 0.13, 0.12, 0.13, 8), '#fff3c4']
        ]
      },
      ritter: {
        name: 'Ritterhelm',
        make: () =>
          MoreItems.back([
            [dome(0.98, 0, 0.5, 0, 24).scale(1, 1, 0.92), '#b6c2da'],
            [ring(0.97, 0.08, 0, 0.66, -0.02, flat), '#8c99b5'],
            [box(0.12, 0.9, 0.12, 0, 1.02, 0.82, 0.04).rotateX(-0.25).translate(0, 0.02, 0.28), '#ffc81a'],
            ...both(s => [
              [
                cyl(0.14, 0.14, 0.12, 0, 0, 0, 12)
                  .rotateZ(flat)
                  .translate(s * 0.98, 0.72, 0),
                '#ffc81a'
              ]
            ]),
            ...[0, 1, 2, 3, 4].map(i => [
              ball(0, 1.62 - i * 0.08 + Math.sin(i) * 0.06, 0.1 - i * 0.27, 0.16, 0.26, 0.22, 10),
              i % 2 ? '#ff4058' : '#e0182c'
            ])
          ])
      },
      pharao: {
        name: 'Pharaonenkrone',
        make: () =>
          MoreItems.back([
            [dome(0.99, 0, 0.52, -0.06, 24).scale(1, 0.98, 1), '#ffc81a'],
            ...[0.72, 0.95, 1.18, 1.36].map(y => [
              ring(Math.sqrt(Math.max(0.05, 0.98 - (y - 0.52) ** 2)), 0.05, 0, y, -0.06, flat),
              '#1f5fd8'
            ]),
            ...both(s =>
              [0, 1, 2, 3].map(i => [
                box(0.3, 0.19, 0.3, s * (1 + i * 0.03), 0.44 - i * 0.18, 0.1, 0.05),
                i % 2 ? '#ffc81a' : '#1f5fd8'
              ])
            ),
            [cyl(0.07, 0.09, 0.4, 0, 1.3, 0.74, 8), '#2fae4a'],
            [ball(0, 1.54, 0.8, 0.14, 0.13, 0.12, 10), '#2fae4a'],
            ...both(s => [[ball(s * 0.06, 1.57, 0.9, 0.03, 0.03, 0.02, 6), '#ff1f3c']])
          ])
      },
      oktopus: {
        name: 'Oktopus',
        make: () => [
          [ball(0, 1.42, 0, 0.5, 0.48, 0.48, 18), '#ff6a3d'],
          ...around(7, a => [
            [ball(Math.cos(a) * 0.55, 1.02, Math.sin(a) * 0.55, 0.19, 0.14, 0.19, 9), '#ff6a3d'],
            [ball(Math.cos(a) * 0.82, 0.88, Math.sin(a) * 0.82, 0.16, 0.14, 0.16, 9), '#ff6a3d'],
            [ball(Math.cos(a) * 1, 0.72, Math.sin(a) * 1, 0.12, 0.16, 0.12, 9), '#ffb08a']
          ]),
          ...both(s => [
            [ball(s * 0.19, 1.48, 0.42, 0.13, 0.15, 0.08, 12), '#ffffff'],
            [ball(s * 0.17, 1.46, 0.5, 0.06, 0.08, 0.03, 8), '#16111c'],
            [ball(s * 0.33, 1.3, 0.38, 0.07, 0.04, 0.04, 8), '#ff9db8']
          ]),
          [ball(0, 1.3, 0.47, 0.05, 0.05, 0.03, 8), '#7a1f12']
        ]
      },
      angler: {
        name: 'Anglerlaterne',
        make: () => [
          [ball(0, 1, 0, 0.5, 0.16, 0.5, 16), '#2b4a8a'],
          ...[0, 1, 2, 3, 4, 5, 6].map(i => {
            const a = (i / 6) * 2.2;
            return [ball(0, 1.05 + Math.sin(a) * 0.62, 0.55 - Math.cos(a) * 0.55, 0.07, 0.09, 0.09, 8), '#2b4a8a'];
          }),
          [ball(0, 1.36, 1.05, 0.24, 0.24, 0.24, 16), '#fff27a'],
          [ball(0, 1.58, 0.98, 0.1, 0.06, 0.1, 10), '#2b4a8a'],
          ...both(s => [
            [ball(s * 0.99, 0.45, -0.05, 0.08, 0.3, 0.26, 10), '#46d6ff'],
            [ball(s * 1.08, 0.45, -0.12, 0.05, 0.2, 0.3, 10), '#2b4a8a']
          ])
        ]
      },
      drachenkopf: {
        name: 'Drachenkapuze',
        make: () =>
          MoreItems.back([
            [dome(1.01, 0, 0.42, -0.08, 24), '#2fb56a'],
            [ball(0, 1.18, 0.66, 0.4, 0.2, 0.34, 16), '#45cf80'],
            ...both(s => [
              [ball(s * 0.13, 1.28, 0.95, 0.05, 0.04, 0.04, 8), '#14603a'],
              [ball(s * 0.42, 1.36, 0.36, 0.17, 0.19, 0.16, 12), '#ffe14a'],
              [ball(s * 0.42, 1.36, 0.5, 0.05, 0.14, 0.05, 8), '#16111c'],
              [
                cone(0.13, 0.6, 0, 0.3, 0, 10)
                  .rotateX(-0.5)
                  .rotateZ(-s * 0.35)
                  .translate(s * 0.5, 1.28, -0.2),
                '#fff3dd'
              ],
              [
                cone(0.07, 0.17, 0, 0, 0, 8)
                  .rotateX(Math.PI)
                  .translate(s * 0.24, 0.95, 0.86),
                '#ffffff'
              ]
            ]),
            ...[0, 1, 2, 3].map(i => [
              cone(0.14, 0.34, 0, 0.17, 0, 8)
                .rotateX(-i * 0.45)
                .translate(0, 1.42 - i * i * 0.09, 0 - i * 0.3),
              '#ff8a1f'
            ])
          ])
      },
      eiskrone: {
        name: 'Eiskrone',
        make: () => [
          [ring(0.62, 0.09, 0, 1, 0, flat), '#c9f0ff'],
          ...around(9, (a, i) => [
            [
              gem(0.13, i % 3 ? 0.34 : 0.6, 0, i % 3 ? 0.3 : 0.5, 0)
                .rotateX(0.18)
                .rotateY(-a + flat)
                .translate(Math.cos(a) * 0.6, 1, Math.sin(a) * 0.6),
              ['#8fe4ff', '#e8fbff', '#5cc2ff'][i % 3]
            ]
          ]),
          [gem(0.15, 0.2, 0, 1.06, 0.7), '#3b6cff']
        ]
      },
      planeten: {
        name: 'Planetenbahn',
        make: () => [
          [ring(1.1, 0.03, 0, 0, 0, flat).rotateZ(0.2).translate(0, 1.5, 0), '#c79bff'],
          [ring(0.78, 0.03, 0, 0, 0, flat).rotateZ(-0.16).translate(0, 1.5, 0), '#8fe4ff'],
          [ball(0, 1.5, 0, 0.28, 0.28, 0.28, 18), '#ffd42e'],
          ...around(8, a => [[cone(0.07, 0.17, 0, 0.34, 0, 6).rotateZ(a).translate(0, 1.5, 0), '#ff9a1f']]),
          [ball(1.06, 1.72, 0.2, 0.19, 0.19, 0.19, 14), '#2fa8ff'],
          [ball(1.06, 1.8, 0.32, 0.1, 0.07, 0.08, 8), '#4be03a'],
          [ball(-0.9, 1.33, 0.6, 0.16, 0.16, 0.16, 14), '#ff5a3d'],
          [ball(0.3, 1.46, 0.74, 0.11, 0.11, 0.11, 12), '#ff7fd0'],
          [ball(-0.6, 1.6, -0.5, 0.2, 0.2, 0.2, 14), '#ffb870'],
          [ring(0.3, 0.035, 0, 0, 0, flat - 0.3).translate(-0.6, 1.6, -0.5), '#fff3dd']
        ]
      },
      prismakrone: {
        name: 'Prismakrone',
        make: () => [
          [cyl(0.64, 0.56, 0.26, 0, 1.04, 0, 9), '#2b1d55'],
          [ring(0.63, 0.06, 0, 1.17, 0, flat), '#ffd42e'],
          [ring(0.57, 0.06, 0, 0.92, 0, flat), '#ffd42e'],
          ...around(7, (a, i) => [
            [
              gem(0.16, 0.46 + (i % 2) * 0.2, 0, 0.4, 0)
                .rotateX(0.24)
                .rotateY(-a + flat)
                .translate(Math.cos(a) * 0.56, 1.12, Math.sin(a) * 0.56),
              ['#ff4058', '#ff9a1f', '#ffe14a', '#4be03a', '#46d6ff', '#3b6cff', '#c05bff'][i]
            ]
          ]),
          [gem(0.24, 0.34, 0, 2.02, 0), '#ffffff'],
          [gem(0.12, 0.15, 0, 1.05, 0.66), '#ff4fa3'],
          ...both(s =>
            [0, 1, 2].map(i => [
              gem(0.13 - i * 0.02, 0.42 - i * 0.08, 0, 0, 0)
                .rotateZ(-s * (0.75 + i * 0.35))
                .translate(s * (1.2 - i * 0.03), 0.55 - i * 0.25, -0.25),
              ['#ff9ae0', '#9adfff', '#d0b0ff'][i]
            ])
          )
        ]
      }
    };
    // Spielerlevel, Seltenheit, Preis
    static PLAN = {
      trampolin: [31, 0, 450],
      igel: [32, 1, 500],
      propeller: [33, 1, 500],
      eisstand: [34, 1, 550],
      fuchs: [35, 1, 600],
      sombrero: [36, 1, 550],
      schaukel: [37, 1, 650],
      panda: [38, 1, 700],
      detektiv: [39, 1, 650],
      teich: [40, 2, 750],
      pinguin: [41, 2, 750],
      ananas: [42, 1, 700],
      rutsche: [43, 2, 800],
      clown: [44, 2, 750],
      axolotl: [45, 2, 900],
      huepfburg: [46, 2, 1000],
      popcorn: [47, 2, 800],
      flamingo: [48, 2, 1000],
      disco: [49, 2, 1100],
      ritter: [50, 2, 1000],
      eule: [51, 2, 1050],
      pyramide: [52, 3, 1300],
      oktopus: [53, 2, 1050],
      pharao: [54, 3, 1300],
      robo: [55, 3, 1350],
      vulkan: [56, 3, 1400],
      angler: [57, 3, 1300],
      drachenkopf: [58, 3, 1400],
      rakete: [59, 3, 1650],
      phoenix: [60, 3, 1800],
      eiskrone: [62, 3, 1700],
      kristallturm: [64, 3, 1950],
      planeten: [66, 4, 2250],
      wal: [68, 4, 2400],
      sternentor: [70, 4, 2600],
      prismakrone: [72, 4, 3000]
    };
  }
  return MoreItems;
})();

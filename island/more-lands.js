// Die Inseln 7 bis 15: Farben, Gewächse und wie sich ihre Bilder bewegen. flora nennt das Gewächs in MoreLands.PLANTS.
const MoreLands = (() => {
  const T = THREE;
  const ball = (...a) => Shapes.ball(...a);
  const cyl = (a, b, h, x, y, z, s = 8) => new T.CylinderGeometry(a, b, h, s).translate(x, y, z);
  const cone = (r, h, x, y, z, s = 10) => new T.ConeGeometry(r, h, s).translate(x, y, z);
  const box = (w, h, d, x, y, z) => new T.BoxGeometry(w, h, d).translate(x, y, z);
  const gem = (r, h, x, y, z, tilt = 0) =>
    new T.OctahedronGeometry(1, 0).scale(r, h, r).rotateZ(tilt).translate(x, y, z);

  class MoreLands {
    // prettier-ignore
    static LIST = [
      { name: 'Lianendschungel', flora: 'jungle', sky: ['#1fb58a', '#f4ffb8'], sea: '#1a9c8c', top: '#4cc23f', edge: '#2f9437', soil: '#7a5232', tree: ['#178a45', '#6be04a'], extra: '#ff5a8a', light: 1 },
      { name: 'Ritterburg', flora: 'castle', sky: ['#6fa8ff', '#ffe3b8'], sea: '#3f86d6', top: '#9ed45a', edge: '#6fa53c', soil: '#8a8f9f', tree: ['#aab2c6', '#ff4058'], extra: '#ffd42e', light: 1 },
      { name: 'Wüstensand', flora: 'desert', sky: ['#ff9a4a', '#ffe9b0'], sea: '#2fa9c9', top: '#ffd06a', edge: '#eaa843', soil: '#c9793c', tree: ['#2f9e57', '#ff6fae'], extra: '#ff7a3d', light: 1.02 },
      { name: 'Tiefsee', flora: 'deep', sky: ['#062a5c', '#1c8fc0'], sea: '#0b4f8a', top: '#4fb3b0', edge: '#338e98', soil: '#2a5f80', tree: ['#ff6f91', '#ffb35c'], extra: '#8ff5e0', light: 0.88 },
      { name: 'Wolkenreich', flora: 'cloud', sky: ['#58b6ff', '#ffe6f6'], sea: '#c9ecff', top: '#ffffff', edge: '#e1eeff', soil: '#b9d2f5', tree: ['#ffb3da', '#ffe98a'], extra: '#8fd0ff', light: 1.02 },
      { name: 'Glibberstadt', flora: 'city', sky: ['#2b1b6b', '#ff7fb8'], sea: '#33308f', top: '#8f9ab8', edge: '#6c7696', soil: '#4b5375', tree: ['#3a4470', '#ffe27a'], extra: '#46f0ff', light: 0.9 },
      { name: 'Dinotal', flora: 'dino', sky: ['#ff8a5c', '#ffe7a0'], sea: '#2f9fb0', top: '#a6cf4b', edge: '#7ba436', soil: '#8f4f34', tree: ['#2f8f4a', '#a7e05a'], extra: '#fff3dd', light: 0.98 },
      { name: 'Jahrmarkt', flora: 'fair', sky: ['#ff6fb5', '#fff0a8'], sea: '#3fc4e8', top: '#8be86a', edge: '#5cc04a', soil: '#d9744a', tree: ['#ff4058', '#ffffff'], extra: '#ffe14a', light: 1 },
      { name: 'Kristallreich', flora: 'crystal', sky: ['#2a0f5e', '#c77dff'], sea: '#4a22a8', top: '#d7c2ff', edge: '#a98ae8', soil: '#6a4bb8', tree: ['#46e0ff', '#ff7fd0'], extra: '#ffffff', light: 0.92 }
    ];
    // Je Insel ein Gewächs aus Teilen [Form, Farbe]. a und b sind die Farben tree der Insel
    static PLANTS = {
      jungle: (a, b) => [
        [cyl(0.13, 0.2, 1.3, 0, 0.65, 0), '#7a4a2a'],
        ...[0, 1, 2, 3, 4, 5, 6].map(i => [
          ball(0.5, 0, 0, 0.55, 0.07, 0.24, 10)
            .rotateZ(i % 2 ? -0.5 : 0.1)
            .rotateY(i * 0.9)
            .translate(0, 1.35, 0),
          i % 2 ? a : b
        ]),
        [cyl(0.025, 0.025, 0.8, 0.5, 0.95, 0.15, 5), a],
        [ball(0.5, 0.55, 0.15, 0.1, 0.1, 0.1, 8), '#ff5a8a'],
        [ball(0, 1.45, 0, 0.16, 0.16, 0.16, 8), '#ffe14a']
      ],
      castle: (a, b) => [
        [cyl(0.42, 0.5, 1.2, 0, 0.6, 0, 12), a],
        [cyl(0.52, 0.46, 0.22, 0, 1.28, 0, 12), '#c9d0e0'],
        ...[0, 1, 2, 3, 4, 5].map(i => [
          box(0.17, 0.18, 0.17, Math.cos(i * 1.047) * 0.44, 1.47, Math.sin(i * 1.047) * 0.44),
          '#c9d0e0'
        ]),
        [box(0.16, 0.34, 0.1, 0, 0.72, 0.44), '#3a4058'],
        [cyl(0.03, 0.03, 0.8, 0, 1.75, 0, 6), '#6e4a2c'],
        [box(0.4, 0.24, 0.03, 0.2, 2, 0), b]
      ],
      desert: (a, b) => [
        [ball(0, 0.75, 0, 0.28, 0.78, 0.28, 12), a],
        [ball(0.42, 0.78, 0, 0.24, 0.12, 0.13, 10), a],
        [ball(0.6, 1, 0, 0.13, 0.32, 0.13, 10), a],
        [ball(-0.4, 0.6, 0, 0.22, 0.11, 0.12, 10), a],
        [ball(-0.55, 0.82, 0, 0.12, 0.3, 0.12, 10), a],
        [ball(0, 1.55, 0, 0.13, 0.1, 0.13, 8), b],
        [ball(0.6, 1.33, 0, 0.09, 0.07, 0.09, 8), b],
        [ball(0.35, 0.08, 0.35, 0.2, 0.13, 0.17, 7), '#c98a52']
      ],
      deep: (a, b) => [
        [cyl(0.12, 0.17, 0.8, 0, 0.4, 0), a],
        ...[
          [0.34, 0.95, 0.62],
          [-0.34, 1.05, -0.62],
          [0, 1.3, 0]
        ].map(([x, y, t], i) => [
          cyl(0.09, 0.11, 0.85, 0, 0, 0)
            .rotateZ(-t)
            .translate(x * 0.8, y, 0),
          i === 1 ? b : a
        ]),
        ...[
          [0.58, 1.32],
          [-0.58, 1.42],
          [0, 1.75]
        ].map(([x, y]) => [ball(x, y, 0, 0.17, 0.15, 0.17, 10), '#ffd9e6']),
        [ball(0.45, 0.16, 0.25, 0.22, 0.18, 0.2, 10), b]
      ],
      cloud: (a, b) => [
        [cyl(0.07, 0.07, 1, 0, 0.5, 0), '#ffffff'],
        [ball(0, 1.15, 0, 0.5, 0.34, 0.4, 14), '#ffffff'],
        [ball(0.42, 1.08, 0, 0.32, 0.24, 0.3, 12), a],
        [ball(-0.42, 1.08, 0, 0.32, 0.24, 0.3, 12), a],
        [ball(0.08, 1.45, 0, 0.32, 0.26, 0.3, 12), '#ffffff'],
        [gem(0.14, 0.2, 0.05, 1.82, 0), b]
      ],
      city: (a, b) => [
        [box(0.72, 1.75, 0.6, 0, 0.87, 0), a],
        [box(0.5, 0.28, 0.42, 0, 1.86, 0), '#55608f'],
        ...[0.35, 0.7, 1.05, 1.4].flatMap((y, k) =>
          [-0.2, 0.05, 0.3].map((x, i) => [box(0.13, 0.17, 0.03, x - 0.05, y, 0.31), (k + i) % 3 === 1 ? '#46f0ff' : b])
        ),
        [cyl(0.02, 0.02, 0.45, 0, 2.2, 0, 5), '#c9d0e0'],
        [ball(0, 2.45, 0, 0.06, 0.06, 0.06, 6), '#ff4058']
      ],
      dino: (a, b) => [
        ...[0, 1, 2, 3].map(i => [
          cyl(0.15 - i * 0.012, 0.19 - i * 0.012, 0.3, i * 0.05, 0.16 + i * 0.28, 0),
          i % 2 ? '#a0683c' : '#8a5530'
        ]),
        ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => [
          ball(0.42, 0, 0, 0.46, 0.05, 0.12, 8)
            .rotateZ(i % 2 ? -0.35 : 0.35)
            .rotateY(i * 0.785)
            .translate(0.16, 1.25, 0),
          i % 2 ? a : b
        ]),
        [ball(0.55, 0.16, 0.3, 0.17, 0.21, 0.17, 10), '#fff3dd'],
        [ball(0.52, 0.25, 0.43, 0.05, 0.05, 0.04, 6), '#4fb0a0']
      ],
      fair: (a, b) => [
        [cyl(0.05, 0.05, 1.5, 0, 0.75, 0), '#ffffff'],
        ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => [
          new T.ConeGeometry(0.85, 0.5, 3, 1, false, (i * Math.PI) / 4, Math.PI / 4).translate(0, 1.55, 0),
          i % 2 ? a : b
        ]),
        [ball(0, 1.85, 0, 0.09, 0.09, 0.09, 8), '#ffe14a'],
        ...[
          [0.42, 1.2, '#46c4ff'],
          [0.58, 0.98, '#ffe14a'],
          [0.3, 0.92, '#ff5cae']
        ].map(([x, y, c]) => [ball(x, y, 0.3, 0.16, 0.19, 0.16, 10), c]),
        [cyl(0.34, 0.38, 0.22, 0, 0.11, 0, 12), '#a24bff']
      ],
      crystal: (a, b) => [
        [gem(0.34, 1, 0, 0.95, 0), a],
        [gem(0.24, 0.66, 0.42, 0.55, 0.1, -0.4), b],
        [gem(0.22, 0.58, -0.4, 0.5, 0.12, 0.42), '#ffffff'],
        [gem(0.18, 0.42, 0.08, 0.36, 0.42, -0.1), '#ffe14a']
      ]
    };
    // Höhe der Spitze und Stellen für Kugeln, wie Scenery.TREES
    static TREES = {
      jungle: [
        1.7,
        [
          [-0.6, 1.15, 0.35],
          [0.1, 1.15, 0.7],
          [0.75, 1.2, 0.3],
          [-0.2, 1.2, 0.55]
        ]
      ],
      castle: [
        2.2,
        [
          [-0.3, 1.2, 0.48],
          [0.3, 1.2, 0.48],
          [0, 1.2, 0.56],
          [-0.25, 0.4, 0.45],
          [0.3, 0.35, 0.45]
        ]
      ],
      desert: [
        1.7,
        [
          [0, 1.1, 0.28],
          [0.58, 1, 0.16],
          [-0.52, 0.85, 0.15],
          [0.05, 0.5, 0.3]
        ]
      ],
      deep: [
        1.9,
        [
          [0.55, 1.2, 0.17],
          [-0.55, 1.3, 0.17],
          [0, 1.6, 0.17],
          [0, 0.6, 0.18]
        ]
      ],
      cloud: [
        1.95,
        [
          [-0.5, 0.95, 0.25],
          [0, 1, 0.4],
          [0.5, 0.95, 0.25],
          [0.1, 1.45, 0.3]
        ]
      ],
      city: [
        2.45,
        [
          [-0.3, 1.75, 0.32],
          [0, 1.75, 0.32],
          [0.3, 1.75, 0.32],
          [-0.3, 0.15, 0.32],
          [0.3, 0.15, 0.32]
        ]
      ],
      dino: [
        1.5,
        [
          [-0.4, 1.1, 0.3],
          [0.2, 1.05, 0.5],
          [0.7, 1.1, 0.25]
        ]
      ],
      fair: [
        1.9,
        [
          [-0.55, 1.3, 0.5],
          [0, 1.3, 0.75],
          [0.55, 1.3, 0.5]
        ]
      ],
      crystal: [
        1.95,
        [
          [0.1, 1.3, 0.2],
          [-0.15, 0.9, 0.28],
          [0.45, 0.7, 0.25],
          [-0.4, 0.65, 0.25]
        ]
      ]
    };
    // prettier-ignore
    static MOVES = {
      Papagei: 'nod', Affe: 'hop', Tiger: 'nod', Banane: 'rock', Schlange: 'sway', Tukan: 'nod', Ananas: 'squash', Faultier: 'sway', 'Chamäleon': 'crawl', Tempel: 'beat',
      Ritter: 'waddle', Schwert: 'float', Schild: 'rock', Pferd: 'nod', Kelch: 'spin', 'Schlüssel': 'float', Kanone: 'squash', Harfe: 'sway', Zauberer: 'float', Goldschatz: 'beat',
      Kamel: 'drive', Pyramide: 'squash', Skorpion: 'crawl', 'Wüstenfuchs': 'hop', Wunderlampe: 'rock', Mumie: 'waddle', 'Skarabäus': 'crawl', Teppich: 'float', Sanduhr: 'spin', Pharao: 'nod',
      Seepferdchen: 'float', Hai: 'leap', Kugelfisch: 'beat', Taucherhelm: 'squash', Unterseeboot: 'drive', Koralle: 'sway', Anglerfisch: 'float', Hummer: 'crawl', Rochen: 'float', Dreizack: 'rock',
      Regenbogen: 'squash', Wolke: 'float', Flugzeug: 'float', Zeppelin: 'float', Blitz: 'beat', Schwan: 'drive', Papierflieger: 'leap', Feder: 'sway', Storch: 'nod', Libelle: 'float',
      Ampel: 'sway', Bus: 'drive', Hochhaus: 'squash', Feuerwehr: 'drive', Fahrrad: 'drive', Hydrant: 'hop', Briefkasten: 'nod', Hotdog: 'rock', Bagger: 'crawl', Telefonzelle: 'rock',
      Raubsaurier: 'nod', Ei: 'rock', Triceratops: 'nod', Langhals: 'sway', Flugsaurier: 'float', Mammut: 'waddle', Knochen: 'spin', Stegosaurus: 'crawl', Ammonit: 'spin', Steinaxt: 'rock',
      Clown: 'hop', Karussell: 'spin', Popcorn: 'squash', Lolli: 'sway', Zuckerwatte: 'sway', Riesenrad: 'spin', Zirkuszelt: 'squash', Teddy: 'waddle', 'Würfel': 'leap', Elefant: 'nod',
      Diamant: 'spin', Kristall: 'beat', Schmetterling: 'float', Einhorn: 'nod', Zauberbuch: 'float', Kristallkugel: 'beat', Ring: 'spin', 'Phönix': 'float', Pokal: 'hop', Glibbi: 'hop'
    };
  }
  return MoreLands;
})();

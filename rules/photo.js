// Ein eigenes Bild: aus einem Foto wird ein grobes Blockbild in den Farben des Spiels. Mehr als diese Blöcke behält das Spiel nicht.
// Der Code eines Bildes enthält alles, was man zum Nachspielen braucht, nur aus Buchstaben und Ziffern, damit er in einen Link passt.
class Photo extends Picture {
  static SIZE = 22;
  static MAX_COLORS = 6;
  static KINDS = ['easy', 'medium', 'hard'];
  static SEEDS = 10000;
  static DIGITS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  // Levelbau und gewünschte Siegquote des Testspielers
  static PLAN = {
    easy: {
      goal: [0.85, 1],
      options: { cols: 4, hold: 0.4, held: 2, link: 0.08, hide: 0, ice: 0, skew: 0.3, chaos: 4 }
    },
    medium: {
      goal: [0.35, 0.65],
      options: { cols: 5, hold: 0.8, held: 4, link: 0.18, hide: 0.15, ice: 2, skew: 0.5, chaos: 20 }
    },
    hard: {
      goal: [0.05, 0.25],
      options: { hard: true, cols: 5, hold: 0.85, held: 4, link: 0.24, hide: 0.25, ice: 3, skew: 0.6, chaos: 34 }
    }
  };

  constructor(cells, kind = 'medium', seed = 1) {
    super('Eigenes Bild', []);
    Object.assign(this, { cells, kind, seed });
  }
  get plan() {
    const { options } = Photo.PLAN[this.kind];
    return {
      index: -1,
      key: 0,
      name: this.name,
      picture: this,
      seed: this.seed,
      options: { n: Photo.SIZE, ...options }
    };
  }
  draw(n) {
    const S = Photo.SIZE,
      at = v => Math.floor(((v + 0.5) * S) / n);
    return Array.from({ length: n * n }, (_, i) => this.cells[at((i / n) | 0) * S + at(i % n)]);
  }
  drawFigure(n) {
    return this.draw(n);
  }

  // ---------- Code ----------
  // Eine einzige große Zahl: Stück für Stück mal Anzahl der Möglichkeiten plus Wert. Gelesen wird sie rückwärts.
  get code() {
    const colors = Object.keys(Picture.COLORS),
      used = [...new Set(this.cells)];
    let sum = 1n;
    const put = (value, count) => {
      sum = sum * BigInt(count) + BigInt(value);
    };
    for (const c of this.cells) put(used.indexOf(c), used.length);
    for (const c of used) put(colors.indexOf(c), colors.length);
    put(used.length - 1, Photo.MAX_COLORS);
    put(Photo.KINDS.indexOf(this.kind), Photo.KINDS.length);
    put(this.seed, Photo.SEEDS);
    put(Number(sum % 97n), 97);
    let text = '';
    for (; sum; sum /= 62n) text = Photo.DIGITS[Number(sum % 62n)] + text;
    return text;
  }
  // Liest einen Code, auch mitten aus einem Link. null, wenn er nicht stimmt
  static parse(text) {
    const code = /(?:#bild-|^)([0-9A-Za-z]{4,260})$/.exec(String(text).trim())?.[1];
    if (!code) return null;
    let sum = 0n;
    for (const c of code) sum = sum * 62n + BigInt(Photo.DIGITS.indexOf(c));
    const take = count => {
      const value = Number(sum % BigInt(count));
      sum /= BigInt(count);
      return value;
    };
    const check = take(97);
    if (Number(sum % 97n) !== check) return null;
    const seed = take(Photo.SEEDS),
      kind = Photo.KINDS[take(Photo.KINDS.length)],
      count = take(Photo.MAX_COLORS) + 1,
      colors = Object.keys(Picture.COLORS),
      used = Array.from({ length: count }, () => colors[take(colors.length)]).reverse(),
      cells = Array.from({ length: Photo.SIZE ** 2 }, () => used[take(count)]).reverse();
    return sum === 1n && new Set(used).size === count ? new Photo(cells, kind, seed) : null;
  }

  // ---------- Vom Foto zu Blöcken ----------
  // Farbraum, in dem Abstände ungefähr so groß sind, wie das Auge sie sieht (Oklab)
  static lab([r, g, b]) {
    const [x, y, z] = [r, g, b].map(v => (v /= 255) && (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)),
      l = Math.cbrt(0.4122 * x + 0.5363 * y + 0.0815 * z),
      m = Math.cbrt(0.2119 * x + 0.6807 * y + 0.1074 * z),
      s = Math.cbrt(0.0883 * x + 0.2817 * y + 0.63 * z);
    return [
      0.2105 * l + 0.7936 * m - 0.0041 * s,
      1.978 * l - 2.4286 * m + 0.4506 * s,
      0.026 * l + 0.7828 * m - 0.8087 * s
    ];
  }
  // pixels: SIZE × SIZE Farben [r, g, b]. Sucht die passendsten Spielfarben und glättet einzelne Ausreißer.
  static cellsFrom(pixels, count) {
    const labs = Photo.vivid(pixels.map(Photo.lab)),
      paint = Object.entries(Picture.COLORS).map(([c, hex]) => {
        const v = parseInt(hex.slice(1), 16);
        return { c, lab: Photo.lab([v >> 16, (v >> 8) & 255, v & 255]) };
      }),
      // Farbton zählt mehr als Helligkeit, sonst wird aus Haut Grau
      far = (a, b) => (a[0] - b[0]) ** 2 + 1.6 * ((a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2),
      cost = labs.map(p => paint.map(q => far(p, q.lab))),
      error = set => cost.reduce((sum, row) => sum + Math.min(...set.map(k => row[k])), 0),
      chosen = [];
    const add = () => {
      const rest = paint.map((_, k) => k).filter(k => !chosen.includes(k));
      chosen.push(rest.map(k => [error([...chosen, k]), k]).sort((a, b) => a[0] - b[0])[0][1]);
    };
    while (chosen.length < count) add();
    // Die ersten Farben waren ein Kompromiss für alles: jede noch einmal überdenken
    for (let k = 0; k < count * 2; k++) {
      chosen.shift();
      add();
    }
    return Photo.smooth(cost.map(row => paint[chosen.reduce((a, b) => (row[b] < row[a] ? b : a))].c));
  }
  // Helligkeit auf den ganzen Bereich ziehen und Farben kräftiger machen, denn das Spiel kennt nur kräftige
  static vivid(labs) {
    const light = labs.map(p => p[0]).sort((a, b) => a - b),
      low = light[Math.floor(light.length * 0.03)],
      high = light[Math.floor(light.length * 0.97)],
      span = Math.max(0.25, high - low);
    return labs.map(([l, a, b]) => {
      const wide = Math.max(0.2, Math.min(1, 0.25 + ((l - low) / span) * 0.75));
      // Kräftige Farben bleiben, wie sie sind
      const pale = Math.max(0, 1 - Math.hypot(a, b) / 0.2),
        more = 1 + 0.6 * Math.min(1, pale * 3);
      return [l + (wide - l) * 0.6 * Math.min(1, pale * 3), a * more, b * more];
    });
  }
  static smooth(cells) {
    const S = Photo.SIZE;
    return cells.map((c, i) => {
      const x = i % S,
        near = [x && i - 1, x < S - 1 && i + 1, i >= S && i - S, i < S * S - S && i + S]
          .filter(k => k !== false && (k || i === 1 || i === S))
          .map(k => cells[k]);
      if (near.includes(c)) return c;
      return near.sort((a, b) => near.filter(v => v === b).length - near.filter(v => v === a).length)[0];
    });
  }
}
if (typeof module !== 'undefined') module.exports = Photo;

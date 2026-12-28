// Malt Bilder aus Blöcken flach auf eine Zeichenfläche, für Karten und Album.
class Painter {
  static shades = {};

  // k < 0 dunkler, k > 0 heller
  static shade(hex, k) {
    const v = parseInt(hex.slice(1), 16),
      to = k < 0 ? 0 : 255,
      mix = s => Math.round(((v >> s) & 255) + (to - ((v >> s) & 255)) * Math.abs(k));
    return `rgb(${mix(16)},${mix(8)},${mix(0)})`;
  }
  static tones(c) {
    const base = Picture.COLORS[c];
    return (Painter.shades[c] ??= {
      base,
      dark: Painter.shade(base, -0.28),
      light: Painter.shade(base, c === 'n' ? 0.28 : 0.42)
    });
  }
  static cube(x, left, top, size, c) {
    const { base, dark, light } = Painter.tones(c),
      r = Math.max(1, size * 0.2),
      gap = size * 0.04,
      box = (color, ...at) => {
        x.fillStyle = color;
        x.beginPath();
        x.roundRect(...at);
        x.fill();
      };
    box(dark, left + gap, top + gap, size - 2 * gap, size - 2 * gap, r);
    box(base, left + gap, top + gap, size - 2 * gap, size * 0.78, r);
    box(light, left + size * 0.18, top + size * 0.14, size * 0.5, size * 0.17, size * 0.08);
  }
  static picture(canvas, cells, n) {
    const x = canvas.getContext('2d'),
      size = canvas.width / n;
    x.clearRect(0, 0, canvas.width, canvas.height);
    cells.forEach((c, i) => c && Painter.cube(x, (i % n) * size, ((i / n) | 0) * size, size, c[0]));
  }
  // Noch nicht gelöst: blaue Fläche mit Fragezeichen
  static mystery(canvas, n) {
    Painter.picture(canvas, Array(n * n).fill('b'), n);
    const x = canvas.getContext('2d');
    x.fillStyle = '#0d1450b0';
    x.fillRect(0, 0, canvas.width, canvas.height);
    x.fillStyle = '#fff';
    x.font = `${canvas.width * 0.7}px "Lilita One",system-ui`;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText('?', canvas.width / 2, canvas.height * 0.54);
  }
}

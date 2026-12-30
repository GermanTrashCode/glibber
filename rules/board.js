// Das Bild aus Blöcken. Eine Zelle ist '' (leer), 'r' (Farbe), 'r+' (Muschel, zwei Treffer) oder 'r!' (Knallbonbon).
// Abdeckungen (Schloss, Netz) schützen Blöcke, solange noch mehr als `left` der beobachteten Blöcke stehen.
// Schloss: beobachtet den Schlüsselblock. Netz: beobachtet seine Nachbarn. Der Zustand folgt also allein aus dem Brett.
class Board {
  constructor(n, cells, covers = []) {
    this.n = n;
    this.cells = cells;
    this.covers = covers;
  }
  static shotsFor(v) {
    return v ? (v[1] === '+' ? 2 : 1) : 0;
  }
  static shotsOf(cells) {
    return cells.reduce((sum, v) => sum + Board.shotsFor(v), 0);
  }
  clone() {
    return new Board(this.n, [...this.cells], this.covers);
  }
  get empty() {
    return !this.cells.some(Boolean);
  }
  distance(a, b) {
    const n = this.n;
    return Math.hypot((a % n) - (b % n), ((a / n) | 0) - ((b / n) | 0));
  }

  // ---------- Abdeckungen ----------
  // Blöcke, die noch fehlen, bis die Abdeckung aufgeht
  missing(cover) {
    return cover.watch.filter(i => this.cells[i]).length - cover.left;
  }
  isShut(cover) {
    return this.missing(cover) > 0;
  }
  isGuarded(i) {
    return this.covers.some(o => o.cells.includes(i) && this.isShut(o));
  }

  // ---------- Treffer ----------
  // Die Zelle, die in Schussrichtung an k-ter Stelle liegt
  cellAt(lane, k) {
    const { n } = this;
    if (lane.side === 0) return (n - 1 - k) * n + lane.i;
    if (lane.side === 1) return lane.i * n + n - 1 - k;
    return lane.side === 2 ? k * n + lane.i : lane.i * n + k;
  }
  // Erster Block in Schussrichtung oder -1, wenn dort nichts steht oder der Block noch geschützt ist
  target(lane, seeThrough = false) {
    for (let k = 0; k < this.n; k++) {
      const i = this.cellAt(lane, k);
      if (this.cells[i]) return !seeThrough && this.isGuarded(i) ? -1 : i;
    }
    return -1;
  }
  // Erster freier Block der Farbe c in Schussrichtung, auch hinter anderen, sonst -1
  targetOf(lane, c) {
    for (let k = 0; k < this.n; k++) {
      const i = this.cellAt(lane, k);
      if (this.cells[i] && this.cells[i][0] === c && !this.isGuarded(i)) return i;
    }
    return -1;
  }
  strike(i) {
    this.cells[i] = this.cells[i][1] === '+' ? this.cells[i][0] : '';
  }
  // Ein Knallbonbon ist geplatzt: räumt die Nachbarn ab, Bonbons darunter gehen mit hoch
  burst(at) {
    const { n, cells } = this,
      out = [],
      todo = [at];
    while (todo.length) {
      const i = todo.pop(),
        x = i % n,
        y = (i / n) | 0;
      for (let q = 0; q < 9; q++) {
        const a = x + (q % 3) - 1,
          c = y + ((q / 3) | 0) - 1,
          k = c * n + a,
          v = cells[k];
        if (a < 0 || c < 0 || a >= n || c >= n || !v || this.isGuarded(k)) continue;
        cells[k] = '';
        out.push({ i: k, c: v[0], a: Board.shotsFor(v) });
        if (v[1] === '!') todo.push(k);
      }
    }
    return out;
  }
  // Eine Fahrt für eine Gruppe [{c,a}] über die Stellen lanes: gibt Treffer je Mitglied zurück und räumt das Brett ab
  ride(lanes, gap, group) {
    const events = [],
      hits = group.map(() => 0);
    group.forEach((g, k) => lanes.forEach(l => events.push([l.at + k * gap, k, l])));
    if (group.length > 1) events.sort((x, y) => x[0] - y[0]);
    for (const [, k, l] of events) {
      if (hits[k] >= group[k].a) continue;
      const t = this.target(l);
      if (t >= 0 && (this.cells[t][0] === group[k].c || group[k].c === '*')) {
        this.strike(t);
        hits[k]++;
      }
    }
    return hits;
  }
  // Welche Blöcke im Dunkeln sichtbar sind: der vorderste jeder Reihe von jeder Seite
  visible(lanes) {
    return new Set(lanes.map(l => this.target(l, true)).filter(t => t >= 0));
  }
}
if (typeof module !== 'undefined') module.exports = Board;

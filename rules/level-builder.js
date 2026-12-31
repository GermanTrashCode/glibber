// Baut ein Level aus seinem Plan. Die Warteschlange entsteht rückwärts aus einer echten Lösung: Jede Figur wird in einer
// Reihenfolge vergeben, die nachweislich aufgeht. Gleicher Startwert, gleiches Level, deshalb darf sich die
// Reihenfolge der Zufallszahlen hier nicht ändern, sonst passen die Startwerte in level-plan.js nicht mehr.
class LevelBuilder {
  static APART = 3; // so viele Reihen dürfen Verbundene beim Austeilen höchstens auseinander stehen
  constructor(plan, seed = plan.seed, changes = {}) {
    this.plan = plan;
    this.seed = seed;
    this.options = { slots: 5, chaos: 0, ...plan.options, ...changes };
    this.random = new Rng(seed * 7919 + plan.key * 131 + 17);
    this.track = new Track(this.options.n);
    this.covers = [];
    this.free = {}; // Schüsse je Farbe, die noch keine Figur hat
    this.parked = []; // Figuren, die in der Lösung noch Schüsse übrig haben
    this.sequence = []; // Gruppen in der Reihenfolge der Lösung
    this.script = []; // Lösung als Folge von Gruppennummern
    this.rides = 0;
    this.nextId = 1;
    this.nextGroup = 1;
    this.secondPart = 0;
  }
  // Fertige Leveldaten oder null, wenn der Startwert unbrauchbar ist
  build() {
    const { plan, options } = this,
      gift = !!plan.special && plan.special.kind === 'gift',
      picture = plan.picture || new Picture(plan.name);
    this.start = (gift ? new Picture('Geschenk') : picture).draw(options.n);
    if (plan.round) this.recolor(picture);
    if (plan.rest) this.continue(plan.rest);
    if (!this.placeCovers()) return null;
    if (options.shell || options.bang) this.placeExtras();
    const later = gift ? [picture.draw(options.n)] : [];
    if (!this.solve(later)) return null;
    if (options.chaos) this.shuffle(later.length > 0);
    this.deal();
    this.freeze();
    return this.result(later);
  }
  result(later) {
    const { index, name, special, daily } = this.plan,
      { hard, n, cols, slots, points } = this.options;
    return {
      v: 6,
      index,
      name,
      hard,
      n,
      cols,
      slots,
      board: this.start,
      covers: this.covers,
      queue: this.columns,
      script: this.script,
      ...(points ? { points: 1, turn: 0 } : {}),
      ...(daily ? { daily: daily.day, theme: daily.name } : {}),
      ...(special ? { special: special.kind, more: later, ...(special.foe ? { foe: special.foe } : {}) } : {})
    };
  }

  // Endlosfahrt: Das Bild fällt um den Rest des letzten herum. figures warten schon und gehören mit zur Lösung.
  continue({ board, covers, figures }) {
    this.start = this.start.map((v, i) => board[i] || v);
    this.covers = [...covers];
    this.parked = figures.map(({ c, a, g }) => ({ c, a, g }));
    for (const { c, a } of figures) this.free[c] = (this.free[c] || 0) - a;
  }

  // ---------- Bild ----------
  // spätere Runden: anderer Hintergrund, die Figur behält ihre Farben
  recolor(picture) {
    const { round, key } = this.plan,
      used = new Set(this.start),
      spare = ['c', 'p', 'y', 'k', 'g', 'b', 'o', 'w'].filter(c => !used.has(c)),
      next = spare[(round + key) % spare.length];
    if (!next) return;
    const old = picture.dots && round % 2 === 0 ? picture.dots[1] : picture.background;
    this.start = this.start.map(v => (v === old ? next : v));
  }
  placeCovers() {
    for (const kind of ['lock', 'net'])
      if (this.options[kind]) {
        const cover = this.findCover(kind);
        if (!cover) return false;
        this.covers.push(cover);
      }
    return true;
  }
  findCover(kind) {
    const n = this.options.n,
      R = this.random;
    for (let k = 0; k < 40; k++) {
      const w = Math.round(n * (0.26 + R.next() * 0.1)),
        h = Math.round(n * (0.26 + R.next() * 0.1)),
        side = Math.floor(R.next() * 4),
        inset = Math.floor(R.next() * 2);
      const x0 = side === 1 ? inset : side === 3 ? n - w - inset : Math.floor(R.next() * (n - w)),
        y0 = side === 0 ? inset : side === 2 ? n - h - inset : Math.floor(R.next() * (n - h)),
        cells = [],
        near = [];
      for (let y = y0 - 1; y <= y0 + h; y++)
        for (let x = x0 - 1; x <= x0 + w; x++) {
          if (x < 0 || y < 0 || x >= n || y >= n) continue;
          const ix = x >= x0 && x < x0 + w,
            iy = y >= y0 && y < y0 + h;
          if (ix && iy) cells.push(y * n + x);
          else if (ix || iy) near.push(y * n + x);
        }
      if (this.covers.some(o => [...o.cells, ...o.watch].some(i => cells.includes(i) || near.includes(i)))) continue;
      if (kind === 'net') return { kind, x: x0, y: y0, w, h, cells, watch: near, left: Math.floor(near.length * 0.45) };
      const d = 1 + Math.floor(R.next() * 3),
        p = Math.floor(n * (0.2 + R.next() * 0.6)),
        key = [p * n + n - 1 - d, (n - 1 - d) * n + p, p * n + d, d * n + p][[1, 0, 3, 2][side]];
      if (!cells.includes(key) && !near.includes(key))
        return { kind, x: x0, y: y0, w, h, cells, watch: [key], left: 0 };
    }
    return null;
  }
  placeExtras() {
    const { n, shell, bang } = this.options,
      b = this.start,
      grid = new Board(n, b),
      R = new Rng(this.seed * 31 + this.plan.key * 17 + 5);
    const busy = new Set(this.covers.flatMap(c => [...c.cells, ...c.watch])),
      ok = i => b[i] && b[i].length === 1 && !busy.has(i),
      at = () => Math.floor(R.next() * n * n);
    for (let k = 0, t = 0; k < (bang || 0) && t < 200; t++) {
      const i = at(),
        x = i % n,
        y = (i / n) | 0;
      if (
        !ok(i) ||
        x < 1 ||
        y < 1 ||
        x > n - 2 ||
        y > n - 2 ||
        b.some((v, q) => v[1] === '!' && grid.distance(q, i) < 3.5)
      )
        continue;
      b[i] += '!';
      k++;
    }
    for (let k = 0, t = 0; k < (shell || 0) && t < 200; t++) {
      const i = at(),
        r = 1.3 + R.next() * 1.1;
      if (!ok(i)) continue;
      b.forEach((v, q) => {
        if (ok(q) && v[0] === b[i][0] && grid.distance(q, i) <= r && q !== i) b[q] += '+';
      });
      b[i] += '+';
      k++;
    }
  }

  // ---------- Lösung ----------
  get lanes() {
    return this.options.points && this.rides % Level.PORTAL === Level.PORTAL - 1
      ? this.track.portLanes
      : this.track.allLanes;
  }
  // Probefahrt auf einer Kopie des Bretts
  probe(group) {
    const board = this.board.clone();
    return { hits: board.ride(this.lanes, this.track.gap, group), board };
  }
  commit(board) {
    this.rides++;
    this.board = board;
  }
  // schöne Zahlen: ab 10 in Fünferschritten, höchstens 40, der letzte Rest einer Farbe bleibt genau
  static round(shots, rest) {
    return shots === rest && shots <= 40 ? shots : Math.min(40, shots >= 10 ? shots - (shots % 5) : shots);
  }
  solve(later) {
    this.board = new Board(this.options.n, [...this.start], this.covers);
    this.countShots(this.start);
    for (const stage of [null, ...later]) {
      if (stage) {
        this.board = new Board(this.options.n, [...stage], this.covers);
        this.countShots(stage);
        this.secondPart = this.sequence.length;
      }
      while (!this.board.empty) if (!this.nextMove()) return false;
    }
    return true;
  }
  countShots(cells) {
    for (const v of cells) this.free[v[0]] = (this.free[v[0]] || 0) + Board.shotsFor(v);
  }
  nextMove() {
    const { free, parked, random: R } = this;
    let back = parked.findIndex(h => this.probe([h]).hits[0] >= Math.min(h.a, 8));
    const options = Object.keys(free)
      .filter(c => free[c] > 0)
      .map(c => ({ c, v: Math.min(free[c], this.probe([{ c, a: 99 }]).hits[0]) }))
      .filter(o => o.v > 0)
      .sort((x, y) => y.v - x.v);
    if (back < 0 && !options.length) back = parked.findIndex(h => this.probe([h]).hits[0] > 0);
    if (back >= 0) {
      this.sendParked(back);
      return true;
    }
    if (!options.length) return false; // Abdeckung sperrt alles, Startwert unbrauchbar
    const best = options[Math.min(options.length - 1, Math.floor(R.next() ** 2 * Math.min(3, options.length)))],
      first = { c: best.c, a: LevelBuilder.round(best.v, free[best.c]) };
    if (R.next() < this.options.link && this.sequence.length > 1 && this.sendChain(first)) return true;
    this.sendSingle(first);
    return true;
  }
  sendParked(at) {
    const figure = this.parked[at],
      { hits, board } = this.probe([figure]);
    this.commit(board);
    figure.a -= hits[0];
    this.script.push(figure.g);
    if (!figure.a) this.parked.splice(at, 1);
  }
  // Kette aus zwei, in schweren Leveln auch drei Figuren, die alle in einer Runde leer werden
  sendChain(first) {
    const { free, random: R } = this,
      chain = [first],
      want = this.options.hard && R.next() < 0.4 ? 3 : 2;
    while (chain.length < want) {
      const rest = Object.keys(free).filter(c => free[c] > 0 && !chain.some(j => j.c === c)),
        c = rest[R.below(rest.length)];
      if (!c) break;
      const shots = Math.min(free[c], this.probe([...chain, { c, a: 99 }]).hits[chain.length]),
        a = LevelBuilder.round(shots, free[c]);
      if (a < 4) break;
      chain.push({ c, a });
    }
    const { hits, board } = this.probe(chain);
    if (chain.length < 2 || !chain.every((j, k) => hits[k] === j.a)) return false;
    this.commit(board);
    chain.forEach(j => (free[j.c] -= j.a));
    this.addGroup(chain);
    return true;
  }
  // Einzelne Figur, manchmal mit mehr Schüssen, als sie in dieser Runde loswird
  sendSingle({ c, a }) {
    const { free, parked, random: R } = this,
      { hold, held } = this.options;
    if (R.next() < hold && parked.length < held && free[c] > a)
      a = Math.min(40, free[c], Math.ceil((a + 3 + R.next() * 14) / 10) * 10);
    const { hits, board } = this.probe([{ c, a }]);
    this.commit(board);
    free[c] -= a;
    if (hits[0] < a) parked.push({ c, a: a - hits[0], g: this.nextGroup });
    this.addGroup([{ c, a }]);
  }
  addGroup(figures) {
    this.script.push(this.nextGroup);
    this.sequence.push(figures.map(({ c, a }) => ({ id: this.nextId++, c, a, g: this.nextGroup })));
    this.nextGroup++;
  }

  // ---------- Schlange ----------
  // Unordnung: je größer, desto öfter stehen unpassende Figuren vor denen, die gerade gebraucht werden
  shuffle(twoParts) {
    const { chaos } = this.options,
      late = k => (twoParts && k >= this.secondPart ? chaos * 0.6 : 0),
      key = new Map(this.sequence.map((g, k) => [g, k + this.random.next() * chaos + late(k)]));
    this.sequence.sort((x, y) => key.get(x) - key.get(y));
  }
  deal() {
    const { cols, hide } = this.options,
      R = this.random,
      columns = (this.columns = Array.from({ length: cols }, () => []));
    let last = 0;
    for (const group of this.sequence) {
      const at = (last = this.alongside(group.length, this.pickColumn(group.length, last))),
        flip = group.length > 1 && R.next() < 0.5;
      group.forEach((j, i) => {
        if (R.next() < hide && columns[0].length) j.hid = 1;
        columns[at + (flip ? group.length - 1 - i : i)].push(j);
      });
    }
  }
  // skew: Nachschub kommt oft aus derselben Bahn, die anderen Bahnen locken vorne mit falschen Farben
  pickColumn(width, last) {
    const { cols, skew } = this.options,
      { columns, random: R } = this,
      mean = columns.reduce((t, c) => t + c.length, 0) / cols;
    if (R.next() < skew && last + width <= cols && columns[last].length < mean + 5) return last;
    let best = 0,
      low = 1e9;
    for (let k = 0; k + width <= cols; k++) {
      const v = Math.max(...columns.slice(k, k + width).map(c => c.length)) + R.next() * (1.6 + skew * 6);
      if (v < low) {
        low = v;
        best = k;
      }
    }
    return best;
  }
  // Verbundene sollen fast nebeneinander stehen, sonst sieht man vorne den einen und den Partner lange nicht.
  // Ist es ab Bahn at zu ungleich, nimmt er die Bahnen, die am besten zusammenpassen.
  alongside(width, at) {
    if (width < 2) return at;
    const { cols } = this.options,
      starts = Array.from({ length: cols - width + 1 }, (_, k) => k),
      lengths = k => this.columns.slice(k, k + width).map(c => c.length),
      apart = k => Math.max(...lengths(k)) - Math.min(...lengths(k));
    if (apart(at) <= LevelBuilder.APART) return at;
    return starts.sort((a, b) => apart(a) - apart(b) || Math.max(...lengths(a)) - Math.max(...lengths(b)))[0];
  }
  // Eisblöcke belegen einen Platz in der Bahn. Der Zähler wird so gewählt, dass die bekannte Lösung aufgeht.
  freeze() {
    const queue = this.columns,
      R = this.random,
      count = this.options.ice;
    let id = this.nextId;
    for (let k = 0, tries = 0; k < count && tries < 60; tries++) {
      const c = R.below(queue.length),
        col = queue[c],
        at = 1 + R.below(col.length - 1);
      if (col.length < 3 || at > col.length - 1 || at > 6 + k * 3 || col[at].ice || col[at - 1].ice) continue;
      const block = { id },
        before = new Queue(this.columns).farthest;
      col.splice(at, 0, block);
      // Eis schiebt alle dahinter nach hinten, Verbundene dürfen dadurch nicht außer Sicht geraten
      if (new Queue(this.columns).farthest > Math.max(before, LevelBuilder.APART)) {
        col.splice(at, 1);
        continue;
      }
      const works = () => {
        const q = new Queue(queue).clone();
        return this.sequence.every(g => q.group(g[0].g) && q.take(new Set(g.map(j => j.id))));
      };
      let v = 2 + R.below(5);
      for (; v > 1; v--) {
        block.ice = block.max = v;
        if (works()) break;
      }
      if (v < 2) {
        col.splice(at, 1);
        continue;
      }
      id++;
      k++;
    }
    this.trimIce();
  }
  // Kein Eis zeigt mehr an, als seine Nachbarn je hergeben. Das ändert am Spiel nichts, nur an der Zahl.
  trimIce() {
    const queue = new Queue(this.columns),
      { most } = queue.explore(new Rng(1));
    for (const e of queue.columns.flat()) if (e.max) e.ice = e.max = Math.max(1, Math.min(e.max, most[e.id] || 1));
  }
}
if (typeof module !== 'undefined') module.exports = LevelBuilder;

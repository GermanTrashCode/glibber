// Die Bosse. Jeder hat einen Trick (als Gegner alle vier Züge) und eine Hilfe (als Begleiter einmal pro Level).
// Der Zustand steht als einfache Werte im Level: level.boss = { kind, h: Herzen, max, t: Züge, plan: nächstes Ziel }.
class Boss {
  static EVERY = 4; // so viele Züge zwischen zwei Streichen
  static HEARTS = 6;
  // Was der Spieler antippt, damit die Hilfe wirkt: 'figure', 'parked' oder 'cell'
  static STEPS = [];

  constructor(level) {
    this.level = level;
  }
  static kind(kind) {
    return Object.hasOwn(Boss.ALL, kind) ? Boss.ALL[kind] : Brummer;
  }
  static start(kind = 'brummer') {
    const h = Boss.kind(kind).HEARTS;
    return { kind, h, max: h, t: 0, plan: null };
  }
  static of(level, kind = level.boss.kind) {
    return new (Boss.kind(kind))(level);
  }

  // ---------- Gegner ----------
  // Ein Zug ist vorbei. Einen Zug vor dem Streich steht das Ziel fest, damit man es kommen sieht.
  turn() {
    const { boss } = this.level,
      R = new Rng((++boss.t + 1) * 977 + 13),
      phase = boss.t % Boss.EVERY;
    if (phase === Boss.EVERY - 1) boss.plan = this.plan(R);
    if (phase) return null;
    const plan = boss.plan;
    boss.plan = null;
    const out = this.strike(new Rng(boss.t * 977 + 13), plan);
    return out && { kind: boss.kind, ...out };
  }
  // Ziel des nächsten Streichs: { cells } im Bild oder { columns } in der Schlange
  plan() {
    return null;
  }
  strike() {
    return null;
  }
  // Der Boss gibt auf, seine Spuren verschwinden: { clean: Zellen ohne Tinte, melted: geschmolzenes Eis }
  leave() {
    return { clean: [] };
  }

  // ---------- Begleiter ----------
  // Lohnt sich ein Tipp gerade überhaupt?
  get canHelp() {
    return true;
  }
  // Passt das Angetippte zum Schritt? picked: was vorher schon gewählt wurde
  accepts() {
    return true;
  }
  // Felder, die ein Tipp auf die Zelle at treffen würde
  area() {
    return [];
  }
  // Vorne stehende und wartende Figuren ohne Partner
  isSingle(j) {
    return !j.max && this.level.line.figures.filter(o => o.g === j.g).length === 1;
  }
}

// Brummer legt Blöcke nach. Als Begleiter frisst er welche.
class Brummer extends Boss {
  static BLOCKS = 7;
  static BITE = 8;
  static STEPS = ['cell'];

  get empty() {
    const { board } = this.level;
    return [...board.keys()].filter(i => !board[i]);
  }
  near(cells, at, count) {
    const far = i => this.level.grid.distance(i, at);
    return cells.sort((a, b) => far(a) - far(b) || a - b).slice(0, count);
  }
  plan(R) {
    const { empty } = this;
    if (empty.length < 6) return null;
    const at = empty[R.below(empty.length)];
    return { at, cells: this.near(empty, at, Brummer.BLOCKS) };
  }
  // Eine Figur weiter hinten bekommt genauso viele Schüsse dazu
  strike(R, plan) {
    const { level, empty } = this,
      who = level.queue.flatMap(c => c.slice(1)).filter(j => !j.max && j.a > 0);
    if (!who.length || empty.length < 6) return null;
    const j = who[R.below(who.length)],
      at = plan?.at ?? empty[R.below(empty.length)],
      cells = this.near(empty, at, Brummer.BLOCKS);
    for (const i of cells) level.board[i] = j.c;
    j.a += cells.length;
    return { c: j.c, cells, j };
  }

  accepts(_, at) {
    return this.area(at).length > 0;
  }
  area(at) {
    const { board, grid } = this.level;
    if (!board[at] || grid.isGuarded(at)) return [];
    const same = [...board.keys()].filter(i => board[i]?.[0] === board[at][0] && !grid.isGuarded(i));
    return this.near(same, at, Brummer.BITE);
  }
  help([at]) {
    const cells = this.area(at);
    return { cells, ...this.level.wipe(cells) };
  }
}

// Krake Tinto verspritzt Tinte: Die Farben darunter sieht man erst wieder, wenn man dort trifft. Als Begleiter färbt er um.
class Tinto extends Boss {
  static SPLASH = 0.19; // Anteil der Bildbreite
  static DAB = 0.11;
  static STEPS = ['figure', 'cell'];

  disc(at, size) {
    const { board, grid, n } = this.level;
    return [...board.keys()].filter(i => board[i] && grid.distance(i, at) <= n * size);
  }
  plan(R) {
    const { board, ink = [] } = this.level,
      clean = [...board.keys()].filter(i => board[i] && !ink.includes(i));
    if (!clean.length) return null;
    const at = clean[R.below(clean.length)];
    return { at, cells: this.disc(at, Tinto.SPLASH) };
  }
  strike(R, plan) {
    const cells = plan ? this.disc(plan.at, Tinto.SPLASH) : [],
      { ink = [] } = this.level;
    if (!cells.length) return null;
    this.level.ink = [...new Set([...ink, ...cells])];
    return { cells };
  }
  leave() {
    const { ink = [] } = this.level;
    this.level.ink = [];
    return { clean: ink };
  }

  accepts(step, target, [j] = []) {
    return step ? this.area(target, j).length > 0 : !target.max && !target.hid && target.a > 0;
  }
  area(at, j) {
    const { board, grid } = this.level;
    return this.disc(at, Tinto.DAB).filter(i => board[i][0] !== j.c && !grid.isGuarded(i));
  }
  help([j, at]) {
    const { level } = this,
      cells = this.area(at, j),
      old = cells.map(i => ({ c: level.board[i][0], a: Board.shotsFor(level.board[i]) }));
    for (const i of cells) level.board[i] = j.c + level.board[i].slice(1);
    level.grant(j, Board.shotsOf(cells.map(i => level.board[i])));
    return { cells, c: j.c, paid: level.repay(old) };
  }
}

// Poltergeist Buhu vertauscht Glibbis.
class Buhu extends Boss {
  static STEPS = ['figure', 'figure'];

  // Bahnen, deren Vorderster keinen Partner hat. Paare bleiben, wo sie sind, sonst könnten sie sich gegenseitig sperren.
  get columns() {
    return [...this.level.queue.keys()].filter(c => this.level.queue[c][0] && this.isSingle(this.level.queue[c][0]));
  }
  plan(R) {
    const free = this.columns;
    if (free.length < 2) return null;
    const a = free.splice(R.below(free.length), 1)[0];
    return { columns: [a, free[R.below(free.length)]] };
  }
  strike(R, plan) {
    const free = this.columns,
      pair = plan?.columns.every(c => free.includes(c)) ? plan.columns : this.plan(R)?.columns;
    if (!pair) return null;
    const { queue } = this.level,
      [a, b] = pair.map(c => queue[c][0]);
    this.swap(a, b);
    return { figures: [a, b] };
  }
  swap(a, b) {
    const { queue } = this.level,
      at = j => {
        const c = queue.findIndex(col => col.includes(j));
        return [c, queue[c].indexOf(j)];
      },
      [ca, ra] = at(a),
      [cb, rb] = at(b);
    queue[ca][ra] = b;
    queue[cb][rb] = a;
  }

  get canHelp() {
    return this.level.line.figures.filter(j => this.isSingle(j)).length > 1;
  }
  accepts(step, j, [first] = []) {
    return j !== first && this.level.line.figures.includes(j) && this.isSingle(j);
  }
  help([a, b]) {
    this.swap(a, b);
    return { figures: [a, b], shown: this.level.unveil() };
  }
}

// Yeti Frosti schiebt einen Eisblock vor eine Reihe. Als Begleiter friert er einen Geparkten ein, der dann keinen Platz braucht.
class Frosti extends Boss {
  static ICE = 3;
  static STEPS = ['parked'];

  // Es muss immer noch jemand losfahren können
  get columns() {
    const { queue } = this.level;
    return [...queue.keys()].filter(c => {
      if (!queue[c].length || queue[c][0].max) return false;
      const rest = new Queue(queue.map((col, k) => (k === c ? [{ max: 1, ice: 1 }, ...col] : col)));
      return rest.readyGroups.length > 0 && rest.reach(c) > 0;
    });
  }
  plan(R) {
    const free = this.columns;
    return free.length ? { columns: [free[R.below(free.length)]] } : null;
  }
  strike(R, plan) {
    const c = this.columns.includes(plan?.columns[0]) ? plan.columns[0] : this.plan(R)?.columns[0];
    if (c === undefined) return null;
    const block = { id: 5000 + this.level.boss.t, ice: Frosti.ICE, max: Frosti.ICE, cold: 1 };
    this.level.queue[c].unshift(block);
    block.ice = block.max = Math.min(Frosti.ICE, this.level.line.reach(c));
    return { block };
  }
  // Sein Eis schmilzt, das aus dem Level bleibt
  leave() {
    const melt = this.level.line.columns.flat().filter(j => j.max && j.cold);
    this.level.queue.forEach((col, c) => (this.level.queue[c] = col.filter(j => !melt.includes(j))));
    return { clean: [], melted: melt, shown: this.level.unveil() };
  }

  get canHelp() {
    return this.level.tray.length > 0;
  }
  accepts(_, j) {
    return this.level.tray.includes(j);
  }
  help([j]) {
    const { level } = this,
      group = level.tray.filter(o => o.g === j.g),
      { tense } = level,
      stay = level.tray.filter(o => o.g !== j.g);
    for (const o of group) o.cold = 1;
    level.shunt(group);
    Object.assign(level, { tray: stay, tense });
    return { figures: group };
  }
}

// Roboter Magnetron stellt die Weiche um: Die nächste Fahrt endet nach der halben Runde. Als Begleiter macht er den Weg frei.
class Magnetron extends Boss {
  static HEARTS = 8;

  plan() {
    return { gate: 1 };
  }
  strike() {
    this.level.jam = 1;
    return { gate: 1 };
  }
  leave() {
    this.level.jam = 0;
    return { clean: [] };
  }

  get shut() {
    return this.level.covers.filter(o => this.level.grid.isShut(o));
  }
  get canHelp() {
    return this.shut.length > 0 || !!this.level.points;
  }
  // Öffnet Schloss und Netz, ohne beides stellt er die Weiche für den Rest des Levels auf die ganze Runde
  help() {
    const [cover] = this.shut;
    if (cover) {
      cover.left = cover.watch.length;
      return { cover };
    }
    Object.assign(this.level, { points: 0, jam: 0 });
    return { gate: 1 };
  }
}
Boss.ALL = { brummer: Brummer, tinto: Tinto, buhu: Buhu, frosti: Frosti, magnetron: Magnetron };
if (typeof module !== 'undefined') module.exports = Boss;

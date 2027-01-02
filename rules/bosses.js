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

// Roboter Magnetron reißt ein Portal auf: Die nächste Fahrt springt von rechts nach links. Als Begleiter macht er den Weg frei.
class Magnetron extends Boss {
  static HEARTS = 8;

  plan() {
    return { portal: 1 };
  }
  strike() {
    this.level.jam = 1;
    return { portal: 1 };
  }
  leave() {
    this.level.jam = 0;
    return { clean: [] };
  }

  get shut() {
    return this.level.covers.filter(o => this.level.grid.isShut(o));
  }
  get canHelp() {
    return this.shut.length > 0 || !this.level.nextIsPort;
  }
  // Öffnet Schloss und Netz, ohne beides öffnet er für die nächste Fahrt ein Portal
  help() {
    const [cover] = this.shut;
    if (cover) {
      cover.left = cover.watch.length;
      return { cover };
    }
    this.level.jam = 1;
    return { portal: 1 };
  }
}
// Drache Fauchi backt Blöcke hart, sie brauchen dann zwei Treffer. Als Begleiter schmilzt er Eis und knackt Muscheln.
class Fauchi extends Boss {
  static BLOCKS = 6;

  // Figuren der Schlange, die für härtere Blöcke ihrer Farbe mehr Schüsse bekommen können
  eager(c) {
    return this.level.queue.flat().filter(j => !j.max && j.c === c && j.a > 0);
  }
  soft(c) {
    const { board, covers } = this.level,
      busy = new Set(covers.flatMap(o => [...o.cells, ...o.watch]));
    return [...board.keys()].filter(i => board[i].length === 1 && !busy.has(i) && (!c || board[i] === c));
  }
  plan(R) {
    const { board, grid } = this.level,
      cells = this.soft().filter(i => this.eager(board[i]).length);
    if (!cells.length) return null;
    const at = cells[R.below(cells.length)],
      far = i => grid.distance(i, at);
    return {
      cells: this.soft(board[at])
        .sort((a, b) => far(a) - far(b) || a - b)
        .slice(0, Fauchi.BLOCKS)
    };
  }
  // Was seit der Warnung noch steht, wird hart. Ein Glibbi hinten bekommt dafür mehr Schüsse
  strike(R, plan) {
    const { board } = this.level,
      c = board[plan?.cells.find(i => board[i])]?.[0],
      cells = (plan?.cells || []).filter(i => board[i] === c),
      j = this.eager(c).at(-1);
    if (!j || !cells.length) return null;
    for (const i of cells) board[i] = c + '+';
    j.a += cells.length;
    return { cells, hard: 1, j };
  }

  get shells() {
    const { board } = this.level;
    return [...board.keys()].filter(i => board[i][1] === '+');
  }
  get canHelp() {
    return this.shells.length > 0 || this.level.queue.flat().some(j => j.max);
  }
  help() {
    const { level, shells } = this,
      melted = level.queue.flat().filter(j => j.max);
    for (const i of shells) level.board[i] = level.board[i][0];
    level.queue.forEach((col, c) => (level.queue[c] = col.filter(j => !j.max)));
    const shown = level.unveil(),
      paid = level.repay(shells.map(i => ({ c: level.board[i], a: 1 })));
    return { shells, melted, shown, paid };
  }
}

// Anglerfisch Glimma macht das Licht aus: Glibbis verschwinden unter Tüchern. Als Begleiterin lädt sie den Regenbogen-Glibbi auf.
class Glimma extends Boss {
  static VEILS = 3;

  get open() {
    return this.level.queue.flatMap(col => col.slice(1, 6)).filter(j => !j.max && !j.hid);
  }
  plan() {
    return this.open.length ? { veils: 1 } : null;
  }
  strike(R) {
    const { open } = this,
      figures = [];
    while (open.length && figures.length < Glimma.VEILS) figures.push(open.splice(R.below(open.length), 1)[0]);
    for (const j of figures) j.hid = 1;
    return figures.length ? { figures } : null;
  }

  get canHelp() {
    return !this.level.rainReady;
  }
  help() {
    this.level.meter = this.level.rainNeed;
    return { full: 1 };
  }
}

// Kran Kranko hebt Glibbis um. Als Begleiter stellt er einen aus der Schlange ganz nach vorne.
class Kranko extends Boss {
  static BACK = 2; // so viele Reihen weiter hinten landet der Vorderste
  static STEPS = ['figure'];

  // Der Vorderste und die beiden hinter ihm müssen Glibbis sein, und danach muss noch jemand losfahren können
  get columns() {
    const { queue } = this.level;
    return [...queue.keys()].filter(c => {
      const near = queue[c].slice(0, Kranko.BACK + 1);
      if (near.length <= Kranko.BACK || near.some(j => j.max) || !this.isSingle(near[0])) return false;
      return new Queue(queue.map((col, k) => (k === c ? this.moved(col, 0, Kranko.BACK) : col))).readyGroups.length > 0;
    });
  }
  moved(col, from, to) {
    const out = [...col];
    out.splice(to, 0, ...out.splice(from, 1));
    return out;
  }
  plan(R) {
    const free = this.columns;
    return free.length ? { columns: [free[R.below(free.length)]] } : null;
  }
  strike(R, plan) {
    const c = this.columns.includes(plan?.columns[0]) ? plan.columns[0] : this.plan(R)?.columns[0];
    if (c === undefined) return null;
    const { queue } = this.level,
      [j] = queue[c];
    queue[c] = this.moved(queue[c], 0, Kranko.BACK);
    return { figures: [j], shown: this.level.unveil() };
  }

  get canHelp() {
    return this.level.queue.some(col => col.slice(1).some(j => this.isSingle(j)));
  }
  accepts(_, j) {
    return this.isSingle(j) && this.level.queue.some(col => col.indexOf(j) > 0);
  }
  help([j]) {
    const { queue } = this.level,
      c = queue.findIndex(col => col.includes(j));
    queue[c] = this.moved(queue[c], queue[c].indexOf(j), 0);
    return { figures: [j], shown: this.level.unveil() };
  }
}

// Kristallkönig Prismo macht reihum die Tricks der anderen nach. Als Begleiter zerschlägt er eine ganze Reihe im Bild.
class Prismo extends Boss {
  static HEARTS = 10;
  static STEPS = ['cell'];
  static TRICKS = ['tinto', 'kranko', 'fauchi', 'glimma', 'brummer'];

  // Wen er gerade nachmacht. In dem Zug, in dem das Ziel feststeht, schon denselben wie beim Streich danach
  get copy() {
    const turn = Math.ceil(this.level.boss.t / Boss.EVERY) - 1;
    return Prismo.TRICKS[turn % Prismo.TRICKS.length];
  }
  plan(R) {
    return Boss.of(this.level, this.copy).plan(R);
  }
  strike(R, plan) {
    const out = Boss.of(this.level, this.copy).strike(R, plan);
    return out && { ...out, kind: this.copy };
  }
  leave() {
    return Boss.of(this.level, 'tinto').leave();
  }

  accepts(_, at) {
    return this.area(at).length > 0;
  }
  area(at) {
    const { board, grid, n } = this.level,
      row = Math.floor(at / n);
    return [...board.keys()].filter(i => Math.floor(i / n) === row && board[i] && !grid.isGuarded(i));
  }
  help([at]) {
    const cells = this.area(at);
    return { cells, ...this.level.wipe(cells) };
  }
}
Boss.ALL = {
  brummer: Brummer,
  tinto: Tinto,
  buhu: Buhu,
  frosti: Frosti,
  magnetron: Magnetron,
  fauchi: Fauchi,
  glimma: Glimma,
  kranko: Kranko,
  prismo: Prismo
};
if (typeof module !== 'undefined') module.exports = Boss;

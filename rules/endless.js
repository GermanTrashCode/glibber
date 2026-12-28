// Endlosfahrt: Sind zwei Drittel eines Bildes weg, fällt das nächste in die freien Felder. Es endet erst, wenn die Ablage voll ist.
// Mit jedem Bild fährt eine neue Schlange ein, die Geparkten bleiben stehen. Die Lösung rechnet sie und den Rest des alten Bildes mit.
class Endless extends Level {
  static SIZE = 18;
  static REST = 1 / 3; // bei so viel Rest kommt das nächste Bild
  // Alle zwei Bilder kommt eins dazu
  static EXTRAS = [{ ice: 3 }, { hide: 0.25 }, { lock: true }, { shell: 5 }, { net: true }, { bang: 5 }, { points: 1 }];

  // seed bestimmt Reihenfolge der Bilder und alle Schlangen der Fahrt
  static ride(seed) {
    return new Endless({ ...Endless.stock(seed, 0), endless: { seed, stage: 0, cells: Endless.SIZE ** 2 } });
  }
  static pictures(seed) {
    const R = new Rng(seed),
      names = [...Picture.ORDER, ...Picture.DAYS];
    for (let k = names.length - 1; k > 0; k--) {
      const o = R.below(k + 1);
      [names[k], names[o]] = [names[o], names[k]];
    }
    return names;
  }
  static options(stage) {
    const more = Math.min(1, stage / 12);
    return Object.assign(
      {
        n: Endless.SIZE,
        cols: 5,
        hold: 0.6 + more * 0.25,
        held: stage < 2 ? 2 : stage < 6 ? 3 : 4,
        link: stage < 1 ? 0 : 0.14 + more * 0.1,
        skew: 0.4 + more * 0.25,
        chaos: Math.min(40, stage * 3),
        hide: 0,
        ice: 0
      },
      ...Endless.EXTRAS.slice(0, stage >> 1)
    );
  }
  // Nachschub für ein Bild. rest: was vom letzten noch da ist, siehe LevelBuilder.continue
  static stock(seed, stage, rest) {
    const names = Endless.pictures(seed),
      options = Endless.options(stage),
      plan = { index: -1, key: stage + 1, name: names[stage % names.length], rest, options };
    for (let k = 1; ; k++) {
      // Findet sich lange nichts, kommt das Bild ohne Schloss und Netz
      const data = new LevelBuilder(
        plan,
        (seed % 9973) + stage * 101 + k,
        k > 30 ? { lock: false, net: false } : {}
      ).build();
      if (data) return data;
    }
  }

  get savedAs() {
    return 'endRun';
  }
  // Abgeräumte Blöcke der ganzen Fahrt
  get cleared() {
    return this.endless.cells - this.blocksLeft;
  }
  get wantsMore() {
    return this.blocksLeft <= this.n * this.n * Endless.REST;
  }
  // Das nächste Bild fällt ins Feld. Gibt die neu belegten Felder zurück.
  unpack() {
    const { endless, board } = this,
      stage = ++endless.stage,
      staying = [...this.belt, ...this.parked].filter(j => j.c !== '*'),
      figures = staying.filter(j => j.a > 0),
      covers = this.covers.filter(c => this.grid.isShut(c)),
      next = Endless.stock(endless.seed, stage, { board, covers, figures }),
      cells = [...board.keys()].filter(i => next.board[i] !== board[i]),
      base = 1 + Math.max(0, ...[...this.queue.flat(), ...staying].flatMap(j => [j.id, j.g || 0]));
    for (const j of next.queue.flat()) {
      j.id += base;
      if (j.g) j.g += base;
    }
    endless.cells += next.board.filter(Boolean).length - board.filter(Boolean).length;
    Object.assign(this, {
      name: next.name,
      covers: next.covers,
      board: next.board,
      queue: next.queue,
      links: {},
      next: []
    });
    this.join([...this.line.figures, ...staying]);
    if (next.points && !this.points) Object.assign(this, { points: 1, turn: 0 });
    this.unveil();
    return cells;
  }
}
if (typeof module !== 'undefined') module.exports = Endless;

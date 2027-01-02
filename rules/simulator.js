// Der Testspieler: spielt Level mit denselben Regeln wie das Spiel, aber in groben Zeitschritten. Damit werden Level abgestimmt.
// Er plant wie ein geübter Mensch: sieht das Bild und die vorderen Reihen, schätzt Treffer ab,
// hält Plätze frei und schickt geparkte Figuren rechtzeitig wieder los.

// Bandweg in ganzen Schritten, damit ein Durchlauf schnell geht
class CoarseTrack extends Track {
  constructor(n) {
    super(n);
    this.gap = Math.max(1, Math.round(this.gap));
    this.lead = Math.round(this.lead);
    this.end = Math.ceil(this.end);
    this.again = Math.round(this.again);
    this.door = Math.round(this.door);
    this.exit = Math.round(this.exit);
    this.stops = new Map(); // Schritt -> Stellen, an denen dort geschossen wird
    for (const l of this.lanes) {
      const at = Math.round(l.at);
      this.stops.set(at, [...(this.stops.get(at) || []), l]);
    }
  }
}

class Simulator {
  static MAX_STEPS = 9000;
  static MAX_STARTS = 90;

  // rain = geschenkte Volltreffer, slip = wie oft der Spieler danebengreift, mate = Begleiter
  constructor(data, random, { rain = 0, slip = 0.1, mate = '' } = {}) {
    this.level = Level.restore(JSON.parse(JSON.stringify(data))).begin({ rain, mate });
    this.level.track = new CoarseTrack(this.level.n);
    this.exact = new Track(this.level.n);
    this.random = random;
    this.slip = slip;
    this.wait = 0;
    this.starts = 0;
  }
  // Siegquote, volle Ablage und Abfahrten im Schnitt über mehrere Durchläufe. mates: Begleiter, die sich abwechseln
  static rate(data, runs, { mates = [''], ...options } = {}) {
    const random = new Rng(11),
      sum = { wins: 0, most: 0, starts: 0 };
    for (let i = 0; i < runs; i++) {
      const r = new Simulator(data, random, { ...options, mate: mates[i % mates.length] }).run();
      sum.wins += r.won ? 1 : 0;
      sum.most += r.most;
      sum.starts += r.starts;
    }
    return { wins: sum.wins / runs, most: sum.most / runs, starts: sum.starts / runs };
  }
  run() {
    const { level } = this;
    let won = false;
    for (let t = 0; t < Simulator.MAX_STEPS && this.starts <= Simulator.MAX_STARTS; t++) {
      if (!this.advance()) break;
      if (level.wantsMore && !level.unpack()) {
        won = true;
        break;
      }
      if (level.lit) level.look();
      if (this.wait-- > 0) continue;
      if (!this.decide()) break;
    }
    return { won, left: level.blocksLeft, most: level.peak || 0, starts: this.starts };
  }
  // Ein Schritt auf dem Band. false, wenn das Level verloren ist
  advance() {
    const { level } = this,
      { track } = level;
    for (const j of level.belt) {
      level.move(j, 1);
      for (const lane of track.stops.get(j.p) || []) level.shoot(j, lane);
    }
    for (const _ of level.settle()?.perfect || []) {
      level.countPerfect();
      level.hurtBoss();
    }
    for (const j of level.belt) if (j.p >= track.end && level.finish(j) === 'lost') return false;
    return true;
  }
  send(group, wait) {
    this.level.send(group);
    this.starts++;
    this.wait = wait;
  }
  // Was der Spieler sieht: im Dunkeln nur die Farben, die schon einmal vorne lagen, unter Tinte gar keine
  seen() {
    const { grid, lit, ink, board } = this.level,
      known = lit && new Set(lit),
      black = new Set(ink || []),
      cells =
        known || black.size
          ? board.map((c, i) => (c && ((known && !known.has(i)) || black.has(i)) ? '?' : c))
          : [...board];
    return new Board(grid.n, cells, grid.covers);
  }
  // false, wenn gar kein Zug mehr möglich ist
  decide() {
    const { level, random } = this;
    if (level.cruising) {
      const group = level.nextCruiser;
      if (group) this.send(group, 0);
      return true;
    }
    if (level.rainReady && level.freeBelt > 0 && !level.picksColor) return this.sendRainbow();
    const best = this.options()[0],
      stuck = !(best?.value > 0.15) && !level.belt.length,
      color = level.rainReady && level.freeBelt > 0 && this.rainColor(stuck);
    if (color) return this.sendRainbow(color);
    if (level.helper && (stuck || level.freePads < 2) && this.askMate(stuck)) {
      this.wait = 8;
      return true;
    }
    if (best && best.value > 0.15) this.send(best.group, 8 + random.below(10));
    else if (!level.belt.length) {
      // nichts trifft gut: die am wenigsten schlechte Figur opfern
      const group = best ? best.group : this.sacrifice();
      if (!group) return false;
      this.send(group, 10);
    }
    return true;
  }
  sendRainbow(color) {
    this.level.sendRainbow(color);
    this.wait = 6;
    return true;
  }
  // Farbe für den Regenbogen-Glibbi oder null, wenn er besser noch wartet.
  // Am besten eine, die Geparkte leert, sonst die häufigste. Ohne Not wartet er, bis er sich lohnt.
  rainColor(stuck) {
    const { level } = this,
      power = level.rainPower,
      colors = [...new Set(level.board.filter((v, i) => level.isPickable(i)).map(v => v[0]))].map(c => {
        const hits = Math.min(power, level.cellsOf(c).length);
        let left = hits,
          freed = 0;
        for (const j of level.tray) if (j.c === c && j.a && (left -= j.a) >= 0) freed++;
        return { c, hits, freed };
      }),
      best = colors.sort((a, b) => b.freed - a.freed || b.hits - a.hits)[0];
    if (!best) return null;
    const tight = level.freePads <= 2;
    return stuck || level.freePads <= 1 || (tight && best.freed) || best.hits >= power * 0.9 ? best.c : null;
  }
  // ---------- Begleiter ----------
  // true, wenn er geholfen hat. stuck: es gibt gerade keinen guten Zug
  askMate(stuck) {
    const { level } = this;
    if (this.asked === level.moves) return false;
    this.asked = level.moves;
    const ask = {
        brummer: () => this.askBrummer(),
        tinto: () => this.askTinto(),
        buhu: () => stuck && this.askBuhu(),
        frosti: () => level.tray.length && [[...level.tray].sort((a, b) => b.a - a.a)[0]],
        magnetron: () => (level.helper.shut.length || stuck) && [],
        fauchi: () => [],
        glimma: () => [],
        kranko: () => this.askKranko(),
        prismo: () => this.askPrismo()
      },
      { helper } = level,
      picked = helper.canHelp && ask[level.mate.kind]?.();
    if (!picked) return false;
    level.callMate(picked);
    return true;
  }
  // Ein Geparkter mit wenigen Schüssen verschwindet, wenn seine Farbe gefressen wird
  askBrummer() {
    const { level } = this;
    for (const j of [...level.tray].sort((a, b) => a.a - b.a)) {
      if (level.tray.some(o => o !== j && o.g === j.g)) continue;
      const at = level.board.findIndex((v, i) => v[0] === j.c && !level.isDark(i) && !level.grid.isGuarded(i));
      if (at >= 0 && level.helper.area(at).length >= j.a) return [at];
    }
    return null;
  }
  // Färbt einen Fleck so um, dass ein Geparkter leer wird
  askTinto() {
    const { level, exact, random } = this,
      front = [...level.grid.visible(exact.lanes)],
      alone = level.tray.filter(j => !level.tray.some(o => o !== j && o.g === j.g)).sort((a, b) => a.a - b.a);
    for (const j of alone.slice(0, 2))
      for (let k = 0; k < 6 && front.length; k++) {
        const at = front[random.below(front.length)],
          board = this.seen();
        for (const i of level.helper.area(at, j)) board.cells[i] = j.c;
        if (board.ride(level.nextLanes, exact.gap, [j])[0] >= j.a) return [j, at];
      }
    return null;
  }
  // Holt einen Passenden aus der zweiten oder dritten Reihe nach vorne
  askBuhu() {
    const { level, exact } = this,
      single = j => j && level.helper.isSingle(j),
      front = level.queue.map(c => c[0]).filter(single);
    for (const row of [1, 2, 3])
      for (const col of level.queue) {
        const j = col[row],
          other = front.find(o => o !== j);
        if (single(j) && !j.hid && other && this.seen().ride(level.nextLanes, exact.gap, [j])[0] >= j.a)
          return [other, j];
      }
    return null;
  }
  // Holt einen nach vorne, der gleich leer würde
  askKranko() {
    const { level, exact } = this,
      { helper } = level;
    for (const row of [1, 2, 3, 4])
      for (const col of level.queue) {
        const j = col[row];
        if (j && !j.hid && helper.accepts(0, j) && this.seen().ride(level.nextLanes, exact.gap, [j])[0] >= j.a)
          return [j];
      }
    return null;
  }
  // Die Reihe, in der am meisten von den Farben der Geparkten steht
  askPrismo() {
    const { level } = this,
      { n, board, tray, helper } = level,
      worth = row =>
        helper.area(row * n).reduce((sum, i) => sum + (tray.some(j => j.a && j.c === board[i][0]) ? 2 : 0.5), 0),
      best = [...Array(n).keys()].map(row => [worth(row), row]).sort((a, b) => b[0] - a[0])[0];
    return best[0] ? [best[1] * n] : null;
  }
  sacrifice() {
    const { level, random } = this;
    return level.line.readyGroups
      .filter(g => g.length <= level.freePads)
      .sort((x, y) => x.length - y.length || random.next() - 0.5)[0];
  }
  // Alle möglichen Abfahrten, die beste zuerst
  options() {
    const { level, exact } = this,
      ahead = this.seen(),
      out = [];
    let coming = 0; // Figuren auf dem Band, die gleich einen Platz brauchen
    for (const j of level.belt)
      if (j.c !== '*' && j.a) {
        const lanes = exact.lanesAfter(j.p, j.port);
        if (this.seen().ride(lanes, exact.gap, [j])[0] < j.a) coming++;
        ahead.ride(lanes, exact.gap, [j]);
      }
    const parked = [...new Set(level.parked.map(j => j.g))].map(g => level.startable(g)).filter(Boolean);
    for (const group of [...level.line.readyGroups, ...parked]) {
      if (group.length > level.freeBelt) continue;
      const value = this.value(group, ahead, coming);
      if (value !== null) out.push({ value, group });
    }
    return out.sort((x, y) => y.value - x.value);
  }
  value(group, ahead, coming) {
    const { level, exact, random } = this,
      tray = level.tray.includes(group[0]),
      old = tray || level.bank.includes(group[0]),
      lanes = port => (port ? exact.portLanes : exact.allLanes),
      after = ahead.clone(),
      hits = after.ride(lanes(level.nextIsPort), exact.gap, group).reduce((x, v) => x + v, 0),
      shots = group.reduce((x, j) => x + j.a, 0),
      stay = hits >= shots ? 0 : group.length,
      free = level.freePads - coming + (tray ? group.length : 0);
    if (!hits) return null;
    let v = hits / shots + Math.min(1, hits / 25) * 0.4 + random.next() * this.slip * 2;
    if (tray) return v + 0.5;
    if (old) return stay > free ? null : stay ? v - 0.35 : v + 0.3;
    if (stay > free) return null;
    if (stay) v -= 0.35;
    if (stay > free - 1) v -= 3;
    // Wer dahinter steht, zählt mit, wenn er gleich leer würde
    const next = level.queue.find(c => c[0] === group[0])?.[1],
      port = level.untilPortal === 1;
    if (next && !next.hid && !next.max && ahead.clone().ride(lanes(port), exact.gap, [next])[0] >= next.a) v += 0.2;
    return v;
  }
}
if (typeof module !== 'undefined') module.exports = Simulator;

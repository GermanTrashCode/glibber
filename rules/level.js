// Ein Level im Spiel: Brett, Schlange, Band, Ablage und alle Regeln dazu. Zeichnet nichts und spielt keine Töne.
// Die Methoden melden zurück, was passiert ist, damit match.js es zeigen und simulator.js es auswerten kann.
// Alle Felder sind einfache Werte, deshalb lässt sich ein Level mit JSON speichern und wieder laden.
class Level {
  static BELT = 5; // so viele Figuren passen aufs Band
  // Regenbogen-Glibbi: Volltreffer bis er bereit ist, Schüsse je Insel und ab welchem Level man ihm eine Farbe aussucht.
  // away gilt für alles außerhalb der Inseln: Tagesrätsel, Endlosfahrt und eigene Bilder
  static RAIN = { normal: 6, hard: 9, gift: 2, shots: [12, 20, 25, 30, 35, 40], every: 10, away: 2, pick: 5 };
  static AREA_ROWS = 3; // so viele Reihen räumt der Bummelzug
  static PORTAL = 3; // jede wievielte Fahrt durchs Portal geht
  static LAST = 5; // so viele Letzte fahren von selbst weiter, bis sie leer sind

  #track;
  #grid;
  #seen = -1;

  constructor(data) {
    Object.assign(this, data);
  }
  static create(index) {
    return new Level(new LevelBuilder(LevelPlan.forLevel(index)).build());
  }
  static daily(day) {
    return new Level(new LevelBuilder(LevelPlan.forDay(day)).build());
  }

  // Level aus einem eigenen Bild oder null, wenn es zu seinem Startwert keine Lösung gibt
  static ofPhoto(photo) {
    const data = new LevelBuilder(photo.plan).build();
    return data && new Level({ ...data, photo: photo.code });
  }

  // Angefangenes Level aus dem Spielstand
  static restore(saved) {
    const Kind = saved.endless ? Endless : Level;
    const level = new Kind({ hits: 0, ...saved });
    // Stände aus älteren Fassungen: Eis und Verbundene können aufeinander warten
    if (level.line.relax().length) level.unveil();
    // und Verbundene getrennt auf der Ablage stehen
    if (level.tray) level.tray = Level.together(level.tray);
    // Früher endete die Fahrt mit half nach der halben Runde, jetzt geht sie durchs Portal weiter
    for (const j of level.belt || [])
      if ('half' in j) {
        if (j.half) j.port = true;
        delete j.half;
      }
    return level;
  }

  // Ausgangslage: rain = geschenkte Volltreffer, extraPad = ein Ablageplatz mehr
  // mate = Begleiter, der einmal helfen darf
  begin({ rain = 0, extraPad = false, mate = '' } = {}) {
    Object.assign(this, { tray: [], bank: [], belt: [], next: [], links: {}, state: 'play' });
    Object.assign(this, { moves: 0, chain: 0, hits: 0, tense: 0, meter: Math.min(rain, this.rainNeed) });
    this.trayN = this.slots + (extraPad ? 1 : 0);
    if (extraPad) this.gift = 1;
    this.join(this.line.figures);
    if (this.special === 'dark') {
      this.lit = [];
      this.look();
    }
    if (this.special === 'boss') this.boss = Boss.start(this.foe);
    if (mate) this.mate = { kind: mate, used: 0 };
    this.unveil();
    return this;
  }

  // Merkt sich, welche Figur einer Gruppe an welcher hängt
  join(figures) {
    const last = {};
    for (const j of figures.sort((a, b) => a.id - b.id)) {
      if (last[j.g]) this.links[last[j.g]] = j.id;
      last[j.g] = j.id;
    }
  }

  // Verbundene stehen nebeneinander, auch wenn durchs Portal jemand zwischen ihnen angekommen ist
  static together(figures) {
    const groups = new Map();
    for (const j of figures) groups.set(j.g, [...(groups.get(j.g) || []), j]);
    return [...groups.values()].flatMap(group => group.sort((a, b) => a.id - b.id));
  }

  // ---------- Fragen an den Zustand ----------
  // Unter diesem Namen liegt das angefangene Level im Spielstand
  get savedAs() {
    return this.daily ? 'dayRun' : this.photo ? 'photoRun' : 'run';
  }
  // Das Bild ist weg: Zeit fürs nächste oder für den Sieg
  get wantsMore() {
    return this.grid.empty;
  }
  get track() {
    return (this.#track ??= new Track(this.n));
  }
  set track(track) {
    this.#track = track;
  }
  get grid() {
    if (this.#grid?.cells !== this.board) this.#grid = new Board(this.n, this.board, this.covers);
    return this.#grid;
  }
  get line() {
    return new Queue(this.queue);
  }
  get rainNeed() {
    return this.hard ? Level.RAIN.hard : Level.RAIN.normal;
  }
  get rainReady() {
    return this.meter >= this.rainNeed;
  }
  // Mit jeder Insel wächst der Regenbogen-Glibbi um eine Stufe
  get rainStage() {
    const { every, away, shots } = Level.RAIN;
    return this.index < 0 ? away : Math.min(shots.length - 1, Math.floor(this.index / every));
  }
  get rainPower() {
    return Level.RAIN.shots[this.rainStage];
  }
  get picksColor() {
    return this.index < 0 || this.index >= Level.RAIN.pick;
  }
  // Kann man die Farbe dieser Zelle für ihn aussuchen?
  isPickable(i) {
    return !!this.board[i] && !this.isDark(i) && !this.grid.isGuarded(i);
  }
  cellsOf(color) {
    return [...this.board.keys()].filter(i => this.board[i][0] === color && this.isPickable(i));
  }
  get parked() {
    return [...this.tray, ...this.bank];
  }
  get freeBelt() {
    return Level.BELT - this.belt.length;
  }
  get freePads() {
    return this.trayN - this.tray.length;
  }
  get blocksLeft() {
    return [this.board, ...(this.more || [])].flat().filter(Boolean).length;
  }
  get idle() {
    return this.line.isEmpty && !this.parked.length;
  }
  // So viele Abfahrten noch, bis das Portal offen ist. 0: Der Nächste fährt hinein, -1: Es kommt keins
  get untilPortal() {
    if (this.jam) return 0;
    return this.points ? Level.PORTAL - 1 - (this.turn % Level.PORTAL) : -1;
  }
  // Was über dem Loch steht: so viele fahren noch daran vorbei, bis der Nächste hineinspringt. 0: offen, -1: kein Portal.
  // Zählt erst herunter, wenn wirklich jemand vorbei ist, nicht schon beim Abfahren
  get portalSign() {
    const { door } = this.track,
      coming = this.belt.filter(j => j.p < door && j.c !== '*'),
      jumper = Math.max(...coming.filter(j => j.port).map(j => j.p)),
      groups = list => new Set(list.map(j => j.g)).size;
    if (jumper > -Infinity) return groups(coming.filter(j => !j.port && j.p > jumper));
    return this.untilPortal < 0 || this.cruising ? -1 : groups(coming) + this.untilPortal;
  }
  // Wer durchs Portal springt: die schon unterwegs sind und alle, die jetzt losfahren könnten
  get jumpers() {
    const next = this.nextIsPort && !this.cruising ? [...this.line.readyGroups.flat(), ...this.parked] : [];
    return [...this.belt.filter(j => j.port && j.p < this.track.door), ...next];
  }
  get nextIsPort() {
    return this.untilPortal === 0;
  }
  get nextLanes() {
    return this.nextIsPort ? this.track.portLanes : this.track.allLanes;
  }
  // Endspurt: Die Schlange ist leer und nur noch ein paar sind übrig. Die fahren von selbst, bis sie leer sind
  get cruising() {
    const { length } = [...this.belt, ...this.parked].filter(j => j.c !== '*');
    return this.state === 'play' && this.line.isEmpty && length > 0 && length <= Level.LAST;
  }
  // Geparkte Gruppe, die im Endspurt als Nächste losfährt
  get nextCruiser() {
    const group = this.cruising && this.parked.map(j => this.startable(j.g)).find(Boolean);
    return group && group.length <= this.freeBelt ? group : null;
  }
  onBelt(g) {
    return this.belt.some(j => j.g === g);
  }
  // Gruppe g, wenn sie gerade losfahren könnte: vorne in der Schlange oder vollständig geparkt
  startable(g) {
    const waiting = this.parked.filter(j => j.g === g);
    if (waiting.length) return this.onBelt(g) ? null : waiting.sort((a, b) => a.id - b.id);
    return this.line.group(g);
  }

  // ---------- Abfahrt ----------
  // Weg, auf dem der Nächste mit genug Abstand hinter dem Letzten startet
  get nextStart() {
    return Math.min(-this.track.lead, ...this.belt.map(j => j.p - this.track.gap));
  }
  send(group) {
    const first = !this.parked.includes(group[0]),
      port = this.nextIsPort && !this.cruising;
    let p = this.nextStart;
    if (this.points) this.turn++;
    this.jam = 0;
    for (const j of group) {
      Object.assign(j, { hid: 0, port, p, first });
      delete j.cold;
      p -= this.track.gap;
      this.belt.push(j);
    }
    const left = this.leave(new Set(group.map(j => j.id))),
      attack = this.cruising ? null : this.bossTurn();
    this.moves++;
    return { ...left, attack };
  }
  // color: nur diese Farbe, dafür auch hinter anderen Blöcken. Ohne trifft er alles, was vorne liegt.
  sendRainbow(color) {
    const id = -1000 - this.moves,
      j = { id, g: id, c: '*', a: this.rainPower, p: this.nextStart };
    if (color) j.only = color;
    this.belt.push(j);
    this.meter = 0;
    this.moves++;
    return j;
  }
  // Figuren verlassen Schlange oder Ablage, Eis daneben zählt herunter
  leave(ids) {
    const { hit, broke } = this.line.take(ids),
      fromBank = this.bank.some(j => ids.has(j.id));
    this.tray = this.tray.filter(j => !ids.has(j.id));
    if (fromBank) this.bank = this.bank.filter(j => !ids.has(j.id));
    return { hit: [...new Set(hit)].filter(e => !broke.includes(e)), broke, fromBank, shown: this.unveil() };
  }
  // Geister, die ganz vorne stehen, zeigen sich
  unveil() {
    const shown = this.queue.map(c => c[0]).filter(j => j && j.hid);
    for (const j of shown) j.hid = 0;
    return shown;
  }

  // ---------- Fahrt ----------
  // j fährt um step weiter. 'in' beim Eintauchen ins Portal, 'out' beim Auftauchen, sonst null.
  // Er wartet unten, bis am Ausgang Platz ist, damit nie zwei aufeinander fahren.
  move(j, step) {
    const { door, exit, gap } = this.track,
      dives = j.port && j.p < door;
    j.p += step;
    if (!j.port || j.p < door) return null;
    j.p = door;
    if (dives) return 'in';
    if (this.belt.some(o => o !== j && Math.abs(o.p - exit) < gap)) return null;
    Object.assign(j, { port: false, p: exit });
    return 'out';
  }
  // j kommt an einer Stelle vorbei. null, wenn nichts passiert, sonst { at, c: Farbe, shell, bang, paid }
  shoot(j, lane) {
    const at = j.only ? this.grid.targetOf(lane, j.only) : this.grid.target(lane);
    if (!j.a || at < 0 || (this.board[at][0] !== j.c && j.c !== '*')) return null;
    const v = this.board[at],
      out = { at, c: v[0], shell: v[1] === '+', bang: null, paid: [] };
    this.grid.strike(at);
    if (this.ink?.length) out.clean = this.rinse(at);
    j.a--;
    if (j.c === '*') out.paid.push(this.repay([{ c: v[0], a: 1 }]));
    if (v[1] === '!') {
      out.bang = this.grid.burst(at);
      out.paid.push(this.repay(out.bang));
    }
    return out;
  }
  // Für jeden Block, der ohne passenden Schuss verschwindet, braucht ein Glibbi derselben Farbe einen Schuss weniger.
  // So geht die Rechnung bis zum letzten Block auf. Gibt die Figuren zurück, die dadurch aus der Schlange fallen.
  repay(list) {
    const ids = new Set();
    for (const o of list)
      for (let z = 0; z < o.a; z++) for (const id of this.line.dropShot(o.c, this.parked, this.belt)) ids.add(id);
    if (!ids.size) return null;
    const gone = this.line.figures.filter(j => ids.has(j.id));
    return { gone, ...this.leave(ids) };
  }
  // Gruppen ohne Schüsse verschwinden gemeinsam. perfect: je Volltreffer eine Figur der Gruppe
  settle() {
    const all = [...this.belt, ...this.parked],
      shots = {};
    for (const j of all) shots[j.g] = (shots[j.g] || 0) + j.a;
    const gone = all.filter(j => !shots[j.g]);
    if (!gone.length) return null;
    const stays = j => shots[j.g],
      fromBank = !this.bank.every(stays);
    this.belt = this.belt.filter(stays);
    this.tray = this.tray.filter(stays);
    if (fromBank) this.bank = this.bank.filter(stays);
    const perfect = [...new Set(gone.map(j => j.g))]
      .map(g => gone.filter(j => j.g === g))
      .filter(m => m[0].c !== '*' && m.every(j => j.first))
      .map(m => m[0]);
    return { gone, fromBank, perfect };
  }
  // Volltreffer: in einer Runde leer geschossen. true, wenn der Regenbogen-Glibbi dadurch bereit wird
  countPerfect() {
    const was = this.rainReady;
    this.chain++;
    this.hits++;
    this.meter = Math.min(this.rainNeed, this.meter + 1);
    return !was && this.rainReady;
  }
  // Die Runde ist um und j hat noch Schüsse: kein Volltreffer mehr, die Serie reißt.
  // Ist er leer und wartet nur auf seinen Partner, kann das Paar es noch in der ersten Runde schaffen
  missed(j) {
    if (!j.a && j.first) return;
    j.first = false;
    this.chain = 0;
  }
  // Weg, auf dem j seine nächste Runde beginnt, mit Abstand zu allen, die gerade losgefahren sind
  lapStart(j) {
    let p = -this.track.again;
    for (const o of this.belt.filter(o => o !== j).sort((a, b) => b.p - a.p))
      if (Math.abs(o.p - p) < this.track.gap) p = o.p - this.track.gap;
    return p;
  }
  // Ende der Runde: 'again' mit Rückfahrkarte oder im Endspurt, 'gone' für den Regenbogen-Glibbi, 'lost' ohne freien Platz, sonst 'parked'
  finish(j) {
    if (j.laps > 0) {
      j.laps--;
      j.p = -this.track.again;
      return 'again';
    }
    // Wartet schon ein Partner auf der Ablage, parkt er daneben, dann fahren sie zusammen weiter
    if (j.c !== '*' && this.cruising && !this.parked.some(o => o.g === j.g)) {
      j.p = this.lapStart(j);
      this.missed(j);
      return 'again';
    }
    if (j.c !== '*' && this.freePads <= 0) {
      this.state = 'lost';
      this.by = { c: j.c, a: j.a };
      return 'lost';
    }
    this.belt = this.belt.filter(o => o !== j);
    if (j.c === '*') return 'gone';
    this.missed(j);
    this.tray = Level.together([...this.tray, j]);
    this.peak = Math.max(this.peak || 0, this.tray.length);
    return 'parked';
  }

  // ---------- Besondere Level ----------
  // Im Dunkeln geht ein Block an, sobald er vorne liegt. Gibt die neuen zurück.
  look() {
    const n = this.board.filter(Boolean).length;
    if (n === this.#seen) return [];
    this.#seen = n;
    const on = new Set(this.lit),
      add = [...this.grid.visible(this.track.lanes)].filter(i => !on.has(i));
    this.lit.push(...add);
    return add;
  }
  // Das Geschenk ist leer geräumt, das zweite Bild fällt ins Feld
  unpack() {
    if (!this.more || !this.more.length) return false;
    this.board = this.more.shift();
    return true;
  }
  // Alle paar Züge schlägt der Boss zu, solange er noch Herzen hat. null, wenn nichts passiert
  bossTurn() {
    return this.boss?.h > 0 ? Boss.of(this).turn() : null;
  }
  // null, wenn kein Boss mehr da war, sonst { left: Herzen } und beim letzten, was mit ihm verschwindet
  hurtBoss() {
    if (!this.boss || this.boss.h <= 0) return null;
    const left = --this.boss.h;
    return left ? { left } : { left, ...Boss.of(this).leave() };
  }

  // Sieht man die Farbe dieser Zelle gerade nicht?
  isDark(i) {
    return (!!this.lit && !this.lit.includes(i)) || !!this.ink?.includes(i);
  }
  // Ein Treffer wäscht die Tinte rundherum ab. Gibt die sauberen Zellen zurück
  rinse(at) {
    const clean = this.ink.filter(i => this.grid.distance(i, at) < 1.6);
    if (clean.length) this.ink = this.ink.filter(i => !clean.includes(i));
    return clean;
  }

  // ---------- Begleiter ----------
  get helper() {
    return this.mate && !this.mate.used ? Boss.of(this, this.mate.kind) : null;
  }
  // Der Begleiter hilft, picked ist, was der Spieler dafür angetippt hat
  callMate(picked) {
    const out = this.helper.help(picked);
    this.mate.used = 1;
    return out;
  }
  // Neue Blöcke in der Farbe von j brauchen Schüsse: am liebsten für einen Glibbi hinten in der Schlange
  grant(j, shots) {
    const last = this.queue
      .flatMap(col => col.map((o, r) => [r, o]))
      .filter(([r, o]) => r && o.c === j.c && o.a > 0)
      .sort((a, b) => b[0] - a[0])[0];
    (last ? last[1] : j).a += shots;
  }

  // ---------- Booster ----------
  // Wirkungsbereich von Blubberbombe und Bummelzug um die Zelle at
  area(kind, at) {
    const n = this.n,
      rows = Level.AREA_ROWS,
      row = i => (i / n) | 0,
      r = n * 0.135,
      y0 = Math.max(0, Math.min(n - rows, row(at) - 1)),
      inside = i => (kind === 'bombe' ? this.grid.distance(i, at) <= r : row(i) >= y0 && row(i) < y0 + rows),
      zone = [...this.board.keys()].filter(inside);
    return { zone, cells: zone.filter(i => this.board[i] && !this.grid.isGuarded(i)), r, y0, rows };
  }
  // Räumt Zellen jeder Farbe ab
  wipe(cells) {
    const list = cells.map(i => ({ i, c: this.board[i][0], a: Board.shotsFor(this.board[i]) }));
    for (const i of cells) this.board[i] = '';
    this.moves++;
    return { list, paid: this.repay(list) };
  }
  // Abstellgleis: Geparkte warten in der Extra-Reihe weiter, die Ablage ist leer
  shunt(figures = this.tray) {
    this.bank = [...this.bank, ...figures].sort((a, b) => a.g - b.g || a.id - b.id);
    this.tray = [];
    this.tense = 0;
  }
  // Weiterspielen nach einer Niederlage: alles von Band und Ablage kommt in die Extra-Reihe
  rescue() {
    const back = [...this.tray, ...this.belt].filter(j => j.c !== '*');
    for (const j of back) {
      delete j.p;
      j.first = false;
    }
    this.shunt(back);
    // zählt mit, denn jedes Weiterspielen wird teurer
    Object.assign(this, { belt: [], next: [], chain: 0, state: 'play', rescued: (this.rescued || 0) + 1 });
    return back;
  }
}
if (typeof module !== 'undefined') module.exports = Level;

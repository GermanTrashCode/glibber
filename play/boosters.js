// Die vier Booster im Level: Rückfahrkarte, Abstellgleis, Blubberbombe und Bummelzug.
class Boosters extends Part {
  static LIST = {
    karte: {
      name: 'Rückfahrkarte',
      cost: 80,
      lv: 2,
      tier: 0,
      text: 'Ein Glibbi fährt bis zu drei Runden, bevor er parken muss. Schießt er sich leer, zählt das als Volltreffer, außer er hat vorher schon geparkt.'
    },
    gleis: {
      name: 'Abstellgleis',
      cost: 140,
      lv: 4,
      tier: 0,
      text: 'Alle Geparkten ziehen in eine Extra-Reihe um. Die Plätze sind wieder frei.'
    },
    bombe: {
      name: 'Blubberbombe',
      cost: 120,
      lv: 7,
      tier: 1,
      text: 'Platzt, wo du willst, und nimmt alle Farben rundherum mit.'
    },
    zug: { name: 'Bummelzug', cost: 180, lv: 10, tier: 2, text: 'Fährt quer durchs Bild und räumt drei Reihen ab.' }
  };
  // prettier-ignore
  static ICON = {
  karte: '<svg viewBox="0 0 40 40"><g transform="rotate(-14 20 20)"><path d="M3 11h34v6a3.500 3.500 0 0 0 0 7v6H3v-6a3.500 3.500 0 0 0 0-7z" fill="#ffd021" stroke="#17323a" stroke-width="2.200" stroke-linejoin="round"/><path d="M26 25a7 7 0 1 1 .6-8" fill="none" stroke="#e0203a" stroke-width="3.600" stroke-linecap="round"/><path d="M29.500 12.500l-1 7-6-3z" fill="#e0203a"/></g></svg>',
  gleis: '<svg viewBox="0 0 40 40"><path d="M9 38L15 3M31 38L25 3" stroke="#17323a" stroke-width="4"/><path d="M8 33h24M10 25h20M12 17h16M14 9h12" stroke="#a8612c" stroke-width="4" stroke-linecap="round"/><rect x="11" y="11" width="18" height="17" rx="8" fill="#4be03a" stroke="#17323a" stroke-width="2"/><path d="M14.500 19q2-2 4 0M21.500 19q2-2 4 0" fill="none" stroke="#17323a" stroke-width="2" stroke-linecap="round"/><path d="M29 10h6l-6 7h6" fill="none" stroke="#fff" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"/></svg>',
  bombe: '<svg viewBox="0 0 40 40"><circle cx="19" cy="23" r="14" fill="#ff5cae" stroke="#17323a" stroke-width="2.200"/><path d="M10 19c1-5 5-7 8-7" fill="none" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/><circle cx="15" cy="24" r="2" fill="#17323a"/><circle cx="24" cy="24" r="2" fill="#17323a"/><circle cx="19.500" cy="29" r="2.200" fill="#17323a"/><path d="M25 11c1-5 5-6 7-5" fill="none" stroke="#17323a" stroke-width="3" stroke-linecap="round"/><path d="M34 1l1 3.500 3.500 1-3.500 1.500-1 3.500-1.500-3.500L29 5.500l3.500-1z" fill="#ffd021" stroke="#17323a" stroke-width="1"/></svg>',
  zug: '<svg viewBox="0 0 40 40" stroke="#17323a" stroke-width="2" stroke-linejoin="round"><rect x="4" y="8" width="14" height="22" rx="3" fill="#ff4058"/><rect x="7" y="12" width="8" height="8" rx="2" fill="#bff0ff"/><rect x="17" y="17" width="19" height="13" rx="5" fill="#ff4058"/><path d="M27 17l-2-9h9l-2 9z" fill="#ffd021"/><circle cx="11" cy="32" r="5" fill="#ffd021"/><circle cx="22" cy="33" r="4" fill="#ffd021"/><circle cx="31" cy="33" r="4" fill="#ffd021"/></svg>'
};
  // prettier-ignore
  static UPGRADE_ICON = { schatz: '<svg viewBox="0 0 40 40"><path d="M4 18h32v15a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" fill="#b8692e" stroke="#4a2412" stroke-width="2"/><path d="M4 18c0-8 4-12 9-12h14c5 0 9 4 9 12z" fill="#d98540" stroke="#4a2412" stroke-width="2"/><rect x="16" y="14" width="8" height="10" rx="2" fill="#ffd021" stroke="#4a2412" stroke-width="2"/></svg>', platz: '<svg viewBox="0 0 40 40"><ellipse cx="20" cy="25" rx="17" ry="9" fill="#5fcf3a" stroke="#1d5a1c" stroke-width="2"/><ellipse cx="20" cy="24" rx="9" ry="4.500" fill="none" stroke="#fff27a" stroke-width="3"/><path d="M20 4v13M14 12l6 6 6-6" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>' };
  static MAX_PER_LEVEL = 2;
  static ORDER = Object.keys(Boosters.LIST).sort((a, b) => Boosters.LIST[a].lv - Boosters.LIST[b].lv);

  constructor(game) {
    super(game);
    this.mode = null; // gewählter Booster, der noch ein Ziel braucht
    this.target = -1; // Zelle unter dem Finger beim Zielen
  }
  // Blubberbombe und Bummelzug werden ins Bild gezielt
  get aiming() {
    return this.mode === 'bombe' || this.mode === 'zug';
  }
  // Grund, warum ein Booster gerade nicht geht, sonst leer
  refusal(kind) {
    const { cost, lv } = Boosters.LIST[kind],
      name = tr(Boosters.LIST[kind].name),
      { save, level } = this;
    if (this.progress.locked('boost', kind)) return tr('{name} gibt es ab Spielerlevel {lv}.', { name, lv });
    if ((level.used?.[kind] || 0) >= Boosters.MAX_PER_LEVEL) return tr('{name} geht nur zweimal pro Level.', { name });
    if (!save.boosts[kind] && save.coins < cost) return tr('{name} kostet {cost} Münzen.', { name, cost });
    return '';
  }
  use(kind) {
    this.sound.wake();
    if (!this.level || this.level.state !== 'play') return;
    const { screen } = this;
    this.companions.cancel();
    this.rainbow.cancel();
    if (this.mode === kind) return this.cancel();
    if (this.mode) this.gfx.aim();
    const no = this.refusal(kind);
    if (no) {
      this.sfx.no();
      return screen.tip(no, 3);
    }
    if (kind === 'gleis') return this.openSiding();
    this.mode = kind;
    this.target = -1;
    screen.hud();
    const ask = {
      karte: tr('Wer bekommt die Rückfahrkarte?'),
      bombe: tr('Zieh den Kreis übers Bild und lass los.'),
      zug: tr('Wähl die Reihen im Bild und lass los.')
    };
    screen.tip(ask[kind], 5);
  }
  cancel() {
    if (!this.mode) return;
    this.mode = null;
    this.gfx.aim();
    this.screen.hideTip();
    this.screen.hud();
  }
  spend(kind) {
    const { save, level } = this;
    level.used = { ...level.used, [kind]: (level.used?.[kind] || 0) + 1 };
    if (save.boosts[kind] > 0) save.boosts[kind]--;
    else save.coins -= Boosters.LIST[kind].cost;
    this.mode = null;
    this.gfx.aim();
    this.screen.hideTip();
    this.screen.hud();
    this.progress.store();
  }

  // ---------- Rückfahrkarte ----------
  giveTicket(j) {
    const group = this.level.startable(j.g);
    if (!group) {
      this.match.refuse(j);
      return this.screen.tip(tr('Der kann gerade nicht losfahren.'));
    }
    if (!this.match.launch(group)) return;
    // Aus der Schlange zählt Leerschießen in allen drei Runden als Volltreffer. Wer schon geparkt hat, bekommt keinen mehr
    for (const o of group) o.laps = 2;
    this.spend('karte');
  }

  // ---------- Abstellgleis ----------
  openSiding() {
    const { level } = this;
    if (!level.tray.length) {
      this.sfx.no();
      return this.screen.tip(tr('Es parkt gerade niemand.'));
    }
    for (const j of level.tray) this.gfx.dolls.view(j).hop = 0.42;
    level.shunt();
    level.moves++;
    this.gfx.bank();
    this.$('app').classList.remove('danger');
    this.spend('gleis');
    this.sfx.phew();
    [392, 523].forEach((f, i) => this.sound.tone(f, f, 0.16, 0.08, 'square', i * 0.16));
    this.screen.tip(tr('Freie Plätze! Deine Glibbis warten auf dem Abstellgleis.'), 4);
  }

  // ---------- Blubberbombe und Bummelzug ----------
  aim(x, y) {
    this.target = this.gfx.cellAt(x, y);
    if (this.target >= 0) this.gfx.aim(this.mode, this.target, this.level.area(this.mode, this.target));
  }
  fire() {
    const kind = this.mode,
      at = this.target,
      { level } = this;
    this.target = -1;
    if (at < 0) return;
    const area = level.area(kind, at);
    if (!area.cells.length) {
      this.sfx.no();
      return this.screen.tip(tr('Hier gibt es nichts abzuräumen.'));
    }
    const bomb = kind === 'bombe',
      { list, paid } = level.wipe(area.cells),
      middle = (level.n >> 1) * level.n + (level.n >> 1);
    for (const o of list) this.gfx.wipe(kind, o.i, o.c, at, area);
    this.match.showPaid(paid);
    this.match.freeze = bomb ? 0.9 : 1.5;
    this.gfx.boom(kind, at, area);
    if (bomb) this.playBomb();
    else this.playTrain();
    if (level.boss && area.zone.includes(middle))
      setTimeout(() => this.level === level && this.match.hurtBoss(), bomb ? 450 : 700);
    this.spend(kind);
  }
  playBomb() {
    this.sound.tone(900, 180, 0.42, 0.1);
    setTimeout(() => {
      this.sfx.smash();
      this.sound.tone(160, 60, 0.3, 0.25);
      for (let i = 0; i < 5; i++) setTimeout(() => this.sfx.pop(), i * 60);
    }, 430);
  }
  playTrain() {
    for (const at of [0, 0.28]) for (const f of [523, 659, 784]) this.sound.tone(f, f * 0.99, 0.2, 0.06, 'square', at);
    for (let i = 0; i < 12; i++)
      setTimeout(
        () => {
          this.sound.click(0.05, 0.16, 700);
          this.sfx.pop();
        },
        250 + i * 85
      );
  }
}

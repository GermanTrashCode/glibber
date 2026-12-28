// Glibbi-Wünsche: drei Bewohner der Insel haben je einen kleinen Auftrag. Erfüllt gibt er Münzen und Erfahrung.
class Wishes extends Part {
  static WHO = {
    r: ['Rubi', 'Räum {n} rote Blöcke ab, das ist meine Farbe!'],
    g: ['Grummel', 'Räum {n} grüne Blöcke ab, das ist meine Farbe!'],
    b: ['Blubb', 'Räum {n} blaue Blöcke ab, das ist meine Farbe!'],
    y: ['Zitro', 'Räum {n} gelbe Blöcke ab, das ist meine Farbe!'],
    k: ['Pinki', 'Räum {n} rosa Blöcke ab, das ist meine Farbe!']
  };

  constructor(game) {
    super(game);
    // Jede Art liefert { n, coins, ep, … } oder nichts, wenn sie gerade nicht passt
    this.kinds = {
      pet: {
        make: () => (this.save.wished ? null : { n: 3, coins: 25, ep: 8 }),
        text: () => tr('Stups auf der Insel dreimal einen Glibbi an.')
      },
      hits: {
        make: () => ({ n: Wishes.between(5, 9), coins: 50, ep: 10 }),
        text: w => tr('Schaff {n} Volltreffer.', w)
      },
      chain: { make: () => ({ n: 1, coins: 60, ep: 12 }), text: () => tr('Schaff drei Volltreffer hintereinander.') },
      wins: { make: () => ({ n: 2, coins: 60, ep: 12 }), text: () => tr('Schaff zwei neue Level.') },
      first: {
        make: () => this.save.level > 4 && { n: 1, coins: 60, ep: 12 },
        text: () => tr('Schaff ein neues Level im ersten Versuch.')
      },
      calm: {
        make: () => this.save.level > 4 && { n: 1, coins: 70, ep: 14 },
        text: () => tr('Gewinne ein neues Level, in dem nie mehr als drei Glibbis parken.')
      },
      pure: {
        make: () => this.save.rank > 3 && { n: 1, coins: 50, ep: 10 },
        text: () => tr('Gewinne ein neues Level ganz ohne Booster.')
      },
      rain: { make: () => ({ n: 2, coins: 50, ep: 10 }), text: () => tr('Schick den Regenbogen-Glibbi zweimal los.') },
      color: {
        make: c => ({ n: c === 'k' ? 60 : 100, coins: 45, ep: 10 }),
        text: w => tr(Wishes.WHO[w.who][1], w)
      },
      ice: {
        make: () => this.save.level > 4 && { n: 4, coins: 45, ep: 10 },
        text: () => tr('Brich vier Eisblöcke auf.')
      },
      open: {
        make: () => this.save.level > 8 && { n: 2, coins: 45, ep: 10 },
        text: () => tr('Öffne zwei Schlösser oder Netze.')
      },
      day: { make: () => this.save.level > 4 && { n: 1, coins: 40, ep: 10 }, text: () => tr('Löse ein Tagesrätsel.') },
      deco: {
        make: () => {
          const id = Wishes.pick(this.affordable(Items.DECO, 900));
          return id && { n: 1, id, coins: Math.round(Items.DECO[id].cost * 0.04) * 10, ep: 20 };
        },
        text: w => tr('Ich träume von dieser Deko auf der Insel: {name}.', { name: tr(Items.DECO[w.id].name) })
      },
      hat: {
        make: () => {
          const id = Wishes.pick(this.affordable(Items.HAT, 700));
          return id && { n: 1, id, coins: Math.round(Items.HAT[id].cost * 0.04) * 10, ep: 20 };
        },
        text: w => tr('So etwas würde ich gern tragen: {name}.', { name: tr(Items.HAT[w.id].name) })
      }
    };
  }
  fulfilled(w) {
    if (this.$('home').hidden) {
      this.screen.tip(tr('Wunsch von {name} erfüllt!', { name: this.name(w) }), 3);
      this.sfx.phew();
    } else setTimeout(() => this.home.refresh(), 0);
  }
  static pick(l) {
    return l[Math.floor(Math.random() * l.length)];
  }
  static between(a, b) {
    return a + Math.floor(Math.random() * (b - a + 1));
  }
  affordable(L, max) {
    return Object.keys(L)
      .filter(id => L[id].lv <= this.save.rank && !L[id].season && !this.save.own[id] && L[id].cost <= max)
      .sort((a, b) => L[a].cost - L[b].cost)
      .slice(0, 3);
  }
  fresh(old) {
    const busy = this.save.wish,
      who = Wishes.pick(Object.keys(Wishes.WHO).filter(c => !busy.some(w => w.who === c) && (!old || c !== old.who))),
      kinds = Object.keys(this.kinds).filter(k => !busy.some(w => w.kind === k) && (!old || old.kind !== k)),
      first = kinds.includes('pet') && !this.save.wished;
    for (let t = 0; t < 60; t++) {
      const kind = first && !t ? 'pet' : Wishes.pick(kinds),
        o = this.kinds[kind].make(who);
      if (o) return { who, kind, have: 0, ...o };
    }
    return { who, kind: 'hits', have: 0, n: 6, coins: 50, ep: 10 };
  }
  get open() {
    return this.save.level >= 3;
  }
  name(w) {
    return Wishes.WHO[w.who][0];
  }
  text(w) {
    return this.kinds[w.kind].text(w);
  }
  full(w) {
    return w.have >= w.n;
  }
  fill() {
    if (!this.open) return;
    this.save.wish = this.save.wish.filter(w => this.kinds[w.kind]);
    let add = 0;
    while (this.save.wish.length < 3) {
      this.save.wish.push(this.fresh());
      add = 1;
    }
    if (add) this.progress.store();
    this.look();
  }
  look() {
    // Deko und Kostüme zählen nach dem, was wirklich dasteht oder gekauft ist
    for (const w of this.save.wish)
      if (
        !this.full(w) &&
        (w.kind === 'deco'
          ? Object.values(this.save.deco).some(l => Object.values(l).includes(w.id))
          : w.kind === 'hat' && this.save.own[w.id])
      ) {
        w.have = 1;
        this.fulfilled(w);
      }
  }
  note(kind, n = 1, c) {
    for (const w of this.save.wish)
      if (w.kind === kind && !this.full(w) && (kind !== 'color' || w.who === c)) {
        w.have = Math.min(w.n, w.have + n);
        if (this.full(w)) this.fulfilled(w);
      }
  }
  swap(i) {
    const old = this.save.wish.splice(i, 1)[0];
    this.save.wish.splice(i, 0, this.fresh(old));
    this.progress.store();
  }
  claim(i) {
    const w = this.save.wish[i];
    if (!w || !this.full(w)) return null;
    this.save.coins += w.coins;
    this.save.xp += w.ep;
    this.save.wished = (this.save.wished || 0) + 1;
    this.swap(i);
    return w;
  }
  get ready() {
    return this.save.wish.filter(w => this.full(w)).length;
  }
}

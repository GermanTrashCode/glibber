// Ein laufendes Level: nimmt Züge entgegen, bewegt das Band und zeigt, was die Regeln in Level melden.
class Match extends Part {
  // Preis fürs Weiterspielen: auf jeder Insel mehr, im selben Level jedes Mal doppelt. away: außerhalb der Inseln
  static CONTINUE = { base: 200, island: 100, away: 300 };
  static SPECIAL = {
    gift: ['Das Geschenk', 'Pack es aus! Darin steckt ein zweites Bild. Halte Plätze frei.'],
    dark: ['Nachtschicht', 'Es ist dunkel. Du siehst nur die Farben, die vorne liegen.'],
    brummer: ['Boss Brummer', 'Er legt Blöcke nach. Volltreffer vertreiben ihn.'],
    tinto: ['Boss Tinto', 'Er verspritzt Tinte. Merk dir die Farben! Volltreffer vertreiben ihn.'],
    buhu: ['Boss Buhu', 'Er vertauscht die Vordersten. Volltreffer vertreiben ihn.'],
    frosti: ['Boss Frosti', 'Er friert Reihen zu. Zieh daneben, dann bricht das Eis. Volltreffer vertreiben ihn.'],
    magnetron: [
      'Boss Magnetron',
      'Er reißt Portale auf. Wer hineinfährt, lässt die obere Seite aus. Volltreffer vertreiben ihn.'
    ],
    fauchi: ['Boss Fauchi', 'Er backt Blöcke hart, dann brauchen sie zwei Treffer. Volltreffer vertreiben ihn.'],
    glimma: ['Boss Glimma', 'Sie versteckt Glibbis in der Schlange. Merk dir die Farben! Volltreffer vertreiben sie.'],
    kranko: ['Boss Kranko', 'Er hebt Vorderste zwei Reihen nach hinten. Volltreffer vertreiben ihn.'],
    prismo: ['Boss Prismo', 'Der Kristallkönig kann die Tricks der anderen Bosse. Zehn Volltreffer vertreiben ihn.']
  };
  // Beim ersten Streich eines Bosses erklärt ein Satz, was gerade passiert ist
  static TRICKS = {
    brummer: 'Neue Blöcke! Ein Glibbi hinten hat dafür mehr Schuss bekommen.',
    tinto: 'Tinte! Triff den Fleck, dann siehst du die Farben wieder.',
    buhu: 'Buh! Zwei Vorderste haben die Reihe getauscht.',
    frosti: 'Zugefroren! Zieh daneben, dann bricht das Eis.',
    magnetron: 'Ein Portal! Der Nächste springt von rechts nach links.',
    fauchi: 'Hart gebacken! Diese Blöcke brauchen zwei Treffer. Ein Glibbi hat dafür mehr Schuss bekommen.',
    glimma: 'Licht aus! Ein paar Glibbis haben sich versteckt.',
    kranko: 'Hoch damit! Ein Vorderster steht jetzt zwei Reihen weiter hinten.'
  };

  constructor(game) {
    super(game);
    this.fast = false; // Finger liegt auf dem Feld
    this.speed = 1;
    this.freeze = 0; // Sekunden, die das Band für eine Szene anhält
    this.sprint = null; // Level, in dem der Endspurt schon angesagt ist
    this.beat = 0; // Herzschlag bei voller Ablage
    this.gfx.opened = kind => this.coverOpened(kind);
  }

  // ---------- Start ----------
  // index: Levelnummer, 'day', 'ride' oder ein eigenes Bild (Photo), saved: angefangenes Level aus dem Spielstand
  start(index, saved) {
    this.screen.veil();
    this.home.busy = false;
    const old = saved && saved.v === 6,
      level = old ? Level.restore(saved) : this.fresh(index);
    this.game.level = level;
    this.companions.picked = null;
    if (old) this.companions.join(level);
    else this.prepare(level);
    Object.assign(this, { fast: false, speed: 1, freeze: 0 });
    this.boosters.mode = null;
    this.rainbow.reset();
    this.coach.hide();
    this.lessons.pause = 1;
    this.gfx.open(level);
    this.screen.showMatch(level);
    this.progress.store();
    if (!old) this.announce(level);
  }
  fresh(index) {
    if (index === 'day') return Level.daily(LevelPlan.today());
    if (index instanceof Photo) return Level.ofPhoto(index);
    return index === 'ride' ? this.ride.begin() : Level.create(index);
  }
  prepare(level) {
    const { save } = this,
      { index } = level,
      normal = index >= 0 && !level.daily;
    let extraPad = false;
    if (normal) {
      const tries = (save.tries[index] = (save.tries[index] || 0) + 1);
      extraPad = index >= save.level && tries > (level.hard ? 6 : 4);
    }
    level.begin({
      rain: normal ? Math.min(Level.RAIN.gift, save.streak) : 0,
      extraPad,
      mate: normal ? this.companions.current : ''
    });
    if (index === 1 && !save.learn.rain) level.meter = level.rainNeed; // zum Üben ist er im zweiten Level sofort bereit
  }
  announce(level) {
    const { screen } = this;
    if (level.endless) screen.popTop(tr('Endlosfahrt'), 2);
    else if (level.daily) {
      screen.popTop(tr(level.theme), 2);
      screen.tip(tr(level.foe ? Match.SPECIAL[level.foe][1] : LevelPlan.dayInfo(level.daily).text), 6);
    } else if (level.special) {
      const [title, text] = Match.SPECIAL[level.foe || level.special];
      screen.popTop(tr(title), 3);
      screen.tip(tr(text), 7);
    } else if (level.gift) screen.tip(tr('Geschenk: Heute hast du einen Ablageplatz mehr.'), 5);
    else if (level.hard) screen.tip(tr('Superschwer! Plane die Ablage gut.'), 4);
    else if (level.index > 0 && level.rainStage > 0 && level.index === level.rainStage * Level.RAIN.every)
      screen.tip(tr('Dein Regenbogen-Glibbi ist gewachsen! Er schafft jetzt {n} Blöcke.', { n: level.rainPower }), 5);
  }
  again() {
    const { level } = this;
    if (level.endless) this.ride.record(level);
    this.start(level.endless ? 'ride' : level.photo ? Photo.parse(level.photo) : level.daily ? 'day' : level.index);
  }

  // ---------- Züge ----------
  tap(j) {
    const { level } = this;
    if (!j || level.state !== 'play') return;
    if (j.max && !this.companions.wants) {
      this.gfx.nope(j);
      this.sfx.crack();
      return this.screen.tip(tr('Noch {n}-mal daneben ziehen, dann bricht das Eis.', { n: j.ice }));
    }
    if (this.companions.wants) return this.companions.aiming ? undefined : this.companions.pick(j);
    if (this.boosters.mode === 'karte') return this.boosters.giveTicket(j);
    if (this.boosters.mode) return;
    const group = level.startable(j.g);
    if (group) return this.launch(group, true);
    this.refuse(j);
    if (level.onBelt(j.g)) this.screen.tip(tr('Der Partner fährt noch.'));
    else if (level.queue.some(c => c[0] === j)) this.screen.tip(tr('Verbunden: Der Partner ist noch blockiert.'));
  }
  refuse(j) {
    this.gfx.nope(j);
    this.sfx.no();
  }
  // remember: Ist das Band voll, wird der Zug vorgemerkt
  launch(group, remember) {
    const { level } = this,
      { g } = group[0];
    if (level.freeBelt < group.length) {
      if (remember && level.next.length < 3 && !level.next.includes(g)) {
        level.next.push(g);
        this.sfx.park();
        this.screen.tip(tr('Vorgemerkt. Startet, sobald Platz ist.'));
      } else {
        this.gfx.full();
        this.sfx.no();
      }
      return false;
    }
    const out = level.send(group);
    for (const j of group) this.gfx.launch(j, j.p);
    this.showLeave(out);
    if (out.attack) this.showAttack(out.attack);
    this.sfx.go();
    this.progress.store();
    return true;
  }
  launchRemembered() {
    const { level } = this;
    if (!level.next.length) return;
    const group = level.startable(level.next[0]);
    if (!group || !group.length) level.next.shift();
    else if (level.freeBelt >= group.length) {
      level.next.shift();
      this.launch(group);
    }
  }

  // Endspurt: Die Letzten fahren von selbst, bis sie leer sind
  cruise() {
    const { level } = this;
    if (!level.cruising) return;
    if (this.sprint !== level) {
      this.sprint = level;
      this.screen.popTop(tr('Endspurt!'), 2);
    }
    const group = level.nextCruiser;
    if (group) this.launch(group);
  }

  // ---------- Zeit ----------
  tick(dt) {
    if (this.coach.on) {
      this.fast = false;
      return;
    }
    if (this.freeze > 0) {
      this.freeze -= dt;
      return;
    }
    if (this.lessons.tick(dt)) return;
    this.tension(dt);
    this.mood();
    this.$('app').classList.toggle('fast', this.fast);
    this.launchRemembered();
    this.cruise();
    this.moveBelt(dt);
    this.settle();
    if (!this.finishRides()) return;
    const { level } = this;
    if (level.wantsMore) {
      const next = level.unpack();
      if (next) return level.endless ? this.showNextPicture(next) : this.showSecondPicture();
      this.win();
    }
    if (level.lit && level.state === 'play') this.showLit(level.look());
    // Ist nichts mehr zu entscheiden, läuft das Band schneller
    this.speed = level.idle || level.cruising ? 1.8 : 1;
  }
  // Zeitlupe, wenn der Letzte ohne freien Platz ankommt
  get isDramatic() {
    const { level } = this;
    return (
      !this.fast &&
      !level.cruising &&
      level.freePads <= 0 &&
      level.belt.some(j => j.a && !j.laps && j.c !== '*' && j.p > level.track.end - level.n * 0.75)
    );
  }
  moveBelt(dt) {
    const { level } = this,
      pace = this.fast ? 2.4 : this.isDramatic ? 0.45 : 1,
      step =
        level.n *
        0.95 *
        dt *
        this.speed *
        pace *
        (this.boosters.aiming || this.rainbow.aiming || this.companions.wants ? 0.12 : 1),
      passed = [];
    for (const j of level.belt) {
      const from = j.p;
      const jump = level.move(j, step);
      if (jump) {
        this.gfx.portal.jump(j, jump);
        this.sfx.portal(jump);
      }
      if (jump === 'out') continue;
      if (j.a)
        for (const lane of level.track.lanes)
          if (lane.at > from && lane.at <= j.p) passed.push([lane.at - from, j, lane]);
    }
    passed.sort((a, b) => a[0] - b[0]);
    for (const [, j, lane] of passed) {
      const shot = level.shoot(j, lane);
      if (shot) this.showShot(j, lane, shot);
    }
  }
  settle() {
    const out = this.level.settle();
    if (!out) return;
    out.gone.forEach(j => this.gfx.bye(j));
    if (out.fromBank) this.gfx.bank();
    out.perfect.forEach(j => this.perfect(j));
  }
  // false, wenn das Level verloren ist
  finishRides() {
    const { level, gfx } = this;
    for (const j of [...level.belt]) {
      if (j.p < level.track.end) continue;
      const end = level.finish(j);
      if (end === 'lost') {
        this.lose();
        return false;
      }
      if (end === 'again') {
        gfx.launch(j, j.p);
        this.sfx.go();
      } else if (end === 'gone') gfx.bye(j);
      else {
        gfx.park(j);
        gfx.dolls.view(j).sq = 0.25;
        this.sfx.park();
        this.progress.store();
      }
    }
    return true;
  }
  // letzter Platz weg: Herzschlag, rotes Licht, und Erleichterung, wenn es noch klappt
  tension(dt) {
    const { level } = this,
      hot = level.freePads <= 0 && !level.cruising;
    this.$('app').classList.toggle('danger', hot);
    if (hot) {
      level.tense = 1;
      this.beat -= dt;
      if (this.beat <= 0) {
        this.beat = 0.85;
        this.sfx.heart();
      }
    } else this.beat = 0;
    if (level.tense && level.freePads >= 2) {
      level.tense = 0;
      this.save.coins += 5;
      this.sfx.phew();
      this.screen.hud();
      this.screen.popMiddle(tr('Puh! +5'), 3);
    }
  }
  // Musik folgt dem Spiel: Serien machen sie dichter, eine volle Ablage lässt sie treiben
  mood() {
    const { level } = this;
    if (!this.$('home').hidden) return this.music.mood('island');
    if (!level || level.state === 'lost') return this.music.mood('hush');
    const heat = Math.min(1, level.chain / 4 + (level.belt.length > 2 ? 0.25 : 0));
    this.music.mood(level.freePads <= 0 ? 'danger' : 'level', heat);
  }

  // ---------- Zeigen, was passiert ist ----------
  showLeave({ hit, broke, fromBank, shown }) {
    if (fromBank) this.gfx.bank();
    for (const e of hit) {
      this.gfx.iceHit(e);
      this.sfx.crack();
    }
    for (const e of broke) {
      this.gfx.iceBreak(e);
      this.sfx.smash();
      this.wishes.note('ice');
    }
    for (const j of shown) this.gfx.unveil(j);
  }
  showPaid(paid) {
    if (!paid) return;
    paid.gone.forEach(j => this.gfx.bye(j));
    this.showLeave(paid);
  }
  showShot(j, lane, { at, c, shell, bang, paid, clean }) {
    if (clean?.length) this.gfx.lit(clean);
    if (shell) {
      this.gfx.crack(j, lane.at, at, c);
      this.sfx.crack();
    } else {
      this.gfx.shot(j, lane.at, at, c);
      this.sfx.pop();
      this.wishes.note('color', 1, c);
    }
    if (this.level.endless) this.screen.levelTag();
    paid.forEach(p => this.showPaid(p));
    if (bang) {
      this.gfx.blow(at, bang);
      this.sfx.bang();
    }
  }
  showLit(cells) {
    if (cells.length) this.gfx.lit(cells);
  }
  showSecondPicture() {
    this.freeze = 1;
    this.gfx.party();
    this.gfx.refill();
    this.sfx.win();
    this.screen.popTop(tr('Überraschung!'), 3);
    this.progress.store();
  }
  // Endlosfahrt: Das nächste Bild fällt herunter, eine neue Schlange fährt ein
  showNextPicture(cells) {
    const coins = this.ride.reward();
    this.freeze = 0.7;
    this.gfx.restock(cells);
    this.sfx.win();
    this.screen.popTop(tr('Nächstes Bild!') + (coins ? ' +' + coins : ''), 3);
    this.screen.hud();
    this.progress.store();
  }
  showAttack(out) {
    const { kind } = out;
    if (kind === 'brummer') {
      this.gfx.grow(out.cells, out.c);
      this.gfx.dolls.view(out.j).sq = -0.25;
    } else this.gfx.trick(out);
    for (const j of out.shown || []) this.gfx.unveil(j);
    this.gfx.bossAct('spit');
    this.sfx.trick(kind);
    if (this.save.seen[kind]) return;
    this.save.seen[kind] = 1;
    this.screen.tip(tr(Match.TRICKS[kind]), 5);
  }
  coverOpened(kind) {
    this.sfx.smash();
    this.wishes.note('open');
    this.screen.popTop(kind === 'lock' ? tr('Offen!') : tr('Netz gerissen!'), 2);
  }
  hurtBoss(j) {
    const { level } = this;
    const out = level.hurtBoss();
    if (!out) return;
    this.gfx.bossAct(level.boss.h ? 'hit' : 'gone', j);
    if (out.left) return;
    this.gfx.tidy(out);
    for (const o of out.shown || []) this.gfx.unveil(o);
    this.sfx.smash();
    const more = level.index >= this.save.level ? 60 : 0;
    this.save.coins += more;
    setTimeout(() => this.screen.popMiddle(tr('Vertrieben!') + (more ? ' +60' : ''), 4, 0.4), 350);
  }
  // Volltreffer hintereinander werden lauter, zusammen füllen sie den Regenbogen
  perfect(j) {
    const { level } = this,
      ready = level.countPerfect(),
      words = ['Volltreffer!', 'Doppelt!', 'Dreifach!', 'Wahnsinn!', 'Glibbermania!'];
    this.sfx.hit(level.chain);
    this.gfx.burst(j, Math.min(5, level.chain));
    this.hurtBoss(j);
    this.wishes.note('hits');
    if (level.chain === 3) this.wishes.note('chain');
    this.screen.pop(tr(words[Math.min(4, level.chain - 1)]), this.gfx.screen(j), level.chain);
    this.screen.hud();
    if (ready) {
      this.sfx.rain();
      this.screen.tip(tr('Regenbogen-Glibbi bereit! Tippe unten links.'), 4);
    }
  }

  // ---------- Ende ----------
  lose() {
    const { level } = this;
    this.gfx.shake();
    this.sfx.lose();
    this.mood();
    this.progress.store();
    setTimeout(() => {
      if (this.level === level && level.state === 'lost') level.endless ? this.ride.endCard() : this.menu.lostCard();
    }, 650);
  }
  // Weiterspielen für Münzen: alles wartet in der Extra-Reihe, die Plätze sind wieder frei
  get price() {
    const { base, island, away } = Match.CONTINUE,
      { index, rescued = 0 } = this.level,
      first = index < 0 ? away : base + island * Math.min(5, Math.floor(index / World.SIZE));
    return first * 2 ** rescued;
  }
  rescue() {
    const { price } = this;
    if (this.save.coins < price) return;
    this.save.coins -= price;
    for (const j of this.level.rescue()) this.gfx.dolls.view(j).hop = 0.42;
    this.gfx.bank();
    this.$('app').classList.remove('danger');
    this.screen.closeModal();
    this.screen.hud();
    this.progress.store();
    this.sfx.phew();
    this.mood();
    this.screen.tip(tr('Fünf freie Plätze! Deine Glibbis warten in der blauen Reihe.'), 5);
  }
  win() {
    const { level } = this;
    if (level.state === 'won') return;
    level.state = 'won';
    level.belt.forEach(j => this.gfx.bye(j));
    level.belt = [];
    this.$('app').classList.remove('danger', 'fast');
    const photo = level.photo && Photo.parse(level.photo),
      result = photo ? this.photos.reward(level) : level.daily ? this.daily.reward(level) : this.reward(level);
    this.save.xp += result.ep;
    this.save.coins += result.got;
    this.progress.store();
    const round = level.daily || photo ? 0 : Math.floor(level.index / World.SIZE);
    setTimeout(() => {
      if (this.level !== level) return;
      this.sfx.win();
      this.gfx.party();
      this.gfx.trophy(this.world.statues.create(photo || new Picture(level.name), round, false));
    }, 250);
    setTimeout(
      () => {
        if (this.level !== level || this.$('game').hidden) return;
        if (photo) return this.photos.wonCard(result, photo);
        this.home.show(level.daily ? result : { ...result, from: this.gfx.trophyAt() });
      },
      level.daily ? 2100 : 1750
    );
  }
  // Belohnung für ein normales Level, Wiederholungen geben nur wenig
  reward(level) {
    const { save, wishes } = this,
      { index, hard } = level;
    if (index < save.level) return { i: index, got: 10, ep: 10, fresh: false };
    const first = save.tries[index] < 2,
      // ab der siebten Insel gibt es auf jeder Insel etwas mehr
      far = Math.max(0, Math.min(15, Math.floor(index / World.SIZE) + 1) - 6),
      gain = (hard ? 60 : 0) + 40 + Math.min(60, index * 5) + 10 * far;
    let got = Math.round(gain * (1 + (save.up.schatz || 0) * 0.1));
    wishes.note('wins');
    if (first) wishes.note('first');
    if (!level.used) wishes.note('pure');
    if ((level.peak || 0) < 4 && !level.bank.length) wishes.note('calm');
    save.level = index + 1;
    save.streak = Math.min(99, save.streak + 1);
    if (save.level % World.SIZE === 0) got += 150;
    const ep = 30 + Math.min(20, 2 * level.hits) + (hard ? 25 : 0) + (first ? 10 : 0);
    return { i: index, got, ep, fresh: true };
  }
}

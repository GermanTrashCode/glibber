// Die Insel: Knöpfe, Inselwechsel, Antippen von Bildern und Rückkehr aus einem Level.
class Home extends Part {
  constructor(game) {
    super(game);
    this.busy = false;
    this.shown = 0;
    this.partyTimer = 0;
    this.praiseTimer = 0;
    // ---------- Tagesrätsel und Wünsche ----------
    this.lessonTimer = 0;
    this.listen();
  }
  listen() {
    this.world.shown = () => {
      this.sfx.hit(5);
    };
    this.$('rank').onclick = () => {
      this.sound.wake();
      if (!this.busy) {
        this.sfx.pop();
        this.menu.rankCard();
      }
    };
    this.$('shopB').onclick = () => {
      this.sound.wake();
      if (!this.busy) {
        if (this.progress.pending) return this.unlocks.celebrate(() => this.$('shopB').click());
        this.sfx.go();
        this.quiet();
        this.shop.open();
      }
    };
    this.$('prevL').onclick = () => {
      this.sound.wake();
      this.turn(-1);
    };
    this.$('nextL').onclick = () => {
      this.sound.wake();
      this.turn(1);
    };
    this.$('wishB').onclick = () => {
      this.sound.wake();
      if (this.free()) {
        this.sfx.pop();
        this.menu.wishCard();
      }
    };
    this.$('mateB').onclick = () => {
      this.sound.wake();
      if (this.free()) {
        this.sfx.pop();
        this.companions.card();
      }
    };
    this.$('play').onclick = () => {
      this.sound.wake();
      this.go(this.save.level);
    };
    this.$('pause').onclick = () => {
      this.sound.wake();
      this.menu.pauseCard();
    };
    this.$('toMain').onclick = () => {
      this.sound.wake();
      if (!this.free(true)) return;
      this.sfx.pop();
      this.main.show();
    };
  }
  show(won) {
    clearTimeout(this.partyTimer);
    this.coach.hide();
    const lv = won ? won.i : this.save.level;
    if (!this.$('game').hidden) this.screen.veil();
    this.busy = false;
    this.$('home').classList.remove('leave');
    this.screen.closeModal();
    this.boosters.mode = null;
    this.rainbow.reset();
    this.praise(won);
    this.$('game').hidden = true;
    this.$('home').hidden = false;
    this.$('app').classList.remove('hard', 'danger', 'fast');
    this.$('app').classList.add('atHome');
    this.screen.hideTip();
    this.match.mood();
    this.screen.hud();
    this.island(Math.floor(lv / World.SIZE), won && won.fresh ? won.i : this.save.level);
    if (won) {
      const done = won.fresh && (won.i + 1) % World.SIZE === 0;
      this.praiseTimer = setTimeout(() => this.quiet(), done ? 6500 : 4500);
      this.$('cheer').innerHTML =
        `<b class="gold lil">${won.day ? (won.gift ? tr('Booster geschenkt!') : won.day > 1 ? tr('{n} Tage in Folge!', { n: won.day }) : tr('Rätsel gelöst!')) : done ? tr('{insel} komplett!', { insel: tr(World.theme(this.shown).name) }) : tr(['Großartig!', 'Glibbertastisch!', 'Ausgezeichnet!', 'Stark!'][won.i % 4])}</b><span class="c lil">+${won.got}</span> <span class="ep lil">+${won.ep} ${tr('EP')}</span>`;
      this.screen.layout();
      if (won.fresh) this.world.arrive(won.i, won.from);
      setTimeout(() => {
        const c = this.$('cheer').querySelector('.c');
        if (c && !this.$('home').hidden) this.screen.coinRain(c);
        else this.screen.coins();
      }, 900);
      if (done)
        setTimeout(() => {
          if (!this.$('home').hidden) {
            this.world.cheer();
            this.sfx.win();
          }
        }, 2100);
    }
    if (won) {
      this.screen.rankBar(this.save.xp - won.ep);
      setTimeout(() => this.screen.rankBar(), 1300);
    } else this.screen.rankBar();
    if (this.progress.pending)
      this.partyTimer = setTimeout(
        () => {
          if (this.free(true)) this.unlocks.celebrate();
        },
        won ? (won.fresh && (won.i + 1) % World.SIZE === 0 ? 3900 : 2500) : 500
      );
    this.refresh();
    clearTimeout(this.lessonTimer);
    this.lessonTimer = setTimeout(() => this.lesson(), won ? 3200 : 900);
    const { run, level } = this.save,
      special = LevelPlan.SPECIAL[level],
      goesOn = run && run.v === 6 && run.index === level && run.moves;
    this.$('play').textContent = tr(goesOn ? 'Level {n} fortsetzen' : 'Level {n}', { n: level + 1 });
    this.$('play').dataset.sub = tr(special ? Match.SPECIAL[special.foe || special.kind][0] : 'Superschwer');
    this.$('play').classList.toggle('super', (this.save.level + 1) % 5 === 0);
    this.screen.layout();
  }
  // Lob und Siegesserie nach einem Sieg
  praise(won) {
    clearTimeout(this.praiseTimer);
    for (const id of ['cheer', 'streak']) this.$(id).classList.remove('bye');
    this.$('cheer').hidden = !won;
    this.$('streak').hidden = !won || won.day || !this.save.streak;
  }
  get praising() {
    return !this.$('cheer').hidden && !this.$('cheer').classList.contains('bye');
  }
  // Blendet beides aus. Der Platz bleibt frei, damit die Insel nicht springt
  quiet() {
    clearTimeout(this.praiseTimer);
    for (const id of ['cheer', 'streak']) this.$(id).classList.add('bye');
    this.screen.coins();
  }
  // Der Spieler steht auf der Insel und es läuft gerade nichts anderes. pending: auch wenn noch eine Feier wartet
  free(pending = false) {
    return (
      !this.$('home').hidden &&
      this.$('modal').hidden &&
      this.$('shop').hidden &&
      !this.main.on &&
      !this.busy &&
      !this.unlocks.running &&
      (pending || !this.progress.pending) &&
      !this.coach.on &&
      !this.world.placing
    );
  }
  // Erklärt einen Knopf, sobald es ihn gibt
  teach(key, id, title, text) {
    this.save.learn[key] = 1;
    this.progress.store();
    this.coach.show({ title, text, at: this.screen.boxOf(id), act: () => this.$(id).click(), later: tr('Später') });
  }
  lesson() {
    if (!this.lessons.enabled || !this.free() || this.seasons.greet()) return;
    if (this.wishes.open && !this.save.learn.wish)
      this.teach(
        'wish',
        'wishB',
        tr('Glibbi-Wünsche'),
        tr('Deine Glibbis haben Wünsche. Erfüllst du sie, bekommst du Münzen und EP.')
      );
  }
  refresh() {
    // Wunschknopf und Sprechblasen auf der Insel
    this.companions.refresh();
    this.wishes.fill();
    const r = this.wishes.ready;
    this.$('extras').hidden = !this.save.level;
    this.$('wishB').classList.toggle('shut', !this.wishes.open);
    this.$('wishB').classList.toggle('hot', r > 0);
    this.$('wishT').textContent = !this.wishes.open
      ? tr('Ab Level {n}', { n: 4 })
      : r
        ? r === 1
          ? tr('Einer erfüllt!')
          : tr('{n} erfüllt!', { n: r })
        : tr('{n} offen', { n: this.save.wish.length });
    this.world.residents.showWishes(
      Object.fromEntries(this.wishes.open ? this.save.wish.map(w => [w.who, this.wishes.full(w) ? 2 : 1]) : [])
    );
  }
  island(c, solved = this.save.level) {
    this.shown = c;
    this.world.build(c, solved, this.season);
    this.shop.dress();
    const have = Math.max(0, Math.min(World.SIZE, this.save.level - c * World.SIZE));
    this.$('land').textContent =
      tr(World.theme(c).name) + (c < World.LANDS.length ? '' : ' ' + (Math.floor(c / World.LANDS.length) + 1));
    const far = c * World.SIZE > this.save.level;
    this.$('count').textContent = far
      ? tr('Ab Level {n}', { n: c * World.SIZE + 1 })
      : tr('{n} von {all} Bildern', { n: have, all: World.SIZE });
    this.$('count').classList.toggle('shut', far);
    this.$('prevL').disabled = c < 1;
    this.$('nextL').disabled = c >= Math.max(World.LANDS.length - 1, Math.floor(this.save.level / World.SIZE) + 1); // alle Inseln darf man sich vorher ansehen
  }
  visit(f) {
    if (f === 1 || f === -1) return this.world.placing || this.turn(f);
    if (f.pet) {
      this.sfx.pop();
      if (f.who) {
        const w = this.save.wish.find(w => w.who === f.who),
          pet = this.save.wish.find(w => w.kind === 'pet' && !this.wishes.full(w));
        if (pet) {
          this.wishes.note('pet');
          this.progress.store();
          this.screen.tip(tr('Gestupst: {n} von {all}', { n: pet.have, all: pet.n }));
        } else if (w && this.wishes.open) setTimeout(() => this.free() && this.menu.wishCard(), 380);
      }
      return;
    }
    if ('deco' in f) return this.shop.decoCard(f.deco, f.id);
    if (f.on) {
      this.world.poke(f);
      this.sfx.go();
      setTimeout(() => {
        if (this.$('home').hidden || !this.$('modal').hidden || this.busy) return;
        const L = Level.create(f.i);
        this.screen.card(
          `<h2>${tr(f.name)}</h2><canvas id="again" width="450" height="450"></canvas><button class="big" id="mGo">${tr('Nochmal spielen')}</button><button class="big alt" id="mNo">${tr('Zurück')}</button>`,
          {
            mGo: () => {
              this.screen.closeModal();
              this.go(f.i);
            },
            mNo: () => this.screen.closeModal()
          }
        );
        Painter.picture(this.$('again'), L.more?.[0] || L.board, L.n);
      }, 650);
    } else if (f.now) this.go(f.i);
    else {
      this.sfx.no();
      this.screen.tip(tr('Was das wohl ist? Schaffe Level {n}.', { n: f.i + 1 }));
    }
  }
  turn(d) {
    // zur Nachbarinsel gleiten
    if (this.busy || this.$(d > 0 ? 'nextL' : 'prevL').disabled) return;
    this.quiet();
    this.screen.veil(d);
    this.island(this.shown + d);
    this.world.render(0);
    this.sound.tone(d > 0 ? 330 : 440, d > 0 ? 520 : 300, 0.16, 0.08);
  }
  go(i) {
    // Kamera taucht in das Bild ein, dann beginnt das Level
    if (this.busy || this.unlocks.running) return;
    if (this.progress.pending) return this.unlocks.celebrate(() => this.go(i));
    clearTimeout(this.partyTimer);
    this.shop.stop();
    this.busy = true;
    const { save } = this,
      saved =
        i === 'day'
          ? this.daily.run
          : i === 'ride'
            ? save.endRun
            : i instanceof Photo
              ? save.photoRun?.photo === i.code && save.photoRun
              : save.run?.index === i && save.run,
      begin = () => this.match.start(i, saved),
      ms = this.$('home').hidden || this.main.on ? 0 : this.world.dive(i);
    if (!ms) return begin();
    this.$('home').classList.add('leave');
    this.quiet();
    this.sound.tone(260, 780, 0.5, 0.08);
    setTimeout(begin, ms);
  }
}

// Endlosfahrt: Startkarte, Belohnung für jedes Bild, Rekord und die Karte am Ende.
class Ride extends Part {
  static FROM = 10; // ab so vielen geschafften Leveln
  static PAY = { coins: 12, ep: 8, perDay: 10 }; // je Bild, höchstens so viele Bilder am Tag

  get open() {
    return this.save.level >= Ride.FROM;
  }
  begin() {
    return Endless.ride(1 + Math.floor(Math.random() * 1e6));
  }
  card() {
    if (!this.open) {
      this.sfx.no();
      return this.screen.tip(tr('Die Endlosfahrt gibt es ab Level {n}.', { n: Ride.FROM + 1 }), 3);
    }
    const { best, pictures } = this.save.ride,
      goes = this.save.endRun;
    this.screen.card(
      `<h2>${tr('Endlosfahrt')}</h2><p>${tr('Ein Bild nach dem anderen. Sind zwei Drittel weg, fällt schon das nächste herunter, und eine neue Schlange fährt ein. Wer parkt, bleibt stehen.')}</p><p>${best ? `<b class="lil left">${tr('Rekord: {n}', { n: best })}</b>${tr('Bilder geschafft: {n}', { n: pictures })}` : tr('Es zählt jeder abgeräumte Block. Vorbei ist es erst, wenn alle Plätze voll sind.')}</p>${goes ? `<p class="note">${tr('Deine letzte Fahrt steht bei {n} Blöcken.', { n: this.clearedIn(goes) })}</p>` : ''}<button class="big" id="mGo">${tr(goes ? 'Weiterspielen' : 'Los geht’s')}</button><button class="big alt" id="mOk">${tr('Zurück')}</button>`,
      {
        mGo: () => {
          this.screen.closeModal();
          this.home.go('ride');
        },
        mOk: () => this.screen.closeModal()
      }
    );
  }
  clearedIn(run) {
    return Level.restore(run).cleared;
  }
  // Ein Bild ist geschafft. Gibt die Münzen dafür zurück, 0 wenn für heute genug verdient ist.
  reward() {
    const { save } = this,
      today = LevelPlan.today();
    if (save.ride.day !== today) Object.assign(save.ride, { day: today, paid: 0 });
    if (save.ride.paid >= Ride.PAY.perDay) return 0;
    save.ride.paid++;
    save.coins += Ride.PAY.coins;
    save.xp += Ride.PAY.ep;
    return Ride.PAY.coins;
  }
  // Schreibt den Rekord fort. true, wenn es ein neuer ist
  record(level) {
    const { ride } = this.save,
      better = level.cleared > ride.best;
    this.ranking.note(level.cleared);
    ride.best = Math.max(ride.best, level.cleared);
    ride.pictures = Math.max(ride.pictures, level.endless.stage);
    return better;
  }
  endCard() {
    if (this.$('game').hidden) return;
    const { level } = this,
      old = this.save.ride.best,
      better = this.record(level);
    this.screen.card(
      `<h2>${tr('Endstation!')}</h2><canvas id="lostWho" width="300" height="300"></canvas><p><b class="lil left">${tr('{n} Blöcke', { n: level.cleared })}</b>${tr('Bilder geschafft: {n}', { n: level.endless.stage })}<br>${better ? (old ? tr('Neuer Rekord, vorher {n}.', { n: old }) : tr('Dein erster Rekord!')) : tr('Dein Rekord: {n}', { n: old })}</p><button class="big" id="mAgain">${tr('Neue Fahrt')}</button><button class="big alt" id="mHome">${tr('Hauptmenü')}</button>`,
      { mAgain: () => this.match.again(), mHome: () => this.main.show() }
    );
    this.gfx.studio.portrait(this.$('lostWho'), level.by?.c || 'r');
    this.screen.layout();
    this.progress.store();
    this.ranking.push();
  }
}

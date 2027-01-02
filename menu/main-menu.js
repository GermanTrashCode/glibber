// Hauptmenü: der erste Bildschirm. Von hier geht es zu den Inseln und allen anderen Spielarten, in den Shop und zu den Einstellungen.
class MainMenu extends Part {
  constructor(game) {
    super(game);
    this.el = this.$('main');
    this.moved = false; // Umzug oder Home-Bildschirm bei diesem Besuch schon angeboten
    const at = (id, act) => {
      this.$(id).onclick = () => {
        this.sound.wake();
        if (!this.on) return;
        this.sfx.pop();
        act();
      };
    };
    // Blüten, Laub oder Schnee, bewegt wird nur mit CSS
    this.$('fall').innerHTML = Array.from(
      { length: 16 },
      (_, i) =>
        `<i style="left:${(i * 37) % 100}%;animation-delay:${-i * 1.3}s;animation-duration:${9 + (i % 5) * 1.7}s;--k:${0.7 + (i % 4) * 0.2}"></i>`
    ).join('');
    at('mainPlay', () => this.leave());
    at('dayB', () => this.daily.card());
    at('rideB', () => this.ride.card());
    at('photoB', () => this.photos.card());
    at('mainShop', () => this.openShop());
    at('mainSet', () => this.menu.settingsCard());
  }
  // sichtbar und nicht schon am Ausblenden
  get on() {
    return !this.el.hidden && !this.el.classList.contains('gone');
  }
  show() {
    clearTimeout(this.closing);
    this.game.season = new Season(); // das Spiel kann tagelang offen bleiben
    this.el.dataset.season = this.season.main;
    this.home.show();
    this.el.classList.remove('gone');
    this.el.hidden = false;
    this.gfx.studio.portrait(this.$('heroes'));
    this.refresh();
    this.ranking.push();
    clearTimeout(this.lessonTimer);
    this.lessonTimer = setTimeout(() => this.lesson(), 900);
  }
  // Blendet das Menü aus, darunter liegt schon die Insel oder das Level
  hide(then) {
    if (!this.on) return;
    this.el.classList.add('gone');
    this.closing = setTimeout(() => {
      this.el.hidden = true;
      then?.();
    }, 420);
  }
  leave() {
    this.hide(() => setTimeout(() => this.home.free(true) && this.unlocks.celebrate(), 500));
    this.home.show();
    this.sfx.go();
  }
  // Neu Freigeschaltetes wird erst gefeiert, sonst stünde es ohne Erklärung im Regal
  openShop() {
    const open = () => {
      this.screen.coins();
      this.shop.open();
    };
    if (this.progress.pending) this.unlocks.celebrate(open);
    else open();
  }
  refresh() {
    const { save, daily, ride } = this,
      { level } = save;
    this.$('mainLv').textContent = tr('Level {n}', { n: level + 1 });
    this.$('dayB').classList.toggle('shut', !daily.open);
    this.$('dayB').classList.toggle('done', daily.solved);
    this.$('dayT').textContent = !daily.open
      ? tr('Ab Level {n}', { n: Daily.FROM + 1 })
      : tr(daily.solved ? 'Geschafft' : daily.run ? 'Weiter' : 'Neu');
    this.$('dayN').textContent = new Date().getDate();
    this.$('rideB').classList.toggle('shut', !ride.open);
    this.$('rideT').textContent = !ride.open
      ? tr('Ab Level {n}', { n: Ride.FROM + 1 })
      : save.ride.best
        ? tr('Rekord: {n}', { n: save.ride.best })
        : tr('Neu');
    this.$('listB').hidden = !this.ranking.open;
    const fresh = Object.keys(save.fresh).length;
    this.$('mainNew').hidden = !fresh;
    this.$('mainNew').textContent = fresh;
  }
  lesson() {
    if (!this.lessons.enabled || !this.on || !this.$('modal').hidden || !this.$('shop').hidden || this.coach.on) return;
    if (Move.isForgetful && !this.moved) {
      this.moved = true; // einmal pro Besuch
      this.backup.card(() => this.screen.closeModal());
    } else if (Move.canInstall && !this.moved) {
      this.moved = true;
      this.move.installCard();
    } else if (this.daily.open && !this.save.learn.day)
      this.home.teach(
        'day',
        'dayB',
        tr('Tagesrätsel'),
        tr('Jeden Tag wartet hier ein neues Bild, für alle dasselbe. Wer dranbleibt, bekommt mehr.')
      );
    else if (this.ride.open && !this.save.learn.ride)
      this.home.teach(
        'ride',
        'rideB',
        tr('Endlosfahrt'),
        tr('Bild nach Bild, bis nichts mehr geht. Wie weit kommst du?')
      );
  }
}

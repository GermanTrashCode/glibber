// Der Regenbogen-Glibbi im Spiel: Knopf, Farbwahl im Bild und Abfahrt. Was er trifft, steht in Level.
class Rainbow extends Part {
  static REACH = 2.5; // so viele Zellen daneben darf der Finger liegen

  constructor(game) {
    super(game);
    this.aiming = false; // der Spieler sucht gerade eine Farbe aus
    this.target = -1; // Zelle, deren Farbe gewählt ist
  }
  // Grund, warum er gerade nicht losfährt, sonst leer
  get refusal() {
    const { level } = this,
      miss = level.rainNeed - level.meter;
    if (miss > 0) {
      const text =
        miss === 1
          ? 'Noch ein Volltreffer bis zum Regenbogen-Glibbi.'
          : 'Noch {n} Volltreffer bis zum Regenbogen-Glibbi.';
      return tr(text, { n: miss });
    }
    return level.freeBelt < 1 ? tr('Das Band ist gerade voll.') : '';
  }
  use() {
    this.sound.wake();
    const { level } = this;
    if (!level || level.state !== 'play') return;
    if (this.aiming) return this.cancel();
    const no = this.refusal;
    if (no) {
      if (level.rainReady) this.gfx.full();
      this.sfx.no();
      return this.screen.tip(no, 3);
    }
    if (!level.picksColor) return this.launch();
    this.boosters.cancel();
    this.companions.cancel();
    this.aiming = true;
    this.target = -1;
    this.screen.hud();
    this.screen.tip(
      tr('Welche Farbe soll weg? Tippe sie im Bild an. Er schafft bis zu {n} Blöcke.', { n: level.rainPower }),
      8
    );
  }
  cancel() {
    if (!this.aiming) return;
    this.reset();
    this.gfx.aim();
    this.screen.hideTip();
    this.screen.hud();
  }
  // Ohne etwas zu zeichnen, beim Wechsel des Levels
  reset() {
    this.aiming = false;
    this.target = -1;
  }
  aim(x, y) {
    const { level } = this,
      at = this.gfx.cellAt(x, y),
      far = i => level.grid.distance(i, at);
    this.target = -1;
    if (at >= 0) {
      const near = [...level.board.keys()].filter(i => far(i) <= Rainbow.REACH && level.isPickable(i));
      if (near.length) this.target = near.reduce((a, b) => (far(b) < far(a) ? b : a));
    }
    this.gfx.dimOthers(this.target < 0 ? [] : level.cellsOf(level.board[this.target][0]));
  }
  fire() {
    const { level, target } = this;
    if (target < 0) return;
    this.target = -1;
    // Während der Finger lag, kann der Block verschwunden oder das Band voll geworden sein
    const no = !level.isPickable(target) || this.refusal;
    if (no) {
      this.gfx.aim();
      this.sfx.no();
      return no === true ? undefined : this.screen.tip(no, 3);
    }
    this.cancel();
    this.launch(level.board[target][0]);
  }
  launch(color) {
    const { level, save } = this,
      j = level.sendRainbow(color);
    Object.assign(this.gfx.dolls.view(j), { x: -6, y: 1, z: 17, s: 1, fresh: 0 });
    this.gfx.launch(j, j.p);
    level.warned = 0;
    save.learn.rain = 1;
    if (color) save.learn.paint = 1;
    this.wishes.note('rain');
    this.sfx.rain();
    this.screen.hud();
    this.progress.store();
  }
}

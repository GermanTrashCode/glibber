// Finger und Tasten: leitet Berührungen an die Insel oder das laufende Level weiter.
class Input extends Part {
  static HOLD = 260; // so lange gedrückt halten, bis das Band schneller läuft

  constructor(game) {
    super(game);
    this.holding = 0;
    const { stage } = this.screen;
    stage.addEventListener('pointerdown', e => this.down(e));
    stage.addEventListener('pointermove', e => this.move(e));
    for (const type of ['pointerup', 'pointercancel', 'pointerleave'])
      stage.addEventListener(type, e => this.up(e, type === 'pointerup'));
    addEventListener('keydown', e => this.key(e));
  }
  // Wer gerade ein Ziel im Bild braucht: ein Booster, der Regenbogen-Glibbi oder der Begleiter
  get aimer() {
    return [this.boosters, this.rainbow, this.companions].find(o => o.aiming);
  }
  get onIsland() {
    return !this.$('home').hidden;
  }
  place(e) {
    const r = this.screen.stage.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  }
  down(e) {
    this.sound.wake();
    const [x, y] = this.place(e),
      { stage } = this.screen;
    if (this.onIsland) {
      stage.setPointerCapture?.(e.pointerId);
      return this.world.down(x);
    }
    if (!this.level) return;
    const { aimer } = this;
    if (aimer) {
      stage.setPointerCapture?.(e.pointerId);
      return aimer.aim(x, y);
    }
    this.match.tap(this.gfx.hit(x, y));
    clearTimeout(this.holding);
    this.holding = setTimeout(() => {
      this.match.fast = true;
    }, Input.HOLD);
  }
  move(e) {
    const [x, y] = this.place(e),
      { aimer } = this;
    if (this.onIsland) this.world.move(x);
    else if (aimer && (e.buttons || aimer.target >= 0)) aimer.aim(x, y);
  }
  up(e, lifted) {
    clearTimeout(this.holding);
    this.match.fast = false;
    if (this.onIsland) {
      const found = this.world.up(...this.place(e));
      if (found && lifted) this.home.visit(found);
    } else if (lifted) this.aimer?.fire();
  }
  // Ziffern: 1 bis 5 wählen die Bahnen, 6 bis 0 die Ablage
  key(e) {
    const { level } = this;
    if (this.$('game').hidden || !this.$('modal').hidden || !level || !/^\d$/.test(e.key)) return;
    this.sound.wake();
    const k = (+e.key + 9) % 10;
    this.match.tap(k < 5 ? level.queue[k]?.[0] : level.tray[k - 5]);
  }
}

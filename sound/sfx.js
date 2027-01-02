// Die Geräusche des Spiels, jedes aus wenigen Tönen und einer Vibration.
class Sfx extends Part {
  static SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];

  constructor(game) {
    super(game);
    this.combo = 0;
    this.lastPop = 0;
    this.lastSound = 0;
  }
  hit(n) {
    this.sound.buzz([12, 30, 22]);
    const b = 523 * 2 ** (Sfx.SCALE[Math.min(8, n)] / 12);
    [0, 4, 7, 12].forEach((k, i) =>
      this.sound.tone(b * 2 ** (k / 12), b * 2 ** (k / 12) * 1.01, 0.2, 0.1, 'triangle', i * 0.055)
    );
  }
  heart() {
    this.sound.buzz(18);
    this.sound.tone(72, 44, 0.13, 0.3);
    this.sound.tone(66, 40, 0.15, 0.24, 'sine', 0.17);
  }
  phew() {
    this.sound.tone(700, 330, 0.35, 0.1, 'triangle');
  }
  rain() {
    for (let i = 0; i < 10; i++)
      this.sound.tone(
        392 * 2 ** (Sfx.SCALE[i] / 12),
        410 * 2 ** (Sfx.SCALE[i] / 12),
        0.16,
        0.09,
        'triangle',
        i * 0.045
      );
  }
  pop() {
    const now = performance.now();
    if (now - this.lastSound < 38) return;
    this.lastSound = now;
    this.combo = now - this.lastPop > 500 ? 0 : this.combo + 1;
    this.lastPop = now;
    const f = 261.6 * 2 ** (Sfx.SCALE[(this.combo >> 1) % Sfx.SCALE.length] / 12);
    this.sound.tone(f * 1.7, f, 0.08, 0.12);
    this.sound.tone(f * 2, f * 2, 0.06, 0.035, 'triangle');
    this.sound.click(0.03, 0.12, 1800 + f * 2);
    this.sound.buzz(6, 85);
  }
  go() {
    this.sound.tone(196, 523, 0.15, 0.16);
    this.sound.click(0.05, 0.08, 900);
    this.sound.buzz(14);
  }
  no() {
    this.sound.tone(170, 110, 0.14, 0.09, 'square');
    this.sound.buzz([10, 40, 10]);
  }
  crack() {
    this.sound.tone(1900, 900, 0.07, 0.08, 'triangle');
    this.sound.tone(2600, 1500, 0.05, 0.05, 'square', 0.03);
  }
  smash() {
    this.sound.buzz([10, 20, 25]);
    this.sound.click(0.12, 0.2, 3200);
    [2400, 1700, 3100, 1300].forEach((f, i) => this.sound.tone(f, f * 0.5, 0.14, 0.08, 'triangle', i * 0.035));
  }
  park() {
    this.sound.tone(392, 131, 0.16, 0.16);
    this.sound.click(0.04, 0.1, 500);
    this.sound.buzz(10);
  }
  bang() {
    this.sound.buzz([15, 25, 35]);
    this.sound.tone(1300, 240, 0.16, 0.12);
    this.sound.tone(150, 55, 0.26, 0.22);
    this.sound.click(0.09, 0.22, 1500);
  }
  // Der Boss schlägt zu, jeder klingt anders
  trick(kind) {
    this.sound.buzz([20, 30, 40]);
    if (kind === 'tinto') {
      this.sound.tone(300, 90, 0.35, 0.16, 'triangle');
      this.sound.click(0.2, 0.18, 500);
    } else if (kind === 'buhu') {
      this.sound.tone(420, 760, 0.35, 0.1);
      this.sound.tone(760, 380, 0.4, 0.1, 'sine', 0.3);
    } else if (kind === 'frosti')
      for (let i = 0; i < 4; i++) this.sound.tone(2600 - i * 300, 1500 - i * 200, 0.12, 0.06, 'triangle', i * 0.05);
    else if (kind === 'magnetron')
      for (let i = 0; i < 3; i++) this.sound.tone(180, 240, 0.09, 0.12, 'square', i * 0.11);
    else if (kind === 'fauchi') {
      this.sound.click(0.45, 0.24, 900);
      this.sound.tone(220, 70, 0.4, 0.14, 'sawtooth');
    } else if (kind === 'glimma') {
      this.sound.tone(520, 130, 0.5, 0.13, 'triangle');
      this.sound.tone(390, 98, 0.5, 0.08, 'sine', 0.12);
    } else if (kind === 'kranko')
      for (let i = 0; i < 5; i++) this.sound.tone(260 + i * 45, 250 + i * 45, 0.07, 0.1, 'square', i * 0.08);
    else this.brum();
  }
  // Der Begleiter hilft
  // how: 'in' beim Eintauchen, 'out' beim Auftauchen
  portal(how) {
    this.sound.buzz(14);
    this.sound.tone(...(how === 'in' ? [720, 160] : [180, 820]), 0.26, 0.12, 'triangle');
  }
  friend() {
    this.sound.buzz([15, 20, 15]);
    [523, 784, 1047].forEach((f, i) => this.sound.tone(f, f * 1.02, 0.16, 0.09, 'triangle', i * 0.07));
  }
  brum() {
    this.sound.buzz([20, 30, 40]);
    this.sound.tone(95, 60, 0.4, 0.2, 'sawtooth');
    this.sound.tone(140, 80, 0.3, 0.1, 'square', 0.08);
  }
  win() {
    [0, 4, 7, 12, 16].forEach((s, i) =>
      this.sound.tone(523 * 2 ** (s / 12), 526 * 2 ** (s / 12), 0.35, 0.13, 'triangle', i * 0.1)
    );
    this.sound.buzz([15, 40, 15, 40, 40]);
  }
  lose() {
    this.sound.buzz([40, 50, 90]);
    [0, -3, -7].forEach((s, i) =>
      this.sound.tone(300 * 2 ** (s / 12), 270 * 2 ** (s / 12), 0.3, 0.13, 'triangle', i * 0.17)
    );
  }
}

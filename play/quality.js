// Die Schärfe folgt der gemessenen Bildrate. Hilft eine kleinere Auflösung nicht, bremst das System (Stromsparmodus,
// eingebettete Seite). Dann bleibt das Bild scharf und es wird erst später wieder versucht.
class Quality extends Part {
  static STEPS = [2, 1.7, 1.4, 1.15];
  static SAMPLE = 45; // so viele Bilder je Messung
  static SLOW = 0.0195; // Sekunden je Bild
  static QUICK = 0.0175;

  constructor(game) {
    super(game);
    this.step = 0;
    this.back = 0; // Stufe, auf die ein gescheiterter Versuch zurückfällt
    this.trial = 0; // 1 = kleinere, -1 = größere Auflösung wird gerade ausprobiert
    this.rest = 0; // Messungen Pause bis zum nächsten Versuch
    this.good = 0;
    this.last = 0;
    this.count = this.sum = 0;
  }
  set(step) {
    this.step = step;
    this.gfx.sharp = Quality.STEPS[step];
    this.screen.layout();
  }
  measure(seconds) {
    if (seconds > 0.25) {
      this.count = this.sum = 0; // Seite war im Hintergrund
      return;
    }
    this.sum += seconds;
    if (++this.count < Quality.SAMPLE) return;
    const average = this.sum / this.count;
    this.count = this.sum = 0;
    this.show(average);
    this.adjust(average);
  }
  show(average) {
    if (!this.save.fps) return;
    const sharp = Quality.STEPS[this.step].toFixed(2).replace('.', ',');
    this.$('fps').textContent = tr('{n} Bilder/s · Schärfe {sharp}', { n: Math.round(1 / average), sharp });
  }
  adjust(average) {
    const failed = (this.trial === 1 && average > this.last * 0.93) || (this.trial === -1 && average > Quality.SLOW);
    if (failed) {
      this.rest = this.trial === 1 ? 25 : 60;
      this.trial = 0;
      return this.set(this.back);
    }
    this.trial = 0;
    if (this.rest > 0) {
      this.rest--;
      return;
    }
    const lowest = Quality.STEPS.length - 1;
    if (average > Quality.SLOW && this.step < lowest) {
      this.last = average;
      this.good = 0;
      this.attempt(1, average > 0.026 ? Math.min(lowest, this.step + 2) : this.step + 1);
    } else if (average < Quality.QUICK && this.step && ++this.good > 12) {
      this.good = 0;
      this.attempt(-1, this.step - 1);
    }
  }
  attempt(trial, step) {
    this.trial = trial;
    this.back = this.step;
    this.set(step);
  }
}

// Sucht zu einem eigenen Bild eine Schlange, die aufgeht und zur gewünschten Schwierigkeit passt.
// Der Testspieler spielt jeden Vorschlag mehrmals. Gesucht wird in kleinen Schritten, damit das Bild auf dem Handy nicht hängt.
class PhotoTuner {
  static RUNS = 14;

  constructor(photo) {
    this.photo = photo;
    this.seed = 0;
    this.best = null; // { photo, miss }
  }
  // Ein Vorschlag. true, wenn er passt und die Suche enden kann
  step() {
    const { cells, kind } = this.photo,
      [low, high] = Photo.PLAN[kind].goal,
      photo = new Photo(cells, kind, ++this.seed),
      data = Level.ofPhoto(photo);
    if (!data) return false;
    // Schnelle Vorauswahl spart die langen Durchläufe
    const quick = Simulator.rate(data, 4, {}).wins;
    if (this.best && (quick < low - 0.4 || quick > high + 0.35)) return false;
    const { wins } = Simulator.rate(data, PhotoTuner.RUNS, {});
    if (!wins) return false; // ohne einen einzigen Sieg gibt es keinen Beweis, dass es geht
    const miss = Math.max(0, low - wins, wins - high);
    if (!this.best || miss < this.best.miss) this.best = { photo, miss, wins };
    return !miss;
  }
}
if (typeof module !== 'undefined') module.exports = PhotoTuner;

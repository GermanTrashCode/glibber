// Zufallszahlen mit Startwert: gleicher Startwert, gleiche Folge. Deshalb sehen alle Spieler dieselben Level.
class Rng {
  constructor(seed) {
    this.state = seed;
  }
  next() {
    this.state = (this.state + 0x6d2b79f5) | 0;
    const s = this.state;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  // ganze Zahl von 0 bis max - 1
  below(max) {
    return Math.floor(this.next() * max);
  }
}
if (typeof module !== 'undefined') module.exports = Rng;

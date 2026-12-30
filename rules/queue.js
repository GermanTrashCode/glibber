// Die Warteschlange: mehrere Bahnen mit Figuren und Eisblöcken, vorne steht der erste Eintrag jeder Bahn.
// Figur: { id, c: Farbe, a: Schüsse, g: Gruppe, hid: unter einem Geist }. Eisblock: { id, ice: Zähler, max }.
class Queue {
  constructor(columns) {
    this.columns = columns;
  }
  clone() {
    return new Queue(this.columns.map(c => c.map(j => ({ ...j }))));
  }
  get figures() {
    return this.columns.flat().filter(j => !j.max);
  }
  // Größter Abstand in Reihen, den Verbundene gerade haben
  get farthest() {
    const rows = {};
    for (const col of this.columns) col.forEach((j, r) => !j.max && (rows[j.g] ??= []).push(r));
    return Math.max(0, ...Object.values(rows).map(list => Math.max(...list) - Math.min(...list)));
  }
  get isEmpty() {
    return !this.columns.some(c => c.length);
  }
  // Startbar, wenn vor jedem Gruppenmitglied nur Mitglieder derselben Gruppe stehen. Gibt die Gruppe zurück.
  group(g) {
    const out = [];
    for (const col of this.columns) {
      let blocked = false;
      for (const j of col) {
        if (j.g !== g) blocked = true;
        else if (blocked) return null;
        else out.push(j);
      }
    }
    return out.sort((a, b) => a.id - b.id);
  }
  // Alle Gruppen, deren vorderstes Mitglied startbar ist
  get readyGroups() {
    const ids = new Set(
      this.columns
        .map(c => c[0])
        .filter(j => j && !j.max)
        .map(j => j.g)
    );
    return [...ids].map(g => this.group(g)).filter(Boolean);
  }
  // Nimmt Figuren heraus. Nur was direkt daneben, davor oder dahinter stand, zählt Eis herunter, je Figur um eins.
  // hit: getroffenes Eis, broke: gebrochenes Eis, forced: davon das, was nur brach, weil sonst nichts mehr ginge
  take(ids) {
    const front = new Set(this.columns.map(c => c[0])),
      { hit, broke } = this.#remove(ids);
    // Eis, das gerade vorne ankommt oder getroffen wurde, verlangt nicht mehr Züge, als daneben noch möglich sind.
    // Weil das nur in diesen Momenten geschieht, bricht es nie durch einen Zug, der weiter weg war.
    broke.push(...this.relax(e => !front.has(e) || hit.includes(e)));
    const forced = this.#unlock();
    return { hit, broke: [...broke, ...forced], forced };
  }
  #remove(ids) {
    const queue = this.columns,
      hit = [];
    queue.forEach((col, c) =>
      col.forEach((j, r) => {
        if (!ids.has(j.id)) return;
        for (const e of [col[r - 1], col[r + 1], queue[c - 1]?.[r], queue[c + 1]?.[r]])
          if (e && e.ice > 0) {
            e.ice--;
            hit.push(e);
          }
      })
    );
    return { hit, broke: this.#sweep(ids) };
  }
  // Räumt Genommene und gebrochenes Eis weg, gibt das Eis zurück
  #sweep(ids = new Set()) {
    const broke = [];
    this.columns.forEach((col, c) => {
      this.columns[c] = col.filter(j => {
        const gone = j.max && j.ice <= 0;
        if (gone) broke.push(j);
        return !gone && !ids.has(j.id);
      });
    });
    return broke;
  }
  // Senkt den Zähler von Eis ganz vorne auf das, was seine Nachbarn noch hergeben. Gibt gebrochenes Eis zurück
  relax(which = () => true) {
    const broke = [],
      done = new Set();
    for (;;) {
      const c = this.columns.findIndex(([e]) => e?.max && which(e) && !done.has(e));
      if (c < 0) return broke;
      const [e] = this.columns[c];
      done.add(e);
      e.ice = Math.min(e.ice, this.reach(c));
      broke.push(...this.#sweep());
    }
  }
  // Wie oft lässt sich neben dem Eis vorne in Bahn c noch ziehen, wenn es selbst nicht nachgibt?
  // Wer mit einem Glibbi hinter dem Eis verbunden ist, kommt nicht los und zählt deshalb nicht.
  reach(c) {
    const queue = this.clone(),
      [e] = queue.columns[c],
      need = e.ice;
    let count = 0;
    e.ice = Infinity;
    while (count < need) {
      const group = queue.readyGroups[0];
      if (!group) break;
      const ids = new Set(group.map(j => j.id));
      count += [c - 1, c + 1].filter(k => ids.has(queue.columns[k]?.[0]?.id)).length;
      queue.#remove(ids);
      // Anderes Eis wird hier nur geschätzt, sonst fragte jedes Eis wieder alle anderen
      queue.columns.forEach(([o], k) => {
        if (o?.max && o !== e) o.ice = Math.min(o.ice, queue.#near(k));
      });
      queue.#sweep();
    }
    return count;
  }
  #near(c) {
    return [c - 1, c + 1].flatMap(k => this.columns[k] ?? []).filter(j => !j.max).length;
  }
  // Letzte Sicherung, falls gar niemand mehr losfahren kann: das dünnste Eis ganz vorne bricht
  #unlock() {
    const broke = [];
    while (!this.isEmpty && !this.readyGroups.length) {
      const e = this.columns
        .map(c => c[0])
        .filter(j => j?.max)
        .sort((a, b) => a.ice - b.ice)[0];
      if (!e) break;
      e.ice = 0;
      broke.push(...this.#sweep());
    }
    return broke;
  }
  // Spielt die Schlange mehrmals in zufälliger Reihenfolge leer.
  // most: wie viele Treffer jedes Eis dabei höchstens abbekam, forced: wie oft die letzte Sicherung nötig war
  explore(R, runs = 40) {
    const most = {};
    let forced = 0;
    for (let k = 0; k < runs; k++) {
      const queue = this.clone(),
        hits = {};
      for (let ready; (ready = queue.readyGroups).length;) {
        const out = queue.take(new Set(ready[R.below(ready.length)].map(j => j.id)));
        for (const e of out.hit) most[e.id] = Math.max(most[e.id] || 0, (hits[e.id] = (hits[e.id] || 0) + 1));
        forced += out.forced.length;
      }
    }
    return { most, forced };
  }
  // Ein Block der Farbe c ist ohne eigenen Schuss verschwunden, also braucht eine Figur dieser Farbe einen weniger.
  // Geparkte zuerst, dann die hintersten der Schlange. Gibt die Kennungen fertiger Gruppen in der Schlange zurück.
  dropShot(c, parked, belt) {
    const deep = [];
    this.columns.forEach(col =>
      col.forEach((j, r) => {
        if (!j.max) deep.push([r, j]);
      })
    );
    deep.sort((a, b) => b[0] - a[0]);
    const j = [...parked, ...deep.map(d => d[1]), ...belt].find(o => o.c === c && o.a > 0);
    if (!j) return [];
    j.a--;
    const g = deep.map(d => d[1]).filter(o => o.g === j.g);
    return j.a || !g.includes(j) || g.some(o => o.a) ? [] : g.map(o => o.id);
  }
}
if (typeof module !== 'undefined') module.exports = Queue;

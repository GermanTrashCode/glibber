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
  // Nimmt Figuren heraus. Eis direkt daneben, davor oder dahinter zählt je Figur um eins herunter.
  take(ids) {
    const queue = this.columns;
    const hit = [],
      broke = [];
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
    const sweep = () =>
      queue.forEach((col, c) => {
        queue[c] = col.filter(j => {
          if (ids.has(j.id)) return false;
          if (j.max && j.ice <= 0) {
            broke.push(j);
            return false;
          }
          return true;
        });
      });
    sweep();
    // Nie festfrieren: Eis verlangt nicht mehr Züge, als Nachbarn da sind, und bricht, wenn sonst nichts startbar wäre.
    queue.forEach((col, c) =>
      col.forEach((j, r) => {
        if (j.max) {
          const near = [queue[c - 1], queue[c + 1]].flat().filter(o => o && !o.max).length + (r ? 1 : 0);
          if (near < j.ice) {
            j.ice = near;
            hit.push(j);
          }
        }
      })
    );
    sweep();
    while (queue.some(c => c.length) && !this.readyGroups.length) {
      const e = queue
        .map(c => c[0])
        .filter(j => j && j.max)
        .sort((a, b) => a.ice - b.ice)[0];
      if (!e) break;
      e.ice = 0;
      sweep();
    }
    return { hit, broke };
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

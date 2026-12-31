// Laufweg um das Brett in Zelleinheiten: unten nach rechts, rechts hoch, oben nach links, links herunter.
class Track {
  constructor(n) {
    const m = n * 0.165,
      r = m * 0.95,
      q = (r * Math.PI) / 2,
      s = n + 2 * m,
      L1 = s - r,
      L2 = L1 + q + (s - 2 * r),
      L3 = L2 + q + (s - 2 * r),
      L4 = L3 + q;
    this.n = n;
    this.m = m; // Abstand der Bandmitte vom Bild
    this.r = r; // Radius der Kurven
    this.gap = n * 0.23; // Abstand zweier Figuren
    this.lead = n * 0.3; // Anlauf vor dem Band
    this.again = n * 0.12; // Anlauf für eine weitere Runde
    this.end = L4 + m - r + n;
    this.door = L2 + q * 0.5; // Portal: hinein in der Ecke hinten rechts, hinten links wieder heraus
    this.exit = L3 + q * 0.5;
    this.bends = { q, L1, L2, L3, L4 };
    this.lanes = []; // Stellen, an denen geschossen wird: at = Weg, side = Seite, i = Spalte oder Zeile
    for (let i = 0; i < n; i++) this.lanes.push({ at: m + i + 0.5, side: 0, i });
    for (let i = 0; i < n; i++) this.lanes.push({ at: L1 + q + (m - r) + i + 0.5, side: 1, i: n - 1 - i });
    for (let i = 0; i < n; i++) this.lanes.push({ at: L2 + q + (m - r) + i + 0.5, side: 2, i: n - 1 - i });
    for (let i = 0; i < n; i++) this.lanes.push({ at: L4 + (m - r) + i + 0.5, side: 3, i });
  }
  // Ort auf dem Band nach d Einheiten Weg
  pos(d) {
    const { r, m, n } = this,
      { q, L1, L2, L3, L4 } = this.bends,
      lo = -m,
      hi = n + m;
    const arc = (cx, cy, a0, w) => {
      const t = a0 - w / r;
      return [cx + Math.cos(t) * r, cy + Math.sin(t) * r];
    };
    if (d <= L1) return [lo + d, hi];
    if (d <= L1 + q) return arc(hi - r, hi - r, Math.PI / 2, d - L1);
    if (d <= L2) return [hi, hi - r - (d - L1 - q)];
    if (d <= L2 + q) return arc(hi - r, lo + r, 0, d - L2);
    if (d <= L3) return [hi - r - (d - L2 - q), lo];
    if (d <= L4) return arc(lo + r, lo + r, -Math.PI / 2, d - L3);
    return [lo, lo + r + d - L4];
  }
  // Alles, was ein Glibbi ab Weg p noch vor sich hat. Durchs Portal lässt er die obere Seite aus.
  lanesAfter(p, port) {
    return this.lanes.filter(l => l.at > p && (!port || l.side !== 2));
  }
  get allLanes() {
    return this.lanesAfter(-Infinity, false);
  }
  get portLanes() {
    return this.lanesAfter(-Infinity, true);
  }
}
if (typeof module !== 'undefined') module.exports = Track;

// Bauteil der 3D-Darstellung. Kennt über this.gfx die Bühne und deren andere Bauteile.
class GfxPart {
  constructor(gfx) {
    this.gfx = gfx;
  }
}
// Das Bild aus Blöcken: Würfel, Muscheln, Knallbonbons, Weiche, Schlösser und Netze.
const Blocks = (() => {
  const T = THREE;
  const PAL = Picture.COLORS;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const col = h => new T.Color(h);
  const M4 = new T.Matrix4();
  const Q = new T.Quaternion();
  const P3 = new T.Vector3();
  const S3 = new T.Vector3();
  const E3 = new T.Euler();
  const C3 = new T.Color();
  const zero = new T.Matrix4().makeScale(0, 0, 0);
  class Blocks extends GfxPart {
    static INTRO = 0.95;
    // Verdeckte Farben: beide deutlich anders als ein schwarzer Block
    static INK = '#4a2470';
    static NIGHT = '#5865a8';

    constructor(gfx) {
      super(gfx);
      this.mesh = null;
      this.plate = null;
      // Muscheln und Knallbonbons sitzen oben auf ihrem Block, die Weiche steht an der Ecke hinten rechts
      this.toppings = [];
      this.gate = null;
      // Blöcke fallen zum Start versetzt ins Feld, getroffene lassen ihre Nachbarn kurz nachfedern
      this.mark = null;
      this.intro = 9;
      this.moving = new Map();
      // Schloss und Netz liegen über einem Bildteil, der Schlüsselblock trägt ein Zeichen
      this.caps = [];
    }
    // Nimmt Abdeckungen, Aufsätze und Weiche weg, damit sie für ein neues Bild frisch entstehen
    clearExtras() {
      const old = [...this.caps.flatMap(c => c.parts), ...this.toppings.map(d => d.m)];
      if (this.gate) old.push(this.gate.arm.parent, this.gate.s);
      for (const o of old) this.gfx.stage.remove(o);
      this.caps = [];
    }
    addToppings() {
      this.toppings = [];
      this.gate = null;
      const has = k => this.gfx.level.board.map((v, i) => (v && v[1] === k ? i : -1)).filter(i => i >= 0);
      if (!this.gfx.geo.shell) {
        const L = [[Shapes.ball(0, 0, 0.3, 0.14, 0.16, 0.13, 10), '#8d8d8d']];
        for (let i = -2; i <= 2; i++)
          L.push([
            Shapes.put(Shapes.ball(0, 0, -0.33, 0.125, 0.16, 0.36, 10), 0, 0.06, 0.3, 1, 1, 1, 0, -i * 0.36),
            i % 2 ? '#8f8f8f' : '#dcdcdc'
          ]);
        this.gfx.geo.shell = Shapes.merge(L);
        const K = [[Shapes.ball(0, 0, 0, 0.36, 0.3, 0.36, 18), '#ffffff']];
        for (let i = 0; i < 5; i++) {
          const a = i * 1.2566;
          K.push([
            Shapes.put(
              Shapes.ball(0, 0, 0, 0.09, 0.05, 0.3, 8),
              Math.sin(a) * 0.17,
              0.27,
              Math.cos(a) * 0.17,
              1,
              1,
              1,
              0.5,
              a
            ),
            '#ff2f5e'
          ]);
        }
        for (const s of [-1, 1])
          K.push([
            Shapes.put(new T.ConeGeometry(0.24, 0.3, 8), s * 0.44, 0.02, 0, 1, 1, 1, 0, 0, (s * Math.PI) / 2),
            '#ff2f5e'
          ]);
        this.gfx.geo.candy = Shapes.merge(K);
      }
      for (const [k, g] of [
        ['+', this.gfx.geo.shell],
        ['!', this.gfx.geo.candy]
      ]) {
        const at = has(k);
        if (!at.length) continue;
        const m = new T.InstancedMesh(g, this.gfx.materials.all.face, at.length);
        m.castShadow = true;
        m.frustumCulled = false;
        if (k === '+')
          at.forEach((i, q) =>
            m.setColorAt(
              q,
              C3.set(PAL[this.gfx.level.board[i][0]]).lerp(col('#fff'), this.gfx.level.board[i][0] === 'w' ? 0 : 0.5)
            )
          );
        this.gfx.stage.add(m);
        this.toppings.push({ k, at, m });
      }
      if (!this.gfx.level.points && this.gfx.level.foe !== 'magnetron') return;
      const hw = this.gfx.track.m * this.gfx.cell * 0.72,
        [x, z] = this.gfx.beltPoint(this.gfx.track.half),
        d = Math.hypot(x, z),
        g = new T.Group(),
        arm = new T.Group(),
        len = hw * 2 + 0.5,
        n = 5,
        bars = [];
      g.position.set(x, Gfx.BELT_HEIGHT, z);
      g.rotation.y = Math.atan2(-z / d, x / d);
      for (let i = 0; i < n; i++)
        bars.push([
          Shapes.put(Shapes.rbox(len / n, 0.3, 0.3, 0.06, 1), (-(i + 0.5) * len) / n, 0, 0),
          i % 2 ? '#ffffff' : '#ff2f4a'
        ]);
      const post = Shapes.merge([
          [Shapes.put(Shapes.rbox(0.5, 1.3, 0.5, 0.12, 2), 0, 0.35, 0), '#3b3550'],
          [Shapes.ball(0, 1.12, 0, 0.3, 0.3, 0.3), '#ffd021']
        ]),
        p = new T.Mesh(post, this.gfx.materials.all.face),
        a = new T.Mesh(Shapes.merge(bars), this.gfx.materials.all.face);
      p.castShadow = a.castShadow = true;
      p.position.x = hw + 0.3;
      arm.position.set(hw + 0.1, 0.72, 0);
      arm.add(a);
      g.add(p, arm);
      this.gfx.stage.add(g);
      const s = new T.Mesh(new T.PlaneGeometry(2.1, 1.4).rotateX(-Gfx.UP), this.gfx.materials.label('½'));
      s.position.set(x - 0.95, 1.9, z + 1.1);
      s.renderOrder = 7;
      this.gfx.stage.add(s);
      this.gate = { arm, s, a: 0, x, z, next: -1, t: 9 };
    }
    stepToppings(dt) {
      for (const d of this.toppings) {
        d.at.forEach((i, q) => {
          const v = this.gfx.level.board[i];
          if (!v || v[1] !== d.k || this.intro < Blocks.INTRO || this.moving.get(i)?.grow) {
            d.m.setMatrixAt(q, zero);
            return;
          }
          const p = this.cellPos(i),
            s = this.gfx.cell * (d.k === '!' ? 1.6 + (calm ? 0 : Math.sin(this.gfx.now * 5 + i) * 0.1) : 1.05);
          M4.compose(
            P3.set(p[0], this.gfx.cell * 1.5 + 0.06, p[2]),
            Q.setFromEuler(E3.set(0.35, d.k === '!' && !calm ? Math.sin(this.gfx.now * 2 + i) * 0.5 : 0, 0)),
            S3.setScalar(s)
          );
          d.m.setMatrixAt(q, M4);
        });
        d.m.instanceMatrix.needsUpdate = true;
      }
      if (!this.gate) return;
      const half = this.gfx.level.nextIsHalf,
        thru = this.gfx.level.belt.some(
          j =>
            !j.half &&
            j.c &&
            j.p > this.gfx.track.half - this.gfx.level.n * 0.28 &&
            j.p < this.gfx.track.half + this.gfx.level.n * 0.14
        ),
        want = half && !thru ? 0 : -1.15;
      if (this.gate.next !== half) {
        this.gate.next = half;
        this.gate.t = 0;
        this.gate.s.material = this.gfx.materials.label(half ? '½' : '1', false);
      }
      this.gate.t += dt;
      this.gate.a += (want - this.gate.a) * (1 - Math.exp(-dt * 11));
      this.gate.arm.rotation.z = this.gate.a;
      this.gate.s.scale.setScalar(1 + Math.max(0, 0.35 - this.gate.t) * 2);
    }
    tint(i, k, r = 0.6) {
      const { level } = this.gfx,
        off = level.isDark(i),
        inked = level.ink?.includes(i);
      this.mesh.setColorAt(
        i,
        C3.set(inked ? Blocks.INK : off ? Blocks.NIGHT : PAL[k ? k[0] : 'w']).multiplyScalar(
          (0.8 + r * 0.2) * (level.lit && !off ? 1.7 : 1)
        )
      );
    }
    plateAt(i, k = 1) {
      const p = this.cellPos(i);
      M4.compose(
        P3.set(p[0], this.gfx.cell * 0.4, p[2]),
        Q.identity(),
        S3.set(this.gfx.cell * 1.06 * k, this.gfx.cell * 0.8 * k, this.gfx.cell * 1.06 * k)
      );
      this.plate.setMatrixAt(i, M4);
    }
    setCell(i, lift, k) {
      const p = this.cellPos(i);
      M4.compose(
        P3.set(p[0], p[1] + lift, p[2]),
        Q.identity(),
        S3.set(this.gfx.cell * 0.94 * k, this.gfx.cell * 1.5 * k, this.gfx.cell * 0.94 * k)
      );
      this.mesh.setMatrixAt(i, M4);
      return p;
    }
    step(dt) {
      if (this.intro < Blocks.INTRO) {
        this.intro += dt;
        const m = (this.gfx.level.n - 1) / 2,
          end = this.intro >= Blocks.INTRO;
        this.gfx.level.board.forEach((c, i) => {
          if (!c) return;
          const x = (i % this.gfx.level.n) - m,
            y = ((i / this.gfx.level.n) | 0) - m,
            d = (Math.hypot(x, y) / (m * 1.42)) * 0.42,
            e = end ? 1 : Math.max(0, Math.min(1, (this.intro - d) / 0.5)),
            b = 1 + 2.2 * (e - 1) ** 3 + 1.2 * (e - 1) ** 2,
            p = this.setCell(i, (1 - b) * 5, Math.min(1, e * 2.5));
          const k = Math.min(1, e * 2);
          M4.compose(
            P3.set(p[0], this.gfx.cell * 0.4, p[2]),
            Q.identity(),
            S3.set(this.gfx.cell * 1.06 * k, this.gfx.cell * 0.8 * k, this.gfx.cell * 1.06 * k)
          );
          this.plate.setMatrixAt(i, M4);
        });
        this.mesh.instanceMatrix.needsUpdate = this.plate.instanceMatrix.needsUpdate = true;
      } else if (this.moving.size) {
        for (const [i, r] of this.moving) {
          r.t += dt;
          if (!this.gfx.level.board[i]) {
            this.moving.delete(i);
            continue;
          }
          if (r.grow) {
            const e = Math.max(0, Math.min(1, (r.t - r.wait) / 0.32)),
              b = 1 + 2.7 * (e - 1) ** 3 + 1.7 * (e - 1) ** 2;
            this.setCell(i, (1 - e) * (r.lift || 1.2), Math.max(0.001, b));
            this.plateAt(i, Math.max(0.001, e));
            this.plate.instanceMatrix.needsUpdate = true;
            if (e >= 1) this.moving.delete(i);
            continue;
          }
          const e = Math.min(1, r.t / 0.34);
          this.setCell(i, -Math.sin(e * 9) * (1 - e) ** 2 * this.gfx.cell * 0.34 * r.k, 1);
          if (e >= 1) this.moving.delete(i);
        }
        this.mesh.instanceMatrix.needsUpdate = true;
      }
      for (const c of this.caps) for (const p of c.parts) p.visible = this.intro >= Blocks.INTRO;
    }
    cellPos(i) {
      return [
        ((i % this.gfx.level.n) + 0.5) * this.gfx.cell - Gfx.BOARD / 2,
        this.gfx.cell * 0.75 + 0.03,
        (((i / this.gfx.level.n) | 0) + 0.5) * this.gfx.cell - Gfx.BOARD / 2
      ];
    }
    flat(k, x, y, z, w, h, order) {
      const o = new T.Mesh(new T.PlaneGeometry(w, h).rotateX(-Math.PI / 2), this.gfx.materials.sticker(k));
      o.position.set(x, y, z);
      o.renderOrder = order;
      this.gfx.stage.add(o);
      return o;
    }
    addCovers() {
      this.caps = [];
      const top = this.gfx.cell * 1.5 + 0.06;
      for (const o of this.gfx.level.covers || []) {
        if (!this.gfx.level.grid.isShut(o)) continue;
        const w = o.w * this.gfx.cell,
          h = o.h * this.gfx.cell,
          x = o.x * this.gfx.cell - Gfx.BOARD / 2 + w / 2,
          z = o.y * this.gfx.cell - Gfx.BOARD / 2 + h / 2,
          rim = o.kind === 'lock' ? '#66718a' : '#b9762f',
          c = { o, x, z, w, h, parts: [], wob: 0 };
        const m =
            this.gfx.materials.all['rim' + rim] ||
            (this.gfx.materials.all['rim' + rim] = this.gfx.materials.plain(rim, { roughness: 0.4 })),
          b = 0.2;
        for (const [bw, bh, bx, bz] of [
          [w + b, b, 0, -h / 2],
          [w + b, b, 0, h / 2],
          [b, h + b, -w / 2, 0],
          [b, h + b, w / 2, 0]
        ])
          c.parts.push(this.gfx.mesh(Shapes.rbox(bw, 0.5, bh, 0.08, 1), m, x + bx, top - 0.1, z + bz));
        c.parts.push(this.flat(o.kind, x, top, z, w, h, 3));
        if (o.kind === 'lock') {
          const s = Math.min(w, h) * 0.95;
          c.badge = this.flat('pad', x, top + 0.3, z, s, s, 5);
          const p = this.cellPos(o.watch[0]),
            ks = Math.max(1.05, this.gfx.cell * 1.75);
          c.key = this.flat('key', p[0], top + 0.12, p[2], ks, ks, 5);
          c.parts.push(c.key);
        } else {
          c.badge = new T.Mesh(new T.PlaneGeometry(2.1, 1.4).rotateX(-Gfx.UP), this.gfx.materials.label('0'));
          c.badge.position.set(x, top + 0.6, z);
          c.badge.renderOrder = 6;
          this.gfx.stage.add(c.badge);
        }
        c.parts.push(c.badge);
        this.caps.push(c);
      }
    }
    stepCovers(dt) {
      // zählt Netze mit und meldet geöffnete Abdeckungen
      this.caps = this.caps.filter(c => {
        const n = this.gfx.level.grid.missing(c.o);
        if (c.n !== undefined && n < c.n) c.wob = 0.3;
        c.n = n;
        c.wob = Math.max(0, c.wob - dt);
        if (n > 0 && c.o.cells.some(i => this.gfx.level.board[i])) {
          const s = 1 + Math.sin(c.wob * 40) * c.wob * 0.4 + (c.key && !calm ? Math.sin(this.gfx.now * 4) * 0.05 : 0);
          c.badge.scale.setScalar(s);
          if (c.key) c.key.scale.setScalar(calm ? 1 : 1 + Math.sin(this.gfx.now * 5) * 0.1);
          else c.badge.material = this.gfx.materials.label(String(n));
          return true;
        }
        c.parts.forEach(p => this.gfx.stage.remove(p));
        this.gfx.effects.list.push({
          type: 'open',
          x: c.x,
          z: c.z,
          w: c.w,
          h: c.h,
          c: c.key ? ['#c3cede', '#ffc21a'] : ['#f0c27a', '#b9762f'],
          t: 0,
          len: 0.9
        });
        this.gfx.opened?.(c.o.kind);
        return false;
      });
    }
  }
  return Blocks;
})();

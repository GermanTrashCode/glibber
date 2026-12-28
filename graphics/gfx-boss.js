// Der Boss im Level: schwebt über der Mitte, holt aus, taumelt bei Treffern und zieht am Ende ab.
const BossView = (() => {
  const T = THREE;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  class BossView extends GfxPart {
    constructor(gfx) {
      super(gfx);
      this.bug = null;
    }
    // Auf dem Bauch steht, in wie vielen Zügen er wieder zuschlägt, über ihm schweben seine Herzen
    enter() {
      const { geo, materials } = this.gfx,
        model = BossModels.geo(this.gfx.level.boss.kind);
      geo.wing ??= Shapes.ball(0.75, 0, 0, 0.75, 0.38, 0.05, 14);
      materials.all.wing ??= new T.MeshStandardMaterial({
        color: '#d9f3ff',
        roughness: 0.2,
        transparent: true,
        opacity: 0.75
      });
      const g = new T.Group(),
        lean = new T.Group(),
        add = (a, m, x = 0, y = 0, z = 0) => {
          const o = new T.Mesh(a, m);
          o.position.set(x, y, z);
          lean.add(o);
          return o;
        };
      g.add(lean);
      lean.rotation.x = Gfx.LEAN;
      add(model.body, this.gfx.materials.all.face).castShadow = true;
      add(model.hull, this.gfx.materials.all.ink);
      this.bug = {
        g,
        lean,
        wings: (model.wings ? [-1, 1] : []).map(s => {
          const w = add(this.gfx.geo.wing, this.gfx.materials.all.wing, s * 0.7, 0.5, -0.5);
          w.scale.x = s;
          return w;
        }),
        num: add(this.gfx.geo.num, this.gfx.materials.label('4'), 0, -0.36, 1),
        hp: add(new T.PlaneGeometry(3.2, 0.8), this.gfx.materials.label('0'), 0, 2.25, 0.2),
        t: 0,
        act: '',
        a: 9
      };
      this.bug.num.renderOrder = 7;
      this.bug.num.scale.setScalar(1.15);
      this.bug.hp.renderOrder = 7;
      this.gfx.stage.add(g);
    }
    step(dt) {
      if (!this.bug) return;
      const b = this.bug,
        k = calm ? 0 : 1,
        left = Boss.EVERY - (this.gfx.level.boss.t % Boss.EVERY);
      b.t += dt;
      b.a += dt;
      const won = this.gfx.level.state === 'won';
      if (won && b.act !== 'gone') {
        b.act = 'gone';
        b.a = 0;
      }
      let s = Math.min(1, b.t / 0.5),
        x = Math.sin(b.t * 0.9) * 0.5 * k,
        y = 2.5 + Math.sin(b.t * 2.4) * 0.18 * k,
        z = -0.6 + Math.sin(b.t * 1.3) * 0.25 * k,
        r = Math.sin(b.t * 1.7) * 0.07 * k,
        q = 0;
      if (b.act === 'spit' && b.a < 0.5) q = Math.sin((b.a / 0.5) * Math.PI) * 0.25;
      if (b.act === 'hit' && b.a < 0.6) {
        r += Math.sin(b.a * 38) * 0.35 * (1 - b.a / 0.6);
        z -= Math.sin((b.a / 0.6) * Math.PI) * 0.8;
      }
      if (left === 1) x += Math.sin(this.gfx.now * 45) * 0.035 * k;
      if (b.act === 'gone') {
        if (b.a > 0.9) {
          this.gfx.stage.remove(b.g);
          this.bug = null;
          return;
        }
        const e = b.a / 0.9;
        y += e * e * 7;
        z -= e * e * 9;
        r += e * 9 * k;
        s = 1 - e * 0.6;
      }
      b.g.position.set(x, y, z);
      b.g.scale.setScalar(1.05 * s);
      b.lean.rotation.z = r;
      b.lean.scale.set(1 + q, 1 - q, 1 + q);
      b.wings.forEach((w, i) => {
        w.rotation.z = (i ? 1 : -1) * (0.35 + Math.sin(b.t * 34) * 0.35 * k);
      });
      b.num.material = this.gfx.materials.label(String(left), false, left === 1 ? '#e0002a' : '#2b1050');
      b.hp.material = this.gfx.materials.hearts(this.gfx.level.boss.h, this.gfx.level.boss.max);
    }
  }
  return BossView;
})();

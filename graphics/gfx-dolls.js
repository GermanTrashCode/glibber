// Die Glibbis: Körper, Gesicht, Hut, Verbindungen und ihre Bewegungen.
const Dolls = (() => {
  const T = THREE;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  class Dolls extends GfxPart {
    constructor(gfx) {
      super(gfx);
      this.views = {};
      this.tubes = [];
      this.pool = new Map();
      this.used = 0;
      this.hat = null;
      this.arriving = 0; // bis zu dieser Zeit fahren neue Figuren von unten ein
    }
    // ---------- Figuren ----------
    view(j) {
      return this.views[j.id] || (this.views[j.id] = { x: 0, y: 0, z: 0, sq: 0, vel: 0, s: 1, fresh: 1 });
    }
    doll(key) {
      // Szenenobjekt je Figur, wird wiederverwendet
      let o = this.pool.get(key);
      if (o) return o;
      const root = new T.Group(),
        lean = new T.Group();
      root.add(lean);
      lean.position.y = 0.12;
      const add = (g, m, cast) => {
        const q = new T.Mesh(g, m);
        q.castShadow = cast;
        lean.add(q);
        return q;
      };
      o = {
        root,
        lean,
        body: add(this.gfx.geo.body, this.gfx.materials.gummy('r'), true),
        face: add(this.gfx.geo.fok, this.gfx.materials.all.face),
        num: add(this.gfx.geo.num, this.gfx.materials.label('0')),
        ghost: add(this.gfx.geo.ghost, this.gfx.materials.all.sheet, true),
        ink: add(this.gfx.geo.bodyHull, this.gfx.materials.all.ink),
        inkG: add(this.gfx.geo.ghostHull, this.gfx.materials.all.ink),
        kart: null,
        ice: null,
        crack: null
      };
      o.body.receiveShadow = true;
      o.num.position.set(0, -0.34, 0.92);
      o.num.renderOrder = 4;
      this.gfx.scene.add(root);
      this.pool.set(key, o);
      return o;
    }
    pose(key, j, v, o = {}) {
      const d = this.doll(key),
        k = v.s * (o.scale ?? 1);
      d.root.visible = true;
      d.used = this.gfx.now;
      d.root.position.set(v.x, v.y + (v.air || 0), v.z);
      d.root.scale.setScalar(k);
      d.lean.rotation.set(Gfx.LEAN, 0, o.roll || 0);
      const q = v.sq;
      d.lean.scale.set(1 + q, 1 - q, 1 + q * 0.5);
      d.lean.position.y = 0.95 * (1 - q);
      d.lean.position.z = 0.12;
      if (d.ice) d.ice.visible = d.core.visible = d.crack.visible = d.inkI.visible = !!j.max; // Objekte werden über Level hinweg wiederverwendet
      d.ink.visible = !j.max && !j.hid;
      d.inkG.visible = !!j.hid;
      if (o.kart && !d.kart) {
        d.kart = new T.Mesh(this.gfx.geo.kart, this.gfx.materials.all.face);
        d.kart.position.y = 0.1;
        d.root.add(d.kart);
      }
      if (d.kart) {
        d.kart.visible = !!o.kart;
        d.kart.rotation.y = o.turn || 0;
      }
      if (j.max) {
        if (d.frost) d.frost.visible = false;
        if (!d.ice) {
          d.ice = new T.Mesh(this.gfx.geo.ice, this.gfx.materials.all.ice);
          d.ice.castShadow = true;
          d.core = new T.Mesh(this.gfx.geo.ice, this.gfx.materials.all.core);
          d.core.scale.set(0.82, 0.8, 0.8);
          d.crack = new T.Mesh(this.gfx.geo.plane, this.gfx.materials.cracks(1));
          d.crack.position.z = 0.87;
          d.crack.renderOrder = 3;
          d.inkI = new T.Mesh(this.gfx.geo.iceHull, this.gfx.materials.all.ink);
          d.lean.add(d.core, d.ice, d.crack, d.inkI);
        }
        d.body.visible = d.face.visible = d.ghost.visible = false;
        if (d.hat) d.hat.visible = false;
        const st = Math.min(4, Math.max(0, j.max - j.ice));
        d.crack.visible = st > 0;
        if (st) d.crack.material = this.gfx.materials.cracks(st);
        d.num.visible = true;
        d.num.material = this.gfx.materials.label(String(j.ice));
        d.num.position.set(0, 0, 0.95);
        d.num.scale.setScalar(1.7);
        return d;
      }
      // Von Frosti eingefroren: ein Hauch Eis um die Figur
      if (j.cold && !d.frost) {
        d.frost = new T.Mesh(this.gfx.geo.ice, this.gfx.materials.all.ice);
        d.frost.scale.set(1.15, 1.2, 1);
        d.lean.add(d.frost);
      }
      if (d.frost) d.frost.visible = !!j.cold;
      const L = j.c === 'n';
      d.ghost.visible = !!j.hid;
      d.body.visible = d.face.visible = !j.hid;
      d.num.visible = true;
      if (j.hid) {
        if (d.hat) d.hat.visible = false;
        d.num.material = this.gfx.materials.label('?', false, '#28324f');
        d.num.position.set(0, 0.12, 1.08);
        d.num.scale.setScalar(1.5);
        d.ghost.rotation.z = calm ? 0 : Math.sin(this.gfx.now * 1.6 + j.id) * 0.05;
        return d;
      }
      d.body.material = this.gfx.materials.gummy(j.c);
      d.body.geometry = j.c === '*' ? this.gfx.geo.rain : this.gfx.geo.body;
      d.face.geometry = this.gfx.geo[(L ? 'l' : 'f') + (o.mood || 'ok')];
      d.face.material = this.gfx.materials.all.face;
      const hat = o.crown ? Items.geo('hat', 'krone').body : this.hat;
      if (hat && !d.hat) {
        d.hat = new T.Mesh(hat, this.gfx.materials.all.face);
        d.lean.add(d.hat);
      }
      if (d.hat) {
        d.hat.visible = !!hat;
        if (hat) d.hat.geometry = hat;
      }
      this.pearls(d, o.pearls || 0, j.only);
      if (j.laps && !d.lap) {
        d.lap = new T.Mesh(this.gfx.geo.num, this.gfx.materials.label('+1'));
        d.lap.position.set(0.95, 0.75, 1.35);
        d.lap.scale.setScalar(1.05);
        d.lap.renderOrder = 5;
        d.lean.add(d.lap);
      }
      if (d.lap) {
        d.lap.visible = !!j.laps;
        if (j.laps) d.lap.material = this.gfx.materials.label('+' + j.laps);
      }
      d.num.material = this.gfx.materials.label(j.a ? String(j.a) : Materials.DONE, o.dim);
      d.num.position.set(0, -0.3, 0.97);
      d.num.scale.setScalar(1.45);
      return d;
    }
    // Perlen in der gewählten Farbe kreisen um den Regenbogen-Glibbi, je stärker er ist, desto mehr
    pearls(d, count, color) {
      if (!d.pearls && !count) return;
      if (!d.pearls) {
        d.pearls = new T.Group();
        for (let i = 0; i < 6; i++) {
          const pearl = new T.Mesh(this.gfx.geo.pearl, this.gfx.materials.all.face),
            ink = new T.Mesh(this.gfx.geo.pearl, this.gfx.materials.all.ink);
          ink.scale.setScalar(1.22);
          pearl.add(ink);
          d.pearls.add(pearl);
        }
        d.root.add(d.pearls);
      }
      d.pearls.children.forEach((pearl, i) => {
        const t = (i / Math.max(1, count)) * Math.PI * 2 + (calm ? 0 : this.gfx.now * 3);
        pearl.visible = i < count;
        pearl.material = this.gfx.materials.gummy(color || '*');
        pearl.position.set(Math.cos(t) * 1.45, 1.05, Math.sin(t) * 1.3);
      });
    }
    tube(a, b, ca, cb) {
      const A = new T.Vector3(a.x, a.y + 0.85, a.z + 0.1),
        B = new T.Vector3(b.x, b.y + 0.85, b.z + 0.1),
        mid = A.clone().lerp(B, 0.5);
      for (const [p, c] of [
        [A, ca],
        [B, cb]
      ]) {
        let t = this.tubes[this.used];
        if (!t) {
          t = this.tubes[this.used] = new T.Mesh(this.gfx.geo.tube, this.gfx.materials.gummy('r'));
          t.castShadow = true;
          const h = new T.Mesh(this.gfx.geo.tube, this.gfx.materials.all.ink);
          h.scale.set(1.45, 1, 1.45);
          t.add(h);
          this.gfx.scene.add(t);
        }
        this.used++;
        t.visible = true;
        t.material = c === '?' ? this.gfx.materials.all.sheet : this.gfx.materials.gummy(c);
        t.position.copy(p);
        const d = mid.clone().sub(p),
          l = d.length();
        t.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
        t.scale.set(1, l, 1);
      }
    }
    blink(id) {
      return (this.gfx.now * 0.9 + id * 1.37) % 4 < 0.13 ? 'shut' : 'ok';
    }
    spring(v, dt) {
      v.vel += (-v.sq * 420 - v.vel * 15) * Math.min(dt, 0.025);
      v.sq = Math.max(-0.3, Math.min(0.3, v.sq + v.vel * dt));
    }
    glide(j, x, y, z, s, dt) {
      const v = this.view(j);
      if (v.fresh)
        Object.assign(v, {
          x,
          y,
          z: z + (this.gfx.blocks.intro < 0.1 || this.gfx.now < this.arriving ? 9 + Math.abs(x) * 0.8 : 0),
          s,
          fresh: 0,
          vx: 0,
          vz: 0
        });
      // Gedämpfte Feder statt abruptem Start: weich anfahren, weich ankommen
      const w = 13,
        h = Math.min(0.05, dt) / 2;
      for (let q = 0; q < 2; q++) {
        v.vx = (v.vx || 0) + ((x - v.x) * w * w - 2 * w * (v.vx || 0)) * h;
        v.vz = (v.vz || 0) + ((z - v.z) * w * w - 2 * w * (v.vz || 0)) * h;
        v.x += v.vx * h;
        v.z += v.vz * h;
      }
      const k = 1 - Math.exp(-dt * 12);
      v.y += (y - v.y) * k;
      v.s += (s - v.s) * k;
      v.hop = Math.max(0, (v.hop || 0) - dt);
      v.air = v.hop ? Math.sin((v.hop / 0.42) * Math.PI) * 1.5 : Math.min(0.35, Math.abs(v.vz) * 0.03);
      this.spring(v, dt);
      return v;
    }
    wear(id) {
      this.hat = id ? Items.geo('hat', id).body : null;
    }
  }
  return Dolls;
})();

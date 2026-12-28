// Kurze Effekte: Schüsse, Splitter, Ringe, Konfetti, Blubberbombe und Bummelzug.
const Effects = (() => {
  const T = THREE;
  const PAL = Picture.COLORS;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const M4 = new T.Matrix4();
  const Q = new T.Quaternion();
  const P3 = new T.Vector3();
  const S3 = new T.Vector3();
  const E3 = new T.Euler();
  const C3 = new T.Color();
  class Effects extends GfxPart {
    constructor(gfx) {
      super(gfx);
      this.list = [];
      this.bits = null;
      this.flyers = null;
      this.cubes = 0;
      this.dots = 0;
    }
    train(k) {
      // Zug aus Bonbonfarben, vorne ist +x, am Steuer sitzt ein Glibbi
      if (!this.gfx.geo.loco) {
        const red = '#ff4058',
          y = '#ffd021',
          d = '#2b2440',
          box = (w, h, dd, x, yy, z, r = 0.1) => Shapes.put(Shapes.rbox(w, h, dd, r, 2), x, yy, z),
          wheel = (x, z, r) => Shapes.put(new T.CylinderGeometry(r, r, 0.14, 18).rotateX(Math.PI / 2), x, r, z),
          car = (x, c) => [
            [box(1.5, 0.7, 1.3, x, 0.72, 0), c],
            [box(1.6, 0.14, 1.4, x, 0.34, 0, 0.05), d],
            ...[-1, 1].flatMap(s => [
              [wheel(x - 0.45, s * 0.68, 0.26), y],
              [wheel(x + 0.45, s * 0.68, 0.26), y]
            ])
          ];
        this.gfx.geo.loco = Shapes.merge([
          [box(1.1, 1.5, 1.4, -0.55, 1.05, 0, 0.14), red],
          [box(1.35, 0.2, 1.6, -0.55, 1.9, 0, 0.09), y],
          [box(0.75, 0.62, 1.46, -0.55, 1.3, 0, 0.1), '#bff0ff'],
          [Shapes.put(new T.CylinderGeometry(0.56, 0.56, 1.3, 20).rotateZ(Math.PI / 2), 0.6, 0.95, 0), red],
          [Shapes.put(new T.CylinderGeometry(0.6, 0.6, 0.16, 20).rotateZ(Math.PI / 2), 1.22, 0.95, 0), y],
          [Shapes.ball(1.3, 0.95, 0, 0.1, 0.42, 0.42), '#fff3a0'],
          [Shapes.put(new T.CylinderGeometry(0.27, 0.17, 0.62, 14), 0.8, 1.7, 0), d],
          [box(2.5, 0.18, 1.3, 0.1, 0.36, 0, 0.06), d],
          [Shapes.put(new T.ConeGeometry(0.5, 0.55, 4).rotateZ(-Math.PI / 2), 1.5, 0.36, 0), y],
          ...[-1, 1].flatMap(s => [
            [wheel(-0.6, s * 0.74, 0.36), y],
            [wheel(0.35, s * 0.74, 0.27), y],
            [wheel(0.95, s * 0.74, 0.27), y]
          ]),
          ...car(-2.2, '#2fa8ff'),
          ...car(-3.95, '#4be03a')
        ]);
      }
      const g = new T.Group(),
        m = new T.Mesh(this.gfx.geo.loco, this.gfx.materials.all.face);
      m.castShadow = true;
      g.add(m);
      for (const [x, c] of [
        [-2.2, 'y'],
        [-3.95, 'k']
      ]) {
        const p = new T.Group();
        p.add(
          new T.Mesh(this.gfx.geo.body, this.gfx.materials.gummy(c)),
          new T.Mesh(this.gfx.geo.bodyHull, this.gfx.materials.all.ink),
          new T.Mesh(this.gfx.geo.fok, this.gfx.materials.all.face)
        );
        p.position.set(x, 1.3, 0);
        p.rotation.x = Gfx.LEAN * 0.8;
        p.scale.setScalar(0.5);
        g.add(p);
      }
      g.scale.setScalar(k);
      return g;
    }
    addCube(x, y, z, s, c, rx = 0, ry = 0) {
      if (this.cubes >= 500) return;
      M4.compose(P3.set(x, y, z), Q.setFromEuler(E3.set(rx, ry, 0)), S3.setScalar(s));
      this.flyers.setMatrixAt(this.cubes, M4);
      this.flyers.setColorAt(this.cubes++, C3.set(c));
    }
    addDot(x, y, z, sx, sy, sz, c, r = 0) {
      if (this.dots >= 700) return;
      M4.compose(P3.set(x, y, z), Q.setFromEuler(E3.set(r, r * 1.3, r * 0.7)), S3.set(sx, sy, sz));
      this.bits.setMatrixAt(this.dots, M4);
      this.bits.setColorAt(this.dots++, C3.set(c));
    }
    step(dt) {
      this.cubes = this.dots = 0;
      const late = this.list.filter(f => f.type === 'gone' && f.t + dt >= f.len);
      this.list = this.list.filter(f => (f.t += dt) < f.len || (f.obj && this.gfx.stage.remove(f.obj), false));
      late.forEach(f => this.gfx.kill(f.i, f.c, f.from));
      if (this.gfx.blocks.mark && !calm)
        this.gfx.blocks.mark.material.opacity = 0.5 + Math.sin(this.gfx.now * 8) * 0.16;
      for (const f of this.list) {
        const k = f.t / f.len;
        if (f.type === 'shot') {
          const [bx, by, bz] = f.to,
            c = PAL[f.c];
          if (f.t < f.hit) {
            this.addCube(bx, by, bz, this.gfx.cell * 0.97, c);
            const e = Math.max(0, (f.t - f.wait) / (f.hit - f.wait));
            if (f.t >= f.wait)
              for (let i = 0; i < 7; i++) {
                const q = Math.max(0, e - i * 0.085),
                  s = 0.25 - i * 0.03;
                this.addDot(
                  f.x + (bx - f.x) * q,
                  f.y + (by - f.y) * q + Math.sin(q * Math.PI) * 0.5,
                  f.z + (bz - f.z) * q,
                  s,
                  s,
                  s,
                  c
                );
              }
          } else {
            const e = (f.t - f.hit) / (f.len - f.hit);
            this.addCube(
              bx,
              by + e * 1.4 - e * e * 1.2,
              bz,
              this.gfx.cell * (1 + 0.5 * e) * (1 - e * e),
              c,
              e * 3,
              e * 2
            );
            for (let i = 0; i < 4; i++) {
              const a = f.a + i * 1.6,
                d = e * this.gfx.cell * 2.4,
                s = 0.11 * (1 - e);
              this.addDot(bx + Math.cos(a) * d, by + e * 1.6 - e * e * 2.2, bz + Math.sin(a) * d, s, s, s, c);
            }
          }
        }
        if (f.type === 'spit' && f.t > 0) {
          const [ax, ay, az] = f.from,
            [bx, by, bz] = f.to;
          this.addCube(
            ax + (bx - ax) * k,
            ay + (by - ay) * k + Math.sin(k * Math.PI) * 1.2,
            az + (bz - az) * k,
            this.gfx.cell * (f.big ? 1.1 : 0.9),
            PAL[f.c] || '#fff',
            k * 6,
            k * 4
          );
        }
        if (f.type === 'bye')
          this.gfx.dolls.pose(
            'b' + f.id,
            { c: f.c, a: 0 },
            { x: f.x, y: f.y + Math.sin(k * Math.PI) * 1.6, z: f.z, s: f.s, sq: k < 0.25 ? 0.15 : -0.12 },
            { mood: 'shut', scale: Math.max(0.01, 1 - k ** 3) }
          );
        if (f.obj) {
          // Blubberbombe fällt, Bummelzug fährt
          if (f.type === 'bomb') {
            const e = Math.min(1, f.t / 0.43);
            f.obj.position.set(f.x, 1.3 + (1 - e * e) * 8, f.z);
            f.obj.rotation.z = Math.sin(f.t * 14) * 0.15;
            f.obj.visible = f.t < 0.45;
            if (f.t >= 0.43 && !f.hit) {
              f.hit = 1;
              if (!calm) {
                this.gfx.shaking = 0.28;
                this.gfx.punch = 1.4;
              }
              this.list.push({ type: 'ring', x: f.x, y: 0.6, z: f.z, big: f.r * 1.7, t: 0, len: 0.6 });
            }
            if (f.hit)
              for (let i = 0; i < 26; i++) {
                const q = (f.t - 0.43) / (f.len - 0.43),
                  a = i * 2.4,
                  d = f.r * (0.5 + ((i * 37) % 10) / 9) * (1 - (1 - q) ** 3) * 1.3,
                  s = 0.22 * (1 - q);
                this.addDot(
                  f.x + Math.cos(a) * d,
                  1 + q * (1.5 + (i % 3)),
                  f.z + Math.sin(a) * d,
                  s,
                  s,
                  s,
                  i % 3 ? '#ff8ccb' : '#ffffff'
                );
              }
          } else {
            const x = -Gfx.BOARD / 2 - 3.4 + (f.t / f.len) * (Gfx.BOARD + 9.5);
            f.obj.position.set(x, 0.95 + (calm ? 0 : Math.abs(Math.sin(f.t * 22)) * 0.05), f.z);
            f.obj.rotation.z = calm ? 0 : Math.sin(f.t * 19) * 0.02;
            if (!calm) this.gfx.shaking = Math.max(this.gfx.shaking, 0.06);
            for (let i = 0; i < 9; i++) {
              const q = (f.t * 2.2 + i / 9) % 1,
                s = (0.1 + q * 0.28) * (1 - q * 0.7) * f.k;
              this.addDot(x + 0.75 * f.k - q * 2.6, 0.95 + (1.75 + q * 1.5) * f.k, f.z - q * 0.3, s, s, s, '#ffffff');
            }
          }
        }
        if (f.type === 'ice')
          for (let i = 0; i < f.n; i++) {
            const a = i * 2.4 + f.a,
              sp = 1.6 + ((i * 37) % 10) / 4,
              s = (0.16 + ((i * 53) % 10) / 45) * (1 - k * k);
            this.addDot(
              f.x + Math.cos(a) * sp * k * 1.5,
              Math.max(0.1, f.y + 0.9 + 5 * k * (0.5 + (i % 3) * 0.3) - 8 * k * k),
              f.z + Math.sin(a) * sp * k * 1.2,
              s * 1.5,
              s,
              s * 0.8,
              i % 3 ? '#a6e6ff' : '#ffffff',
              a + k * 8
            );
          }
        if (f.type === 'open')
          for (let i = 0; i < 40; i++) {
            const u = ((i * 37) % 40) / 40 - 0.5,
              v = ((i * 23) % 40) / 40 - 0.5,
              s = 0.3 * (1 - k * k);
            this.addDot(
              f.x + u * f.w * (1 + k * 1.6),
              1.2 + 6 * k * (0.4 + (i % 4) * 0.25) - 8 * k * k,
              f.z + v * f.h * (1 + k * 1.6),
              s * 1.6,
              s * 0.5,
              s * 0.5,
              f.c[i % 2],
              i + k * 9
            );
          }
        if (f.type === 'chip') {
          const [bx, by, bz] = f.to,
            e = Math.max(0, (f.t - 0.1) / (f.len - 0.1));
          if (f.t < 0.1) {
            const q = f.t / 0.1;
            for (let i = 0; i < 5; i++) {
              const w = Math.max(0, q - i * 0.1),
                s = 0.22 - i * 0.03;
              this.addDot(f.x + (bx - f.x) * w, f.y + (by - f.y) * w, f.z + (bz - f.z) * w, s, s, s, PAL[f.c]);
            }
          } else
            for (let i = 0; i < 9; i++) {
              const a = i * 0.7 + f.a,
                d = e * this.gfx.cell * 2.6,
                s = this.gfx.cell * 0.3 * (1 - e * e);
              this.addDot(
                bx + Math.cos(a) * d,
                by + this.gfx.cell * 0.8 + e * 2.2 - e * e * 2.8,
                bz + Math.sin(a) * d,
                s,
                s * 0.4,
                s,
                i % 3 ? '#ffe3ee' : '#ff9fc2',
                a + e * 7
              );
            }
        }
        if (f.type === 'ring')
          for (let i = 0; i < 18; i++) {
            const a = (i / 18) * 6.283 + k,
              d = 0.8 + k * f.big,
              s = 0.24 * (1 - k);
            this.addDot(
              f.x + Math.cos(a) * d,
              f.y + 1 + k,
              f.z + Math.sin(a) * d * 0.8,
              s,
              s,
              s,
              PAL['yorkpbg'[i % 7]],
              a + k * 6
            );
          }
        if (f.type === 'puff')
          for (let i = 0; i < 10; i++) {
            const a = i * 0.63,
              d = 0.5 + k * 1.6,
              s = 0.2 * (1 - k);
            this.addDot(f.x + Math.cos(a) * d, f.y + 1 + k * 1.5, f.z + Math.sin(a) * d * 0.7, s, s, s, '#ffffff');
          }
        if (f.type === 'conf') {
          const t = f.t,
            s = Math.min(1, 3 - 3 * k);
          this.addDot(
            f.x + f.vx * t,
            1 + f.vy * t - 7 * t * t,
            f.z + f.vz * t,
            0.2 * s,
            0.03,
            0.13 * s,
            f.c,
            f.a + t * f.r
          );
        }
      }
      for (const m of [this.flyers, this.bits]) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
      this.flyers.count = this.cubes;
      this.bits.count = this.dots;
    }
  }
  return Effects;
})();

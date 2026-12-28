// Baukasten für 3D-Formen: runde Kisten, Bälle und die Körper der Glibbis. Gibt nur Geometrien zurück.
const Shapes = (() => {
  const T = THREE;
  const col = h => new T.Color(h);
  class Shapes {
    // ---------- Geometrie ----------
    static merge(list) {
      // [geometrie, farbe]
      const pos = [],
        nor = [],
        clr = [];
      for (const [g0, c] of list) {
        const g = g0.index ? g0.toNonIndexed() : g0;
        pos.push(...g.attributes.position.array);
        nor.push(...g.attributes.normal.array);
        const k = col(c || '#fff');
        for (let i = 0; i < g.attributes.position.count; i++) clr.push(k.r, k.g, k.b);
      }
      const o = new T.BufferGeometry();
      o.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      o.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
      o.setAttribute('color', new T.Float32BufferAttribute(clr, 3));
      return o;
    }
    static put(g, x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) {
      return g.applyMatrix4(
        new T.Matrix4().compose(
          new T.Vector3(x, y, z),
          new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)),
          new T.Vector3(sx, sy, sz)
        )
      );
    }
    static ball(x, y, z, sx, sy, sz, d = 14) {
      return Shapes.put(new T.SphereGeometry(1, d, Math.round(d * 0.7)), x, y, z, sx, sy, sz);
    }
    static rbox(w, h, d, r, seg = 2) {
      // Quader mit runden Kanten
      const n = seg * 2 + 1,
        g = new T.BoxGeometry(1, 1, 1, n, n, n).toNonIndexed(),
        p = g.attributes.position,
        q = g.attributes.normal,
        v = new T.Vector3(),
        b = new T.Vector3(w / 2 - r, h / 2 - r, d / 2 - r),
        e = 0.5 / n;
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        const s = [Math.sign(v.x), Math.sign(v.y), Math.sign(v.z)];
        const inner = k => (Math.abs(k) < e + 1e-4 ? 0 : (Math.abs(k) - e) / (0.5 - e)); // mittlerer Streifen ist die Fläche
        const nrm = new T.Vector3(inner(v.x) * s[0], inner(v.y) * s[1], inner(v.z) * s[2]).normalize();
        p.setXYZ(i, b.x * s[0] + nrm.x * r, b.y * s[1] + nrm.y * r, b.z * s[2] + nrm.z * r);
        q.setXYZ(i, nrm.x, nrm.y, nrm.z);
      }
      return g;
    }
    // Glibbi: weicher Gummiwürfel mit Tolle, Stummelarmen und Füßen
    static body() {
      const g = new T.SphereGeometry(1, 36, 26),
        p = g.attributes.position,
        n = g.attributes.normal,
        e = 3.6;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          y = p.getY(i),
          z = p.getZ(i),
          k = (Math.abs(x) ** e + Math.abs(y) ** e + Math.abs(z) ** e) ** (-1 / e),
          f = v => Math.sign(v) * Math.abs(v * k) ** (e - 1);
        const w = 1 - 0.09 * y * k;
        p.setXYZ(i, x * k * w, y * k * 0.98, z * k * 0.78 * w);
        const v = new T.Vector3(f(x), f(y) / 0.98 + 0.09 * Math.abs(f(x)), f(z) / 0.78).normalize();
        n.setXYZ(i, v.x, v.y, v.z);
      }
      const curl = new T.TubeGeometry(
        new T.CatmullRomCurve3(
          [
            [0, 0.8, 0],
            [-0.03, 1.1, 0],
            [0.1, 1.32, 0.02],
            [0.32, 1.33, 0.05]
          ].map(a => new T.Vector3(...a))
        ),
        12,
        0.15,
        10
      );
      return Shapes.merge([
        [g],
        [curl],
        [Shapes.ball(0.33, 1.33, 0.05, 0.16, 0.16, 0.16)],
        [Shapes.ball(-0.98, -0.12, 0.1, 0.2, 0.27, 0.2)],
        [Shapes.ball(0.98, -0.12, 0.1, 0.2, 0.27, 0.2)],
        [Shapes.ball(-0.42, -0.93, 0.16, 0.29, 0.2, 0.34)],
        [Shapes.ball(0.42, -0.93, 0.16, 0.29, 0.2, 0.34)]
      ]);
    }
    static face(mood, light) {
      const L = [],
        ink = light ? '#ffffff' : '#231a2b',
        dark = '#16111c';
      const mouth = (y, r, w = Math.PI) =>
        Shapes.put(new T.TorusGeometry(r, 0.04, 8, 16, w), 0, y, 0.8, 1, 1, 1, 0, 0, Math.PI + (Math.PI - w) / 2);
      for (const s of [-1, 1]) {
        L.push([Shapes.ball(s * 0.66, 0.2, 0.72, 0.13, 0.08, 0.05), light ? '#ff6f9c' : '#ff8fae']);
        if (mood === 'shut') {
          L.push([Shapes.put(new T.TorusGeometry(0.17, 0.05, 8, 14, Math.PI), s * 0.36, 0.45, 0.8), ink]);
          continue;
        }
        const up = mood === 'spit' ? 0.08 : 0;
        L.push(
          [Shapes.ball(s * 0.35, 0.5, 0.68, 0.27, 0.3, 0.16, 18), '#ffffff'],
          [Shapes.ball(s * 0.31, 0.5 + up, 0.82, 0.16, 0.19, 0.06), dark],
          [Shapes.ball(s * 0.31 + 0.06, 0.59 + up, 0.875, 0.06, 0.06, 0.02, 8), '#ffffff'],
          [Shapes.ball(s * 0.31 - 0.06, 0.43 + up, 0.875, 0.03, 0.03, 0.02, 8), '#ffffff']
        );
      }
      if (mood === 'spit') L.push([Shapes.ball(0, 0.2, 0.79, 0.15, 0.13, 0.05), light ? '#ffffff' : dark]);
      else L.push([mouth(0.3, 0.12), ink]);
      return Shapes.merge(L);
    }
    static hull(g, w) {
      // schwarze Kontur: aufgeblähte Rückseite
      const o = g.clone(),
        p = o.attributes.position,
        n = o.attributes.normal;
      for (let i = 0; i < p.count; i++)
        p.setXYZ(i, p.getX(i) + n.getX(i) * w, p.getY(i) + n.getY(i) * w, p.getZ(i) + n.getZ(i) * w);
      return o;
    }
    // Gleiche Punkte bekommen dieselbe Normale, damit die Kontur an Kanten nicht aufreißt
    static smooth(g) {
      const p = g.attributes.position,
        n = g.attributes.normal,
        sums = new Map(),
        key = i => [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 1e3)).join();
      for (let i = 0; i < p.count; i++) {
        const k = key(i);
        if (!sums.has(k)) sums.set(k, new T.Vector3());
        sums.get(k).add(new T.Vector3().fromBufferAttribute(n, i));
      }
      for (const v of sums.values()) v.normalize();
      for (let i = 0; i < p.count; i++) n.setXYZ(i, ...sums.get(key(i)).toArray());
      return g;
    }
    // Geist: Tuch mit Falten, das über der Figur hängt
    static ghost() {
      const N = 48,
        R = 16,
        pos = [],
        idx = [];
      for (let j = 0; j <= R; j++)
        for (let i = 0; i <= N; i++) {
          const a = (i / N) * Math.PI * 2,
            t = j / R,
            dome = t < 0.45,
            u = dome ? Math.sin(((t / 0.45) * Math.PI) / 2) : 1 + (t - 0.45) * 0.42,
            fold = Math.max(0, t - 0.4) ** 1.4 * 0.42 * Math.sin(a * 7);
          const y = dome
              ? 0.15 + 0.98 * Math.cos(((t / 0.45) * Math.PI) / 2)
              : 0.15 - (t - 0.45) * 2.15 + (t > 0.97 ? 0.1 * Math.sin(a * 7) : 0),
            rr = u + fold;
          pos.push(Math.sin(a) * rr, y, Math.cos(a) * rr * 0.85);
        }
      for (let j = 0; j < R; j++)
        for (let i = 0; i < N; i++) {
          const a = j * (N + 1) + i,
            b = a + N + 1;
          idx.push(a, b, a + 1, b, b + 1, a + 1);
        }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    }
    static outline(hw, r) {
      const s = new T.Shape(),
        a = hw;
      r = Math.max(0.1, Math.min(r, hw));
      s.moveTo(-a + r, -a);
      s.lineTo(a - r, -a);
      s.absarc(a - r, -a + r, r, -Math.PI / 2, 0);
      s.lineTo(a, a - r);
      s.absarc(a - r, a - r, r, 0, Math.PI / 2);
      s.lineTo(-a + r, a);
      s.absarc(-a + r, a - r, r, Math.PI / 2, Math.PI);
      s.lineTo(-a, -a + r);
      s.absarc(-a + r, -a + r, r, Math.PI, Math.PI * 1.5);
      return s;
    }
    static ring(o, ro, i, ri, h, bevel) {
      const s = Shapes.outline(o, ro);
      s.holes.push(Shapes.outline(i, ri));
      const g = new T.ExtrudeGeometry(s, {
        depth: h,
        bevelEnabled: !!bevel,
        bevelThickness: bevel,
        bevelSize: bevel,
        bevelSegments: 3,
        curveSegments: 14
      });
      g.rotateX(-Math.PI / 2);
      return g;
    }
  }
  return Shapes;
})();

// Die Kiste beim Freischalten: fällt ins Bild, bebt und gibt das neue Stück frei. Je seltener, desto länger und wilder.
// Zeichnet auf dieselbe Bühne wie Insel und Level, solange sie läuft.
const Chest = (() => {
  const HUE = ['#9fc6e8', '#2f8bff', '#a63bff', '#ffb21a', '#ff1f3d'];
  const SKY = ['#33507a', '#0f3aa8', '#43108f', '#a34c00', '#070206'];
  const SHAKE = [0.55, 0.95, 1.5, 2.2, 3.4];
  const T = THREE;
  const C = () => new T.Color();
  const M = () => new T.Matrix4();
  class Chest extends Part {
    constructor(game) {
      super(game);
      this.el = this.$('reveal');
      this.scene = null;
      this.camera = null;
      this.rays = null;
      this.halo = null;
      this.ring = null;
      this.box = null;
      this.lid = null;
      this.item = null;
      this.bits = null;
      this.dust = [];
      this.time = 0;
      this.phase = '';
      this.now = 0;
      this.cur = null;
      this.step = -1;
      this.done = null;
      this.quake = 0;
      this.tmpColor = null;
      this.tmpMatrix = null;
      this.tmpTurn = null;
      this.tmpPos = null;
      this.tmpSize = null;
      this.tmpEuler = null;
      this.hue = 0;
      this.init();
    }
    get on() {
      return !!this.phase;
    }
    init() {
      [this.tmpColor, this.tmpMatrix, this.tmpTurn, this.tmpPos, this.tmpSize, this.tmpEuler] = [
        C(),
        M(),
        new T.Quaternion(),
        new T.Vector3(),
        new T.Vector3(),
        new T.Euler()
      ];
      this.scene = new T.Scene();
      this.scene.environment = this.gfx.materials.env;
      this.scene.background = C();
      this.scene.add(new T.HemisphereLight('#ffffff', '#8fa0b8', 1.35));
      const sun = new T.DirectionalLight('#fff1d6', 2);
      sun.position.set(-4, 7, 9);
      this.scene.add(sun);
      this.camera = new T.PerspectiveCamera(30, 1, 0.1, 80);
      // Weiß mit berechneter Deckkraft statt gemalter Canvas: Manche Browser verrauschen gemalte Flächen beim Auslesen
      const tex = (w, alpha) => {
          const data = new Uint8Array(w * w * 4).fill(255);
          for (let i = 0; i < w * w; i++) {
            const x = ((i % w) + 0.5) / w - 0.5,
              y = (Math.floor(i / w) + 0.5) / w - 0.5;
            data[i * 4 + 3] = Math.round(255 * alpha(2 * Math.hypot(x, y), Math.atan2(y, x), w));
          }
          const map = new T.DataTexture(data, w, w);
          map.colorSpace = T.SRGBColorSpace;
          map.magFilter = map.minFilter = T.LinearFilter;
          map.needsUpdate = true;
          return map;
        },
        // Verlauf von a über b (an der Stelle at) bis durchsichtig am Rand
        fade = (r, a, b, at) => (r < at ? a + ((b - a) * r) / at : Math.max(0, (b * (1 - r)) / (1 - at))),
        soft = (map, o) => new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, ...o });
      this.rays = new T.Mesh(
        new T.PlaneGeometry(26, 26),
        soft(
          tex(512, (r, turn, w) => {
            // 14 Strahlen mit weicher Kante von einem Bildpunkt
            const step = Math.PI / 7,
              off = Math.abs(turn - Math.round(turn / step) * step),
              edge = (0.11 - off) * r * (w / 2) + 0.5;
            return fade(r, 0.93, 0.4, 0.55) * Math.min(1, Math.max(0, edge));
          })
        )
      );
      this.rays.position.set(0, 0.6, -5);
      this.scene.add(this.rays);
      this.halo = new T.Mesh(
        new T.PlaneGeometry(7, 7),
        soft(
          tex(128, r => fade(r, 1, 0.6, 0.4)),
          { blending: T.AdditiveBlending }
        )
      );
      this.halo.position.set(0, 0.5, -1.6);
      this.scene.add(this.halo);
      this.ring = new T.Mesh(
        new T.RingGeometry(0.86, 1, 48),
        new T.MeshBasicMaterial({ transparent: true, depthWrite: false })
      );
      this.ring.position.set(0, 0.6, -1);
      this.scene.add(this.ring);
      const body = '#6a3df0',
        gold = '#ffc62a',
        box = (w, h, d, x, y, z, r = 0.12) => Shapes.rbox(w, h, d, r, 2).translate(x, y, z),
        wood = () => new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, envMapIntensity: 0.7 });
      this.box = new T.Group();
      const mat = wood(),
        base = new T.Mesh(
          Shapes.merge([
            [box(2.4, 1.3, 1.6, 0, 0.65, 0), body],
            ...[-0.85, 0.85].map(x => [box(0.3, 1.36, 1.68, x, 0.66, 0, 0.06), gold]),
            [box(2.5, 0.2, 1.7, 0, 0.1, 0, 0.06), gold],
            [box(2.2, 0.1, 1.4, 0, 1.28, 0, 0.04), '#1a0f3a']
          ]),
          mat
        );
      this.lid = new T.Group();
      this.lid.position.set(0, 1.3, -0.8);
      this.lid.add(
        new T.Mesh(
          Shapes.merge([
            [box(2.5, 0.6, 1.7, 0, 0.3, 0.8, 0.22), '#8357ff'],
            ...[-0.85, 0.85].map(x => [box(0.32, 0.66, 1.78, x, 0.31, 0.8, 0.1), gold]),
            [box(0.55, 0.6, 0.24, 0, 0.08, 1.7, 0.1), gold],
            [Shapes.ball(0, 0.08, 1.83, 0.1, 0.1, 0.05), '#4a2a00']
          ]),
          mat
        )
      );
      this.box.add(base, this.lid);
      this.box.userData.mat = mat;
      this.scene.add(this.box);
      this.item = new T.Group();
      this.scene.add(this.item);
      this.bits = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshBasicMaterial(), 220);
      this.bits.frustumCulled = false;
      this.bits.setColorAt(0, C().set('#fff'));
      this.scene.add(this.bits);
      this.fill({ kind: 'hat', id: 'party', tier: 0 });
      this.size(100, 200);
      this.gfx.renderer.render(this.scene, this.camera); // Shader vorab übersetzen
    }
    size(w, h) {
      this.camera.aspect = w / h;
      const d = 10.5 * Math.max(1, 0.56 / this.camera.aspect);
      this.camera.position.set(0, 1.9, d);
      this.camera.lookAt(0, 0.35, 0);
      this.camera.updateProjectionMatrix();
    }
    star() {
      const s = new T.Shape();
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5,
          r = i % 2 ? 0.62 : 1.25;
        s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r);
      }
      return new T.ExtrudeGeometry(s, {
        depth: 0.3,
        bevelEnabled: true,
        bevelThickness: 0.14,
        bevelSize: 0.14,
        bevelSegments: 4
      }).translate(0, 0, -0.15);
    }
    fill(o) {
      // Modell des Stücks, auf einheitliche Größe gebracht
      this.item.clear();
      const g = new T.Group(),
        add = (a, m) => {
          const x = new T.Mesh(a, m);
          g.add(x);
          return x;
        };
      g.userData = {};
      if (o.kind === 'level') {
        add(
          this.gfx.geo.star || (this.gfx.geo.star = this.star()),
          this.gfx.materials.all.star ||
            (this.gfx.materials.all.star = new T.MeshStandardMaterial({
              color: '#ffb800',
              roughness: 0.2,
              metalness: 0.15,
              emissive: '#ff9a00',
              emissiveIntensity: 0.35
            }))
        );
        for (const s of [1, -1]) {
          const n = add(this.gfx.geo.num, this.gfx.materials.label(String(o.level)));
          n.position.z = s * 0.36;
          n.rotation.y = s > 0 ? 0 : Math.PI;
          n.scale.setScalar(1.5);
        }
      } else if (['deco', 'pet', 'hat', 'boss'].includes(o.kind)) {
        const it = Items.geo(o.kind, o.id);
        if (o.kind === 'hat') {
          add(this.gfx.geo.body, this.gfx.materials.gummy('g'));
          add(this.gfx.geo.bodyHull, this.gfx.materials.all.ink);
          add(this.gfx.geo.fok, this.gfx.materials.all.face);
        }
        add(it.body, this.gfx.materials.all.face);
        if (it.hull) add(it.hull, this.gfx.materials.all.ink);
        if (it.spin) {
          const s = add(
            it.spin,
            it.glow ? this.gfx.materials.all.beam || this.gfx.materials.all.face : this.gfx.materials.all.face
          );
          s.position.set(...it.at);
          g.userData = { spin: s, it };
        }
      }
      if (g.children.length) {
        const b = new T.Box3().setFromObject(g),
          m = b.getCenter(new T.Vector3()),
          r = b.getSize(new T.Vector3()).length() / 2;
        g.children.forEach(x => x.position.sub(m));
        const k = 1.75 / r;
        g.scale.setScalar(k);
      }
      this.item.add(g);
      return g;
    }
    spray(n, o) {
      for (let i = 0; i < n && this.dust.length < 220; i++) {
        const a = Math.random() * 6.283,
          v = (o.v || 5) * (0.4 + Math.random() * 0.8);
        this.dust.push({
          x: (o.x || 0) + Math.cos(a) * (o.r || 0),
          y: (o.y ?? 0.6) + Math.sin(a) * (o.r || 0),
          z: 0,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v + (o.up || 0),
          vz: (Math.random() - 0.3) * v * 0.5,
          g: o.g ?? 6,
          c: o.c[i % o.c.length],
          s: (o.s || 0.11) * (0.5 + Math.random()),
          t: 0,
          len: (o.len || 1.1) * (0.6 + Math.random() * 0.6)
        });
      }
    }
    flash(c, ms) {
      const f = this.$('rvFlash');
      f.style.background = c;
      f.getAnimations().forEach(a => a.cancel());
      f.animate([{ opacity: this.gfx.calm ? 0.3 : 0.95 }, { opacity: 0 }], {
        duration: ms,
        easing: 'ease-out',
        fill: 'both'
      });
    }
    write(o) {
      const level = o.kind === 'level';
      this.$('rvTop').textContent = tr(
        level ? 'Spielerlevel' : o.kind === 'boss' ? 'Kommt jetzt mit' : 'Neu freigeschaltet'
      );
      this.el.className = 'view shown r' + o.tier;
      this.$('rvTag').hidden = level;
      this.$('rvTag').textContent = tr(o.kind === 'boss' ? 'Begleiter' : Items.TIERS[o.tier]);
      this.$('rvName').textContent = level ? tr('Level {n} erreicht!', { n: o.level }) : tr(o.name);
      this.$('rvName').dataset.t = this.$('rvName').textContent;
      this.$('rvText').innerHTML = o.text;
      this.$('rvIcon').innerHTML = o.icon || '';
    }
    show(o) {
      // spielt ein Stück ab, das Versprechen löst sich beim Weitertippen
      this.cur = o;
      this.time = 0;
      this.step = -1;
      this.dust = [];
      this.quake = 0;
      this.fill(o);
      this.item.visible = false;
      this.ring.visible = false;
      this.lid.rotation.x = 0;
      this.box.visible = o.kind !== 'level';
      this.box.userData.mat.color.set('#ffffff');
      this.el.className = 'view';
      this.el.hidden = false;
      this.$('rvIcon').innerHTML = '';
      this.phase = o.kind === 'level' ? 'open' : 'drop';
      this.tint(o.kind === 'level' ? 3 : 0);
      if (this.phase === 'open') this.open();
      else this.sound.tone(500, 160, 0.4, 0.1);
      return new Promise(r => {
        this.done = r;
      });
    }
    tint(k) {
      this.hue = k;
    }
    open() {
      const o = this.cur,
        k = o.tier,
        lv = o.kind === 'level';
      this.phase = 'show';
      this.time = 0;
      this.tint(lv ? 3 : k);
      this.item.visible = true;
      this.ring.visible = true;
      this.write(o);
      this.flash(k === 4 ? '#ff1f3d' : '#ffffff', 260 + k * 130);
      this.quake = this.gfx.calm ? 0 : 0.12 + k * 0.1;
      if (!this.gfx.calm)
        this.spray(lv ? 90 : [26, 50, 90, 140, 170][k], {
          c:
            k === 4
              ? ['#ff1f3d', '#2a0a14', '#a21df2', '#ff7a1f']
              : lv || k === 3
                ? ['#ffd42e', '#fff3a0', '#ff9a1f', '#ffffff']
                : [HUE[k], '#ffffff', '#ffe14a'],
          v: 5 + k * 1.4,
          up: 2,
          len: 1 + k * 0.25,
          s: 0.1 + k * 0.015
        });
      if (k === 4) {
        this.sfx.smash();
        this.sound.tone(70, 32, 1.4, 0.3, 'sawtooth');
        this.sound.tone(110, 52, 1.2, 0.16, 'square', 0.06);
        [0, 1, 6, 7, 12].forEach((s, i) =>
          this.sound.tone(196 * 2 ** (s / 12), 98 * 2 ** (s / 12), 0.9, 0.07, 'sawtooth', 0.25 + i * 0.09)
        );
        this.sound.buzz([60, 40, 90, 40, 160]);
      } else {
        const up = [
          [0, 7],
          [0, 4, 7],
          [0, 4, 7, 12],
          [0, 4, 7, 12, 16, 19]
        ][lv ? 3 : k];
        up.forEach((s, i) =>
          this.sound.tone(523 * 2 ** (s / 12), 528 * 2 ** (s / 12), 0.3 + k * 0.08, 0.12, 'triangle', i * 0.08)
        );
        this.sound.buzz([15 + k * 8, 30, 20 + k * 10]);
      }
    }
    tap() {
      if (this.phase === 'drop' || this.phase === 'shake') {
        if (this.time > 0.15 || this.phase === 'shake') this.open();
      } else if (this.phase === 'show' && this.time > 0.45) {
        const r = this.done;
        this.done = null;
        r?.();
      }
    }
    stop() {
      this.phase = '';
      this.el.hidden = true;
      this.el.className = 'view';
      this.item.clear();
    }
    render(dt) {
      this.now += dt;
      this.time += dt;
      const k = this.cur.tier,
        calm = this.gfx.calm,
        len = SHAKE[k],
        dark = k === 4 && (this.phase === 'show' || this.step >= 4);
      let bx = 0,
        by = 0,
        rz = 0,
        sc = 1;
      if (this.phase === 'drop') {
        const e = Math.min(1, this.time / 0.42);
        by = (1 - e * e) * 7;
        if (e >= 1) {
          this.phase = 'shake';
          this.time = 0;
          this.quake = calm ? 0 : 0.12;
          this.sfx.park();
          this.spray(14, { y: -1.2, c: ['#ffffff', '#c9d6ff'], v: 3, s: 0.08 });
        }
      } else if (this.phase === 'shake') {
        const n = Math.min(k, Math.floor((this.time / len) * (k + 1)));
        if (n !== this.step) {
          this.step = n;
          this.tint(n);
          this.sound.tone(330 * 2 ** ((n * 3) / 12), 420 * 2 ** ((n * 3) / 12), 0.2, 0.12, 'triangle');
          this.sound.buzz(12 + n * 8);
          this.quake = calm ? 0 : 0.05 + n * 0.05;
          if (n) this.spray(16 + n * 8, { c: [HUE[n], '#ffffff'], v: 4 + n, r: 1 });
          if (n === 4) {
            this.flash('#000000', 900);
            this.sound.tone(55, 40, 1.1, 0.3, 'sawtooth');
            this.box.userData.mat.color.set('#6b2036');
          }
        }
        const p = this.time / len;
        if (!calm) {
          rz = Math.sin(this.time * (26 + p * 26)) * (0.03 + p * 0.07);
          by = Math.abs(Math.sin(this.time * 13)) * 0.14 * p;
          sc = 1 + Math.sin(this.time * 30) * 0.03 * p;
        }
        this.lid.rotation.x = -Math.abs(Math.sin(this.time * 17)) * 0.1 * p;
        if (dark && Math.random() < dt * 40)
          this.spray(1, { c: ['#ff1f3d', '#ff7a1f'], v: 1.5, up: 3, g: -2, r: 1.2, y: 0 });
        if (this.time >= len) this.open();
      } else if (this.phase === 'show') {
        const e = Math.min(1, this.time / 0.22);
        this.lid.rotation.x = -2 * e;
        by = -16 * Math.max(0, this.time - 0.1) ** 2;
        if (by < -9) this.box.visible = false;
      }
      this.box.position.set(bx, -1.35 + by, 0);
      this.box.rotation.set(0, -0.32, rz);
      this.box.scale.setScalar(sc * 0.82);
      if (this.phase === 'show') {
        const d = k === 4 ? 1.1 : 0.55,
          e = Math.min(1, this.time / d),
          b = 1 + 2.7 * (e - 1) ** 3 + 1.7 * (e - 1) ** 2;
        this.item.position.set(0, 0.15 + b * 0.75 + (calm ? 0 : Math.sin(this.now * 1.8) * 0.1), 0.4);
        this.item.scale.setScalar(Math.max(0.001, b));
        this.item.rotation.y = calm ? -0.3 : -0.35 + (1 - e) * -6 + Math.sin(this.now * 0.9) * 0.55;
        const u = this.item.children[0]?.userData;
        if (u?.spin && !calm) u.spin.rotation[u.it.axis] += dt * u.it.speed;
        const r = Math.min(1, this.time / 0.7);
        this.ring.scale.setScalar(0.5 + r * 7);
        this.ring.material.opacity = (1 - r) * 0.9;
        this.ring.material.color.set(HUE[this.hue]);
        if (!calm && k >= 3 && Math.random() < dt * (k === 4 ? 26 : 14))
          this.spray(1, {
            c: k === 4 ? ['#ff1f3d', '#a21df2', '#ff7a1f'] : ['#ffe14a', '#ffffff'],
            v: 0.6,
            up: k === 4 ? 1.6 : 0.4,
            g: k === 4 ? -1.5 : 0.6,
            r: 1.9,
            y: 0.8,
            len: 1.4,
            s: 0.07
          });
        if (dark && !calm && Math.random() < dt * 0.8) this.quake = 0.1;
      }
      this.scene.background.lerp(
        this.tmpColor.set(this.phase !== 'show' && this.hue === 4 ? '#000000' : SKY[this.hue]),
        Math.min(1, dt * 9)
      );
      this.rays.material.color.lerp(this.tmpColor.set(HUE[this.hue]), Math.min(1, dt * 9));
      this.rays.material.opacity = this.phase === 'show' ? (dark ? 0.5 : 0.75) : 0.22 + 0.2 * Math.min(1, this.hue / 3);
      this.rays.rotation.z += calm ? 0 : dt * (dark ? -0.5 : 0.25 + k * 0.05);
      this.halo.material.color.lerp(this.tmpColor.set(HUE[this.hue]), Math.min(1, dt * 9));
      this.halo.material.opacity = this.phase === 'show' ? 0.7 : 0.45 + (calm ? 0 : Math.sin(this.now * 12) * 0.15);
      this.halo.scale.setScalar(this.phase === 'show' ? 1.1 + Math.sin(this.now * 3) * 0.05 : 0.8 + this.hue * 0.1);
      let n = 0;
      this.dust = this.dust.filter(d => (d.t += dt) < d.len);
      for (const d of this.dust) {
        const a = d.t,
          z = d.s * (1 - a / d.len);
        this.tmpMatrix.compose(
          this.tmpPos.set(d.x + d.vx * a * (1 - a * 0.25), d.y + d.vy * a - (d.g * a * a) / 2, d.z + d.vz * a),
          this.tmpTurn.setFromEuler(this.tmpEuler.set(a * 8, a * 6, 0)),
          this.tmpSize.setScalar(z)
        );
        this.bits.setMatrixAt(n, this.tmpMatrix);
        this.bits.setColorAt(n++, this.tmpColor.set(d.c));
      }
      this.bits.count = n;
      this.bits.instanceMatrix.needsUpdate = true;
      this.bits.instanceColor.needsUpdate = true;
      this.quake = Math.max(0, this.quake - dt * 0.35);
      this.camera.position.x = Math.sin(this.now * 71) * this.quake;
      const y = this.camera.position.y;
      this.camera.position.y = y + Math.cos(this.now * 83) * this.quake * 0.7;
      this.gfx.renderer.render(this.scene, this.camera);
      this.camera.position.y = y;
    }
  }
  return Chest;
})();

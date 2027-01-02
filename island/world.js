// Die Insel: Landschaft, Kamera, Wischen und Antippen. Bilder stehen in Statues, Glibbis und Deko in Residents.
const World = (() => {
  const T = THREE;
  const M = new T.Matrix4();
  const Q = new T.Quaternion();
  const P = new T.Vector3();
  const S = new T.Vector3();
  const E = new T.Euler();
  const C = new T.Color();
  class World {
    static SIZE = 10;
    static LANDS = [
      {
        name: 'Naschwiese',
        sky: ['#5fd0ff', '#d8f6ff'],
        sea: '#2bb7ee',
        top: '#7be04a',
        edge: '#4fb52e',
        soil: '#c98a4e',
        tree: ['#2fae4a', '#48cf5e'],
        extra: '#ff8fc4',
        light: 1
      },
      {
        name: 'Festinsel',
        sky: ['#7a4be8', '#ffb27a'],
        sea: '#4a4bd8',
        top: '#ffd98a',
        edge: '#eab155',
        soil: '#b9673c',
        tree: ['#ff6fae', '#ff9ccb'],
        extra: '#6fe3ff',
        light: 0.92
      },
      {
        name: 'Perlenbucht',
        sky: ['#18c7e8', '#ffe9c2'],
        sea: '#13b8c4',
        top: '#ffe7a6',
        edge: '#f2c879',
        soil: '#d99a5b',
        tree: ['#1fa85a', '#4fd66f'],
        extra: '#ff7f6b',
        light: 1,
        palm: 1
      },
      {
        name: 'Spukinsel',
        sky: ['#2a1259', '#ff8a3c'],
        sea: '#3a1d6e',
        top: '#8d79c9',
        edge: '#6a55a6',
        soil: '#4a3670',
        tree: ['#3b2a52', '#ff9a2e'],
        extra: '#ff8a1f',
        light: 0.9,
        spook: 1
      },
      {
        name: 'Winterwiese',
        sky: ['#7fb4ff', '#f1f8ff'],
        sea: '#5aa2e8',
        top: '#f6fbff',
        edge: '#c9def5',
        soil: '#8ba3c9',
        tree: ['#2f8f7a', '#e9f6ff'],
        extra: '#ff5a6a',
        light: 1,
        snow: 1
      },
      {
        name: 'Mondbasis',
        sky: ['#0d0b34', '#4a2a8c'],
        sea: '#1b1653',
        top: '#b9b4d6',
        edge: '#8d86b8',
        soil: '#5d5690',
        tree: ['#38e0c8', '#8affd9'],
        extra: '#ffe14a',
        light: 0.85,
        night: 1
      },
      ...MoreLands.LIST
    ];
    // Platz auf der Insel: hinten zwei, dann drei, drei, vorne zwei
    static SPOTS = [
      [-1.9, 5.3],
      [1.9, 5.3],
      [-3.7, 1.9],
      [0, 1.9],
      [3.7, 1.9],
      [-3.7, -1.7],
      [0, -1.7],
      [3.7, -1.7],
      [-1.9, -5.2],
      [1.9, -5.2]
    ];

    constructor(gfx) {
      this.gfx = gfx;
      this.shown = null; // meldet, wenn ein gewonnenes Bild gelandet ist
      this.scene = null;
      this.camera = null;
      this.land = -1;
      this.group = null;
      this.pictures = [];
      this.bits = null;
      this.sparks = [];
      this.now = 0;
      this.yaw = 0;
      this.aim = 0;
      this.width = 1;
      this.height = 1;
      this.sun = null;
      this.backdrop = null;
      this.halo = null;
      this.blob = null;
      this.blobs = null;
      this.diving = null;
      this.flying = null;
      this.choose = null;
      this.trees = [];
      this.drag = null;
      this.statues = new Statues(this);
      this.residents = new Residents(this);
      this.scenery = new Scenery(this);
      this.built = ''; // Insel und Jahreszeit, die gerade stehen
      this.init();
    }
    static theme(c) {
      return World.LANDS[c % World.LANDS.length];
    }
    init() {
      this.scene = new T.Scene();
      this.scene.environment = this.gfx.materials.env;
      this.camera = new T.PerspectiveCamera(24, 1, 1, 200);
      this.scene.add(new T.HemisphereLight('#ffffff', '#8fa0b8', 1.35));
      this.sun = new T.DirectionalLight('#fff1d6', 2);
      this.sun.position.set(-7, 16, 9);
      this.scene.add(this.sun);
      // Günstig gezeichnet: einfache Würfel, die runden Kanten stecken in der Textur, Schatten sind weiche Flecken
      const tex = (w, draw) => {
        const c = document.createElement('canvas');
        c.width = c.height = w;
        draw(c.getContext('2d'), w);
        const t = new T.CanvasTexture(c);
        t.colorSpace = T.SRGBColorSpace;
        t.anisotropy = 4;
        return t;
      };
      const tile = tex(64, (x, w) => {
        x.fillStyle = '#a2a2ae';
        x.fillRect(0, 0, w, w);
        const g = x.createLinearGradient(0, 0, 0, w);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.7, '#f0f0f4');
        g.addColorStop(1, '#cfcfd8');
        x.fillStyle = g;
        x.beginPath();
        x.roundRect(4, 3, w - 8, w - 9, 12);
        x.fill();
      });
      this.statues.stone = new T.MeshLambertMaterial({ map: tile, color: new T.Color(1.55, 1.55, 1.55) });
      this.statues.box = new T.BoxGeometry(1, 1, 1);
      this.statues.shadow = new T.MeshLambertMaterial({ color: '#33407a', map: tile });
      this.halo = new T.MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        map: tex(128, (x, w) => {
          const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
          g.addColorStop(0, '#ffffffcc');
          g.addColorStop(0.5, '#ffffff88');
          g.addColorStop(1, '#ffffff00');
          x.fillStyle = g;
          x.fillRect(0, 0, w, w);
        })
      });
      this.statues.glow = new T.MeshLambertMaterial({
        color: '#4a66dc',
        map: tile,
        emissive: '#5f8bff',
        emissiveIntensity: 0.4
      });
      this.blob = new T.MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        map: tex(64, (x, w) => {
          const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
          g.addColorStop(0, '#1a1440aa');
          g.addColorStop(0.55, '#1a144066');
          g.addColorStop(1, '#1a144000');
          x.fillStyle = g;
          x.fillRect(0, 0, w, w);
        })
      });
      this.blobs = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), this.blob, 70);
      this.blobs.frustumCulled = false;
      this.blobs.renderOrder = 1;
      this.scene.add(this.blobs);
      this.bits = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshLambertMaterial(), 260);
      this.bits.frustumCulled = false;
      this.bits.setColorAt(0, C.set('#fff'));
      this.scene.add(this.bits);
    }
    build(chapter, solved, season = new Season()) {
      const wanted = `${chapter} ${season.key} ${season.evening}`;
      this.diving = null;
      if (this.flying) {
        this.scene.remove(this.flying.m);
        this.flying.m.dispose();
        this.flying = null;
      }
      if (this.built === wanted && this.pictures.every(f => f.on === f.i < solved && !!f.now === (f.i === solved))) {
        this.pictures.forEach(f => {
          f.wait = f.pop = f.poke = 0;
          f.root.scale.setScalar(1);
        });
        return;
      }
      if (this.group) {
        this.scene.remove(this.group);
        this.group.traverse(o => {
          if (o.isInstancedMesh) o.dispose();
          else if (o.geometry && o.geometry !== this.statues.box && !Object.values(this.gfx.geo).includes(o.geometry))
            o.geometry.dispose();
        });
      }
      this.land = chapter;
      this.built = wanted;
      this.scenery.use(season);
      const L = this.scenery.theme(World.theme(chapter)),
        R = new Rng(chapter * 77 + 5);
      this.group = new T.Group();
      this.scene.add(this.group);
      this.pictures = [];
      this.residents.folk = [];
      this.sparks = [];
      this.trees = [];
      const add = (g, m, x = 0, y = 0, z = 0, cast = true, to = this.group) => {
        const o = new T.Mesh(g, m);
        o.position.set(x, y, z);
        to.add(o);
        return o;
      };
      const c = document.createElement('canvas');
      c.width = 4;
      c.height = 256;
      const x = c.getContext('2d'),
        g = x.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, L.sky[0]);
      g.addColorStop(0.75, L.sky[1]);
      x.fillStyle = g;
      x.fillRect(0, 0, 4, 256);
      this.backdrop?.dispose();
      this.backdrop = new T.CanvasTexture(c);
      this.backdrop.colorSpace = T.SRGBColorSpace;
      this.scene.background = this.backdrop;
      this.sun.intensity = 2 * L.light;
      const disc = (r, h, sx, sz, b) => {
          const s = new T.Shape();
          s.absellipse(0, 0, r * sx, r * sz, 0, Math.PI * 2);
          const e = new T.ExtrudeGeometry(s, {
            depth: h,
            bevelEnabled: true,
            bevelThickness: b,
            bevelSize: b,
            bevelSegments: 4,
            curveSegments: 40
          });
          e.rotateX(-Math.PI / 2);
          return e;
        },
        mat = (c, o) => new T.MeshLambertMaterial({ color: c, ...o });
      add(
        new T.CircleGeometry(60, 40).rotateX(-Math.PI / 2),
        new T.MeshBasicMaterial({ color: L.sea }),
        0,
        -1.6,
        0,
        false
      ).renderOrder = 2; // zuletzt, damit die Insel davor nichts doppelt zeichnet
      add(disc(1, 0.8, 6.3, 8.2, 0.3), mat(L.soil), 0, -1.9, 0);
      add(disc(1, 0.25, 6.2, 8.1, 0.25), mat(L.edge), 0, -0.75, 0);
      add(disc(1, 0.12, 6, 7.9, 0.16), mat(L.top), 0, -0.28, 0, false);
      const shine = add(new T.PlaneGeometry(30, 36).rotateX(-Math.PI / 2), this.halo, 0, -1.56, 0);
      shine.renderOrder = 3;
      this.halo.opacity = L.night ? 0.35 : 0.6;
      // Schaumkranz, Bäume, Blumen und Sterne
      const foam = add(
        new T.RingGeometry(1.02, 1.06, 50).rotateX(-Math.PI / 2),
        new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5 }),
        0,
        -1.52,
        0,
        false
      );
      foam.renderOrder = 3;
      foam.scale.set(6.7, 1, 8.6);
      foam.userData.foam = 1;
      this.group.userData.foam = foam;
      const cylT = (a, b, h, rz, x, y) => new T.CylinderGeometry(a, b, h, 7).rotateZ(rz).translate(x, y, 0);
      const tree = Shapes.merge([
          ...(L.flora
            ? MoreLands.PLANTS[L.flora](...L.tree)
            : L.palm
              ? [
                  [cylT(0.1, 0.16, 1.5, -0.12, 0.08, 0.75), '#b07a45'],
                  ...[0, 1, 2, 3, 4, 5].map(i => [
                    Shapes.ball(0.5, 0, 0, 0.58, 0.08, 0.2, 10)
                      .rotateZ(-0.35)
                      .rotateY(i * 1.047)
                      .translate(0.17, 1.55, 0),
                    L.tree[i % 2]
                  ]),
                  [Shapes.ball(0.05, 1.42, 0.14, 0.12, 0.12, 0.12, 8), '#6b4226'],
                  [Shapes.ball(0.3, 1.42, 0.08, 0.12, 0.12, 0.12, 8), '#6b4226']
                ]
              : L.spook
                ? [
                    [cylT(0.1, 0.22, 1.3, 0, 0, 0.65), L.tree[0]],
                    [cylT(0.05, 0.09, 0.8, -0.8, 0.3, 1.35), L.tree[0]],
                    [cylT(0.05, 0.09, 0.9, 0.7, -0.3, 1.45), L.tree[0]],
                    [cylT(0.03, 0.06, 0.5, 0.3, 0.38, 1.75), L.tree[0]],
                    [Shapes.ball(0.62, 0.22, 0.3, 0.3, 0.24, 0.28, 12), L.tree[1]],
                    [cylT(0.03, 0.05, 0.14, 0, 0.62, 0.5).translate(0, 0, 0.3), '#3f8a3a'],
                    [Shapes.ball(0.53, 0.27, 0.56, 0.05, 0.06, 0.03, 6), '#2b1040'],
                    [Shapes.ball(0.71, 0.27, 0.56, 0.05, 0.06, 0.03, 6), '#2b1040']
                  ]
                : L.snow
                  ? [
                      [new T.CylinderGeometry(0.13, 0.17, 0.7, 8).translate(0, 0.35, 0), '#8a5a35'],
                      [new T.ConeGeometry(0.75, 1, 10).translate(0, 1, 0), L.tree[0]],
                      [new T.ConeGeometry(0.55, 0.85, 10).translate(0, 1.6, 0), L.tree[0]],
                      [new T.ConeGeometry(0.3, 0.5, 10).translate(0, 2.05, 0), L.tree[1]]
                    ]
                  : L.night
                    ? [
                        [Shapes.ball(0, 0.25, 0, 0.5, 0.35, 0.5), L.tree[0]],
                        [new T.ConeGeometry(0.24, 1.6, 6).translate(0, 0.8, 0), L.tree[1]],
                        [new T.ConeGeometry(0.17, 1, 6).rotateZ(-0.5).translate(0.42, 0.5, 0), L.tree[0]]
                      ]
                    : [
                        [new T.CylinderGeometry(0.15, 0.2, 0.8, 8).translate(0, 0.4, 0), '#8a5a35'],
                        [Shapes.ball(0, 1.3, 0, 0.75, 0.7, 0.75), L.tree[0]],
                        [Shapes.ball(0.35, 1.65, 0.1, 0.45, 0.42, 0.45), L.tree[1]]
                      ]),
          ...this.scenery.treeParts(L)
        ]),
        tm = new T.MeshLambertMaterial({ vertexColors: true, color: new T.Color(1.2, 1.2, 1.2) }),
        still = [];
      const plant = (g, x, y, z, k, ry) =>
        still.push([
          g
            .clone()
            .applyMatrix4(
              new T.Matrix4().compose(
                new T.Vector3(x, y, z),
                new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)),
                new T.Vector3(k, k, k)
              )
            )
        ]);
      for (const [a, b, k] of [
        [-5.1, -4.2, 1],
        [5.1, -4.3, 1.1],
        [0, -7, 1.15],
        [-3.6, -6.1, 0.9],
        [3.7, -6.2, 0.95],
        [-5.6, 0.1, 0.7],
        [5.6, 0.2, 0.7],
        [-4.6, 4.7, 0.75],
        [4.7, 4.8, 0.7]
      ]) {
        plant(tree, a, -0.1, b, k, R.next() * 6);
        this.trees.push([a, b, k * 1.9]);
      }
      const deco = Shapes.merge([
        [Shapes.ball(0, 0.12, 0, 0.13, 0.13, 0.13, 8), L.extra],
        [Shapes.ball(0.16, 0.08, 0.06, 0.09, 0.09, 0.09, 8), '#ffffff'],
        [Shapes.ball(-0.14, 0.07, 0.08, 0.08, 0.08, 0.08, 8), '#ffe14a']
      ]);
      for (let i = 0; i < 26; i++) {
        const a = R.next() * 6.3,
          d = 0.55 + R.next() * 0.42;
        plant(deco, Math.cos(a) * d * 5.9, -0.1, Math.sin(a) * d * 7.7, 0.8 + R.next() * 0.8, 0);
      }
      add(World.join(still), tm);
      this.scenery.build();
      if (L.night)
        for (let i = 0; i < 70; i++) {
          const s = add(
            this.gfx.geo.tube,
            new T.MeshBasicMaterial({ color: '#ffffff' }),
            (R.next() - 0.5) * 60,
            2 + R.next() * 16,
            -26 - R.next() * 8,
            false
          );
          s.scale.setScalar(0.12 + R.next() * 0.2);
        }
      // Figuren
      for (let k = 0; k < World.SIZE; k++) {
        const i = chapter * World.SIZE + k,
          name = LevelPlan.nameOf(i),
          on = i < solved,
          root = new T.Group(),
          body = this.statues.create(name, chapter, !on),
          [px, pz] = World.SPOTS[k];
        root.position.set(px, 0.03, pz);
        root.add(body);
        this.group.add(root);
        const base = add(
          new T.CylinderGeometry(1.15, 1.25, 0.16, 28),
          mat(on ? '#ffffff' : L.edge, { transparent: !on, opacity: on ? 1 : 0.7 }),
          0,
          0.03,
          0,
          false,
          root
        );
        const f = { i, name, on, root, body, base, now: i === solved, x: px, z: pz, t: k * 1.7, pop: 0 };
        if (!on) {
          f.tag = new T.Mesh(this.gfx.geo.num, this.gfx.materials.label(String(i + 1)));
          f.tag.position.set(0, 1.7, 1.1);
          f.tag.scale.setScalar(f.now ? 1.5 : 1.05);
          f.tag.renderOrder = 5;
          root.add(f.tag);
          if (f.now) body.material = this.statues.glow;
        }
        this.pictures.push(f);
      }
      // Glibbis, die spazieren gehen: je mehr Bilder gelöst sind, desto mehr Besuch
      const n = Math.min(5, 1 + Math.floor(Math.max(0, solved - chapter * World.SIZE) / 2));
      for (let k = 0; k < n; k++) {
        const c = 'rgbyk'[k],
          r = new T.Group();
        r.add(
          new T.Mesh(this.gfx.geo.body, this.gfx.materials.gummy(c)),
          new T.Mesh(this.gfx.geo.bodyHull, this.gfx.materials.all.ink),
          new T.Mesh(this.gfx.geo.fok, this.gfx.materials.all.face)
        );
        if (this.residents.hat) r.add(new T.Mesh(this.residents.hat, this.gfx.materials.all.face));
        r.scale.setScalar(0.36);
        this.group.add(r);
        this.residents.folk.push({ r, c, a: k * 2.1, v: (k % 2 ? -1 : 1) * (0.1 + k * 0.012), d: k % 2 });
      }
    }
    static join(list) {
      // viele kleine Teile zu einem Objekt, spart Zeichenbefehle; Farben bleiben erhalten
      const o = new T.BufferGeometry();
      for (const [k, n] of [
        ['position', 3],
        ['normal', 3],
        ['color', 3]
      ]) {
        let len = 0;
        list.forEach(([g]) => {
          len += g.attributes[k].array.length;
        });
        const a = new Float32Array(len);
        let at = 0;
        list.forEach(([g]) => {
          a.set(g.attributes[k].array, at);
          at += g.attributes[k].array.length;
        });
        o.setAttribute(k, new T.BufferAttribute(a, n));
      }
      return o;
    }
    // Setzt die Kamera so, dass die ganze Insel zwischen Kopf- und Fußzeile passt
    resize(w, h, t, b) {
      this.width = w;
      this.height = h;
      this.gfx.renderer.setPixelRatio(Math.min(this.gfx.sharp, Math.max(1.25, devicePixelRatio || 1)));
      this.gfx.renderer.setSize(w, h, false);
      this.camera.aspect = w / h;
      this.camera.clearViewOffset();
      const pitch = 0.68;
      let lo = 15,
        hi = 120;
      for (let i = 0; i < 24; i++) {
        const d = (lo + hi) / 2;
        this.camera.position.set(0, Math.sin(pitch) * d, Math.cos(pitch) * d);
        this.camera.lookAt(0, 0, 0);
        this.camera.updateMatrixWorld();
        this.camera.updateProjectionMatrix();
        const y = (p, q) => ((1 - P.set(0, p, q).project(this.camera).y) / 2) * h,
          wide = P.set(5.9, 0, 2).project(this.camera).x;
        wide < 1 && y(-0.2, 8) - y(2.8, -5.4) < h - t - b ? (hi = d) : (lo = d);
      }
      const y = (p, q) => ((1 - P.set(0, p, q).project(this.camera).y) / 2) * h,
        mid = (y(-0.2, 8) + y(2.8, -5.4)) / 2;
      this.camera.setViewOffset(w, h, 0, mid - (t + (h - t - b) / 2), w, h);
      this.camera.userData.d = hi;
      this.camera.userData.p = pitch;
    }
    burst(f, n = 70) {
      for (let i = 0; i < n; i++)
        this.sparks.push({
          x: f.x,
          y: 1.4,
          z: f.z,
          vx: (Math.random() - 0.5) * 8,
          vy: 3 + Math.random() * 7,
          vz: (Math.random() - 0.5) * 7,
          g: 11,
          c: Picture.COLORS['roygbpk'[i % 7]],
          t: 0,
          len: 1.5,
          s: 0.13
        });
    }
    render(dt) {
      this.now += dt;
      this.yaw += (this.aim - this.yaw) * Math.min(1, dt * 8);
      if (!this.drag) this.aim *= 1 - Math.min(1, dt * 0.8);
      let { d, p } = this.camera.userData,
        a = this.yaw + (this.gfx.calm ? 0 : Math.sin(this.now * 0.35) * 0.05),
        tx = 0,
        ty = 0,
        tz = 0;
      if (this.diving) {
        this.diving.t = Math.min(1, this.diving.t + dt / 0.62);
        const e = this.diving.t < 0.5 ? 4 * this.diving.t ** 3 : 1 - (2 - 2 * this.diving.t) ** 3 / 2;
        tx = this.diving.f.x * e;
        ty = 1.3 * e;
        tz = this.diving.f.z * e;
        d *= 1 - 0.8 * e;
        a *= 1 - e;
        p += (0.25 - p) * e;
      }
      this.camera.position.set(
        tx + Math.sin(a) * Math.cos(p) * d,
        ty + Math.sin(p) * d,
        tz + Math.cos(a) * Math.cos(p) * d
      );
      this.camera.lookAt(tx, ty, tz);
      this.gfx.renderer.shadowMap.needsUpdate = false;
      for (const f of this.pictures) {
        if (f.on) this.statues.animate(f);
        else {
          f.body.position.y = 0.1;
          if (f.now && !this.gfx.calm) {
            f.body.rotation.y = Math.sin(this.now * 1.4) * 0.5;
            f.tag.position.y = 1.7 + Math.sin(this.now * 4) * 0.1;
            this.statues.glow.emissiveIntensity = 0.4 + Math.sin(this.now * 4) * 0.25;
          }
        }
        if (f.wait > 0) {
          f.wait -= dt;
          if (f.wait <= 0) this.unveil(f);
        }
        if (f.pop > 0) {
          f.pop -= dt;
          const k = 1 - f.pop / 1.1,
            q = k < 0.35 ? (k / 0.35) * 1.3 : 1 + 0.3 * Math.cos((k - 0.35) * 14) * (1 - k);
          f.root.scale.setScalar(Math.max(0.01, q));
          if (f.pop <= 0) f.root.scale.setScalar(1);
        }
        if (f.thud > 0) {
          f.thud = Math.max(0, f.thud - dt);
          const t = 0.9 - f.thud,
            q = -0.34 * Math.exp(-t * 6) * Math.cos(t * 19);
          f.body.scale.set(1 - q * 0.7, 1 + q, 1 - q * 0.7);
        }
        if (f.poke > 0) {
          f.poke -= dt;
          f.body.position.y += Math.sin((1 - Math.max(0, f.poke) / 0.5) * Math.PI) * 0.9;
          f.body.rotation.y += (1 - f.poke / 0.5) * 6.283;
        }
      }
      this.residents.folk.forEach((o, i) => {
        this.residents.roam(o, i, dt);
        this.residents.talk(o, i);
      });
      this.fly(dt);
      this.residents.live(dt);
      this.scenery.render(dt);
      this.drawShadows();
      if (this.group.userData.foam) {
        const q = 1 + Math.sin(this.now * 1.4) * 0.012;
        this.group.userData.foam.scale.set(6.7 * q, 1, 8.6 * q);
      }
      let n = 0;
      this.sparks = this.sparks.filter(s => (s.t += dt) < s.len);
      for (const s of this.sparks) {
        if (n >= 260) break;
        const k = s.s * (1 - s.t / s.len);
        M.compose(
          P.set(s.x + s.vx * s.t, Math.max(0.05, s.y + s.vy * s.t - ((s.g || 0) * s.t * s.t) / 2), s.z + s.vz * s.t),
          Q.setFromEuler(E.set(s.t * 9, s.t * 7, 0)),
          S.setScalar(k)
        );
        this.bits.setMatrixAt(n, M);
        this.bits.setColorAt(n++, C.set(s.c));
      }
      this.bits.count = n;
      this.bits.instanceMatrix.needsUpdate = true;
      this.bits.instanceColor.needsUpdate = true;
      this.gfx.renderer.render(this.scene, this.camera);
    }
    drawShadows() {
      // weiche Schattenflecken, kleiner und blasser, je höher die Figur schwebt
      let n = 0;
      const dot = (x, z, w, d) => {
        M.compose(P.set(x, 0.06, z), Q.identity(), S.set(w, 1, d));
        this.blobs.setMatrixAt(n++, M);
      };
      for (const f of this.pictures) {
        const h = Math.max(0, f.body.position.y - 0.1),
          k = Math.max(0.25, 1 - h * 0.16);
        dot(f.x + f.body.position.x + 0.15, f.z + 0.3 + f.body.position.z, 2.9 * k, 1.7 * k);
      }
      for (const [x, z, k] of this.trees) dot(x + 0.12, z + 0.2, k, k * 0.8);
      for (const o of this.residents.folk) {
        const k = Math.max(0.02, (1 - Math.min(2.4, o.h) * 0.3) * (o.big ?? 1));
        dot(o.x, o.z + 0.1, k, k * 0.75);
      }
      for (const o of this.residents.pets) dot(o.x, o.z + 0.05, 0.95 - o.h * 0.3, 0.7 - o.h * 0.2);
      for (const o of this.residents.props) dot(o.x + 0.1, o.z + 0.15, 2, 1.3);
      this.blobs.count = n;
      this.blobs.instanceMatrix.needsUpdate = true;
    }
    fly(dt) {
      // das gewonnene Bild fliegt an seinen Platz
      if (!this.flying) return;
      const g = this.flying;
      g.t = Math.min(1, g.t + dt / 1.05);
      const t = g.t,
        e = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2,
        f = g.f;
      g.m.position.set(
        g.from.x + (f.x - g.from.x) * e,
        g.from.y + (0.13 - g.from.y) * e + Math.sin(t * Math.PI) * 1.6,
        g.from.z + (f.z - g.from.z) * e
      );
      g.m.rotation.y = e * Math.PI * 2;
      g.m.rotation.x = -0.6 * (1 - e);
      if (t >= 1) {
        this.scene.remove(g.m);
        g.m.dispose();
        this.flying = null;
        this.unveil(f, true);
      }
    }
    unveil(f, landed) {
      // Schattenriss wird zur lebendigen Figur
      const old = f.body;
      f.root.remove(old);
      old.dispose();
      f.body = this.statues.create(f.name, this.land, false);
      f.root.add(f.body);
      if (f.tag) f.root.remove(f.tag);
      f.base.material.color.set('#ffffff');
      f.base.material.opacity = 1;
      f.on = true;
      f.now = false;
      if (landed) f.thud = 0.9;
      else f.pop = 1.1;
      this.burst(f);
      this.shown?.(f.i);
    }
    startPlacing(cb) {
      this.choose = cb;
      if (!cb)
        this.residents.marks.forEach(m => {
          m.visible = false;
        });
    }
    get placing() {
      return !!this.choose;
    }
    // from: Mittelpunkt und Breite der Figur auf dem Bildschirm, damit der Flug genau dort beginnt, wo das Level endete
    arrive(i, from) {
      const f = this.pictures.find(o => o.i === i);
      if (!f || f.on) return;
      if (!from || this.gfx.calm) return this.unlock(i, 0.4);
      this.render(0);
      const ray = P.set((from.x / this.width) * 2 - 1, 1 - (from.y / this.height) * 2, 0.5)
          .unproject(this.camera)
          .sub(this.camera.position)
          .normalize()
          .clone(),
        dist = (2.75 * this.height) / (from.w * 2 * Math.tan((this.camera.fov * Math.PI) / 360)),
        m = this.statues.create(f.name, this.land, false);
      this.scene.add(m);
      this.flying = {
        m,
        f,
        t: 0,
        from: this.camera.position
          .clone()
          .addScaledVector(ray, dist)
          .add(new T.Vector3(0, -1.2, 0))
      };
      m.position.copy(this.flying.from);
      m.rotation.x = -0.6;
    }
    dive(i) {
      const f = this.pictures.find(o => o.i === i);
      if (!f || this.gfx.calm) return 0;
      this.diving = { f, t: 0 };
      return 560;
    }
    unlock(i, wait = 0.5) {
      const f = this.pictures.find(o => o.i === i);
      if (f && !f.on) f.wait = wait;
    }
    cheer() {
      this.pictures.forEach((f, k) => {
        if (f.on) {
          f.poke = 0.5 + k * 0.06;
          this.burst(f, 22);
        }
      });
    }
    down(x) {
      this.drag = { x, a: this.aim, m: 0, at: performance.now() };
    }
    move(x) {
      if (!this.drag) return;
      this.drag.m = Math.max(this.drag.m, Math.abs(x - this.drag.x));
      this.aim = Math.max(-0.6, Math.min(0.6, this.drag.a - ((x - this.drag.x) / this.width) * 1.6));
    }
    up(x, y) {
      const o = this.drag,
        m = o && o.m < 9;
      this.drag = null;
      if (!m)
        return o && Math.abs(x - o.x) > this.width * 0.2 && performance.now() - o.at < 320 ? (x < o.x ? 1 : -1) : null;
      const near = (x3, y3, z3) => {
        P.set(x3, y3, z3).project(this.camera);
        return Math.hypot(((P.x + 1) / 2) * this.width - x, ((1 - P.y) / 2) * this.height - y);
      };
      if (this.choose) {
        let s = -1,
          d0 = this.width * 0.14;
        this.residents.marks.forEach((m, i) => {
          const d = near(m.position.x, 0.1, m.position.z);
          if (d < d0) {
            d0 = d;
            s = i;
          }
        });
        if (s >= 0) this.choose(s);
        return null;
      }
      let best = null,
        bd = this.width * 0.13;
      for (const p of this.residents.props) {
        const d = near(p.x, 0.7, p.z);
        if (d < Math.min(bd, this.width * 0.08)) {
          bd = d;
          best = { deco: p.slot, id: p.id };
        }
      }
      for (const o of this.residents.pets) {
        const d = near(o.x, 0.4, o.z);
        if (d < Math.min(bd, this.width * 0.06)) {
          bd = d;
          best = { pet: o };
        }
      }
      for (const o of this.residents.folk) {
        const d = Math.min(near(o.x, 0.4 + o.h, o.z), o.bub && o.bub.visible ? near(o.x + 0.25, o.h + 1.6, o.z) : 1e9);
        if (d < Math.min(bd, this.width * 0.06)) {
          bd = d;
          best = { folk: o };
        }
      }
      if (best && best.folk) {
        const o = best.folk;
        o.poke = 0.5;
        this.burst({ x: o.x, z: o.z }, 8);
        if (!o.m) this.residents.seek(o);
        return { pet: 1, who: o.c };
      }
      if (best && best.pet) {
        best.pet.poke = 0.5;
        this.burst({ x: best.pet.x, z: best.pet.z }, 8);
        return { pet: 1 };
      }
      for (const f of this.pictures) {
        P.set(f.x, 1.2, f.z).project(this.camera);
        const d = Math.hypot(((P.x + 1) / 2) * this.width - x, ((1 - P.y) / 2) * this.height - y);
        if (d < bd) {
          bd = d;
          best = f;
        }
      }
      return best;
    }
    poke(f) {
      f.poke = 0.5;
      this.burst(f, 14);
    }
  }
  return World;
})();

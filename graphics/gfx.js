// 3D-Darstellung eines Levels mit three.js: Bühne, Kamera, Laufband und Ablage. Liest das Level nur, ändert es nie.
// Einzelne Aufgaben übernehmen Blocks, Portal, BossView, Dolls, Effects und Studio.
const Gfx = (() => {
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
  class Gfx {
    static BOARD = 10;
    static UP = (70 * Math.PI) / 180;
    static LEAN = -1.04;
    static BELT_HEIGHT = 0.34;
    static TRAY_Z = 10.1;
    static BANK_Z = 12.85;
    static ROW_GAP = 2.62;

    constructor(canvas) {
      this.materials = new Materials();
      this.renderer = null;
      this.scene = null;
      this.camera = null;
      this.width = 1;
      this.height = 1;
      this.level = null;
      this.track = null;
      this.cell = 1;
      this.now = 0;
      this.shaking = 0;
      this.capShake = 0;
      this.stage = null;
      this.arrows = null;
      this.sun = null;
      this.padMeshes = [];
      this.lanes = [];
      this.sign = null;
      this.warned = null; // Ziel des Bosses, das gerade blinkt
      this.warning = null;
      this.lamps = [];
      this.lampOn = null;
      this.lampOff = null;
      // ---------- Aufbau ----------
      this.geo = null;
      this.sharp = 2;
      // Dunkle Blöcke bekommen im Nachtlevel erst Farbe, wenn sie vorne liegen
      this.hemi = null;
      this.punch = 0;
      this.prize = null;
      this.queueZ = 12.95;
      this.edgeZ = 25; // bis hierhin sieht man die Schlange
      this.bankPads = [];
      this.tock = false;
      this.blocks = new Blocks(this);
      this.portal = new Portal(this);
      this.boss = new BossView(this);
      this.dolls = new Dolls(this);
      this.effects = new Effects(this);
      this.studio = new Studio(this);
      this.opened = null; // meldet geöffnete Schlösser und Netze
      this.init(canvas);
    }
    get calm() {
      return calm;
    }
    init(canvas) {
      this.renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = T.PCFShadowMap;
      this.renderer.shadowMap.autoUpdate = false;
      const es = new T.Scene();
      es.background = col('#6f8f94'); // Lichtkästen für die Glanzlichter
      for (const [x, y, z, s, k] of [
        [-4, 6, 3, 4, 7],
        [5, 5, 1, 2.4, 3.5],
        [0, 7, -5, 5, 2],
        [0, -6, 0, 12, 0.35]
      ]) {
        const m = new T.Mesh(
          new T.PlaneGeometry(s, s),
          new T.MeshBasicMaterial({ color: new T.Color(k, k, k), side: 2 })
        );
        m.position.set(x, y, z);
        m.lookAt(0, 0, 0);
        es.add(m);
      }
      const pm = new T.PMREMGenerator(this.renderer);
      this.materials.env = pm.fromScene(es, 0.03).texture;
      pm.dispose();
      this.scene = new T.Scene();
      this.scene.environment = this.materials.env;
      this.scene.background = col('#9b9097');
      this.camera = new T.PerspectiveCamera(20, 1, 1, 200);
      this.hemi = new T.HemisphereLight('#ffffff', '#8d7f86', 1.25);
      this.scene.add(this.hemi);
      this.sun = new T.DirectionalLight('#fff4e2', 1.9);
      this.sun.position.set(8, 22, 13);
      this.sun.target.position.set(0, 0, 5);
      this.sun.castShadow = true;
      this.sun.shadow.mapSize.set(1024, 1024);
      this.sun.shadow.bias = -0.0006;
      this.sun.shadow.normalBias = 0.03;
      this.sun.shadow.radius = 2;
      Object.assign(this.sun.shadow.camera, { left: -11, right: 11, top: 15, bottom: -17, near: 2, far: 50 });
      this.scene.add(this.sun, this.sun.target);
      this.geo = {
        body: Shapes.body(),
        ghost: Shapes.ghost(),
        ice: Shapes.rbox(2, 1.9, 1.7, 0.22, 2),
        num: new T.PlaneGeometry(1.35, 0.9),
        plane: new T.PlaneGeometry(1.7, 1.6),
        pearl: new T.SphereGeometry(0.27, 14, 10),
        tube: new T.CylinderGeometry(0.2, 0.2, 1, 14).translate(0, 0.5, 0)
      };
      this.geo.rain = this.geo.body.clone();
      {
        const p = this.geo.rain.attributes.position,
          k = (this.geo.rain.attributes.color = this.geo.rain.attributes.color.clone());
        for (let i = 0; i < p.count; i++) {
          C3.setHSL((((p.getY(i) * 0.36 + p.getX(i) * 0.16 + 1.1) % 1) + 1) % 1, 0.95, 0.55);
          k.setXYZ(i, C3.r, C3.g, C3.b);
        }
      }
      for (const m of ['ok', 'shut', 'spit']) {
        this.geo['f' + m] = Shapes.face(m);
        this.geo['l' + m] = Shapes.face(m, true);
      }
      this.materials.all.face = new T.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.2,
        envMapIntensity: 0.7
      });
      this.materials.all.sheet = new T.MeshStandardMaterial({
        color: '#eef2ff',
        roughness: 0.8,
        envMapIntensity: 0.5,
        emissive: '#8fa3d8',
        emissiveIntensity: 0.15
      });
      this.materials.all.ice = new T.MeshPhysicalMaterial({
        color: '#2fb4ff',
        roughness: 0.05,
        transparent: true,
        opacity: 0.6,
        clearcoat: 1,
        emissive: '#1b8df0',
        emissiveIntensity: 0.35,
        envMapIntensity: 1.6
      });
      this.materials.all.core = this.materials.plain('#a9dcff', { roughness: 0.9 });
      const white = new T.MeshStandardMaterial({ roughness: 0.28, envMapIntensity: 0.5 }),
        cube = Shapes.rbox(1, 1, 1, 0.1, 1);
      this.geo.bodyHull = Shapes.hull(this.geo.body, 0.075);
      this.geo.ghostHull = Shapes.hull(this.geo.ghost, 0.06);
      this.geo.iceHull = Shapes.hull(this.geo.ice, 0.06);
      this.geo.kart = Shapes.merge([
        [Shapes.rbox(2.1, 0.3, 1.5, 0.14, 2), '#e9edf2'],
        [Shapes.rbox(1.8, 0.2, 2.3, 0.1, 1), '#30333b'],
        ...[-1, 1].flatMap(a => [-1, 1].map(b => [Shapes.ball(a * 0.8, -0.02, b * 0.85, 0.24, 0.2, 0.24), '#ffb020']))
      ]);
      this.materials.all.ink = new T.MeshBasicMaterial({ color: '#0d0b10', side: T.BackSide });
      this.materials.all.plate = new T.MeshBasicMaterial({ color: '#17141a' });
      this.effects.flyers = new T.InstancedMesh(cube, white, 500);
      this.effects.bits = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), white, 700);
      for (const m of [this.effects.flyers, this.effects.bits]) {
        m.frustumCulled = false;
        m.count = 0;
        m.setColorAt(0, col('#fff'));
        m.castShadow = m === this.effects.flyers;
        this.scene.add(m);
      }
      this.geo.cube = cube;
      this.geo.white = white;
    }
    mesh(g, m, x = 0, y = 0, z = 0, cast = true, recv = true) {
      const o = new T.Mesh(g, m);
      o.position.set(x, y, z);
      o.castShadow = cast;
      o.receiveShadow = recv;
      this.stage.add(o);
      return o;
    }
    open(g) {
      this.level = g;
      this.track = g.track;
      this.cell = Gfx.BOARD / this.level.n;
      this.dolls.views = {};
      this.effects.list = [];
      this.shaking = this.punch = 0;
      this.blocks.intro = calm ? 9 : 0;
      this.blocks.moving.clear();
      this.blocks.mark = null;
      this.prize = null;
      for (const o of this.dolls.pool.values()) o.root.visible = false;
      if (this.stage) {
        this.scene.remove(this.stage);
        this.stage.traverse(o => {
          if (o.geometry && !Object.values(this.geo).includes(o.geometry)) o.geometry.dispose();
        });
        if (this.blocks.mesh) {
          this.blocks.mesh.dispose();
          this.blocks.plate.dispose();
        }
      }
      this.stage = new T.Group();
      this.scene.add(this.stage);
      this.padMeshes = [];
      this.lanes = [];
      this.lamps = [];
      // Heller, ruhiger Boden, damit die Farben der Figuren leuchten
      const tile =
        this.materials.all.tileTex ||
        (this.materials.all.tileTex = Materials.texture(512, 512, (x, w) => {
          x.fillStyle = '#9b9097';
          x.fillRect(0, 0, w, w);
          const R = new Rng(3);
          for (let i = 0; i < 260; i++) {
            x.fillStyle = i % 2 ? '#ffffff0b' : '#0000000a';
            x.beginPath();
            x.ellipse(R.next() * w, R.next() * w, 6 + R.next() * 46, 4 + R.next() * 22, R.next() * 3, 0, 7);
            x.fill();
          }
        }));
      tile.wrapS = tile.wrapT = T.RepeatWrapping;
      tile.repeat.set(6, 6);
      this.mesh(
        new T.PlaneGeometry(90, 90).rotateX(-Math.PI / 2),
        this.materials.all.floor || (this.materials.all.floor = new T.MeshLambertMaterial({ map: tile })),
        0,
        0,
        0,
        false
      );
      this.mesh(
        new T.PlaneGeometry(90, 40).rotateX(-Math.PI / 2),
        this.materials.all.floor2 || (this.materials.all.floor2 = new T.MeshLambertMaterial({ color: '#b4a9b0' })),
        0,
        0.012,
        33.05,
        false
      );
      // Laufband
      const m = this.track.m * this.cell,
        r = this.track.r * this.cell,
        c = Gfx.BOARD / 2 + m,
        hw = m * 0.72,
        dark =
          this.materials.all.rubber || (this.materials.all.rubber = new T.MeshLambertMaterial({ color: '#4d403b' })),
        cream =
          this.materials.all.cream || (this.materials.all.cream = this.materials.plain('#f2a24e', { roughness: 0.4 })),
        wood =
          this.materials.all.wood || (this.materials.all.wood = this.materials.plain('#b9502a', { roughness: 0.55 }));
      this.mesh(Shapes.ring(c + hw, r + hw, c - hw, r - hw, Gfx.BELT_HEIGHT, 0), dark, 0, 0, 0, false);
      this.mesh(Shapes.ring(c + hw + 0.34, r + hw + 0.34, c + hw + 0.02, r + hw + 0.02, 0.3, 0.07), wood);
      this.mesh(Shapes.ring(c + hw + 0.3, r + hw + 0.3, c + hw + 0.06, r + hw + 0.06, 0.2, 0.07), cream, 0, 0.42);
      this.mesh(Shapes.ring(c - hw - 0.02, r - hw, c - hw - 0.3, r - hw - 0.3, 0.3, 0.07), wood);
      this.mesh(Shapes.ring(c - hw - 0.06, r - hw - 0.04, c - hw - 0.26, r - hw - 0.26, 0.2, 0.07), cream, 0, 0.42);
      // Pfeile
      const sh = new T.Shape();
      [
        [-0.28, -0.34],
        [-0.08, -0.34],
        [0.26, 0],
        [-0.08, 0.34],
        [-0.28, 0.34],
        [0.04, 0]
      ].forEach((p, i) => (i ? sh.lineTo(...p) : sh.moveTo(...p)));
      const cn = Math.round((this.track.end * this.cell) / 2.1);
      this.arrows = new T.InstancedMesh(
        new T.ShapeGeometry(sh).rotateX(-Math.PI / 2),
        this.materials.all.chev || (this.materials.all.chev = new T.MeshBasicMaterial({ color: '#75655f' })),
        cn
      );
      this.arrows.frustumCulled = false;
      this.stage.add(this.arrows);
      // Bildblöcke
      this.blocks.mesh = new T.InstancedMesh(this.geo.cube, this.geo.white, this.level.n * this.level.n);
      this.blocks.mesh.castShadow = this.blocks.mesh.receiveShadow = true;
      this.blocks.mesh.frustumCulled = false;
      const R = new Rng(this.level.index + 3);
      this.level.board.forEach((k, i) => {
        const p = this.blocks.cellPos(i);
        M4.compose(
          P3.set(p[0], p[1], p[2]),
          Q.identity(),
          k ? S3.set(this.cell * 0.94, this.cell * 1.5, this.cell * 0.94) : S3.set(0, 0, 0)
        );
        this.blocks.mesh.setMatrixAt(i, M4);
        this.blocks.tint(i, k, R.next());
      });
      this.stage.add(this.blocks.mesh);
      this.blocks.plate = new T.InstancedMesh(
        new T.BoxGeometry(1, 1, 1),
        this.materials.all.plate,
        this.level.n * this.level.n
      );
      this.blocks.plate.frustumCulled = false;
      this.level.board.forEach((k, i) => {
        const p = this.blocks.cellPos(i);
        M4.compose(
          P3.set(p[0], this.cell * 0.4, p[2]),
          Q.identity(),
          k ? S3.set(this.cell * 1.06, this.cell * 0.8, this.cell * 1.06) : S3.set(0, 0, 0)
        );
        this.blocks.plate.setMatrixAt(i, M4);
      });
      this.stage.add(this.blocks.plate);
      this.hemi.intensity = this.level.lit ? 0.5 : 1.25;
      this.sun.intensity = this.level.lit ? 0.8 : 1.9;
      this.sun.color.set(this.level.lit ? '#a9b8ff' : '#fff4e2');
      this.boss.bug = this.warned = this.warning = null;
      if (this.level.boss && this.level.boss.h > 0) this.boss.enter();
      this.machine(-c, c, hw);
      this.pads();
      this.bankPads = [];
      this.bank();
      this.blocks.addCovers();
      this.blocks.addToppings();
      this.portal.build();
    }
    machine(x, z, hw) {
      const red =
          this.materials.all.red ||
          (this.materials.all.red = this.materials.plain('#5a4f4d', { roughness: 0.45, envMapIntensity: 0.6 })),
        dk =
          this.materials.all.redDk || (this.materials.all.redDk = this.materials.plain('#f2a24e', { roughness: 0.4 })),
        w = hw * 2 + 0.9;
      this.mesh(Shapes.rbox(w, 2.3, 2.7, 0.45, 3), red, x - 0.15, 1.15, z - 0.1);
      this.mesh(Shapes.rbox(w + 0.2, 0.4, 2.95, 0.2), dk, x - 0.15, 0.2, z - 0.1);
      this.mesh(
        Shapes.rbox(w * 0.8, 0.3, 1.35, 0.14),
        this.materials.all.screen || (this.materials.all.screen = this.materials.plain('#221d1f', { roughness: 0.4 })),
        x - 0.15,
        2.3,
        z - 0.35
      );
      this.sign = new T.Mesh(new T.PlaneGeometry(1.8, 1.2).rotateX(-Gfx.UP), this.materials.label('5/5'));
      this.sign.position.set(x - 0.15, 2.75, z - 0.15);
      this.sign.renderOrder = 6;
      this.stage.add(this.sign);
      this.lampOn =
        this.lampOn ||
        new T.MeshStandardMaterial({ color: '#59e63a', emissive: '#2fc41a', emissiveIntensity: 0.8, roughness: 0.3 });
      this.lampOff = this.lampOff || this.materials.plain('#2c2624');
      for (let i = 0; i < 5; i++)
        this.lamps.push(
          this.mesh(
            Shapes.ball(0, 0, 0, 0.15, 0.15, 0.15),
            this.lampOn,
            x - 0.15 + (i - 2) * w * 0.17,
            1.45,
            z + 1.28,
            false,
            false
          )
        );
    }
    padStep() {
      return Math.min(2.85, 14.6 / Math.max(5, this.level.trayN));
    }
    bankStep() {
      return Math.min(this.padStep(), 14.6 / Math.max(5, this.level.bank.length));
    }
    bankX(i) {
      return (i - (this.level.bank.length - 1) / 2) * this.bankStep();
    }
    padX(i, n) {
      return (i - (n - 1) / 2) * this.padStep();
    }
    pads() {
      [...this.padMeshes, ...this.lanes].forEach(o => this.stage.remove(o));
      this.padMeshes = [];
      this.lanes = [];
      const pg = Shapes.rbox(this.padStep() * 0.74, 0.55, 2.05, 0.27, 3);
      for (let i = 0; i < this.level.trayN; i++)
        this.padMeshes.push(
          this.mesh(
            pg,
            new T.MeshStandardMaterial({
              color: '#ffbf85',
              roughness: 0.5,
              emissive: '#ff2036',
              emissiveIntensity: 0,
              envMapIntensity: 0.5
            }),
            this.padX(i, this.level.trayN),
            0.27,
            Gfx.TRAY_Z
          )
        );
    }
    bank() {
      // Extra-Reihe zwischen Ablage und Schlange, solange dort Figuren warten
      this.bankPads.forEach(o => {
        this.stage.remove(o);
        o.geometry.dispose();
      });
      this.bankPads = [];
      const n = this.level.bank ? this.level.bank.length : 0;
      this.queueZ = n ? 15.75 : 12.95;
      if (!n) return;
      const pg = Shapes.rbox(this.bankStep() * 0.8, 0.5, 2.1, 0.25, 3),
        m =
          this.materials.all.bank ||
          (this.materials.all.bank = this.materials.plain('#58b7ff', { roughness: 0.5, envMapIntensity: 0.5 }));
      for (let i = 0; i < n; i++) this.bankPads.push(this.mesh(pg, m, this.bankX(i), 0.25, Gfx.BANK_Z));
    }
    project(x, y, z) {
      P3.set(x, y, z).project(this.camera);
      return [((P3.x + 1) / 2) * this.width, ((1 - P3.y) / 2) * this.height];
    }
    resize(w, h, top, bot) {
      // Kamera so nah wie möglich, ohne dass Band oder Schlange abgeschnitten werden
      this.width = w;
      this.height = h;
      this.renderer.setPixelRatio(Math.min(this.sharp, Math.max(1.25, devicePixelRatio || 1)));
      this.renderer.setSize(w, h, false);
      this.camera.aspect = w / h;
      const edge = Gfx.BOARD / 2 + (this.track.m + this.track.m * 0.72) * this.cell + 0.45,
        place = (d, t) => {
          this.camera.position.set(0, Math.sin(Gfx.UP) * d, t + Math.cos(Gfx.UP) * d);
          this.camera.lookAt(0, 0, t);
          this.camera.updateMatrixWorld();
          this.camera.updateProjectionMatrix();
        };
      let lo = 30,
        hi = 190;
      for (let i = 0; i < 26; i++) {
        const d = (lo + hi) / 2;
        let a = -20,
          b = 40;
        for (let k = 0; k < 26; k++) {
          const t = (a + b) / 2;
          place(d, t);
          this.project(0, 1.2, -edge)[1] > top ? (a = t) : (b = t);
        }
        const ok =
          this.project(edge, 0.5, edge)[0] < w - 3 &&
          this.project(7.3, 1, 12.95 + Gfx.ROW_GAP)[0] < w - 3 &&
          this.project(0, 0, 12.95 + Gfx.ROW_GAP * 1.3)[1] < h - bot;
        ok ? (hi = d) : (lo = d);
      }
      place(hi, this.camera.position.z - Math.cos(Gfx.UP) * hi); // etwas tiefer setzen, wenn unten Luft ist
      this.edgeZ = this.lastVisible(h - bot);
    }
    // Wie weit hinten eine kleine Figur stehen darf, damit sie über dem Bildschirmrand y noch ganz zu sehen ist
    lastVisible(y) {
      let near = 12.95,
        far = 60;
      for (let i = 0; i < 24; i++) {
        const z = (near + far) / 2;
        this.project(0, 0.1, z + 0.75)[1] < y ? (near = z) : (far = z);
      }
      return near;
    }
    // Verbundene, deren Partner man nicht sieht. Steht einer ganz vorne, wartet der Partner klein am unteren Rand.
    // Weiter hinten führt nur das Band aus dem Bild. pos: wo die Figuren stehen, dorthin gehen die Bänder
    peek(pos, size) {
      const { queue, links } = this.level,
        spots = new Map(
          queue.flatMap((c, i) => c.map((j, r) => [j.id, { j, i, r, z: this.queueZ + r * Gfx.ROW_GAP }]))
        ),
        limit = this.edgeZ + size * 0.4,
        taken = [];
      for (const [id, a] of spots) {
        const b = spots.get(links[id]);
        if (!b) continue;
        const [front, back] = a.z <= b.z ? [a, b] : [b, a],
          key = 'peek' + back.j.id,
          at = this.padX(back.i, this.level.cols);
        pos[back.j.id] ??= { x: at, y: 0.1, z: back.z, s: size, sq: 0 };
        if (front.r || back.z <= limit || taken.some(o => o.key === key)) continue;
        const x = (this.padX(front.i, this.level.cols) + at) / 2,
          row = taken.filter(o => Math.abs(o.x - x) < 1).length,
          v = { x, y: 1.5, z: this.edgeZ - row * 1.5, s: size * 0.74, sq: 0 };
        taken.push({ key, x });
        this.dolls.pose(key, back.j, v, { dim: true, mood: this.dolls.blink(back.j.id) });
        pos[back.j.id] = v;
      }
    }
    hit(px, py) {
      const u = this.project(0, 1, Gfx.TRAY_Z)[0],
        s = this.project(this.padStep(), 1, Gfx.TRAY_Z)[0] - u;
      let best,
        bd = s * 0.62;
      const test = (j, x, z) => {
        const p = this.project(x, 0.9, z - 0.2),
          d = Math.hypot(p[0] - px, p[1] - py);
        if (d < bd) {
          bd = d;
          best = j;
        }
      };
      this.level.tray.forEach((j, i) => test(j, this.padX(i, this.level.trayN), Gfx.TRAY_Z));
      this.level.bank.forEach((j, i) => test(j, this.bankX(i), Gfx.BANK_Z));
      this.level.queue.forEach((c, k) =>
        c.slice(0, 6).forEach((j, r) => test(j, this.padX(k, this.level.cols), this.queueZ + r * Gfx.ROW_GAP))
      );
      return best;
    }
    beltPoint(p) {
      const q = this.track.pos(Math.max(0, Math.min(this.track.end, p)));
      return [q[0] * this.cell - Gfx.BOARD / 2, q[1] * this.cell - Gfx.BOARD / 2];
    }
    render(dt, mode, cap) {
      this.now += dt;
      this.shaking = Math.max(0, this.shaking - dt);
      this.capShake = Math.max(0, this.capShake - dt);
      this.dolls.used = 0;
      const sz = this.padStep() * 0.35,
        pos = {};
      // Schlange
      this.level.queue.forEach((c, i) =>
        c.forEach((j, r) => {
          if (r > 5) return;
          const v = this.dolls.glide(j, this.padX(i, this.level.cols), 0.1, this.queueZ + r * Gfx.ROW_GAP, sz, dt);
          pos[j.id] = v;
          if (r > 4) return;
          const rdy = !j.max && this.level.line.group(j.g),
            wait = this.level.next && this.level.next.includes(j.g),
            pick = mode && !j.max;
          if (rdy && !r && !calm) v.sq += Math.sin(this.now * 3 + j.id) * 0.0022;
          if (pick && !calm) v.sq += Math.sin(this.now * 9 + j.id) * 0.012;
          if (wait) v.y = 0.1 + Math.abs(Math.sin(this.now * 7)) * 0.5;
          this.dolls.pose(j.id, j, v, {
            dim: !rdy && !pick,
            mood: this.dolls.blink(j.id),
            roll: v.wob > 0 ? Math.sin((v.wob -= dt) * 45) * v.wob * 0.5 : 0
          });
        })
      );
      // Ablage
      const left = this.level.trayN - this.level.tray.length,
        a = left <= 0 ? 0.55 + 0.35 * Math.sin(this.now * 8) : left === 1 ? 0.2 + 0.15 * Math.sin(this.now * 5) : 0;
      this.padMeshes.forEach(p => (p.material.emissiveIntensity = a));
      this.level.tray.forEach((j, i) => {
        const v = this.dolls.glide(j, this.padX(i, this.level.trayN), 0.5, Gfx.TRAY_Z, sz * 0.97, dt);
        pos[j.id] = v;
        this.dolls.pose(j.id, j, v, { mood: j.a ? this.dolls.blink(j.id) : 'shut' });
      });
      this.level.bank.forEach((j, i) => {
        const v = this.dolls.glide(j, this.bankX(i), 0.48, Gfx.BANK_Z, Math.min(sz, this.bankStep() * 0.36), dt);
        pos[j.id] = v;
        this.dolls.pose(j.id, j, v, { mood: j.a ? this.dolls.blink(j.id) : 'shut' });
      });
      // Band
      const bs = Math.min(0.96, this.track.gap * this.cell * 0.41);
      for (const j of this.level.belt) {
        const v = this.dolls.view(j),
          [x, z] = this.beltPoint(j.p);
        v.air = v.hop = v.vx = v.vz = 0;
        this.dolls.spring(v, dt);
        if (j.p < 0) {
          const t = Math.max(0, Math.min(1, 1 - j.p / (v.p0 || -1))),
            e = t * t * (3 - 2 * t);
          v.x = v.fx + (x - v.fx) * e;
          v.z = v.fz + (z - v.fz) * e;
          v.y = v.fy + (Gfx.BELT_HEIGHT + 0.22 - v.fy) * e + Math.sin(t * Math.PI) * 3.2;
          v.s = v.fs + (bs - v.fs) * e;
        } else {
          v.kick = (v.kick || 0) * Math.exp(-dt * 16);
          const L = Math.max(Math.abs(x), Math.abs(z));
          v.x = x + (x / L) * v.kick;
          v.z = z + (z / L) * v.kick;
          v.y = Gfx.BELT_HEIGHT + 0.22 + (calm ? 0 : Math.abs(Math.sin(this.now * 9 + j.id)) * 0.06);
          v.s = bs;
          this.portal.pose(j, v);
        }
        pos[j.id] = v;
        const [x2, z2] = this.beltPoint(j.p + 0.3);
        this.dolls.pose(j.id, j, v, {
          dim: j.c === '*',
          scale: j.c === '*' ? 1 + this.level.rainStage * 0.05 : 1,
          crown: j.c === '*' && this.level.rainStage > 1,
          pearls: j.only ? this.level.rainStage + 1 : 0,
          mood: !j.a ? 'shut' : this.now - (v.shot ?? -9) < 0.16 ? 'spit' : 'ok',
          roll: (v.roll =
            (v.roll || 0) +
            ((x - x2) * 0.6 + (calm ? 0 : Math.sin(this.now * 8 + j.id) * 0.05) - (v.roll || 0)) *
              (1 - Math.exp(-dt * 9))),
          kart: j.p > -1,
          turn: Math.atan2(-(z2 - z), x2 - x)
        });
      }
      this.peek(pos, sz);
      const all = [...this.level.queue.flat(), ...this.level.tray, ...this.level.bank, ...this.level.belt],
        by = new Map(all.map(j => [j.id, j]));
      for (const j of all) {
        const b = by.get(this.level.links[j.id]);
        // Ist einer schon durchs Portal, führt das Band für einen Moment ins Loch und ist nicht zu sehen
        if (b && pos[j.id] && pos[b.id] && !j.port === !b.port)
          this.dolls.tube(pos[j.id], pos[b.id], j.hid ? '?' : j.c, b.hid ? '?' : b.c);
      }
      for (let i = this.dolls.used; i < this.dolls.tubes.length; i++) this.dolls.tubes[i].visible = false;
      // Pfeile und Anzeige
      const total = this.track.end,
        n = this.arrows.count;
      for (let i = 0; i < n; i++) {
        const p = ((i / n + (calm ? 0 : this.now * 0.05)) % 1) * total,
          [x, z] = this.beltPoint(p),
          [x2, z2] = this.beltPoint(p + 0.05);
        M4.compose(
          P3.set(x, Gfx.BELT_HEIGHT + 0.012, z),
          Q.setFromEuler(E3.set(0, Math.atan2(-(z2 - z), x2 - x), 0)),
          S3.setScalar(this.portal.covers(p) ? 0 : 1)
        );
        this.arrows.setMatrixAt(i, M4);
      }
      this.arrows.instanceMatrix.needsUpdate = true;
      const free = cap - this.level.belt.length;
      this.sign.material = this.materials.label(`${free}/${cap}`);
      this.sign.position.x =
        -(Gfx.BOARD / 2 + this.track.m * this.cell) - 0.15 + (this.capShake ? Math.sin(this.capShake * 50) * 0.15 : 0);
      this.lamps.forEach((l, i) => (l.material = i < free ? this.lampOn : this.lampOff));
      this.blocks.step(dt);
      this.blocks.stepToppings(dt);
      this.portal.step(dt);
      this.boss.step(dt);
      this.warn();
      this.blocks.stepCovers(dt);
      this.effects.step(dt);
      this.stepTrophy(dt);
      this.renderer.shadowMap.needsUpdate = this.tock = !this.tock; // Schatten nur in jedem zweiten Bild
      for (const [k, o] of this.dolls.pool)
        if (o.used !== this.now) {
          if (o.root.visible) o.root.visible = false;
          if (typeof k === 'string') {
            this.scene.remove(o.root);
            this.dolls.pool.delete(k);
          }
        }
      const cx = this.camera.position.x,
        cy = this.camera.position.y;
      this.punch *= Math.exp(-dt * 9);
      this.camera.position.y = cy * (1 - this.punch * 0.012);
      if (this.shaking) this.camera.position.x = Math.sin(this.now * 60) * this.shaking * 0.5;
      this.renderer.render(this.scene, this.camera);
      this.camera.position.x = cx;
      this.camera.position.y = cy;
    }
    stepTrophy(dt) {
      // das gelöste Bild steigt als Figur aus dem Feld
      if (!this.prize) return;
      const o = this.prize,
        t = (o.t += dt),
        e = Math.min(1, t / 0.75),
        b = 1 + 2.7 * (e - 1) ** 3 + 1.7 * (e - 1) ** 2;
      o.m.position.set(0, 0.8 + b * 2.6, 1.8);
      o.m.rotation.set(Gfx.LEAN * 0.85, Math.sin((Math.min(1, t / 1.1) * Math.PI) / 2) * Math.PI * 2, 0, 'XYZ');
      o.m.scale.setScalar(Math.max(0.01, b * 2.1));
    }
    launch(j, p) {
      const v = this.dolls.view(j);
      v.fx = v.x;
      v.fy = v.y;
      v.fz = v.z;
      v.fs = v.s;
      v.p0 = p;
      v.sq = -0.24;
    }
    lit(list) {
      for (const i of list) if (this.level.board[i]) this.blocks.tint(i, this.level.board[i]);
      this.blocks.mesh.instanceColor.needsUpdate = true;
    }
    refill() {
      this.level.board.forEach((k, i) => {
        this.blocks.tint(i, k, ((i * 37) % 10) / 10);
        this.blocks.mesh.setMatrixAt(i, zero);
        this.blocks.plate.setMatrixAt(i, zero);
      });
      this.blocks.mesh.instanceColor.needsUpdate =
        this.blocks.mesh.instanceMatrix.needsUpdate =
        this.blocks.plate.instanceMatrix.needsUpdate =
          true;
      this.blocks.moving.clear();
      this.blocks.intro = calm ? 0.9 : 0;
    }
    // Endlosfahrt: neue Blöcke fallen ins Feld, Abdeckungen und Aufsätze passen sich an, die neue Schlange fährt ein
    restock(cells) {
      const { board, n } = this.level;
      this.blocks.clearExtras();
      for (const i of cells) {
        this.blocks.tint(i, board[i], ((i * 37) % 10) / 10);
        this.blocks.moving.set(i, { t: 0, wait: ((i / n) | 0) * 0.02 + ((i * 7) % 5) * 0.03, grow: 1, lift: 6 });
      }
      this.blocks.mesh.instanceColor.needsUpdate = true;
      this.blocks.addCovers();
      this.blocks.addToppings();
      this.dolls.arriving = this.now + 0.1;
      this.bank();
    }
    grow(cells, c) {
      cells.forEach((i, k) => {
        this.blocks.tint(i, c);
        this.blocks.moving.set(i, { t: 0, wait: 0.15 + k * 0.05, grow: 1 });
      });
      this.blocks.mesh.instanceColor.needsUpdate = true;
      if (this.boss.bug) {
        const p = this.boss.bug.g.position;
        cells.forEach((i, k) =>
          this.effects.list.push({
            type: 'spit',
            c,
            from: [p.x, p.y, p.z + 0.8],
            to: this.blocks.cellPos(i),
            t: -k * 0.05,
            len: 0.32
          })
        );
      }
    }
    // ---------- Streiche der Bosse und Hilfe der Begleiter ----------
    // Ecke neben dem Band, in der der Begleiter sitzt
    get mateSpot() {
      const c = Gfx.BOARD / 2 + this.track.m * this.cell;
      return [c + 0.1, 1.4, c + 0.1];
    }
    // Ein Klecks fliegt auf jede Zelle, die danach neu gefärbt ist
    splash(cells, from, c) {
      cells.forEach((i, k) => {
        this.effects.list.push({ type: 'spit', c, from, to: this.blocks.cellPos(i), t: -k * 0.012, len: 0.3 });
        this.blocks.moving.set(i, { t: 0, k: 1.4 });
      });
      this.lit(cells);
    }
    trick({ kind, cells, figures = [], block, hard }) {
      const p = this.boss.bug?.g.position,
        from = p ? [p.x, p.y, p.z + 0.8] : [0, 3, 0];
      if (kind === 'tinto') this.splash(cells, from, 'n');
      if (hard) {
        this.splash(cells, from, 'o');
        this.blocks.renewToppings();
      }
      this.swapped(figures);
      if (block) {
        Object.assign(this.dolls.view(block), { x: from[0], y: from[1], z: from[2], s: 1, fresh: 0, vx: 0, vz: 0 });
        this.iceHit(block);
      }
    }
    swapped(figures) {
      for (const j of figures) {
        const v = this.dolls.view(j);
        v.hop = 0.42;
        this.effects.list.push({ type: 'puff', x: v.x, y: v.y, z: v.z, t: 0, len: 0.5 });
      }
    }
    helped(kind, { cells, list, figures, cover, c, shells, melted = [] }) {
      const from = this.mateSpot;
      this.effects.list.push({ type: 'ring', x: from[0], y: from[1], z: from[2], big: 1.8, t: 0, len: 0.5 });
      if (shells) {
        this.splash(shells, from, 'o');
        this.blocks.renewToppings();
      }
      melted.forEach(e => this.iceBreak(e));
      if (kind === 'brummer' || kind === 'prismo')
        list.forEach((o, k) =>
          this.effects.list.push({ type: 'gone', i: o.i, t: 0, len: 0.1 + k * 0.06, c: o.c, from })
        );
      if (kind === 'tinto') this.splash(cells, from, c);
      if (kind === 'buhu' || kind === 'kranko') this.swapped(figures);
      if (kind === 'frosti') {
        this.bank();
        for (const j of figures) {
          this.dolls.view(j).hop = 0.42;
          this.iceBreak(j);
        }
      }
      if (cover) this.shaking = calm ? 0 : 0.15;
    }
    // Der Boss ist fort: Tinte und Eis verschwinden
    tidy({ clean, melted = [] }) {
      this.lit(clean);
      melted.forEach(e => this.iceBreak(e));
    }
    // Zeigt, wo er im nächsten Zug zuschlägt
    warn() {
      const plan = this.level.boss?.h > 0 ? this.level.boss.plan : null;
      if (plan !== this.warned) {
        this.warned = plan;
        if (this.warning) {
          this.stage.remove(this.warning);
          this.warning.geometry.dispose();
          this.warning = null;
        }
        if (plan?.cells) {
          const m = (this.materials.all.warn ??= new T.MeshBasicMaterial({
            color: '#ff2a4a',
            transparent: true,
            depthWrite: false,
            depthTest: false
          }));
          this.warning = this.tiles(plan.cells, m);
        }
      }
      if (this.warning) this.warning.material.opacity = 0.32 + (calm ? 0 : Math.sin(this.now * 9) * 0.2);
      if (!calm)
        for (const c of plan?.columns || [])
          if (this.level.queue[c][0]) this.dolls.view(this.level.queue[c][0]).wob = 0.12;
    }
    // Flache Kacheln über Zellen, zum Zielen und Warnen
    tiles(cells, material) {
      const g = new T.PlaneGeometry(this.cell * 0.96, this.cell * 0.96).rotateX(-Math.PI / 2),
        m = new T.InstancedMesh(g, material, Math.max(1, cells.length));
      m.frustumCulled = false;
      m.count = cells.length;
      m.renderOrder = 8;
      cells.forEach((i, k) => {
        const p = this.blocks.cellPos(i);
        m.setMatrixAt(k, M4.makeTranslation(p[0], this.cell * 1.5 + 0.1, p[2]));
      });
      this.stage.add(m);
      return m;
    }
    aimCells(cells) {
      this.aim();
      if (cells.length) this.blocks.mark = this.tiles(cells, this.aimMaterial);
    }
    // Dunkelt alles andere ab, damit man die gewählte Farbe auf jedem Untergrund erkennt
    dimOthers(cells) {
      this.aim();
      if (!cells.length) return;
      const keep = new Set(cells),
        m = (this.materials.all.dimmer ??= new T.MeshBasicMaterial({
          color: '#0a1030',
          transparent: true,
          opacity: 0.68,
          depthWrite: false,
          depthTest: false
        }));
      this.blocks.mark = this.tiles(
        [...this.level.board.keys()].filter(i => !keep.has(i)),
        m
      );
    }
    bossAct(a, j) {
      if (!this.boss.bug) return;
      this.boss.bug.act = a;
      this.boss.bug.a = 0;
      const p = this.boss.bug.g.position;
      if (j)
        this.effects.list.push({
          type: 'spit',
          c: j.c,
          from: [this.dolls.view(j).x, this.dolls.view(j).y + 1, this.dolls.view(j).z],
          to: [p.x, p.y, p.z],
          t: 0,
          len: 0.3,
          big: 1
        });
      this.effects.list.push({ type: 'ring', x: p.x, y: p.y, z: p.z, big: 2.4, t: 0, len: 0.6 });
    }
    kill(i, c, from, wait = 0) {
      this.blocks.mesh.setMatrixAt(i, zero);
      this.blocks.plate.setMatrixAt(i, zero);
      this.blocks.mesh.instanceMatrix.needsUpdate = this.blocks.plate.instanceMatrix.needsUpdate = true;
      this.effects.list.push({
        type: 'shot',
        c,
        to: this.blocks.cellPos(i),
        x: from[0],
        y: from[1],
        z: from[2],
        wait,
        hit: wait + 0.1,
        len: wait + 0.5,
        t: 0,
        a: Math.random() * 6
      });
    }
    shot(j, p, i, c) {
      const v = this.dolls.view(j),
        [x, z] = this.beltPoint(p);
      v.shot = this.now;
      v.sq += 0.05;
      v.kick = 0.16;
      for (const [q, k] of [
        [i - 1, i % this.level.n],
        [i + 1, (i + 1) % this.level.n],
        [i - this.level.n, 1],
        [i + this.level.n, 1]
      ])
        if (k && this.level.board[q] && this.blocks.intro >= Blocks.INTRO && !this.blocks.moving.get(q)?.grow)
          this.blocks.moving.set(q, { t: 0, k: 1 });
      this.kill(i, c, [x, Gfx.BELT_HEIGHT + 1, z]);
    }
    crack(j, p, i, c) {
      const v = this.dolls.view(j),
        [x, z] = this.beltPoint(p);
      v.shot = this.now;
      v.sq += 0.05;
      v.kick = 0.16;
      if (this.blocks.intro >= Blocks.INTRO) this.blocks.moving.set(i, { t: 0, k: 1.6 });
      this.effects.list.push({
        type: 'chip',
        c,
        to: this.blocks.cellPos(i),
        x,
        y: Gfx.BELT_HEIGHT + 1,
        z,
        a: i,
        t: 0,
        len: 0.55
      });
    }
    blow(i, list) {
      const p = this.blocks.cellPos(i);
      this.effects.list.push({ type: 'ring', x: p[0], y: p[1] - 0.6, z: p[2], big: this.cell * 3.4, t: 0, len: 0.5 });
      if (!calm) {
        this.shaking = Math.max(this.shaking, 0.12);
        this.punch = Math.max(this.punch, 0.8);
      }
      for (const o of list) {
        const q = this.blocks.cellPos(o.i);
        this.effects.list.push({
          type: 'gone',
          i: o.i,
          t: 0,
          len: 0.06 + (Math.hypot(q[0] - p[0], q[2] - p[2]) / this.cell) * 0.035,
          c: o.c,
          from: [p[0], p[1] + 0.4, p[2]]
        });
      }
    }
    bye(j) {
      const v = this.dolls.view(j);
      if (v.fresh) return;
      this.effects.list.push({ type: 'bye', id: j.id, c: j.c, x: v.x, y: v.y, z: v.z, s: v.s, t: 0, len: 0.5 });
    }
    iceHit(j) {
      const v = this.dolls.view(j);
      v.wob = 0.35;
      v.sq = 0.1;
      this.effects.list.push({ type: 'ice', x: v.x, y: v.y, z: v.z, n: 6, a: j.ice, t: 0, len: 0.5 });
    }
    iceBreak(j) {
      const v = this.dolls.view(j);
      this.effects.list.push({ type: 'ice', x: v.x, y: v.y, z: v.z, n: 26, a: 1, t: 0, len: 0.9 });
    }
    unveil(j) {
      const v = this.dolls.views[j.id];
      if (v) {
        v.sq = -0.25;
        this.effects.list.push({ type: 'puff', x: v.x, y: v.y, z: v.z, t: 0, len: 0.5 });
      }
    }
    nope(j) {
      const v = this.dolls.view(j);
      v.wob = 0.3;
    }
    shake() {
      this.shaking = 0.5;
    }
    full() {
      this.capShake = 0.4;
    }
    burst(j, n) {
      const v = this.dolls.view(j);
      this.effects.list.push({ type: 'ring', x: v.x, y: v.y, z: v.z, big: 1.2 + n * 0.5, t: 0, len: 0.7 });
      if (!calm) this.punch = Math.min(1.6, 0.4 + n * 0.25);
    }
    park(j) {
      const v = this.dolls.view(j);
      v.hop = 0.42;
      v.sq = 0.18;
    }
    trophy(m) {
      m.scale.setScalar(0.01);
      this.prize = { m, t: 0 };
      this.stage.add(m);
    }
    trophyAt() {
      if (!this.prize) return null;
      const p = this.prize.m.position,
        c = this.project(p.x, p.y, p.z),
        s = (2.75 * this.prize.m.scale.x) / 2,
        a = this.project(p.x - s, p.y, p.z),
        b = this.project(p.x + s, p.y, p.z);
      return { x: c[0], y: c[1], w: b[0] - a[0] };
    }
    screen(j) {
      const v = this.dolls.view(j);
      return this.project(v.x, v.y + 1, v.z);
    }
    party() {
      if (!calm)
        for (let i = 0; i < 130; i++)
          this.effects.list.push({
            type: 'conf',
            x: 0,
            z: 3,
            vx: (Math.random() - 0.5) * 13,
            vy: 5 + Math.random() * 9,
            vz: (Math.random() - 0.5) * 14,
            a: Math.random() * 6,
            r: (Math.random() - 0.5) * 16,
            c: PAL['roygbpk'[i % 7]],
            t: 0,
            len: 2.2
          });
    }
    // Stellen für die Einführung, je [x, y, Breite, Höhe] auf dem Bildschirm
    spot(list) {
      const b = [1e4, 1e4, 0, 0];
      for (const j of list) {
        const v = this.dolls.view(j),
          k = Math.max(0.7, v.s) * 1.25,
          [x, y] = this.project(v.x, 0.8, v.z - 0.15),
          r = this.project(v.x + k, 0.8, v.z)[0] - x;
        b[0] = Math.min(b[0], x - r);
        b[1] = Math.min(b[1], y - r * 1.12);
        b[2] = Math.max(b[2], x + r);
        b[3] = Math.max(b[3], y + r);
      }
      return [b[0], b[1], b[2] - b[0], b[3] - b[1]];
    }
    padBox() {
      const a = this.project(this.padX(0, this.level.trayN) - this.padStep() * 0.5, 0.3, Gfx.TRAY_Z - 1.3),
        b = this.project(
          this.padX(this.level.trayN - 1, this.level.trayN) + this.padStep() * 0.5,
          0.3,
          Gfx.TRAY_Z + 1.3
        );
      return [a[0], a[1], b[0] - a[0], b[1] - a[1]];
    }
    cellBox(list) {
      const b = [1e4, 1e4, 0, 0];
      for (const i of list) {
        const p = this.blocks.cellPos(i),
          [x, y] = this.project(p[0], 1, p[2]),
          r = this.project(p[0] + this.cell * 0.5, 1, p[2])[0] - x + 4;
        b[0] = Math.min(b[0], x - r);
        b[1] = Math.min(b[1], y - r);
        b[2] = Math.max(b[2], x + r);
        b[3] = Math.max(b[3], y + r);
      }
      return [b[0], b[1], b[2] - b[0], b[3] - b[1]];
    }
    at(j) {
      const v = this.dolls.view(j);
      return this.project(v.x, v.y + 0.2, v.z + 1);
    }
    // Zielen im Bild: Zelle unter dem Finger, Markierung, Wirkung
    cellAt(px, py) {
      P3.set((px / this.width) * 2 - 1, 1 - (py / this.height) * 2, 0.5)
        .unproject(this.camera)
        .sub(this.camera.position)
        .normalize();
      const k = (this.cell * 1.5 - this.camera.position.y) / P3.y,
        x = Math.floor((this.camera.position.x + P3.x * k + Gfx.BOARD / 2) / this.cell),
        y = Math.floor((this.camera.position.z + P3.z * k + Gfx.BOARD / 2) / this.cell),
        n = this.level.n;
      return x < -2 || y < -2 || x > n + 1 || y > n + 1
        ? -1
        : Math.max(0, Math.min(n - 1, y)) * n + Math.max(0, Math.min(n - 1, x));
    }
    get aimMaterial() {
      return (this.materials.all.aim ??= new T.MeshBasicMaterial({
        color: '#fff27a',
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        depthTest: false
      }));
    }
    aim(kind, at, a) {
      if (this.blocks.mark) {
        this.stage.remove(this.blocks.mark);
        this.blocks.mark.geometry.dispose();
        this.blocks.mark = null;
      }
      if (!kind) return;
      const p = this.blocks.cellPos(at);
      this.blocks.mark = new T.Mesh(
        (kind === 'bombe'
          ? new T.CircleGeometry((a.r + 0.5) * this.cell, 40)
          : new T.PlaneGeometry(Gfx.BOARD, a.rows * this.cell)
        ).rotateX(-Math.PI / 2),
        this.aimMaterial
      );
      this.blocks.mark.renderOrder = 8;
      this.blocks.mark.position.set(
        kind === 'bombe' ? p[0] : 0,
        this.cell * 1.5 + 0.1,
        kind === 'bombe' ? p[2] : (a.y0 + a.rows / 2) * this.cell - Gfx.BOARD / 2
      );
      this.stage.add(this.blocks.mark);
    }
    wipe(kind, i, c, at, a) {
      const p = this.blocks.cellPos(i),
        q = this.blocks.cellPos(at),
        z = (a.y0 + a.rows / 2) * this.cell - Gfx.BOARD / 2;
      if (kind === 'bombe')
        this.effects.list.push({
          type: 'gone',
          i,
          t: 0,
          len: 0.43 + Math.hypot(p[0] - q[0], p[2] - q[2]) * 0.05,
          c,
          from: [q[0], 1.2, q[2]]
        });
      else
        this.effects.list.push({
          type: 'gone',
          i,
          t: 0,
          len: ((p[0] + Gfx.BOARD / 2 + 1.6) / (Gfx.BOARD + 9.5)) * 1.7,
          c,
          from: [p[0] - 0.4, 1.2, z]
        });
    }
    boom(kind, at, a) {
      if (kind === 'bombe') {
        const p = this.blocks.cellPos(at),
          g = new T.Group(),
          r = Math.max(0.9, a.r * this.cell * 0.75),
          b = new T.Mesh(
            this.geo.bubble || (this.geo.bubble = new T.SphereGeometry(1.05, 28, 20)),
            this.materials.gummy('k')
          ),
          f = new T.Mesh(this.geo.fspit, this.materials.all.face);
        f.position.z = 0.2;
        const tilt = new T.Group();
        tilt.rotation.x = Gfx.LEAN;
        tilt.add(b, f);
        b.castShadow = true;
        g.add(tilt);
        g.scale.setScalar(r);
        this.stage.add(g);
        this.effects.list.push({ type: 'bomb', obj: g, x: p[0], z: p[2], r: (a.r + 0.5) * this.cell, t: 0, len: 1 });
      } else {
        const k = (a.rows * this.cell) / 1.6,
          g = this.effects.train(k);
        this.stage.add(g);
        this.effects.list.push({
          type: 'train',
          obj: g,
          k,
          z: (a.y0 + a.rows / 2) * this.cell - Gfx.BOARD / 2,
          t: 0,
          len: 1.7
        });
      }
    }
  }
  return Gfx;
})();

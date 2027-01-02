// Jahreszeit auf der Insel: Farben, was vom Himmel fällt, was umherfliegt und was zwischen den Bäumen hängt.
const Scenery = (() => {
  const T = THREE;
  const M = new T.Matrix4();
  const M2 = new T.Matrix4();
  const Q = new T.Quaternion();
  const P = new T.Vector3();
  const S = new T.Vector3();
  const E = new T.Euler();
  const C = new T.Color();
  class Scenery {
    // tint und sea: [Farbe, Anteil] für Boden und Meer, leaf: Laubfarben, fall: was fällt, fly: was fliegt, chain: was hängt
    static LOOK = {
      spring: {
        leaf: ['#5fcf5a', '#ffb3da'],
        fall: { shape: 'petal', n: 46, speed: 0.55, size: 0.17, colors: ['#ffd0e6', '#ff9ccb', '#ffffff'] },
        fly: { shape: 'butterfly', n: 6, size: 0.42, flap: 9, colors: ['#ff8a1f', '#5cc8ff', '#ffe14a', '#ff6fb5'] }
      },
      summer: { light: 1.12, glints: 16 },
      autumn: {
        tint: ['#e8a13c', 0.42],
        leaf: ['#d9691e', '#f5b52a'],
        fall: { shape: 'petal', n: 42, speed: 0.8, size: 0.24, colors: ['#e0561c', '#f5a623', '#b5371a', '#ffd23f'] },
        fog: 5
      },
      winter: {
        tint: ['#f4faff', 0.86],
        sea: ['#a9d4f5', 0.4],
        snow: true,
        fall: { shape: 'flake', n: 90, speed: 1, size: 0.075, colors: ['#ffffff'] },
        chain: { step: 0.5, size: 0.1, colors: ['#ff4058', '#ffd42e', '#4be03a', '#2fa8ff'] }
      },
      halloween: {
        light: 0.86,
        sea: ['#4a2590', 0.72],
        fly: { shape: 'bat', n: 7, size: 0.7, flap: 13, colors: ['#241235'] },
        chain: { step: 1.15, size: 0.23, colors: ['#ff8a1f', '#ffb02e'] }
      },
      xmas: { balls: ['#ff4058', '#ffd42e', '#2fa8ff', '#ffffff'] }
    };
    // Höhe der Baumspitze und Stellen für Kugeln, je nach Baumart
    static TREES = {
      round: [
        2.05,
        [
          [-0.5, 1.15, 0.5],
          [0.1, 1.05, 0.72],
          [0.6, 1.3, 0.5],
          [-0.25, 1.6, 0.6],
          [0.4, 1.75, 0.45]
        ]
      ],
      snow: [
        2.3,
        [
          [-0.4, 0.75, 0.5],
          [0.1, 0.7, 0.65],
          [0.5, 0.8, 0.4],
          [-0.2, 1.35, 0.38],
          [0.25, 1.4, 0.34],
          [0, 1.9, 0.2]
        ]
      ],
      palm: [
        1.75,
        [
          [-0.75, 1.1, 0.3],
          [0.1, 1.05, 0.95],
          [1, 1.1, 0.3],
          [-0.4, 1.1, 0.75],
          [0.7, 1.05, 0.75]
        ]
      ],
      spook: [
        1.95,
        [
          [0.6, 1.45, 0.1],
          [-0.6, 1.6, 0.1],
          [0.3, 0.95, 0.2],
          [-0.2, 0.7, 0.22]
        ]
      ],
      night: [
        1.7,
        [
          [0.15, 0.9, 0.2],
          [-0.12, 1.2, 0.12],
          [0.6, 0.85, 0.15],
          [0, 0.5, 0.35]
        ]
      ],
      ...MoreLands.TREES
    };
    // Zwischen diesen Bäumen (Nummern aus World.build) hängen die Ketten
    static ROPES = [
      [2, 3],
      [3, 0],
      [0, 5],
      [5, 7],
      [2, 4],
      [4, 1],
      [1, 6],
      [6, 8]
    ];

    constructor(world) {
      this.world = world;
      this.season = new Season();
      this.look = {};
      this.shapes = null;
      this.clear();
    }
    clear() {
      this.falling = this.flying = this.bulbs = this.lights = null;
      this.clouds = [];
      this.time = 0;
    }
    use(season) {
      this.season = season;
      const { id, fest } = season;
      this.look = { ...Scenery.LOOK[id], ...(fest && Scenery.LOOK[fest]) };
      // Glühwürmchen kommen erst am Abend, tagsüber glitzert das Meer
      this.glows = id === 'summer' ? (season.evening ? 'firefly' : 'glint') : '';
    }
    static mix(a, [b, k]) {
      return '#' + new T.Color(a).lerp(new T.Color(b), k).getHexString();
    }
    static kind(L) {
      return L.flora || ['palm', 'spook', 'snow', 'night'].find(k => L[k]) || 'round';
    }
    // Farben einer Insel in dieser Jahreszeit
    theme(L) {
      const { tint, leaf, light = 1 } = this.look,
        meadow = Scenery.kind(L) === 'round',
        dusk = this.glows === 'firefly',
        sea = dusk ? ['#23337e', 0.6] : this.look.sea,
        out = { ...L, light: L.light * (dusk ? 0.8 : light) };
      if (sea) {
        out.sea = Scenery.mix(L.sea, sea);
        out.sky = L.sky.map(c => Scenery.mix(c, sea));
      }
      if (tint)
        for (const k of ['top', 'edge'])
          out[k] = Scenery.mix(L[k], [tint[0], tint[1] * (k === 'top' ? 1 : 0.6) * (meadow ? 1 : 0.6)]);
      if (leaf && meadow) out.tree = leaf;
      return out;
    }
    // Zusätzliche Teile am Baum: Schneehaube, Kugeln und Stern
    treeParts(L) {
      const [top, spots] = Scenery.TREES[Scenery.kind(L)],
        { snow, balls } = this.look,
        out = [];
      if (snow && Scenery.kind(L) === 'round')
        out.push(
          [Shapes.ball(-0.08, 1.78, 0, 0.58, 0.28, 0.58), '#ffffff'],
          [Shapes.ball(0.38, 1.95, 0.1, 0.36, 0.2, 0.36), '#ffffff']
        );
      if (balls) {
        spots.forEach((at, i) => out.push([Shapes.ball(...at, 0.11, 0.11, 0.11, 8), balls[i % balls.length]]));
        out.push([new T.OctahedronGeometry(0.2).scale(1, 1.4, 0.5).translate(0, top + 0.15, 0.05), '#ffd42e']);
      }
      return out;
    }
    makeShapes() {
      const outline = (draw, w = 1) => {
        const s = new T.Shape();
        draw(s);
        return new T.ShapeGeometry(s, 5).scale(w, w, 1);
      };
      return {
        petal: outline(s => {
          s.moveTo(0, -1);
          s.quadraticCurveTo(0.95, 0, 0, 1);
          s.quadraticCurveTo(-0.95, 0, 0, -1);
        }),
        flake: new T.IcosahedronGeometry(1, 0),
        // Flügel mit dem Gelenk bei x = 0
        butterfly: outline(s => {
          s.moveTo(0, 0);
          s.bezierCurveTo(0.2, 1, 1.1, 1.1, 0.95, 0.35);
          s.bezierCurveTo(0.9, 0.05, 0.5, 0, 0.6, -0.1);
          s.bezierCurveTo(0.9, -0.7, 0.2, -0.9, 0, 0);
        }),
        bat: outline(s => {
          s.moveTo(0, 0.18);
          s.quadraticCurveTo(0.5, 0.75, 1.25, 0.3);
          s.quadraticCurveTo(0.95, 0.15, 0.95, -0.15);
          s.quadraticCurveTo(0.7, 0.05, 0.55, -0.25);
          s.quadraticCurveTo(0.35, 0, 0, -0.3);
        }),
        bulb: new T.IcosahedronGeometry(1, 1),
        plane: new T.PlaneGeometry(1, 1)
      };
    }
    many(shape, n, options = {}) {
      this.shapes ??= this.makeShapes();
      const m = new T.InstancedMesh(this.shapes[shape], new T.MeshBasicMaterial({ side: T.DoubleSide, ...options }), n);
      m.frustumCulled = false;
      m.setColorAt(0, C.set('#fff'));
      this.world.group.add(m);
      return m;
    }
    build() {
      this.clear();
      const { fall, fly, chain, fog = 0, glints = 0 } = this.look,
        halo = { map: this.world.halo.map, transparent: true, depthWrite: false };
      if (fall && !this.world.gfx.calm) this.falling = this.many(fall.shape, fall.n);
      if (fly) this.flying = this.many(fly.shape, fly.n * 2);
      if (glints) {
        this.lights = this.many('plane', glints, { ...halo, blending: T.AdditiveBlending });
        this.lights.renderOrder = 6;
      }
      for (let i = 0; i < fog; i++) {
        this.shapes ??= this.makeShapes();
        const m = new T.Mesh(this.shapes.plane, new T.MeshBasicMaterial({ ...halo, opacity: 0.34 }));
        m.scale.set(8, 2.1, 1);
        m.renderOrder = 6;
        this.world.group.add(m);
        this.clouds.push(m);
      }
      if (chain) this.hang(chain);
      this.paint(this.falling, fall);
      if (this.flying)
        for (let i = 0; i < fly.n * 2; i++) this.flying.setColorAt(i, C.set(fly.colors[(i >> 1) % fly.colors.length]));
    }
    paint(mesh, look) {
      if (mesh) for (let i = 0; i < look.n; i++) mesh.setColorAt(i, C.set(look.colors[i % look.colors.length]));
    }
    // Lichterkette oder Laternen: durchhängende Seile von Baum zu Baum
    hang({ step, size }) {
      const { trees } = this.world,
        high = Scenery.TREES[Scenery.kind(World.theme(this.world.land))][0] * 0.8,
        spots = [],
        rope = [];
      for (const [a, b] of Scenery.ROPES) {
        const [ax, az, ak] = trees[a],
          [bx, bz, bk] = trees[b],
          at = t => [
            ax + (bx - ax) * t,
            (high * (ak + (bk - ak) * t)) / 1.9 - Math.sin(t * Math.PI) * 0.55,
            az + (bz - az) * t + 0.25
          ],
          n = Math.max(2, Math.round(Math.hypot(bx - ax, bz - az) / step));
        for (let i = 0; i < 12; i++) rope.push(...at(i / 12), ...at((i + 1) / 12));
        for (let i = 1; i < n; i++) spots.push(at(i / n));
      }
      const line = new T.BufferGeometry();
      line.setAttribute('position', new T.Float32BufferAttribute(rope, 3));
      this.world.group.add(new T.LineSegments(line, new T.LineBasicMaterial({ color: '#2b2f55' })));
      this.bulbs = this.many('bulb', spots.length);
      spots.forEach(([x, y, z], i) =>
        this.bulbs.setMatrixAt(i, M.makeScale(size, size * 1.15, size).setPosition(x, y - size, z))
      );
      this.beat = -1;
    }
    render(dt) {
      const { calm } = this.world.gfx;
      if (!calm) this.time += dt;
      if (this.falling) this.fall();
      if (this.flying) this.flutter();
      if (this.lights) this.glimmer();
      if (this.bulbs) this.blink();
      this.clouds.forEach((m, i) => {
        const x = ((this.time * 0.35 + i * 4.1) % 18) - 9;
        m.position.set(x, 0.75 + (i % 2) * 0.35, 6.2 - i * 2.9);
        m.material.opacity = 0.42 * Math.sin(((x + 9) / 18) * Math.PI);
        m.quaternion.copy(this.world.camera.quaternion);
      });
    }
    // Feste Zufallszahl zwischen 0 und 1 je Teilchen
    static luck(i, k) {
      const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
      return v - Math.floor(v);
    }
    fall() {
      const { n, speed, size, shape } = this.look.fall,
        { luck } = Scenery,
        t = this.time,
        high = 8;
      for (let i = 0; i < n; i++) {
        const v = speed * (0.7 + luck(i, 1) * 0.6),
          y = high - ((t * v + luck(i, 2) * high) % high),
          sway = Math.sin(t * (0.7 + luck(i, 3)) + i);
        P.set((luck(i, 4) - 0.5) * 15 + sway * 0.5, y, (luck(i, 5) - 0.5) * 18);
        if (shape === 'flake') Q.identity();
        else Q.setFromEuler(E.set(t * (0.8 + luck(i, 6)) + i, t * 0.7 + i, sway * 0.8));
        // oben und unten sanft auftauchen und verschwinden
        this.falling.setMatrixAt(
          i,
          M.compose(P, Q, S.setScalar(size * (0.7 + luck(i, 7) * 0.6) * Math.min(1, y * 2, (high - y) * 2)))
        );
      }
      this.falling.instanceMatrix.needsUpdate = true;
    }
    flutter() {
      const { n, size, flap, shape } = this.look.fly,
        bat = shape === 'bat',
        t = this.time;
      for (let i = 0; i < n; i++) {
        const a = t * (bat ? 0.5 : 0.22) * (i % 2 ? -1 : 1) + i * 2.4,
          rx = 2.5 + (i % 3) * 1.4,
          rz = 3.5 + (i % 4) * 1.1,
          dir = i % 2 ? -1 : 1;
        P.set(Math.cos(a) * rx, (bat ? 3 : 1.6) + Math.sin(t * 1.7 + i) * 0.45 + (i % 3) * 0.35, Math.sin(a) * rz);
        Q.setFromEuler(
          E.set(
            bat ? -0.5 : -1,
            Math.atan2(-Math.sin(a) * rx * dir, Math.cos(a) * rz * dir) * (bat ? 0.35 : 1),
            0,
            'YXZ'
          )
        );
        M.compose(P, Q, S.setScalar(size * (0.8 + (i % 3) * 0.15)));
        const open = Math.sin(t * flap + i * 1.3) * 0.85;
        for (const side of [0, 1]) {
          M2.makeRotationY(side ? -open : open);
          if (side) M2.scale(S.set(-1, 1, 1));
          this.flying.setMatrixAt(i * 2 + side, M2.premultiply(M));
        }
      }
      this.flying.instanceMatrix.needsUpdate = true;
    }
    glimmer() {
      const { luck } = Scenery,
        t = this.time,
        night = this.glows === 'firefly';
      for (let i = 0; i < this.lights.count; i++) {
        const a = luck(i, 1) * 6.283,
          on = Math.max(0, Math.sin(t * (night ? 1.3 : 2.2) + luck(i, 2) * 20));
        if (night)
          P.set(
            Math.cos(a + t * 0.12) * (1.5 + luck(i, 3) * 4),
            0.8 + luck(i, 4) * 1.6 + Math.sin(t * 0.9 + i) * 0.3,
            Math.sin(a + t * 0.12) * (2 + luck(i, 3) * 5)
          );
        else P.set(Math.cos(a) * (7.4 + luck(i, 3) * 1.6), -1.4, Math.sin(a) * (9.2 + luck(i, 3) * 3));
        M.compose(P, this.world.camera.quaternion, S.setScalar((night ? 0.55 : 0.7) * (0.4 + on)));
        this.lights.setMatrixAt(i, M);
        this.lights.setColorAt(i, C.set(night ? '#d8ff6a' : '#fff6cf').multiplyScalar(on));
      }
      this.lights.instanceMatrix.needsUpdate = this.lights.instanceColor.needsUpdate = true;
    }
    // Immer ein Teil der Lämpchen leuchtet heller, der Wechsel kommt im Takt
    blink() {
      const beat = Math.floor(this.time * 1.6);
      if (beat === this.beat) return;
      this.beat = beat;
      const { colors } = this.look.chain;
      for (let i = 0; i < this.bulbs.count; i++)
        this.bulbs.setColorAt(i, C.set(colors[i % colors.length]).multiplyScalar((i + beat) % 3 ? 1 : 0.55));
      this.bulbs.instanceColor.needsUpdate = true;
    }
  }
  return Scenery;
})();

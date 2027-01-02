// Das Leben auf der Insel: spazierende Glibbis, Tiere, Deko und was sie miteinander anstellen.
const Residents = (() => {
  const T = THREE;
  class Residents {
    // Bauplätze für Deko, die ersten vier gibt es von Anfang an
    static PLOTS = [
      [-1.85, 0.15],
      [1.85, 0.15],
      [-2.3, 6.8],
      [2.3, 6.8],
      [0, 6.9],
      [0, 3.8],
      [-5, 3.3],
      [5, 3.3]
    ];

    constructor(world) {
      this.world = world;
      this.folk = [];
      this.furniture = null;
      this.props = [];
      this.pets = [];
      this.marks = [];
      this.hat = null;
      // Sprechblasen über Glibbis mit einem Wunsch: 1 = offen, 2 = erfüllt
      this.wishes = {};
      // ---------- Inselleben ----------
      // Glibbis suchen sich ab und zu ein Deko-Stück, laufen hin und nutzen es. at: Plätze daneben, len: Dauer,
      // run() formt die Haltung: x, y, z, Drehung ry, Größe s, Quetschung q, shut = Augen zu
      this.unlit = new Set();
      this.activities = {
        laterne: {
          at: [[0.75, 0.3]],
          len: 3.4,
          run: (o, p, t, v) => {
            const h = Math.max(0, Math.sin(((t - 1) / 0.5) * Math.PI)) * (t > 1 && t < 1.5 ? 1 : 0);
            v.y += h * 0.9;
            if (t > 1.25 && !o.did) {
              o.did = 1;
              this.toggleLamp(p);
            }
          }
        },
        feuer: {
          at: [
            [1, -0.12],
            [-1, -0.12],
            [0.3, -1]
          ],
          len: 11,
          tool: 1,
          run: (o, p, t, v) => {
            v.q = -0.13;
            v.y -= 0.05;
            v.rz = Math.sin(this.world.now * 1.6 + o.a) * 0.07;
            v.shut = Math.sin(this.world.now * 0.8 + o.a * 3) > 0.1;
          }
        },
        zelt: {
          at: [[0.1, 1.15]],
          len: 8,
          run: (o, p, t, v, dt) => {
            const e = Residents.inOut(t, 8, 0.8);
            v.z -= e * 0.95;
            v.s = 1 - e * 0.97;
            if (e > 0.95) {
              p.r.rotation.z = Math.sin(this.world.now * 2.2) * 0.025;
              p.r.scale.y = 0.92 * (1 + Math.sin(this.world.now * 2.2) * 0.03);
              if (Residents.every(o, dt, 0.8))
                this.puff(p.x + 0.2, 1.3, p.z + 0.2, '#ffffff', 0.25, 0.7, 0, -0.2, 1.5, 0.11);
            } else {
              p.r.rotation.z = 0;
            }
          }
        },
        schnee: {
          at: [
            [1.1, 0.75],
            [-1.1, 0.75]
          ],
          len: 6,
          run: (o, p, t, v, dt) => {
            if (Residents.every(o, dt, 1)) {
              o.toss = 0.3;
              const f = [p.x - v.x, p.z - v.z];
              for (let i = 0; i < 3; i++)
                this.puff(v.x, 0.7, v.z, '#ffffff', f[0] * 1.9, 2.2 + i * 0.15, f[1] * 1.9, 7, 0.55, 0.13 - i * 0.03);
              p.jolt = 0.75;
            }
            o.toss = Math.max(0, (o.toss || 0) - dt);
            v.q = Math.sin((o.toss / 0.3) * Math.PI) * 0.25;
          }
        },
        brunnen: {
          at: [
            [1.05, 0.5],
            [-1.05, 0.5]
          ],
          len: 8,
          run: (o, p, t, v, dt) => {
            const e = Residents.inOut(t, 8, 0.6),
              k = Math.sign(v.x - p.x);
            v.x += (p.x + k * 0.5 - v.x) * e;
            v.z += (p.z + 0.3 - v.z) * e;
            v.y += e * 0.22 + Math.sin(e * Math.PI) * 0.7;
            if (e > 0.98) {
              v.y += Math.sin(this.world.now * 3 + k) * 0.04;
              v.shut = 1;
              if (Residents.every(o, dt, 0.16))
                this.puff(
                  v.x,
                  0.7,
                  v.z,
                  '#bff0ff',
                  Math.sin(this.world.now * 9) * 1.3,
                  2.2,
                  Math.cos(this.world.now * 7) * 1.1,
                  9,
                  0.5,
                  0.08
                );
            }
          }
        },
        muehle: {
          at: [[0.1, 1.45]],
          len: 6,
          turn: 1,
          run: (o, p, t, v, dt) => {
            const b = Math.sin(t * 2.6);
            v.q = b * 0.13;
            p.boost = 1 + Math.max(0, Residents.inOut(t, 6, 1.5)) * 6;
            if (b > 0 && Residents.every(o, dt, 0.07))
              this.puff(v.x, 0.5, v.z - 0.3, '#ffffff', Math.sin(this.world.now * 20) * 0.3, 1.6, -2.2, 0, 0.45, 0.07);
          }
        },
        turm: {
          at: [[0.2, 1.05]],
          len: 8,
          run: (o, p, t, v) => {
            const e = Residents.inOut(t, 8, 0.9);
            v.x += (p.x - v.x) * e;
            v.z += (p.z + 0.28 - v.z) * e;
            v.y += e * 1.98 + Math.sin(e * Math.PI) * 0.5;
            v.s = 1 - e * 0.2;
            if (e > 0.98) v.ry = Math.sin(this.world.now * 1.1) * 1.2;
          }
        },
        bogen: {
          at: [[-1.2, 0.35]],
          len: 4.2,
          run: (o, p, t, v, dt) => {
            const e = Residents.ease((t - 0.3) / 3.4),
              a = Math.PI * (1 - e),
              on = Residents.ease(t / 0.4);
            v.x = p.x + Math.cos(a) * 1.13;
            v.y += Math.sin(a) * 1.13 * on;
            v.z = p.z + 0.12 + 0.23 * (1 - on);
            v.rz = (a - Math.PI / 2) * 0.55 * Math.sin(a);
            v.ry = 0.6;
            if (t > 0.6 && t < 3.6 && Residents.every(o, dt, 0.06))
              this.puff(
                v.x,
                v.y,
                v.z,
                ['#ff4058', '#ffe02e', '#4be03a', '#2fa8ff'][Math.floor(this.world.now * 12) % 4],
                0,
                0.5,
                0.6,
                2,
                0.6,
                0.08
              );
          }
        },
        rad: {
          at: [[0, 1.05]],
          len: 12.6,
          run(o, p, t, v) {
            const r = p.sp.rotation.z;
            if (!o.did) {
              o.did = 1;
              o.g = Math.round((-Math.PI / 2 - r) / 0.785) * 0.785;
            }
            const a = r + o.g,
              e = Residents.inOut(t, 12.6, 0.6);
            v.x += (p.x + Math.cos(a) * 0.875 - v.x) * e;
            v.y += (0.12 + 0.92 * (1.42 + Math.sin(a) * 0.95) - v.y) * e;
            v.z += (p.z + 0.22 - v.z) * e;
            v.s = 1 - e * 0.35;
            v.shut = Math.sin(a) > 0.5;
          }
        },
        ufo: {
          at: [[0.2, 1.05]],
          len: 6,
          run: (o, p, t, v, dt) => {
            const e = Residents.inOut(t, 6, 1.9);
            v.x += (p.x - v.x) * Residents.ease(e * 3);
            v.z += (p.z - v.z) * Residents.ease(e * 3);
            v.y += e * 1.02;
            v.s = 1 - e * 0.75;
            v.ry = t * 5;
            if (Residents.every(o, dt, 0.09))
              this.puff(
                p.x + Math.sin(this.world.now * 9) * 0.5,
                0.2,
                p.z + Math.cos(this.world.now * 9) * 0.5,
                '#b8ffb0',
                0,
                1.7,
                0,
                0,
                0.7,
                0.07
              );
          }
        },
        vogelhaus: {
          at: [[0.2, 1.1]],
          len: 7,
          run: (o, p, t, v, dt) => {
            v.q = Math.max(0, Math.sin(this.world.now * 5)) * 0.1;
            v.rz = Math.sin(this.world.now * 2.5) * 0.09;
            v.shut = Math.sin(this.world.now * 0.9) > 0.3;
            if (Residents.every(o, dt, 0.7))
              this.puff(p.x + 0.5, 1.9, p.z + 0.3, '#ffe14a', Math.sin(this.world.now * 5) * 0.4, 1, 0.2, 0, 0.9, 0.1);
          }
        },
        flugdrachen: {
          at: [
            [0.8, 0.7],
            [-0.8, 0.7]
          ],
          len: 7,
          run: (o, p, t, v) => {
            v.y += Math.abs(Math.sin(this.world.now * 4)) * 0.22;
            p.boost = 1 + Residents.inOut(t, 7, 1.2) * 2.5;
          }
        },
        schneekugel: {
          at: [[0.1, 1.2]],
          len: 6,
          run: (o, p, t, v, dt) => {
            v.q = Math.sin(t * 9) * 0.06;
            if (Residents.every(o, dt, 1.4)) p.jolt = 0.75;
            if (o.beat2 !== Math.floor(t * 8)) {
              o.beat2 = Math.floor(t * 8);
              const a = t * 5;
              this.puff(p.x + Math.cos(a) * 0.6, 1.9, p.z + Math.sin(a) * 0.6, '#ffffff', 0, 0.3, 0, 1.6, 1.2, 0.09);
            }
          }
        },
        gruselkuerbis: {
          at: [[0.2, 1.3]],
          len: 5,
          run: (o, p, t, v) => {
            // erst neugierig heran, dann ein Schreck
            const near = Residents.ease(t / 1.4),
              jump = Math.max(0, Math.min(1, (t - 1.8) / 0.6));
            v.z -= near * 0.3 * (1 - jump);
            v.y += Math.sin(jump * Math.PI) * 1.1;
            v.z += jump * 0.25;
            if (t > 1.8 && !o.did) {
              o.did = 1;
              p.jolt = 0.75;
            }
            if (t > 2.4) v.rz = Math.sin(t * 26) * 0.05;
          }
        },
        geschenke: {
          at: [
            [1, 0.75],
            [-1, 0.75]
          ],
          len: 6,
          run: (o, p, t, v, dt) => {
            v.q = Math.max(0, Math.sin(t * 6)) * 0.14;
            if (Residents.every(o, dt, 1.1)) {
              p.jolt = 0.6;
              for (let i = 0; i < 4; i++)
                this.puff(
                  p.x,
                  1.3,
                  p.z,
                  ['#ff4058', '#ffd42e', '#4be03a', '#2fa8ff'][i],
                  Math.cos(i * 1.6 + t) * 1.2,
                  2.6,
                  Math.sin(i * 1.6 + t) * 1.2,
                  6,
                  0.9,
                  0.09
                );
            }
          }
        },
        loch: {
          at: [[1.1, 0.8]],
          len: 5,
          run: (o, p, t, v, dt) => {
            if (t < 2.2) {
              const e = Residents.ease(t / 2.2),
                a = 0.63 + e * 9,
                r = 1.36 * (1 - e);
              v.x = p.x + Math.cos(a) * r;
              v.z = p.z + Math.sin(a) * r;
              v.y += e * 0.95;
              v.s = Math.max(0.02, 1 - e);
              v.ry = t * 9;
            } else if (t < 3.4) v.s = 0.02;
            else {
              if (!o.did) {
                o.did = 1;
                for (let i = 0; i < 26; i++)
                  this.puff(
                    p.x,
                    1.4,
                    p.z,
                    ['#a21df2', '#ff3b1f', '#ffb02e'][i % 3],
                    Math.cos(i * 2.4) * 3,
                    1 + (i % 4),
                    Math.sin(i * 2.4) * 3,
                    5,
                    0.8,
                    0.1
                  );
              }
              const e = Residents.ease((t - 3.4) / 1.1);
              v.x = p.x + (v.x - p.x) * e;
              v.z = p.z + (v.z - p.z) * e;
              v.y += Math.sin(e * Math.PI) * 1.4 + (1 - e) * 0.95;
              v.s = Math.max(0.02, e);
              v.rz = (1 - e) * 9;
            }
          }
        }
      };
      this.activities.planschbecken = this.activities.brunnen;
      Object.assign(this.activities, MoreActivities.of(this));
    }
    bubble(s) {
      return (
        this.world.gfx.materials.all['bub' + s] ||
        (this.world.gfx.materials.all['bub' + s] = new T.MeshBasicMaterial({
          transparent: true,
          depthWrite: false,
          depthTest: false,
          map: (() => {
            const c = document.createElement('canvas');
            c.width = c.height = 128;
            const x = c.getContext('2d');
            x.lineWidth = 9;
            x.strokeStyle = '#1b1c3a';
            x.fillStyle = s > 1 ? '#ffd021' : '#ffffff';
            x.beginPath();
            x.roundRect(12, 10, 104, 82, 34);
            x.stroke();
            x.fill();
            x.beginPath();
            x.moveTo(48, 88);
            x.lineTo(62, 118);
            x.lineTo(80, 88);
            x.stroke();
            x.fill();
            if (s > 1) {
              x.lineWidth = 15;
              x.lineCap = x.lineJoin = 'round';
              x.strokeStyle = '#1f8a2c';
              x.beginPath();
              x.moveTo(40, 52);
              x.lineTo(57, 69);
              x.lineTo(90, 34);
              x.stroke();
            } else {
              x.fillStyle = '#ff4f8a';
              x.beginPath();
              x.moveTo(64, 78);
              x.bezierCurveTo(22, 50, 40, 18, 64, 38);
              x.bezierCurveTo(88, 18, 106, 50, 64, 78);
              x.fill();
            }
            const t = new T.CanvasTexture(c);
            t.colorSpace = T.SRGBColorSpace;
            return t;
          })()
        }))
      );
    }
    talk(o, i) {
      const s = this.wishes[o.c];
      if (!s) {
        if (o.bub) o.bub.visible = false;
        return;
      }
      if (!o.bub) {
        o.bub = new T.Mesh(
          this.world.gfx.geo.bub || (this.world.gfx.geo.bub = new T.PlaneGeometry(1, 1)),
          this.bubble(s)
        );
        o.bub.renderOrder = 8;
        this.world.group.add(o.bub);
      }
      o.bub.visible = o.big > 0.6;
      o.bub.material = this.bubble(s);
      o.bub.quaternion.copy(this.world.camera.quaternion);
      o.bub.position.set(
        o.x + 0.25,
        o.h + (this.hat ? 1.75 : 1.5) + Math.sin(this.world.now * 2.4 + i) * 0.06,
        o.z + 0.1
      );
      o.bub.scale.setScalar(s > 1 ? 1.05 + (this.world.gfx.calm ? 0 : Math.sin(this.world.now * 6) * 0.08) : 0.82);
    }
    // Gekauftes auf die Insel stellen: placed = { Platz: Deko }, animals = Liste der Tiere, hat = Hut der Glibbis
    // friends = besiegte Bosse, sie laufen mit herum
    dress(placed, animals, hat, count, friends = []) {
      if (this.furniture) {
        this.world.scene.remove(this.furniture);
        this.furniture.children.forEach(o =>
          o.traverse(q => {
            if (q.userData.own) q.geometry.dispose();
          })
        );
      }
      this.furniture = new T.Group();
      this.world.scene.add(this.furniture);
      this.props = [];
      this.pets = [];
      this.marks = [];
      const lam =
        this.world.gfx.materials.all.lam ||
        (this.world.gfx.materials.all.lam = new T.MeshLambertMaterial({
          vertexColors: true,
          color: new T.Color(1.2, 1.2, 1.2)
        }));
      const beam =
        this.world.gfx.materials.all.beam ||
        (this.world.gfx.materials.all.beam = new T.MeshBasicMaterial({
          color: '#fff2a8',
          transparent: true,
          opacity: 0.35,
          depthWrite: false,
          side: T.DoubleSide
        }));
      for (const s in placed) {
        const it = Items.geo('deco', placed[s]),
          [x, z] = Residents.PLOTS[s],
          r = new T.Group();
        r.add(new T.Mesh(it.body, lam));
        let sp = null;
        if (it.spin) {
          sp = new T.Mesh(it.spin, it.glow ? beam : lam);
          sp.position.set(...it.at);
          r.add(sp);
        }
        r.position.set(x, 0.06, z);
        r.scale.setScalar(0.92);
        this.furniture.add(r);
        this.props.push({ slot: +s, id: placed[s], r, sp, it, x, z, pop: 0 });
      }
      [...animals.map(id => ['pet', id]), ...friends.map(id => ['boss', id])].forEach(([kind, id], i) => {
        const it = Items.geo(kind, id),
          r = new T.Group();
        r.add(new T.Mesh(it.body, lam));
        r.add(new T.Mesh(it.hull, this.world.gfx.materials.all.ink));
        if (kind === 'boss') {
          for (const o of r.children) {
            o.scale.setScalar(0.42);
            o.position.y = 0.5;
          }
        }
        this.furniture.add(r);
        this.pets.push({ id, r, it, a: i * 1.9 + 0.8, v: (i % 2 ? -1 : 1) * (it.slow ? 0.06 : 0.13), k: i % 3 });
      });
      for (let i = 0; i < count; i++) {
        const m = new T.Mesh(
          this.world.gfx.geo.mark ||
            (this.world.gfx.geo.mark = new T.RingGeometry(0.55, 0.78, 28).rotateX(-Math.PI / 2)),
          this.world.gfx.materials.all.mark ||
            (this.world.gfx.materials.all.mark = new T.MeshBasicMaterial({
              color: '#fff27a',
              transparent: true,
              opacity: 0.9,
              depthWrite: false
            }))
        );
        m.position.set(Residents.PLOTS[i][0], 0.12, Residents.PLOTS[i][1]);
        m.renderOrder = 4;
        m.visible = false;
        this.furniture.add(m);
        this.marks.push(m);
      }
      this.folk.forEach(o => {
        if (o.p) this.leaveProp(o);
      });
      for (const p of this.props)
        if (p.id === 'laterne') {
          const bulb = new T.Mesh(
            this.world.gfx.geo.bulb ||
              (this.world.gfx.geo.bulb = new T.SphereGeometry(1, 14, 10).scale(0.26, 0.29, 0.26)),
            this.world.gfx.materials.all.dim ||
              (this.world.gfx.materials.all.dim = new T.MeshLambertMaterial({ color: '#6d6a78' }))
          );
          bulb.position.y = 1.5;
          const g = new T.Mesh(
            this.world.gfx.geo.shine || (this.world.gfx.geo.shine = new T.PlaneGeometry(2.6, 2.6)),
            this.world.gfx.materials.all.shine ||
              (this.world.gfx.materials.all.shine = new T.MeshBasicMaterial({
                map: this.world.halo.map,
                color: '#ffd76a',
                transparent: true,
                opacity: 0.75,
                depthWrite: false
              }))
          );
          g.position.set(0, 1.5, 0.1);
          g.renderOrder = 4;
          p.r.add(bulb, g);
          p.bulb = bulb;
          p.glow = g;
        }
      const h = hat ? Items.geo('hat', hat).body : null;
      if (h !== this.hat) {
        this.hat = h;
        this.folk.forEach(o => {
          while (o.r.children[3]) o.r.remove(o.r.children[3]);
          o.tool = null;
          if (h) o.r.add(new T.Mesh(h, this.world.gfx.materials.all.face));
        });
      }
    }
    key(p) {
      return this.world.land + ':' + p.slot;
    }
    puff(x, y, z, c, vx, vy, vz, g, len, s) {
      if (this.world.sparks.length < 190) this.world.sparks.push({ x, y, z, vx, vy, vz, g, c, t: 0, len, s });
    }
    static ease(v) {
      v = Math.max(0, Math.min(1, v));
      return v * v * (3 - 2 * v);
    }
    static inOut(t, len, d = 0.7) {
      return Residents.ease(Math.min(t, len - t) / d);
    }
    static every(o, dt, gap) {
      o.beat = (o.beat || 0) + dt;
      if (o.beat < gap) return false;
      o.beat = 0;
      return true;
    }
    toggleLamp(p) {
      const k = this.key(p);
      this.unlit.has(k) ? this.unlit.delete(k) : this.unlit.add(k);
    }
    seatOf(p, i) {
      const [a, b] = this.activities[p.id].at[i],
        x = p.x + a,
        z = p.z + b,
        k = Math.max(1, Math.hypot(x / 5.7, z / 7.65));
      return [x / k, z / k];
    }
    strollPoint(o) {
      return [Math.cos(o.a) * (o.d ? 1.85 : 5.2), Math.sin(o.a) * (o.d ? 3.4 : 7.1)];
    }
    seek(o) {
      // freien Platz an irgendeinem Deko-Stück suchen
      const list = this.props
        .filter(p => this.activities[p.id])
        .flatMap(p => this.activities[p.id].at.map((_, i) => [p, i]))
        .filter(([p, i]) => !this.folk.some(q => q !== o && q.p === p && q.seat === i));
      if (!list.length) return false;
      // lieber zu einem Stück, an dem dieser Glibbi zuletzt nicht war
      const other = list.filter(([p]) => p.slot !== o.last),
        [p, i] = (other.length ? other : list)[Math.floor(Math.random() * (other.length || list.length))];
      Object.assign(o, { p, seat: i, last: p.slot, m: 'go', T: 0, did: 0, beat: 0 });
      return true;
    }
    leaveProp(o) {
      if (o.p) {
        o.p.boost = 1;
        o.p.r.rotation.z = 0;
        MoreActivities.tidy(o.p);
        if (!o.p.pop) o.p.r.scale.setScalar(0.92);
      }
      if (o.tool) {
        o.r.remove(o.tool);
        o.tool = null;
      }
      o.p = null;
      o.m = 'back';
      o.T = 0;
    }
    roam(o, i, dt) {
      const still = this.world.gfx.calm,
        [h, q] = still ? [0, 0] : Statues.jump((this.world.now * 1.5 + i * 0.37) % 1);
      let [x, z] = this.strollPoint(o);
      const v = {
        x,
        y: 0.33 + h * 0.34,
        z,
        ry: Math.sin(this.world.now * 0.7 + i) * 0.8,
        rx: 0,
        rz: 0,
        s: 1,
        q,
        shut: (this.world.now + i * 1.7) % 3.4 < 0.13
      };
      if (o.m === 'do') {
        const p = o.p,
          A = this.activities[p.id],
          [qx, qz] = this.seatOf(p, o.seat),
          sx = qx - p.x,
          sz = qz - p.z;
        o.T += dt;
        Object.assign(v, { x: p.x + sx, y: 0.33, z: p.z + sz, q: 0 });
        v.ry = Math.atan2(-sx, -sz);
        if (Math.abs(v.ry) > 1.9 && !A.turn) v.ry = Math.sign(v.ry) * 1.15; // Gesicht bleibt sichtbar
        if (A.tool && !o.tool) {
          o.tool = new T.Mesh(
            this.world.gfx.geo.mallow ||
              (this.world.gfx.geo.mallow = Shapes.merge([
                [new T.CylinderGeometry(0.05, 0.05, 1.2, 6).rotateX(1.25).translate(0.35, 0.02, 1.45), '#7a4a2a'],
                [Shapes.ball(0.35, 0.22, 2.02, 0.2, 0.2, 0.2, 8), '#fff3e4']
              ])),
            this.world.gfx.materials.all.lam
          );
          o.r.add(o.tool);
        }
        A.run(o, p, o.T, v, dt);
        if (o.T >= A.len) {
          o.x = v.x;
          o.z = v.z;
          this.leaveProp(o);
        }
      } else if (o.m === 'go' || o.m === 'back') {
        o.T += dt;
        if (o.m === 'go') [x, z] = this.seatOf(o.p, o.seat);
        let dx = x - o.x,
          dz = z - o.z;
        const d = Math.hypot(dx, dz) || 1;
        dx /= d;
        dz /= d;
        for (const [sx, sz] of [...World.SPOTS, ...this.props.filter(p => p !== o.p).map(p => [p.x, p.z])]) {
          const ax = o.x - sx,
            az = o.z - sz,
            r = Math.hypot(ax, az) || 0.01;
          if (r < 1.4 && d > 0.9 && o.T < 7) {
            const k = (1.4 - r) * 1.7;
            dx += (ax / r) * k - (az / r) * k * 0.8;
            dz += (az / r) * k + (ax / r) * k * 0.8;
          }
        } // um Bilder und Deko herum
        const l = Math.hypot(dx, dz) || 1,
          st = Math.min(d, dt * 1.9);
        o.x += (dx / l) * st;
        o.z += (dz / l) * st;
        const e = (o.x / 5.8) ** 2 + (o.z / 7.75) ** 2;
        if (e > 1) {
          o.x /= Math.sqrt(e);
          o.z /= Math.sqrt(e);
        }
        v.x = o.x;
        v.z = o.z;
        v.ry = Math.atan2(dx, dz);
        if (Math.abs(v.ry) > 2) v.ry = Math.sign(v.ry) * 2;
        if (d < 0.08) {
          if (o.m === 'go') {
            o.m = 'do';
            o.T = 0;
          } else {
            o.m = '';
            o.wait = 4 + Math.random() * 9;
          }
        } else if (o.T > 16) o.m === 'go' ? this.leaveProp(o) : ((o.m = ''), (o.wait = 6), (o.x = x), (o.z = z));
      } else if (!still) {
        o.a += o.v * dt;
        if ((o.wait = (o.wait ?? 2 + i * 2.5) - dt) <= 0 && !this.world.choose && !this.seek(o)) o.wait = 6;
      }
      if (o.poke > 0) {
        o.poke -= dt;
        v.y += Math.sin((Math.max(0, o.poke) / 0.5) * Math.PI) * 0.9;
      }
      o.x = v.x;
      o.z = v.z;
      o.h = v.y - 0.33;
      o.big = v.s;
      o.ry =
        (o.ry ?? v.ry) +
        Math.atan2(Math.sin(v.ry - (o.ry ?? v.ry)), Math.cos(v.ry - (o.ry ?? v.ry))) * Math.min(1, dt * 9);
      o.r.position.set(v.x, v.y, v.z);
      o.r.children[2].geometry = v.shut ? this.world.gfx.geo.fshut : this.world.gfx.geo.fok;
      o.r.rotation.set(v.rx, o.ry, v.rz);
      const k = 0.36 * v.s;
      o.r.scale.set(k * (1 - v.q * 0.7), k * (1 + v.q), k * (1 - v.q * 0.4));
    }
    live(dt) {
      const still = this.world.gfx.calm;
      for (const p of this.props) {
        if (p.sp && !still) p.sp.rotation[p.it.axis] += dt * p.it.speed * (p.boost || 1);
        if (p.bulb) {
          const off = this.unlit.has(this.key(p));
          p.bulb.visible = off;
          p.glow.visible = !off;
        }
        if (p.jolt > 0) {
          p.jolt = Math.max(0, p.jolt - dt);
          p.r.rotation.z = p.jolt < 0.45 ? Math.sin(p.jolt * 28) * p.jolt * 0.3 : 0;
        }
        if (p.pop > 0) {
          p.pop = Math.max(0, p.pop - dt);
          const t = 0.8 - p.pop;
          p.r.scale.setScalar(0.92 * (1 - Math.exp(-t * 7) * Math.cos(t * 17)));
        }
        if (still) continue;
        p.f = (p.f || 0) + dt;
        if (p.it.fx === 'water' && p.f > 0.07) {
          p.f = 0;
          const a = this.world.now * 7;
          this.puff(p.x, 1.1, p.z, '#bff0ff', Math.cos(a) * 0.7, 2, Math.sin(a) * 0.7, 9, 0.55, 0.09);
        }
        if (p.it.fx === 'fire' && p.f > 0.1) {
          p.f = 0;
          this.puff(
            p.x + Math.sin(this.world.now * 9) * 0.12,
            0.7,
            p.z,
            (this.world.now * 10) % 2 < 1 ? '#ffb02e' : '#ff6a1f',
            0,
            1.3,
            0,
            0,
            0.7,
            0.1
          );
        }
        if (p.it.fx === 'dark' && p.f > 0.06) {
          p.f = 0;
          const a = this.world.now * 5.3;
          this.puff(
            p.x + Math.cos(a) * 1.5,
            1.25 + Math.sin(a * 1.7) * 0.5,
            p.z + Math.sin(a) * 1.5,
            (this.world.now * 10) % 3 < 1 ? '#ffb02e' : (this.world.now * 10) % 3 < 2 ? '#a21df2' : '#ff3b1f',
            -Math.cos(a) * 2.4,
            0,
            -Math.sin(a) * 2.4,
            0,
            0.55,
            0.09
          );
        }
      }
      for (const o of this.pets) {
        const rest = Math.sin(this.world.now * 0.5 + o.a * 3) > 0.55;
        if (!still && !rest) o.a += o.v * dt;
        const rx = [5, 1.85, 3.9][o.k],
          rz = [6.6, 3.1, 5.6][o.k],
          x = Math.cos(o.a) * rx,
          z = Math.sin(o.a) * rz,
          dir = Math.sign(o.v),
          dx = -Math.sin(o.a) * rx * dir,
          dz = Math.cos(o.a) * rz * dir,
          want = rest ? 0 : Math.atan2(dx, dz);
        o.t =
          (o.t ?? want) +
          Math.atan2(Math.sin(want - (o.t ?? want)), Math.cos(want - (o.t ?? want))) * Math.min(1, dt * 5);
        const h =
          still || rest
            ? 0
            : o.it.hop
              ? Statues.jump((this.world.now * 1.7) % 1)[0] * 0.4
              : Math.abs(Math.sin(this.world.now * (o.it.slow ? 4 : 9) + o.a)) * 0.06;
        o.x = x;
        o.z = z;
        o.h = o.it.fly ? 1 : h;
        o.r.position.set(x, 0.06 + h + (o.it.fly ? 0.9 + Math.sin(this.world.now * 3) * 0.15 : 0), z);
        o.r.rotation.set(0, o.t, still || rest ? 0 : Math.sin(this.world.now * (o.it.slow ? 4 : 9) + o.a) * 0.05);
        if (o.poke > 0) {
          o.poke -= dt;
          o.r.position.y += Math.sin((Math.max(0, o.poke) / 0.5) * Math.PI) * 0.8;
        }
      }
      if (this.world.choose)
        this.marks.forEach((m, i) => {
          m.visible = true;
          m.scale.setScalar(1 + Math.sin(this.world.now * 5 + i) * 0.09);
        });
    }
    switchLamp(slot) {
      const p = this.props.find(o => o.slot === slot);
      if (p) this.toggleLamp(p);
    }
    settle(slot) {
      const p = this.props.find(o => o.slot === slot);
      if (p) {
        p.pop = 0.8;
        this.world.burst(p, 24);
      }
    }
    showWishes(o) {
      this.wishes = o;
    }
  }
  return Residents;
})();

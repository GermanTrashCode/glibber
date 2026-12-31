// Das Portal auf dem Band: ein Loch hinten rechts, eins hinten links. Es schimmert erst durch und zeigt,
// nach wie vielen Fahrten es aufgeht. Wer dann kommt, taucht rechts ein und links wieder auf.
const Portal = (() => {
  const T = THREE;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  class Portal extends GfxPart {
    static FAINT = [1, 0.62, 0.34]; // wie deutlich man es sieht, wenn noch 0, 1 oder mehr vorbeifahren

    constructor(gfx) {
      super(gfx);
      this.holes = [];
      this.count = null;
      this.shine = 0; // 0 unsichtbar, 1 offen
      this.radius = 1;
      this.bump = 0; // die Zahl springt kurz, wenn sie sich ändert
      this.until = -1;
      this.marks = []; // Wirbel unter allen, die hineinspringen
    }
    // Wirbel, einmal gezeichnet und danach nur gedreht
    get swirl() {
      return Materials.texture(256, 256, (x, w) => {
        const c = w / 2,
          glow = x.createRadialGradient(c, c, 0, c, c, c);
        glow.addColorStop(0, '#12042e');
        glow.addColorStop(0.45, '#3a1192');
        glow.addColorStop(0.8, '#8a3cff');
        glow.addColorStop(1, '#5ff0ff');
        x.fillStyle = glow;
        x.beginPath();
        x.arc(c, c, c - 2, 0, 7);
        x.fill();
        x.lineCap = 'round';
        for (let arm = 0; arm < 4; arm++)
          for (let k = 0; k < 26; k++) {
            const a = (arm * Math.PI) / 2 + k * 0.13,
              r = c * (0.16 + k * 0.029);
            x.strokeStyle = `rgba(214,170,255,${0.1 + k * 0.022})`;
            x.lineWidth = 3 + k * 0.42;
            x.beginPath();
            x.arc(c, c, r, a, a + 0.16);
            x.stroke();
          }
      });
    }
    build() {
      const { gfx } = this,
        { track, geo } = gfx,
        flat = map => new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false });
      this.radius = track.m * gfx.cell * 0.62;
      geo.hole ??= new T.CircleGeometry(1, 40).rotateX(-Math.PI / 2);
      geo.holeRim ??= new T.TorusGeometry(1, 0.1, 10, 40).rotateX(Math.PI / 2);
      gfx.materials.all.swirl ??= flat(this.swirl);
      gfx.materials.all.jumper ??= flat(gfx.materials.all.swirl.map);
      gfx.materials.all.holeRim ??= new T.MeshBasicMaterial({ color: '#c58bff', transparent: true });
      this.holes = [track.door, track.exit].map(at => {
        const [x, z] = gfx.beltPoint(at),
          disc = new T.Mesh(geo.hole, gfx.materials.all.swirl),
          rim = new T.Mesh(geo.holeRim, gfx.materials.all.holeRim),
          group = new T.Group();
        group.position.set(x, Gfx.BELT_HEIGHT + 0.03, z);
        group.add(disc, rim);
        gfx.stage.add(group);
        return { at, x, z, disc, group };
      });
      this.count = new T.Mesh(new T.PlaneGeometry(2.1, 1.4).rotateX(-Gfx.UP), gfx.materials.label('2'));
      this.count.position.set(this.holes[0].x, Gfx.BELT_HEIGHT + 0.55, this.holes[0].z);
      this.count.renderOrder = 4;
      gfx.stage.add(this.count);
      this.shine = 0;
      this.until = -1;
      this.marks = [];
      this.step(0);
    }
    get level() {
      return this.gfx.level;
    }
    step(dt) {
      const { level, gfx } = this,
        until = level.portalSign,
        want = until < 0 ? 0 : Portal.FAINT[Math.min(2, until)];
      this.shine += (want - this.shine) * (1 - Math.exp(-dt * 7));
      if (until !== this.until) {
        this.until = until;
        this.bump = 0.35;
        if (until > 0) this.count.material = gfx.materials.label(String(until));
      }
      this.bump = Math.max(0, this.bump - dt);
      const seen = this.shine > 0.02,
        open = this.shine > 0.85,
        pulse = calm ? 0 : Math.sin(gfx.now * (open ? 5 : 2.4)) * (open ? 0.03 : 0.05);
      gfx.materials.all.swirl.opacity = Math.min(1, this.shine + pulse);
      gfx.materials.all.holeRim.opacity = open ? 1 : this.shine * 0.55;
      for (const { group, disc } of this.holes) {
        group.visible = seen;
        group.scale.setScalar(this.radius * (0.72 + this.shine * 0.28 + (open ? pulse : 0)));
        if (!calm) disc.rotation.y -= dt * (0.5 + this.shine * 2.4);
      }
      this.count.visible = until > 0;
      this.count.scale.setScalar(1 + this.bump * 1.6);
      this.mark(dt);
    }
    mark(dt) {
      const { gfx, marks } = this,
        list = this.level.jumpers;
      while (marks.length < list.length) {
        const m = new T.Mesh(gfx.geo.hole, gfx.materials.all.jumper);
        gfx.stage.add(m);
        marks.push(m);
      }
      marks.forEach((m, k) => {
        m.visible = k < list.length;
        if (!m.visible) return;
        const v = gfx.dolls.view(list[k]);
        m.position.set(v.x, v.y + 0.06, v.z);
        m.scale.setScalar(v.s * 1.5);
        if (!calm) m.rotation.y -= dt * 2.4;
      });
    }
    // Liegt an der Stelle p gerade ein Loch? Dort malt das Band keine Pfeile
    covers(p) {
      return this.shine > 0.1 && this.holes.some(o => Math.abs(o.at - p) * this.gfx.cell < this.radius * 1.15);
    }
    // Eintauchen, Auftauchen und Drüberhüpfen: ändert Größe und Höhe der Figur v von j auf dem Band
    pose(j, v) {
      const { door, exit } = this.gfx.track,
        reach = this.radius / this.gfx.cell;
      if (j.port && j.p > door - reach) {
        const k = Math.max(0, (door - j.p) / reach);
        v.s *= Math.max(0.001, k);
        v.y -= (1 - k) * 0.5;
      } else if (v.rising) {
        const k = Math.min(1, (j.p - exit) / reach);
        v.s *= Math.max(0.001, k);
        v.y += Math.sin(k * Math.PI) * 0.9;
        if (k >= 1 || k < 0) v.rising = false;
      } else if (!j.port && this.shine > 0.7)
        for (const { at } of this.holes) {
          const k = 1 - Math.abs(j.p - at) / (reach * 1.5);
          if (k > 0) v.y += Math.sin((k * Math.PI) / 2) * 1.1;
        }
    }
    // how: 'in' oder 'out'
    jump(j, how) {
      const hole = this.holes[how === 'in' ? 0 : 1];
      if (how === 'out') this.gfx.dolls.view(j).rising = true;
      this.gfx.effects.list.push({ type: 'ring', x: hole.x, y: 0.8, z: hole.z, big: 1.6, t: 0, len: 0.45 });
      this.gfx.effects.list.push({ type: 'puff', x: hole.x, y: 0.5, z: hole.z, t: 0, len: 0.5 });
    }
    // Wo das Loch auf dem Bildschirm liegt, für die Erklärung
    get box() {
      const { x, z } = this.holes[0],
        [px, py] = this.gfx.project(x, Gfx.BELT_HEIGHT, z),
        r = this.gfx.project(x + this.radius * 1.3, Gfx.BELT_HEIGHT, z)[0] - px;
      return [px - r, py - r, r * 2, r * 2];
    }
  }
  return Portal;
})();

// Standbilder: Vorschau für den Shop und Porträts für Titel und Karten.
const Studio = (() => {
  const T = THREE;
  class Studio extends GfxPart {
    constructor(gfx) {
      super(gfx);
      this.thumbs = {};
    }
    // kleine Vorschau für den Shop, einmal gezeichnet und dann gemerkt
    thumb(kind, id, cv) {
      const key = kind + id,
        x = cv.getContext('2d'),
        n = 200;
      let pic = this.thumbs[key];
      if (!pic) {
        const s = new T.Scene();
        s.environment = this.gfx.materials.env;
        s.add(new T.HemisphereLight('#fff', '#8d7f86', 1.5));
        const l = new T.DirectionalLight('#fff4e2', 2);
        l.position.set(-4, 7, 7);
        s.add(l);
        const g = new T.Group(),
          it = Items.geo(kind, id);
        s.add(g);
        if (kind === 'hat')
          g.add(
            new T.Mesh(this.gfx.geo.body, this.gfx.materials.gummy('g')),
            new T.Mesh(this.gfx.geo.bodyHull, this.gfx.materials.all.ink),
            new T.Mesh(this.gfx.geo.fok, this.gfx.materials.all.face)
          );
        g.add(new T.Mesh(it.body, this.gfx.materials.all.face));
        if (it.spin) {
          const m = new T.Mesh(it.spin, this.gfx.materials.all.face);
          m.position.set(...it.at);
          if (!it.glow) g.add(m);
        }
        if (kind === 'boss') g.add(new T.Mesh(it.hull, this.gfx.materials.all.ink));
        g.rotation.y = kind === 'pet' ? 0.55 : kind === 'hat' || kind === 'boss' ? -0.25 : -0.35;
        const b = new T.Box3().setFromObject(g),
          c = b.getCenter(new T.Vector3()),
          r = (b.getSize(new T.Vector3()).length() / 2) * (kind === 'boss' ? 0.8 : 1),
          cam2 = new T.PerspectiveCamera(20, 1, 0.1, 80);
        cam2.position.set(0, c.y + r * 1.5, r * 5.1).add(new T.Vector3(c.x, 0, c.z));
        cam2.lookAt(c);
        this.gfx.renderer.setPixelRatio(1);
        this.gfx.renderer.setSize(n, n, false);
        this.gfx.renderer.setClearColor(0, 0);
        this.gfx.renderer.render(s, cam2);
        pic = this.thumbs[key] = document.createElement('canvas');
        pic.width = pic.height = n;
        pic.getContext('2d').drawImage(this.gfx.renderer.domElement, 0, 0);
      }
      x.clearRect(0, 0, cv.width, cv.height);
      x.drawImage(pic, 0, 0, cv.width, cv.height);
    }
    portrait(cv, solo) {
      // Titelfiguren einmal rendern und als Bild übernehmen
      const s = new T.Scene();
      s.environment = this.gfx.materials.env;
      s.add(new T.HemisphereLight('#fff', '#8d7f86', 1.3));
      const l = new T.DirectionalLight('#fff4e2', 2.1);
      l.position.set(-4, 8, 7);
      s.add(l);
      const c = new T.PerspectiveCamera(22, cv.width / cv.height, 0.1, 60);
      c.position.set(0, 1.2, solo ? 9 : 12.5);
      c.lookAt(0, 0.14, 0);
      const add = (c, f, x, y, z, k, ry, rz) => {
        const g = new T.Group();
        g.add(
          new T.Mesh(c === '*' ? this.gfx.geo.rain : this.gfx.geo.body, this.gfx.materials.gummy(c)),
          new T.Mesh(this.gfx.geo.bodyHull, this.gfx.materials.all.ink),
          new T.Mesh(this.gfx.geo[f], this.gfx.materials.all.face)
        );
        if (this.gfx.dolls.hat) g.add(new T.Mesh(this.gfx.dolls.hat, this.gfx.materials.all.face));
        g.position.set(x, y, z);
        g.scale.setScalar(k);
        g.rotation.set(0.05, ry, rz);
        s.add(g);
      };
      if (solo) add(solo, 'fshut', 0, -0.05, 0, 1.15, -0.3, 0.14);
      else {
        add('g', 'fok', -3.1, -0.45, 0, 1.05, 0.35, 0.1);
        add('r', 'fspit', 0, 0, 0.8, 1.35, 0, -0.05);
        add('y', 'fshut', 3.1, -0.45, 0, 1.05, -0.35, -0.1);
        for (const [m, k] of [
          [this.gfx.materials.gummy('r'), 1.2],
          [this.gfx.materials.all.ink, 1.75]
        ]) {
          const tb = new T.Mesh(this.gfx.geo.tube, m);
          tb.position.set(1, -0.4, -0.1);
          tb.rotation.z = -1.57;
          tb.scale.set(k, 1.6, k);
          s.add(tb);
        }
      }
      this.gfx.renderer.setPixelRatio(1);
      this.gfx.renderer.setSize(cv.width, cv.height, false);
      this.gfx.renderer.setClearColor(0, 0);
      this.gfx.renderer.render(s, c);
      const x = cv.getContext('2d');
      x.clearRect(0, 0, cv.width, cv.height);
      x.drawImage(this.gfx.renderer.domElement, 0, 0);
    }
  }
  return Studio;
})();

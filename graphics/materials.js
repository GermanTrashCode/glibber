// Farben, Oberflächen und Beschriftungen. Jedes Material entsteht einmal und wird danach wiederverwendet.
const Materials = (() => {
  const T = THREE;
  const PAL = Picture.COLORS;
  const col = h => new T.Color(h);
  class Materials {
    constructor() {
      // ---------- Material ----------
      this.env = null;
      this.all = {};
      this.labels = {};
      this.crackMat = {};
      this.heartTex = {};
      this.drawings = {
        lock: () =>
          Materials.texture(256, 256, (x, w) => {
            x.fillStyle = '#12182e88';
            x.fillRect(0, 0, w, w);
            for (let i = 0; i < 5; i++) {
              const a = 8 + i * 54;
              x.fillStyle = '#12151f';
              x.fillRect(a, 0, 24, w);
              x.fillStyle = '#c3cede';
              x.fillRect(a + 5, 0, 14, w);
              x.fillStyle = '#ffffff';
              x.fillRect(a + 7, 0, 4, w);
            }
          }),
        net: () =>
          Materials.texture(256, 256, (x, w) => {
            x.fillStyle = '#3a200c33';
            x.fillRect(0, 0, w, w);
            for (const [lw, c] of [
              [21, '#2b1608'],
              [12, '#f0c27a'],
              [4, '#fff0cf']
            ]) {
              x.lineWidth = lw;
              x.strokeStyle = c;
              x.beginPath();
              for (let i = -4; i <= 8; i++) {
                x.moveTo(i * 64, 0);
                x.lineTo(i * 64 + 256, 256);
                x.moveTo(i * 64, 0);
                x.lineTo(i * 64 - 256, 256);
              }
              x.stroke();
            }
          }),
        pad: () =>
          Materials.texture(192, 192, x => {
            x.lineJoin = 'round';
            for (const [lw, c] of [
              [38, '#2b1a05'],
              [18, '#dfe6f0']
            ]) {
              x.lineWidth = lw;
              x.strokeStyle = c;
              x.beginPath();
              x.arc(96, 74, 36, Math.PI, 0);
              x.moveTo(60, 74);
              x.lineTo(60, 100);
              x.moveTo(132, 74);
              x.lineTo(132, 100);
              x.stroke();
            }
            x.fillStyle = '#ffc21a';
            x.strokeStyle = '#2b1a05';
            x.lineWidth = 11;
            x.beginPath();
            x.roundRect(36, 84, 120, 92, 20);
            x.fill();
            x.stroke();
            x.fillStyle = '#2b1a05';
            x.beginPath();
            x.arc(96, 122, 14, 0, 7);
            x.fill();
            x.fillRect(89, 124, 14, 30);
          }),
        key: () =>
          Materials.texture(192, 192, x => {
            x.lineCap = x.lineJoin = 'round';
            for (const [lw, c] of [
              [46, '#2b1a05'],
              [22, '#ffd426']
            ]) {
              x.lineWidth = lw;
              x.strokeStyle = c;
              x.beginPath();
              x.arc(96, 54, 27, 0, 7);
              x.moveTo(96, 84);
              x.lineTo(96, 164);
              x.moveTo(96, 160);
              x.lineTo(128, 160);
              x.moveTo(96, 128);
              x.lineTo(122, 128);
              x.stroke();
            }
          })
      };
    }
    plain(c, o = {}) {
      return new T.MeshStandardMaterial({ color: c, roughness: 0.55, envMapIntensity: 0.6, ...o });
    }
    gummy(c) {
      if (c === '*')
        return (
          this.all.rainbow ||
          (this.all.rainbow = new T.MeshPhysicalMaterial({
            vertexColors: true,
            roughness: 0.18,
            clearcoat: 1,
            clearcoatRoughness: 0.1,
            emissive: '#ffffff',
            emissiveIntensity: 0.1,
            envMapIntensity: 0.6
          }))
        );
      if (this.all[c]) return this.all[c];
      const base = col(PAL[c]);
      return (this.all[c] = new T.MeshPhysicalMaterial({
        color: base,
        roughness: 0.2,
        clearcoat: 1,
        clearcoatRoughness: 0.12,
        emissive: base,
        emissiveIntensity: c === 'w' ? 0.12 : 0.3,
        envMapIntensity: c === 'n' ? 0.9 : 0.5
      }));
    }
    static texture(w, h, draw) {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      draw(c.getContext('2d'), w, h);
      const t = new T.CanvasTexture(c);
      t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    }
    static DONE = 'fertig'; // Beschriftung für leer geschossene Verbundene
    static tick(x, w, h) {
      x.lineCap = x.lineJoin = 'round';
      for (const [width, color] of [
        [52, '#231a2b'],
        [28, '#5dff4a']
      ]) {
        x.lineWidth = width;
        x.strokeStyle = color;
        x.beginPath();
        x.moveTo(w * 0.33, h * 0.52);
        x.lineTo(w * 0.45, h * 0.72);
        x.lineTo(w * 0.68, h * 0.3);
        x.stroke();
      }
    }
    // Zahl oder Zeichen auf dem Bauch
    label(txt, dim, ink) {
      const k = txt + (dim ? '~' : '') + (ink || '');
      if (this.labels[k]) return this.labels[k];
      const map = Materials.texture(192, 128, (x, w, h) => {
        if (txt === Materials.DONE) return Materials.tick(x, w, h);
        x.font = '104px "Lilita One","Arial Rounded MT Bold",system-ui';
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        x.lineJoin = 'round';
        if (!ink) {
          x.lineWidth = 26;
          x.strokeStyle = '#231a2b';
          x.strokeText(txt, w / 2, h / 2 + 4);
        }
        x.fillStyle = ink || '#fff';
        x.fillText(txt, w / 2, h / 2 + 4);
      });
      return (this.labels[k] = new T.MeshBasicMaterial({
        map,
        transparent: true,
        opacity: dim ? 0.5 : 1,
        depthWrite: false
      }));
    }
    cracks(stage) {
      if (this.crackMat[stage]) return this.crackMat[stage];
      const R = new Rng(5);
      const map = Materials.texture(256, 256, (x, w) => {
        x.lineCap = 'round';
        for (let i = 0; i < stage * 3; i++) {
          let a = R.next() * 6.3,
            px = w / 2,
            py = w / 2;
          x.lineWidth = 7;
          x.strokeStyle = '#ffffff';
          x.beginPath();
          x.moveTo(px, py);
          for (let k = 0; k < 4; k++) {
            a += (R.next() - 0.5) * 1.2;
            px += Math.cos(a) * 30;
            py += Math.sin(a) * 30;
            x.lineTo(px, py);
          }
          x.stroke();
        }
      });
      return (this.crackMat[stage] = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }));
    }
    hearts(n, m = Boss.HEARTS) {
      const key = n + '/' + m;
      return (
        this.heartTex[key] ||
        (this.heartTex[key] = new T.MeshBasicMaterial({
          transparent: true,
          depthWrite: false,
          map: Materials.texture(384, 96, x => {
            x.lineJoin = 'round';
            const wide = Math.min(60, 350 / m);
            for (let i = 0; i < m; i++) {
              const c = 192 + (i - (m - 1) / 2) * wide;
              x.beginPath();
              x.moveTo(c, 76);
              x.bezierCurveTo(c - wide * 0.73, 46, c - wide * 0.4, 14, c, 36);
              x.bezierCurveTo(c + wide * 0.4, 14, c + wide * 0.73, 46, c, 76);
              x.lineWidth = 12;
              x.strokeStyle = '#231a2b';
              x.stroke();
              x.fillStyle = i < n ? '#ff3b55' : '#6d6480';
              x.fill();
            }
          })
        }))
      );
    }
    sticker(k) {
      return (
        this.all['a-' + k] ||
        (this.all['a-' + k] = new T.MeshBasicMaterial({
          map: this.drawings[k](),
          transparent: true,
          depthWrite: false
        }))
      );
    }
    forgetLabels() {
      for (const k in this.labels) {
        this.labels[k].map.dispose();
        delete this.labels[k];
      }
    }
  }
  return Materials;
})();

// Eigene Bilder: Foto aussuchen und zuschneiden, Level bauen lassen, spielen, behalten und als Link verschicken.
// Das Foto selbst verlässt das Gerät nie und wird nicht gespeichert, nur das grobe Blockbild.
class Photos extends Part {
  static KEEP = 12; // so viele Bilder passen in die Sammlung
  static SEARCH = 9; // so viele Sekunden sucht der Testspieler höchstens
  static PAY = { coins: 30, ep: 15 }; // einmal am Tag
  static URL = 'https://claude.ai/artifact/GxGBbG8hJtf8YY9kJMDFdb';
  static KIND_NAMES = { easy: 'Leicht', medium: 'Mittel', hard: 'Schwer' };

  constructor(game) {
    super(game);
    this.image = null; // geladenes Foto
    this.cells = []; // Blockbild des gewählten Ausschnitts
    this.view = null; // Ausschnitt { x, y: Mitte 0..1, zoom, colors, kind }
    this.token = 0; // zählt hoch, sobald eine laufende Suche nicht mehr gebraucht wird
    addEventListener('hashchange', () => this.receiveLink());
  }

  // ---------- Sammlung ----------
  get list() {
    return this.save.photos.map(o => ({ ...o, photo: Photo.parse(o.code) })).filter(o => o.photo);
  }
  card() {
    this.token++;
    this.image = null;
    const { list } = this;
    this.screen.card(
      `<h2>${tr('Eigene Bilder')}</h2>${
        list.length
          ? `<div class="album mine">${list.map((o, i) => `<button data-p="${i}"><canvas width="220" height="220"></canvas>${tr(o.won ? 'Geschafft' : 'Neu')}</button>`).join('')}</div>`
          : `<p>${tr('Mach aus einem Foto dein eigenes Level. Das Foto bleibt auf deinem Gerät, das Spiel merkt sich nur die Blöcke.')}</p>`
      }<label class="big pick" id="mPick">${tr('Foto aussuchen')}<input type="file" accept="image/*" id="mFile"></label><button class="big alt" id="mPaste">${tr('Link einfügen')}</button><button class="big alt" id="mOk">${tr('Zurück')}</button>`,
      { mPaste: () => this.pasteCard(), mOk: () => this.screen.closeModal() }
    );
    const m = this.$('modal');
    m.querySelectorAll('[data-p]').forEach((b, i) => {
      Painter.picture(b.firstElementChild, list[i].photo.cells, Photo.SIZE);
      b.onclick = () => this.playCard(list[i].photo);
    });
    this.$('mFile').onchange = e => e.target.files[0] && this.load(e.target.files[0]);
  }
  remember(photo, won = false) {
    const { code } = photo,
      { photos } = this.save,
      old = photos.find(o => o.code === code);
    if (old) old.won ||= won ? 1 : 0;
    else {
      photos.unshift({ code, won: won ? 1 : 0 });
      photos.length = Math.min(photos.length, Photos.KEEP);
    }
    this.progress.store();
  }

  // ---------- Zuschneiden ----------
  async load(file) {
    const image = new Image(),
      url = URL.createObjectURL(file);
    image.src = url;
    try {
      await image.decode();
    } catch {
      this.sfx.no();
      return this.screen.tip(tr('Dieses Bild lässt sich nicht öffnen.'), 3);
    } finally {
      URL.revokeObjectURL(url);
    }
    this.image = image;
    this.view = { x: 0.5, y: 0.5, zoom: 1, colors: 5, kind: 'medium' };
    this.editCard();
  }
  editCard() {
    const { view } = this;
    this.screen.card(
      `<h2>${tr('Dein Ausschnitt')}</h2><canvas id="phShow" class="drag" width="440" height="440"></canvas><p class="note">${tr('Zieh das Bild an die richtige Stelle.')}</p><label class="slide">${tr('Größe')}<input type="range" id="phZoom" min="1" max="5" step="0.05" value="${view.zoom}"></label><label class="slide">${tr('Farben')}<input type="range" id="phColors" min="3" max="${Photo.MAX_COLORS}" step="1" value="${view.colors}"></label><div class="tog pickone" id="phKind">${Photo.KINDS.map(k => `<button data-kind="${k}" aria-pressed="${k === view.kind}">${tr(Photos.KIND_NAMES[k])}</button>`).join('')}</div><button class="big" id="mBuild">${tr('Level bauen')}</button><button class="big alt" id="mBack">${tr('Zurück')}</button>`,
      { mBuild: () => this.build(), mBack: () => this.card() }
    );
    this.$('phZoom').oninput = e => this.change({ zoom: +e.target.value });
    this.$('phColors').oninput = e => this.change({ colors: +e.target.value });
    this.$('phKind').onclick = e => {
      const { kind } = e.target.dataset;
      if (!kind) return;
      view.kind = kind;
      for (const b of this.$('phKind').children) b.setAttribute('aria-pressed', b === e.target);
      this.sfx.pop();
    };
    const show = this.$('phShow');
    let last = null;
    show.onpointerdown = e => {
      last = [e.clientX, e.clientY];
      show.setPointerCapture?.(e.pointerId);
    };
    show.onpointerup = show.onpointercancel = () => (last = null);
    show.onpointermove = e => {
      if (!last) return;
      const { side } = this.crop(),
        step = side / show.clientWidth;
      this.change({
        x: view.x - ((e.clientX - last[0]) * step) / this.image.naturalWidth,
        y: view.y - ((e.clientY - last[1]) * step) / this.image.naturalHeight
      });
      last = [e.clientX, e.clientY];
    };
    this.change({});
  }
  // Quadrat im Foto, das gerade zu sehen ist
  crop() {
    const { naturalWidth: w, naturalHeight: h } = this.image,
      side = Math.min(w, h) / this.view.zoom;
    return { left: this.view.x * w - side / 2, top: this.view.y * h - side / 2, side };
  }
  change(values) {
    const { view, image } = this;
    Object.assign(view, values);
    // Der Ausschnitt bleibt immer ganz im Foto
    const { side } = this.crop(),
      keep = (v, size) => Math.max(side / 2 / size, Math.min(1 - side / 2 / size, v));
    view.x = keep(view.x, image.naturalWidth);
    view.y = keep(view.y, image.naturalHeight);
    this.cells = Photo.cellsFrom(this.pixels(), view.colors);
    Painter.picture(this.$('phShow'), this.cells, Photo.SIZE);
  }
  // Mittlere Farbe je Block
  pixels() {
    const { left, top, side } = this.crop(),
      S = Photo.SIZE,
      fine = 6,
      canvas = document.createElement('canvas');
    canvas.width = canvas.height = S * fine;
    const x = canvas.getContext('2d', { willReadFrequently: true });
    x.fillStyle = '#fff'; // durchsichtige Stellen werden weiß
    x.fillRect(0, 0, S * fine, S * fine);
    x.imageSmoothingQuality = 'high';
    x.drawImage(this.image, left, top, side, side, 0, 0, S * fine, S * fine);
    const { data } = x.getImageData(0, 0, S * fine, S * fine),
      sum = Array.from({ length: S * S }, () => [0, 0, 0]);
    for (let i = 0; i < data.length; i += 4) {
      const p = i / 4,
        at = Math.floor(p / (S * fine * fine)) * S + Math.floor((p % (S * fine)) / fine);
      for (let k = 0; k < 3; k++) sum[at][k] += data[i + k] / (fine * fine);
    }
    return sum;
  }

  // ---------- Bauen ----------
  async build() {
    const mine = ++this.token,
      tuner = new PhotoTuner(new Photo(this.cells, this.view.kind)),
      begin = performance.now();
    this.screen.card(
      `<h2>${tr('Einen Moment')}</h2><canvas id="phShow" width="440" height="440"></canvas><p>${tr('Mein Testspieler sucht eine Schlange, die aufgeht.')}<span class="bar"><i id="phBar" style="width:0"></i></span></p><button class="big alt" id="mStop">${tr('Abbrechen')}</button>`,
      { mStop: () => this.stop() }
    );
    Painter.picture(this.$('phShow'), this.cells, Photo.SIZE);
    // Ohne Fund sucht er weiter, bis es einen beweisbar schaffbaren Vorschlag gibt, höchstens dreimal so lange
    for (let share = 0; share < 1 || (!tuner.best && share < 3);) {
      if (tuner.step()) break;
      await new Promise(ok => setTimeout(ok));
      if (mine !== this.token) return;
      share = (performance.now() - begin) / 1000 / Photos.SEARCH;
      this.$('phBar').style.width = `${Math.min(1, share) * 100}%`;
    }
    if (!tuner.best) {
      this.editCard();
      this.sfx.no();
      return this.screen.tip(tr('Dafür fand sich keine Lösung. Nimm weniger Farben oder einen anderen Ausschnitt.'), 5);
    }
    this.image = null;
    this.remember(tuner.best.photo);
    this.sfx.win();
    this.playCard(tuner.best.photo, tr('Fertig!'));
  }
  stop() {
    this.token++;
    this.editCard();
  }

  // ---------- Spielen und teilen ----------
  playCard(photo, title = tr('Eigenes Bild')) {
    const { code } = photo,
      goes = this.save.photoRun?.photo === code;
    this.screen.card(
      `<h2>${title}</h2><canvas id="phShow" width="440" height="440"></canvas><p class="note">${tr('Schwierigkeit: {kind}', { kind: tr(Photos.KIND_NAMES[photo.kind]) })}</p><button class="big" id="mGo">${tr(goes ? 'Weiterspielen' : 'Spielen')}</button><button class="big alt" id="mShare">${tr('Link kopieren')}</button><button class="big alt bad" id="mDrop">${tr('Löschen')}</button><button class="big alt" id="mOk">${tr('Zurück')}</button>`,
      {
        mGo: () => {
          this.remember(photo);
          this.screen.closeModal();
          this.home.go(photo);
        },
        mShare: () => this.share(photo),
        mDrop: () => {
          this.save.photos = this.save.photos.filter(o => o.code !== code);
          if (goes) this.save.photoRun = null;
          if (this.level?.photo === code) this.game.level = null;
          this.progress.store();
          this.card();
        },
        mOk: () => this.card()
      }
    );
    Painter.picture(this.$('phShow'), photo.cells, Photo.SIZE);
  }
  async share(photo) {
    const link = `${Backup.address}#bild-${photo.code}`;
    try {
      await navigator.clipboard.writeText(link);
      this.sfx.hit(2);
      this.screen.tip(tr('Kopiert! Schick den Link an deine Freunde.'), 4);
    } catch {
      this.screen.linkCard(link, () => this.playCard(photo));
    }
  }
  pasteCard() {
    this.screen.card(
      `<h2>${tr('Link einfügen')}</h2><p>${tr('Hast du ein Bild bekommen? Füge hier den Link ein.')}</p><textarea id="phLink" rows="4" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="${tr('Link einfügen')}"></textarea><button class="big" id="mGo">${tr('Öffnen')}</button><button class="big alt" id="mOk">${tr('Zurück')}</button>`,
      { mGo: () => this.receive(this.$('phLink').value), mOk: () => this.card() }
    );
  }
  // Text kommt von außen: Er wird nur entschlüsselt, nie angezeigt
  receive(text) {
    const photo = Photo.parse(text.replace(/\s/g, ''));
    if (photo && Level.ofPhoto(photo)) return this.playCard(photo, tr('Ein Bild für dich!'));
    this.sfx.no();
    this.screen.tip(tr('Dieser Link enthält kein Bild. Ist er vollständig?'), 4);
  }
  // Das Spiel wurde über einen geteilten Link geöffnet
  receiveLink() {
    if (location.hash.startsWith('#bild-') && this.main.on) this.receive(location.hash);
  }

  // ---------- Belohnung ----------
  reward(level) {
    const { save } = this,
      today = LevelPlan.today(),
      paid = save.photoDay === today;
    save.photoDay = today;
    this.remember(Photo.parse(level.photo), true);
    return paid ? { got: 0, ep: 0 } : { got: Photos.PAY.coins, ep: Photos.PAY.ep };
  }
  wonCard({ got, ep }, photo) {
    this.main.show();
    this.screen.card(
      `<h2>${tr('Geschafft!')}</h2><canvas id="phShow" width="440" height="440"></canvas>${got ? `<p><b class="lil left"><span class="c">+${got}</span> +${ep} ${tr('EP')}</b></p>` : ''}<button class="big" id="mShare">${tr('Link kopieren')}</button><button class="big alt" id="mOk">${tr('Eigene Bilder')}</button>`,
      { mShare: () => this.share(photo), mOk: () => this.card() }
    );
    Painter.picture(this.$('phShow'), photo.cells, Photo.SIZE);
    this.screen.coins();
  }
}

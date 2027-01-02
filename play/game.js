// Das Spiel: baut alle Teile auf, verbindet sie und gibt den Takt vor.
class Game {
  constructor() {
    this.manual = false; // Tests treiben die Zeit selbst an
    this.last = 0;
    this.level = null;
    this.season = new Season();
    this.progress = new Progress(this);
    this.music = new Music();
    this.sound = new Sound(this);
    this.sfx = new Sfx(this);
    this.screen = new Screen(this);
    this.build3D();
    this.coach = new Coach(this);
    this.wishes = new Wishes(this);
    this.match = new Match(this);
    this.boosters = new Boosters(this);
    this.rainbow = new Rainbow(this);
    this.companions = new Companions(this);
    this.lessons = new Lessons(this);
    this.daily = new Daily(this);
    this.ride = new Ride(this);
    this.photos = new Photos(this);
    this.ranking = new Ranking(this);
    this.move = new Move(this);
    this.backup = new Backup(this);
    this.seasons = new Seasons(this);
    this.shop = new Shop(this);
    this.unlocks = new Unlocks(this);
    this.menu = new Menu(this);
    this.home = new Home(this);
    this.main = new MainMenu(this);
    this.quality = new Quality(this);
    this.input = new Input(this);
  }
  get save() {
    return this.progress.current;
  }
  $(id) {
    return document.getElementById(id);
  }
  build3D() {
    try {
      this.gfx = new Gfx(this.screen.stage);
      this.world = new World(this.gfx);
      this.chest = new Chest(this);
    } catch (e) {
      this.screen.card(
        `<h2>${tr('Kein 3D')}</h2><p>${tr('Dieses Gerät oder dieser Browser stellt gerade keine 3D-Grafik bereit. Lade die Seite neu oder öffne sie in Safari.')}</p>`
      );
      throw e;
    }
  }
  run() {
    this.shop.wear();
    this.warmUp();
    this.main.show();
    this.photos.receiveLink();
    this.backup.receiveLink();
    this.progress.recover().then(() => this.move.arrive());
    this.screen.layout();
    this.world.render(0);
    this.music.prepare();
    document.fonts?.load('96px "Lilita One"').then(
      () => this.gfx.materials.forgetLabels(),
      () => {} // ohne eigene Schrift geht es mit der des Systems weiter
    );
    this.$('fps').hidden = !this.save.fps;
    addEventListener('pagehide', () => this.progress.store());
    document.addEventListener('visibilitychange', () => this.visibility());
    new ResizeObserver(() => this.resize()).observe(this.$('app'));
    requestAnimationFrame(t => this.loop(t));
  }
  visibility() {
    if (document.hidden) {
      this.progress.store();
      this.menu.pauseCard();
      this.sound.pause();
    } else {
      this.progress.refresh();
      if (this.sound.context) this.sound.revive();
    }
  }
  resize() {
    this.screen.layout();
    const { stage } = this.screen;
    if (this.unlocks.running) this.chest.size(stage.clientWidth, stage.clientHeight);
  }

  // ---------- Takt ----------
  frame(dt, dry) {
    if (this.level.state === 'play') this.match.tick(dt);
    if (dry) return;
    this.gfx.render(dt, this.boosters.mode || (this.companions.wants && !this.companions.aiming), Level.BELT);
    if (this.coach.on) this.coach.follow();
  }
  draw(dt) {
    if (this.chest.on) this.chest.render(dt);
    else if (!this.$('home').hidden) this.world.render(dt);
    else if (this.level) this.frame(dt);
  }
  loop(t) {
    requestAnimationFrame(next => this.loop(next));
    // Hinter dem Hauptmenü ist nichts zu sehen, das spart Akku. Bewegt wird dort nur mit CSS.
    const waiting = this.main.on && !this.chest.on,
      seconds = (t - this.last) / 1000 || 0;
    if (this.manual || waiting) {
      this.last = t;
      return;
    }
    this.last = t;
    if (!this.home.busy && this.world.land >= 0) this.quality.measure(seconds);
    this.draw(Math.abs(seconds - 1 / 60) < 0.004 ? 1 / 60 : Math.min(0.05, seconds));
  }
  // Zeichnet einmal unsichtbar ein Level mit allem Drum und Dran, damit der erste Start nicht hängt
  warmUp() {
    const { gfx } = this,
      { stage } = this.screen;
    if (!stage.clientWidth) return;
    try {
      const level = Level.create(11).begin();
      level.moves = 1;
      level.queue[0][0].hid = 1;
      gfx.open(level);
      gfx.resize(stage.clientWidth, stage.clientHeight, 60, 80);
      for (const j of level.queue.flat()) Object.assign(gfx.dolls.view(j), { x: 0, y: 1, z: 9, s: 1, fresh: 0 });
      level.belt.push({ id: -1, g: -1, c: '*', a: 5, p: 5 });
      gfx.render(0.016, null, Level.BELT);
      gfx.unveil(level.queue[1][0]);
      gfx.trophy(this.world.statues.create('Herz', 0, false));
      gfx.party();
      for (let i = 0; i < 3; i++) gfx.render(0.016, null, Level.BELT);
    } catch (e) {
      console.warn(e);
    }
  }
}

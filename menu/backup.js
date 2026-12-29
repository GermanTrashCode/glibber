// Spielstand mitnehmen: als Link kopieren und auf einem anderen Weg wieder laden.
// Eingebettet in eine fremde Seite vergisst Safari den Stand beim Schließen, dort führt der Link an die eigene Adresse.
class Backup extends Part {
  static MARK = '#stand-';

  constructor(game) {
    super(game);
    this.link = ''; // fertig zum Kopieren, sobald die Karte offen ist
    addEventListener('hashchange', () => this.receiveLink());
  }
  // Adresse, unter der das Spiel für andere erreichbar ist
  static get address() {
    return Move.embedded ? Move.HOME : location.origin + location.pathname;
  }

  // ---------- Verpacken ----------
  static async pipe(bytes, stream) {
    return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
  }
  static async pack(save) {
    const small = { ...save }; // angefangene Level wären viel zu lang für einen Link
    for (const key of Save.RUNS) delete small[key];
    const bytes = await Backup.pipe(
      new TextEncoder().encode(JSON.stringify(small)),
      new CompressionStream('deflate-raw')
    );
    return btoa(String.fromCharCode(...bytes))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }
  // Geprüfter Spielstand aus einem Link, null, wenn keiner drinsteckt
  static async unpack(text) {
    const code = /(?:#stand-|^)([0-9A-Za-z_-]{40,20000})$/.exec(String(text).replace(/\s/g, ''))?.[1];
    if (!code) return null;
    try {
      const bytes = Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)),
        raw = JSON.parse(new TextDecoder().decode(await Backup.pipe(bytes, new DecompressionStream('deflate-raw'))));
      return Save.isObject(raw) && Number.isFinite(raw.level) && Number.isFinite(raw.xp) ? Save.clean(raw) : null;
    } catch {
      return null; // unvollständig kopiert oder etwas ganz anderes
    }
  }

  // ---------- Karten ----------
  card(back = () => this.menu.settingsCard()) {
    const moving = Move.embedded;
    this.screen.card(
      `<h2>${tr(moving ? 'Das Spiel ist umgezogen' : 'Spielstand sichern')}</h2><p>${tr(
        moving
          ? 'An der neuen Adresse bleibt dein Fortschritt auch nach dem Schließen erhalten. Nimm deinen Spielstand mit und leg das Spiel dort neu auf den Home-Bildschirm.'
          : 'Mit dem Link nimmst du deinen Spielstand auf ein anderes Gerät mit.'
      )}</p>${
        moving ? `<a class="big" id="mMove" target="_blank" rel="noopener">${tr('Mitnehmen')}</a>` : ''
      }<button class="big${moving ? ' alt' : ''}" id="mCopy">${tr('Link kopieren')}</button><button class="big alt" id="mLoad">${tr('Spielstand laden')}</button><button class="big alt" id="mOk">${tr('Zurück')}</button>`,
      { mCopy: () => this.copy(), mLoad: () => this.loadCard(), mOk: back }
    );
    // Schon jetzt verpacken: Safari erlaubt das Kopieren nur direkt beim Tippen
    this.link = '';
    Backup.pack(this.save).then(
      code => this.offer(Backup.address + (this.save.xp ? Backup.MARK + code : '')), // ohne Fortschritt genügt die Adresse
      () => this.offer('') // sehr alter Browser, copy sagt Bescheid
    );
  }
  offer(link) {
    this.link = link;
    const move = this.$('mMove');
    if (move) move.href = link || Move.HOME;
  }
  async copy() {
    if (!this.link) {
      this.sfx.no();
      return this.screen.tip(tr('Das klappt mit diesem Browser leider nicht.'), 4);
    }
    try {
      await navigator.clipboard.writeText(this.link);
      this.sfx.hit(2);
      this.screen.tip(tr('Kopiert! Mit „Spielstand laden“ holst du ihn zurück.'), 5);
    } catch {
      this.screen.linkCard(this.link, () => this.card());
    }
  }
  loadCard() {
    this.screen.card(
      `<h2>${tr('Spielstand laden')}</h2><p>${tr('Füge hier den Link ein, den du dir kopiert hast.')}</p><textarea id="bkLink" rows="4" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="${tr('Link einfügen')}"></textarea><button class="big" id="mGo">${tr('Öffnen')}</button><button class="big alt" id="mOk">${tr('Zurück')}</button>`,
      { mGo: () => this.receive(this.$('bkLink').value), mOk: () => this.card() }
    );
  }
  async receive(text) {
    const save = await Backup.unpack(text);
    if (!save) {
      this.sfx.no();
      return this.screen.tip(tr('Dieser Link enthält keinen Spielstand. Ist er vollständig?'), 4);
    }
    const line = o =>
      `<b class="lil left">${tr('Level {n}', { n: o.level + 1 })} <span class="c">${o.coins}</span></b>`;
    this.screen.card(
      `<h2>${tr('Spielstand laden?')}</h2><p>${tr('Aus dem Link:')}${line(save)}${tr('Jetzt hier, wird ersetzt:')}${line(this.save)}</p><button class="big" id="mTake">${tr('Laden')}</button><button class="big alt" id="mKeep">${tr('Behalten')}</button>`,
      {
        mTake: () => {
          this.apply(save);
          this.sfx.win();
        },
        mKeep: () => this.screen.closeModal()
      }
    );
  }
  apply(save) {
    this.progress.replace(save);
    this.screen.shownCoins = null;
    this.shop.wear();
    this.screen.closeModal();
    this.main.show();
  }
  // Das Spiel wurde über den Link geöffnet
  receiveLink() {
    if (location.hash.startsWith(Backup.MARK) && this.main.on) this.receive(location.hash);
  }
}

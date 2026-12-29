// Umzug an die eigene Adresse und von dort auf den Home-Bildschirm, ohne dass der Spielstand verloren geht.
// Ein iPhone trennt den Speicher von Safari und Home-Bildschirm. Nur Cookies kopiert es beim Hinzufügen mit
// (seit iOS 17.2), deshalb liegt der Stand in Safari zusätzlich in einem Cookie bereit.
class Move extends Part {
  static HOME = 'https://germantrashcode.github.io/glibber/';
  static COOKIE = 'glibber_stand';
  static LIMIT = 3800; // mehr nimmt ein Browser in einem Cookie nicht an

  static get embedded() {
    return self !== top;
  }
  // iPhone und iPad, auch wenn sich das iPad als Mac ausgibt
  static get isApple() {
    const { userAgent = '', maxTouchPoints = 0 } = navigator;
    return /iPhone|iPad/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1);
  }
  static get installed() {
    return navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  }
  // Eingebettet vergisst ein iPhone den Stand beim Schließen
  static get isForgetful() {
    return Move.embedded && Move.isApple;
  }
  // Offen in Safari, aber noch nicht vom Home-Bildschirm
  static get canInstall() {
    return !Move.embedded && Move.isApple && !Move.installed;
  }
  static setCookie(value, seconds) {
    document.cookie = `${Move.COOKIE}=${value}; max-age=${seconds}; path=${location.pathname}; SameSite=Strict`;
  }

  constructor(game) {
    super(game);
    this.waiting = 0; // Zeitgeber, bis der Stand ins Cookie kommt
  }
  // Legt den Stand für den Home-Bildschirm bereit, aber erst, wenn gerade nichts Neues mehr kommt
  keep() {
    if (!Move.canInstall) return;
    clearTimeout(this.waiting);
    this.waiting = setTimeout(async () => {
      try {
        // Eigene Bilder bleiben draußen: zu groß, und Cookies gehen bei jedem Laden mit ins Netz
        const code = await Backup.pack({ ...this.save, photos: [] });
        if (code.length <= Move.LIMIT) Move.setCookie(code, 7 * 86400);
      } catch {
        // sehr alter Browser: dann bleibt der Link aus „Spielstand sichern“
      }
    }, 300);
  }
  // Erster Start vom Home-Bildschirm: übernimmt den Stand aus Safari, danach zählt nur noch der eigene
  async arrive() {
    if (Move.embedded || !Move.installed) return;
    const code = new RegExp(`(?:^|; )${Move.COOKIE}=([\\w-]+)`).exec(document.cookie)?.[1];
    if (!code) return;
    Move.setCookie('', 0);
    const save = await Backup.unpack(code);
    if (save && !this.save.level && !this.save.xp && this.main.on) this.backup.apply(save);
  }
  // Bei jedem Besuch in Safari: Wer das Symbol schon hat, soll nicht versehentlich mit dem alten Stand von hier weiterspielen
  installCard() {
    const { level } = this.save;
    this.keep(); // sonst fehlte der Stand, wenn man gleich hinzufügt, ohne vorher zu spielen
    this.screen.card(
      `<h2>${tr('Zum Home-Bildschirm')}</h2><p>${
        level
          ? `<b class="lil left">${tr('Hier: Level {n}', { n: level + 1 })}</b>${tr('Safari hat einen eigenen Spielstand. Hast du das Spiel schon auf dem Home-Bildschirm, dann öffne es dort.')}<br><br>`
          : ''
      }${tr('Tippe in Safari auf „Teilen“ und dann auf „Zum Home-Bildschirm“. Starte das Spiel ab dann über das neue Symbol, dort bleibt dein Fortschritt gespeichert.')}</p><button class="big" id="mOk">${tr('Verstanden')}</button>`,
      { mOk: () => this.screen.closeModal() }
    );
  }
}

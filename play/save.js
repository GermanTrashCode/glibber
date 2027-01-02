// Spielstand laden, alte Stände umwandeln und alles prüfen, bevor das Spiel es benutzt.
// Der Stand liegt im Browser und kann beschädigt oder verändert sein. Was nicht passt, fällt auf den Startwert zurück.
class Save {
  static KEY = 'glibber1';
  static COPY = 'glibber1kopie'; // Stand mit der meisten Erfahrung, ohne angefangene Level. Erfahrung sinkt im Spiel nie
  static TURN = 'glibber1zug'; // zählt jedes Speichern, daran erkennt ein Fenster, dass ein anderes neuer ist
  static RUNS = ['run', 'dayRun', 'endRun', 'photoRun']; // angefangene Level
  static turn = 0; // Zählerstand, den dieses Fenster kennt
  static RENAMED = { mix: 'karte', merge: 'karte', pick: 'gleis', slot: 'bombe', fly: 'zug' };

  static blank() {
    return {
      level: 0,
      coins: 0,
      boosts: { karte: 0, gleis: 0, bombe: 0, zug: 0 },
      run: null, // angefangenes Level
      dayRun: null, // angefangenes Tagesrätsel
      endRun: null, // angefangene Endlosfahrt
      ride: { best: 0, pictures: 0, day: 0, paid: 0 },
      photos: [], // eigene Bilder { code, won }
      photoRun: null,
      photoDay: 0, // Tag, an dem es dafür zuletzt Münzen gab
      day: { last: 0, streak: 0, best: 0, album: {} },
      wish: [],
      wished: 0,
      seen: {},
      streak: 0,
      best: {},
      tries: {},
      own: {},
      deco: {},
      hat: '',
      up: {},
      learn: {},
      mate: '', // gewählter Begleiter
      met: {}, // Begleiter, die sich schon vorgestellt haben
      season: '', // zuletzt begrüßte Jahreszeit
      xp: 0,
      rank: 1,
      fresh: {},
      cat: 3,
      board: { name: '', key: '', week: 0, top: 0 } // Bestenliste: eigener Eintrag und Wochenrekord
    };
  }
  static settings() {
    return { sound: true, music: true, buzz: true, fps: false };
  }
  static isObject(v) {
    return !!v && typeof v === 'object' && !Array.isArray(v);
  }
  static count(v, fallback = 0, max = 1e7) {
    return Number.isFinite(v) && v >= 0 ? Math.min(max, Math.floor(v)) : fallback;
  }
  // Nur Einträge behalten, deren Schlüssel und Wert erlaubt sind
  static only(o, keyOk, value) {
    const out = {};
    if (Save.isObject(o)) for (const k of Object.keys(o)) if (keyOk(k)) out[k] = value(o[k]);
    return out;
  }
  static flag(v) {
    return v ? 1 : 0;
  }
  static migrate(s) {
    if (Save.isObject(s.boosts))
      for (const old in Save.RENAMED)
        if (s.boosts[old])
          s.boosts[Save.RENAMED[old]] = Save.count(s.boosts[Save.RENAMED[old]]) + Save.count(s.boosts[old]);
    if (Save.isObject(s.fresh)) for (const old in Save.RENAMED) if (s.fresh[old]) s.fresh[Save.RENAMED[old]] = 1;
    if (s.xp == null) {
      // Stand von vor dem Levelsystem: Erfahrung für geschaffte Level nachtragen
      s.xp = 50 * Save.count(s.level);
      if (!s.level) Object.assign(s, { coins: 0, boosts: {} });
    }
    s.cat = s.cat || 1;
  }
  static clean(raw) {
    const base = Save.blank();
    const out = { ...base, ...Save.settings() };
    if (!Save.isObject(raw)) return out;
    const s = JSON.parse(JSON.stringify(raw));
    Save.migrate(s);
    const known = id => Object.hasOwn(Items.DECO, id) || Object.hasOwn(Items.PET, id) || Object.hasOwn(Items.HAT, id);
    const word = k => /^[a-z0-9]{1,20}$/i.test(k);
    for (const k of ['level', 'coins', 'xp', 'streak', 'wished', 'photoDay']) out[k] = Save.count(s[k]);
    if (typeof s.season === 'string' && word(s.season)) out.season = s.season;
    out.rank = Math.max(1, Save.count(s.rank, 1, 999));
    out.cat = Save.count(s.cat, 1, 99);
    for (const k in base.boosts) out.boosts[k] = Save.count(Save.isObject(s.boosts) ? s.boosts[k] : 0, 0, 9999);
    out.own = Save.only(s.own, known, v => Save.count(v, 1, 99));
    out.up = Save.only(
      s.up,
      id => Object.hasOwn(Items.UP, id),
      v => Save.count(v, 0, 9)
    );
    for (const id in out.up) out.up[id] = Math.min(out.up[id], Items.UP[id].cost.length);
    out.hat = typeof s.hat === 'string' && Object.hasOwn(Items.HAT, s.hat) ? s.hat : '';
    if (Save.isObject(s.deco))
      for (const land of Object.keys(s.deco))
        if (/^\d+$/.test(land) && Save.isObject(s.deco[land]))
          out.deco[land] = Object.fromEntries(
            Object.entries(s.deco[land]).filter(([slot, id]) => /^[0-7]$/.test(slot) && Object.hasOwn(Items.DECO, id))
          );
    if (Object.hasOwn(Boss.ALL, s.mate || '')) out.mate = s.mate;
    for (const k of ['seen', 'learn', 'fresh', 'met']) out[k] = Save.only(s[k], word, v => Save.flag(v));
    for (const k of ['best', 'tries']) out[k] = Save.only(s[k], word, v => Save.count(v));
    for (const k in Save.settings()) if (typeof s[k] === 'boolean') out[k] = s[k];
    if (Save.isObject(s.day)) {
      for (const k of ['last', 'streak', 'best']) out.day[k] = Save.count(s.day[k]);
      out.day.album = Save.only(
        s.day.album,
        k => Picture.DAYS.includes(k),
        v => Save.flag(v)
      );
    }
    if (Save.isObject(s.board)) {
      const { name, key } = s.board;
      if (typeof name === 'string' && /^[0-9a-f]{32}$/.test(key))
        Object.assign(out.board, { name: name.slice(0, 14), key });
      for (const k of ['week', 'top']) out.board[k] = Save.count(s.board[k]);
    }
    if (Save.isObject(s.ride)) for (const k in base.ride) out.ride[k] = Save.count(s.ride[k]);
    if (Array.isArray(s.wish)) out.wish = s.wish.slice(0, 3).filter(w => Save.wishOk(w));
    if (Save.runOk(s.run) && !s.run.endless && !s.run.photo) out.run = s.run;
    if (Save.runOk(s.photoRun) && Photo.parse(s.photoRun.photo)) out.photoRun = s.photoRun;
    if (Array.isArray(s.photos))
      out.photos = s.photos
        .filter(o => Save.isObject(o) && typeof o.code === 'string' && Photo.parse(o.code))
        .slice(0, Photos.KEEP)
        .map(({ code, won }) => ({ code, won: Save.flag(won) }));
    if (Save.runOk(s.endRun) && Save.endlessOk(s.endRun.endless)) out.endRun = s.endRun;
    if (Save.runOk(s.dayRun) && s.dayRun.daily) out.dayRun = s.dayRun;
    return out;
  }
  static wishOk(w) {
    const list = Save.isObject(w) && { deco: Items.DECO, hat: Items.HAT }[w.kind];
    return (
      Save.isObject(w) &&
      'rgbyk'.includes(w.who) &&
      w.who.length === 1 &&
      typeof w.kind === 'string' &&
      ['n', 'have', 'coins', 'ep'].every(k => Number.isFinite(w[k])) &&
      (!list || Object.hasOwn(list, w.id))
    );
  }
  static endlessOk(o) {
    return Save.isObject(o) && ['seed', 'stage', 'cells'].every(k => Number.isInteger(o[k]) && o[k] >= 0);
  }
  // Ein angefangenes Level muss vollständig sein, sonst beginnt es einfach neu
  static runOk(r) {
    const color = c => typeof c === 'string' && (c === '*' || Object.hasOwn(Picture.COLORS, c));
    const figure = j =>
      Save.isObject(j) &&
      Number.isFinite(j.id) &&
      (j.only === undefined || (color(j.only) && j.only !== '*')) &&
      (j.max ? Number.isFinite(j.ice) : color(j.c) && Number.isFinite(j.a) && Number.isFinite(j.g));
    return (
      Save.isObject(r) &&
      r.v === 6 &&
      r.state === 'play' &&
      Number.isInteger(r.index) &&
      Number.isInteger(r.n) &&
      r.n > 5 &&
      r.n < 41 &&
      Array.isArray(r.board) &&
      r.board.length === r.n * r.n &&
      r.board.every(v => v === '' || (typeof v === 'string' && color(v[0]) && v[0] !== '*' && /^.[+!]?$/.test(v))) &&
      Array.isArray(r.queue) &&
      r.queue.every(c => Array.isArray(c) && c.every(figure)) &&
      ['tray', 'bank', 'belt'].every(k => Array.isArray(r[k]) && r[k].every(figure)) &&
      r.belt.every(j => Number.isFinite(j.p)) &&
      Array.isArray(r.covers) &&
      r.covers.every(o => Save.isObject(o) && Array.isArray(o.cells) && Array.isArray(o.watch)) &&
      Array.isArray(r.next) &&
      (r.ink === undefined || Array.isArray(r.ink)) &&
      (r.mate === undefined || (Save.isObject(r.mate) && Object.hasOwn(Boss.ALL, r.mate.kind))) &&
      Save.isObject(r.links) &&
      Number.isFinite(r.trayN) &&
      Number.isFinite(r.meter) &&
      (r.rescued === undefined || (Number.isInteger(r.rescued) && r.rescued >= 0))
    );
  }
  static read(key) {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch {
      return null; // kein Zugriff auf den Speicher oder kaputter Stand
    }
  }
  // Der Stand oder, wenn er hinter die Sicherungskopie zurückgefallen ist, die Kopie
  static load() {
    const main = Save.read(Save.KEY),
      copy = Save.read(Save.COPY),
      best = Save.isObject(copy) && copy.xp > (Save.isObject(main) ? Save.clean(main).xp : -1);
    Save.turn = Save.count(Save.read(Save.TURN));
    return Save.clean(best ? copy : main);
  }
  // Hat inzwischen ein anderes Fenster gespeichert? Dann ist unser Stand der ältere
  static get isStale() {
    return Save.count(Save.read(Save.TURN)) > Save.turn;
  }
  // Sicherungskopie ohne angefangene Level, an zwei getrennten Stellen
  static keepCopy(save) {
    const copy = { ...save };
    for (const key of Save.RUNS) delete copy[key];
    const text = JSON.stringify(copy);
    Vault.put(text);
    try {
      localStorage.setItem(Save.COPY, text);
    } catch {
      // voll oder gesperrt, dann bleibt die Kopie in der Datenbank
    }
  }
  // replace: Der Spieler will diesen Stand ausdrücklich, auch wenn er kleiner ist als der bisherige
  static write(save, replace = false) {
    if (Save.isStale && !replace) return false;
    try {
      const turn = Math.max(Save.turn, Save.count(Save.read(Save.TURN))) + 1;
      if (replace || !(Save.read(Save.COPY)?.xp >= save.xp)) Save.keepCopy(save);
      localStorage.setItem(Save.KEY, JSON.stringify(save));
      localStorage.setItem(Save.TURN, String(turn));
      Save.turn = turn;
      return true;
    } catch {
      return false; // Speicher voll oder gesperrt, das Spiel läuft trotzdem weiter
    }
  }
}
if (typeof module !== 'undefined') module.exports = Save;

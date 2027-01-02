// Der Bauplan der Level: welche Schwierigkeit, welches Bild und welcher Startwert zu welcher Nummer gehören.
class LevelPlan {
  // Besondere Level: gift = zweites Bild im Geschenk, dark = Nachtschicht, boss = Gegner foe
  // prettier-ignore
  static SPECIAL = { 4: { kind: 'gift', seed: 46 }, 9: { kind: 'dark', seed: 29 }, 14: { kind: 'boss', foe: 'brummer', seed: 28 }, 19: { kind: 'dark', seed: 258 }, 24: { kind: 'gift', seed: 78 }, 29: { kind: 'boss', foe: 'tinto', seed: 19 }, 34: { kind: 'gift', seed: 57 }, 39: { kind: 'boss', foe: 'buhu', seed: 200 }, 49: { kind: 'boss', foe: 'frosti', seed: 902 }, 59: { kind: 'boss', foe: 'magnetron', seed: 1206 },
    64: { kind: 'gift', seed: 2000 }, 69: { kind: 'dark', n: 22, seed: 3 }, 79: { kind: 'boss', foe: 'fauchi', seed: 20012 }, 84: { kind: 'gift', seed: 3 }, 89: { kind: 'dark', seed: 60003 }, 99: { kind: 'boss', foe: 'glimma', seed: 2020 }, 104: { kind: 'gift', seed: 2047 }, 109: { kind: 'dark', seed: 90033 }, 119: { kind: 'boss', foe: 'kranko', seed: 20005 }, 124: { kind: 'gift', seed: 2013 }, 129: { kind: 'dark', n: 22, seed: 1002 }, 134: { kind: 'gift', seed: 2019 }, 139: { kind: 'dark', seed: 60003 }, 149: { kind: 'boss', foe: 'prismo', seed: 20003 } };
  // Jedes fünfte Level ist superschwer. Die Startwerte stammen aus tune.js: Ein planender Testspieler (simulator.js)
  // hat jedes Level vielfach gespielt, ausgewählt wurden Startwerte mit der gewünschten Siegquote.
  // prettier-ignore
  static SEEDS = [1, 1, 199, 322, 3, 54, 110, 172, 4, 75, 77, 64, 39, 2, 7, 33, 100, 18, 9, 6, 74, 88, 14, 4, 52, 41, 30, 26, 21, 316, 46, 13, 3, 113, 52, 20, 27, 105, 1, 35, 10, 309, 7, 13, 4, 111, 6, 411, 15, 10, 30, 24, 102, 6, 615, 8, 5, 15, 4, 2, 2008, 6, 2021, 2059, 9064, 2018, 2018, 2000, 6, 60000, 2, 2035, 20005, 5, 1, 2001, 20005, 9065, 9005, 20012, 7, 2091, 9265, 9029, 20032, 2047, 10, 2007, 20010, 100003, 2057, 2073, 2005, 2008, 1, 2035, 2014, 2015, 9012, 100000, 9001, 2031, 9015, 9005, 20000, 2030, 9034, 2026, 9059, 2023, 2012, 20002, 2020, 9003, 80007, 2013, 9016, 2003, 40017, 20009, 2019, 2017, 2006, 2004, 60001, 2030, 2023, 40009, 2009, 20009, 2016, 2000, 2023, 2004, 2001, 2018, 9042, 20013, 2003, 60010, 2001, 2014, 2004, 2005, 40004, 2005, 9014, 2001, 2028, 100011];
  // Neue Hindernisse ab Level 21, je Insel kommt eins dazu:
  // shell = Flecken mit Muschelblöcken, points = Portal (jede dritte Fahrt springt von rechts nach links), bang = Knallbonbons
  // prettier-ignore
  static EXTRA = { 21: { shell: 4 }, 22: { shell: 5 }, 23: { shell: 5, chaos: 52 }, 24: { shell: 6, chaos: 50 }, 26: { shell: 6 }, 27: { shell: 5 }, 28: { shell: 7, chaos: 52 }, 29: { shell: 6 },
    31: { points: 1 }, 32: { points: 1 }, 33: { shell: 6 }, 34: { points: 1 }, 36: { points: 1 }, 37: { shell: 5, points: 1 }, 38: { points: 1, chaos: 50 }, 39: { shell: 7, chaos: 52 },
    41: { bang: 5 }, 42: { bang: 6 }, 43: { bang: 5, shell: 5, chaos: 66 }, 44: { points: 1, chaos: 52 }, 45: { bang: 5, shell: 6, chaos: 70 }, 46: { bang: 6, points: 1 }, 47: { shell: 7 }, 48: { bang: 7, chaos: 55 }, 49: { points: 1, shell: 5 }, 50: { points: 1, bang: 6 },
    51: { bang: 6, shell: 6 }, 52: { points: 1 }, 53: { bang: 8, chaos: 55 }, 54: { shell: 8 }, 55: { points: 1, shell: 5 }, 56: { points: 1, bang: 6 }, 57: { shell: 6, bang: 6, chaos: 66 }, 58: { points: 1, shell: 5 }, 59: { bang: 8, chaos: 52 }, 60: { points: 1, shell: 5, bang: 5 } };
  // Eigene Startwerte für den zweiten Durchgang, wo im ersten ein Sonderlevel stand oder Umfärben stört
  static AGAIN = {};
  // Ab Level 61 hat jede Insel ihre Eigenart. Die zehn Level einer Insel gehen die Liste der Reihe nach durch.
  // prettier-ignore
  static HABITS = [
    [{ hide: .4 }, { shell: 6 }, { hide: .45, bang: 5 }, { shell: 7, hide: .35 }], // Dschungel: viele verstecken sich
    [{ shell: 9 }, { shell: 7, points: 1 }, { shell: 10 }, { shell: 8, bang: 4 }], // Ritterburg: dicke Mauern
    [{ bang: 8 }, { bang: 7, shell: 5 }, { bang: 10 }, { bang: 7, points: 1 }], // Wüste: es knallt
    [{ hide: .45, shell: 6 }, { ice: 5 }, { hide: .5 }, { shell: 7, ice: 5 }], // Tiefsee: dunkel und kalt
    [{ points: 1 }, { points: 1, bang: 7 }, { points: 1, shell: 6 }, { points: 1, hide: .4 }], // Wolken: Portale
    [{ link: .42 }, { link: .38, bang: 6 }, { link: .42, shell: 5 }, { link: .36, points: 1 }], // Stadt: alle hängen zusammen
    [{ ice: 6 }, { ice: 5, bang: 7 }, { ice: 7 }, { ice: 5, shell: 7 }], // Dinotal: Eiszeit
    [{ bang: 7, points: 1 }, { hide: .4, bang: 7 }, { link: .36, shell: 6 }, { points: 1, ice: 5 }], // Jahrmarkt: bunt gemischt
    [{ shell: 7, points: 1, bang: 5 }, { ice: 5, link: .34, bang: 6 }, { hide: .4, shell: 7, points: 1 }, { link: .34, ice: 5, points: 1 }] // Kristall: alles zusammen
  ];
  // Tagesrätsel: jeder Wochentag hat seine Eigenart. 56 vorab durchgespielte Rätsel, danach geht es von vorn los.
  // prettier-ignore
  static WEEK = [{ name: 'Boss-Sonntag', text: 'Heute stört ein Boss. Volltreffer vertreiben ihn.', kind: 'boss', o: { n: 18 } }, { name: 'Muschelmontag', text: 'Viele Blöcke stecken in Muscheln und brauchen zwei Treffer.', o: { shell: 8 } }, { name: 'Portaldienstag', text: 'Jede dritte Fahrt springt durchs Portal von rechts nach links.', o: { points: 1 } }, { name: 'Mitternachtsmittwoch', text: 'Es ist dunkel. Du siehst nur die Farben, die vorne liegen.', kind: 'dark', o: { n: 18 } }, { name: 'Donnerknall', text: 'Knallbonbons reißen alle Nachbarn mit.', o: { bang: 8 } }, { name: 'Frostfreitag', text: 'Überall Eis. Zieh daneben, dann bricht es.', o: { ice: 8 } }, { name: 'Spuksamstag', text: 'Fast alle verstecken sich unter einem Tuch.', o: { hide: .6 } }];
  // prettier-ignore
  static DAILY_SEEDS = [4, 17, 62, 5, 61, 51, 67, 75, 23, 30, 5, 109, 85, 83, 28, 4, 17, 187, 21, 54, 16, 33, 14, 23, 7, 43, 159, 57, 26, 16, 22, 4, 36, 121, 10, 16, 35, 4, 42, 75, 24, 179, 7, 14, 4, 86, 39, 41, 4, 56, 8, 26, 664, 21, 85, 74];
  // prettier-ignore
  static DAILY_BASE = {
    hard: false,
    n: 20,
    cols: 5,
    hold: 0.8,
    held: 4,
    link: 0.2,
    hide: 0.18,
    ice: 2,
    skew: 0.55,
    chaos: 38
  };

  constructor({ index, name, key, round, special, options, seed, daily = null }) {
    Object.assign(this, { index, name, key, round, special, options, seed, daily });
  }
  // 150 Rätsel mit je einem eigenen Bild. Danach wiederholen sich Rätsel 61 bis 150 umgefärbt.
  static COUNT = 150;
  static spotOf(index) {
    return index < LevelPlan.COUNT ? index : 60 + ((index - LevelPlan.COUNT) % 90);
  }
  static nameOf(index) {
    return Picture.ORDER[LevelPlan.spotOf(index)];
  }
  // Hindernisse, die zur Schwierigkeit dazukommen. Ab Level 61 steht die Schlange außerdem unordentlicher
  static extraOf(at, special) {
    if (at < 60) return at < 20 || special ? {} : LevelPlan.EXTRA[at + 1];
    const habit = LevelPlan.HABITS[Math.floor(at / 10) - 6];
    return { chaos: at % 5 === 4 ? 80 : 64, ...(special ? {} : habit[(at % 10) % habit.length]) };
  }
  static forLevel(index) {
    const at = LevelPlan.spotOf(index),
      first = index === at, // Sonderlevel gibt es nur im ersten Durchgang
      special = first && LevelPlan.SPECIAL[at],
      // zwei Bilder in einem Geschenk sind kleiner, und im Dunkeln bleibt es ab Level 61 überschaubar
      small = special && { gift: at < 20 ? 14 : 16, dark: at < 60 ? 0 : special.n || 20 }[special.kind],
      size = small ? { n: small } : {};
    return new LevelPlan({
      index,
      name: LevelPlan.nameOf(index),
      key: at < 40 ? at : at < 60 ? at - 20 : at + 200,
      round: first ? 0 : 2 + Math.floor((index - LevelPlan.COUNT) / 90),
      special,
      options: { ...LevelPlan.difficulty(at), ...LevelPlan.extraOf(at, special), ...size },
      seed:
        (special && special.seed) || (first ? LevelPlan.SEEDS[at] : (LevelPlan.AGAIN[at] ?? LevelPlan.SEEDS[at])) || 1
    });
  }
  static forDay(day) {
    const info = LevelPlan.dayInfo(day);
    return new LevelPlan({
      index: -1,
      name: info.pic,
      key: 100 + info.pool,
      round: 0,
      special: info.kind && { kind: info.kind, ...(info.foe && { foe: info.foe }) },
      options: { ...LevelPlan.DAILY_BASE, ...info.o },
      seed: LevelPlan.DAILY_SEEDS[info.pool] ?? 1,
      daily: info
    });
  }
  // laufende Nummer des Tages, unabhängig von Uhrzeit und Sommerzeit
  static today(t = new Date()) {
    return Math.floor(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5);
  }
  static dayInfo(day) {
    const pool = day % 56;
    const info = { ...LevelPlan.WEEK[(day + 4) % 7], day, pool, pic: Picture.DAYS[pool % Picture.DAYS.length] };
    // sonntags wechseln sich die Bosse ab
    if (info.kind === 'boss') info.foe = Object.keys(Boss.ALL)[Math.floor(pool / 7) % 5];
    return info;
  }
  // Schwierigkeit nach Levelnummer: n = Bildgröße, cols = Bahnen, hold/held = wie oft und wie viele parken müssen,
  // link = Verbundene, hide = Geister, ice = Eisblöcke, skew und chaos = Unordnung in der Schlange
  static difficulty(i) {
    const l = i + 1,
      hard = l % 5 === 0,
      late = Math.min(1, i / 20);
    if (hard)
      return {
        hard,
        n: Math.min(28, (20 + l * 0.4) | 0) & ~1,
        cols: 5,
        hold: 0.85,
        held: l > 5 ? 4 : 3,
        link: 0.24,
        hide: l > 5 ? 0.3 : 0,
        ice: l > 5 ? 4 : 2,
        skew: 0.65,
        chaos: l > 5 ? 45 : 25
      };
    return {
      hard,
      n: [14, 16, 18, 16, 20, 18, 18, 18, 18][i] || (l % 5 < 3 ? 20 : 22),
      cols: l < 2 ? 3 : l < 5 ? 4 : 5,
      hold: l < 2 ? 0 : 0.8,
      held: l < 2 ? 2 : l < 3 ? 3 : 4,
      link: l < 3 ? 0 : 0.16 + late * 0.08,
      hide: l < 6 ? 0 : 0.15 + late * 0.12,
      ice: l < 4 ? 0 : l < 6 ? 2 : 3,
      skew: l < 2 ? 0 : l < 4 ? 0.7 : 0.5 + late * 0.1,
      chaos: l < 3 ? 0 : l < 6 ? 16 : 30 + late * 10,
      lock: l >= 8 && l !== 12 && (l < 12 || l % 5 !== 2),
      net: l === 12 || (l > 12 && l % 5 !== 1) // Schloss ab 8, Netz ab 12, danach gemischt
    };
  }
}
if (typeof module !== 'undefined') module.exports = LevelPlan;

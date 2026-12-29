// Der Bauplan der Level: welche Schwierigkeit, welches Bild und welcher Startwert zu welcher Nummer gehören.
class LevelPlan {
  // Besondere Level: gift = zweites Bild im Geschenk, dark = Nachtschicht, boss = Gegner foe
  // prettier-ignore
  static SPECIAL = { 4: { kind: 'gift', seed: 46 }, 9: { kind: 'dark', seed: 29 }, 14: { kind: 'boss', foe: 'brummer', seed: 13 }, 19: { kind: 'dark', seed: 258 }, 24: { kind: 'gift', seed: 78 }, 29: { kind: 'boss', foe: 'tinto', seed: 19 }, 34: { kind: 'gift', seed: 57 }, 39: { kind: 'boss', foe: 'buhu', seed: 33 }, 49: { kind: 'boss', foe: 'frosti', seed: 114 }, 59: { kind: 'boss', foe: 'magnetron', seed: 5 } };
  // Jedes fünfte Level ist superschwer. Die Startwerte stammen aus tune.js: Ein planender Testspieler (simulator.js)
  // hat jedes Level vielfach gespielt, ausgewählt wurden Startwerte mit der gewünschten Siegquote.
  // prettier-ignore
  static SEEDS = [1, 1, 199, 322, 3, 54, 3, 172, 45, 75, 77, 17, 39, 2, 7, 33, 100, 36, 9, 6, 31, 88, 4, 35, 52, 41, 30, 4, 20, 316, 18, 93, 15, 73, 52, 24, 50, 4, 5, 35, 139, 22, 16, 6, 13, 56, 10, 11, 22, 10, 148, 59, 16, 13, 443, 108, 18, 4, 8, 16];
  // Neue Hindernisse ab Level 21, je Insel kommt eins dazu:
  // shell = Flecken mit Muschelblöcken, points = Weiche (jede zweite Fahrt endet nach der halben Runde), bang = Knallbonbons
  // prettier-ignore
  static EXTRA = { 21: { shell: 4 }, 22: { shell: 5 }, 23: { shell: 5, chaos: 52 }, 24: { shell: 6, chaos: 50 }, 26: { shell: 6 }, 27: { shell: 5 }, 28: { shell: 7, chaos: 52 }, 29: { shell: 6 },
    31: { points: 1 }, 32: { points: 1 }, 33: { shell: 6 }, 34: { points: 1 }, 36: { points: 1 }, 37: { shell: 5, points: 1 }, 38: { points: 1, chaos: 50 }, 39: { shell: 7, chaos: 52 },
    41: { bang: 5 }, 42: { bang: 6 }, 43: { bang: 5, shell: 5, chaos: 66 }, 44: { points: 1, chaos: 52 }, 45: { bang: 5, shell: 6, chaos: 70 }, 46: { bang: 6, points: 1 }, 47: { shell: 7 }, 48: { bang: 7, chaos: 55 }, 49: { points: 1, shell: 5 }, 50: { points: 1, bang: 6 },
    51: { bang: 6, shell: 6 }, 52: { points: 1 }, 53: { bang: 8, chaos: 55 }, 54: { shell: 8 }, 55: { points: 1, shell: 5 }, 56: { points: 1, bang: 6 }, 57: { shell: 6, bang: 6, chaos: 66 }, 58: { points: 1, shell: 5 }, 59: { bang: 8, chaos: 52 }, 60: { points: 1, shell: 5, bang: 5 } };
  // Tagesrätsel: jeder Wochentag hat seine Eigenart. 56 vorab durchgespielte Rätsel, danach geht es von vorn los.
  // prettier-ignore
  static WEEK = [{ name: 'Boss-Sonntag', text: 'Heute stört ein Boss. Volltreffer vertreiben ihn.', kind: 'boss', o: { n: 18 } }, { name: 'Muschelmontag', text: 'Viele Blöcke stecken in Muscheln und brauchen zwei Treffer.', o: { shell: 8 } }, { name: 'Weichendienstag', text: 'Jede zweite Fahrt endet schon nach der halben Runde.', o: { points: 1 } }, { name: 'Mitternachtsmittwoch', text: 'Es ist dunkel. Du siehst nur die Farben, die vorne liegen.', kind: 'dark', o: { n: 18 } }, { name: 'Donnerknall', text: 'Knallbonbons reißen alle Nachbarn mit.', o: { bang: 8 } }, { name: 'Frostfreitag', text: 'Überall Eis. Zieh daneben, dann bricht es.', o: { ice: 8 } }, { name: 'Spuksamstag', text: 'Fast alle verstecken sich unter einem Tuch.', o: { hide: .6 } }];
  // prettier-ignore
  static DAILY_SEEDS = [91, 17, 15, 5, 61, 14, 29, 75, 23, 30, 5, 64, 23, 83, 28, 4, 17, 187, 21, 1, 16, 33, 14, 23, 7, 43, 29, 40, 26, 15, 22, 4, 20, 60, 10, 16, 35, 4, 42, 75, 10, 74, 7, 14, 4, 86, 39, 24, 4, 56, 8, 26, 664, 21, 67, 74];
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
  // 60 Rätsel: 40 Bilder, ab Level 41 die ersten 20 schwerer und umgefärbt. Danach wiederholen sich Rätsel 21 bis 60.
  static spotOf(index) {
    return index < 60 ? index : 20 + ((index - 60) % 40);
  }
  static nameOf(index) {
    const at = LevelPlan.spotOf(index);
    return Picture.ORDER[at < 40 ? at : at - 40];
  }
  static forLevel(index) {
    const at = LevelPlan.spotOf(index),
      first = index === at, // Sonderlevel gibt es nur im ersten Durchgang
      special = first && LevelPlan.SPECIAL[at],
      extra = index >= 20 && !special ? LevelPlan.EXTRA[at + 1] : {},
      size = special && special.kind === 'gift' ? { n: at < 20 ? 14 : 16 } : {};
    return new LevelPlan({
      index,
      name: LevelPlan.nameOf(index),
      key: at < 40 ? at : at - 20,
      round: index < 40 ? 0 : index < 60 ? 1 : 2 + Math.floor((index - 60) / 40),
      special,
      options: { ...LevelPlan.difficulty(at), ...extra, ...size },
      seed: (special ? special.seed : LevelPlan.SEEDS[at]) ?? 1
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

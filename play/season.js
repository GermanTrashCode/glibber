// Jahreszeit und Fest nach dem Datum des Geräts. Sie ändern nur das Aussehen und was es im Shop gibt, nie die Rätsel.
class Season {
  // when: Beschriftung für Ware, die gerade nicht zu haben ist
  static LIST = {
    spring: { name: 'Frühling', when: 'Im Frühling', hello: 'Der Frühling ist da!' },
    summer: { name: 'Sommer', when: 'Im Sommer', hello: 'Der Sommer ist da!' },
    autumn: { name: 'Herbst', when: 'Im Herbst', hello: 'Der Herbst ist da!' },
    winter: { name: 'Winter', when: 'Im Winter', hello: 'Der Winter ist da!' },
    halloween: { name: 'Halloween', when: 'Zu Halloween', hello: 'Es ist Halloween!' },
    xmas: { name: 'Weihnachten', when: 'Zu Weihnachten', hello: 'Bald ist Weihnachten!' }
  };
  static ORDER = ['winter', 'spring', 'summer', 'autumn'];
  // Feste: Monat (ab 0), erster und letzter Tag
  static FESTS = { halloween: [9, 24, 31], xmas: [11, 1, 26] };
  static SOUTH =
    /^(Australia|Antarctica)\/|^Pacific\/(Auckland|Chatham|Fiji|Tongatapu|Apia|Noumea|Easter)|^America\/(Argentina|Buenos_Aires|Sao_Paulo|Bahia|Campo_Grande|Cuiaba|Santiago|Punta_Arenas|Montevideo|Asuncion|La_Paz|Lima)|^Africa\/(Johannesburg|Harare|Maputo|Windhoek|Lusaka|Gaborone|Maseru|Mbabane|Blantyre|Luanda)|^Indian\/(Mauritius|Reunion|Antananarivo)|^Atlantic\/Stanley/;

  static today() {
    return new Date();
  }
  static zone() {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  }
  constructor(date = Season.today(), zone = Season.zone()) {
    const month = date.getMonth(),
      day = date.getDate(),
      quarter = Math.floor(((month + 1) % 12) / 3);
    this.id = Season.ORDER[(quarter + (Season.SOUTH.test(zone) ? 2 : 0)) % 4];
    this.fest = Object.keys(Season.FESTS).find(k => {
      const [m, from, to] = Season.FESTS[k];
      return m === month && day >= from && day <= to;
    });
    this.evening = date.getHours() >= 19 || date.getHours() < 6;
    // Dezember, Januar und Februar gehören zu derselben Jahreszeit
    this.year = date.getFullYear() + (month === 11 ? 1 : 0);
  }
  // Was gerade im Vordergrund steht: das Fest, sonst die Jahreszeit
  get main() {
    return this.fest || this.id;
  }
  get info() {
    return Season.LIST[this.main];
  }
  // Bleibt gleich, solange sich nichts ändert
  get key() {
    return this.main + this.year;
  }
  has(id) {
    return !!id && (id === this.id || id === this.fest);
  }
}

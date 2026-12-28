// Sprache des Spiels. Im Quelltext stehen die deutschen Texte, sie sind zugleich der Schlüssel für die Übersetzung:
// tr('Noch {n} Schuss', { n: 3 }). Fehlt eine Übersetzung, erscheint der deutsche Text.
class Language {
  static ALL = {}; // Kürzel → Wörterbuch, gefüllt von en.js, fr.js und es.js
  static FALLBACK = 'en'; // für alle, deren Sprache das Spiel nicht kann
  static current = null;

  constructor(code, words = {}) {
    this.code = code;
    this.words = {};
    // Satzzeichen, die mit Abstand stehen („Bravo !“, „10 %“), dürfen nicht allein in die nächste Zeile rutschen
    for (const german in words) this.words[german] = words[german].replace(/ ([!?:;%»])/g, '\u00a0$1');
  }
  static add(code, words) {
    Language.ALL[code] = new Language(code, words);
  }
  // wanted: Wunschsprachen des Geräts, die liebste zuerst, zum Beispiel ['fr-CA', 'en']
  static choose(wanted) {
    const known = wanted.map(w => String(w).toLowerCase().split('-')[0]).find(code => Language.ALL[code]);
    return Language.ALL[known || Language.FALLBACK];
  }
  static use(language) {
    Language.current = language;
  }
  translate(text, values = {}) {
    return (this.words[text] ?? text).replace(/\{(\w+)\}/g, (all, name) => values[name] ?? all);
  }
  // Übersetzt die festen Texte der Seite
  apply(root) {
    root.documentElement.lang = this.code;
    for (const el of root.querySelectorAll('[data-tr]')) el.textContent = this.translate(el.textContent);
    for (const el of root.querySelectorAll('[aria-label]'))
      el.setAttribute('aria-label', this.translate(el.getAttribute('aria-label')));
    for (const [name, text] of Object.entries({ '--superhard': 'Superschwer', '--use': 'Einsetzen!' }))
      root.documentElement.style.setProperty(name, JSON.stringify(this.translate(text)));
  }
}
Language.add('de', {});
Language.use(Language.ALL.de);
const tr = (text, values) => Language.current.translate(text, values);

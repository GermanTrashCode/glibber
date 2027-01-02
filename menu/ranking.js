// Bestenliste: freiwillig, mit Spitznamen und nur an der eigenen Adresse. Ohne Netz läuft das Spiel genauso weiter.
// Der Server dazu liegt in server/. Er kennt nur Spitzname, Level und die Rekorde der Endlosfahrt, nie den Spielstand.
class Ranking extends Part {
  static URL = 'https://glibber.germantrashcode.workers.dev'; // Adresse des Servers, leer: keine Bestenliste
  static CONTACT = 'MNIT Service, dsgvo@mnill.de'; // wer für die Daten verantwortlich ist
  static PAUSE = 3e5; // so lange liegen zwei stille Meldungen auseinander
  static LISTS = { week: 'Diese Woche', ride: 'Endlosfahrt', level: 'Level' };
  static ERRORS = {
    length: 'Der Name braucht 2 bis 14 Zeichen.',
    signs: 'Nimm nur Buchstaben, Ziffern und Leerzeichen.',
    rude: 'Dieser Name geht leider nicht.',
    taken: 'Den Namen gibt es schon.',
    banned: 'Dein Eintrag ist gesperrt.',
    closed: 'Gerade kann niemand neu mitmachen.',
    busy: 'Das waren zu viele Anfragen. Versuch es später noch einmal.'
  };
  static OFFLINE = 'Die Bestenliste ist gerade nicht erreichbar.';

  constructor(game) {
    super(game);
    this.tab = 'week';
    this.data = null; // letzte Antwort des Servers
    this.sent = ''; // was zuletzt gemeldet wurde
    this.sentAt = 0;
    this.$('listB').onclick = () => {
      this.sound.wake();
      this.sfx.pop();
      this.card();
    };
  }
  // Eingebettet im Artefakt kommt keine Verbindung nach draußen zustande
  get open() {
    return !!Ranking.URL && !Move.embedded;
  }
  get joined() {
    return !!this.save.board.key;
  }
  // Wochen zählen ab Montag, 0 Uhr Weltzeit, genau wie auf dem Server
  static week(now = Date.now()) {
    return Math.floor((now / 864e5 + 3) / 7);
  }
  get results() {
    const { level, ride, board } = this.save,
      week = Ranking.week();
    return { level, best: ride.best, week, top: board.week === week ? Math.min(board.top, ride.best) : 0 };
  }
  // Eine Endlosfahrt ist zu Ende
  note(blocks) {
    const { board } = this.save,
      week = Ranking.week();
    if (board.week !== week) Object.assign(board, { week, top: 0 });
    board.top = Math.max(board.top, blocks);
  }

  // ---------- Server ----------
  async ask(path, body) {
    const stop = new AbortController(),
      timer = setTimeout(() => stop.abort(), 8000);
    try {
      const answer = await fetch(Ranking.URL + path, {
        ...(body && { method: 'POST', body: JSON.stringify(body) }),
        credentials: 'omit',
        cache: 'no-store',
        signal: stop.signal
      });
      return await answer.json();
    } catch {
      return { error: 'offline' };
    } finally {
      clearTimeout(timer);
    }
  }
  static problem(code) {
    return tr(Ranking.ERRORS[code] || Ranking.OFFLINE);
  }
  // Holt die Listen und meldet dabei die eigenen Ergebnisse
  async load() {
    const { key } = this.save.board;
    if (!key) return this.ask('/top');
    const { results } = this,
      data = await this.ask('/score', { key, ...results });
    // Der Eintrag wurde gelöscht oder ist nach einem Jahr verfallen. Wer will, macht neu mit
    if (data.error === 'unknown' && key === this.save.board.key) {
      this.forget();
      return this.ask('/top');
    }
    if (!data.error) [this.sent, this.sentAt] = [JSON.stringify(results), Date.now()];
    return data;
  }
  // Meldet Neues im Hintergrund, ohne dass man davon etwas merkt
  push() {
    if (!this.open || !this.joined || JSON.stringify(this.results) === this.sent) return;
    if (Date.now() - this.sentAt < Ranking.PAUSE) return;
    this.sentAt = Date.now();
    this.load();
  }
  forget() {
    Object.assign(this.save.board, { name: '', key: '' });
    this.sent = '';
    this.progress.store();
  }
  // Auch beim Neuanfang: Der Eintrag verschwindet vom Server
  async leave() {
    const { key } = this.save.board;
    if (!key) return true;
    const { error } = await this.ask('/leave', { key });
    if (error) return false;
    if (key === this.save.board.key) this.forget();
    return true;
  }

  // ---------- Karten ----------
  async card() {
    this.screen.card(
      `<h2>${tr('Bestenliste')}</h2><div class="rtabs" role="tablist">${Object.keys(Ranking.LISTS)
        .map(k => `<button role="tab" data-r="${k}">${tr(Ranking.LISTS[k])}</button>`)
        .join(
          ''
        )}</div><ol id="ranks" aria-live="polite"></ol><button class="big" id="mJoin">${tr(this.joined ? 'Mein Eintrag' : 'Mitmachen')}</button><button class="big alt" id="mOk">${tr('Zurück')}</button>`,
      { mJoin: () => (this.joined ? this.entryCard() : this.nameCard()), mOk: () => this.screen.closeModal() }
    );
    const list = this.$('ranks');
    for (const b of this.$('modal').querySelectorAll('[data-r]'))
      b.onclick = () => {
        this.tab = b.dataset.r;
        this.sfx.pop();
        this.fill();
      };
    this.data = null;
    this.fill();
    const data = await this.load();
    if (this.$('ranks') !== list) return; // inzwischen ist etwas anderes offen
    this.$('mJoin').textContent = tr(this.joined ? 'Mein Eintrag' : 'Mitmachen');
    this.data = data;
    this.fill();
  }
  fill() {
    const list = this.$('ranks'),
      { data, tab } = this;
    for (const b of this.$('modal').querySelectorAll('[data-r]')) b.setAttribute('aria-selected', b.dataset.r === tab);
    const note = text => {
      const li = document.createElement('li');
      li.className = 'empty';
      li.textContent = text;
      list.replaceChildren(li);
    };
    if (!data) return note(tr('Lädt …'));
    if (data.error) return note(Ranking.problem(data.error));
    const { rows, mine } = data[tab];
    if (!rows.length)
      return note(tr(tab === 'week' ? 'Diese Woche ist noch niemand gefahren.' : 'Hier ist noch niemand.'));
    list.replaceChildren(...rows.map(r => this.row(r)), ...(mine ? [this.row(mine)] : []));
    list.scrollTop = 0;
    list.querySelector('.me')?.scrollIntoView({ block: 'nearest' });
  }
  // Namen kommen von anderen, deshalb nur als Text und nie als HTML
  row({ place, name, n, me }) {
    const li = document.createElement('li');
    li.className = [me && 'me', place < 4 && `p${place}`].filter(Boolean).join(' ');
    for (const [tag, text] of [
      ['b', place],
      ['span', name],
      ['em', n.toLocaleString(document.documentElement.lang || undefined)]
    ]) {
      const el = document.createElement(tag);
      el.textContent = text;
      li.append(el);
    }
    return li;
  }
  nameCard() {
    const { name } = this.save.board;
    this.screen.card(
      `<h2>${tr(this.joined ? 'Spitzname ändern' : 'Mitmachen')}</h2><p>${tr('Such dir einen Spitznamen aus. Ihn und deine Ergebnisse können alle sehen, nimm also nicht deinen echten Namen.')}</p><input id="rName" name="search-tag" maxlength="14" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" aria-label="${tr('Spitzname')}"><p class="note" id="rNote" role="alert"></p><button class="big" id="mGo">${tr(this.joined ? 'Speichern' : 'Mitmachen')}</button><button class="big alt" id="mData">${tr('Was wird gespeichert?')}</button><button class="big alt" id="mOk">${tr('Zurück')}</button>`,
      {
        mGo: () => this.join(),
        mData: () => this.dataCard(() => this.nameCard()),
        mOk: () => (this.joined ? this.entryCard() : this.card())
      }
    );
    const input = this.$('rName');
    input.value = name || `Glibbi ${1000 + Math.floor(Math.random() * 9000)}`;
    // Geschweifte Klammern sind Pflicht: Gibt onkeydown false zurück, verschluckt der Browser die Taste
    input.onkeydown = e => {
      if (e.key === 'Enter') this.join();
    };
    input.onfocus = () => setTimeout(() => input.select()); // gleich lostippen ersetzt den Vorschlag
    input.oninput = () => {
      if (input.value.length > input.maxLength) input.value = input.value.slice(0, input.maxLength); // AutoFill hält sich nicht daran
    };
  }
  async join() {
    const button = this.$('mGo'),
      input = this.$('rName');
    if (button.disabled) return;
    button.disabled = true;
    this.$('rNote').textContent = '';
    const key =
        this.save.board.key ||
        [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''),
      data = await this.ask('/join', { key, name: input.value, ...this.results });
    if (!data.error) {
      Object.assign(this.save.board, { key, name: data.name });
      this.progress.store();
      this.sfx.win?.();
      if (this.$('rName') === input) this.card();
      return;
    }
    if (this.$('rName') !== input) return;
    button.disabled = false;
    this.sfx.no();
    this.$('rNote').textContent = Ranking.problem(data.error);
  }
  entryCard() {
    this.screen.card(
      `<h2>${tr('Mein Eintrag')}</h2><p><b class="lil left" id="rMe"></b></p><p class="note" id="rNote" role="alert"></p><button class="big alt" id="mName">${tr('Spitzname ändern')}</button><button class="big alt" id="mData">${tr('Was wird gespeichert?')}</button><button class="big alt bad" id="mLeave">${tr('Aussteigen')}</button><button class="big" id="mOk">${tr('Zurück')}</button>`,
      {
        mName: () => this.nameCard(),
        mData: () => this.dataCard(() => this.entryCard()),
        mLeave: async () => {
          const note = this.$('rNote'),
            gone = await this.leave();
          if (this.$('rNote') !== note) return;
          if (gone) this.card();
          else note.textContent = Ranking.problem('offline');
        },
        mOk: () => this.card()
      }
    );
    this.$('rMe').textContent = this.save.board.name;
  }
  dataCard(back) {
    this.screen.card(
      `<h2>${tr('Was wird gespeichert?')}</h2><p>${tr('Nur wenn du mitmachst: dein Spitzname, dein Level, deine Rekorde der Endlosfahrt, eine zufällige Kennung und wann du zuletzt da warst. Spitzname und Ergebnisse sind für alle sichtbar. Dein Spielstand bleibt auf deinem Gerät.')}</p><p>${tr('Gegen Missbrauch zählt der Server die Anfragen. Dafür merkt er sich einen verschlüsselten Kurzwert deiner Internetadresse, der nach einem Tag gelöscht wird.')}</p><p>${tr('Die Bestenliste läuft bei Cloudflare. Dorthin geht erst dann eine Anfrage, wenn du sie öffnest oder mitmachst.')}</p><p>${tr('„Aussteigen“ löscht deinen Eintrag sofort. Nach einem Jahr ohne Besuch passiert das von selbst.')}</p><p id="rWho"></p><button class="big" id="mOk">${tr('Zurück')}</button>`,
      { mOk: back }
    );
    this.$('rWho').textContent = Ranking.CONTACT && tr('Verantwortlich: {who}', { who: Ranking.CONTACT });
  }
}

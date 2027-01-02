// Karten über dem Spiel: Pause, Regeln, Niederlage, Spielerlevel, Wünsche und Neuanfang.
class Menu extends Part {
  static WHO = {
    r: 'Der rote Glibbi',
    R: 'Der dunkelrote Glibbi',
    o: 'Der orange Glibbi',
    y: 'Der gelbe Glibbi',
    g: 'Der grüne Glibbi',
    G: 'Der dunkelgrüne Glibbi',
    b: 'Der blaue Glibbi',
    c: 'Der hellblaue Glibbi',
    p: 'Der lila Glibbi',
    k: 'Der rosa Glibbi',
    w: 'Der weiße Glibbi',
    n: 'Der schwarze Glibbi',
    m: 'Der braune Glibbi'
  };

  constructor(game) {
    super(game);
    this.listen();
  }
  listen() {
    document.addEventListener('click', e => {
      const b = e.target.closest?.('.tog button');
      if (!b) return;
      const k = b.dataset.k;
      this.save[k] = !this.save[k];
      b.setAttribute('aria-pressed', this.save[k]);
      this.sound.wake();
      this.music.on = this.save.music;
      if (k === 'sound') this.sfx.park();
      if (k === 'buzz') this.sound.buzz(20);
      this.progress.store();
    });
  }
  lostCard() {
    if (this.$('game').hidden) return;
    const left = [this.level.board, ...(this.level.more || [])].flat().filter(Boolean).length,
      all = this.level.n * this.level.n * (this.level.special === 'gift' ? 2 : 1),
      pct = Math.floor(((all - left) / all) * 100),
      away = this.level.savedAs !== 'run',
      key = this.level.daily ? 'd' : this.level.photo ? 'p' : this.level.index,
      old = this.save.best[key] || 0,
      can = this.save.coins >= this.match.price,
      who = Menu.WHO[this.level.by?.c] || 'Der Glibbi';
    this.save.best[key] = Math.max(old, pct);
    const quit = () => {
        if (!away) this.save.streak = 0;
        this.progress.store();
      },
      near = pct >= 80;
    let ep = 0;
    if (!this.level.ep && this.level.index >= this.save.level) {
      ep = this.level.ep = Math.floor(pct / 10);
      this.save.xp += ep;
    }
    this.screen.card(
      `<h2>${near ? tr('So knapp!') : tr('Kein Platz mehr!')}</h2><canvas id="lostWho" width="300" height="300"></canvas><p><b class="lil left">${tr(left === 1 ? 'Nur noch ein Block' : pct >= 60 ? 'Nur noch {n} Blöcke' : 'Noch {n} Blöcke', { n: left })}</b><span class="bar"><i style="width:${pct}%"></i>${old ? `<u style="left:${Math.min(98, old)}%"></u>` : ''}</span>${old && pct > old ? tr('Neuer Rekord, vorher {n} %.', { n: old }) + ' ' : ''}${tr('{wer} mit {n} Schuss fand keinen Platz mehr.', { wer: tr(who), n: this.level.by?.a })}${this.level.rainReady ? ' ' + tr('Dein Regenbogen-Glibbi war noch bereit!') : ''}${ep ? ` <b>+${ep} ${tr('EP')}</b>` : ''}</p><button class="big" id="mAgain">${tr('Nochmal')}</button><button class="big alt" id="mCont" ${can ? '' : 'disabled'}>${tr('Weiterspielen')} <span class="c">${this.match.price}</span></button><p class="tiny">${tr('Jedes weitere Mal in diesem Level kostet doppelt so viel.')}</p><button class="big alt" id="mHome">${tr(away ? 'Hauptmenü' : 'Zur Insel')}</button>`,
      {
        mCont: () => this.match.rescue(),
        mAgain: () => {
          quit();
          this.match.again();
        },
        mHome: () => {
          quit();
          if (away) this.main.show();
          else this.home.show();
        }
      }
    );
    this.gfx.studio.portrait(this.$('lostWho'), this.level.by?.c || 'r');
    this.screen.layout();
    this.progress.store();
  }
  pauseCard() {
    if (!this.level || this.level.state !== 'play') return;
    this.level.state = 'pause';
    const away = this.level.savedAs !== 'run'; // Rätsel und Endlosfahrt beginnen im Hauptmenü
    const back = () => {
      this.level.state = 'play';
      this.screen.closeModal();
    };
    this.screen.card(
      `<h2>${tr('Pause')}</h2><button class="big" id="mBack">${tr('Weiterspielen')}</button>${this.toggles()}<button class="big alt" id="mRules">${tr('Spielregeln')}</button><button class="big alt" id="mAgain">${tr('Neu starten')}</button><button class="big alt" id="mHome">${tr(away ? 'Hauptmenü' : 'Zur Insel')}</button>`,
      {
        mBack: back,
        mRules: () =>
          this.rules(() => {
            this.level.state = 'play';
            this.pauseCard();
          }),
        mAgain: () => {
          if (this.level.moves > 2 && !away) this.save.streak = 0;
          this.match.again();
        },
        mHome: () => {
          this.level.state = 'play';
          this.progress.store();
          if (away) this.main.show();
          else this.home.show();
        }
      }
    );
  }
  // Schalter für Ton, Musik und Vibration
  toggles() {
    const all = { sound: tr('Ton'), music: tr('Musik'), buzz: tr('Vibration') };
    return `<div class="tog">${Object.entries(all)
      .map(([key, name]) => `<button data-k="${key}" aria-pressed="${this.save[key]}">${name}</button>`)
      .join('')}</div>`;
  }
  settingsCard() {
    const rate = () => tr(this.save.fps ? 'Bildrate aus' : 'Bildrate anzeigen');
    this.screen.card(
      `<h2>${tr('Einstellungen')}</h2>${this.toggles()}<button class="big alt" id="mRules">${tr('Spielregeln')}</button><button class="big alt" id="mTeach">${tr('Einführung wiederholen')}</button><button class="big alt" id="mBackup">${tr('Spielstand sichern')}</button><button class="big alt" id="mFps">${rate()}</button><button class="big alt" id="mZero">${tr('Neu anfangen')}</button><button class="big" id="mOk">${tr('Fertig!')}</button>`,
      {
        mRules: () => this.rules(() => this.settingsCard()),
        mTeach: () => {
          this.save.learn = {};
          this.progress.store();
          this.screen.closeModal();
          this.screen.tip(tr('Die Erklärungen kommen jetzt wieder, sobald sie passen.'), 4);
        },
        mFps: () => {
          this.save.fps = !this.save.fps;
          this.$('fps').hidden = !this.save.fps;
          this.$('mFps').textContent = rate();
          this.progress.store();
        },
        mBackup: () => this.backup.card(),
        mZero: () => this.zeroCard(),
        mOk: () => this.screen.closeModal()
      }
    );
  }
  zeroCard() {
    this.screen.card(
      `<h2>${tr('Neu anfangen?')}</h2><p>${tr('Dein ganzer Fortschritt wird gelöscht: Level, Münzen, Spielerlevel und alles Gekaufte.')}</p><button class="big alt" id="mKeep">${tr('Behalten')}</button><button class="big alt bad" id="mWipe">${tr('Alles löschen')}</button>`,
      {
        mKeep: () => this.settingsCard(),
        mWipe: () => {
          this.ranking.leave();
          this.progress.reset();
          this.screen.shownCoins = null;
          this.shop.wear();
          this.screen.closeModal();
          this.main.show();
          this.sfx.go();
        }
      }
    );
  }
  static hint(o) {
    return o.tier === 4 ? '???' : tr(o.name);
  }
  static chip(o) {
    return `<span class="chip r${o.tier}">${Menu.hint(o)}<em>${tr(Items.TIERS[o.tier])}</em></span>`;
  }
  rankCard() {
    if (this.progress.pending) return this.unlocks.celebrate();
    const r = Progress.rankOf(this.save.xp),
      next = Progress.UNLOCKS.filter(o => o.lv > this.save.rank),
      lvs = [...new Set(next.map(o => o.lv))].slice(0, 4);
    this.screen.card(
      `<h2>${tr('Spielerlevel {n}', { n: this.save.rank })}</h2><p><b class="lil left">${tr('Noch {n} EP', { n: r.need - r.xp })}</b><span class="bar"><i style="width:${(r.xp / r.need) * 100}%"></i></span>${tr('EP gibt es für Siege. Volltreffer, schwere Level und Siege im ersten Versuch zählen extra.')}</p>${
        lvs.length
          ? `<div class="road">${lvs
              .map(
                l =>
                  `<b class="lil">${l}</b><div>${next
                    .filter(o => o.lv === l)
                    .map(o => Menu.chip(o))
                    .join('')}</div>`
              )
              .join('')}</div>`
          : ''
      }<button class="big" id="mOk">${tr('Alles klar')}</button>`,
      { mOk: () => this.screen.closeModal() }
    );
  }
  rules(done) {
    this.screen.card(
      `<h2>${tr('So geht’s')}</h2><p>${tr('Tippe vorne einen Glibbi an. Er fährt einmal ums Bild und trifft den vordersten Block jeder Reihe, wenn die Farbe passt. Bleibt Munition übrig, braucht er einen Ablageplatz.')}</p><p>${tr('Verbundene fahren immer zusammen. Erst wenn beide leer sind, verschwinden sie. Bis dahin wartet der Leere mit einem Haken auf seinen Partner.')}</p><p>${tr('Nimmst du Glibbis direkt neben einem Eisblock, zählt er herunter und bricht bei 0. Unter Geistern steckt ein Glibbi, den du erst vorn erkennst.')}</p><p>${tr('Schießt sich ein Glibbi in einer Runde leer, ist das ein Volltreffer. Genug davon wecken den Regenbogen-Glibbi. Ab Level 6 suchst du ihm eine Farbe aus, und mit jeder Insel wird er stärker. Halte den Finger gedrückt, dann läuft das Band schneller.')}</p>${this.save.learn.shell || this.save.learn.portal || this.save.learn.bang ? `<p>${[this.save.learn.shell && tr('Muscheln brauchen zwei Treffer.'), this.save.learn.portal && tr('Ist das Portal offen, springt der nächste Glibbi von rechts nach links.'), this.save.learn.bang && tr('Knallbonbons reißen alle Nachbarn mit.')].filter(Boolean).join(' ')}</p>` : ''}<dl>${Object.keys(
        Boosters.LIST
      )
        .map(k => `<dt>${Boosters.ICON[k]}</dt><dd>${tr(Boosters.LIST[k].name)}: ${tr(Boosters.LIST[k].text)}</dd>`)
        .join('')}</dl><button class="big" id="mOk">${tr('Alles klar')}</button>`,
      {
        mOk: done
      }
    );
  }
  wishCard() {
    if (!this.wishes.open) {
      this.sfx.no();
      return this.screen.tip(tr('Wünsche gibt es ab Level 4.'), 3);
    }
    this.wishes.fill();
    this.screen.card(
      `<h2>${tr('Glibbi-Wünsche')}</h2><div class="wishes">${this.save.wish
        .map((w, i) => {
          const f = this.wishes.full(w);
          return `<div class="${f ? 'full' : ''}"><canvas id="wc${i}" width="200" height="200"></canvas><div><b class="lil">${this.wishes.name(w)}</b>${this.wishes.text(w)}<span class="bar"><i style="width:${(w.have / w.n) * 100}%"></i><em>${w.have}/${w.n}</em></span><span class="pay"><span class="c">${w.coins}</span><b>+${w.ep} ${tr('EP')}</b>${f ? `<button class="take" id="wt${i}">${tr('Einlösen')}</button>` : `<button class="swap" id="ws${i}">${tr('Tauschen')}</button>`}</span></div></div>`;
        })
        .join('')}</div><button class="big" id="mOk">${tr('Alles klar')}</button>`,
      Object.fromEntries([
        [
          'mOk',
          () => {
            this.screen.closeModal();
            this.home.refresh();
            if (this.progress.pending)
              setTimeout(
                () => this.home.free() || (this.progress.pending && !this.unlocks.running && this.unlocks.celebrate()),
                300
              );
          }
        ],
        ...this.save.wish.map((w, i) =>
          this.wishes.full(w)
            ? [
                'wt' + i,
                () => {
                  const o = this.wishes.claim(i);
                  if (!o) return;
                  this.sfx.hit(4);
                  this.sound.buzz(20);
                  this.screen.coins();
                  this.screen.rankBar();
                  this.home.refresh();
                  this.wishCard();
                }
              ]
            : [
                'ws' + i,
                () => {
                  this.wishes.swap(i);
                  this.sfx.pop();
                  this.home.refresh();
                  this.wishCard();
                }
              ]
        )
      ])
    );
    this.save.wish.forEach((w, i) => this.gfx.studio.portrait(this.$('wc' + i), w.who));
    this.screen.layout();
  }
}

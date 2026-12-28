// Tagesrätsel: ein Bild pro Tag, für alle dasselbe, mit Serie und Album.
class Daily extends Part {
  static FROM = 5; // ab so vielen geschafften Leveln

  get open() {
    return this.save.level >= Daily.FROM;
  }
  get solved() {
    return this.save.day.last >= LevelPlan.today();
  }
  // Angefangenes Rätsel von heute
  get run() {
    const run = this.save.dayRun;
    return run && run.daily === LevelPlan.today() ? run : null;
  }
  reward(level) {
    const { save, progress } = this,
      { day } = save,
      won = { i: save.level, got: 10, ep: 5, day: -1, gift: 0 };
    if (day.last >= level.daily) return won;
    day.streak = day.last === level.daily - 1 ? day.streak + 1 : 1;
    day.last = level.daily;
    day.best = Math.max(day.best, day.streak);
    day.album[level.name] = 1;
    this.wishes.note('day');
    Object.assign(won, { got: Daily.coinsFor(day.streak), ep: 35, day: day.streak });
    if (day.streak % 7 === 0) {
      won.gift = 1;
      won.got += 100;
      for (const id in Boosters.LIST) if (!progress.locked('boost', id)) save.boosts[id]++;
    }
    return won;
  }
  static coinsFor(streak) {
    return 60 + 10 * Math.min(7, streak);
  }

  card() {
    if (!this.open) {
      this.sfx.no();
      return this.screen.tip(tr('Das Tagesrätsel gibt es ab Level {n}.', { n: Daily.FROM + 1 }), 3);
    }
    const d = LevelPlan.today(),
      o = LevelPlan.dayInfo(d),
      s = this.save.day,
      solved = s.last >= d,
      run = s.last >= d - 1 ? s.streak : 0,
      n = run % 7 || (run && solved ? 7 : 0),
      next = LevelPlan.dayInfo(d + 1),
      goes = this.run;
    this.screen.card(
      `<h2>${tr(o.name)}</h2><canvas id="dayPic" width="450" height="450"></canvas><p>${solved ? tr('Gelöst! Morgen ist {name}:', { name: tr(next.name) }) + ' ' + tr(next.text) : tr(o.foe ? Match.SPECIAL[o.foe][1] : o.text)}</p><div class="week">${[1, 2, 3, 4, 5, 6, 7].map(i => `<i class="${i <= n ? 'on' : ''}">${i === 7 ? '<svg viewBox="0 0 24 24"><path d="M3 10h18v11H3zM2 6h20v5H2zM10 6h4v15h-4z" fill="currentColor"/><path d="M12 6C8 0 3 3 7 6zM12 6c4-6 9-3 5 0z" fill="currentColor"/></svg>' : i}</i>`).join('')}</div><p class="note">${run ? tr(run === 1 ? 'Serie: {n} Tag.' : 'Serie: {n} Tage.', { n: run }) + ' ' : ''}${solved ? '' : tr('Heute {n} Münzen und 35 EP.', { n: Daily.coinsFor(run + 1) }) + ' '}${tr('Am siebten Tag gibt es 100 Münzen und Booster dazu.')}</p>${solved ? `<button class="big" id="mOk">${tr('Bis morgen!')}</button>` : `<button class="big" id="mGo">${tr(goes ? 'Weiterspielen' : 'Los geht’s')}</button>`}<button class="big alt" id="mAlb">${tr('Album')} ${Object.keys(s.album).length}/${Picture.DAYS.length}</button>${solved ? '' : `<button class="big alt" id="mOk">${tr('Zurück')}</button>`}`,
      {
        mOk: () => this.screen.closeModal(),
        mAlb: () => this.album(),
        mGo: () => {
          this.screen.closeModal();
          this.home.go('day');
        }
      }
    );
    if (solved) Painter.picture(this.$('dayPic'), new Picture(o.pic).draw(20), 20);
    else Painter.mystery(this.$('dayPic'), 20);
  }
  album() {
    const a = this.save.day.album;
    this.screen.card(
      `<h2>${tr('Dein Album')}</h2><div class="album">${Picture.DAYS.map((k, i) => `<div><canvas id="alb${i}" width="160" height="160"></canvas>${a[k] ? tr(k) : '???'}</div>`).join('')}</div><p class="note">${tr('Jedes gelöste Tagesrätsel klebt sein Bild hier ein.')} ${tr(this.save.day.best === 1 ? 'Beste Serie: {n} Tag.' : 'Beste Serie: {n} Tage.', { n: this.save.day.best })}</p><button class="big" id="mOk">${tr('Zurück')}</button>`,
      { mOk: () => this.card() }
    );
    Picture.DAYS.forEach((k, i) => {
      if (a[k]) Painter.picture(this.$('alb' + i), new Picture(k).draw(16), 16);
      else Painter.mystery(this.$('alb' + i), 16);
    });
  }
}

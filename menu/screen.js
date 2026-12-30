// Alles Flache über der 3D-Bühne: Anzeigen, Hinweise, Karten, Münzregen und weiche Übergänge.
class Screen extends Part {
  constructor(game) {
    super(game);
    // ---------- Übergänge ----------
    // Hält das aktuelle Bild fest und blendet es über dem neuen aus. Wird es geschoben, gleitet die Bühne mit.
    this.shownCoins = null;
    this.counting = 0;
    this.pops = 0;
    // ---------- Oberfläche ----------
    this.tipTimer = null;
    this.closing = null;
    this.stage = this.$('stage');
  }

  // Große Schrift, die kurz auftaucht: oben im Bild oder in der Mitte
  popTop(text, big) {
    this.pop(text, [this.stage.clientWidth / 2, this.stage.clientHeight * 0.3], big);
  }
  popMiddle(text, big, height = 0.5) {
    this.pop(text, [this.stage.clientWidth / 2, this.stage.clientHeight * height], big);
  }
  showMatch(level) {
    const app = this.$('app').classList;
    app.remove('danger', 'fast', 'atHome');
    app.toggle('hard', !!level.hard);
    this.$('home').hidden = true;
    this.$('game').hidden = false;
    this.main.hide();
    this.closeModal();
    this.hud();
    this.layout();
  }
  // Überschrift im Level, auf der Endlosfahrt der Zählerstand
  levelTag() {
    const { level } = this;
    this.$('lvTag').textContent = level.endless
      ? tr('{n} Blöcke', { n: level.cleared })
      : level.photo
        ? tr('Eigenes Bild')
        : level.daily
          ? tr('Tagesrätsel')
          : tr('Level {n}', { n: level.index + 1 });
  }
  veil(slide = 0) {
    if (!this.stage.width || !this.stage.clientWidth) return;
    const v = this.$('veil');
    if (this.$('home').hidden) {
      if (!this.level) return;
      this.gfx.render(0, this.boosters.mode, Level.BELT);
    } else if (this.world.land >= 0) this.world.render(0);
    else return;
    v.width = this.stage.width >> 1;
    v.height = this.stage.height >> 1;
    v.getContext('2d').drawImage(this.stage, 0, 0, v.width, v.height);
    v.hidden = false;
    v.getAnimations().forEach(a => a.cancel());
    const o = { duration: slide ? 420 : 380, easing: slide ? 'cubic-bezier(.3,.8,.3,1)' : 'ease-out', fill: 'both' },
      go = calm =>
        v.animate(
          slide && !calm
            ? [{ transform: 'none' }, { transform: `translateX(${-slide * 100}%)` }]
            : [{ opacity: 1 }, { opacity: 0 }],
          o
        ),
      calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    go(calm).onfinish = () => {
      v.hidden = true;
    };
    if (slide && !calm)
      this.stage.animate([{ transform: `translateX(${slide * 100}%)` }, { transform: 'none' }], {
        duration: 420,
        easing: o.easing
      });
  }
  coins() {
    // Zähler läuft hoch statt zu springen
    clearInterval(this.counting);
    const put = v => {
      this.shownCoins = v;
      this.$('coinG').textContent = this.$('coinH').textContent = Math.round(v);
    };
    if (this.shownCoins === null || this.save.coins <= this.shownCoins || document.hidden) return put(this.save.coins);
    const a = this.shownCoins,
      b = this.save.coins,
      t0 = performance.now();
    this.counting = setInterval(() => {
      const t = Math.min(1, (performance.now() - t0) / 600);
      put(a + (b - a) * (1 - (1 - t) ** 3));
      if (t >= 1) clearInterval(this.counting);
    }, 33);
  }
  coinRain(el) {
    // Münzen fliegen vom Gewinn zum Zähler
    const box = this.$('app').getBoundingClientRect(),
      a = el.getBoundingClientRect(),
      b = this.$('coinH').parentNode.getBoundingClientRect(),
      x = a.left - box.left + 18,
      y = a.top - box.top + 16,
      dx = b.left - box.left + 18 - x,
      dy = b.top - box.top + 18 - y;
    for (let i = 0; i < 9; i++) {
      const c = document.createElement('i');
      c.className = 'fly';
      c.style.cssText = `left:${x - 14}px;top:${y - 14}px`;
      this.$('app').append(c);
      const sx = Math.sin(i * 2.4) * 60,
        sy = Math.cos(i * 2.4) * 40;
      c.animate(
        [
          { transform: 'scale(.4)', opacity: 0 },
          { transform: `translate(${sx}px,${sy}px)`, opacity: 1, offset: 0.3, easing: 'cubic-bezier(.5,0,.8,.5)' },
          { transform: `translate(${dx}px,${dy}px) scale(.8)`, opacity: 1 }
        ],
        { duration: 820, delay: i * 45, fill: 'both', easing: 'ease-out' }
      ).onfinish = () => {
        c.remove();
        this.sound.tone(1250 + i * 70, 1500 + i * 70, 0.07, 0.05, 'triangle');
      };
    }
    setTimeout(() => this.coins(), 760);
  }
  layout() {
    if (!this.$('home').hidden && this.stage.clientWidth && this.world.land >= 0)
      return this.world.resize(
        this.stage.clientWidth,
        this.stage.clientHeight,
        this.$('homeTop').offsetHeight + 4,
        this.$('homeBot').offsetHeight + 4
      );
    if (this.$('game').hidden || !this.level || !this.stage.clientWidth) return;
    const top = (parseFloat(getComputedStyle(document.querySelector('#game .hud')).top) || 8) + 46;
    this.gfx.resize(this.stage.clientWidth, this.stage.clientHeight, top, this.$('boosts').offsetHeight);
    const [x, y] = this.gfx.project(...this.gfx.mateSpot);
    this.$('helpB').style.cssText = `left:${Math.min(this.stage.clientWidth - 36, x)}px;top:${y}px`;
  }
  boxOf(id) {
    return () => {
      const a = this.$('app').getBoundingClientRect(),
        r = this.$(id).getBoundingClientRect();
      return [r.left - a.left - 6, r.top - a.top - 6, r.width + 12, r.height + 12];
    };
  }
  pop(text, [x, y], big = 1) {
    const e = document.createElement('div');
    e.className = 'pop lil';
    e.textContent = text;
    e.style.cssText = `left:${Math.max(95, Math.min(this.stage.clientWidth - 95, x))}px;top:${Math.max(110, y - 26)}px;font-size:${24 + Math.min(5, big) * 4}px;rotate:${this.pops++ % 2 ? 4 : -4}deg`;
    this.$('app').append(e);
    setTimeout(() => e.remove(), 1000);
  }
  hideTip() {
    this.$('tip').classList.remove('on');
  }
  tip(t, s = 2) {
    const el = this.$('tip');
    el.firstElementChild.textContent = t;
    el.classList.add('on');
    clearTimeout(this.tipTimer);
    this.tipTimer = setTimeout(() => el.classList.remove('on'), s * 1000);
  }
  hud() {
    // nach einem Sieg zählt der Münzregen den Zähler hoch
    if (this.$('home').hidden || this.$('cheer').hidden) this.coins();
    if (this.level) this.levelTag();
    if (!this.$('game').hidden) this.companions.show();
    const need = this.level ? this.level.rainNeed : Level.RAIN.normal,
      m = (this.level && this.level.meter) || 0;
    this.$('streak').hidden = !this.save.streak;
    this.$('streak').textContent =
      this.save.streak > 1
        ? tr('{n} Siege in Folge: 2 Volltreffer geschenkt', { n: this.save.streak })
        : tr('Sieg! Ein Volltreffer geschenkt');
    this.$('boosts').innerHTML =
      `<button class="boost rain ${m >= need ? 'full' : ''} ${this.rainbow.aiming ? 'on' : ''}" id="b-rain" style="--f:${(m / need) * 360}deg" aria-label="${tr('Regenbogen-Glibbi, {m} von {n} Volltreffern', { m, n: need })}"><b class="lil">${this.rainbow.aiming ? '✕' : m >= need ? tr('Los!') : m + '/' + need}</b></button>` +
      Object.keys(Boosters.LIST)
        .sort((a, b) => Boosters.LIST[a].lv - Boosters.LIST[b].lv)
        .map(k =>
          this.progress.locked('boost', k)
            ? `<button class="boost lock" id="b-${k}" aria-label="${tr(Boosters.LIST[k].name)}, ${tr('Ab Spielerlevel {n}', { n: Boosters.LIST[k].lv })}">${Boosters.ICON[k]}<b>${tr('Level {n}', { n: Boosters.LIST[k].lv })}</b></button>`
            : `<button class="boost ${this.boosters.mode === k ? 'on' : ''}" id="b-${k}" aria-label="${tr(Boosters.LIST[k].name)}">${Boosters.ICON[k]}<i class="${this.save.boosts[k] ? '' : 'buy'}">${this.save.boosts[k] || Boosters.LIST[k].cost}</i></button>`
        )
        .join('');
    const fresh = Object.keys(this.save.fresh).length;
    this.$('newN').hidden = !fresh;
    this.$('newN').textContent = fresh;
    this.$('b-rain').onclick = () => this.rainbow.use();
    for (const k in Boosters.LIST) this.$('b-' + k).onclick = () => this.boosters.use(k);
  }
  card(html, acts) {
    const m = this.$('modal');
    clearTimeout(this.closing);
    m.classList.remove('out');
    m.innerHTML = `<div class="card" role="dialog" aria-modal="true">${html}</div>`;
    m.hidden = false;
    for (const id in acts)
      this.$(id).onclick = () => {
        this.sound.wake();
        acts[id]();
      };
    m.querySelector('button')?.focus({ preventScroll: true });
  }
  // Kein Zugriff auf die Zwischenablage: Link zum Selbstkopieren zeigen
  linkCard(link, back) {
    this.card(
      `<h2>${tr('Dein Link')}</h2><p>${tr('Halte den Finger auf den Text und wähle „Kopieren“.')}</p><textarea id="phLink" readonly rows="5"></textarea><button class="big" id="mOk">${tr('Zurück')}</button>`,
      { mOk: back }
    );
    this.$('phLink').value = link;
    this.$('phLink').onclick = e => e.target.select();
  }
  closeModal() {
    const m = this.$('modal');
    if (m.hidden || m.classList.contains('out')) return;
    m.classList.add('out');
    this.closing = setTimeout(() => {
      m.hidden = true;
      m.classList.remove('out');
    }, 170);
  }
  // Leiste oben in der Mitte: Stern mit Spielerlevel und Erfahrung
  rankBar(xp = this.save.xp, at = this.save.rank) {
    const r = Progress.rankOf(xp),
      full = r.l > at;
    this.$('rankN').textContent = at;
    this.$('rankB').style.width = (full ? 100 : (r.xp / r.need) * 100) + '%';
    this.$('rankT').textContent = full ? tr('Levelaufstieg!') : `${r.xp}/${r.need} ${tr('EP')}`;
  }
}

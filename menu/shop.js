// Der Laden. Bezahlt wird nur mit Spielmünzen. Deko, Tiere und Kostüme sind reine Zierde,
// Booster verbrauchen sich, Ausbauten wirken außerhalb der Rätsel.
class Shop extends Part {
  static TABS = [
    ['deco', 'Deko'],
    ['pet', 'Tiere'],
    ['hat', 'Kostüme'],
    ['boost', 'Booster'],
    ['up', 'Ausbau']
  ];
  static LIST = { deco: Items.DECO, pet: Items.PET, hat: Items.HAT, up: Items.UP };
  static LOCK =
    '<svg class="lk" viewBox="0 0 24 24"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="#fff" stroke-width="3"/><rect x="4" y="10" width="16" height="12" rx="3" fill="#fff"/></svg>';

  constructor(game) {
    super(game);
    this.el = this.$('shop');
    this.tab = 'deco';
    this.pick = null;
    this.closing = null;
    this.visited = new Set();
  }
  info(id) {
    return (this.tab === 'boost' ? Boosters.LIST : Shop.LIST[this.tab])[id];
  }
  secret(id) {
    return this.info(id).tier === 4 && this.progress.locked(this.tab, id);
  }
  title(id) {
    return this.secret(id) ? '???' : tr(this.info(id).name);
  }
  owned(id) {
    return this.save.own[id] || 0;
  }
  placed(id) {
    return Object.values(this.save.deco).reduce((n, l) => n + Object.values(l).filter(x => x === id).length, 0);
  }
  free(id) {
    return this.owned(id) - this.placed(id);
  }
  here() {
    return this.save.deco[this.home.shown] || (this.save.deco[this.home.shown] = {});
  }
  // Ware einer anderen Jahreszeit, noch nicht gekauft
  away(id) {
    return this.progress.away(this.tab, id) && !this.owned(id);
  }
  // Reihenfolge im Regal: Ware der Jahreszeit zuerst, dann nach Spielerlevel, zuletzt was gerade nicht zu haben ist
  shelf(id) {
    const { lv, season } = this.info(id);
    return lv + (this.away(id) ? 1000 : season && this.season.has(season) ? -1000 : 0);
  }
  slots() {
    return Items.slots(this.save.up.platz);
  }
  dress() {
    return this.world.residents.dress(
      this.here(),
      Object.keys(Items.PET).filter(id => this.owned(id)),
      this.save.hat,
      this.slots(),
      this.companions.friends
    );
  }
  wear() {
    return this.gfx.dolls.wear(this.save.hat);
  }
  pay(n) {
    if (this.save.coins < n) {
      this.sfx.no();
      return false;
    }
    this.save.coins -= n;
    this.sfx.hit(3);
    this.sound.buzz(20);
    this.progress.store();
    this.screen.hud();
    return true;
  }
  // Was die Fußleiste zum gewählten Stück anbietet: [Beschriftung, Aktion, gesperrt, Zweitfarbe]
  offers(id) {
    const { season } = this.info(id),
      gone = this.progress.away(this.tab, id);
    if (gone && !this.owned(id))
      return {
        name: this.title(id),
        text: tr('Das gibt es nur zu seiner Zeit. Es kommt jedes Jahr wieder.'),
        acts: [[tr(Season.LIST[season].when), () => {}, 1]]
      };
    if (this.progress.locked(this.tab, id))
      return {
        name: this.title(id),
        text: this.secret(id)
          ? tr('Verboten. Niemand weiß, was hier steckt. Ab Spielerlevel {n}.', { n: this.info(id).lv })
          : tr('Wird auf Spielerlevel {n} freigeschaltet und kostet dann {cost} Münzen.', {
              n: this.info(id).lv,
              cost: this.info(id).cost[0] || this.info(id).cost
            }),
        acts: [[tr('Ab Spielerlevel {n}', { n: this.info(id).lv }), () => {}, 1]]
      };
    const buy = (price, then, word = tr('Kaufen')) => [
      `${word} <span class="c">${price}</span>`,
      () => {
        if (this.pay(price)) {
          then();
          this.progress.store();
          this.draw();
        }
      },
      this.save.coins < price
    ];
    if (this.tab === 'boost') {
      const b = Boosters.LIST[id],
        three = Math.round((b.cost * 2.6) / 10) * 10;
      return {
        name: tr(b.name),
        text: tr(b.text) + ' ' + tr('Du hast {n}.', { n: this.save.boosts[id] }),
        acts: [
          buy(
            b.cost,
            () => {
              this.save.boosts[id]++;
            },
            tr('1 Stück')
          ),
          buy(
            three,
            () => {
              this.save.boosts[id] += 3;
            },
            tr('3 Stück')
          )
        ]
      };
    }
    const it = Shop.LIST[this.tab][id];
    if (this.tab === 'up') {
      const n = this.save.up[id] || 0,
        max = n >= it.cost.length;
      return {
        name: tr(it.name),
        text: max
          ? it.text(n) + ' ' + tr('Voll ausgebaut.')
          : (n ? it.text(n) + ' ' + tr('Danach:') + ' ' : '') + it.text(n + 1),
        acts: max
          ? []
          : [
              buy(
                it.cost[n],
                () => {
                  this.save.up[id] = n + 1;
                },
                tr('Ausbauen')
              )
            ]
      };
    }
    const more =
      this.save.coins < it.cost ? ' ' + tr('Dir fehlen noch {n} Münzen.', { n: it.cost - this.save.coins }) : '';
    const only = season ? ' ' + tr('Nur für kurze Zeit: {name}.', { name: tr(Season.LIST[season].name) }) : '';
    if (this.tab === 'hat')
      return {
        name: tr(it.name),
        text: this.owned(id)
          ? tr('Alle Glibbis können ihn tragen, auch im Level.')
          : tr('Für alle Glibbis, auf der Insel und im Level.') + only + more,
        acts: this.owned(id)
          ? [
              [
                tr(this.save.hat === id ? 'Ablegen' : 'Anziehen'),
                () => {
                  this.save.hat = this.save.hat === id ? '' : id;
                  this.wear();
                  this.sfx.go();
                  this.progress.store();
                  this.draw();
                }
              ]
            ]
          : [
              buy(it.cost, () => {
                this.save.own[id] = 1;
                this.save.hat = id;
                this.wear();
              })
            ]
      };
    if (this.tab === 'pet')
      return {
        name: tr(it.name),
        text: tr('Läuft auf allen deinen Inseln herum.') + (this.owned(id) ? '' : more),
        acts: this.owned(id)
          ? [[tr('Ansehen'), () => this.close()]]
          : [
              buy(it.cost, () => {
                this.save.own[id] = 1;
              })
            ]
      };
    const f = this.free(id),
      acts = [];
    if (f > 0)
      acts.push([
        tr('Aufstellen'),
        () => {
          this.close();
          this.place(id);
        }
      ]);
    if (!gone)
      acts.push(
        f > 0
          ? [
              `${tr('Noch eins')} <span class="c">${it.cost}</span>`,
              () => {
                if (this.pay(it.cost)) {
                  this.save.own[id] = this.owned(id) + 1;
                  this.progress.store();
                  this.draw();
                }
              },
              this.save.coins < it.cost,
              1
            ]
          : buy(it.cost, () => {
              this.save.own[id] = this.owned(id) + 1;
            })
      );
    return {
      name: tr(it.name),
      text: this.owned(id)
        ? tr('Du hast {n}, davon {used} aufgestellt.', { n: this.owned(id), used: this.placed(id) })
        : tr('Such dir danach einen Platz auf der Insel aus.') + only + more,
      acts
    };
  }
  draw() {
    const ids = Object.keys(this.tab === 'boost' ? Boosters.LIST : Shop.LIST[this.tab]).sort(
      (a, b) => this.shelf(a) - this.shelf(b)
    );
    if (!ids.includes(this.pick)) this.pick = ids.find(id => this.save.fresh[id]) || ids[0];
    const scroll = this.el.querySelector('.sgrid')?.scrollTop || 0,
      same = this.el.dataset.tab === this.tab;
    this.el.dataset.tab = this.tab;
    this.visited.add(this.tab);
    const o = this.offers(this.pick);
    const state = id => {
      if (this.away(id)) return `<span class="lvl">${tr(Season.LIST[this.info(id).season].when)}</span>`;
      if (this.progress.locked(this.tab, id))
        return `<span class="lvl">${Shop.LOCK}${tr('Level {n}', { n: this.info(id).lv })}</span>`;
      if (this.tab === 'boost') return `<span class="c">${Boosters.LIST[id].cost}</span>`;
      const it = Shop.LIST[this.tab][id];
      if (this.tab === 'up') {
        const n = this.save.up[id] || 0;
        return n >= it.cost.length
          ? `<span class="have">${tr('Fertig')}</span>`
          : `<span class="c">${it.cost[n]}</span>`;
      }
      if (this.tab === 'hat' && this.save.hat === id) return `<span class="have">${tr('Angezogen')}</span>`;
      return this.owned(id)
        ? `<span class="have">${tr(this.tab === 'deco' && this.free(id) ? 'Im Lager' : 'Gekauft')}</span>`
        : `<span class="c">${it.cost}</span>`;
    };
    this.el.innerHTML = `<div class="shead"><div class="coin">${this.save.coins}</div><b class="lil">${tr('Shop')}</b><button class="round" id="shopX" aria-label="${tr('Schließen')}"><svg viewBox="0 0 22 22"><path d="M4 4l14 14M18 4L4 18" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg></button></div>
      <div class="stabs" role="tablist">${Shop.TABS.map(([k, t]) => `<button role="tab" data-t="${k}" aria-selected="${k === this.tab}">${tr(t)}${Object.keys(k === 'boost' ? Boosters.LIST : Shop.LIST[k]).some(id => this.save.fresh[id]) ? '<i></i>' : ''}</button>`).join('')}</div>
      <div class="sgrid">${ids.map(id => `<button class="item r${this.info(id).tier} ${id === this.pick ? 'on' : ''} ${this.progress.locked(this.tab, id) || this.away(id) ? 'lock' : ''}" data-i="${id}"><em>${tr(this.info(id).season ? Season.LIST[this.info(id).season].name : Items.TIERS[this.info(id).tier])}</em>${this.save.fresh[id] ? `<u>${tr('Neu')}</u>` : ''}${this.tab === 'boost' ? Boosters.ICON[id] : this.tab === 'up' ? Boosters.UPGRADE_ICON[id] : '<canvas width="160" height="160"></canvas>'}${this.title(id)}${state(id)}</button>`).join('')}</div>
      <div class="sbar"><p><b class="lil">${o.name}</b> <em class="r${this.info(this.pick).tier}">${tr(Items.TIERS[this.info(this.pick).tier])}</em><br>${o.text}</p><div class="acts">${o.acts.map((a, i) => `<button class="big ${a[3] ? 'alt' : ''}" data-a="${i}" ${a[2] ? 'disabled' : ''}>${a[0]}</button>`).join('')}</div></div>`;
    if (same) this.el.querySelector('.sgrid').scrollTop = scroll;
    if (this.tab !== 'boost' && this.tab !== 'up') {
      this.el
        .querySelectorAll('.item')
        .forEach(b => this.gfx.studio.thumb(this.tab, b.dataset.i, b.querySelector('canvas')));
      this.screen.layout();
    }
    this.$('shopX').onclick = () => this.close();
    this.el.querySelectorAll('[data-t]').forEach(b => {
      b.onclick = () => {
        this.tab = b.dataset.t;
        this.pick = null;
        this.sfx.pop();
        this.draw();
      };
    });
    this.el.querySelectorAll('[data-i]').forEach(b => {
      b.onclick = () => {
        this.pick = b.dataset.i;
        delete this.save.fresh[this.pick];
        this.sfx.pop();
        this.draw();
      };
    });
    this.el.querySelectorAll('[data-a]').forEach(b => {
      b.onclick = () => o.acts[b.dataset.a][1]();
    });
  }
  open(t) {
    this.stop();
    if (t) this.tab = t;
    clearTimeout(this.closing);
    this.el.classList.remove('out');
    this.el.hidden = false;
    this.draw();
  }
  close() {
    if (this.el.hidden || this.el.classList.contains('out')) return;
    for (const k of this.visited)
      for (const id in k === 'boost' ? Boosters.LIST : Shop.LIST[k]) delete this.save.fresh[id];
    this.visited.clear();
    this.progress.store();
    this.home.refresh();
    this.screen.hud();
    this.screen.layout();
    this.dress();
    this.el.classList.add('out');
    this.closing = setTimeout(() => {
      this.el.hidden = true;
      this.el.classList.remove('out');
    }, 230);
  }
  // ---------- Aufstellen ----------
  place(id, from = null) {
    this.$('homeBot').hidden = true;
    let b = this.$('placeB');
    if (!b) {
      b = document.createElement('button');
      b.id = 'placeB';
      b.className = 'big alt';
      b.textContent = tr('Abbrechen');
      this.$('home').append(b);
    }
    b.hidden = false;
    b.onclick = () => this.stop();
    this.screen.tip(tr('Tippe auf einen leuchtenden Platz.'), 6);
    this.world.startPlacing(slot => {
      const l = this.here(),
        was = l[slot];
      if (from !== null) {
        delete l[from];
        if (was && slot !== from) l[from] = was;
      }
      l[slot] = id;
      this.progress.store();
      this.stop();
      this.world.residents.settle(slot);
      this.sfx.smash();
      this.home.refresh();
      if (was && from === null)
        this.screen.tip(tr('{name} liegt jetzt im Lager.', { name: tr(Items.DECO[was].name) }), 3);
    });
  }
  stop() {
    if (this.world.placing) this.$('tip').classList.remove('on');
    this.world.startPlacing(null);
    this.$('homeBot').hidden = false;
    if (this.$('placeB')) this.$('placeB').hidden = true;
    this.dress();
    this.screen.layout();
  }
  decoCard(slot, id) {
    this.sfx.go();
    this.screen.card(
      `<h2>${tr(Items.DECO[id].name)}</h2><button class="big" id="dMove">${tr('Versetzen')}</button>${id === 'laterne' ? `<button class="big alt" id="dLamp">${tr('Licht an oder aus')}</button>` : ''}<button class="big alt" id="dStore">${tr('Einlagern')}</button><button class="big alt" id="dNo">${tr('Zurück')}</button>`,
      {
        dMove: () => {
          this.screen.closeModal();
          this.place(id, slot);
        },
        dStore: () => {
          delete this.here()[slot];
          this.progress.store();
          this.dress();
          this.sfx.park();
          this.screen.closeModal();
        },
        dNo: () => this.screen.closeModal(),
        ...(id === 'laterne'
          ? {
              dLamp: () => {
                this.world.residents.switchLamp(slot);
                this.sfx.pop();
                this.screen.closeModal();
              }
            }
          : {})
      }
    );
  }
}

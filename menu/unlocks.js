// Feier beim Levelaufstieg: zeigt jedes neue Stück in der Kiste.
class Unlocks extends Part {
  constructor(game) {
    super(game);
    this.running = false;
    this.listen();
  }
  listen() {
    this.$('reveal').onclick = () => {
      this.sound.wake();
      this.chest.tap();
    };
  }
  async celebrate(then) {
    // alles seit dem letzten Mal: erst der Levelaufstieg, dann jedes neue Stück, das seltenste zuletzt
    if (this.running || !this.progress.pending) return then?.();
    this.running = true;
    const from = this.save.rank,
      to = Progress.rankOf(this.save.xp).l;
    let gold = 0;
    for (let l = from + 1; l <= to; l++) gold += 30 + 5 * l;
    const friends = this.companions.meet();
    const list = [...this.progress.late, ...Progress.UNLOCKS.filter(o => o.lv > from && o.lv <= to)].sort(
      (a, b) => a.tier - b.tier || a.lv - b.lv
    );
    this.save.rank = to;
    this.save.cat = 3;
    this.save.coins += gold;
    list.forEach(o => {
      this.save.fresh[o.id] = 1;
      if (o.kind === 'boost') this.save.boosts[o.id] += 2;
    });
    this.progress.store();
    this.screen.closeModal();
    this.home.quiet();
    this.$('app').classList.add('rv');
    let skip = false;
    this.$('rvSkip').hidden = list.length < 3;
    this.$('rvSkip').onclick = e => {
      e.stopPropagation();
      skip = true;
      show.end();
    };
    const show = { end() {} },
      play = o =>
        new Promise(ok => {
          show.end = ok;
          this.chest.show(o).then(ok);
        });
    this.chest.size(this.screen.stage.clientWidth, this.screen.stage.clientHeight);
    for (const o of friends) await play(o);
    if (to > from) await play({ kind: 'level', level: to, tier: 0, text: `<span class="c">+${gold}</span>` });
    for (const o of list) {
      if (skip) break;
      await play({
        ...o,
        icon: o.kind === 'boost' ? Boosters.ICON[o.id] : o.kind === 'up' ? Boosters.UPGRADE_ICON[o.id] : '',
        text:
          o.kind === 'boost'
            ? `${tr(Boosters.LIST[o.id].text)} <b>${tr('2 Stück geschenkt!')}</b>`
            : `${tr('Ab jetzt im Shop für')} <span class="c">${o.cost}</span>`
      });
    }
    this.chest.stop();
    this.$('app').classList.remove('rv');
    this.running = false;
    this.screen.hud();
    this.screen.rankBar();
    this.home.refresh();
    this.shop.dress();
    this.screen.layout();
    this.world.render(0);
    if (then) return then();
    if (!this.save.learn.shop) {
      this.save.learn.shop = 1;
      this.progress.store();
      this.coach.show({
        title: tr('Dein Shop'),
        text: tr('Hier kaufst du, was du freigeschaltet hast. Schau mal rein!'),
        at: this.screen.boxOf('shopB'),
        act: () => this.$('shopB').click(),
        later: tr('Später')
      });
    }
  }
}

// Begrüßt eine neue Jahreszeit und zeigt, was es nur jetzt im Shop gibt.
class Seasons extends Part {
  static FROM = 2; // Spielerlevel, ab dem es Ware der Jahreszeit gibt

  get items() {
    return ['hat', 'deco'].flatMap(kind =>
      Object.keys(Progress.LIST[kind])
        .filter(id => this.season.has(Progress.LIST[kind][id].season))
        .map(id => ({ kind, id }))
    );
  }
  // Neue Jahreszeit: einmal zeigen. Gibt zurück, ob die Karte offen ist
  greet() {
    const { save, season } = this;
    if (save.rank < Seasons.FROM || save.season === season.key) return false;
    save.season = season.key;
    for (const { id } of this.items) if (!save.own[id]) save.fresh[id] = 1;
    this.progress.store();
    this.main.refresh();
    this.card();
    return true;
  }
  card() {
    const { items } = this;
    this.sfx.win();
    this.screen.card(
      `<h2>${tr(this.season.info.hello)}</h2><div class="album mine seasonal">${items.map(({ kind, id }) => `<button data-s="${id}"><canvas width="160" height="160"></canvas>${tr(Progress.LIST[kind][id].name)}</button>`).join('')}</div><p>${tr('Das gibt es nur für kurze Zeit im Shop. Was du kaufst, behältst du.')}</p><button class="big" id="mGo">${tr('Zum Shop')}</button><button class="big alt" id="mNo">${tr('Später')}</button>`,
      { mGo: () => this.visit(items[0]), mNo: () => this.screen.closeModal() }
    );
    this.$('modal')
      .querySelectorAll('[data-s]')
      .forEach((b, i) => {
        this.gfx.studio.thumb(items[i].kind, items[i].id, b.firstElementChild);
        b.onclick = () => this.visit(items[i]);
      });
    this.screen.layout();
  }
  visit({ kind, id }) {
    this.screen.closeModal();
    this.shop.pick = id;
    this.shop.open(kind);
  }
}

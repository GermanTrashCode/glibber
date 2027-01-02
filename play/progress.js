// Was der Spieler erreicht hat: Spielstand, Erfahrung, Spielerlevel und was damit freigeschaltet ist.
// Siege geben Erfahrung, jedes Spielerlevel schaltet Neues frei. Gekauft wird es danach mit Münzen.
class Progress extends Part {
  static LIST = { deco: Items.DECO, pet: Items.PET, hat: Items.HAT, boost: Boosters.LIST, up: Items.UP };
  // Alles Freischaltbare in der Reihenfolge der Spielerlevel, ohne die Ware der Jahreszeiten
  static UNLOCKS = Object.entries(Progress.LIST)
    .flatMap(([kind, list]) =>
      Object.entries(list)
        .filter(([, item]) => !item.season)
        .map(([id, { name, lv, tier, cost }]) => ({
          kind,
          id,
          name,
          lv,
          tier,
          cost: cost[0] || cost
        }))
    )
    .sort((a, b) => a.lv - b.lv || a.tier - b.tier);

  constructor(game) {
    super(game);
    this.current = Save.load();
    this.showNewHats();
  }
  static xpFor(level) {
    return 35 + 4 * (level - 1);
  }
  // Spielerlevel zu einer Menge Erfahrung: { l: Level, xp: Rest, need: bis zum nächsten }
  static rankOf(xp) {
    let l = 1;
    while (xp >= Progress.xpFor(l)) xp -= Progress.xpFor(l++);
    return { l, xp, need: Progress.xpFor(l) };
  }
  // später ergänzte Kostüme auch in alten Spielständen als neu zeigen
  showNewHats() {
    const save = this.current;
    if (save.cat < 2 && save.rank > 1)
      for (const id of Items.NEW2) if (Items.HAT[id].lv <= save.rank) save.fresh[id] = 1;
    save.cat = Math.max(save.cat, save.rank < Progress.LATE ? 3 : 2);
  }
  // Ab diesem Spielerlevel gibt es die Ware aus MoreItems. Wer beim Update schon weiter war, packt sie nachträglich aus
  static LATE = Math.min(...Object.values(MoreItems.PLAN).map(([lv]) => lv));
  get late() {
    const { save } = this;
    return save.cat < 3 ? Progress.UNLOCKS.filter(o => MoreItems.PLAN[o.id] && o.lv <= save.rank) : [];
  }
  store() {
    const { level, save } = this;
    // Ohne offenes Level bleibt das zuletzt angefangene gespeichert
    if (level) save[level.savedAs] = level.state === 'play' ? level : null;
    if (Save.isStale) return this.refresh();
    Save.write(save);
    this.move.keep();
  }
  // Beim Start: Liegt in der zweiten Kopie mehr, ist der gewöhnliche Speicher zurückgefallen
  async recover() {
    const copy = await Vault.get();
    if (!copy || copy.xp < this.save.xp) return Save.keepCopy(this.current);
    if (copy.xp === this.save.xp || !this.main.on) return;
    this.replace(Save.clean(copy));
    this.shop.wear();
    this.screen.shownCoins = null;
    this.main.show();
  }
  // Das Spiel war noch in einem zweiten Fenster offen und ist dort weiter: neu laden statt überschreiben
  refresh() {
    if (Save.isStale && !document.hidden) location.reload();
  }
  reset() {
    this.replace(Save.blank());
  }
  replace(save) {
    this.game.level = null;
    Object.assign(this.current, save);
    Save.write(this.current, true);
    this.move.keep();
  }
  locked(kind, id) {
    const { save } = this;
    return Progress.LIST[kind][id].lv > save.rank && !save.own[id] && !save.up[id];
  }
  // Ware einer anderen Jahreszeit, die man noch nicht hat
  away(kind, id) {
    const { season } = Progress.LIST[kind][id];
    return !!season && !this.season.has(season);
  }
  // Ein Levelaufstieg oder ein neuer Begleiter wartet noch auf seine Feier
  get pending() {
    return (
      Progress.rankOf(this.save.xp).l > this.save.rank || this.companions.waiting.length > 0 || this.late.length > 0
    );
  }
}

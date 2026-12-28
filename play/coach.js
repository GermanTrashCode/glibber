// Scheinwerfer zum Mitmachen: Das Spiel hält an, eine Stelle leuchtet, ein Tipp darauf macht weiter.
class Coach extends Part {
  constructor(game) {
    super(game);
    this.el = this.$('coach');
    this.hole = this.$('coHole');
    this.box = this.$('coBox');
    this.hand = this.$('coHand');
    this.cur = null;
    this.listen();
  }
  hide() {
    this.cur = null;
    this.el.hidden = true;
  }
  get on() {
    return !!this.cur;
  }
  listen() {
    this.el.addEventListener('pointerdown', e => {
      e.stopPropagation();
      if (!this.cur || e.target.closest('#coOk')) return;
      const r = this.el.getBoundingClientRect(),
        [x, y, w, h] = this.cur.at(),
        px = e.clientX - r.left,
        py = e.clientY - r.top,
        p = 10;
      if (this.cur.act && px > x - p && px < x + w + p && py > y - p && py < y + h + p) {
        this.cur.hit = 1;
      } else {
        this.sfx.no();
        this.box.animate([{ translate: '0' }, { translate: '-7px' }, { translate: '7px' }, { translate: '0' }], 220);
      }
    });
    this.el.addEventListener('click', e => {
      e.stopPropagation();
      this.sound.wake();
      if (!this.cur) return;
      if (e.target.closest('#coOk')) return this.done(false);
      if (this.cur.hit) this.done(true);
    });
  }
  // at: liefert [x, y, breite, höhe], act: läuft beim Tippen in den Scheinwerfer, ohne act gibt es einen Knopf
  show(o) {
    this.cur = o;
    this.$('coText').innerHTML = `<b class="lil">${o.title}</b>${o.text}`;
    const b = this.$('coOk');
    b.hidden = !!o.act && !o.later;
    b.textContent = o.later || tr('Verstanden');
    b.className = 'big' + (o.act ? ' alt' : '');
    this.hand.toggleAttribute('hidden', !o.act);
    this.el.hidden = false;
    this.follow();
    this.sfx.pop();
  }
  follow() {
    // Figuren bewegen sich noch, der Scheinwerfer geht mit
    if (!this.cur) return;
    const [x, y, w, h] = this.cur.at(),
      W = this.el.clientWidth,
      H = this.el.clientHeight,
      up = y + h / 2 > H * 0.52;
    this.hole.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
    this.box.style.top = up ? 'auto' : `${y + h + (this.cur.act ? 62 : 22)}px`;
    this.box.style.bottom = up ? `${H - y + 22}px` : 'auto';
    const [ax, ay, aw, ah] = (this.cur.aim || this.cur.at)();
    const low = ay + ah > H - 66;
    this.hand.style.transform =
      `translate(${Math.min(W - 40, ax + aw / 2 - 17)}px,${low ? ay - 44 : ay + ah - 14}px)` +
      (low ? ' rotate(180deg)' : '');
    if (up && low && this.cur.act) this.box.style.bottom = `${H - y + 66}px`;
  }
  done(run) {
    const o = this.cur;
    this.cur = null;
    this.el.hidden = true;
    o.end?.();
    if (run) o.act?.();
  }
}

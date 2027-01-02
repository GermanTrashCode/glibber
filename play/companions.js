// Besiegte Bosse folgen als Begleiter. Einer darf mit ins Level und hilft dort einmal mit seinem eigenen Trick.
class Companions extends Part {
  // text: seine Hilfe, ask: Aufforderung je Schritt, no: wenn das Angetippte nicht passt, idle: wenn es nichts zu tun gibt
  static LIST = {
    brummer: {
      name: 'Brummer',
      text: 'Frisst bis zu acht Blöcke einer Farbe.',
      ask: ['Zieh aufs Bild: Welche Farbe soll Brummer fressen?'],
      no: 'Hier findet er nichts zu fressen.'
    },
    tinto: {
      name: 'Tinto',
      text: 'Färbt einen kleinen Fleck im Bild in die Farbe eines Glibbis.',
      ask: ['Tippe einen Glibbi an: Seine Farbe nimmt Tinto.', 'Zieh den Klecks übers Bild und lass los.'],
      no: 'Das geht hier nicht.'
    },
    buhu: {
      name: 'Buhu',
      text: 'Tauscht zwei Glibbis in der Schlange.',
      ask: ['Wen soll Buhu vertauschen?', 'Und mit wem?'],
      no: 'Verbundene und Eisblöcke kann er nicht tauschen.',
      idle: 'Hier gibt es niemanden zum Tauschen.'
    },
    frosti: {
      name: 'Frosti',
      text: 'Friert einen Geparkten ein. Der wartet dann in einer Extra-Reihe und braucht keinen Platz.',
      ask: ['Welchen Geparkten soll Frosti einfrieren?'],
      no: 'Tippe einen Glibbi auf der Ablage an.',
      idle: 'Es parkt gerade niemand.'
    },
    magnetron: {
      name: 'Magnetron',
      text: 'Öffnet ein Schloss oder ein Netz. Gibt es keins, reißt er sofort ein Portal auf.',
      ask: [],
      idle: 'Kein Schloss, kein Netz, und das Portal ist schon offen.'
    },
    fauchi: {
      name: 'Fauchi',
      text: 'Schmilzt alles Eis in der Schlange und knackt alle Muscheln im Bild.',
      ask: [],
      idle: 'Hier gibt es gerade weder Eis noch Muscheln.'
    },
    glimma: {
      name: 'Glimma',
      text: 'Lädt den Regenbogen-Glibbi sofort auf.',
      ask: [],
      idle: 'Der Regenbogen-Glibbi ist schon bereit.'
    },
    kranko: {
      name: 'Kranko',
      text: 'Hebt einen Glibbi aus der Schlange ganz nach vorne.',
      ask: ['Wen soll Kranko nach vorne heben?'],
      no: 'Tippe einen Glibbi weiter hinten an. Verbundene und Eis sind ihm zu schwer.',
      idle: 'Hier gibt es niemanden zum Heben.'
    },
    prismo: {
      name: 'Prismo',
      text: 'Zerschlägt eine ganze Reihe im Bild, egal welche Farbe.',
      ask: ['Zieh aufs Bild: Welche Reihe soll Prismo zerschlagen?'],
      no: 'In dieser Reihe steht nichts.'
    }
  };
  static ZZZ =
    '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 20h12L8 34h12M22 7h10L22 18h10" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/></svg>';

  constructor(game) {
    super(game);
    this.picked = null; // schon Angetipptes, solange eine Hilfe läuft
    this.target = -1;
    this.$('helpB').onclick = () => this.use();
  }
  // Index des Levels, in dem der Boss wartet
  static levelOf(kind) {
    return +Object.keys(LevelPlan.SPECIAL).find(i => LevelPlan.SPECIAL[i].foe === kind);
  }
  // ---------- Wer ist dabei ----------
  get all() {
    return Object.keys(Companions.LIST);
  }
  get friends() {
    return this.all.filter(kind => this.save.level > Companions.levelOf(kind));
  }
  // Wer mitkommt: der gewählte, sonst der neueste
  get current() {
    const { friends } = this;
    return friends.includes(this.save.mate) ? this.save.mate : friends.at(-1) || '';
  }
  // Besiegt, aber noch nicht vorgestellt
  get waiting() {
    return this.friends.filter(kind => !this.save.met[kind]);
  }
  // Neue Freunde für die Feier. Der letzte kommt gleich mit
  meet() {
    const { waiting } = this;
    for (const kind of waiting) {
      this.save.met[kind] = 1;
      this.save.mate = kind;
    }
    return waiting.map(kind => ({
      kind: 'boss',
      id: kind,
      name: Companions.LIST[kind].name,
      tier: 3,
      text: `${tr(Companions.LIST[kind].text)} <b>${tr('Einmal pro Level!')}</b>`
    }));
  }

  // ---------- Auswahl auf der Insel ----------
  refresh() {
    const { current } = this;
    this.$('mateB').hidden = !current;
    if (!current) return;
    this.$('mateT').textContent = tr(Companions.LIST[current].name);
    this.gfx.studio.thumb('boss', current, this.$('mateC'));
  }
  card() {
    const { friends, current } = this;
    this.screen.card(
      `<h2>${tr('Wer kommt mit?')}</h2><div class="mates">${this.all
        .map(kind =>
          friends.includes(kind)
            ? `<button data-m="${kind}" aria-pressed="${kind === current}"><canvas width="160" height="160"></canvas><span><b class="lil">${tr(Companions.LIST[kind].name)}</b>${tr(Companions.LIST[kind].text)}</span></button>`
            : `<div class="shut"><canvas width="160" height="160"></canvas><span><b class="lil">???</b>${tr('Wartet in Level {n}.', { n: Companions.levelOf(kind) + 1 })}</span></div>`
        )
        .join('')}</div><button class="big" id="mOk">${tr('Fertig!')}</button>`,
      { mOk: () => this.screen.closeModal() }
    );
    [...this.$('modal').querySelectorAll('.mates canvas')].forEach((canvas, i) =>
      this.gfx.studio.thumb('boss', this.all[i], canvas)
    );
    for (const b of this.$('modal').querySelectorAll('[data-m]'))
      b.onclick = () => {
        this.save.mate = b.dataset.m;
        this.progress.store();
        this.sfx.pop();
        this.refresh();
        for (const o of this.$('modal').querySelectorAll('[data-m]')) o.setAttribute('aria-pressed', o === b);
      };
    this.screen.layout();
    this.$('modal').querySelector('.mates [aria-pressed=true]')?.scrollIntoView({ block: 'center' });
  }

  // ---------- Im Level ----------
  // Angefangenes Level geht weiter: Der neu gewählte kommt mit. Die eine Hilfe pro Level bleibt verbraucht
  join(level) {
    const { current } = this;
    if (current && level.index >= 0 && !level.daily) level.mate = { kind: current, used: level.mate?.used || 0 };
  }
  get info() {
    return Companions.LIST[this.level?.mate?.kind];
  }
  get steps() {
    return Boss.kind(this.level?.mate?.kind).STEPS;
  }
  // Was gerade angetippt werden soll: 'figure', 'parked', 'cell' oder nichts
  get wants() {
    return this.picked ? this.steps[this.picked.length] : '';
  }
  get aiming() {
    return this.wants === 'cell';
  }
  // Knopf neben dem Band
  show() {
    const mate = this.level?.mate,
      b = this.$('helpB');
    b.hidden = !mate;
    if (!mate) return;
    b.className = mate.used ? 'used' : this.picked ? 'on' : '';
    b.setAttribute('aria-label', tr(this.info.name));
    if (b.dataset.kind !== mate.kind) {
      b.dataset.kind = mate.kind;
      b.innerHTML = `<canvas width="160" height="160"></canvas>${Companions.ZZZ}`;
      this.gfx.studio.thumb('boss', mate.kind, b.firstChild);
    }
  }
  cancel() {
    if (!this.picked) return;
    this.picked = null;
    this.gfx.aim();
    this.screen.hideTip();
    this.show();
  }
  no(text) {
    this.sfx.no();
    this.screen.tip(tr(text), 3);
  }
  use() {
    this.sound.wake();
    const { level } = this;
    if (!level?.mate || level.state !== 'play') return;
    if (this.picked) return this.cancel();
    if (level.mate.used) return this.no('In diesem Level hat dir schon ein Begleiter geholfen.');
    if (!level.helper.canHelp) return this.no(this.info.idle);
    this.boosters.cancel();
    this.rainbow.cancel();
    this.picked = [];
    this.target = -1;
    this.next();
  }
  next() {
    const step = this.picked.length;
    if (step === this.steps.length) return this.act();
    this.screen.tip(tr(this.info.ask[step]), 6);
    this.show();
  }
  // Glibbi oder Zelle angetippt
  pick(target) {
    if (target === undefined) return;
    if (!this.level.helper.accepts(this.picked.length, target, this.picked)) {
      if (target.id) this.match.refuse(target);
      return this.no(this.info.no);
    }
    this.sfx.pop();
    this.picked.push(target);
    this.next();
  }
  aim(x, y) {
    this.target = this.gfx.cellAt(x, y);
    if (this.target >= 0) this.gfx.aimCells(this.level.helper.area(this.target, this.picked[0]));
  }
  fire() {
    const at = this.target;
    this.target = -1;
    this.gfx.aim();
    if (at >= 0) this.pick(at);
  }
  act() {
    const { level, picked } = this,
      { kind } = level.mate,
      out = level.callMate(picked);
    this.picked = null;
    this.save.learn['mate' + kind] = 1;
    this.screen.hideTip();
    this.match.freeze = 0.5;
    this.sfx.friend();
    this.gfx.helped(kind, out);
    if (out.paid) this.match.showPaid(out.paid);
    for (const j of out.shown || []) this.gfx.unveil(j);
    if (out.full) this.sfx.rain();
    this.screen.hud();
    this.screen.popTop(tr('Danke, {name}!', { name: tr(Companions.LIST[kind].name) }), 2);
    this.$('app').classList.toggle('danger', level.freePads <= 0);
    this.show();
    this.progress.store();
  }
}

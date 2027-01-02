// Einführung: Jede Lektion kommt einmal, sobald ihre Lage auf dem Feld wirklich da ist.
// Eine Lektion liefert, worauf der Scheinwerfer zeigt, oder nichts, wenn sie gerade nicht passt.
class Lessons extends Part {
  constructor(game) {
    super(game);
    this.enabled = true;
    this.pause = 0; // Sekunden bis zur nächsten Prüfung
    this.all = {
      tap: () => {
        const g = this.level.index === 0 && !this.level.moves && this.best(this.groups());
        return (
          g &&
          this.ask(
            g,
            tr('Los geht’s!'),
            tr(
              'Tippe den Glibbi an. Er fährt ums Bild und schießt Blöcke in seiner Farbe ab. Die Zahl zeigt seine Schüsse.'
            )
          )
        );
      },
      hit: () =>
        this.level.hits && {
          title: tr('Volltreffer!'),
          text: tr('Er hat in einer Runde alles verschossen. Jeder Volltreffer lädt diesen Regenbogen auf.'),
          at: this.screen.boxOf('b-rain')
        },
      park: () =>
        this.level.tray.length && {
          title: tr('Er hat noch Schüsse'),
          text: tr('Dann parkt er hier. Sind alle Plätze voll und der Nächste findet keinen mehr, hast du verloren.'),
          at: () => this.gfx.padBox()
        },
      pair: () => {
        const empty = this.level.parked.find(j => !j.a && !this.level.onBelt(j.g)),
          pair = empty && this.level.parked.filter(j => j.g === empty.g);
        return (
          pair && {
            title: tr('Einer ist schon fertig'),
            text: tr(
              'Der mit dem Haken ist leer, sein Partner hat noch {n} Schüsse. Sie warten zusammen und verschwinden erst, wenn beide leer sind. Schick sie nochmal los, sobald die Farbe des Partners vorne liegt.',
              { n: pair.reduce((sum, j) => sum + j.a, 0) }
            ),
            at: () => this.gfx.spot(pair)
          }
        );
      },
      back: () => {
        const g = this.best(
          [...new Set(this.level.tray.map(j => j.g))]
            .map(k => this.level.tray.filter(j => j.g === k))
            .filter(g => !this.level.belt.some(j => j.g === g[0].g) && g.length <= this.level.freeBelt)
        );
        return (
          g &&
          this.worth(g) > 0 &&
          this.ask(g, tr('Nochmal los!'), tr('Seine Farbe liegt wieder vorne. Tippe ihn an, dann wird der Platz frei.'))
        );
      },
      rain: () =>
        this.level.rainReady &&
        this.level.freeBelt > 0 && {
          title: tr('Regenbogen-Glibbi!'),
          text: tr('Er trifft jede Farbe. {n} Volltreffer laden ihn wieder auf. Tippe ihn an!', {
            n: this.level.rainNeed
          }),
          at: this.screen.boxOf('b-rain'),
          act: () => this.rainbow.use()
        },
      paint: () =>
        this.level.picksColor &&
        this.level.rainReady &&
        this.level.freeBelt > 0 && {
          title: tr('Jetzt mit Farbwahl!'),
          text: tr(
            'Ab jetzt suchst du dem Regenbogen-Glibbi eine Farbe aus. Er räumt bis zu {n} Blöcke davon ab, auch weiter hinten. Wartet die Farbe auf der Ablage, kann der Platz frei werden.',
            { n: this.level.rainPower }
          ),
          at: this.screen.boxOf('b-rain'),
          act: () => this.rainbow.use(),
          later: tr('Später')
        },
      link: () => {
        const g = this.best(this.groups().filter(g => g.length > 1));
        return (
          g &&
          this.ask(
            g,
            tr('Verbunden'),
            tr('Diese Glibbis fahren nur zusammen und verschwinden erst, wenn beide leer sind. Tippe einen davon an.')
          )
        );
      },
      ice: () => {
        // Eisblöcke, die ein Zug dieser Gruppe trifft
        const near = g =>
          this.level.line
            .clone()
            .take(new Set(g.map(j => j.id)))
            .hit.map(j => j.id);
        const g = this.best(this.groups().filter(g => near(g).length));
        if (!g) return;
        const ids = near(g);
        return this.ask(
          g,
          tr('Eisblock'),
          tr(
            'Eis blockiert die Reihe. Nimmst du direkt daneben einen Glibbi, zählt es herunter und bricht bei 0. Probier es!'
          ),
          this.level.queue.flat().filter(j => ids.includes(j.id))
        );
      },
      ghost: () => {
        const c = this.level.queue.find(
          c => c[1]?.hid && c[0] && !c[0].max && this.groups().some(g => g.length === 1 && g[0] === c[0])
        );
        return (
          c &&
          this.ask(
            [c[0]],
            tr('Ein Geist!'),
            tr('Unter dem Tuch steckt ein Glibbi. Nimm den davor weg, dann siehst du, welcher.'),
            [c[1]]
          )
        );
      },
      lock: () => {
        const o = this.level.covers.find(o => o.kind === 'lock' && this.level.grid.isShut(o));
        return (
          o && {
            title: tr('Schloss'),
            text: tr('Diese Blöcke sind geschützt. Triff den Block mit dem Schlüssel, dann springt das Schloss auf.'),
            at: () => this.gfx.cellBox([...o.cells, ...o.watch])
          }
        );
      },
      net: () => {
        const o = this.level.covers.find(o => o.kind === 'net' && this.level.grid.isShut(o));
        return (
          o && {
            title: tr('Netz'),
            text: tr('Räum die Blöcke rund um das Netz ab. Die Zahl zeigt, wie viele noch fehlen, dann reißt es.'),
            at: () => this.gfx.cellBox([...o.cells, ...o.watch])
          }
        );
      },
      shell: () => {
        const l = this.level.board.map((v, i) => (v && v[1] === '+' ? i : -1)).filter(i => i >= 0);
        return (
          l.length &&
          !this.level.moves && {
            title: tr('Muscheln'),
            text: tr(
              'In den Muscheln steckt ein Block. Der erste Treffer knackt die Schale, erst der zweite räumt ihn ab.'
            ),
            at: () =>
              this.gfx.cellBox(
                l.filter(
                  i =>
                    Math.hypot(
                      (i % this.level.n) - (l[0] % this.level.n),
                      ((i / this.level.n) | 0) - ((l[0] / this.level.n) | 0)
                    ) < 3
                )
              )
          }
        );
      },
      bang: () => {
        const i = this.level.board.findIndex(v => v && v[1] === '!');
        return (
          i >= 0 &&
          !this.level.moves && {
            title: tr('Knallbonbon'),
            text: tr(
              'Triffst du es, reißt es alle Nachbarn mit, egal welche Farbe. Die passenden Glibbis brauchen dann weniger Schüsse.'
            ),
            at: () => {
              const n = this.level.n;
              return this.gfx.cellBox([i - n - 1, i + n + 1]);
            }
          }
        );
      },
      portal: () =>
        this.level.untilPortal > 0 && {
          title: tr('Das Portal'),
          text: tr(
            'Die Zahl zeigt, wie viele noch vorbeifahren, bis das Loch aufgeht. Wer einen lila Wirbel unter den Füßen hat, springt von rechts nach links. So sparst du Schüsse für die linke Seite.'
          ),
          at: () => this.gfx.portal.box
        },
      fast: () =>
        this.level.index > 1 &&
        this.level.belt.length > 1 && {
          title: tr('Schneller'),
          text: tr('Halte den Finger auf dem Feld gedrückt, dann läuft das Band schneller.'),
          at: () => this.gfx.cellBox([0, this.level.n * this.level.n - 1])
        },
      ...Object.fromEntries(
        Object.keys(Companions.LIST).map(kind => ['mate' + kind, () => this.level.mate?.kind === kind && this.friend()])
      ),
      karte: () => this.gift('karte'),
      gleis: () => this.level.tray.length > 2 && this.gift('gleis'),
      bombe: () => this.gift('bombe'),
      zug: () => this.gift('zug')
    };
  }

  // true, wenn gerade eine Lektion aufgegangen ist
  tick(dt) {
    if (!this.enabled || (this.pause -= dt) > 0) return false;
    this.pause = 0.3;
    this.next();
    return this.coach.on;
  }
  groups() {
    return this.level.line.readyGroups.filter(g => g.length <= this.level.freeBelt);
  }
  worth(g) {
    const hits = this.level.grid.clone().ride(this.level.nextLanes, this.level.track.gap, g);
    return hits.reduce((a, b) => a + b, 0) / g.reduce((a, j) => a + j.a, 0);
  }
  best(l) {
    return l.map(g => [this.worth(g), g]).sort((a, b) => b[0] - a[0])[0]?.[1];
  }
  ask(g, title, text, more = []) {
    return {
      title,
      text,
      at: () => this.gfx.spot([...g, ...more]),
      aim: () => this.gfx.spot(g),
      act: () => this.match.tap(g[0])
    };
  }
  // Der neue Begleiter darf im nächsten Level einmal zeigen, was er kann, sobald es sich lohnt
  friend() {
    const { level, companions } = this;
    return (
      level.moves > 1 &&
      !this.busy &&
      !!level.helper?.canHelp &&
      (['magnetron', 'fauchi', 'glimma'].includes(level.mate.kind) || level.tray.length > 1) && {
        title: tr(companions.info.name),
        text: tr(companions.info.text) + ' ' + tr('Tippe ihn an, um ihn auszuprobieren.'),
        at: this.screen.boxOf('helpB'),
        act: () => companions.use(),
        later: tr('Später')
      }
    );
  }
  gift(k) {
    return (
      this.level.moves > 1 &&
      !this.level.taught &&
      !this.busy &&
      !this.progress.locked('boost', k) &&
      this.save.boosts[k] > 0 && {
        title: tr(Boosters.LIST[k].name),
        text: tr(Boosters.LIST[k].text) + ' ' + tr('Tippe ihn an, um ihn auszuprobieren.'),
        at: this.screen.boxOf('b-' + k),
        act: () => this.boosters.use(k),
        later: tr('Später')
      }
    );
  }
  // Der Spieler sucht gerade ein Ziel aus, da stört eine Erklärung
  get busy() {
    return !!this.boosters.mode || this.rainbow.aiming || !!this.companions.picked;
  }
  next() {
    if (this.level.state !== 'play' || !this.$('modal').hidden || this.busy) return;
    if (
      this.level.rainReady &&
      this.save.learn.rain &&
      !this.level.warned &&
      this.level.tray.length >= this.level.trayN - 1 &&
      this.level.freeBelt > 0
    ) {
      this.level.warned = 1;
      return this.say({
        title: tr('Es wird eng!'),
        text: this.level.picksColor
          ? tr(
              'Dein Regenbogen-Glibbi ist bereit. Wähle eine Farbe, die auf der Ablage wartet, dann kann ein Platz frei werden.'
            )
          : tr('Dein Regenbogen-Glibbi ist bereit und schafft Platz. Jetzt einsetzen?'),
        at: this.screen.boxOf('b-rain'),
        act: () => this.rainbow.use(),
        later: tr('Noch nicht')
      });
    }
    for (const k in this.all) {
      if (this.save.learn[k]) continue;
      const o = this.all[k]();
      if (o) {
        this.save.learn[k] = 1;
        if (Boosters.LIST[k]) this.level.taught = 1; // höchstens ein Booster je Level
        return this.say(o);
      }
    }
  }
  say(o) {
    o.end = () => {
      this.pause = 1.4;
      this.progress.store();
    };
    this.screen.hideTip();
    this.coach.show(o);
  }
}

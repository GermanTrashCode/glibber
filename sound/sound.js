// Töne, Vibration und der Umgang mit den Ton-Regeln von iOS. Kennt den Spielablauf nicht.
class Sound extends Part {
  constructor(game) {
    super(game);
    this.context = null;
    // iOS hält den Ton beim Minimieren an ("interrupted") und gibt ihn erst nach einem vollständigen Antippen wieder frei.
    // Manchmal meldet er sich danach als laufend und bleibt trotzdem stehen, dann hilft nur ein neuer AudioContext.
    this.reviving = 0;
    this.stale = false;
    this.noise = null;
    // Vibration: Android kennt vibrate(), iOS tickt beim Umlegen eines Schalters (Safari 17.4 bis 26.4, neuere nur in echten Apps)
    this.lastBuzz = 0;
    this.listen();
  }
  pause() {
    this.context?.suspend?.();
  }
  listen() {
    for (const t of ['touchend', 'pointerup', 'click', 'keydown'])
      addEventListener(
        t,
        () => {
          if (!this.context && this.$('main') && !this.$('main').hidden && t !== 'click') return;
          this.touched();
        },
        { capture: true, passive: true }
      );
    for (const t of ['pageshow', 'focus'])
      addEventListener(t, () => {
        if (this.context) this.revive();
      });
  }
  wake() {
    if (!this.save.sound && !this.save.music) return;
    try {
      if (!this.context || this.context.state === 'closed')
        this.context = new (window.AudioContext || window.webkitAudioContext)();
      if (this.context.state !== 'running') this.context.resume()?.catch?.(() => {});
      this.music.on = this.save.music;
      this.music.start(this.context);
    } catch {}
  }
  revive() {
    this.wake();
    if (!this.context || this.reviving) return;
    const a = this.context,
      t = a.currentTime;
    this.reviving = setTimeout(() => {
      this.reviving = 0;
      if (this.context !== a || document.hidden || a.currentTime > t) return;
      this.stale = true;
    }, 450);
  }
  touched() {
    // läuft nur innerhalb einer echten Berührung, nur dort erlaubt iOS neuen Ton
    if (this.stale) {
      this.stale = false;
      if (this.context && this.context.state !== 'closed') this.context.close?.()?.catch?.(() => {});
      this.context = null;
      this.music.stop();
    }
    this.revive();
  }
  tone(f, f2, len, vol = 0.12, type = 'sine', at = 0) {
    if (!this.context || !this.save.sound || this.context.state !== 'running') return;
    const o = this.context.createOscillator(),
      g = this.context.createGain(),
      t = this.context.currentTime + at;
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f2, t + len);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    o.connect(g).connect(this.context.destination);
    o.start(t);
    o.stop(t + len);
  }
  buzz(ms = 12, gap = 0) {
    if (!this.save.buzz) return;
    const t = performance.now();
    if (t - this.lastBuzz < gap) return;
    this.lastBuzz = t;
    if (navigator.vibrate) {
      try {
        navigator.vibrate(ms);
      } catch {}
    } else this.$('tick').click();
  }
  click(len, vol, f = 2500) {
    // kurzes Rauschen, gibt Treffern Körper
    if (!this.context || !this.save.sound || this.context.state !== 'running') return;
    if (!this.noise) {
      this.noise = this.context.createBuffer(1, 4410, 44100);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = this.context.createBufferSource(),
      q = this.context.createBiquadFilter(),
      g = this.context.createGain(),
      t = this.context.currentTime;
    s.buffer = this.noise;
    q.type = 'bandpass';
    q.frequency.value = f;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    s.connect(q).connect(g).connect(this.context.destination);
    s.start(t);
    s.stop(t + len);
  }
}

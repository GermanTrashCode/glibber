// Musik: ein eigenes Stück, beim Start einmal in Spuren vorberechnet. Die Spuren laufen gleichzeitig in Schleife,
// das Spiel regelt nur ihre Lautstärke. So wird die Musik bei Serien dichter, ohne je aus dem Takt zu geraten.
const Music = (() => {
  const BPM = 116;
  const BEAT = 60 / BPM;
  const RATE = 24000;
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  const A = [
    [48, [60, 64, 67], [76, 0, 79, 76, 0, 74, 72, 0]],
    [47, [59, 62, 67], [74, 0, 0, 71, 74, 0, 79, 0]],
    [45, [57, 60, 64], [76, 0, 72, 0, 69, 0, 72, 76]],
    [40, [59, 64, 67], [74, 0, 71, 0, 67, 0, 0, 0]],
    [41, [57, 60, 65], [69, 0, 72, 74, 0, 77, 76, 0]],
    [48, [60, 64, 67], [79, 0, 76, 0, 72, 0, 76, 0]],
    [50, [57, 62, 65], [77, 0, 76, 74, 0, 72, 74, 0]],
    [43, [59, 62, 67], [74, 0, 79, 0, 83, 0, 79, 0]]
  ];
  const B = [
    [41, [57, 60, 65], [81, 0, 79, 77, 0, 76, 77, 0]],
    [43, [59, 62, 67], [79, 0, 77, 76, 0, 74, 71, 0]],
    [40, [59, 64, 67], [79, 0, 76, 0, 71, 0, 76, 0]],
    [45, [57, 60, 64], [84, 0, 83, 81, 0, 76, 72, 0]],
    [41, [57, 60, 65], [77, 0, 76, 74, 0, 72, 69, 0]],
    [43, [59, 62, 67], [71, 0, 74, 0, 79, 0, 77, 0]],
    [48, [60, 64, 67], [76, 0, 72, 0, 79, 0, 76, 72]],
    [48, [60, 64, 67], [72, 0, 0, 0, 0, 0, 67, 71]]
  ];
  const SONG = [...A, ...A, ...B];
  const LEN = SONG.length * 4 * BEAT;
  const TAIL = 1.2;
  const PART = {
    base(s) {
      SONG.forEach(([b, ch], i) => {
        const t = i * 4 * BEAT;
        s.pad(ch, t, 4 * BEAT, 0.022);
        [
          [0, 1.4],
          [1.5, 0.45],
          [2, 0.9],
          [3, 0.45],
          [3.5, 0.45]
        ].forEach(([q, l], k) => s.bass(k === 3 ? b + 7 : b, t + q * BEAT, l * BEAT, 0.2));
      });
    },
    beat(s) {
      SONG.forEach((_, i) => {
        const t = i * 4 * BEAT;
        for (let q = 0; q < 8; q++) {
          if (q === 0 || q === 4 || (q === 5 && i % 2)) s.kick(t + (q * BEAT) / 2, 0.5);
          if (q === 2 || q === 6) s.hiss(t + (q * BEAT) / 2, 0.16, 0.11, 1800);
          s.hiss(t + (q * BEAT) / 2, q % 2 ? 0.07 : 0.035, 0.045, 7000);
        }
      });
    },
    tune(s) {
      SONG.forEach(([, , mel], i) =>
        mel.forEach((m, k) => {
          if (m) s.mallet(m, (i * 4 + k / 2) * BEAT, 0.2);
        })
      );
    },
    spark(s) {
      SONG.forEach(([, ch], i) => {
        const run = [ch[0], ch[1], ch[2], ch[0] + 12, ch[2], ch[1] + 12, ch[0] + 12, ch[2]];
        for (let k = 0; k < 16; k++) s.pluck(run[k % 8] + 12, (i * 4 + k / 4) * BEAT, k % 4 ? 0.055 : 0.085);
      });
    }
  };
  class Music {
    constructor() {
      this.lastMood = '';
      this.context = null;
      this.out = null;
      this.gains = {};
      this.playing = false;
      this.stems = null;
      this.ready = null;
      this.want = {};
      this.enabled = true;
      this.duck = 1;
    }
    synth(c) {
      const noise = c.createBuffer(1, RATE, RATE),
        d = noise.getChannelData(0);
      let s = 7;
      for (let i = 0; i < RATE; i++) {
        s = (s * 16807) % 2147483647;
        d[i] = s / 1073741823 - 1;
      }
      const env = (t, a, v, len) => {
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(v, t + a);
        g.gain.exponentialRampToValueAtTime(0.0001, t + len);
        g.connect(c.destination);
        return g;
      };
      const osc = (type, f, t, len, to) => {
        const o = c.createOscillator();
        o.type = type;
        o.frequency.setValueAtTime(f, t);
        o.connect(to);
        o.start(t);
        o.stop(t + len + 0.02);
        return o;
      };
      return {
        mallet(m, t, v) {
          osc('sine', hz(m), t, 0.5, env(t, 0.004, v, 0.5));
          osc('sine', hz(m) * 4, t, 0.09, env(t, 0.002, v * 0.35, 0.09));
        },
        pluck(m, t, v) {
          osc('triangle', hz(m), t, 0.22, env(t, 0.004, v, 0.22));
        },
        bass(m, t, len, v) {
          osc('triangle', hz(m), t, len, env(t, 0.012, v, len));
          osc('sine', hz(m), t, len, env(t, 0.012, v * 0.7, len));
        },
        pad(ms, t, len, v) {
          for (const m of ms) {
            const g = c.createGain();
            g.gain.setValueAtTime(0.0001, t);
            g.gain.linearRampToValueAtTime(v, t + 0.25);
            g.gain.setValueAtTime(v, t + len - 0.2);
            g.gain.linearRampToValueAtTime(0.0001, t + len + 0.15);
            const f = c.createBiquadFilter();
            f.type = 'lowpass';
            f.frequency.value = 900;
            f.connect(g).connect(c.destination);
            for (const k of [0.997, 1.003]) osc('sawtooth', hz(m) * k, t, len + 0.16, f);
          }
        },
        kick(t, v) {
          osc('sine', 130, t, 0.2, env(t, 0.002, v, 0.2)).frequency.exponentialRampToValueAtTime(42, t + 0.12);
        },
        hiss(t, v, len, f) {
          const n = c.createBufferSource(),
            q = c.createBiquadFilter();
          n.buffer = noise;
          q.type = 'highpass';
          q.frequency.value = f;
          n.connect(q).connect(env(t, 0.001, v, len));
          n.start(t, (t * 7) % 0.5);
          n.stop(t + len + 0.02);
        }
      };
    }
    prepare() {
      // rechnet neben dem Spiel her, das Ende klingt in den Anfang der Schleife hinein
      const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      if (!Off) return (this.ready = Promise.resolve());
      return (this.ready =
        this.ready ||
        Promise.all(
          Object.keys(PART).map(async k => {
            const c = new Off(1, Math.ceil((LEN + TAIL) * RATE), RATE);
            PART[k](this.synth(c));
            const buf = await c.startRendering(),
              d = buf.getChannelData(0),
              n = Math.round(LEN * RATE);
            for (let i = n; i < d.length; i++) d[i - n] += d[i];
            (this.stems = this.stems || {})[k] = buf;
          })
        ).catch(e => {
          console.warn(e);
          this.stems = null;
        }));
    }
    apply(slow = 0.5) {
      if (!this.playing) return;
      for (const k in this.gains)
        this.gains[k].gain.setTargetAtTime(
          this.enabled ? (this.want[k] || 0) * this.duck : 0,
          this.context.currentTime,
          slow
        );
    }
    get song() {
      return { LEN, stems: this.stems };
    }
    async start(ctx) {
      if (this.playing || !ctx) return;
      this.context = ctx;
      await this.prepare();
      if (this.playing || !this.stems) return;
      this.playing = true;
      this.out = this.context.createDynamicsCompressor();
      this.out.threshold.value = -16;
      this.out.connect(this.context.destination);
      const at = this.context.currentTime + 0.06;
      for (const k in this.stems) {
        const s = this.context.createBufferSource(),
          g = (this.gains[k] = this.context.createGain());
        g.gain.value = 0;
        s.buffer = this.stems[k];
        s.loop = true;
        s.loopEnd = LEN;
        s.connect(g).connect(this.out);
        s.start(at);
      }
      this.apply(0.6);
    }
    stop() {
      this.playing = false;
      for (const k in this.gains) {
        try {
          this.gains[k].disconnect();
        } catch {}
      }
      this.gains = {};
    }
    // heat 0..1: wie viel gerade los ist
    mood(name, heat = 0) {
      const key = name + heat.toFixed(1);
      if (key === this.lastMood) return;
      this.lastMood = key;
      this.want =
        name === 'island'
          ? { base: 0.75, tune: 0.6, beat: 0, spark: 0.25 }
          : name === 'danger'
            ? { base: 0.9, beat: 0.95, tune: 0, spark: 0.75 }
            : name === 'hush'
              ? { base: 0.2 }
              : {
                  base: 0.7,
                  beat: 0.45 + heat * 0.4,
                  tune: heat > 0.3 ? 0.35 + heat * 0.3 : 0.18,
                  spark: Math.max(0, heat - 0.1) * 0.9
                };
      this.apply(name === 'hush' ? 0.12 : 0.5);
    }
    set on(v) {
      this.enabled = v;
      this.apply(0.1);
    }
  }
  return Music;
})();

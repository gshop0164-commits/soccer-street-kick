// Street Kick Alley — sound: street bounce, whistle, alley crowd.
export class AlleySounds {
  constructor() { this.ac = null; }

  wake() {
    if (!this.ac) {
      try { this.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { this.ac = null; }
    }
    if (this.ac && this.ac.state === 'suspended') this.ac.resume();
  }

  note(f, dur, type, vol, to) {
    if (!this.ac) return;
    const t = this.ac.currentTime;
    const o = this.ac.createOscillator();
    const g = this.ac.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(vol || 0.2, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(this.ac.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  wallop() { this.note(160, 0.1, 'square', 0.35, 60); }
  clip() { this.note(240, 0.07, 'triangle', 0.22, 140); }
  tweet(long) {
    this.note(2350, long ? 0.7 : 0.25, 'square', 0.1);
    if (long) setTimeout(() => this.note(2350, 0.5, 'square', 0.1), 250);
  }

  holler() {
    if (!this.ac) return;
    const dur = 1.5;
    const buf = this.ac.createBuffer(1, this.ac.sampleRate * dur, this.ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) * 0.55;
    const src = this.ac.createBufferSource();
    src.buffer = buf;
    const f = this.ac.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 950;
    const g = this.ac.createGain();
    g.gain.value = 0.5;
    src.connect(f).connect(g).connect(this.ac.destination);
    src.start();
    this.note(392, 0.4, 'sine', 0.08, 523);
  }
}

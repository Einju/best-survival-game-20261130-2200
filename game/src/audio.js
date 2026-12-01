// WebAudio sound effects for Emberfall

class AudioManager {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  init() {
    if (this.ctx) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.ctx = new AudioContext();
      }
    } catch {
      this.enabled = false;
    }
  }

  playTone(freq, duration, type = 'sine', gainVal = 0.1) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch {
      // ignore audio errors
    }
  }

  chop() {
    this.playTone(180, 0.1, 'triangle', 0.15);
  }

  pickup() {
    this.playTone(580, 0.08, 'sine', 0.1);
    setTimeout(() => this.playTone(880, 0.1, 'sine', 0.1), 60);
  }

  bite() {
    this.playTone(120, 0.2, 'sawtooth', 0.2);
  }

  build() {
    this.playTone(320, 0.12, 'square', 0.1);
    setTimeout(() => this.playTone(440, 0.15, 'square', 0.1), 100);
  }

  eat() {
    this.playTone(400, 0.1, 'sine', 0.1);
    setTimeout(() => this.playTone(520, 0.12, 'sine', 0.1), 80);
  }

  howl() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 1.2);
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.4);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 1.8);
    } catch {}
  }

  gameOver() {
    this.playTone(220, 0.4, 'sawtooth', 0.2);
    setTimeout(() => this.playTone(160, 0.5, 'sawtooth', 0.2), 350);
    setTimeout(() => this.playTone(100, 0.8, 'sawtooth', 0.2), 750);
  }
}

export const audio = new AudioManager();

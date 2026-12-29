class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(val: boolean) {
    this.enabled = val;
  }

  public isEnabled() {
    return this.enabled;
  }

  private getCtx(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock() {
    this.getCtx();
  }

  public tone(freq: number, durationMs = 110, type: OscillatorType = 'sine', volume = 0.12, endFreq?: number) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + durationMs / 1000);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationMs / 1000 + 0.02);
  }

  public click(accent = false) {
    this.tone(accent ? 740 : 520, 45, 'triangle', accent ? 0.1 : 0.07);
  }

  public success() {
    this.tone(523.25, 90, 'sine', 0.11);
    setTimeout(() => this.tone(659.25, 110, 'sine', 0.11), 65);
    setTimeout(() => this.tone(783.99, 150, 'sine', 0.11), 130);
  }

  public pop() {
    this.tone(440, 80, 'triangle', 0.1, 740);
  }

  public fail() {
    this.tone(240, 140, 'sawtooth', 0.09, 140);
    setTimeout(() => this.tone(175, 180, 'sawtooth', 0.08, 110), 110);
  }

  public countdownBeep(final = false) {
    this.tone(final ? 880 : 440, final ? 220 : 110, 'triangle', 0.14);
  }

  public promote() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      setTimeout(() => this.tone(f, 140, 'triangle', 0.12), idx * 80);
    });
  }

  public rocket() {
    this.tone(120, 600, 'sawtooth', 0.09, 680);
    setTimeout(() => this.promote(), 350);
  }

  /** Authentic OG aerial fireworks audio: stereo L/R launch whoosh + deep mortar boom + fine spark crackles */
  public celebrateMilestone() {
    const ctx = this.getCtx();
    if (!ctx) return;

    const triggerRealShell = (delaySec: number, panVal: number, boomPitch = 64) => {
      const t0 = ctx.currentTime + delaySec;
      const panner = typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
      if (panner) {
        panner.pan.setValueAtTime(panVal, t0);
        panner.connect(ctx.destination);
      }
      const dest: AudioNode = panner || ctx.destination;

      // 1. Real black-powder mortar thump + whistling lift tail
      const liftLen = Math.floor(ctx.sampleRate * 0.36);
      const liftBuf = ctx.createBuffer(1, liftLen, ctx.sampleRate);
      const liftData = liftBuf.getChannelData(0);
      for (let i = 0; i < liftLen; i++) {
        liftData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / liftLen, 1.4);
      }
      const liftSrc = ctx.createBufferSource();
      liftSrc.buffer = liftBuf;
      const liftBp = ctx.createBiquadFilter();
      liftBp.type = 'bandpass';
      liftBp.frequency.setValueAtTime(420, t0);
      liftBp.frequency.exponentialRampToValueAtTime(1650, t0 + 0.34);
      liftBp.Q.value = 3.2;
      const liftGain = ctx.createGain();
      liftGain.gain.setValueAtTime(0.06, t0);
      liftGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.35);
      liftSrc.connect(liftBp);
      liftBp.connect(liftGain);
      liftGain.connect(dest);
      liftSrc.start(t0);

      // 2. Deep realistic sky shell detonation + lingering crackle tail
      const boomAt = t0 + 0.34;
      const boomLen = Math.floor(ctx.sampleRate * 0.85);
      const boomBuf = ctx.createBuffer(1, boomLen, ctx.sampleRate);
      const boomData = boomBuf.getChannelData(0);
      for (let i = 0; i < boomLen; i++) {
        const progress = i / boomLen;
        const mainDecay = Math.pow(1 - progress, 2.1);
        const crackleBurst = progress > 0.25 && Math.random() < 0.055 ? 2.4 : 0.85;
        boomData[i] = (Math.random() * 2 - 1) * mainDecay * crackleBurst;
      }
      const boomSrc = ctx.createBufferSource();
      boomSrc.buffer = boomBuf;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1350, boomAt);
      lp.frequency.exponentialRampToValueAtTime(140, boomAt + 0.8);

      const bGain = ctx.createGain();
      bGain.gain.setValueAtTime(0.34, boomAt);
      bGain.gain.exponentialRampToValueAtTime(0.001, boomAt + 0.84);
      boomSrc.connect(lp);
      lp.connect(bGain);
      bGain.connect(dest);
      boomSrc.start(boomAt);

      // 3. Chest-thumping aerial shell shockwave sub
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(boomPitch, boomAt);
      sub.frequency.exponentialRampToValueAtTime(22, boomAt + 0.42);
      subGain.gain.setValueAtTime(0.36, boomAt);
      subGain.gain.exponentialRampToValueAtTime(0.001, boomAt + 0.44);
      sub.connect(subGain);
      subGain.connect(dest);
      sub.start(boomAt);
      sub.stop(boomAt + 0.45);
    };

    // Stereo Alternating Left & Right OG Fatake Salvo
    triggerRealShell(0.02, -0.7, 74);
    triggerRealShell(0.18, 0.7, 68);
    triggerRealShell(0.65, -0.55, 62);
    triggerRealShell(0.85, 0.55, 66);
    triggerRealShell(1.4, -0.65, 58);
    triggerRealShell(1.62, 0.65, 64);
    triggerRealShell(2.15, -0.45, 56);
    triggerRealShell(2.38, 0.45, 60);
  }
}

export const sound = new SoundEngine();

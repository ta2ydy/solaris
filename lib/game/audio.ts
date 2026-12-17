/**
 * Procedural Web Audio synthesizer for ARPG combat feedback.
 * Zero external MP3/WAV dependencies; initializes safely on first user gesture.
 */
export class ProceduralAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private noiseBuffer: AudioBuffer | null = null;

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public unlock() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.noiseBuffer = this.createNoiseBuffer(this.ctx);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 0.45);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  public playSwing(comboStep: number) {
    if (this.muted || !this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    const baseFreq = comboStep === 3 ? 420 : comboStep === 2 ? 640 : 540;
    filter.frequency.setValueAtTime(baseFreq * 1.4, now);
    filter.frequency.exponentialRampToValueAtTime(baseFreq * 0.45, now + 0.16);
    filter.Q.value = 2.4;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(comboStep === 3 ? 0.22 : 0.15, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + 0.2);
  }

  public playHit(isCrit: boolean, isStone: boolean) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = isStone ? 'triangle' : 'sawtooth';
    osc.frequency.setValueAtTime(isStone ? 240 : 155, now);
    osc.frequency.exponentialRampToValueAtTime(isStone ? 75 : 42, now + 0.12);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(isCrit ? 0.24 : 0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);

    if (isCrit) {
      const chime = this.ctx.createOscillator();
      chime.type = 'sine';
      chime.frequency.setValueAtTime(980, now);
      chime.frequency.exponentialRampToValueAtTime(1480, now + 0.14);

      const cGain = this.ctx.createGain();
      cGain.gain.setValueAtTime(0.11, now);
      cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      chime.connect(cGain);
      cGain.connect(this.ctx.destination);
      chime.start(now);
      chime.stop(now + 0.19);
    }
  }

  public playDash() {
    if (this.muted || !this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(220, now + 0.18);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + 0.21);
  }

  public playWhirlwind() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.linearRampToValueAtTime(340, now + 0.18);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.42);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(620, now);
    filter.Q.value = 1.8;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.2, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.46);
  }

  public playSpiritBurst() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;

    const sub = this.ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(140, now);
    sub.frequency.exponentialRampToValueAtTime(38, now + 0.45);

    const subGain = this.ctx.createGain();
    subGain.gain.setValueAtTime(0.28, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

    sub.connect(subGain);
    subGain.connect(this.ctx.destination);
    sub.start(now);
    sub.stop(now + 0.5);

    const bell = this.ctx.createOscillator();
    bell.type = 'triangle';
    bell.frequency.setValueAtTime(523.25, now);
    bell.frequency.exponentialRampToValueAtTime(783.99, now + 0.25);

    const bGain = this.ctx.createGain();
    bGain.gain.setValueAtTime(0.12, now);
    bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    bell.connect(bGain);
    bGain.connect(this.ctx.destination);
    bell.start(now);
    bell.stop(now + 0.36);
  }

  public playChime(isLevelUp: boolean) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const notes = isLevelUp ? [440, 554.37, 659.25, 880] : [392, 523.25, 659.25];
    notes.forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.07);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now + idx * 0.07);
      gain.gain.linearRampToValueAtTime(0.12, now + idx * 0.07 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.42);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + idx * 0.07);
      osc.stop(now + idx * 0.07 + 0.44);
    });
  }

  public playCoinPickup() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    [987.77, 1318.51].forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.045);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.08, now + idx * 0.045);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.045 + 0.14);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + idx * 0.045);
      osc.stop(now + idx * 0.045 + 0.15);
    });
  }

  public playItemPickup() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.04);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.09, now + idx * 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.18);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + idx * 0.04);
      osc.stop(now + idx * 0.04 + 0.19);
    });
  }

  public playUpgradeSuccess() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;

    // Anvil strike
    const clang = this.ctx.createOscillator();
    clang.type = 'triangle';
    clang.frequency.setValueAtTime(880, now);
    clang.frequency.exponentialRampToValueAtTime(440, now + 0.18);
    const cGain = this.ctx.createGain();
    cGain.gain.setValueAtTime(0.2, now);
    cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    clang.connect(cGain);
    cGain.connect(this.ctx.destination);
    clang.start(now);
    clang.stop(now + 0.23);

    // Triumph fanfare
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + 0.1 + idx * 0.075);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now + 0.1 + idx * 0.075);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.12 + idx * 0.075);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55 + idx * 0.075);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + 0.1 + idx * 0.075);
      osc.stop(now + 0.57 + idx * 0.075);
    });
  }

  public playUpgradeFail() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    [220, 164.81].forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + idx * 0.11);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + idx * 0.11 + 0.2);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 520;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.13, now + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.24);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.25);
    });
  }

  public playMetinShatter() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;

    // Deep resonant burst
    const boom = this.ctx.createOscillator();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(160, now);
    boom.frequency.exponentialRampToValueAtTime(34, now + 0.55);
    const bGain = this.ctx.createGain();
    bGain.gain.setValueAtTime(0.3, now);
    bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    boom.connect(bGain);
    bGain.connect(this.ctx.destination);
    boom.start(now);
    boom.stop(now + 0.62);

    // Crystalline shatter arpeggio
    [1046.5, 1318.5, 1567.98].forEach((freq, idx) => {
      if (!this.ctx) return;
      const shard = this.ctx.createOscillator();
      shard.type = 'triangle';
      shard.frequency.setValueAtTime(freq, now + idx * 0.045);
      shard.frequency.exponentialRampToValueAtTime(freq * 0.65, now + 0.28 + idx * 0.045);

      const sGain = this.ctx.createGain();
      sGain.gain.setValueAtTime(0.11, now + idx * 0.045);
      sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34 + idx * 0.045);

      shard.connect(sGain);
      sGain.connect(this.ctx.destination);
      shard.start(now + idx * 0.045);
      shard.stop(now + 0.36 + idx * 0.045);
    });
  }

  public playBossTelegraph() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const horn = this.ctx.createOscillator();
    horn.type = 'sawtooth';
    horn.frequency.setValueAtTime(115, now);
    horn.frequency.linearRampToValueAtTime(145, now + 0.32);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 380;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    horn.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    horn.start(now);
    horn.stop(now + 0.4);
  }

  public playBossSlam() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const sub = this.ctx.createOscillator();
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(125, now);
    sub.frequency.exponentialRampToValueAtTime(28, now + 0.42);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    sub.connect(gain);
    gain.connect(this.ctx.destination);
    sub.start(now);
    sub.stop(now + 0.46);
  }

  public dispose() {
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

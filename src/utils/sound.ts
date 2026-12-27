class GameSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(on: boolean) {
    this.enabled = on;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public playTone(
    freq: number,
    type: OscillatorType = 'sine',
    duration = 0.16,
    delay = 0,
    volume = 0.14
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playSearchStep(stepIndex: number) {
    // Playful wooden drum & folk pentatonic hop
    const pentatonic = [330, 392, 440, 523.25, 587.33];
    const freq = pentatonic[stepIndex % pentatonic.length];
    this.playTone(freq, 'triangle', 0.09, 0, 0.11);
    this.playTone(130, 'sine', 0.06, 0, 0.09);
  }

  public playCatchLock() {
    this.playTone(523.25, 'triangle', 0.14, 0, 0.16);
    this.playTone(659.25, 'triangle', 0.14, 0.09, 0.16);
    this.playTone(783.99, 'triangle', 0.24, 0.18, 0.18);
  }

  public playCorrect() {
    this.playTone(523.25, 'triangle', 0.14, 0, 0.16);
    this.playTone(659.25, 'triangle', 0.14, 0.1, 0.16);
    this.playTone(783.99, 'triangle', 0.16, 0.2, 0.17);
    this.playTone(1046.5, 'triangle', 0.32, 0.3, 0.16);
  }

  public playWrong() {
    this.playTone(260, 'sawtooth', 0.18, 0, 0.09);
    this.playTone(195, 'sawtooth', 0.28, 0.16, 0.09);
  }

  public playGoatBleat() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(430, now);
    osc.frequency.linearRampToValueAtTime(360, now + 0.22);

    lfo.frequency.setValueAtTime(28, now);
    lfoGain.gain.setValueAtTime(22, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.26);
    lfo.stop(now + 0.26);
  }

  public playVictoryFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const delays = [0, 0.11, 0.22, 0.34, 0.5, 0.62];
    const durs = [0.12, 0.12, 0.12, 0.16, 0.12, 0.42];
    notes.forEach((n, idx) => {
      this.playTone(n, 'triangle', durs[idx], delays[idx], 0.16);
    });
  }
}

export const soundEngine = new GameSoundEngine();

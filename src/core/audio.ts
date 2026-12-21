import type { FlavorSlug } from './flavors';

/**
 * Procedural Web Audio synthesizer for tactile beverage pop & carbonation fizz.
 * Zero external audio files required.
 */
class FizzAudioEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;

  public isEnabled(): boolean {
    return this.enabled;
  }

  public toggle(): boolean {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.ensureContext();
      this.playClick(520);
    }
    return this.enabled;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (next) {
      this.ensureContext();
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public playClick(freq = 440): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.45, now + 0.055);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  /**
   * Crisp aluminum pull-tab pop followed by sparkling carbonation hiss.
   */
  public playPop(flavor: FlavorSlug, intensity = 1): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const clamped = Math.max(0.4, Math.min(1.6, intensity));

    // 1. Metallic tab click / transient snap
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    const baseFreq =
      flavor === 'cola-boost' || flavor === 'power'
        ? 190
        : flavor === 'refresh' || flavor === 'original'
          ? 280
          : 230;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq * 2.4, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.48, now + 0.085);
    oscGain.gain.setValueAtTime(0.24 * clamped, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);

    // 2. Filtered noise burst simulating gas escape + fizz
    const duration =
      flavor === 'cola-boost' || flavor === 'power'
        ? 0.85
        : flavor === 'refresh' || flavor === 'original'
          ? 0.65
          : 0.72;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      // Sparse crackle peaks blended with white noise
      const crackle = Math.random() > 0.986 ? (Math.random() * 2 - 1) * 1.4 : 0;
      data[i] = (Math.random() * 2 - 1) * 0.5 + crackle * 0.45;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(flavor === 'refresh' || flavor === 'original' ? 4200 : 3200, now);
    filter.frequency.exponentialRampToValueAtTime(
      flavor === 'cola-boost' || flavor === 'power' ? 6200 : 5000,
      now + duration * 0.7
    );
    filter.Q.setValueAtTime(1.1, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.14 * clamped, now + 0.015);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + duration + 0.02);
  }

  public playWhoosh(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const duration = 0.42;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(320, now);
    filter.frequency.exponentialRampToValueAtTime(1850, now + duration * 0.45);
    filter.frequency.exponentialRampToValueAtTime(420, now + duration);
    filter.Q.setValueAtTime(1.6, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(now);
    source.stop(now + duration + 0.02);
  }
}

export const fizzAudio = new FizzAudioEngine();

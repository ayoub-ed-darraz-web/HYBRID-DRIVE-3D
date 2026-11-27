/**
 * Procedural Web Audio API Automotive Engine & Mechanical Sound Synthesizer
 * 100% zero-dependency procedural audio (no external .mp3/.wav 404s).
 */

class EngineSoundSynthesizer {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private fundamentalOsc: OscillatorNode | null = null;
  private harmonicOsc: OscillatorNode | null = null;
  private subOsc: OscillatorNode | null = null;
  private masterGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;

  public update(engineRunning: boolean, rpm: number, enabled: boolean, throttleLoad: number = 0.5): void {
    if (!enabled || !engineRunning || rpm <= 0) {
      this.stop();
      return;
    }

    if (!this.isPlaying) {
      this.start();
    }

    if (!this.ctx || !this.fundamentalOsc || !this.harmonicOsc || !this.subOsc || !this.masterGain || !this.filterNode) {
      return;
    }

    // 4-cylinder 4-stroke firing frequency: 2 power strokes per revolution = (RPM / 60) * 2 Hz
    const firingFreq = Math.max(24, (rpm / 60) * 2);
    const now = this.ctx.currentTime;

    this.fundamentalOsc.frequency.setTargetAtTime(firingFreq, now, 0.04);
    this.harmonicOsc.frequency.setTargetAtTime(firingFreq * 2, now, 0.04);
    this.subOsc.frequency.setTargetAtTime(firingFreq * 0.5, now, 0.04);

    // Filter opens up as RPM rises
    const cutoff = 140 + (rpm / 7000) * 950 + throttleLoad * 200;
    this.filterNode.frequency.setTargetAtTime(cutoff, now, 0.05);

    const targetVolume = 0.06 + (rpm / 7000) * 0.06;
    this.masterGain.gain.setTargetAtTime(targetVolume, now, 0.05);
  }

  private start(): void {
    if (typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.05;

      this.filterNode = this.ctx.createBiquadFilter();
      this.filterNode.type = 'lowpass';
      this.filterNode.frequency.value = 240;
      this.filterNode.Q.value = 2.8;

      this.fundamentalOsc = this.ctx.createOscillator();
      this.fundamentalOsc.type = 'sawtooth';
      this.fundamentalOsc.frequency.value = 32;

      this.harmonicOsc = this.ctx.createOscillator();
      this.harmonicOsc.type = 'triangle';
      this.harmonicOsc.frequency.value = 64;

      this.subOsc = this.ctx.createOscillator();
      this.subOsc.type = 'sine';
      this.subOsc.frequency.value = 16;

      const harmGain = this.ctx.createGain();
      harmGain.gain.value = 0.45;

      const subGain = this.ctx.createGain();
      subGain.gain.value = 0.65;

      this.fundamentalOsc.connect(this.filterNode);
      this.harmonicOsc.connect(harmGain);
      harmGain.connect(this.filterNode);
      this.subOsc.connect(subGain);
      subGain.connect(this.filterNode);

      this.filterNode.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.fundamentalOsc.start();
      this.harmonicOsc.start();
      this.subOsc.start();
      this.isPlaying = true;
    } catch {
      // Ignore Web Audio autoplay restriction errors until user interacts
    }
  }

  public stop(): void {
    if (!this.isPlaying) return;
    try {
      this.fundamentalOsc?.stop();
      this.harmonicOsc?.stop();
      this.subOsc?.stop();
      this.fundamentalOsc?.disconnect();
      this.harmonicOsc?.disconnect();
      this.subOsc?.disconnect();
      this.masterGain?.disconnect();
    } catch {
      // ignore
    }
    this.fundamentalOsc = null;
    this.harmonicOsc = null;
    this.subOsc = null;
    this.isPlaying = false;
  }
}

export const engineAudio = new EngineSoundSynthesizer();

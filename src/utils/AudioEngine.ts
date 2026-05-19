/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterVolume: GainNode | null = null;
  private enabled: boolean = true;
  private volumeLevel: number = 0.5;

  constructor() {
    // Lazy initialisation on first user interaction
  }

  private init() {
    if (this.ctx) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
        this.masterVolume = this.ctx.createGain();
        this.masterVolume.gain.setValueAtTime(this.volumeLevel, this.ctx.currentTime);
        this.masterVolume.connect(this.ctx.destination);
      }
    } catch (e) {
      console.warn('AudioContext not supported or blocked in this browser.', e);
    }
  }

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (enabled) {
      this.resume();
    }
  }

  public setVolume(level: number) {
    this.volumeLevel = Math.max(0, Math.min(1, level));
    if (this.masterVolume && this.ctx) {
      this.masterVolume.gain.setValueAtTime(this.volumeLevel, this.ctx.currentTime);
    }
  }

  private resume() {
    this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  /**
   * Synthesizes a luxury escapement wheel "tick"
   * isReverse gives a double sound signifying anti-clockwise spring tension.
   */
  public playTick(isReverse: boolean = false) {
    if (!this.enabled) return;
    this.resume();
    if (!this.ctx || !this.masterVolume) return;

    const now = this.ctx.currentTime;

    // First click (jewel contact)
    this.createEscapementClick(now, 2600, 0.05, 0.008);

    // Second click (drop to lock) - approx 8-15ms later
    this.createEscapementClick(now + 0.010, 1800, 0.03, 0.005);

    // If reverse, play a micro-echo of tension spring releasing (30ms later)
    if (isReverse) {
      this.createEscapementClick(now + 0.024, 3400, 0.02, 0.003);
    }
  }

  /**
   * Synthesizes a secondary softer "tock" for even seconds
   */
  public playTock(isReverse: boolean = false) {
    if (!this.enabled) return;
    this.resume();
    if (!this.ctx || !this.masterVolume) return;

    const now = this.ctx.currentTime;

    // First click
    this.createEscapementClick(now, 2400, 0.04, 0.01);

    // Second click
    this.createEscapementClick(now + 0.012, 1600, 0.025, 0.006);

    if (isReverse) {
      this.createEscapementClick(now + 0.028, 3000, 0.015, 0.004);
    }
  }

  private createEscapementClick(time: number, freq: number, gainVal: number, duration: number) {
    if (!this.ctx || !this.masterVolume) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    // Highpass metal tick feel
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(gainVal, time + 0.001);
    gain.gain.exponentialRampToValueAtTime(0.00001, time + duration);

    osc.connect(gain);
    gain.connect(this.masterVolume);

    osc.start(time);
    osc.stop(time + duration + 0.01);
  }

  /**
   * Synthesizes a beautiful grandfather/vintage clock Westminster-style premium chime when a Pomodoro or Countdown finish.
   */
  public playPremiumChime() {
    if (!this.enabled) return;
    this.resume();
    if (!this.ctx || !this.masterVolume) return;

    const now = this.ctx.currentTime;
    // Harmonic bell pitches (E4, G#4, F#4, B3)
    const notes = [
      { freq: 329.63, timeOffset: 0.0 },  // E4
      { freq: 415.30, timeOffset: 0.3 },  // G#4
      { freq: 369.99, timeOffset: 0.6 },  // F#4
      { freq: 246.94, timeOffset: 0.9 },  // B3
      { freq: 329.63, timeOffset: 1.5, final: true }, // E4 resonance
    ];

    notes.forEach((note) => {
      this.createBellChime(now + note.timeOffset, note.freq, note.final ? 1.5 : 0.8);
    });
  }

  private createBellChime(time: number, rootFreq: number, duration: number) {
    if (!this.ctx || !this.masterVolume) return;

    // Ring multiple partials to create a rich mechanical bell sound
    const partials = [1.0, 1.5, 2.0, 3.2, 4.0, 4.5];
    const partialGains = [0.4, 0.15, 0.2, 0.08, 0.05, 0.02];

    partials.forEach((partial, index) => {
      if (!this.ctx || !this.masterVolume) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(rootFreq * partial, time);

      // Bell decay envelope
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(partialGains[index] * 0.5, time + 0.01);
      
      // Partials decay faster than root frequency
      const decayMultiplier = 1 / partial;
      gain.gain.exponentialRampToValueAtTime(0.00001, time + duration * decayMultiplier);

      osc.connect(gain);
      gain.connect(this.masterVolume);

      osc.start(time);
      osc.stop(time + duration + 0.1);
    });
  }

  /**
   * Play heavy casing flip sliding sound
   */
  public playCaseFlip() {
    if (!this.enabled) return;
    this.resume();
    if (!this.ctx || !this.masterVolume) return;

    const now = this.ctx.currentTime;
    // Slide swoosh
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.3);

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.15, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain);
    gain.connect(this.masterVolume);

    osc.start(now);
    osc.stop(now + 0.35);

    // Friction rattle
    this.createEscapementClick(now + 0.05, 800, 0.04, 0.05);
    this.createEscapementClick(now + 0.15, 600, 0.03, 0.05);
    this.createEscapementClick(now + 0.25, 400, 0.05, 0.05);
  }
}

export const audioEngine = new AudioEngine();

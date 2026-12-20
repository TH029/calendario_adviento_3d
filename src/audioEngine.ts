// Gentle Christmas Music Box Synthesizer using Web Audio API (no external files)

interface NoteEvent {
  midi: number;
  beat: number;
  dur: number;
  gain?: number;
}

// Music box arrangement inspired by "Noche de Paz" (Silent Night)
const MELODY_NOTES: NoteEvent[] = [
  // Phrase 1: G - A - G - E
  { midi: 67, beat: 0.0, dur: 1.4, gain: 0.2 },
  { midi: 69, beat: 1.5, dur: 0.5, gain: 0.16 },
  { midi: 67, beat: 2.0, dur: 1.0, gain: 0.18 },
  { midi: 64, beat: 3.0, dur: 2.8, gain: 0.2 },
  // Phrase 2: G - A - G - E
  { midi: 67, beat: 6.0, dur: 1.4, gain: 0.2 },
  { midi: 69, beat: 7.5, dur: 0.5, gain: 0.16 },
  { midi: 67, beat: 8.0, dur: 1.0, gain: 0.18 },
  { midi: 64, beat: 9.0, dur: 2.8, gain: 0.2 },
  // Phrase 3: D5 - D5 - B
  { midi: 74, beat: 12.0, dur: 1.9, gain: 0.22 },
  { midi: 74, beat: 14.0, dur: 0.9, gain: 0.19 },
  { midi: 71, beat: 15.0, dur: 2.8, gain: 0.21 },
  // Phrase 4: C5 - C5 - G
  { midi: 72, beat: 18.0, dur: 1.9, gain: 0.22 },
  { midi: 72, beat: 20.0, dur: 0.9, gain: 0.19 },
  { midi: 67, beat: 21.0, dur: 2.8, gain: 0.2 },
  // Phrase 5: A - A - C5 - B - A
  { midi: 69, beat: 24.0, dur: 1.9, gain: 0.2 },
  { midi: 69, beat: 26.0, dur: 0.9, gain: 0.18 },
  { midi: 72, beat: 27.0, dur: 1.4, gain: 0.21 },
  { midi: 71, beat: 28.5, dur: 0.5, gain: 0.17 },
  { midi: 69, beat: 29.0, dur: 1.0, gain: 0.18 },
  // Phrase 6: G - A - G - E
  { midi: 67, beat: 30.0, dur: 1.4, gain: 0.2 },
  { midi: 69, beat: 31.5, dur: 0.5, gain: 0.16 },
  { midi: 67, beat: 32.0, dur: 1.0, gain: 0.18 },
  { midi: 64, beat: 33.0, dur: 2.8, gain: 0.2 },
  // Phrase 7: D5 - D5 - F5 - D5 - B
  { midi: 74, beat: 36.0, dur: 1.9, gain: 0.22 },
  { midi: 74, beat: 38.0, dur: 0.9, gain: 0.19 },
  { midi: 77, beat: 39.0, dur: 1.4, gain: 0.21 },
  { midi: 74, beat: 40.5, dur: 0.5, gain: 0.17 },
  { midi: 71, beat: 41.0, dur: 1.0, gain: 0.19 },
  // Phrase 8: C5 - E5 - C5 - G - E - G - F - D - C
  { midi: 72, beat: 42.0, dur: 2.6, gain: 0.22 },
  { midi: 76, beat: 45.0, dur: 2.6, gain: 0.21 },
  { midi: 72, beat: 48.0, dur: 1.4, gain: 0.2 },
  { midi: 67, beat: 49.5, dur: 0.5, gain: 0.16 },
  { midi: 64, beat: 50.0, dur: 1.0, gain: 0.17 },
  { midi: 67, beat: 51.0, dur: 1.4, gain: 0.18 },
  { midi: 65, beat: 52.5, dur: 0.5, gain: 0.16 },
  { midi: 62, beat: 53.0, dur: 1.0, gain: 0.17 },
  { midi: 60, beat: 54.0, dur: 4.5, gain: 0.22 },
];

const BASS_NOTES: NoteEvent[] = [
  // Gentle waltz arpeggios under each 6-beat phrase
  { midi: 48, beat: 0, dur: 2.8 }, { midi: 55, beat: 1, dur: 2.4 }, { midi: 60, beat: 2, dur: 2.0 },
  { midi: 48, beat: 3, dur: 2.8 }, { midi: 55, beat: 4, dur: 2.4 }, { midi: 60, beat: 5, dur: 2.0 },
  { midi: 48, beat: 6, dur: 2.8 }, { midi: 55, beat: 7, dur: 2.4 }, { midi: 60, beat: 8, dur: 2.0 },
  { midi: 48, beat: 9, dur: 2.8 }, { midi: 55, beat: 10, dur: 2.4 }, { midi: 60, beat: 11, dur: 2.0 },
  { midi: 43, beat: 12, dur: 2.8 }, { midi: 50, beat: 13, dur: 2.4 }, { midi: 55, beat: 14, dur: 2.0 },
  { midi: 43, beat: 15, dur: 2.8 }, { midi: 50, beat: 16, dur: 2.4 }, { midi: 59, beat: 17, dur: 2.0 },
  { midi: 48, beat: 18, dur: 2.8 }, { midi: 55, beat: 19, dur: 2.4 }, { midi: 60, beat: 20, dur: 2.0 },
  { midi: 48, beat: 21, dur: 2.8 }, { midi: 55, beat: 22, dur: 2.4 }, { midi: 60, beat: 23, dur: 2.0 },
  { midi: 41, beat: 24, dur: 2.8 }, { midi: 48, beat: 25, dur: 2.4 }, { midi: 53, beat: 26, dur: 2.0 },
  { midi: 41, beat: 27, dur: 2.8 }, { midi: 48, beat: 28, dur: 2.4 }, { midi: 53, beat: 29, dur: 2.0 },
  { midi: 48, beat: 30, dur: 2.8 }, { midi: 55, beat: 31, dur: 2.4 }, { midi: 60, beat: 32, dur: 2.0 },
  { midi: 48, beat: 33, dur: 2.8 }, { midi: 55, beat: 34, dur: 2.4 }, { midi: 60, beat: 35, dur: 2.0 },
  { midi: 43, beat: 36, dur: 2.8 }, { midi: 50, beat: 37, dur: 2.4 }, { midi: 55, beat: 38, dur: 2.0 },
  { midi: 43, beat: 39, dur: 2.8 }, { midi: 50, beat: 40, dur: 2.4 }, { midi: 59, beat: 41, dur: 2.0 },
  { midi: 48, beat: 42, dur: 2.8 }, { midi: 55, beat: 43, dur: 2.4 }, { midi: 60, beat: 44, dur: 2.0 },
  { midi: 45, beat: 45, dur: 2.8 }, { midi: 52, beat: 46, dur: 2.4 }, { midi: 60, beat: 47, dur: 2.0 },
  { midi: 48, beat: 48, dur: 2.8 }, { midi: 55, beat: 49, dur: 2.0 }, { midi: 60, beat: 50, dur: 1.8 },
  { midi: 43, beat: 51, dur: 2.8 }, { midi: 50, beat: 52, dur: 2.0 }, { midi: 55, beat: 53, dur: 1.8 },
  { midi: 48, beat: 54, dur: 5.0 }, { midi: 55, beat: 54.4, dur: 4.6 }, { midi: 64, beat: 54.8, dur: 4.2 },
];

const TOTAL_BEATS = 60;
const BEAT_SEC = 0.56;

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export class MusicBoxAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private loopTimer: number | null = null;
  private playing = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.42;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playBellTone(
    midi: number,
    startTime: number,
    duration: number,
    peakGain: number,
    isBass = false
  ): void {
    if (!this.ctx || !this.masterGain) return;
    const freq = midiToFreq(midi);

    // Primary celesta/music-box sine
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    // Delicate crystalline harmonic overtone
    const overtone = this.ctx.createOscillator();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * (isBass ? 2 : 3), startTime);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 0.018);
    env.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

    const overEnv = this.ctx.createGain();
    overEnv.gain.setValueAtTime(0.0001, startTime);
    overEnv.gain.linearRampToValueAtTime(
      peakGain * (isBass ? 0.14 : 0.2),
      startTime + 0.01
    );
    overEnv.gain.exponentialRampToValueAtTime(
      0.0004,
      startTime + Math.min(duration * 0.65, 1.1)
    );

    osc.connect(env);
    env.connect(this.masterGain);
    overtone.connect(overEnv);
    overEnv.connect(this.masterGain);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + duration + 0.05);
    overtone.stop(startTime + duration + 0.05);
  }

  private schedulePhrase(): void {
    if (!this.playing || !this.ctx) return;
    const baseTime = this.ctx.currentTime + 0.08;

    for (const note of MELODY_NOTES) {
      this.playBellTone(
        note.midi,
        baseTime + note.beat * BEAT_SEC,
        note.dur * BEAT_SEC + 0.4,
        note.gain ?? 0.2,
        false
      );
    }

    for (const note of BASS_NOTES) {
      this.playBellTone(
        note.midi,
        baseTime + note.beat * BEAT_SEC,
        note.dur * BEAT_SEC + 0.35,
        0.075,
        true
      );
    }

    this.loopTimer = window.setTimeout(() => {
      if (this.playing) this.schedulePhrase();
    }, TOTAL_BEATS * BEAT_SEC * 1000);
  }

  start(): boolean {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (this.playing) return true;
    this.playing = true;
    if (this.masterGain) {
      const now = ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(0.01, now);
      this.masterGain.gain.linearRampToValueAtTime(0.42, now + 0.4);
    }
    this.schedulePhrase();
    return true;
  }

  stop(): void {
    this.playing = false;
    if (this.loopTimer !== null) {
      window.clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.08);
    }
  }

  toggle(): boolean {
    if (this.playing) {
      this.stop();
      return false;
    }
    return this.start();
  }

  playWindowChime(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime + 0.01;
    // Sparkling ascending bell triad
    const chord = [72, 76, 79, 84];
    chord.forEach((midi, idx) => {
      this.playBellTone(midi, now + idx * 0.075, 0.9, 0.14 - idx * 0.018, false);
    });
  }

  isPlaying(): boolean {
    return this.playing;
  }

  dispose(): void {
    this.stop();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
    }
  }
}

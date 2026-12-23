// ============================================
// MindCare Sanctuary — Harmonic Web Audio Synthesizer
// 100% procedural offline acoustic soundscapes & chimes.
// No external MP3 / CDN network dependencies.
// Rich, soothing, and fully audible on laptop/phone speakers.
// ============================================

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.currentSoundscape = null;
    this.soundscapeNodes = [];
    this.soundscapeGain = null;
    this.currentVolume = 0.8;
  }

  async init() {
    try {
      if (!this.ctx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) {
          this.ctx = new AudioContextClass();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      return this.ctx;
    } catch (e) {
      console.warn('AudioContext init notice:', e);
      return null;
    }
  }

  // Soft singing-bowl harmonic chime for breathwork & feedback
  async playChime(type = 'inhale') {
    try {
      await this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;

      // Frequencies for soothing chords
      let freq = 432;
      if (type === 'inhale') freq = 528; // Transformation & peace
      else if (type === 'hold') freq = 639; // Heart connection
      else if (type === 'exhale') freq = 396; // Release fear & tension
      else if (type === 'complete') freq = 741; // Intuition & clarity

      // Primary tone + gentle octave overtone
      [freq, freq * 1.5].forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f, now);

        const peak = idx === 0 ? 0.35 : 0.12;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(peak, now + 0.12);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 2.5);
      });
    } catch (e) {
      console.warn('Audio playback error:', e);
    }
  }

  async playPop() {
    try {
      await this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340 + Math.random() * 160, now);
      osc.frequency.exponentialRampToValueAtTime(130, now + 0.08);

      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.1);
    } catch (e) {
      console.warn('Pop sound error:', e);
    }
  }

  /**
   * Procedural Ambient Soundscape Synthesizer
   * Continuous acoustic atmospheres fully audible on laptop/phone speakers:
   * 1. Binaural Delta Waves with Soft Rain (pink noise rain + warm celestial singing bowl chords)
   * 2. Gentle Acoustic Harmony (432Hz Solfeggio natural resonance)
   * 3. 528Hz Solfeggio Deep Peace Sanctuary
   */
  async startSoundscape(name = 'binaural', volume = 0.8) {
    try {
      await this.init();
      if (!this.ctx) return false;

      // Stop any previously running audio cleanly
      this.stopSoundscape();

      // Instant pleasant chime confirmation
      this.playChime('hold');

      this.currentVolume = Math.max(0.05, Math.min(1.0, volume));
      const now = this.ctx.currentTime;

      // Master output gain node
      const master = this.ctx.createGain();
      master.gain.setValueAtTime(0.01, now);
      master.gain.linearRampToValueAtTime(this.currentVolume * 0.75, now + 0.5);
      master.connect(this.ctx.destination);

      this.soundscapeGain = master;
      this.currentSoundscape = name;

      const trackKey = (name || '').toLowerCase();

      if (trackKey.includes('rain') || trackKey.includes('binaural') || trackKey.includes('delta')) {
        // ==========================================
        // 1. Lush Organic Soft Rain Layer
        // ==========================================
        const bufferSecs = 4;
        const bufferSize = this.ctx.sampleRate * bufferSecs;
        const noiseBuffer = this.ctx.createBuffer(2, bufferSize, this.ctx.sampleRate);

        for (let channel = 0; channel < 2; channel++) {
          const data = noiseBuffer.getChannelData(channel);
          let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
          for (let i = 0; i < bufferSize; i++) {
            const white = (Math.random() * 2 - 1) * 0.5;
            // Paul Kellet's Pink Noise filter
            b0 = 0.99886 * b0 + white * 0.0555179;
            b1 = 0.99332 * b1 + white * 0.0750759;
            b2 = 0.96900 * b2 + white * 0.1538520;
            b3 = 0.86650 * b3 + white * 0.3104856;
            b4 = 0.55000 * b4 + white * 0.5329522;
            b5 = -0.7616 * b5 - white * 0.0168980;
            const pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
            b6 = white * 0.115926;
            data[i] = pink * 0.45;
          }
        }

        const rainSource = this.ctx.createBufferSource();
        rainSource.buffer = noiseBuffer;
        rainSource.loop = true;

        // Lowpass filter to give rain a warm, cozy patter
        const rainLp = this.ctx.createBiquadFilter();
        rainLp.type = 'lowpass';
        rainLp.frequency.setValueAtTime(2400, now);

        // Highpass filter to eliminate muddy boom
        const rainHp = this.ctx.createBiquadFilter();
        rainHp.type = 'highpass';
        rainHp.frequency.setValueAtTime(200, now);

        const rainGain = this.ctx.createGain();
        rainGain.gain.setValueAtTime(0.42, now);

        rainSource.connect(rainLp);
        rainLp.connect(rainHp);
        rainHp.connect(rainGain);
        rainGain.connect(master);
        rainSource.start(now);
        this.soundscapeNodes.push(rainSource, rainLp, rainHp, rainGain);

        // ==========================================
        // 2. Warm Celestial Ambient Chords (Delta Binaural)
        // Frequencies in clear vocal/chime range:
        // C4 (261.63Hz), E4 (329.63Hz), G4 (392Hz), C5 (523.25Hz)
        // Binaural beat: 2.5Hz (Deep Delta brainwave relaxation)
        // ==========================================
        const chordNotes = [
          { f: 261.63, vol: 0.32, type: 'triangle' },
          { f: 329.63, vol: 0.28, type: 'sine' },
          { f: 392.00, vol: 0.26, type: 'triangle' },
          { f: 523.25, vol: 0.22, type: 'sine' }
        ];

        chordNotes.forEach((note, i) => {
          // Left ear oscillator
          const oscL = this.ctx.createOscillator();
          oscL.type = note.type;
          oscL.frequency.setValueAtTime(note.f, now);

          // Right ear oscillator (offset by 2.5Hz Delta beat)
          const oscR = this.ctx.createOscillator();
          oscR.type = note.type;
          oscR.frequency.setValueAtTime(note.f + 2.5, now);

          const voiceGainL = this.ctx.createGain();
          const voiceGainR = this.ctx.createGain();
          voiceGainL.gain.setValueAtTime(note.vol, now);
          voiceGainR.gain.setValueAtTime(note.vol, now);

          // Gentle lowpass filter on chords for velvety singing-bowl warmth
          const chordLp = this.ctx.createBiquadFilter();
          chordLp.type = 'lowpass';
          chordLp.frequency.setValueAtTime(1600, now);

          if (this.ctx.createStereoPanner) {
            const panL = this.ctx.createStereoPanner();
            panL.pan.setValueAtTime(-0.7, now);
            const panR = this.ctx.createStereoPanner();
            panR.pan.setValueAtTime(0.7, now);

            oscL.connect(voiceGainL);
            voiceGainL.connect(panL);
            panL.connect(chordLp);

            oscR.connect(voiceGainR);
            voiceGainR.connect(panR);
            panR.connect(chordLp);

            this.soundscapeNodes.push(panL, panR);
          } else {
            oscL.connect(voiceGainL);
            voiceGainL.connect(chordLp);

            oscR.connect(voiceGainR);
            voiceGainR.connect(chordLp);
          }

          chordLp.connect(master);

          oscL.start(now);
          oscR.start(now);
          this.soundscapeNodes.push(oscL, oscR, voiceGainL, voiceGainR, chordLp);
        });

      } else if (trackKey.includes('528') || trackKey.includes('peace') || trackKey.includes('solfeggio')) {
        // 528Hz Solfeggio Sanctuary Chords (Transformation & Deep Peace)
        const notes = [
          { f: 264.0, vol: 0.35, type: 'triangle' },
          { f: 396.0, vol: 0.30, type: 'sine' },
          { f: 528.0, vol: 0.38, type: 'triangle' },
          { f: 792.0, vol: 0.22, type: 'sine' }
        ];

        notes.forEach(note => {
          const osc = this.ctx.createOscillator();
          osc.type = note.type;
          osc.frequency.setValueAtTime(note.f, now);

          const gain = this.ctx.createGain();
          gain.gain.setValueAtTime(note.vol, now);

          const lp = this.ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.setValueAtTime(1800, now);

          osc.connect(gain);
          gain.connect(lp);
          lp.connect(master);

          osc.start(now);
          this.soundscapeNodes.push(osc, gain, lp);
        });

      } else {
        // 432Hz Natural Frequency Warmth
        const notes = [
          { f: 216.0, vol: 0.32, type: 'triangle' },
          { f: 324.0, vol: 0.28, type: 'sine' },
          { f: 432.0, vol: 0.36, type: 'triangle' },
          { f: 648.0, vol: 0.22, type: 'sine' }
        ];

        notes.forEach(note => {
          const osc = this.ctx.createOscillator();
          osc.type = note.type;
          osc.frequency.setValueAtTime(note.f, now);

          const gain = this.ctx.createGain();
          gain.gain.setValueAtTime(note.vol, now);

          const lp = this.ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.setValueAtTime(1800, now);

          osc.connect(gain);
          gain.connect(lp);
          lp.connect(master);

          osc.start(now);
          this.soundscapeNodes.push(osc, gain, lp);
        });
      }

      return true;
    } catch (e) {
      console.warn('Error starting soundscape:', e);
      return false;
    }
  }

  setVolume(volume) {
    try {
      this.currentVolume = Math.max(0, Math.min(1.0, volume));
      if (this.soundscapeGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.soundscapeGain.gain.setValueAtTime(this.soundscapeGain.gain.value, now);
        this.soundscapeGain.gain.linearRampToValueAtTime(this.currentVolume * 0.75, now + 0.1);
      }
    } catch (e) {
      console.warn('Error adjusting volume:', e);
    }
  }

  stopSoundscape() {
    try {
      if (this.soundscapeGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.soundscapeGain.gain.setValueAtTime(this.soundscapeGain.gain.value, now);
        this.soundscapeGain.gain.linearRampToValueAtTime(0.001, now + 0.25);
      }

      const nodesToStop = [...this.soundscapeNodes];
      this.soundscapeNodes = [];
      this.currentSoundscape = null;

      setTimeout(() => {
        nodesToStop.forEach(n => {
          try {
            if (typeof n.stop === 'function') n.stop();
            if (typeof n.disconnect === 'function') n.disconnect();
          } catch (_) {}
        });
      }, 300);
    } catch (e) {
      console.warn('Error stopping soundscape:', e);
    }
  }

  getActiveSoundscape() {
    return this.currentSoundscape;
  }
}

export const soundEngine = new SoundEngine();

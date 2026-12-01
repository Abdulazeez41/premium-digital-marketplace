// Procedural Ambient Sound Generator for Focus Engine
// Synthesizes Alpha Binaural Beats, Pink Noise / Soft Rain, and Warm Harmonic Drone using the Web Audio API

class FocusAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private currentPreset: string | null = null;
  private activeNodes: { stop?: () => void; disconnect: () => void }[] = [];
  private isPlaying: boolean = false;
  private volume: number = 0.5;

  private initContext() {
    if (typeof window === "undefined") return;

    if (!this.ctx) {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
    if (!this.masterGain && this.ctx) {
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
  }

  public setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.volume,
        this.ctx.currentTime,
        0.05,
      );
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public getCurrentPreset(): string | null {
    return this.currentPreset;
  }

  public stop() {
    if (!this.ctx || !this.isPlaying) return;

    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2);
    }

    setTimeout(() => {
      this.activeNodes.forEach((node) => {
        try {
          if (node.stop) node.stop();
          node.disconnect();
        } catch {
          // already disconnected
        }
      });
      this.activeNodes = [];
      this.isPlaying = false;
      this.currentPreset = null;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
      }
    }, 250);
  }

  // 1. Alpha Binaural Waves (196Hz base + 10Hz offset = 206Hz for deep focus)
  public playBinauralAlpha() {
    this.initContext();
    this.stop();

    if (!this.ctx || !this.masterGain) return;

    const baseFreq = 196;
    const beatFreq = 10;

    const oscL = this.ctx.createOscillator();
    const panL = this.ctx.createStereoPanner
      ? this.ctx.createStereoPanner()
      : null;
    const gainL = this.ctx.createGain();

    oscL.type = "sine";
    oscL.frequency.setValueAtTime(baseFreq, this.ctx.currentTime);
    gainL.gain.setValueAtTime(0.18, this.ctx.currentTime);

    const oscR = this.ctx.createOscillator();
    const panR = this.ctx.createStereoPanner
      ? this.ctx.createStereoPanner()
      : null;
    const gainR = this.ctx.createGain();

    oscR.type = "sine";
    oscR.frequency.setValueAtTime(baseFreq + beatFreq, this.ctx.currentTime);
    gainR.gain.setValueAtTime(0.18, this.ctx.currentTime);

    if (panL && panR) {
      panL.pan.setValueAtTime(-0.9, this.ctx.currentTime);
      panR.pan.setValueAtTime(0.9, this.ctx.currentTime);
      oscL.connect(gainL).connect(panL).connect(this.masterGain);
      oscR.connect(gainR).connect(panR).connect(this.masterGain);
    } else {
      oscL.connect(gainL).connect(this.masterGain);
      oscR.connect(gainR).connect(this.masterGain);
    }

    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = "sine";
    subOsc.frequency.setValueAtTime(baseFreq / 2, this.ctx.currentTime);
    subGain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    subOsc.connect(subGain).connect(this.masterGain);

    oscL.start();
    oscR.start();
    subOsc.start();

    this.activeNodes.push(
      { stop: () => oscL.stop(), disconnect: () => oscL.disconnect() },
      { stop: () => oscR.stop(), disconnect: () => oscR.disconnect() },
      { stop: () => subOsc.stop(), disconnect: () => subOsc.disconnect() },
      { disconnect: () => gainL.disconnect() },
      { disconnect: () => gainR.disconnect() },
      { disconnect: () => subGain.disconnect() },
    );

    this.isPlaying = true;
    this.currentPreset = "binaural";
  }

  // 2. Soft Pink Noise & Rain Texture
  public playPinkRain() {
    this.initContext();
    this.stop();

    if (!this.ctx || !this.masterGain) return;

    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(
      1,
      bufferSize,
      this.ctx.sampleRate,
    );
    const output = noiseBuffer.getChannelData(0);

    let b0 = 0,
      b1 = 0,
      b2 = 0,
      b3 = 0,
      b4 = 0,
      b5 = 0,
      b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(800, this.ctx.currentTime);

    const rainGain = this.ctx.createGain();
    rainGain.gain.setValueAtTime(0.2, this.ctx.currentTime);

    whiteNoise.connect(filter).connect(rainGain).connect(this.masterGain);
    whiteNoise.start();

    this.activeNodes.push(
      { stop: () => whiteNoise.stop(), disconnect: () => whiteNoise.disconnect() },
      { disconnect: () => filter.disconnect() },
      { disconnect: () => rainGain.disconnect() },
    );

    this.isPlaying = true;
    this.currentPreset = "rain";
  }

  // 3. Warm Harmonic Drone
  public playWarmDrone() {
    this.initContext();
    this.stop();

    if (!this.ctx || !this.masterGain) return;

    const fundamental = 110; // A2
    const freqs = [
      fundamental,
      fundamental * 1.5,
      fundamental * 2,
      fundamental * 2.5,
    ];

    freqs.forEach((f, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = idx % 2 === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(f, this.ctx.currentTime);

      const amp = 0.1 / (idx + 1);
      gain.gain.setValueAtTime(amp, this.ctx.currentTime);

      osc.connect(gain).connect(this.masterGain);
      osc.start();

      this.activeNodes.push(
        { stop: () => osc.stop(), disconnect: () => osc.disconnect() },
        { disconnect: () => gain.disconnect() },
      );
    });

    this.isPlaying = true;
    this.currentPreset = "drone";
  }
}

export const focusAudio = new FocusAudioEngine();

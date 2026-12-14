export class AudioManager {
  constructor() {
    this.enabled = true;
    this.context = null;
  }

  play(type = 'eat') {
    if (!this.enabled) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.context ||= new AudioContext();
      if (this.context.state === 'suspended') this.context.resume();
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      const now = this.context.currentTime;
      const tones = { eat: [540, 760], level: [440, 880], power: [300, 960], over: [240, 75], click: [420, 520] };
      const [start, end] = tones[type] || tones.eat;
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(start, now);
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, end), now + 0.12);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.12, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      oscillator.connect(gain);
      gain.connect(this.context.destination);
      oscillator.start(now);
      oscillator.stop(now + 0.19);
    } catch {
      // Audio is optional; gameplay continues if browser audio is unavailable.
    }
  }
}

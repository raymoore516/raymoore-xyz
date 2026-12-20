export class GameAudio {
  private context?: AudioContext;

  unlock() {
    if (!window.AudioContext) return;
    this.context ??= new AudioContext();
    void this.context.resume();
  }

  tone(from: number, to: number, duration: number, delay = 0) {
    const context = this.context;
    if (!context) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const start = context.currentTime + delay;
    oscillator.type = 'square';
    oscillator.frequency.setValueAtTime(from, start);
    oscillator.frequency.exponentialRampToValueAtTime(to, start + duration);
    gain.gain.setValueAtTime(0.045, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration);
  }

  close() {
    void this.context?.close();
    this.context = undefined;
  }
}

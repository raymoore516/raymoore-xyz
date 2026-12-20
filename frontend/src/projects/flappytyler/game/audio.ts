export class GameAudio {
  private context?: AudioContext;
  private previousSessionType?: string;

  unlock() {
    if (!window.AudioContext) return;
    if (!this.context) {
      // Request media playback so iOS can play effects in Silent Mode.
      this.previousSessionType = this.setSessionType('playback');
      try {
        this.context = new AudioContext();
      } catch {
        this.close();
        return;
      }
    }
    this.resume();
  }

  private setSessionType(type: string) {
    try {
      const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
      if (!session || session.type === type) return;
      const previous = session.type;
      session.type = type;
      return previous;
    } catch {
      // Some browsers expose the API but restrict session changes.
    }
  }

  resume() {
    if (!this.context || this.context.state === 'running') return;
    void this.context.resume().catch(() => {
      // A blocked or interrupted context can be retried on the next gesture.
    });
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
    if (this.previousSessionType !== undefined) {
      this.setSessionType(this.previousSessionType);
      this.previousSessionType = undefined;
    }
  }
}

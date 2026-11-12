export class CrossfadeEngine {
  private position = 0; // 0.0 (100% Deck A) to 1.0 (100% Deck B)
  private isAutomating = false;
  private animFrameId: number | null = null;

  constructor(initialPosition = 0) {
    this.position = initialPosition;
  }

  /**
   * Returns equal-power gains for Deck A and Deck B
   * Energy preserved: cos^2(theta) + sin^2(theta) = 1.0
   */
  getGains(pos = this.position): { gainA: number; gainB: number } {
    const clamped = Math.max(0, Math.min(pos, 1.0));
    const angle = clamped * 0.5 * Math.PI;
    return {
      gainA: Math.cos(angle),
      gainB: Math.sin(angle),
    };
  }

  getPosition(): number {
    return this.position;
  }

  setPosition(pos: number) {
    this.position = Math.max(0, Math.min(pos, 1.0));
  }

  /**
   * Automates crossfade smoothly over durationSeconds
   */
  automateTo(
    targetPos: number,
    durationMs: number,
    onProgress: (currentPos: number, gainA: number, gainB: number) => void,
    onComplete?: () => void
  ) {
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }

    const startPos = this.position;
    const diff = targetPos - startPos;
    const startTime = performance.now();
    this.isAutomating = true;

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1.0);

      // Smooth cubic ease in-out
      const ease = progress < 0.5 ? 2 * progress * progress : -1 + (4 - 2 * progress) * progress;
      const currentPos = startPos + diff * ease;
      this.position = currentPos;

      const { gainA, gainB } = this.getGains(currentPos);
      onProgress(currentPos, gainA, gainB);

      if (progress < 1.0) {
        this.animFrameId = requestAnimationFrame(step);
      } else {
        this.position = targetPos;
        this.isAutomating = false;
        this.animFrameId = null;
        if (onComplete) onComplete();
      }
    };

    this.animFrameId = requestAnimationFrame(step);
  }

  cancelAutomation() {
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
      this.isAutomating = false;
    }
  }
}


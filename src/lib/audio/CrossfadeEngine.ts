export class CrossfadeEngine {
  private position: number; // 0.0 (100% Deck A) .. 0.5 (Center) .. 1.0 (100% Deck B)

  constructor(initialPosition = 0.5) {
    this.position = CrossfadeEngine.clamp(initialPosition);
  }

  static clamp(pos: number): number {
    if (!Number.isFinite(pos)) return 0.5;
    return Math.max(0, Math.min(1, pos));
  }

  /**
   * Equal-power crossfade gains: cos^2(theta) + sin^2(theta) = 1.0.
   * Exact endpoints: 0.0 -> (1, 0), 0.5 -> (~0.7071, ~0.7071), 1.0 -> (0, 1).
   */
  getGains(pos = this.position): { gainA: number; gainB: number } {
    const clamped = CrossfadeEngine.clamp(pos);
    if (clamped === 0) return { gainA: 1, gainB: 0 };
    if (clamped === 1) return { gainA: 0, gainB: 1 };
    const angle = clamped * 0.5 * Math.PI;
    return {
      gainA: Math.cos(angle),
      gainB: Math.sin(angle),
    };
  }

  getPosition(): number {
    return this.position;
  }

  setPosition(pos: number): { gainA: number; gainB: number } {
    this.position = CrossfadeEngine.clamp(pos);
    return this.getGains(this.position);
  }
}

import { PlannedSectionTransition } from '../types/music';

export interface ScheduleEvent {
  segmentIndex: number;
  triggerTimeSec: number;
  type: 'prepare_next' | 'start_transition' | 'transition_complete';
}

export class AudioScheduler {
  private timerId: number | null = null;
  private currentSegmentIndex = 0;
  private segments: PlannedSectionTransition[] = [];
  private isRunning = false;

  private onTransitionDue?: (nextIndex: number) => void;

  setSegments(segments: PlannedSectionTransition[]) {
    this.segments = segments;
    this.currentSegmentIndex = 0;
  }

  getCurrentSegmentIndex(): number {
    return this.currentSegmentIndex;
  }

  setCurrentSegmentIndex(index: number) {
    this.currentSegmentIndex = Math.max(0, Math.min(index, this.segments.length - 1));
  }

  start(onTransitionDue: (nextIndex: number) => void) {
    this.onTransitionDue = onTransitionDue;
    this.isRunning = true;
  }

  stop() {
    this.isRunning = false;
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  checkTransitionTrigger(currentPlaybackSec: number, currentDurationSec: number, transitionWindowSec = 8): boolean {
    if (!this.isRunning || this.segments.length <= 1) return false;

    // Trigger transition when time remaining in current song section is <= transitionWindowSec
    const timeRemaining = currentDurationSec - currentPlaybackSec;
    if (timeRemaining <= transitionWindowSec && timeRemaining > 0.5) {
      const nextIndex = this.currentSegmentIndex + 1;
      if (nextIndex < this.segments.length) {
        return true;
      }
    }
    return false;
  }

  advanceToNext(): number | null {
    if (this.currentSegmentIndex + 1 < this.segments.length) {
      this.currentSegmentIndex++;
      return this.currentSegmentIndex;
    }
    return null;
  }

  stepBack(): number | null {
    if (this.currentSegmentIndex > 0) {
      this.currentSegmentIndex--;
      return this.currentSegmentIndex;
    }
    return null;
  }
}


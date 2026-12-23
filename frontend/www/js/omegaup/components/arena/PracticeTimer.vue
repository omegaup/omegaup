<template>
  <aside
    data-practice-timer
    class="practice-timer"
    role="group"
    :aria-label="T.arenaPracticeTimerTitle"
  >
    <span class="practice-timer__title">
      {{ T.arenaPracticeTimerTitle }}
    </span>

    <span class="practice-timer__display" role="timer" aria-live="off">
      {{ formattedElapsed }}
    </span>

    <div class="practice-timer__controls">
      <button
        class="practice-timer__toggle"
        type="button"
        :aria-label="
          isPaused ? T.arenaPracticeTimerResume : T.arenaPracticeTimerPause
        "
        :title="
          isPaused ? T.arenaPracticeTimerResume : T.arenaPracticeTimerPause
        "
        @click.stop="togglePause"
      >
        <font-awesome-icon
          :icon="isPaused ? 'play' : 'pause'"
          aria-hidden="true"
        />
      </button>

      <button
        class="practice-timer__reset"
        type="button"
        :aria-label="T.arenaPracticeTimerReset"
        :title="T.arenaPracticeTimerReset"
        @click.stop="resetTimer"
      >
        <font-awesome-icon icon="redo-alt" aria-hidden="true" />
      </button>
    </div>
  </aside>
</template>

<script lang="ts">
import { Vue, Component, Prop, Watch } from 'vue-property-decorator';
import { library } from '@fortawesome/fontawesome-svg-core';
import { fas } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import T from '../../lang';

library.add(fas);

interface StoredTimerState {
  elapsedMs: number;
  isPaused: boolean;
}

@Component({
  components: {
    'font-awesome-icon': FontAwesomeIcon,
  },
})
export default class ArenaPracticeTimer extends Vue {
  @Prop({ required: true }) contestAlias!: string;
  @Prop({ required: true }) problemAlias!: string;
  @Prop({ default: true }) isActive!: boolean;

  T = T;

  elapsedMs = 0;
  isPaused = false;
  startedAt: number | null = null;
  intervalId: number | null = null;

  private get timerStorageKey(): string {
    return `arena:practice-timer:${encodeURIComponent(
      this.contestAlias,
    )}:${encodeURIComponent(this.problemAlias)}`;
  }

  get formattedElapsed(): string {
    const totalSeconds = Math.floor(this.elapsedMs / 1000);

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const pad = (value: number): string =>
      value < 10 ? `0${value}` : `${value}`;

    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }

  mounted(): void {
    this.loadTimerState();

    if (!this.isPaused && this.isActive) {
      this.startedAt = Date.now();
    }

    this.intervalId = window.setInterval(this.updateElapsed, 1000);
  }

  @Watch('isActive')
  onActiveChanged(isActive: boolean): void {
    if (isActive) {
      if (!this.isPaused && this.startedAt === null) {
        this.startedAt = Date.now();
      }
      return;
    }

    this.updateElapsed();
    this.startedAt = null;
  }

  beforeDestroy(): void {
    this.updateElapsed();

    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }

    this.startedAt = null;
  }

  private loadTimerState(): void {
    try {
      const saved = window.localStorage.getItem(this.timerStorageKey);

      if (!saved) {
        return;
      }

      const state = JSON.parse(saved) as Partial<StoredTimerState>;

      if (
        typeof state.elapsedMs === 'number' &&
        Number.isFinite(state.elapsedMs) &&
        state.elapsedMs >= 0
      ) {
        this.elapsedMs = state.elapsedMs;
      }

      if (typeof state.isPaused === 'boolean') {
        this.isPaused = state.isPaused;
      }
    } catch {
      // Storage is optional; keep the timer functional when unavailable.
    }
  }

  private persistTimerState(): void {
    try {
      const state: StoredTimerState = {
        elapsedMs: this.elapsedMs,
        isPaused: this.isPaused,
      };

      window.localStorage.setItem(this.timerStorageKey, JSON.stringify(state));
    } catch {
      // Storage is optional; keep the timer functional when unavailable.
    }
  }

  updateElapsed(): void {
    if (this.startedAt === null) {
      return;
    }

    const now = Date.now();

    this.elapsedMs += Math.max(0, now - this.startedAt);
    this.startedAt = now;

    this.persistTimerState();
  }

  togglePause(): void {
    if (this.isPaused) {
      this.isPaused = false;

      if (this.isActive) {
        this.startedAt = Date.now();
      }
    } else {
      this.updateElapsed();
      this.isPaused = true;
      this.startedAt = null;
    }

    this.persistTimerState();
  }

  resetTimer(): void {
    this.elapsedMs = 0;

    this.startedAt = !this.isPaused && this.isActive ? Date.now() : null;

    this.persistTimerState();
  }
}
</script>

<style lang="scss" scoped>
@import '../../../../sass/main.scss';

.practice-timer {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.6rem;
  width: 100%;
  max-width: 100%;
  padding: 0.65rem 0.85rem;
  background-color: var(--arena-background-color);
  color: inherit;
  border-top: 1px solid var(--arena-contest-navbar-problem-list-border-color);
}

.practice-timer button {
  border: 0;
  background: transparent;
  color: inherit;
  padding: 0.2rem 0.35rem;
  cursor: pointer;
  touch-action: manipulation;
}

.practice-timer__controls {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.practice-timer__toggle,
.practice-timer__reset {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  cursor: pointer;
  font-size: 1rem;
  border-radius: 0.25rem;
}

.practice-timer__toggle:hover,
.practice-timer__reset:hover {
  opacity: 0.7;
}

.practice-timer__display {
  min-width: 5.5rem;
  text-align: center;
  font-family: monospace;
  font-size: 1.1rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.practice-timer button:focus {
  outline: 2px solid var(--arena-contest-navleft-main-border-color);
  outline-offset: 2px;
}

.practice-timer__title,
.practice-timer__display,
.practice-timer__controls {
  flex: 0 0 auto;
  white-space: nowrap;
}

.practice-timer__title {
  min-width: max-content;
}

@media only screen and (max-width: 360px) {
  .practice-timer {
    gap: 0.35rem;
    padding: 0.45rem 0.55rem;
  }

  .practice-timer__title {
    display: none;
  }

  .practice-timer__display {
    min-width: 4.5rem;
    font-size: 1rem;
  }
}
</style>

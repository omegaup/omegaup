<template>
  <span data-count-down-timer>
    {{ formattedTimeLeft }}
  </span>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import type { PropType } from 'vue';
import { omegaup } from '../omegaup';
import * as time from '../time';
import * as ui from '../ui';
import T from '../lang';

export default defineComponent({
  name: 'Countdown',
  props: {
    targetTime: {
      type: Date,
      required: true,
    },
    countdownFormat: {
      type: Number as PropType<omegaup.CountdownFormat>,
      default: omegaup.CountdownFormat.EventCountdown,
    },
  },
  data() {
    return {
      timerInterval: 0 as number,
      currentTime: Date.now(),
    };
  },
  computed: {
    timeLeft(): number {
      return this.targetTime.getTime() - this.currentTime;
    },
    formattedTimeLeft(): string {
      switch (this.countdownFormat) {
        case omegaup.CountdownFormat.EventCountdown:
          if (this.timeLeft < 0) {
            return '00:00:00';
          }
          return time.formatDelta(this.timeLeft);
        case omegaup.CountdownFormat.WaitBetweenUploadsSeconds:
          return ui.formatString(T.arenaRunSubmitWaitBetweenUploads, {
            submissionGap: Math.ceil(this.timeLeft / 1000),
          });
        case omegaup.CountdownFormat.ContestHasNotStarted:
          if (this.timeLeft < 0) {
            return T.arenaContestHasAlreadyStarted;
          }
          return ui.formatString(T.contestWillBeginIn, {
            time: time.formatDelta(this.timeLeft),
          });
        case omegaup.CountdownFormat.AssignmentHasNotStarted:
          if (this.timeLeft < 0) {
            return T.arenaCourseAssignmentHasAlreadyStarted;
          }
          return ui.formatString(T.arenaCourseAssignmentWillBeginIn, {
            time: time.formatDelta(this.timeLeft),
          });
        case omegaup.CountdownFormat.RunCooldown:
          return ui.formatString(T.ephemeralGraderRunCooldown, {
            seconds: Math.max(0, Math.ceil(this.timeLeft / 1000)),
          });
        default:
          return '';
      }
    },
  },
  watch: {
    timeLeft(newValue: number): void {
      if (newValue > 0) return;
      if (!this.timerInterval) return;
      clearInterval(this.timerInterval);
      this.timerInterval = 0;
      this.$emit('finish');
    },
  },
  mounted() {
    this.timerInterval = window.setInterval(
      () => (this.currentTime = Date.now()),
      1000,
    );
  },
  beforeDestroy() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = 0;
    }
  },
});
</script>

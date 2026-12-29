<template>
  <div class="post">
    <div class="copy">
      <h1>{{ T.liveStatistics }}</h1>
      <div class="total-runs">
        {{ totalRuns }}
      </div>
      <highcharts :options="verdictChartOptions"></highcharts>
      <highcharts :options="distributionChartOptions"></highcharts>
      <highcharts :options="pendingChartOptions"></highcharts>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { omegaup } from '../../omegaup';
import T from '../../lang';
import * as ui from '../../ui';
import { Chart } from 'highcharts-vue';

export default defineComponent({
  name: 'Stats',
  components: {
    highcharts: Chart,
  },
  props: {
    stats: {
      type: Object as PropType<omegaup.Stats>,
      required: true,
    },
    verdictChartOptions: {
      type: Object,
      required: true,
    },
    distributionChartOptions: {
      type: Object,
      required: true,
    },
    pendingChartOptions: {
      type: Object,
      required: true,
    },
  },
  emits: ['update-series'],
  data() {
    return {
      T,
    };
  },
  computed: {
    totalRuns(): string {
      return ui.formatString(T.totalRuns, { numRuns: this.stats.total_runs });
    },
  },
  watch: {
    stats(newValue: omegaup.Stats): void {
      this.$emit('update-series', newValue);
    },
  },
});
</script>

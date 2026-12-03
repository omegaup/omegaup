<template>
  <div class="card">
    <h4 class="card-header">{{ T.contestEditAdministrativeLinks }}</h4>
    <div class="card-body">
      <div class="list-group w-50 mx-auto">
        <a class="list-group-item" :href="`/arena/${contest.alias}/#runs`">{{
          T.wordsSubmissions
        }}</a>
        <a class="list-group-item" :href="`/contest/${contest.alias}/stats/`">{{
          T.profileStatistics
        }}</a>
        <a
          class="list-group-item"
          :href="`/contest/${contest.alias}/activity/`"
          >{{ T.activityReport }}</a
        >
        <a class="list-group-item" :href="`/arena/${contest.alias}/print/`">{{
          T.contestPrintableVersion
        }}</a>
        <a
          class="list-group-item"
          :href="`/arena/${contest.alias}/scoreboard/${contest.scoreboard_url}`"
          >{{ T.contestScoreboardLink }}</a
        >
        <a
          class="list-group-item"
          :href="`/arena/${contest.alias}/scoreboard/${contest.scoreboard_url_admin}`"
          >{{ T.contestScoreboardAdminLink }}</a
        >
        <a
          class="list-group-item"
          href="#"
          @click="onDownloadCsv(contest.alias)"
          >{{ T.contestScoreboardDownloadCsvFile }}</a
        >
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import type { PropType } from 'vue';
import { types } from '../../api_types';
import T from '../../lang';

export default defineComponent({
  name: 'Links',
  props: {
    data: {
      type: Object as PropType<types.Contest>,
      required: true,
    },
  },
  emits: ['download-csv-scoreboard'],
  data() {
    return {
      T,
      contest: this.data,
    };
  },
  methods: {
    onDownloadCsv(contestAlias: string): void {
      this.$emit('download-csv-scoreboard', contestAlias);
    },
  },
});
</script>

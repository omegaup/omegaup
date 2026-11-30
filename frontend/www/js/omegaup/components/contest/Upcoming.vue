<template>
  <div class="panel panel-default">
    <div class="panel-heading">
      <h3 class="panel-title">{{ T.frontPageNextContests }}</h3>
    </div>
    <ul v-for="contest in contests.slice(0, 10)" class="list-group">
      <a class="list-group-item" :href="`/arena/${contest.alias}/`">{{
        contest.title
      }}</a>
    </ul>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import type { PropType } from 'vue';
import T from '../../lang';
import { types } from '../../api_types';

export default defineComponent({
  name: 'Upcoming',
  props: {
    contests: {
      type: Array as PropType<types.ContestAdminDetails[]>,
      required: true,
    },
  },
  data() {
    return {
      T,
    };
  },
});
</script>

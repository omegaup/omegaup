<template>
  <ul>
    <hr class="dropdown-separator" />
    <li class="grader grader-submissions">
      <a class="grader-submissions-link" href="/arena/admin/">{{
        T.latestSubmissionsTitle
      }}</a>
    </li>
    <li class="grader grader-status">{{ graderStatusMessage }}</li>
    <li v-if="status === 'ok'" class="grader grader-broadcaster-sockets">
      Broadcaster sockets:
      {{ graderInfo !== null ? graderInfo.broadcaster_sockets : '' }}
    </li>
    <li v-else-if="error !== null" class="grader grader-broadcaster-sockets">
      API api/grader/status call failed:
      <pre style="width: 40em">{{ error }}</pre>
    </li>
    <li v-if="status === 'ok'" class="grader grader-embedded-runner">
      Embedded runner:
      {{ graderInfo !== null ? graderInfo.embedded_runner : '' }}
    </li>
    <li v-if="status === 'ok'" class="grader grader-queues">
      Queues:
      <!-- eslint-disable vue/no-v-html -->
      <pre
        v-if="graderInfo !== null"
        style="width: 250px"
        v-html="ui.prettyPrintJSON(graderInfo.queue)"
      ></pre>
      <!-- eslint-enable -->
    </li>
  </ul>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { types } from '../../api_types';
import T from '../../lang';
import * as ui from '../../ui';

export default defineComponent({
  name: 'GraderStatus',
  props: {
    status: {
      type: String,
      default: '',
    },
    error: {
      type: String as PropType<string | null>,
      default: null,
    },
    graderInfo: {
      type: Object as PropType<types.GraderStatus | null>,
      default: null,
    },
  },
  data() {
    return {
      T,
      ui,
    };
  },
  computed: {
    graderStatusMessage(): string {
      return this.status === 'ok' ? 'Grader OK' : 'Grader DOWN';
    },
  },
});
</script>

<style lang="scss" scoped>
@import '../../../../sass/main.scss';
.grader-submissions,
a.grader-submissions-link {
  background-color: var(--grader-status-submissions-link-background-color);
  color: var(--grader-status-submissions-link-font-color) !important;
  text-decoration: none;
}

.grader-submissions:hover,
a.grader-submissions-link:hover {
  background-color: var(
    --grader-status-submissions-link-background-color--hover
  ) !important;
}

.grader {
  padding: 3px 20px;
}

hr.dropdown-separator {
  margin: 0;
}

li,
ul {
  padding: 0;
}

ol,
ul {
  list-style: none;
}
</style>

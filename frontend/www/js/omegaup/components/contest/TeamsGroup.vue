<template>
  <div class="card mt-3">
    <div class="card-body">
      <form class="form" @submit.prevent="onSubmit">
        <div class="form-group">
          <label>{{ T.wordsGroup }}</label>
          <omegaup-common-typeahead
            :existing-options="searchResultTeamsGroups"
            :value.sync="typeaheadGroup"
            :disabled="hasSubmissions"
            @update-existing-options="
              (query) => $emit('update-search-result-teams-groups', query)
            "
          >
          </omegaup-common-typeahead>
        </div>
        <button
          class="btn btn-primary"
          type="submit"
          :disabled="hasSubmissions"
        >
          {{ T.contestEditTeamsGroupReplace }}
        </button>
      </form>
    </div>
    <table class="table table-striped mb-0">
      <thead>
        <tr>
          <th class="text-center">
            {{ T.contestEditRegisteredGroupAdminName }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr :key="teamsGroup.alias">
          <td>
            <a :href="`/teamsgroup/${teamsGroup.alias}/edit/#edit`">
              <omegaup-markdown :markdown="teamsGroup.name"></omegaup-markdown>
            </a>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import type { PropType } from 'vue';
import { types } from '../../api_types';
import T from '../../lang';
import common_Typeahead from '../common/Typeahead.vue';
import omegaup_Markdown from '../Markdown.vue';

export default defineComponent({
  name: 'TeamsGroup',
  components: {
    'omegaup-common-typeahead': common_Typeahead,
    'omegaup-markdown': omegaup_Markdown,
  },
  props: {
    teamsGroup: {
      type: Object as PropType<types.ContestGroup>,
      default: null,
    },
    searchResultTeamsGroups: {
      type: Array as PropType<types.ListItem[]>,
      default: () => [],
    },
    hasSubmissions: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['replace-teams-group'],
  data() {
    return {
      T,
      typeaheadGroup: null as null | types.ListItem,
    };
  },
  watch: {
    teamsGroup(): void {
      this.typeaheadGroup = null;
    },
  },
  methods: {
    onSubmit(): void {
      const name = this.searchResultTeamsGroups.find(
        (teamsGroup) => teamsGroup.key === this.typeaheadGroup?.key,
      )?.value;
      this.$emit('replace-teams-group', {
        alias: this.typeaheadGroup?.key,
        name,
      });
    },
  },
});
</script>

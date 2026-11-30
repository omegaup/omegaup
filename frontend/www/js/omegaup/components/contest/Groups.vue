<template>
  <div class="card mt-3">
    <div class="card-body">
      <form
        class="form"
        @submit.prevent="$emit('emit-add-group', typeaheadGroup.key)"
      >
        <div class="form-group">
          <label>{{ T.wordsGroup }}</label>
          <omegaup-common-typeahead
            :existing-options="searchResultGroups"
            :value.sync="typeaheadGroup"
            @update-existing-options="
              (query) => $emit('update-search-result-groups', query)
            "
          >
          </omegaup-common-typeahead>
        </div>
        <button class="btn btn-primary" type="submit">
          {{ T.contestAddgroupAddGroup }}
        </button>
      </form>
    </div>
    <table class="table table-striped mb-0">
      <thead>
        <tr>
          <th class="text-center">
            {{ T.contestEditRegisteredGroupAdminName }}
          </th>
          <th class="text-center">{{ T.contestEditRegisteredAdminDelete }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="group in groups" :key="group.alias">
          <td>
            <a :href="`/group/${group.alias}/edit/`">{{ group.name }}</a>
          </td>
          <td class="text-center">
            <button
              class="close float-none"
              type="button"
              @click="$emit('emit-remove-group', group.alias)"
            >
              ×
            </button>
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

export default defineComponent({
  name: 'Groups',
  components: {
    'omegaup-common-typeahead': common_Typeahead,
  },
  props: {
    groups: {
      type: Array as PropType<types.ContestGroup[]>,
      required: true,
    },
    searchResultGroups: {
      type: Array as PropType<types.ListItem[]>,
      default: () => [],
    },
  },
  data() {
    return {
      T,
      typeaheadGroup: null as null | types.ListItem,
      selected: null as types.ContestGroup | null,
    };
  },
  watch: {
    groups(): void {
      this.typeaheadGroup = null;
      this.selected = null;
    },
  },
});
</script>

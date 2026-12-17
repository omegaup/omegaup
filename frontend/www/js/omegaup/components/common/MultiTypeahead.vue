<template>
  <multiselect
    :value="selectedOptions"
    class="omegaup-typeahead omegaup-typeahead--multiple omegaup-multiselect"
    open-direction="bottom"
    :options="visibleOptions"
    :multiple="true"
    :searchable="true"
    :internal-search="false"
    :close-on-select="false"
    :clear-on-select="true"
    :options-limit="maxResults"
    :placeholder="T.typeaheadSearchPlaceholder"
    :show-labels="false"
    :show-no-results="false"
    :show-no-options="false"
    label="value"
    track-by="key"
    @search-change="updateExistingOptions"
    @input="onInput"
  >
    <template slot="tag" slot-scope="{ option, remove }">
      <span class="multiselect__tag">
        <span
          v-for="(part, index) in labelParts(optionLabel(option))"
          :key="index"
        >
          <strong v-if="part.strong">{{ part.text }}</strong>
          <template v-else>{{ part.text }}</template>
        </span>
        <i
          aria-hidden="true"
          tabindex="1"
          class="multiselect__tag-icon"
          @keypress.enter.prevent="remove(option)"
          @mousedown.prevent="remove(option)"
        ></i>
      </span>
    </template>
    <template slot="option" slot-scope="{ option }">
      <span
        v-for="(part, index) in labelParts(optionLabel(option))"
        :key="index"
      >
        <strong v-if="part.strong">{{ part.text }}</strong>
        <template v-else>{{ part.text }}</template>
      </span>
    </template>
  </multiselect>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import Multiselect from 'vue-multiselect';
import 'vue-multiselect/dist/vue-multiselect.min.css';
import T from '../../lang';
import { types } from '../../api_types';
import { typeaheadLabelParts } from './typeahead_label';

function optionLabel(option: { value?: string; label?: string }): string {
  return option.value || option.label || '';
}

export default defineComponent({
  name: 'MultiTypeahead',
  components: {
    Multiselect,
  },
  props: {
    existingOptions: {
      type: Array as PropType<types.ListItem[]>,
      default: () => [],
    },
    activationThreshold: {
      type: Number,
      default: 3,
    },
    maxResults: {
      type: Number,
      default: 10,
    },
    value: {
      type: Array as PropType<types.ListItem[] | null>,
      default: () => [],
    },
  },
  emits: ['update-existing-options', 'update:value'],
  data() {
    return {
      T,
      optionLabel,
      labelParts: typeaheadLabelParts,
      selectedOptions: (this.value ?? []) as types.ListItem[],
      searchQuery: '',
    };
  },
  computed: {
    visibleOptions(): types.ListItem[] {
      if (this.searchQuery.length < this.activationThreshold) return [];
      return this.existingOptions;
    },
  },
  watch: {
    value(newValue: null | types.ListItem[]): void {
      this.selectedOptions = newValue ?? [];
    },
  },
  methods: {
    updateExistingOptions(query: string): void {
      this.searchQuery = query;
      if (query.length < this.activationThreshold) return;
      this.$emit('update-existing-options', query);
    },
    onInput(options: null | types.ListItem[]): void {
      this.selectedOptions = options ?? [];
      this.$emit('update:value', this.selectedOptions);
    },
  },
});
</script>

<style lang="scss">
@import '../../../../sass/main.scss';
@import './omegaup-multiselect';

.omegaup-typeahead {
  &.omegaup-typeahead--multiple .multiselect__input {
    position: relative !important;
    width: 100% !important;
    padding: 0 !important;
    margin-bottom: 0;
  }

  .multiselect__placeholder {
    display: none;
  }
}
</style>

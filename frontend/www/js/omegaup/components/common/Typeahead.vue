<template>
  <multiselect
    :value="selectedOption"
    class="omegaup-typeahead"
    :class="{
      'is-invalid': isInvalid,
      'omegaup-typeahead--filled': !!selectedOption,
    }"
    open-direction="bottom"
    :tag-placeholder="''"
    :options="visibleOptions"
    :multiple="false"
    :searchable="true"
    :internal-search="false"
    :close-on-select="true"
    :clear-on-select="true"
    :preserve-search="preserveSearch"
    :options-limit="maxResults"
    :placeholder="placeholder"
    :disabled="isDisabled"
    :taggable="allowNewTags"
    :show-labels="false"
    :show-no-results="false"
    :show-no-options="false"
    :allow-empty="true"
    label="value"
    track-by="key"
    @search-change="updateExistingOptions"
    @input="onInput"
    @tag="onTag"
  >
    <template slot="selection">
      <span v-if="selectedOption" class="omegaup-typeahead-selection">
        <span class="omegaup-typeahead-label">
          <span
            v-for="(part, index) in labelParts(optionLabel(selectedOption))"
            :key="index"
          >
            <strong v-if="part.strong">{{ part.text }}</strong>
            <template v-else>{{ part.text }}</template>
          </span>
        </span>
        <button
          type="button"
          class="omegaup-typeahead-remove"
          @mousedown.prevent.stop="clearSelection"
        ></button>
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

function hasContent(item: null | types.ListItem): item is types.ListItem {
  if (!item) return false;
  return String(item.key) !== '' || item.value !== '';
}

export default defineComponent({
  name: 'Typeahead',
  components: {
    Multiselect,
  },
  props: {
    existingOptions: {
      type: Array as PropType<types.ListItem[]>,
      default: () => [],
    },
    options: {
      type: Array as PropType<types.ListItem[]>,
      default: () => [],
    },
    activationThreshold: {
      type: Number,
      default: 3,
    },
    maxResults: {
      type: Number,
      default: 5,
    },
    value: {
      type: Object as PropType<types.ListItem | null>,
      default: null,
    },
    onlyExistingTags: {
      type: Boolean,
      default: true,
    },
    readonly: {
      type: Boolean,
      default: false,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    typeaheadHideDiscard: {
      type: Boolean,
      default: true,
    },
    placeholder: {
      type: String,
      default: T.typeaheadSearchPlaceholder,
    },
    debounceDelay: {
      type: Number,
      default: 300,
    },
    preserveSearch: {
      type: Boolean,
      default: false,
    },
    isInvalid: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['update-existing-options', 'update:value'],
  data() {
    return {
      T,
      optionLabel,
      labelParts: typeaheadLabelParts,
      selectedOption: (hasContent(this.value)
        ? this.value
        : null) as null | types.ListItem,
      searchQuery: '',
      debounceTimer: null as ReturnType<typeof setTimeout> | null,
    };
  },
  computed: {
    isDisabled(): boolean {
      return this.readonly || this.disabled;
    },
    // Callers that allow new tags (the problem keyword search) keep the typed
    // text on Enter. Everyone else can only pick a server result.
    allowNewTags(): boolean {
      return !this.onlyExistingTags;
    },
    // A short or empty query must not keep the previous server results on screen.
    visibleOptions(): types.ListItem[] {
      if (this.searchQuery.length < this.activationThreshold) return [];
      return this.existingOptions;
    },
  },
  watch: {
    value(newValue: null | types.ListItem): void {
      this.selectedOption = hasContent(newValue) ? newValue : null;
    },
  },
  beforeDestroy(): void {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
    }
  },
  methods: {
    updateExistingOptions(query: string): void {
      this.searchQuery = query;
      if (query.length < this.activationThreshold) {
        if (this.debounceTimer) {
          clearTimeout(this.debounceTimer);
          this.debounceTimer = null;
        }
        return;
      }

      if (this.debounceTimer) {
        clearTimeout(this.debounceTimer);
      }

      this.debounceTimer = setTimeout(() => {
        this.$emit('update-existing-options', query);
      }, this.debounceDelay);
    },
    onInput(option: null | types.ListItem): void {
      this.selectedOption = option;
      this.$emit('update:value', option);
    },
    onTag(query: string): void {
      const item: types.ListItem = { key: query, value: query };
      this.selectedOption = item;
      this.$emit('update:value', item);
    },
    clearSelection(): void {
      this.selectedOption = null;
      this.$emit('update:value', null);
    },
  },
});
</script>

<style lang="scss">
@import '../../../../sass/main.scss';

.omegaup-typeahead {
  min-height: 38px;

  .multiselect__tags {
    min-height: 38px;
    padding: 0.375rem 2rem 0.375rem 0.75rem;
  }

  // The library collapses the search box to 0px until the menu opens. Keep it
  // typeable while nothing is selected, which is how the old tags input worked.
  &:not(.omegaup-typeahead--filled) .multiselect__input {
    position: relative !important;
    width: 100% !important;
    padding: 0 !important;
    margin-bottom: 0;
  }

  // Once a value is chosen, keep the label on top of the search box. The
  // library hides its own label while the menu is open.
  &.omegaup-typeahead--filled .multiselect__input {
    position: absolute !important;
    width: 0 !important;
    padding: 0 !important;
  }

  .multiselect__placeholder,
  .multiselect__single {
    display: none;
  }

  &:not(.omegaup-typeahead--multiple) .multiselect__option--highlight {
    background: $omegaup-primary--darker;
  }

  .multiselect__content-wrapper {
    z-index: 1060;
  }

  .multiselect__option {
    white-space: normal;
    overflow-wrap: anywhere;
  }

  &.multiselect--disabled {
    background-color: var(--typeahead-disabled);
    opacity: 1;
  }

  &.is-invalid .multiselect__tags {
    border-color: var(--form-input-error-color);
  }
}

.omegaup-typeahead-selection {
  display: flex;
  align-items: center;
  max-width: 100%;
}

.omegaup-typeahead-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.omegaup-typeahead-remove {
  position: relative;
  flex: 0 0 auto;
  width: 0.8rem;
  height: 0.8rem;
  margin-left: 0.35rem;
  padding: 0;
  border: 0;
  background: transparent;
}

.omegaup-typeahead-remove::before,
.omegaup-typeahead-remove::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 0;
  width: 1px;
  height: 100%;
  background: $omegaup-primary--darker;
}

.omegaup-typeahead-remove::before {
  transform: rotate(45deg);
}

.omegaup-typeahead-remove::after {
  transform: rotate(-45deg);
}
</style>

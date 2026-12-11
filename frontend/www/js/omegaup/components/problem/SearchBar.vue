<template>
  <div
    class="card-header d-flex justify-content-between align-items-center container-lg"
  >
    <form
      action="/problem/"
      method="GET"
      class="form-inline d-flex justify-content-start align-items-center flex-wrap form-mobile w-100"
    >
      <div class="form-group mr-2">
        <omegaup-common-typeahead
          data-problem-keyword-search
          :only-existing-tags="false"
          :max-results="10"
          :existing-options="keywordOptions"
          :preserve-search="true"
          :value="currentKeyword"
          :placeholder="T.wordsKeywordSearch"
          @input.native="query = $event.target.value"
          @update:value="selectKeyword"
          @keypress.enter.native.capture="submitOnEnter"
          @update-existing-options="
            (query) => $emit('update-search-result-problems', query)
          "
        ></omegaup-common-typeahead>
        <input type="hidden" name="query" :value="query" />
      </div>
      <div class="form-group mr-2">
        <label>
          {{ T.wordsFilterByLanguage }}
          <select
            v-model="currentLanguage"
            data-filter-language
            name="language"
            class="ml-2 form-control"
          >
            <option
              v-for="language in languages"
              :key="language"
              :value="language"
            >
              {{ getLanguageText(language) }}
            </option>
          </select>
        </label>
      </div>
      <div class="form-group mr-2">
        <label class="ml-4 large:ml-0">
          <input
            v-model="currentOnlyQualitySeal"
            name="only_quality_seal"
            class="form-check-input"
            type="checkbox"
            :value="true"
          />
          {{ T.qualityFormQualityOnly }}
        </label>
      </div>
      <input
        ref="searchButton"
        data-filter-submit-button
        class="btn btn-primary mr-2 button-mobile"
        type="submit"
        :value="T.wordsSearch"
      />
      <div v-if="tags.length !== 0" class="selected-tags-row">
        <div v-for="tag in tags" :key="tag" class="selected-tag mr-1">
          <input type="hidden" name="tag[]" :value="tag" />
          <span class="badge badge-secondary m-1 p-2">{{
            T[tag] ? T[tag] : tag
          }}</span>
        </div>
        <a class="remove-all-tags" href="/problem/">
          <font-awesome-icon :icon="['fas', 'times']" />
        </a>
      </div>
    </form>
  </div>
</template>

<script lang="ts">
import { Vue, Component, Prop } from 'vue-property-decorator';
import T from '../../lang';
import { types } from '../../api_types';
import common_Typeahead from '../common/Typeahead.vue';

import { library } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { faTimes } from '@fortawesome/free-solid-svg-icons';
library.add(faTimes);

@Component({
  components: {
    FontAwesomeIcon,
    'omegaup-common-typeahead': common_Typeahead,
  },
})
export default class ProblemSearchBar extends Vue {
  @Prop() tags!: string[];
  @Prop() keyword!: string;
  @Prop() language!: string;
  @Prop() languages!: string[];
  @Prop() onlyQualitySeal!: boolean;
  @Prop() searchResultProblems!: types.ListItem[];

  T = T;

  currentKeyword: types.ListItem | null = {
    key: this.keyword,
    value: this.keyword,
  };
  query = this.keyword;
  currentLanguage = this.language;
  currentOnlyQualitySeal = this.onlyQualitySeal;

  getLanguageText(language: string): string {
    if (language === 'all') return T.wordsAll;
    if (language === 'en') return T.wordsEnglish;
    if (language === 'es') return T.wordsSpanish;
    return T.wordsPortuguese;
  }

  get keywordOptions(): types.ListItem[] {
    if (!this.query) return this.searchResultProblems;
    return [
      { key: this.query, value: this.query },
      ...this.searchResultProblems.filter(
        (option) => option.value !== this.query,
      ),
    ];
  }

  selectKeyword(option: types.ListItem | null): void {
    this.currentKeyword = option;
    this.query = option?.value ?? '';
  }

  submitOnEnter(event: KeyboardEvent): void {
    if (!(event.target instanceof HTMLInputElement)) return;
    event.preventDefault();
    if (event.repeat || event.isComposing) {
      event.stopPropagation();
      return;
    }
    // Let the typeahead commit the highlighted option and Vue update the GET form.
    window.setTimeout(
      () => (this.$refs.searchButton as HTMLInputElement)?.click(),
      0,
    );
  }
}
</script>

<style lang="scss" scoped>
.form-group {
  label {
    font-weight: bold;
  }
}
.selected-tags-row {
  display: flex;
  flex: 0 0 100%;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-width: 0;
  margin-top: 0.5rem;
}
.selected-tag {
  max-width: 100%;
  min-width: 0;
}
.selected-tag .badge {
  white-space: normal;
  overflow-wrap: anywhere;
}
.card-header {
  border: 1px solid var(--header-problem-card-color);
  border-bottom: none;
  background-color: var(--header-problem-card-color-no-opacity);
}

@media (max-width: 576px) {
  .button-mobile {
    margin-left: 1rem;
  }
  .form-control {
    margin-left: 0 !important;
  }
}
</style>

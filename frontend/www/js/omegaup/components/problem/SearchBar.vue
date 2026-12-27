<template>
  <div class="card-header container-lg">
    <form action="/problem/" method="GET" class="problem-search-form w-100">
      <!-- Primary filters row -->
      <div class="problem-search-filters-row">
        <div class="form-group problem-search-keyword">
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
        <div class="form-group problem-search-filter problem-search-language">
          <div class="problem-search-language-control">
            <font-awesome-icon
              :icon="['fas', 'globe']"
              class="problem-search-language-icon text-muted"
              aria-hidden="true"
            />

            <select
              v-model="currentLanguage"
              data-filter-language
              name="language"
              class="form-control"
              :aria-label="T.wordsFilterByLanguage"
            >
              <option value="" disabled>
                {{ T.wordsLanguage }}
              </option>

              <option
                v-for="language in languages"
                :key="language"
                :value="language"
              >
                {{ getLanguageText(language) }}
              </option>
            </select>
          </div>
        </div>

        <div class="form-group problem-search-filter problem-search-quality">
          <div class="form-check problem-search-quality-control">
            <label class="form-check-label">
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
        </div>

        <button
          ref="searchButton"
          data-filter-submit-button
          class="btn btn-primary problem-search-submit"
          type="submit"
        >
          <font-awesome-icon :icon="['fas', 'search']" class="mr-2" />
          {{ T.wordsSearch }}
        </button>
        <a
          v-if="hasActiveFilters"
          data-clear-filters
          class="btn btn-outline-secondary text-nowrap"
          :href="clearFiltersUrl"
        >
          <font-awesome-icon :icon="['fas', 'trash']" class="mr-2" />
          {{ T.problemSearchClearAll }}
        </a>
      </div>

      <!-- Selected tags row -->
      <div v-if="tags.length !== 0" class="selected-tags-section">
        <h6 class="selected-tags-title">
          {{ T.problemSearchSelectedTags }}
        </h6>

        <div class="selected-tags-row">
          <div v-for="tag in tags" :key="tag" class="selected-tag">
            <input type="hidden" name="tag[]" :value="tag" />
            <span class="badge badge-primary selected-tag-badge">
              <span class="selected-tag-name">
                {{ T[tag] ? T[tag] : tag }}
              </span>

              <a
                :href="removeTagUrl(tag)"
                :aria-label="
                  T.wordsRemoveFilter + ': ' + (T[tag] ? T[tag] : tag)
                "
                :data-remove-tag="tag"
                class="selected-tag-remove"
              >
                <font-awesome-icon :icon="['fas', 'times']" />
              </a>
            </span>
          </div>
        </div>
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
import {
  faGlobe,
  faSearch,
  faTimes,
  faTrash,
} from '@fortawesome/free-solid-svg-icons';

library.add(faGlobe, faSearch, faTimes, faTrash);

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
      () => (this.$refs.searchButton as HTMLButtonElement)?.click(),
      0,
    );
  }

  get hasActiveFilters(): boolean {
    const params = new URLSearchParams(window.location.search);
    return (
      this.tags.length > 0 ||
      [this.language, this.currentLanguage].some(
        (language) => !!language && language !== 'all',
      ) ||
      this.onlyQualitySeal ||
      this.currentOnlyQualitySeal ||
      !!params.get('programming_languages') ||
      ['true', '1'].includes(params.get('only_karel') ?? '') ||
      (params.get('difficulty_range') || '0,4') !== '0,4' ||
      (params.get('solved_status') || 'all') !== 'all' ||
      params.getAll('author[]').some(Boolean)
    );
  }

  get clearFiltersUrl(): string {
    const current = new URLSearchParams(window.location.search);
    const params = new URLSearchParams();
    if (this.query) {
      params.set('query', this.query);
    }
    for (const key of ['order_by', 'sort_order', 'rowcount']) {
      const value = current.get(key);
      if (value) params.set(key, value);
    }
    const query = params.toString();
    return query ? `/problem/?${query}` : '/problem/';
  }

  removeTagUrl(tag: string): string {
    const params = new URLSearchParams(window.location.search);

    const remainingTags = params
      .getAll('tag[]')
      .filter((selectedTag) => selectedTag !== tag);

    params.delete('tag[]');

    remainingTags.forEach((selectedTag) => {
      params.append('tag[]', selectedTag);
    });

    const query = params.toString();

    return query ? `/problem/?${query}` : '/problem/';
  }
}
</script>

<style lang="scss" scoped>
.form-group {
  label {
    font-weight: bold;
  }
}

.problem-search-form {
  width: 100%;
}

.problem-search-filters-row {
  display: flex;
  align-items: flex-end;
  gap: 1rem;
  width: 100%;
}

.problem-search-keyword {
  flex: 2.2 1 0;
  min-width: 0;
  margin-bottom: 0;
}

.problem-search-keyword .omegaup-typeahead {
  width: 100%;
  min-width: 0;
}

.problem-search-filter {
  min-width: 0;
  margin-bottom: 0;
}

.problem-search-language {
  flex: 1.2 1 0;
  min-width: 12rem;
}

.problem-search-quality {
  flex: 1 1 0;
  min-width: 11rem;
}

.problem-search-language-control {
  position: relative;
}

.problem-search-language-icon {
  position: absolute;
  top: 50%;
  left: 0.75rem;
  z-index: 1;
  transform: translateY(-50%);
  pointer-events: none;
}

.problem-search-language .form-control {
  width: 100%;
  max-width: none;
  padding-left: 2.25rem;
}

.problem-search-quality-control {
  display: flex;
  align-items: center;
  min-height: calc(1.5em + 0.75rem + 2px);
  padding-left: 0;
}

.problem-search-quality-control .form-check-input {
  position: static;
  margin: 0 0.5rem 0 0;
}

.problem-search-quality-control .form-check-label {
  margin: 0;
}

.problem-search-submit {
  flex: 0 0 auto;
  white-space: nowrap;
}

.selected-tags-section {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--header-problem-card-color);
}

.selected-tags-title {
  margin-bottom: 0.75rem;
  font-weight: bold;
}

.selected-tags-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  min-width: 0;
}

.selected-tag {
  max-width: 100%;
  min-width: 0;
}

.selected-tag-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  max-width: 100%;
  padding: 0.6rem 0.85rem;
  border-radius: 0.35rem;
  font-size: 0.9rem;
  white-space: normal;
  overflow-wrap: anywhere;
}

.selected-tag-name {
  overflow-wrap: anywhere;
}

.selected-tag-remove {
  display: inline-flex;
  align-items: center;
  color: inherit;
  font-size: 0.85rem;
}

.selected-tag-remove:hover {
  color: inherit;
  text-decoration: none;
}

.card-header {
  border: 1px solid var(--header-problem-card-color);
  border-bottom: none;
  background-color: var(--header-problem-card-color-no-opacity);
}

@media (min-width: 992px) {
  .problem-search-filters-row {
    flex-wrap: wrap;
  }

  .problem-search-keyword {
    min-width: 16rem;
  }
}

@media (max-width: 991.98px) {
  .problem-search-filters-row {
    flex-direction: column;
    align-items: stretch;
    gap: 0.75rem;
  }

  .problem-search-keyword,
  .problem-search-language,
  .problem-search-quality {
    flex: 1 1 auto;
    width: 100%;
    min-width: 0;
  }

  .problem-search-submit {
    width: 100%;
  }
}

@media (max-width: 576px) {
  .selected-tags-row {
    align-items: flex-start;
  }
}
</style>

<style>
@media (max-width: 991.98px) {
  [data-problem-keyword-search] .multiselect__content-wrapper {
    position: static;
  }
}
</style>

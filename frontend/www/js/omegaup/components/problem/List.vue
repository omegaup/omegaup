<template>
  <div class="container-lg p-3">
    <h2 class="text-center mt-5">
      {{ T.wordsProblems }}
    </h2>
    <div class="d-flex justify-content-end">
      <button
        class="btn btn-primary mb-2"
        type="button"
        @click="showFinderWizard = true"
      >
        {{ T.wizardLinkText }}
      </button>
    </div>
    <div class="d-flex align-items-center search-header-sticky-top">
      <omegaup-problem-search-bar
        class="searchbar-width"
        :language="language"
        :languages="languages"
        :keyword="keyword"
        :tags="tags"
        :only-quality-seal="onlyQualitySeal"
        :search-result-problems="searchResultProblems"
        @update-search-result-problems="
          (query) => $emit('update-search-result-problems', query)
        "
      ></omegaup-problem-search-bar>
    </div>
    <!-- TODO: Migrar el problem finder a BS4 (solo para eliminar algunos estilos) -->
    <omegaup-problem-finder
      v-show="showFinderWizard"
      :show="showFinderWizard"
      :possible-tags="wizardTags"
      @close="showFinderWizard = false"
      @search-problems="wizardSearch"
    ></omegaup-problem-finder>
    <omegaup-common-empty-state
      v-if="problems.length === 0"
      class="card"
      :title="T.problemListNoResultsTitle"
      :description="T.problemListNoResultsDescription"
    />
    <omegaup-problem-base-list
      v-else
      :problems="problems"
      :logged-in="loggedIn"
      :admin-courses="adminCourses"
      :admin-contests="adminContests"
      :selected-tags="selectedTags"
      :pager-items="pagerItems"
      :wizard-tags="wizardTags"
      :language="language"
      :languages="languages"
      :keyword="keyword"
      :modes="modes"
      :columns="columns"
      :mode="modes"
      :column="column"
      :tags="tags"
      :sort-order="sortOrder"
      :column-name="columnName"
      :path="'/problem/'"
      :solved-problem-aliases="solvedProblemAliases"
      :attempted-problem-aliases="attemptedProblemAliases"
      @apply-filter="
        (columnName, sortOrder) => $emit('apply-filter', columnName, sortOrder)
      "
      @add-to-course="(data) => $emit('add-to-course', data)"
      @add-to-contest="(data) => $emit('add-to-contest', data)"
    ></omegaup-problem-base-list>
  </div>
</template>

<script lang="ts">
import { Vue, Component, Prop } from 'vue-property-decorator';
import { omegaup } from '../../omegaup';
import T from '../../lang';
import { types } from '../../api_types';

import problem_FinderWizard from './FinderWizard.vue';
import common_EmptyState from '../common/EmptyState.vue';
import problem_SearchBar from './SearchBar.vue';
import problem_BaseList from './BaseList.vue';

@Component({
  components: {
    'omegaup-common-empty-state': common_EmptyState,
    'omegaup-problem-base-list': problem_BaseList,
    'omegaup-problem-finder': problem_FinderWizard,
    'omegaup-problem-search-bar': problem_SearchBar,
  },
})
export default class List extends Vue {
  @Prop({ required: true }) problems!: types.ProblemListItem[];
  @Prop() loggedIn!: boolean;
  @Prop({ default: () => [] }) adminCourses!: {
    alias: string;
    name: string;
    assignments: { alias: string; name: string; assignment_type: string }[];
  }[];
  @Prop({ default: () => [] }) adminContests!: {
    alias: string;
    title: string;
  }[];
  @Prop() selectedTags!: string[];
  @Prop() pagerItems!: types.PageItem[];
  @Prop() wizardTags!: omegaup.Tag[];
  @Prop() language!: string;
  @Prop() languages!: string[];
  @Prop() keyword!: string;
  @Prop() modes!: string[];
  @Prop() columns!: string[];
  @Prop() mode!: string;
  @Prop() column!: string;
  @Prop() tags!: string[];
  @Prop() onlyQualitySeal!: boolean;
  @Prop() sortOrder!: string;
  @Prop() columnName!: string;
  @Prop() searchResultProblems!: types.ListItem[];
  @Prop({ default: () => [] }) solvedProblemAliases!: string[];
  @Prop({ default: () => [] }) attemptedProblemAliases!: string[];

  T = T;
  omegaup = omegaup;
  showFinderWizard = false;

  wizardSearch(queryParameters: omegaup.QueryParameters): void {
    this.$emit('wizard-search', queryParameters);
  }
}
</script>

<style>
.form-control {
  max-width: 14rem;
}

.searchbar-width {
  flex: 1 1 100%;
  width: 100%;
  min-width: 0;
}

.searchbar-width .omegaup-typeahead,
.searchbar-width .omegaup-typeahead .multiselect__tags {
  width: 100%;
  min-width: 0;
}

.search-header-sticky-top {
  position: sticky;
  top: 62px;
  z-index: 10;
}
</style>

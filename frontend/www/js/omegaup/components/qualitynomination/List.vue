<template>
  <div>
    <h3 class="text-center mb-4">
      {{
        ui.formatString(T.nominationsRangeHeader, {
          lowCount: (pages - 1) * length + 1,
          highCount: pages * length,
        })
      }}
    </h3>
    <div class="card">
      <div class="card-header">
        <form class="form-group mb-0">
          <div class="form-row">
            <label class="col-form-label">{{ T.wordsSearchBy }}</label>
            <div class="col-md-4 mb-1">
              <select v-model="selectColumn" name="column" class="form-control">
                <option
                  v-for="(columnText, columnIndex) in columns"
                  :key="columnIndex"
                  :value="columnIndex"
                >
                  {{ columnText }}
                </option>
              </select>
            </div>
            <div class="col-md-4 mb-1">
              <omegaup-common-typeahead
                v-show="selectColumn == 'problem_alias'"
                :existing-options="searchResultProblems"
                :value.sync="queryProblem"
                :placeholder="T.wordsKeyword"
                @update-existing-options="
                  (query) => $emit('update-search-result-problems', query)
                "
              ></omegaup-common-typeahead>
              <omegaup-common-typeahead
                v-show="
                  selectColumn == 'nominator_username' ||
                  selectColumn == 'author_username'
                "
                :existing-options="searchResultUsers"
                :value.sync="queryUsername"
                :max-results="10"
                @update-existing-options="
                  (query) => $emit('update-search-result-users', query)
                "
              ></omegaup-common-typeahead>
            </div>
            <button
              class="btn btn-primary mb-1"
              @click.prevent="
                $emit('go-to-page', 1, getStatus(), getQuery(), selectColumn)
              "
            >
              {{ T.wordsSearch }}
            </button>
          </div>
        </form>
      </div>
      <div class="card-body">
        <a v-if="isAdmin" href="/group/omegaup:quality-reviewer/edit/#members">
          {{ T.addUsersToReviewerGroup }}
        </a>
        <div v-if="!myView" class="pull-right">
          <label>
            <input
              v-model="showAll"
              type="checkbox"
              @change="
                $emit('go-to-page', 1, getStatus(), getQuery(), selectColumn)
              "
            />
            {{ T.qualityNominationShowAll }}
          </label>
        </div>
      </div>
      <div v-if="nominations.length === 0" class="card-body">
        <omegaup-common-empty-state
          icon="clipboard-list"
          :title="T.qualityNominationListEmptyTitle"
          :description="T.qualityNominationListEmptyDescription"
        ></omegaup-common-empty-state>
      </div>
      <template v-else>
        <div class="table-responsive">
          <table class="table table-striped">
            <thead>
              <tr class="text-nowrap">
                <th>
                  {{ T.wordsAlias }}
                  <omegaup-common-sort-controls
                    ref="sortControlByTitle"
                    column="title"
                    :sort-order="sortOrder"
                    :column-name="columnName"
                    @apply-filter="onApplyFilter"
                  ></omegaup-common-sort-controls>
                </th>
                <th v-if="!myView">{{ T.qualityNominationNominatedBy }}</th>
                <th>{{ T.qualityNominationCreatedBy }}</th>
                <th>
                  {{ T.wordsSubmissionDate }}
                  <omegaup-common-sort-controls
                    ref="sortControlByTime"
                    column="time"
                    :sort-order="sortOrder"
                    :column-name="columnName"
                    @apply-filter="onApplyFilter"
                  ></omegaup-common-sort-controls>
                </th>
                <th v-if="!myView" data-name="reason">{{ T.wordsReason }}</th>
                <th class="text-center">{{ T.wordsStatus }}</th>
                <th><!-- view button --></th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="nomination in orderedNominations"
                :key="`nomination-${nomination.qualitynomination_id}`"
              >
                <td class="align-middle">
                  <a :href="problemUrl(nomination.problem.alias)">{{
                    nomination.problem.title
                  }}</a>
                </td>
                <td v-if="!myView" class="align-middle">
                  <a :href="userUrl(nomination.nominator.username)">{{
                    nomination.nominator.username
                  }}</a>
                </td>
                <td class="align-middle">
                  <a :href="userUrl(nomination.author.username)">{{
                    nomination.author.username
                  }}</a>
                </td>
                <td class="align-middle">
                  {{ nomination.time.toLocaleDateString(T.locale) }}
                </td>
                <td v-if="!myView" class="align-middle">
                  {{ nomination.contents.reason }}
                </td>
                <td class="text-center align-middle">
                  {{ nomination.status }}
                </td>
                <td class="align-middle">
                  <a
                    :href="
                      nominationDetailsUrl(nomination.qualitynomination_id)
                    "
                    :class="nomination.problem.title"
                    >{{ T.wordsDetails }}</a
                  >
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <omegaup-common-paginator
          :pager-items="pagerItems"
          class="mb-3"
          @page-changed="
            (page) =>
              $emit('go-to-page', page, getStatus(), getQuery(), selectColumn)
          "
        ></omegaup-common-paginator>
      </template>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { omegaup } from '../../omegaup';
import T from '../../lang';
import * as ui from '../../ui';
import common_Paginator from '../common/Paginator.vue';
import { types } from '../../api_types';
import common_Typeahead from '../common/Typeahead.vue';
import common_SortControls from '../common/SortControls.vue';
import common_EmptyState from '../common/EmptyState.vue';

export default defineComponent({
  name: 'QualityNominationList',
  components: {
    'omegaup-common-paginator': common_Paginator,
    'omegaup-common-typeahead': common_Typeahead,
    'omegaup-common-sort-controls': common_SortControls,
    'omegaup-common-empty-state': common_EmptyState,
  },
  props: {
    pages: {
      type: Number,
      required: true,
    },
    length: {
      type: Number,
      required: true,
    },
    myView: {
      type: Boolean,
      default: false,
    },
    nominations: {
      type: Array as PropType<types.NominationListItem[]>,
      default: () => [],
    },
    pagerItems: {
      type: Array as PropType<types.PageItem[]>,
      default: () => [],
    },
    isAdmin: {
      type: Boolean,
      default: false,
    },
    searchResultUsers: {
      type: Array as PropType<types.ListItem[]>,
      default: () => [],
    },
    searchResultProblems: {
      type: Array as PropType<types.ListItem[]>,
      default: () => [],
    },
  },
  emits: [
    'update-search-result-problems',
    'update-search-result-users',
    'go-to-page',
  ],
  data() {
    return {
      showAll: true,
      T,
      ui,
      sortOrder: omegaup.SortOrder.Ascending as omegaup.SortOrder,
      columnName: 'title',
      queryProblem: null as null | types.ListItem,
      queryUsername: null as null | types.ListItem,
      selectColumn: 'problem_alias',
      columns: {
        problem_alias: T.wordsProblem,
        nominator_username: T.qualityNominationNominatedBy,
        author_username: T.qualityNominationCreatedBy,
      },
    };
  },
  computed: {
    orderedNominations(): types.NominationListItem[] {
      const order = this.sortOrder === omegaup.SortOrder.Ascending ? 1 : -1;

      switch (this.columnName) {
        case 'time':
          return [...this.nominations].sort(
            (a, b) => order * (a.time.getTime() - b.time.getTime()),
          );
        case 'title':
        default:
          return [...this.nominations].sort(
            (a, b) => order * a.problem.title.localeCompare(b.problem.title),
          );
      }
    },
  },
  watch: {
    selectColumn() {
      this.queryProblem = null;
      this.queryUsername = null;
    },
  },
  methods: {
    getQuery(): null | string {
      if (
        this.selectColumn == 'nominator_username' ||
        this.selectColumn == 'author_username'
      ) {
        return this.queryUsername?.key ?? null;
      } else {
        return this.queryProblem?.key ?? null;
      }
    },

    getStatus(): string {
      if (this.showAll) {
        return 'all';
      } else {
        return 'open';
      }
    },

    problemUrl(problemAlias: string): string {
      return `/arena/problem/${problemAlias}/`;
    },

    userUrl(username: string): string {
      return `/profile/${username}/`;
    },

    nominationDetailsUrl(nominationId: number): string {
      return `/nomination/${nominationId}/`;
    },

    onApplyFilter(columnName: string, sortOrder: string): void {
      this.columnName = columnName;

      this.sortOrder =
        sortOrder === omegaup.SortOrder.Ascending
          ? omegaup.SortOrder.Ascending
          : omegaup.SortOrder.Descending;
    },
  },
});
</script>

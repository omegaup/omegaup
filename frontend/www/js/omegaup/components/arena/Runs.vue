<template>
  <div
    v-infinite-scroll="() => $emit('fetch-more-data')"
    class="mt-2"
    data-runs
    infinite-scroll-disabled="isScrollDisabled"
    infinite-scroll-distance="10"
  >
    <slot name="title">
      <div class="card-header">
        <h1 class="text-center">{{ T.latestSubmissionsTitle }}</h1>
      </div>
    </slot>
    <div
      class="px-2 px-sm-4 border-0"
      :class="{
        'single-problem-runs': !showAllRuns,
        'all-runs': showAllRuns,
      }"
    >
      <div>
        <span class="font-weight-bold">{{ T.wordsSubmissions }}</span>
        <div v-if="showPager" class="pager-controls">
          <button
            data-button-page-previous
            :disabled="filterOffset <= 0"
            @click="filterOffset--"
          >
            &lt;
          </button>
          {{ currentPage }}
          <button
            data-button-page-next
            :disabled="
              totalRuns && Math.ceil(totalRuns / rowCount) == currentPage
            "
            @click="filterOffset++"
          >
            &gt;
          </button>
        </div>

        <div v-if="shouldShowFilters">
          <div class="filters row">
            <label class="col-3 col-sm pr-0 font-weight-bold"
              >{{ T.wordsVerdict }}:
              <select
                v-model="filterVerdict"
                data-select-verdict
                class="form-control"
              >
                <option value="">{{ T.wordsAll }}</option>
                <option value="AC">AC</option>
                <option value="PA">PA</option>
                <option value="WA">WA</option>
                <option value="TLE">TLE</option>
                <option value="MLE">MLE</option>
                <option value="OLE">OLE</option>
                <option value="RTE">RTE</option>
                <option value="RFE">RFE</option>
                <option value="CE">CE</option>
                <option value="JE">JE</option>
                <option value="VE">VE</option>
                <option value="NO-AC">No AC</option>
              </select>
            </label>

            <label class="col-3 col-sm pr-0 font-weight-bold"
              >{{ T.wordsStatus }}:
              <select
                v-model="filterStatus"
                data-select-status
                class="form-control"
              >
                <option value="">{{ T.wordsAll }}</option>
                <option value="new">new</option>
                <option value="waiting">waiting</option>
                <option value="compiling">compiling</option>
                <option value="running">running</option>
                <option value="ready">ready</option>
              </select>
            </label>

            <label class="col-5 col-sm pr-0 font-weight-bold"
              >{{ T.wordsLanguage }}:
              <select
                v-model="filterLanguage"
                data-select-language
                class="form-control"
              >
                <option value="">{{ T.wordsAll }}</option>
                <option value="cpp20-gcc">C++20 (g++ 10.3)</option>
                <option value="cpp20-clang">C++20 (clang++ 10.0)</option>
                <option value="cpp17-gcc">C++17 (g++ 10.3)</option>
                <option value="cpp17-clang">C++17 (clang++ 10.0)</option>
                <option value="cpp11-gcc">C++11 (g++ 10.3)</option>
                <option value="cpp11-clang">C++11 (clang++ 10.0)</option>
                <option value="c11-gcc">C (gcc 10.3)</option>
                <option value="c11-clang">C (clang 10.0)</option>
                <option value="cs">C# (10, dotnet 6.0)</option>
                <option value="hs">Haskell (ghc 8.8)</option>
                <option value="java">Java (openjdk 16.0)</option>
                <option value="kt">Kotlin (1.6.10)</option>
                <option value="pas">Pascal (fpc 3.0)</option>
                <option value="py3">Python (3.9)</option>
                <option value="py2">Python (2.7)</option>
                <option value="rb">Ruby (2.7)</option>
                <option value="lua">Lua (5.3)</option>
                <option value="go">Go (1.18.beta2)</option>
                <option value="rs">Rust (1.56.1)</option>
                <option value="js">JavaScript (Node.js 16)</option>
                <option value="kp">Karel (Pascal)</option>
                <option value="kj">Karel (Java)</option>
                <option value="rk">ReKarel</option>
                <option value="cat">{{ T.wordsJustOutput }}</option>
              </select>
            </label>

            <template v-if="showProblem">
              <label class="col-6 col-sm pr-1 font-weight-bold"
                >{{ T.wordsProblem }}:
                <omegaup-common-typeahead
                  data-search-problem
                  :existing-options="searchResultProblems"
                  :value.sync="filterProblem"
                  @update-existing-options="
                    (query) => $emit('update-search-result-problems', query)
                  "
                ></omegaup-common-typeahead>
              </label>
            </template>

            <template v-if="showUser">
              <label class="col-5 col-sm font-weight-bold"
                >{{ T.contestParticipant }}:
                <omegaup-common-typeahead
                  data-search-username
                  :existing-options="searchResultUsers"
                  :value.sync="filterUsername"
                  :max-results="10"
                  @update-existing-options="updateSearchResultUsers"
                ></omegaup-common-typeahead>
              </label>
            </template>
          </div>

          <div class="row">
            <div v-if="filtersExcludingOffset.length > 0" class="col-sm col-12">
              <span
                v-for="filter in filtersExcludingOffset"
                :key="filter.name"
                class="btn-secondary mr-3"
              >
                <span class="mr-2">{{ filter.name }}: {{ filter.value }}</span>
                <a
                  :data-remove-filter="filter.name"
                  @click="onRemoveFilter(filter.name)"
                >
                  <font-awesome-icon :icon="['fas', 'times']" />
                </a>
              </span>
              <a
                href="#runs"
                data-remove-all-filters
                @click="onRemoveFilter('all')"
              >
                <span class="mr-2">{{ T.wordsRemoveFilter }}</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      <div class="table-responsive">
        <table class="table runs">
          <thead>
            <tr>
              <th class="text-nowrap">{{ T.wordsTime }}</th>
              <th>GUID</th>
              <th v-if="showUser">{{ T.contestParticipant }}</th>
              <th v-if="showContest">{{ T.wordsContest }}</th>
              <th v-if="showProblem">{{ T.wordsProblem }}</th>
              <th>{{ T.wordsStatus }}</th>
              <th v-if="showPoints" class="numeric">{{ T.wordsPoints }}</th>
              <th v-if="showPoints" class="numeric">{{ T.wordsPenalty }}</th>
              <th v-if="!showPoints" class="numeric">
                {{ T.wordsPercentage }}
              </th>
              <th>{{ T.wordsLanguage }}</th>
              <th class="numeric">{{ T.wordsMemory }}</th>
              <th class="numeric">{{ T.wordsRuntime }}</th>
              <th v-if="showDetails && !showDisqualify && !showRejudge">
                {{ T.arenaRunsActions }}
              </th>
              <th v-else></th>
            </tr>
          </thead>
          <tfoot v-if="problemAlias != null">
            <tr>
              <td colspan="10" data-new-run>
                <a
                  v-if="isContestFinished"
                  :href="`/arena/${contestAlias}/practice/`"
                  >{{ T.arenaContestEndedUsePractice }}</a
                >
                <button
                  v-else-if="useNewSubmissionButton"
                  class="w-100"
                  @click="$emit('new-submission')"
                >
                  {{ newSubmissionDescription }}
                </button>
                <a
                  v-else
                  :href="newSubmissionUrl"
                  @click="$emit('new-submission')"
                  >{{ newSubmissionDescription }}</a
                >
              </td>
            </tr>
          </tfoot>
          <tbody>
            <tr v-if="filteredRuns.length === 0">
              <td colspan="12">
                <omegaup-common-empty-state
                  icon="clipboard-list"
                  :title="T.runsListEmptyTitle"
                  :description="T.runsListEmptyDescription"
                ></omegaup-common-empty-state>
              </td>
            </tr>
            <tr
              v-for="run in filteredRuns"
              :key="run.guid"
              :class="{
                'run-loading': run.status !== 'ready',
              }"
            >
              <td>{{ time.formatDateLocalHHMM(run.time) }}</td>
              <td>
                <acronym :title="run.guid" data-run-guid>
                  <tt>{{ run.guid.substring(0, 8) }}</tt>
                </acronym>
              </td>
              <td
                v-if="showUser"
                class="text-break-all text-nowrap"
                :data-username="run.username"
              >
                <omegaup-user-username
                  :classname="run.classname"
                  :username="run.username"
                  :country="run.country"
                  :linkify="true"
                  :href="'#runs'"
                  :emit-click-event="true"
                  @click="
                    (username) =>
                      (filterUsername = { key: username, value: username })
                  "
                ></omegaup-user-username>
                <a :href="`/profile/${run.username}/`" class="ml-2">
                  <font-awesome-icon :icon="['fas', 'external-link-alt']" />
                </a>
              </td>
              <td v-if="showContest" class="text-break-all">
                <a
                  href="#runs"
                  @click="
                    onEmitFilterChanged({
                      filter: 'contest',
                      value: run.contest_alias,
                    })
                  "
                  >{{ run.contest_alias }}</a
                >
                <a
                  v-if="run.contest_alias"
                  :href="`/arena/${run.contest_alias}/`"
                  class="ml-2"
                >
                  <font-awesome-icon :icon="['fas', 'external-link-alt']" />
                </a>
              </td>
              <td v-if="showProblem" class="text-break-all">
                <a href="#runs" @click="setFilterProblem(run.alias)">{{
                  run.alias
                }}</a>
                <a
                  problem-navigation-button
                  :href="`/arena/problem/${run.alias}/`"
                  class="ml-2"
                >
                  <font-awesome-icon :icon="['fas', 'external-link-alt']" />
                </a>
              </td>
              <td
                :class="statusClass(run)"
                data-run-status
                class="text-center opacity-4 font-weight-bold"
              >
                <font-awesome-icon
                  v-if="run.status !== 'ready'"
                  :icon="['fas', 'spinner']"
                  spin
                  class="mr-1"
                />
                <span class="mr-1">{{ status(run) }}</span>
                <button
                  v-if="!!statusHelp(run)"
                  type="button"
                  :data-content="statusHelp(run)"
                  data-toggle="popover"
                  data-trigger="focus"
                  class="btn-outline-dark btn-sm"
                  @click="showVerdictHelp"
                >
                  <font-awesome-icon :icon="['fas', 'question-circle']" />
                </button>
              </td>
              <td v-if="showPoints" class="numeric">{{ points(run) }}</td>
              <td v-if="showPoints" class="numeric">{{ penalty(run) }}</td>
              <td v-if="!showPoints" class="numeric">{{ percentage(run) }}</td>
              <td>{{ run.language }}</td>
              <td class="numeric">{{ memory(run) }}</td>
              <td class="numeric">{{ runtime(run) }}</td>
              <td v-if="showDetails && !showDisqualify && !showRejudge">
                <button
                  class="details btn-outline-dark btn-sm"
                  :data-run-details="run.guid"
                  @click="onRunDetails(run)"
                >
                  <font-awesome-icon :icon="['fas', 'search-plus']" />
                </button>
                <button
                  v-if="requestFeedback"
                  class="details btn-outline-dark btn-sm"
                  @click="$emit('request-feedback', run.guid)"
                >
                  <font-awesome-icon
                    :title="T.courseRequestFeedback"
                    icon="comment-dots"
                  />
                </button>
              </td>
              <td
                v-else-if="showDetails || showDisqualify || showRejudge"
                :data-actions="run.guid"
              >
                <div class="dropdown">
                  <button
                    data-runs-actions-button
                    class="btn btn-secondary dropdown-toggle"
                    type="button"
                    data-toggle="dropdown"
                    data-boundary="window"
                    aria-haspopup="true"
                    aria-expanded="false"
                  >
                    {{ T.arenaRunsActions }}
                  </button>
                  <div
                    class="dropdown-menu dropdown-menu-right runs-actions-menu"
                  >
                    <button
                      v-if="showDetails"
                      data-runs-show-details-button
                      :data-run-details="run.guid"
                      class="btn-link dropdown-item"
                      @click="onRunDetails(run)"
                    >
                      {{ T.arenaRunsActionsDetails }}
                    </button>
                    <button
                      v-if="showRejudge"
                      :data-actions-rejudge="run.guid"
                      class="btn-link dropdown-item"
                      @click="$emit('rejudge', run)"
                    >
                      {{ T.arenaRunsActionsRejudge }}
                    </button>
                    <template v-if="showDisqualify">
                      <div class="dropdown-divider"></div>
                      <template v-if="run.type === 'normal'">
                        <button
                          :data-actions-disqualify-by-guid="run.guid"
                          class="btn-link dropdown-item"
                          @click="
                            $emit('disqualify', {
                              run,
                              disqualificationType: DisqualificationType.ByGUID,
                            })
                          "
                        >
                          {{ T.arenaRunsActionsDisqualifyByGUID }}
                        </button>
                        <template v-if="inContest">
                          <button
                            :data-actions-disqualify-by-problem="run.guid"
                            class="btn-link dropdown-item"
                            @click="
                              $emit('disqualify', {
                                run,
                                disqualificationType:
                                  DisqualificationType.ByProblem,
                              })
                            "
                          >
                            {{ T.arenaRunsActionsDisqualifyByProblem }}
                          </button>
                          <button
                            :data-actions-disqualify-by-user="run.guid"
                            class="btn-link dropdown-item"
                            @click="
                              $emit('disqualify', {
                                run,
                                disqualificationType:
                                  DisqualificationType.ByUser,
                              })
                            "
                          >
                            {{ T.arenaRunsActionsDisqualifyByUser }}
                          </button>
                        </template>
                      </template>
                      <button
                        v-else-if="run.type === 'disqualified'"
                        :data-actions-requalify="run.guid"
                        class="btn-link dropdown-item"
                        @click="$emit('requalify', run)"
                      >
                        {{ T.arenaRunsActionsRequalify }}
                      </button>
                    </template>
                  </div>
                </div>
              </td>
              <td v-else></td>
            </tr>
            <template v-if="loading">
              <tr v-for="index in 3" :key="`loading-${index}`">
                <td colspan="16">
                  <div class="loading-line"></div>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>
    </div>
    <slot name="runs">
      <omegaup-overlay
        :show-overlay="currentPopupDisplayed !== PopupDisplayed.None"
        @hide-overlay="onPopupDismissed"
      >
        <template #popup>
          <omegaup-arena-rundetails-popup
            v-show="currentPopupDisplayed === PopupDisplayed.RunDetails"
            :data="currentRunDetailsData"
            @dismiss="onPopupDismissed"
          ></omegaup-arena-rundetails-popup>
        </template>
      </omegaup-overlay>
    </slot>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import infiniteScroll from 'vue-infinite-scroll';
import T from '../../lang';
import { types } from '../../api_types';
import * as time from '../../time';
import user_Username from '../user/Username.vue';
import common_Typeahead from '../common/Typeahead.vue';
import arena_RunDetailsPopup from './RunDetailsPopup.vue';
import omegaup_Overlay from '../Overlay.vue';
import common_EmptyState from '../common/EmptyState.vue';

import { library } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import {
  faQuestionCircle,
  faRedoAlt,
  faBan,
  faSearchPlus,
  faExternalLinkAlt,
  faTimes,
  faSpinner,
} from '@fortawesome/free-solid-svg-icons';
library.add(faQuestionCircle);
library.add(faRedoAlt);
library.add(faBan);
library.add(faSearchPlus);
library.add(faExternalLinkAlt);
library.add(faTimes);
library.add(faSpinner);

declare global {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface JQuery {
    popover(action: string): JQuery;
  }
}

export enum DisqualificationType {
  ByGUID,
  ByProblem,
  ByUser,
  ByUsers,
  ByUsersAndProblem,
  ByUserAndProblems,
  ByUsersAndProblems,
}

export enum PopupDisplayed {
  None,
  RunSubmit,
  RunDetails,
  Promotion,
  Demotion,
  Reviewer,
}

export default defineComponent({
  name: 'ArenaRuns',
  components: {
    FontAwesomeIcon,
    'omegaup-arena-rundetails-popup': arena_RunDetailsPopup,
    'omegaup-overlay': omegaup_Overlay,
    'omegaup-common-typeahead': common_Typeahead,
    'omegaup-user-username': user_Username,
    'omegaup-common-empty-state': common_EmptyState,
  },
  directives: {
    infiniteScroll,
  },
  props: {
    isContestFinished: {
      type: Boolean,
      default: false,
    },
    isProblemsetOpened: {
      type: Boolean,
      default: true,
    },
    showContest: {
      type: Boolean,
      default: false,
    },
    showDetails: {
      type: Boolean,
      default: false,
    },
    showDisqualify: {
      type: Boolean,
      default: false,
    },
    showPager: {
      type: Boolean,
      default: false,
    },
    showFilters: {
      type: Boolean as PropType<boolean | null>,
      default: null,
    },
    showPoints: {
      type: Boolean,
      default: false,
    },
    showProblem: {
      type: Boolean,
      default: false,
    },
    showRejudge: {
      type: Boolean,
      default: false,
    },
    showUser: {
      type: Boolean,
      default: false,
    },
    useNewSubmissionButton: {
      type: Boolean,
      default: false,
    },
    contestAlias: {
      type: String as PropType<string | null>,
      default: null,
    },
    problemAlias: {
      type: String as PropType<string | null>,
      default: null,
    },
    problemsetProblems: {
      type: Array as PropType<types.ProblemsetProblem[]>,
      default: () => [],
    },
    username: {
      type: String as PropType<string | null>,
      default: null,
    },
    rowCount: {
      type: Number,
      default: 100,
    },
    runs: {
      type: Array as PropType<null | types.Run[]>,
      default: null,
    },
    searchResultUsers: {
      type: Array as PropType<types.ListItem[]>,
      default: () => [],
    },
    runDetailsData: {
      type: Object as PropType<null | types.RunDetails>,
      default: null,
    },
    popupDisplayed: {
      type: (Number as unknown) as PropType<PopupDisplayed>,
      default: PopupDisplayed.None,
    },
    guid: {
      type: String as PropType<null | string>,
      default: null,
    },
    showAllRuns: {
      type: Boolean,
      default: false,
    },
    totalRuns: {
      type: Number,
      default: undefined,
    },
    searchResultProblems: {
      type: Array as PropType<types.ListItem[]>,
      default: () => [],
    },
    requestFeedback: {
      type: Boolean,
      default: false,
    },
    inContest: {
      type: Boolean,
      default: false,
    },
    loading: {
      type: Boolean,
      default: false,
    },
    endOfResults: {
      type: Boolean,
      default: false,
    },
  },
  emits: [
    'details',
    'reset-hash',
    'filter-changed',
    'update-search-result-users-contest',
    'update-search-result-users',
    'update-search-result-problems',
    'new-submission',
    'request-feedback',
    'rejudge',
    'disqualify',
    'requalify',
    'fetch-more-data',
  ],
  data() {
    return {
      PopupDisplayed,
      T,
      time,
      DisqualificationType,
      filterLanguage: '',
      filterOffset: 0,
      filterProblem: null as null | types.ListItem,
      filterStatus: '',
      filterUsername: null as null | types.ListItem,
      filterVerdict: '',
      filterContest: '',
      filters: [] as { name: string; value: string }[],
      currentRunDetailsData: this.runDetailsData,
      currentPopupDisplayed: this.popupDisplayed,
    };
  },
  computed: {
    currentPage(): number {
      return this.filterOffset + 1;
    },
    isScrollDisabled(): boolean {
      return this.loading || this.endOfResults;
    },
    shouldShowFilters(): boolean {
      return this.showFilters !== null ? this.showFilters : this.showPager;
    },
    filteredRuns(): types.Run[] {
      if (
        !this.filterLanguage &&
        !this.filterProblem &&
        !this.filterStatus &&
        !this.filterUsername &&
        !this.filterContest &&
        !this.filterVerdict
      ) {
        return this.sortedRuns;
      }
      return this.sortedRuns.filter((run) => {
        if (this.filterVerdict) {
          if (this.filterVerdict == 'NO-AC') {
            if (run.verdict == 'AC') {
              return false;
            }
          } else if (run.verdict != this.filterVerdict) {
            return false;
          }
        }
        if (this.filterLanguage && run.language !== this.filterLanguage) {
          return false;
        }
        if (this.filterProblem && run.alias !== this.filterProblem.key) {
          return false;
        }
        if (this.filterStatus && run.status !== this.filterStatus) {
          return false;
        }
        if (this.filterUsername && run.username !== this.filterUsername.key) {
          return false;
        }
        if (this.filterContest && run.contest_alias !== this.filterContest) {
          return false;
        }
        return true;
      });
    },
    filtersExcludingOffset(): { name: string; value: string }[] {
      return this.filters.filter((filter) => filter.name !== 'offset');
    },
    sortedRuns(): types.Run[] {
      if (!this.runs) {
        return [];
      }
      return this.runs
        .slice()
        .sort((a, b) => b.time.getTime() - a.time.getTime());
    },
    newSubmissionUrl(): string {
      if (this.isProblemsetOpened) {
        return `#problems/${this.problemAlias}/new-run`;
      }
      return `/arena/${this.contestAlias}/`;
    },
    newSubmissionDescription(): string {
      if (this.isProblemsetOpened) {
        return T.wordsNewSubmissions;
      }
      return T.arenaContestNotOpened;
    },
  },
  watch: {
    runDetailsData(newValue: types.RunDetails | null): void {
      this.currentRunDetailsData = newValue;
    },
    popupDisplayed(newValue: PopupDisplayed): void {
      this.currentPopupDisplayed = newValue;
    },
    username(newValue: string | null) {
      if (!newValue) {
        this.filterUsername = null;
        return;
      }
      this.filterUsername = { key: newValue, value: newValue };
    },
    problemAlias(newValue: string | null) {
      if (!newValue) {
        this.filterProblem = null;
        return;
      }
      this.filterProblem = { key: newValue, value: newValue };
    },
    filterLanguage(newValue: string) {
      this.onEmitFilterChanged({ filter: 'language', value: newValue });
    },
    filterOffset(newValue: number) {
      this.$emit('filter-changed', { filter: 'offset', value: `${newValue}` });
    },
    filterProblem(newValue: null | types.ListItem) {
      if (!newValue) {
        this.onEmitFilterChanged({ filter: 'problem', value: null });
        return;
      }
      this.onEmitFilterChanged({ filter: 'problem', value: newValue.key });
    },
    filterStatus(newValue: string) {
      this.onEmitFilterChanged({ filter: 'status', value: newValue });
    },
    filterUsername(newValue: null | types.ListItem) {
      if (!newValue) {
        this.onEmitFilterChanged({ filter: 'username', value: null });
        return;
      }
      this.onEmitFilterChanged({ filter: 'username', value: newValue.key });
    },
    filterVerdict(newValue: string) {
      this.onEmitFilterChanged({ filter: 'verdict', value: newValue });
    },
  },
  methods: {
    memory(run: types.Run): string {
      if (
        run.status == 'ready' &&
        run.verdict != 'JE' &&
        run.verdict != 'VE' &&
        run.verdict != 'CE'
      ) {
        let prefix = '';
        if (run.verdict == 'MLE') {
          prefix = '>';
        }
        return `${prefix}${(run.memory / (1024 * 1024)).toFixed(2)} MB`;
      } else {
        return '—';
      }
    },
    penalty(run: types.Run): string {
      if (
        run.status == 'ready' &&
        run.verdict != 'JE' &&
        run.verdict != 'VE' &&
        run.verdict != 'CE'
      ) {
        return run.penalty.toFixed(2);
      }
      return '—';
    },
    percentage(run: types.Run): string {
      if (
        run.status == 'ready' &&
        run.verdict != 'JE' &&
        run.verdict != 'VE' &&
        run.verdict != 'CE'
      ) {
        return `${(run.score * 100).toFixed(2)}%`;
      }
      return '—';
    },
    points(run: types.Run): string {
      if (
        run.status == 'ready' &&
        run.verdict != 'JE' &&
        run.verdict != 'VE' &&
        run.verdict != 'CE' &&
        typeof run.contest_score !== 'undefined'
      ) {
        return run.contest_score.toFixed(2);
      }
      return '—';
    },
    runtime(run: types.Run): string {
      if (
        run.status == 'ready' &&
        run.verdict != 'JE' &&
        run.verdict != 'VE' &&
        run.verdict != 'CE'
      ) {
        let prefix = '';
        if (run.verdict == 'TLE') {
          prefix = '>';
        }
        return `${prefix}${(run.runtime / 1000).toFixed(2)} s`;
      }
      return '—';
    },
    showVerdictHelp(ev: Event): void {
      $(ev.target as HTMLElement).popover('show');
    },
    statusClass(run: types.Run): string {
      if (run.status != 'ready') return '';
      if (run.type == 'disqualified') return 'status-disqualified';
      if (run.verdict == 'AC') {
        return 'status-ac';
      }
      if (run.verdict == 'TLE') {
        return 'status-tle';
      }
      if (run.verdict == 'MLE') {
        return 'status-mle';
      }
      if (run.verdict == 'WA') {
        return 'status-wa';
      }
      if (run.verdict == 'CE') {
        return 'status-ce';
      }
      if (run.verdict == 'JE' || run.verdict == 'VE') {
        return 'status-je-ve';
      }
      return '';
    },
    status(run: types.Run): string {
      if (run.type == 'disqualified') return T.arenaRunsActionsDisqualified;

      return run.status == 'ready' ? run.verdict : run.status;
    },
    statusHelp(run: types.Run): string {
      if (run.status != 'ready' || run.verdict == 'AC') {
        return '';
      }

      if (
        run.language == 'kj' ||
        run.language == 'kp' ||
        run.language == 'rk'
      ) {
        if (run.verdict == 'RTE' || run.verdict == 'RE') {
          return T.verdictHelpKarelRTE;
        } else if (run.verdict == 'TLE' || run.verdict == 'TO') {
          return T.verdictHelpKarelTLE;
        }
      }
      if (run.type == 'disqualified') return T.verdictHelpDisqualified;
      const verdict = T[`verdict${run.verdict}`];
      const verdictHelp = T[`verdictHelp${run.verdict}`];

      return `${verdict}: ${verdictHelp}`;
    },
    onRunDetails(run: types.Run): void {
      this.$emit('details', {
        guid: run.guid,
        isAdmin: true,
        hash: `#runs/all/show-run:${run.guid}`,
      });
      this.currentPopupDisplayed = PopupDisplayed.RunDetails;
    },
    onPopupDismissed(): void {
      this.currentPopupDisplayed = PopupDisplayed.None;
      this.currentRunDetailsData = null;
      this.$emit('reset-hash');
    },
    onEmitFilterChanged({
      filter,
      value,
    }: {
      filter: string;
      value: null | string;
    }): void {
      this.filterOffset = 0;
      if (!value) {
        this.filters = this.filters.filter((item) => item.name !== filter);
        this.$emit('filter-changed', { filter, value: value ?? '' });
        return;
      }
      if (filter === 'contest') {
        // This field does not appear as filter
        this.filterContest = value;
      }
      const currentFilter = this.filters.find((item) => item.name === filter);
      if (!currentFilter) {
        this.filters.push({ name: filter, value: value });
      } else {
        currentFilter.value = value;
      }
      this.$emit('filter-changed', { filter, value });
    },
    onRemoveFilter(filter: string): void {
      if (filter === 'all') {
        this.filterLanguage = '';
        this.filterProblem = null;
        this.filterStatus = '';
        this.filterUsername = null;
        this.filterVerdict = '';
        this.filterContest = '';
        this.filterOffset = 0;

        this.filters = [];
        return;
      }
      switch (filter) {
        case 'language':
          this.filterLanguage = '';
          break;
        case 'problem':
          this.filterProblem = null;
          break;
        case 'status':
          this.filterStatus = '';
          break;
        case 'username':
          this.filterUsername = null;
          break;
        case 'verdict':
          this.filterVerdict = '';
          break;
        case 'contest':
          this.filterContest = '';
      }
      this.filters = this.filters.filter((item) => item.name !== filter);
    },
    updateSearchResultUsers(query: string): void {
      if (this.problemsetProblems.length !== 0 && this.contestAlias) {
        this.$emit('update-search-result-users-contest', {
          query,
          contestAlias: this.contestAlias,
        });
        return;
      }
      this.$emit('update-search-result-users', { query });
    },
    setFilterProblem(problemAlias: string): void {
      this.filterProblem = { key: problemAlias, value: problemAlias };
    },
  },
});
</script>

<style lang="scss" scoped>
@import '../../../../sass/main.scss';

.text-break-all {
  word-break: break-all;
}

.runs {
  border: 1px solid var(--arena-runs-table-border-color);
  margin-top: 2em;
}

.runs.filters {
  font-weight: bold;
  font-size: 1em;
  margin-bottom: 1em;
}

.runs td,
.runs th {
  border: 1px solid var(--arena-runs-table-td-border-color);
  border-width: 1px 0;
  text-align: center;
}

.runs tfoot td {
  a,
  button {
    display: block;
    padding: 0.5em;
    text-decoration: none;
    color: var(--arena-runs-table-tfoot-font-color);
    background: var(--arena-runs-table-tfoot-background-color);
    text-align: center;
  }

  a:hover,
  button:hover {
    background: var(--arena-runs-table-tfoot-background-color--hoover);
  }
}

.status-disqualified {
  background: var(--arena-runs-table-status-disqualified-background-color);
  color: var(--arena-runs-table-status-disqualified-font-color);
}
.status-je-ve {
  background: var(--arena-runs-table-status-je-ve-background-color);
  color: var(--arena-runs-table-status-je-ve-font-color);
}
.status-ac {
  background: var(--arena-runs-table-status-ac-background-color);
  color: var(--arena-runs-table-status-ac-font-color);
}
.status-wa {
  background: var(--arena-runs-table-status-wa-background-color);
  color: var(--arena-runs-table-status-ac-font-color);
}
.status-mle {
  background: var(--arena-runs-table-status-mle-background-color);
  color: var(--arena-runs-table-status-ac-font-color);
}
.status-tle {
  background: var(--arena-runs-table-status-tle-background-color);
  color: var(--arena-runs-table-status-ac-font-color);
}
.status-ce {
  background: var(--arena-runs-table-status-ce-background-color);
  color: var(--arena-runs-table-status-ce-font-color);
}
.status-pa {
  background: var(--arena-runs-table-status-pa-background-color);
  color: var(--arena-runs-table-status-ac-font-color);
}
.status-ole {
  background: var(--arena-runs-table-status-ole-background-color);
  color: var(--arena-runs-table-status-ac-font-color);
}
.status-rte {
  background: var(--arena-runs-table-status-rte-background-color);
  color: var(--arena-runs-table-status-ac-font-color);
}
.status-rfe {
  background: var(--arena-runs-table-status-rfe-background-color);
  color: var(--arena-runs-table-status-ac-font-color);
}

.loading-line {
  height: 49px;
  background: var(
    --arena-submissions-list-skeletonloader-final-background-color
  );
  border-radius: 8px;
  animation: loading 1.5s infinite;
}

@keyframes loading {
  0% {
    background: var(
      --arena-submissions-list-skeletonloader-initial-background-color
    );
  }
  50% {
    background: var(
      --arena-submissions-list-skeletonloader-final-background-color
    );
  }
  100% {
    background: var(
      --arena-submissions-list-skeletonloader-initial-background-color
    );
  }
}
tr.run-loading td {
  animation: run-loading-pulse 1.5s ease-in-out infinite;
}

@keyframes run-loading-pulse {
  0% {
    background-color: var(
      --arena-submissions-list-skeletonloader-initial-background-color
    );
  }
  50% {
    background-color: var(
      --arena-submissions-list-skeletonloader-final-background-color
    );
  }
  100% {
    background-color: var(
      --arena-submissions-list-skeletonloader-initial-background-color
    );
  }
}

.dropdown-menu.dropdown-menu-right.runs-actions-menu {
  top: 0;
  left: 0;
  right: auto;
  width: max-content;
  max-width: calc(100vw - 2rem);
}

.runs-actions-menu .dropdown-item {
  white-space: normal;
}
</style>

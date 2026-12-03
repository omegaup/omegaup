<template>
  <div class="card">
    <div class="card-body">
      <div class="text-center">
        <h2>{{ ui.contestTitle(contest) }}</h2>
        <div>
          <span>{{ contest.start_time.long() }}</span>
          <span>-</span>
          <span>{{ contest.finish_time.long() }}</span>
        </div>

        <template
          v-if="isLoggedIn && !shouldShowModalToLoginWithRegisteredIdentity"
        >
          <!-- Wait for contest start -->
          <div v-if="now < contest.start_time.getTime()">
            <omegaup-countdown
              :target-time="contest.start_time"
              :countdown-format="omegaup.CountdownFormat.ContestHasNotStarted"
              @finish="now = Date.now()"
            ></omegaup-countdown>
          </div>

          <div v-if="now > contest.start_time.getTime()">
            <form
              v-if="
                contest.admission_mode !== 'registration' ||
                contest.user_registration_accepted
              "
              @submit.prevent="onStartContest"
            >
              <p
                v-if="
                  !needsBasicInformation && requestsUserInformation === 'no'
                "
              >
                {{ T.aboutToStart }}
              </p>
              <omegaup-markdown
                v-if="needsBasicInformation"
                :markdown="T.contestBasicInformationNeeded"
              >
              </omegaup-markdown>
              <ul
                v-if="needsBasicInformation"
                :class="['list-unstyled', 'text-muted', 'font-weight-light']"
              >
                <li>
                  {{ T.wordsCountry }}:
                  <span :class="userInfoStatus.country">
                    {{ userBasicInformation.country ? '✔️' : '❌' }}
                  </span>
                </li>
                <li>
                  {{ T.profileState }}:
                  <span :class="userInfoStatus.state">
                    {{ userBasicInformation.state ? '✔️' : '❌' }}
                  </span>
                </li>
                <li>
                  {{ T.wordsSchool }}:
                  <span :class="userInfoStatus.school">
                    {{ userBasicInformation.school ? '✔️' : '❌' }}
                  </span>
                </li>
              </ul>

              <template v-if="requestsUserInformation !== 'no'">
                <omegaup-markdown
                  :markdown="(statement && statement.markdown) || ''"
                ></omegaup-markdown>
                <p>
                  <label>
                    <input
                      v-model="shareUserInformation"
                      type="radio"
                      :value="true"
                    />
                    {{ T.wordsYes }}
                  </label>
                  <label>
                    <input
                      v-model="shareUserInformation"
                      type="radio"
                      :value="false"
                    />
                    {{ T.wordsNo }}
                  </label>
                </p>
              </template>
              <button
                type="submit"
                data-start-contest
                :disabled="isButtonDisabled"
                class="btn btn-primary"
              >
                {{ T.startContest }}
              </button>
            </form>

            <!-- Must register -->
            <form
              v-else
              @submit.prevent="$emit('request-access', contest.alias)"
            >
              <template v-if="!contest.user_registration_requested">
                <p>{{ T.mustRegisterToJoinContest }}</p>
                <button type="submit" class="btn btn-primary btn-lg">
                  {{ T.registerForContest }}
                </button>
              </template>
              <!-- Registration pending -->
              <div v-else-if="!contest.user_registration_answered">
                <p>{{ T.registrationPending }}</p>
              </div>
              <!-- Registration denied -->
              <div v-else-if="!contest.user_registration_accepted">
                <p>{{ T.registrationDenied }}</p>
                <p>
                  {{
                    ui.formatString(T.registrationRejectionFeedback, {
                      extra_note: contest.extra_note,
                    })
                  }}
                </p>
              </div>
            </form>
          </div>
        </template>

        <template v-else-if="shouldShowModalToLoginWithRegisteredIdentity">
          <div class="card">
            <div class="card-body">
              <p>{{ T.contestIntroLogoutToJoinWithRegisteredUser }}</p>
              <a href="/" class="card-link">{{ T.contestIntroGoToHomePage }}</a>
              <a :href="logoutLink" class="card-link">{{
                T.contestIntroLogout
              }}</a>
            </div>
          </div>
        </template>

        <template v-else>
          <!-- Must login to do anything -->
          <div class="card">
            <div class="card-body">
              <p>{{ T.mustLoginToJoinContest }}</p>
              <a :href="redirectURL" class="btn btn-primary">{{
                T.loginHeader
              }}</a>
            </div>
          </div>
        </template>
      </div>
      <hr />
      <div>
        <h3 class="ml-4">{{ T.registerForContestChallenges }}</h3>
        <omegaup-markdown :markdown="contest.description"></omegaup-markdown>
      </div>
      <div>
        <h3 class="ml-4">{{ T.registerForContestRules }}</h3>
        <ul>
          <li v-if="contest.show_scoreboard_after">
            {{ T.contestNewFormScoreboardAtContestEnd }}
          </li>
          <li v-if="contest.window_length !== null">
            {{ differentStartsDescription }}
          </li>
          <li v-if="scoreboardDescription !== ''">
            {{ scoreboardDescription }}
          </li>
          <li v-if="contest.submissions_gap !== 0">
            {{ submissionsGapDescription }}
          </li>
          <li v-if="contest.penalty_type !== 'none'">
            {{ penaltyTypes[contest.penalty_type] }}
          </li>
          <li v-if="contest.penalty !== 0">{{ penaltyDescription }}</li>
          <li v-if="contest.feedback !== 'none'">
            {{ feedbackTypes[contest.feedback] }}
          </li>
          <li v-if="contest.points_decay_factor !== 0">
            {{ pointsDecayDescription }}
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import type { PropType } from 'vue';
import { types } from '../../api_types';
import T from '../../lang';
import * as ui from '../../ui';
import { omegaup } from '../../omegaup';
import omegaup_Countdown from '../Countdown.vue';
import omegaup_Markdown from '../Markdown.vue';

export default defineComponent({
  name: 'ContestIntro',
  components: {
    'omegaup-countdown': omegaup_Countdown,
    'omegaup-markdown': omegaup_Markdown,
  },
  props: {
    contest: {
      type: Object as PropType<types.ContestAdminDetails>,
      required: true,
    },
    isLoggedIn: {
      type: Boolean,
      default: false,
    },
    requestsUserInformation: {
      type: String,
      default: '',
    },
    needsBasicInformation: {
      type: Boolean,
      default: false,
    },
    statement: {
      type: Object as PropType<types.PrivacyStatement>,
      default: null,
    },
    shouldShowModalToLoginWithRegisteredIdentity: {
      type: Boolean,
      default: false,
    },
    userBasicInformation: {
      type: Object as PropType<types.UserBasicInformation>,
      default: null,
    },
  },
  emits: ['open-contest'],
  data() {
    return {
      T,
      ui,
      omegaup,
      penaltyTypes: {
        none: T.contestNewFormNoPenalty,
        problem_open: T.contestNewFormByProblem,
        contest_start: T.contestNewFormByContests,
        runtime: T.contestNewFormByRuntime,
      },
      feedbackTypes: {
        detailed: T.contestNewFormImmediateFeedbackDesc,
        none: '',
        summary: T.contestNewFormImmediateSummaryFeedbackDesc,
      },
      shareUserInformation: null as boolean | null,
      now: Date.now(),
    };
  },
  computed: {
    redirectURL(): string {
      const url = encodeURIComponent(window.location.pathname);
      return `/login/?redirect=${url}`;
    },

    logoutLink(): string {
      const url = encodeURIComponent(window.location.pathname);
      return `/logout/?redirect=${url}`;
    },

    differentStartsDescription(): string {
      return ui.formatString(T.contestIntroDifferentStarts, {
        window_length: this.formatTimeInRules(this.contest?.window_length ?? 0),
      });
    },

    scoreboardDescription(): string {
      const contest = this.contest;
      if (!contest.scoreboard || !contest.finish_time || !contest.start_time) {
        return '';
      }
      if (contest.scoreboard === 100) {
        return T.contestIntroScoreboardTimePercentOneHundred;
      }
      if (contest.scoreboard === 0) {
        return T.contestIntroScoreboardTimePercentZero;
      }
      const minutesPercentage = Math.floor(
        (contest.scoreboard / 100) *
          ((contest.finish_time.getTime() - contest.start_time.getTime()) /
            60000),
      );
      return ui.formatString(T.contestIntroScoreboardTimePercent, {
        window_length: this.formatTimeInRules(minutesPercentage),
      });
    },

    submissionsGapDescription(): string {
      if (!this.contest.submissions_gap) {
        return '';
      }
      return ui.formatString(T.contestIntroSubmissionsSeparationDesc, {
        window_length: this.formatTimeInRules(
          this.contest.submissions_gap / 60,
        ),
      });
    },

    penaltyDescription(): string {
      return ui.formatString(T.contestIntroPenaltyDesc, {
        window_length: this.formatTimeInRules(this.contest.penalty),
      });
    },

    pointsDecayDescription(): string {
      return ui.formatString(T.contestNewFormDecrementFactor, {
        window_length: this.contest.points_decay_factor,
      });
    },

    isButtonDisabled(): boolean {
      return (
        this.needsBasicInformation ||
        (this.shareUserInformation === null &&
          this.requestsUserInformation !== 'no') ||
        (this.requestsUserInformation === 'required' &&
          !this.shareUserInformation)
      );
    },

    userInfoStatus(): {
      country: string;
      state: string;
      school: string;
    } {
      return {
        country: this.userBasicInformation?.country
          ? 'text-success'
          : 'text-danger',
        state: this.userBasicInformation?.state
          ? 'text-success'
          : 'text-danger',
        school: this.userBasicInformation?.school
          ? 'text-success'
          : 'text-danger',
      };
    },
  },
  methods: {
    formatTimeInRules(timeInMinutes?: number): string {
      if (!timeInMinutes) {
        return '';
      }
      const hours = Math.floor(timeInMinutes / 60);
      if (hours <= 0) {
        return `${timeInMinutes}m`;
      }
      const minutes = timeInMinutes % 60;
      return `${hours}h${minutes}m`;
    },

    onStartContest(): void {
      const request: types.ConsentStatement = {
        contest_alias: this.contest.alias,
        share_user_information: this.shareUserInformation ?? false,
      };
      if (this.requestsUserInformation !== 'no') {
        request.privacy_git_object_id = this.statement.gitObjectId;
        request.statement_type = this.statement.statementType;
      }

      this.$emit('open-contest', request);
    },
  },
});
</script>

import { OmegaUp } from '../omegaup';
import * as time from '../time';
import { types } from '../api_types';
import * as api from '../api';
import * as ui from '../ui';
import Vue from 'vue';
import arena_Contest from '../components/arena/Contest.vue';
import { getOptionsFromLocation, getProblemAndRunDetails } from './location';
import problemsStore from './problemStore';
import {
  ContestClarification,
  ContestClarificationRequest,
  ContestClarificationType,
  refreshContestClarifications,
  trackClarifications,
} from './clarifications';
import {
  getScoreModeEnum,
  navigateToProblem,
  NavigationType,
} from './navigation';
import clarificationStore from './clarificationsStore';
import {
  showSubmission,
  SubmissionRequest,
  submitRun,
  submitRunFailed,
} from './submissions';
import { onVirtualRankingChanged } from './ranking';
import { EventsSocket } from './events_socket';
import rankingStore from './rankingStore';
import socketStore from './socketStore';
import { myRunsStore } from './runsStore';
import { enforceSingleTab } from './singleTabEnforcer';

OmegaUp.on('ready', async () => {
  time.setSugarLocale();
  const payload = types.payloadParsers.ContestDetailsPayload();
  const commonPayload = types.payloadParsers.CommonPayload();

  // Enforce single tab for virtual contests
  let isBlocked = false;
  let blockedMessage: string | null = null;
  const TAB_ENFORCER_TIMEOUT_MS = 1000;

  await new Promise<void>((resolve) => {
    let settled = false;

    const timeoutId = window.setTimeout(() => {
      if (settled) {
        return;
      }
      settled = true;
      resolve();
    }, TAB_ENFORCER_TIMEOUT_MS);

    enforceSingleTab(payload.contest.alias, (message: string) => {
      if (settled) {
        return;
      }
      settled = true;
      isBlocked = true;
      blockedMessage = message;
      window.clearTimeout(timeoutId);
      resolve();
    });
  });

  const activeTab = window.location.hash
    ? window.location.hash.substr(1).split('/')[0]
    : 'problems';
  const {
    guid,
    popupDisplayed,
    problem,
    problemAlias,
    showNewClarificationPopup,
  } = getOptionsFromLocation(window.location.hash);
  let runDetails: null | types.RunDetails = null;
  let problemDetails: null | types.ProblemDetails = null;
  try {
    ({ runDetails, problemDetails } = await getProblemAndRunDetails({
      contestAlias: payload.contest.alias,
      problems: payload.problems,
      location: window.location.hash,
    }));
  } catch (e: any) {
    ui.apiError(e);
  }
  trackClarifications(payload.clarifications);

  // Refresh after time T
  const refreshTime: number = 30 * 1000; // 30 seconds

  function loadVirtualRanking({
    problems,
    contest,
    originalScoreboardEvents,
    currentUsername,
  }: {
    problems: types.NavbarProblemsetProblem[];
    contest: types.ContestPublicDetails;
    originalScoreboardEvents: types.ScoreboardEvent[];
    currentUsername: string;
  }): void {
    api.Problemset.scoreboard({
      problemset_id: contest.problemset_id,
    })
      .then(time.remoteTimeAdapter)
      .then((scoreboard) => {
        onVirtualRankingChanged({
          scoreboard,
          scoreboardEvents: originalScoreboardEvents,
          problems,
          startTime: contest.start_time,
          finishTime: contest.finish_time,
          currentUsername,
          scoreMode: getScoreModeEnum(contest.score_mode),
        });
      })
      .catch(ui.ignoreError);
  }

  // Cache scoreboard data for virtual contest
  let virtualContestRefreshInterval: ReturnType<
    typeof setInterval
  > | null = null;
  if (
    payload.scoreboard &&
    payload.scoreboardEvents &&
    payload.original?.scoreboard &&
    payload.original?.scoreboardEvents
  ) {
    const originalScoreboardEvents = payload.original.scoreboardEvents;
    const finishTimeMs = time.remoteDate(payload.contest.finish_time).getTime();
    let finalRefreshDone = false;
    const stopRefresh = (): void => {
      if (virtualContestRefreshInterval !== null) {
        clearInterval(virtualContestRefreshInterval);
        virtualContestRefreshInterval = null;
      }
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
    const refreshVirtualRanking = (): void => {
      if (Date.now() >= finishTimeMs) {
        stopRefresh();
        if (!finalRefreshDone) {
          finalRefreshDone = true;
          loadVirtualRanking({
            problems: payload.problems,
            contest: payload.contest,
            originalScoreboardEvents,
            currentUsername: commonPayload.currentUsername,
          });
        }
        return;
      }
      if (document.hidden) {
        return;
      }
      loadVirtualRanking({
        problems: payload.problems,
        contest: payload.contest,
        originalScoreboardEvents,
        currentUsername: commonPayload.currentUsername,
      });
    };
    const onVisibilityChange = (): void => {
      if (!document.hidden) {
        refreshVirtualRanking();
      }
    };
    onVirtualRankingChanged({
      scoreboard: payload.scoreboard,
      scoreboardEvents: originalScoreboardEvents,
      problems: payload.problems,
      startTime: payload.contest.start_time,
      finishTime: payload.contest.finish_time,
      currentUsername: commonPayload.currentUsername,
      scoreMode: getScoreModeEnum(payload.contest.score_mode),
    });
    if (Date.now() < finishTimeMs) {
      virtualContestRefreshInterval = setInterval(
        refreshVirtualRanking,
        refreshTime,
      );
      document.addEventListener('visibilitychange', onVisibilityChange);
    }
  }

  let nextSubmissionTimestamp: null | Date = null;
  if (problemDetails?.nextSubmissionTimestamp != null) {
    nextSubmissionTimestamp = time.remoteTime(
      problemDetails?.nextSubmissionTimestamp.getTime(),
    );
  }

  let nextExecutionTimestamp: null | Date = null;
  if (problemDetails?.nextExecutionTimestamp != null) {
    nextExecutionTimestamp = time.remoteTime(
      problemDetails?.nextExecutionTimestamp.getTime(),
    );
  }

  const contestContestant = new Vue({
    el: '#main-container',
    components: { 'omegaup-arena-contest': arena_Contest },
    data: () => ({
      problemInfo: problemDetails,
      problem,
      problems: payload.problems,
      popupDisplayed,
      showNewClarificationPopup,
      guid,
      problemAlias,
      digitsAfterDecimalPoint: 2,
      showPenalty: true,
      nextSubmissionTimestamp,
      nextExecutionTimestamp,
      runDetailsData: runDetails,
      isBlocked,
      blockedMessage,
    }),
    render: function (createElement) {
      return createElement('omegaup-arena-contest', {
        props: {
          contest: payload.contest,
          contestAdmin: Boolean(payload.adminPayload),
          problems: this.problems,
          users: payload.adminPayload?.users,
          problemInfo: this.problemInfo,
          problem: this.problem,
          clarifications: clarificationStore.state.clarifications,
          popupDisplayed: this.popupDisplayed,
          showNewClarificationPopup: this.showNewClarificationPopup,
          activeTab,
          guid: this.guid,
          problemAlias: this.problemAlias,
          miniRankingUsers: rankingStore.state.miniRankingUsers,
          ranking: rankingStore.state.ranking,
          rankingChartOptions: rankingStore.state.rankingChartOptions,
          lastUpdated: rankingStore.state.lastTimeUpdated,
          digitsAfterDecimalPoint: this.digitsAfterDecimalPoint,
          showPenalty: this.showPenalty,
          socketStatus: socketStore.state.socketStatus,
          runs: myRunsStore.state.runs,
          nextSubmissionTimestamp: this.nextSubmissionTimestamp,
          nextExecutionTimestamp: this.nextExecutionTimestamp,
          runDetailsData: this.runDetailsData,
          isBlocked: this.isBlocked,
          blockedMessage: this.blockedMessage,
        },
        on: {
          'navigate-to-problem': ({
            problem,
          }: {
            problem: types.NavbarProblemsetProblem;
          }) => {
            navigateToProblem({
              type: NavigationType.ForContest,
              problem,
              target: contestContestant,
              problems: this.problems,
              contestAlias: payload.contest.alias,
              contestMode: getScoreModeEnum(payload.contest.score_mode),
            });
          },
          'show-run': (request: SubmissionRequest) => {
            api.Run.details({ run_alias: request.guid })
              .then((runDetails) => {
                this.runDetailsData = showSubmission({ request, runDetails });
                if (request.hash) {
                  window.location.hash = request.hash;
                }
              })
              .catch((run) => {
                submitRunFailed({
                  error: run.error,
                  errorname: run.errorname,
                  run,
                });
              });
          },
          'execute-run': ({
            target,
          }: {
            target: Vue & { currentNextExecutionTimestamp: Date };
          }) => {
            api.Run.execute()
              .then(time.remoteTimeAdapter)
              .then((response) => {
                target.currentNextExecutionTimestamp =
                  response.nextExecutionTimestamp;
              })
              .catch(ui.apiError);
          },
          'submit-run': ({
            problem,
            code,
            language,
            target,
          }: {
            problem: types.NavbarProblemsetProblem;
            code: string;
            language: string;
            target: Vue & { currentNextSubmissionTimestamp: Date };
          }) => {
            api.Run.create({
              contest_alias: payload.contest.alias,
              problem_alias: problem.alias,
              language: language,
              source: code,
            })
              .then(time.remoteTimeAdapter)
              .then((response) => {
                submitRun({
                  guid: response.guid,
                  submitDelay: response.submit_delay,
                  language,
                  username: commonPayload.currentUsername,
                  classname: commonPayload.userClassname,
                  problemAlias: problem.alias,
                });
                target.currentNextSubmissionTimestamp =
                  response.nextSubmissionTimestamp;

                if (
                  Object.prototype.hasOwnProperty.call(
                    problemsStore.state.problems,
                    problem.alias,
                  )
                ) {
                  const problemInfo =
                    problemsStore.state.problems[problem.alias];
                  problemInfo.nextSubmissionTimestamp =
                    response.nextSubmissionTimestamp;
                  problemsStore.commit('addProblem', problemInfo);
                }
              })
              .catch((run) => {
                submitRunFailed({
                  error: run.error,
                  errorname: run.errorname,
                  run,
                });
              });
          },
          'new-clarification': ({
            clarification,
            clearForm,
            contestClarificationRequest,
          }: {
            clarification: types.Clarification;
            clearForm: () => void;
            contestClarificationRequest: ContestClarificationRequest;
          }) => {
            if (!clarification) {
              return;
            }
            api.Clarification.create({
              contest_alias: payload.contest.alias,
              problem_alias: clarification.problem_alias,
              username: clarification.author,
              message: clarification.message,
            })
              .then(() => {
                clearForm();
                refreshContestClarifications(contestClarificationRequest);
              })
              .catch(ui.apiError);
          },
          'clarification-response': ({
            clarification,
            contestClarificationRequest,
          }: ContestClarification) => {
            api.Clarification.update(clarification)
              .then(() => {
                refreshContestClarifications(contestClarificationRequest);
              })
              .catch(ui.apiError);
          },
          'update:activeTab': (tabName: string) => {
            history.replaceState({ tabName }, 'updateTab', `#${tabName}`);
          },
          'reset-hash': ({
            selectedTab,
            alias,
          }: {
            selectedTab: string;
            alias: string;
          }) => {
            history.replaceState(
              { selectedTab, alias },
              'resetHash',
              `#${selectedTab}/${alias}`,
            );
          },
        },
      });
    },
  });

  const socket = new EventsSocket({
    disableSockets: false,
    problemsetAlias: payload.contest.alias,
    isVirtual: true,
    originalProblemsetId: payload.original?.contest.problemset_id,
    startTime: payload.contest.start_time,
    finishTime: payload.contest.finish_time,
    locationProtocol: window.location.protocol,
    locationHost: window.location.host,
    problemsetId: payload.contest.problemset_id,
    scoreboardToken: null,
    clarificationsOffset: 1,
    clarificationsRowcount: 30,
    navbarProblems: payload.problems,
    currentUsername: commonPayload.currentUsername,
    intervalInMilliseconds: 5 * 60 * 1000,
    scoreMode: getScoreModeEnum(payload.contest.score_mode),
  });
  socket.connect();

  setInterval(() => {
    refreshContestClarifications({
      type: ContestClarificationType.AllProblems,
      contestAlias: payload.contest.alias,
      offset: 0,
      rowcount: 100,
    });
  }, 5 * 60 * 1000);
});

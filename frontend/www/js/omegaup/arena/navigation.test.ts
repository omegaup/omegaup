jest.mock('../../../third_party/js/diff_match_patch.js');
jest.mock('../location');

import Vue from 'vue';
import arena_ContestPractice from '../components/arena/ContestPractice.vue';
import * as api from '../api';
import { types } from '../api_types';
import * as ui from '../ui';
import { setLocationHash } from '../location';
import {
  NavigationRequest,
  NavigationType,
  navigateToProblem,
  getScoreModeEnum,
  getMaxScore,
  getMaxPerGroupScore,
} from './navigation';
import { PopupDisplayed } from '../components/problem/Details.vue';
import problemsStore, { storeConfig } from './problemStore';
import { createLocalVue } from '@vue/test-utils';
import Vuex from 'vuex';
import fetchMock from 'jest-fetch-mock';
import { OmegaUp } from '../omegaup';

const run: types.RunWithDetails = {
  alias: 'problem_alias',
  classname: 'user-rank-unranked',
  country: 'MX',
  guid: 'abcdef',
  language: 'py2',
  memory: 1000,
  penalty: 60,
  runtime: 60,
  score: 0.6,
  score_by_group: { easy: 0.2, medium: 0.3, hard: 0.1 },
  status: 'ready',
  submit_delay: 1,
  time: new Date(0),
  type: 'normal',
  username: 'omegaup',
  verdict: 'PA',
};

const runs: types.RunWithDetails[] = [
  run,
  {
    ...run,
    guid: 'ffeedd',
    score: 0.3,
    score_by_group: { easy: 0.0, medium: 0.1, hard: 0.2 },
  },
  {
    ...run,
    guid: 'a1b2c3',
    score_by_group: { easy: 0.3, medium: 0.3, hard: 0.0 },
  },
];

const problemDetails: types.ProblemDetails = {
  accepted: 1,
  allow_user_add_tags: true,
  creation_date: new Date(),
  email_clarifications: true,
  nominationStatus: {
    alreadyReviewed: true,
    canNominateProblem: true,
    dismissed: true,
    dismissedBeforeAc: true,
    language: 'py3',
    nominated: true,
    nominatedBeforeAc: true,
    solved: true,
    tried: true,
  },
  accepts_submissions: true,
  commit: 'abcdef',
  alias: 'problem_alias',
  input_limit: 10240,
  karel_problem: true,
  languages: ['kp', 'kj'],
  letter: 'A',
  limits: {
    input_limit: '10Kibs',
    memory_limit: '10Kibs',
    overall_wall_time_limit: '1s',
    time_limit: '1s',
  },
  order: 'asc',
  score: 100,
  show_diff: 'no',
  submissions: 1,
  visits: 1,
  version: '',
  points: 100,
  preferred_language: 'kp',
  problem_id: 1,
  quality_seal: true,
  runs,
  settings: {
    cases: { easy: { in: '2', out: '4', weight: 1 } },
    limits: {
      ExtraWallTime: '1s',
      OutputLimit: '10Kibs',
      MemoryLimit: '10Kibs',
      OverallWallTimeLimit: '1s',
      TimeLimit: '1s',
    },
    validator: {
      name: 'validator',
    },
  },
  source: 'omegaUp classics',
  statement: {
    images: {},
    sources: {},
    language: 'kj',
    markdown: 'some markdown',
  },
  title: 'A. Problem',
  visibility: 2,
};

OmegaUp.username = 'omegaup';

const vueInstance: Vue & {
  problemInfo: types.ProblemInfo;
  popupDisplayed?: PopupDisplayed;
  problem: types.NavbarProblemsetProblem | null;
} = new Vue({
  components: {
    'omegaup-arena-contest-practice': arena_ContestPractice,
  },
  render: function (createElement) {
    return createElement('omegaup-badge-details', {
      props: {
        problemInfo: problemDetails,
        problem: null,
      },
    });
  },
});
vueInstance.problemInfo = problemDetails;
const navbarProblems: types.NavbarProblemsetProblem[] = [
  {
    acceptsSubmissions: true,
    alias: 'problem_alias',
    bestScore: 100,
    hasRuns: true,
    maxScore: 100,
    text: 'A. Problem',
  },
  {
    acceptsSubmissions: true,
    alias: 'problem_alias_2',
    bestScore: 80,
    hasRuns: true,
    maxScore: 100,
    text: 'B. Problem 2',
  },
];

describe('navigation.ts', () => {
  describe('navigateToProblem', () => {
    beforeEach(() => {
      fetchMock.enableMocks();
      fetchMock.mockIf(/^\/api\/.*/, (req: Request) => {
        if (req.url != '/api/problem/details/') {
          return Promise.resolve({
            ok: false,
            status: 404,
            body: JSON.stringify({
              status: 'error',
              error: `Invalid call to "${req.url}" in test`,
              errorcode: 403,
            }),
          });
        }
        return Promise.resolve({
          status: 200,
          body: JSON.stringify({
            ...problemDetails,
            status: 'ok',
          }),
        });
      });
    });

    it('Should change hash when contest alias is declared in practice mode', async () => {
      vueInstance.popupDisplayed = PopupDisplayed.None;
      const params: NavigationRequest = {
        type: NavigationType.ForContest,
        target: vueInstance,
        problems: navbarProblems,
        problem: navbarProblems[0],
        contestAlias: 'contest_alias',
        contestMode: getScoreModeEnum('partial'),
      };
      await navigateToProblem(params);
      expect(setLocationHash).toHaveBeenCalledWith(
        `#problems/${params.problem.alias}`,
      );
    });

    it('Should change window location hash when problem was stored in vuex', async () => {
      vueInstance.popupDisplayed = PopupDisplayed.RunSubmit;
      const params: NavigationRequest = {
        type: NavigationType.ForContest,
        target: vueInstance,
        problems: navbarProblems,
        problem: navbarProblems[0],
        contestAlias: 'contest_alias',
        contestMode: getScoreModeEnum('partial'),
      };
      const localVue = createLocalVue();
      localVue.use(Vuex);
      new Vuex.Store(storeConfig);
      await navigateToProblem(params);
      expect(setLocationHash).toHaveBeenCalledWith(
        `#problems/${params.problem.alias}/new-run`,
      );
    });

    it('Should get the best score for contest with subtasks', async () => {
      vueInstance.popupDisplayed = PopupDisplayed.RunSubmit;
      const params: NavigationRequest = {
        type: NavigationType.ForContest,
        target: vueInstance,
        problems: navbarProblems,
        problem: navbarProblems[1],
        contestAlias: 'contest_alias',
        contestMode: getScoreModeEnum('max_per_group'),
      };
      const localVue = createLocalVue();
      localVue.use(Vuex);
      new Vuex.Store(storeConfig);
      await navigateToProblem(params);
      expect(setLocationHash).toHaveBeenCalledWith(
        `#problems/${params.problem.alias}/new-run`,
      );
      expect(vueInstance.problem).not.toBeNull();
      expect(vueInstance.problem?.bestScore).toBe(80);
    });
  });

  describe('navigateToProblem with overlapping navigations', () => {
    interface PendingRequest {
      resolve: (problemInfo: types.ProblemDetails) => void;
      reject: (error: Error) => void;
    }

    let pendingRequests: Record<string, PendingRequest>;
    let target: NavigationRequest['target'];
    let problemA: types.NavbarProblemsetProblem;
    let problemB: types.NavbarProblemsetProblem;
    let testIndex = 0;

    function getProblemInfo(alias: string): types.ProblemDetails {
      return { ...problemDetails, alias, runs: [] };
    }

    function navigate(problem: types.NavbarProblemsetProblem): Promise<void> {
      return navigateToProblem({
        type: NavigationType.ForContest,
        target,
        problems: [problemA, problemB],
        problem,
        contestAlias: 'contest_alias',
        contestMode: getScoreModeEnum('partial'),
      });
    }

    function expectCurrentProblemToBeB(): void {
      expect(target.problem?.alias).toBe(problemB.alias);
      expect(target.problemInfo?.alias).toBe(problemB.alias);
      expect(setLocationHash).toHaveBeenCalledTimes(1);
      expect(setLocationHash).toHaveBeenCalledWith(
        `#problems/${problemB.alias}`,
      );
    }

    beforeEach(() => {
      // The store is shared, so every test uses aliases that are not cached.
      testIndex++;
      problemA = { ...navbarProblems[0], alias: `race_a_${testIndex}` };
      problemB = { ...navbarProblems[1], alias: `race_b_${testIndex}` };
      target = new Vue({
        data: () => ({
          problemInfo: null as types.ProblemInfo | null,
          problem: null as types.NavbarProblemsetProblem | null,
          popupDisplayed: PopupDisplayed.None,
        }),
      });
      pendingRequests = {};
      jest.spyOn(api.Problem, 'details').mockImplementation(
        (params) =>
          new Promise((resolve, reject) => {
            pendingRequests[params?.problem_alias] = { resolve, reject };
          }),
      );
      jest.spyOn(ui, 'dismissNotifications').mockReturnValue(undefined);
      (setLocationHash as jest.Mock).mockClear();
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('Should discard a late response after navigating to a cached problem', async () => {
      problemsStore.commit('addProblem', getProblemInfo(problemB.alias));

      const navigationToA = navigate(problemA);
      await navigate(problemB);
      pendingRequests[problemA.alias].resolve(getProblemInfo(problemA.alias));
      await navigationToA;

      expectCurrentProblemToBeB();
    });

    it('Should discard a late response when a newer request finished first', async () => {
      const navigationToA = navigate(problemA);
      const navigationToB = navigate(problemB);
      pendingRequests[problemB.alias].resolve(getProblemInfo(problemB.alias));
      await navigationToB;
      pendingRequests[problemA.alias].resolve(getProblemInfo(problemA.alias));
      await navigationToA;

      expectCurrentProblemToBeB();
    });

    it('Should update the target problem when the problem is cached', async () => {
      problemsStore.commit('addProblem', getProblemInfo(problemB.alias));
      target.problem = problemA;

      await navigate(problemB);

      expect(api.Problem.details).not.toHaveBeenCalled();
      expectCurrentProblemToBeB();
    });

    it('Should not replace the target problem when a cached navigation has a guid', async () => {
      problemsStore.commit('addProblem', getProblemInfo(problemB.alias));
      target.problem = problemB;

      await navigateToProblem({
        type: NavigationType.ForSingleProblemOrCourse,
        target,
        problems: [problemA, problemB],
        problem: { ...problemB, text: '' },
        problemsetId: 1,
        guid: 'abcdef',
      });

      expect(target.problem?.text).toBe(problemB.text);
      expect(setLocationHash).toHaveBeenCalledWith(
        `#problems/${problemB.alias}/show-run:abcdef`,
      );
    });

    it('Should ignore a late error from an older navigation', async () => {
      problemsStore.commit('addProblem', getProblemInfo(problemB.alias));

      const navigationToA = navigate(problemA);
      await navigate(problemB);
      pendingRequests[problemA.alias].reject(new Error('late error'));
      await navigationToA;

      expect(ui.dismissNotifications).not.toHaveBeenCalled();
      expectCurrentProblemToBeB();
    });

    it('Should reset the problem when the current navigation fails', async () => {
      target.problem = problemB;

      const navigationToA = navigate(problemA);
      pendingRequests[problemA.alias].reject(new Error('error'));
      await navigationToA;

      expect(ui.dismissNotifications).toHaveBeenCalledTimes(1);
      expect(target.problem).toBeNull();
      expect(setLocationHash).toHaveBeenCalledWith('#problems');
    });
  });

  describe('getMaxScore', () => {
    const runs: types.Run[] = [
      {
        alias: 'sumas',
        classname: 'user-rank-unranked',
        country: 'mx',
        guid: 'abcdef1212',
        language: 'py3',
        memory: 0,
        penalty: 0,
        runtime: 0,
        score: 0.6,
        contest_score: 60,
        score_by_group: {
          sample: 0.25,
          easy: 0.2,
          medium: 0.15,
          hard: 0.0,
        },
        status: 'ready',
        submit_delay: 0,
        time: new Date(0),
        username: 'omegaup',
        verdict: 'PA',
      },
      {
        alias: 'triangulos',
        classname: 'user-rank-unranked',
        country: 'mx',
        guid: 'fefefe1211',
        language: 'py3',
        memory: 0,
        penalty: 0,
        runtime: 0,
        score: 1.0,
        contest_score: 100,
        score_by_group: {
          sample: 0.25,
          easy: 0.25,
          medium: 0.25,
          hard: 0.25,
        },
        status: 'ready',
        submit_delay: 0,
        time: new Date(0),
        username: 'omegaup',
        verdict: 'AC',
      },
      {
        alias: 'sumas',
        classname: 'user-rank-unranked',
        country: 'mx',
        guid: 'efad3456334',
        language: 'py3',
        memory: 0,
        penalty: 0,
        runtime: 0,
        score: 0.7,
        contest_score: 70,
        score_by_group: {
          sample: 0.15,
          easy: 0.25,
          medium: 0.1,
          hard: 0.2,
        },
        status: 'ready',
        submit_delay: 0,
        time: new Date(0),
        username: 'omegaup',
        verdict: 'PA',
      },
    ];

    it('Should get the max score for a problem', () => {
      const alias = 'sumas';
      const previousScore = 0.0;
      const maxScore = getMaxScore(runs, alias, previousScore);

      expect(maxScore).toEqual(70);
    });

    it('Should get the max score by group for a problem', () => {
      const alias = 'sumas';
      const previousScore = 0.0;
      const maxScore = 1;
      const maxScoreForProblem = getMaxPerGroupScore(
        runs,
        alias,
        previousScore,
        maxScore,
      );

      expect(parseFloat(maxScoreForProblem.toFixed(2))).toEqual(0.85);
    });

    it('Should get 0 as max score for a problem when score_by_group is not provided', () => {
      const runs: types.Run[] = [
        {
          alias: 'sumas',
          classname: 'user-rank-unranked',
          country: 'mx',
          guid: 'abcdef1212',
          language: 'py3',
          memory: 0,
          penalty: 0,
          runtime: 0,
          score: 0.6,
          contest_score: 60,
          status: 'ready',
          submit_delay: 0,
          time: new Date(0),
          username: 'omegaup',
          verdict: 'PA',
        },
        {
          alias: 'triangulos',
          classname: 'user-rank-unranked',
          country: 'mx',
          guid: 'fefefe1211',
          language: 'py3',
          memory: 0,
          penalty: 0,
          runtime: 0,
          score: 1.0,
          contest_score: 100,
          status: 'ready',
          submit_delay: 0,
          time: new Date(0),
          username: 'omegaup',
          verdict: 'AC',
        },
        {
          alias: 'sumas',
          classname: 'user-rank-unranked',
          country: 'mx',
          guid: 'efad3456334',
          language: 'py3',
          memory: 0,
          penalty: 0,
          runtime: 0,
          score: 0.9,
          contest_score: 70,
          status: 'ready',
          submit_delay: 0,
          time: new Date(0),
          username: 'omegaup',
          verdict: 'PA',
        },
      ];
      const alias = 'sumas';
      const previousScore = 0.0;
      const maxScore = 100;
      const maxScoreForProblem = getMaxPerGroupScore(
        runs,
        alias,
        previousScore,
        maxScore,
      );

      expect(maxScoreForProblem).toEqual(0);
    });

    it('Should max score for a problem when submission verdict is CE', () => {
      const runs: types.Run[] = [
        {
          alias: 'sumas',
          classname: 'user-rank-unranked',
          country: 'mx',
          guid: 'abcdef1212',
          language: 'py3',
          memory: 0,
          penalty: 0,
          runtime: 0,
          score: 0,
          status: 'ready',
          submit_delay: 0,
          time: new Date(0),
          username: 'omegaup',
          verdict: 'CE',
        },
        {
          alias: 'triangulos',
          classname: 'user-rank-unranked',
          country: 'mx',
          guid: 'fefefe1211',
          language: 'py3',
          memory: 0,
          penalty: 0,
          runtime: 0,
          score: 0.6,
          contest_score: 60,
          score_by_group: {
            sample: 0.25,
            easy: 0.0,
            medium: 0.25,
            hard: 0.1,
          },
          status: 'ready',
          submit_delay: 0,
          time: new Date(0),
          username: 'omegaup',
          verdict: 'AC',
        },
        {
          alias: 'sumas',
          classname: 'user-rank-unranked',
          country: 'mx',
          guid: 'efad3456334',
          language: 'py3',
          memory: 0,
          penalty: 0,
          runtime: 0,
          score: 0.7,
          contest_score: 70,
          score_by_group: {
            sample: 0.15,
            easy: 0.25,
            medium: 0.1,
            hard: 0.2,
          },
          status: 'ready',
          submit_delay: 0,
          time: new Date(0),
          username: 'omegaup',
          verdict: 'PA',
        },
      ];

      const alias = 'sumas';
      const previousScore = 0.0;
      const maxScore = 100;

      // The function should ignore the submissions where the field
      // score_by_group is not provided
      const maxScoreForProblem = getMaxPerGroupScore(
        runs,
        alias,
        previousScore,
        maxScore,
      );

      expect(maxScoreForProblem).toEqual(70);
    });
  });
});

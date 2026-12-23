import { ComponentOptions } from 'vue';
import { shallowMount } from '@vue/test-utils';

import T from '../../lang';
import { omegaup } from '../../omegaup';

import arena_NavbarProblems from './NavbarProblems.vue';

describe('NavbarProblems.vue', () => {
  it('Identifies graded practice scores without labeling contest scores', async () => {
    const wrapper = shallowMount(
      arena_NavbarProblems as ComponentOptions<Vue>,
      {
        propsData: {
          problems: [
            {
              alias: 'scored',
              text: 'Scored problem',
              acceptsSubmissions: true,
              bestScore: 40,
              maxScore: 40,
              hasRuns: true,
              hasMyRuns: true,
            },
            {
              alias: 'unattempted',
              text: 'Unattempted problem',
              acceptsSubmissions: true,
              bestScore: 0,
              maxScore: 100,
              hasRuns: false,
              hasMyRuns: false,
            },
          ],
        },
      },
    );
    const selector = '[data-practice-score-indicator]';
    expect(wrapper.find(selector).exists()).toBe(false);

    await wrapper.setProps({ isPracticeMode: true });

    expect(wrapper.findAll(selector)).toHaveLength(1);
    expect(wrapper.find(selector).attributes('aria-label')).toBe(
      T.arenaContestPracticeScoreTooltip,
    );
  });

  it('Should handle breadcrumbs in course', () => {
    const wrapper = shallowMount(
      arena_NavbarProblems as ComponentOptions<Vue>,
      {
        propsData: {
          activeProblem: null,
          courseAlias: 'curso-prueba',
          courseName: 'Curso de prueba',
          currentAssignment: {
            admin: true,
            alias: 'tarea-prueba',
            assignment_type: 'homework',
            courseAssignments: [],
            description: 'Tarea de prueba',
            director: 'omegaup',
            name: 'Tarea de prueba',
            problems: [],
            problemset_id: 2,
            status: 'ok',
            finish_time: new Date(),
            order: 1,
            start_time: new Date(),
            scoreboard_url: '',
            scoreboard_url_admin: '',
          } as omegaup.Assignment,
          digitsAfterDecimalPoint: 2,
          inAssignment: true,
          problems: [],
        },
        stubs: {
          'b-breadcrumb': {
            template: '<div v-bind="$attrs"><slot /></div>',
          },
          'b-breadcrumb-item': {
            template: '<span><slot /></span>',
          },
        },
      },
    );

    expect(wrapper.text()).toMatch(
      new RegExp(`${T.navCourses}.+?Curso de prueba.+?Tarea de prueba`, 'ms'),
    );
  });

  it('Should handle empty breadcrumbs in contest', async () => {
    const wrapper = shallowMount(
      arena_NavbarProblems as ComponentOptions<Vue>,
      {
        propsData: {
          activeProblem: null,
          contestAlias: 'concurso-prueba',
          courseName: 'Concurso de prueba',
          digitsAfterDecimalPoint: 2,
          inAssignment: false,
          problems: [],
        },
        stubs: {
          'b-breadcrumb': {
            template: '<div v-bind="$attrs"><slot /></div>',
          },
          'b-breadcrumb-item': {
            template: '<span><slot /></span>',
          },
        },
      },
    );

    expect(wrapper.find('div[data-breadcrumbs]').exists()).toBeFalsy();
  });
});

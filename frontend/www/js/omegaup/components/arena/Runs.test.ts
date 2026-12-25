jest.mock('../../../../third_party/js/diff_match_patch.js');
jest.mock('vue-infinite-scroll', () => ({}));

import Vue, { ComponentOptions } from 'vue';
import { mount, shallowMount } from '@vue/test-utils';
import { types } from '../../api_types';

import T from '../../lang';

import arena_Runs, { DisqualificationType } from './Runs.vue';
import common_EmptyState from '../common/EmptyState.vue';
import user_Username from '../user/Username.vue';

describe('Runs.vue', () => {
  it('Should handle empty runs', () => {
    const wrapper = shallowMount(arena_Runs as ComponentOptions<Vue>, {
      propsData: {
        contestAlias: 'admin',
        runs: [],
      },
    });

    expect(wrapper.find('.card-header').text()).toBe(T.latestSubmissionsTitle);
    expect(wrapper.findComponent(common_EmptyState).exists()).toBe(true);
  });

  it('Should handle runs', async () => {
    const expectedDate = '1/1/2020, 12:00:00 AM';
    const wrapper = shallowMount(arena_Runs as ComponentOptions<Vue>, {
      propsData: {
        contestAlias: 'admin',
        runs: [
          {
            alias: 'alias',
            classname: '',
            contest_score: 0,
            country: 'xx',
            guid: '1234',
            language: 'java',
            memory: 1933312,
            penalty: 0,
            run_id: 227,
            runtime: 316,
            score: 0,
            status: 'ready',
            submit_delay: 0,
            time: new Date(expectedDate),
            type: 'normal',
            username: 'username',
            verdict: 'WA',
          },
        ],
        showContest: true,
        showDetails: true,
        showDisqualify: true,
        showPager: true,
        showPoints: false,
        showProblem: true,
        showRejudge: true,
        showUser: true,
        username: null,
      },
    });
    const selectedRun = wrapper.find('td button[data-toggle=popover]');

    expect(selectedRun.attributes('data-content')).toContain(T.verdictWA);
    expect(selectedRun.attributes('data-content')).toContain(T.verdictHelpWA);
  });

  const baseRunData: types.Run = {
    alias: 'alias',
    classname: '',
    contest_score: 0,
    country: 'xx',
    execution: 'EXECUTION_FINISHED',
    language: 'java',
    memory: 1933312,
    output: 'OUTPUT_INCORRECT',
    penalty: 0,
    runtime: 316,
    score: 0,
    status: 'ready',
    status_memory: 'MEMORY_AVAILABLE',
    status_runtime: 'RUNTIME_AVAILABLE',
    submit_delay: 0,
    type: 'normal',
    username: 'username',
    verdict: 'WA',
    guid: '119555',
    time: new Date('1/1/2020, 12:30:00 AM'),
  };

  const runs: types.Run[] = [
    {
      ...baseRunData,
      guid: '122000',
      time: new Date('1/1/2020, 12:20:00 AM'),
    },
    {
      ...baseRunData,
      guid: '121000',
      username: 'other_username',
      time: new Date('1/1/2020, 12:10:00 AM'),
    },
    {
      ...baseRunData,
      guid: '120500',
      time: new Date('1/1/2020, 12:05:00 AM'),
    },
    {
      ...baseRunData,
      guid: '120000',
      username: 'other_username',
      time: new Date('1/1/2020, 12:00:00 AM'),
    },
    {
      ...baseRunData,
      guid: '121500',
      time: new Date('1/1/2020, 12:15:00 AM'),
    },
  ];

  it('Should handle order runs', async () => {
    const wrapper = shallowMount(arena_Runs as ComponentOptions<Vue>, {
      propsData: {
        contestAlias: 'admin',
        runs,
        showContest: true,
        showDetails: true,
        showDisqualify: true,
        showPager: true,
        showPoints: false,
        showProblem: true,
        showRejudge: true,
        showUser: true,
        username: null,
      },
    });
    expect(
      wrapper.findAll('acronym[data-run-guid]').wrappers.map((e) => e.text()),
    ).toEqual(['122000', '121500', '121000', '120500', '120000']);
  });

  it('Should pass the country of the run to the username', () => {
    const wrapper = shallowMount(arena_Runs as ComponentOptions<Vue>, {
      propsData: {
        contestAlias: 'admin',
        runs: [{ ...baseRunData, country: 'MX' }],
        showUser: true,
        username: null,
      },
    });
    expect(wrapper.findComponent(user_Username).props('country')).toBe('MX');
  });

  const filtersMapping: { filter: string; value: string }[] = [
    { filter: 'verdict', value: 'AC' },
    { filter: 'status', value: 'new' },
    { filter: 'language', value: 'py3' },
  ];

  describe.each(filtersMapping)(`A filter:`, (filter) => {
    it(`whose name is ${filter.filter} should have gotten the value ${filter.value}`, async () => {
      const wrapper = shallowMount(arena_Runs as ComponentOptions<Vue>, {
        propsData: {
          contestAlias: 'admin',
          runs,
          showPager: true,
        },
      });
      await wrapper
        .find(`select[data-select-${filter.filter}]`)
        .find(`option[value="${filter.value}"]`)
        .setSelected();

      expect(wrapper.emitted('filter-changed')).toEqual([[filter]]);
    });
  });

  it('Should handle change page control', async () => {
    const wrapper = shallowMount(arena_Runs as ComponentOptions<Vue>, {
      propsData: {
        contestAlias: 'contest',
        runs,
        showPager: true,
        rowCount: 2,
      },
    });

    expect(
      wrapper.find('button[data-button-page-previous]').attributes('disabled'),
    ).toBeTruthy();
    expect(
      wrapper.find('button[data-button-page-next]').attributes('disabled'),
    ).toBeFalsy();
    expect(wrapper.find('.pager-controls').text()).toContain('1');
    await wrapper.find('button[data-button-page-next]').trigger('click');

    expect(wrapper.emitted('filter-changed')).toEqual([
      [{ filter: 'offset', value: '1' }],
    ]);

    expect(
      wrapper.find('button[data-button-page-previous]').attributes('disabled'),
    ).toBeFalsy();
    expect(
      wrapper.find('button[data-button-page-next]').attributes('disabled'),
    ).toBeFalsy();
    expect(wrapper.find('.pager-controls').text()).toContain('2');
  });

  it('Should handle username filter', async () => {
    const wrapper = shallowMount(arena_Runs as ComponentOptions<Vue>, {
      propsData: {
        contestAlias: 'contest',
        runs,
        showPager: true,
        showUser: true,
      },
    });

    await wrapper.setData({
      filterUsername: { key: 'other_username', value: 'other username' },
    });
    expect(wrapper.emitted('filter-changed')).toEqual([
      [{ filter: 'username', value: 'other_username' }],
    ]);
  });

  it('Should handle problem filter', async () => {
    const wrapper = shallowMount(arena_Runs as ComponentOptions<Vue>, {
      propsData: {
        contestAlias: 'contest',
        runs,
        showPager: true,
        showProblem: true,
      },
    });

    await wrapper.setData({
      filterProblem: { key: 'other_problem', value: 'other problem' },
    });
    expect(wrapper.emitted('filter-changed')).toEqual([
      [{ filter: 'problem', value: 'other_problem' }],
    ]);
  });

  it('Should handle the new submission button', async () => {
    const wrapper = shallowMount(arena_Runs as ComponentOptions<Vue>, {
      propsData: {
        problemAlias: 'alias',
        runs,
        showDetails: true,
        isContestFinished: false,
        useNewSubmissionButton: true,
      },
    });

    expect(wrapper.find('tfoot button').text()).toBe(T.wordsNewSubmissions);
  });

  it('Should handle diqualify by guid button for run actions', async () => {
    runs.push({
      ...baseRunData,
      guid: '122600',
      time: new Date('1/3/2020, 12:25:00 AM'),
      type: 'disqualified',
    });
    const wrapper = shallowMount(arena_Runs as ComponentOptions<Vue>, {
      propsData: {
        contestAlias: 'admin',
        problemAlias: 'alias',
        runs,
        showDetails: true,
        showDisqualify: true,
        showRejudge: true,
        isContestFinished: false,
        useNewSubmissionButton: true,
        inContest: true,
      },
    });
    expect(wrapper.find('[data-actions="120000"]').text()).toContain(
      T.arenaRunsActionsDisqualifyByGUID,
    );
    expect(wrapper.find('[data-actions="120000"]').text()).not.toContain(
      T.arenaRunsActionsRequalify,
    );
    await wrapper.find('[data-actions="120000"]').trigger('click');
    await wrapper
      .find('[data-actions-disqualify-by-guid="120000"]')
      .trigger('click');
    expect(wrapper.emitted('disqualify')).toEqual([
      [
        {
          disqualificationType: DisqualificationType.ByGUID,
          run: {
            ...baseRunData,
            guid: '120000',
            username: 'other_username',
            time: new Date('1/1/2020, 12:00:00 AM'),
          },
        },
      ],
    ]);

    expect(wrapper.find('[data-actions="122600"]').text()).not.toContain(
      T.arenaRunsActionsDisqualifyByGUID,
    );
    expect(wrapper.find('[data-actions="122600"]').text()).toContain(
      T.arenaRunsActionsRequalify,
    );
    await wrapper.find('[data-actions="122600"]').trigger('click');
    await wrapper.find('[data-actions-requalify="122600"]').trigger('click');
    expect(wrapper.emitted('requalify')).toEqual([
      [
        {
          ...baseRunData,
          guid: '122600',
          time: new Date('1/3/2020, 12:25:00 AM'),
          type: 'disqualified',
        },
      ],
    ]);
  });

  it('Should handle disqualify in batch buttons for run actions', async () => {
    const wrapper = shallowMount(arena_Runs as ComponentOptions<Vue>, {
      propsData: {
        contestAlias: 'admin',
        problemAlias: 'alias',
        runs,
        showDetails: true,
        showDisqualify: true,
        showRejudge: true,
        isContestFinished: false,
        useNewSubmissionButton: true,
        inContest: true,
      },
    });
    await wrapper
      .find('[data-actions-disqualify-by-user="121500"]')
      .trigger('click');
    expect(wrapper.emitted('disqualify')).toEqual([
      [
        {
          disqualificationType: DisqualificationType.ByUser,
          run: {
            ...baseRunData,
            guid: '121500',
            username: 'username',
            time: new Date('1/1/2020, 12:15:00 AM'),
          },
        },
      ],
    ]);
  });

  it('Should handle filterUsername when username changes', async () => {
    const wrapper = shallowMount(arena_Runs as ComponentOptions<Vue>, {
      propsData: {
        contestAlias: 'admin',
        runs,
        showContest: true,
        showDetails: true,
        showDisqualify: true,
        showPager: true,
        showPoints: false,
        showProblem: true,
        showRejudge: true,
        showUser: true,
        username: null,
      },
    });

    await wrapper.setProps({ username: 'username' });
    expect((wrapper.vm as any).filterUsername?.key).toBe('username');

    await wrapper.setProps({ username: null });
    expect((wrapper.vm as any).filterUsername).toBeFalsy();
  });

  const usernamesToBeFiltered = ['username', 'other_username'];
  describe.each(usernamesToBeFiltered)(`A user:`, (username) => {
    it(`whose username is ${username} should be filtered when they are selected.`, async () => {
      const wrapper = mount(arena_Runs as ComponentOptions<Vue>, {
        propsData: {
          contestAlias: 'admin',
          runs,
          showContest: true,
          showDetails: true,
          showDisqualify: true,
          showPager: true,
          showPoints: false,
          showProblem: true,
          showRejudge: true,
          showUser: true,
          username: null,
        },
      });

      expect(wrapper.findAll('table tbody tr').length).toBe(runs.length);

      await wrapper
        .findAll(`td[data-username="${username}"]`)
        .at(1)
        .find(`a[title="${username}"]`)
        .trigger('click');

      const filteredRuns = runs.filter((run) => run.username == username);

      expect(wrapper.findAll('table tbody tr').length).toBe(
        filteredRuns.length,
      );

      await wrapper.find('[data-remove-all-filters]').trigger('click');

      // Now all runs should appear
      expect(wrapper.findAll('table tbody tr').length).toBe(runs.length);
      expect(wrapper.emitted('filter-changed')).toContainEqual([
        { filter: 'username', value: '' },
      ]);

      await wrapper
        .findAll(`td[data-username="${username}"]`)
        .at(1)
        .find(`a[title="${username}"]`)
        .trigger('click');

      await wrapper.find('[data-remove-filter]').trigger('click');

      // Now all runs should appear
      expect(wrapper.findAll('table tbody tr').length).toBe(runs.length);
      expect((wrapper.vm as any).filterUsername).toBeFalsy();
      expect(wrapper.emitted('filter-changed')).toContainEqual([
        { filter: 'username', value: '' },
      ]);
    });
  });

  it('Should show loading skeleton when loading prop is true', () => {
    const wrapper = shallowMount(arena_Runs as ComponentOptions<Vue>, {
      propsData: {
        contestAlias: 'admin',
        runs,
        loading: true,
        endOfResults: false,
      },
    });

    expect(wrapper.findAll('.loading-line').length).toBe(3);
  });

  it('Should not show loading skeleton when loading prop is false', () => {
    const wrapper = shallowMount(arena_Runs as ComponentOptions<Vue>, {
      propsData: {
        contestAlias: 'admin',
        runs,
        loading: false,
        endOfResults: false,
      },
    });

    expect(wrapper.findAll('.loading-line').length).toBe(0);
  });

  it('Should not show pager when showPager is false', () => {
    const wrapper = shallowMount(arena_Runs as ComponentOptions<Vue>, {
      propsData: {
        contestAlias: 'admin',
        runs,
        showPager: false,
      },
    });

    expect(wrapper.find('.pager-controls').exists()).toBeFalsy();
  });

  it('Should apply run-loading class and spinner icon when run status is not ready', () => {
    const runsWithLoading: types.Run[] = [
      {
        ...runs[0],
        guid: 'loading_run',
        status: 'new',
      },
      ...runs,
    ];
    const wrapper = mount(arena_Runs as ComponentOptions<Vue>, {
      propsData: {
        contestAlias: 'admin',
        runs: runsWithLoading,
      },
    });

    const loadingRows = wrapper.findAll('tbody tr.run-loading');
    expect(loadingRows.length).toBe(1);

    const statusCell = loadingRows.at(0).find('[data-run-status]');
    expect(statusCell.find('span').text()).toBe('new');
    expect(statusCell.find('svg.fa-spinner').exists()).toBe(true);
  });

  it('Should configure actions dropdown to avoid clipping inside table-responsive', () => {
    const wrapper = shallowMount(arena_Runs as ComponentOptions<Vue>, {
      propsData: {
        contestAlias: 'admin',
        problemAlias: 'alias',
        runs: [runs[0]],
        showDetails: true,
        showDisqualify: true,
        showRejudge: true,
      },
    });

    const toggleButton = wrapper.find('[data-runs-actions-button]');
    expect(toggleButton.attributes('data-boundary')).toBe('window');
    const dropdownMenu = wrapper.find('.dropdown-menu');
    expect(dropdownMenu.classes()).toContain('dropdown-menu-right');
    expect(dropdownMenu.classes()).toContain('runs-actions-menu');
  });

  it('Should clear multiple active filters at once without duplicate refreshes', async () => {
    const wrapper = mount(arena_Runs as ComponentOptions<Vue>, {
      propsData: {
        contestAlias: 'admin',
        runs,
        showContest: true,
        showPager: true,
        showProblem: true,
        showUser: true,
      },
    });

    await wrapper
      .find('select[data-select-verdict]')
      .find('option[value="WA"]')
      .setSelected();
    await wrapper
      .find('select[data-select-language]')
      .find('option[value="java"]')
      .setSelected();
    await wrapper
      .find('select[data-select-status]')
      .find('option[value="ready"]')
      .setSelected();
    await wrapper.setData({
      filterUsername: { key: 'other_username', value: 'other_username' },
    });
    await wrapper.find('button[data-button-page-next]').trigger('click');

    expect((wrapper.vm as any).filtersExcludingOffset).toHaveLength(4);
    expect((wrapper.vm as any).filterOffset).toBe(1);
    expect(wrapper.findAll('table tbody tr')).toHaveLength(
      runs.filter((run) => run.username === 'other_username').length,
    );

    const emittedBeforeClear = (wrapper.emitted('filter-changed') ?? []).length;

    await wrapper.find('[data-remove-all-filters]').trigger('click');

    expect((wrapper.vm as any).filterLanguage).toBe('');
    expect((wrapper.vm as any).filterProblem).toBeNull();
    expect((wrapper.vm as any).filterStatus).toBe('');
    expect((wrapper.vm as any).filterUsername).toBeNull();
    expect((wrapper.vm as any).filterVerdict).toBe('');
    expect((wrapper.vm as any).filterContest).toBe('');
    expect((wrapper.vm as any).filterOffset).toBe(0);
    expect((wrapper.vm as any).filters).toEqual([]);
    expect((wrapper.vm as any).filtersExcludingOffset).toEqual([]);
    expect(wrapper.find('[data-remove-all-filters]').exists()).toBe(false);
    expect(wrapper.findAll('table tbody tr')).toHaveLength(runs.length);

    const emittedOnClear = (wrapper.emitted('filter-changed') ?? [])
      .slice(emittedBeforeClear)
      .map((args) => args[0]);

    expect(emittedOnClear).toHaveLength(5);
    expect(emittedOnClear).toEqual(
      expect.arrayContaining([
        { filter: 'language', value: '' },
        { filter: 'status', value: '' },
        { filter: 'username', value: '' },
        { filter: 'verdict', value: '' },
        { filter: 'offset', value: '0' },
      ]),
    );
  });
});

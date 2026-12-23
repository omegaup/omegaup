import { shallowMount } from '@vue/test-utils';

import T from '../../lang';
import common_EmptyState from '../common/EmptyState.vue';

import contest_Mine from './Mine.vue';

describe('Mine.vue', () => {
  it('Should handle empty list of contests', async () => {
    const wrapper = shallowMount(contest_Mine, {
      propsData: {
        contests: [],
        privateContestsAlert: false,
      },
    });

    expect(wrapper.text()).toContain(T.wordsMyContests);
    expect(wrapper.findComponent(common_EmptyState).exists()).toBe(true);
    expect(wrapper.find('table').exists()).toBe(false);
    expect(wrapper.find('.card-header').exists()).toBe(true);
    expect(wrapper.find('select').exists()).toBe(true);
    expect(wrapper.findAll('input[type="checkbox"]').length).toBeGreaterThan(0);
  });

  it('Should render controls and table when contests exist', async () => {
    const wrapper = shallowMount(contest_Mine, {
      propsData: {
        contests: [
          {
            admission_mode: 'public',
            alias: 'test-contest',
            contest_id: 1,
            contestants: 0,
            description: 'Test contest description',
            finish_time: new Date('2026-01-02T00:00:00Z'),
            last_updated: new Date('2026-01-01T00:00:00Z'),
            organizer: 'omegaup',
            original_finish_time: new Date('2026-01-02T00:00:00Z'),
            participating: false,
            problemset_id: 1,
            recommended: false,
            start_time: new Date('2026-01-01T00:00:00Z'),
            title: 'Test Contest',
          },
        ],
        privateContestsAlert: false,
      },
    });

    expect(wrapper.text()).toContain(T.wordsMyContests);
    expect(wrapper.findComponent(common_EmptyState).exists()).toBe(false);
    expect(wrapper.find('table').exists()).toBe(true);
    expect(wrapper.find('.card-header').exists()).toBe(true);
    expect(wrapper.find('select').exists()).toBe(true);
    expect(wrapper.findAll('input[type="checkbox"]').length).toBeGreaterThan(0);
  });
});

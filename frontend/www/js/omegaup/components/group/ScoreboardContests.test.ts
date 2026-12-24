import { mount, shallowMount } from '@vue/test-utils';
import T from '../../lang';

import { types } from '../../api_types';

import group_ScoreboardContests from './ScoreboardContests.vue';

describe('ScoreboardContests.vue', () => {
  it('Should handle empty scoreboard contest view', () => {
    const wrapper = shallowMount(group_ScoreboardContests, {
      propsData: {
        scoreboard: 'Hello',
        availableContests: [] as types.ContestListItem[],
        contests: [] as types.ScoreboardContest[],
      },
    });

    expect(wrapper.find('tbody').text()).toBeFalsy();
  });

  it('Should handle scoreboard contest view with one contest', () => {
    const wrapper = shallowMount(group_ScoreboardContests, {
      propsData: {
        scoreboard: 'Hello',
        availableContests: [] as types.ContestListItem[],
        contests: [
          {
            title: 'Hello omegaUp',
            alias: 'omegaUp',
            only_ac: true,
            weight: 2,
          },
        ] as types.ScoreboardContest[],
      },
    });

    expect(wrapper.find('tbody tr td[data-contest-alias]').text()).toBe(
      'Hello omegaUp',
    );
    expect(wrapper.find('tbody tr td[data-contest-only-ac').text()).toBe(
      T.wordsYes,
    );
    expect(wrapper.find('tbody tr td[data-contest-weight]').text()).toBe('2');
  });

  it('Should reset Only count ACs radio selection when reset() is called', async () => {
    const wrapper = mount(group_ScoreboardContests, {
      propsData: {
        scoreboard: 'Hello',
        availableContests: [] as types.ContestListItem[],
        contests: [] as types.ScoreboardContest[],
      },
    });

    const radios = wrapper.findAll('input[type="radio"]');
    await radios.at(0).setChecked();
    expect((radios.at(0).element as HTMLInputElement).checked).toBe(true);
    expect((radios.at(1).element as HTMLInputElement).checked).toBe(false);

    (wrapper.vm as unknown as { reset: () => void }).reset();
    await wrapper.vm.$nextTick();

    expect((radios.at(0).element as HTMLInputElement).checked).toBe(false);
    expect((radios.at(1).element as HTMLInputElement).checked).toBe(true);
  });
});

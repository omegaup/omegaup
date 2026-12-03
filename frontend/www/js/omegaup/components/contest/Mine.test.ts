import { shallowMount } from '@vue/test-utils';
import Vue from 'vue';
import type { ComponentOptions } from 'vue';

import T from '../../lang';

import contest_Mine from './Mine.vue';

describe('Mine.vue', () => {
  it('Should handle empty list of contests', async () => {
    const wrapper = shallowMount(contest_Mine as ComponentOptions<Vue>, {
      propsData: {
        contests: [],
        privateContestsAlert: false,
      },
    });

    expect(wrapper.text()).toContain(T.wordsMyContests);
  });
});

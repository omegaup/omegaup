import { shallowMount } from '@vue/test-utils';
import Vue from 'vue';
import type { ComponentOptions } from 'vue';

import T from '../../lang';

import contest_Groups from './Groups.vue';

describe('Groups.vue', () => {
  it('Should handle empty groups', async () => {
    const wrapper = shallowMount(contest_Groups as ComponentOptions<Vue>, {
      propsData: {
        groups: [],
      },
    });

    expect(wrapper.text()).toContain(T.wordsGroup);
  });
});

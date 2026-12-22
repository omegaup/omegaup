import { shallowMount } from '@vue/test-utils';
import Vue from 'vue';
import type { ComponentOptions } from 'vue';

import DatePicker from './DatePicker.vue';

describe('DatePicker.vue', () => {
  it('uses local calendar dates for both bounds when UTC is a day behind', () => {
    // Simulate 00:30 IST without changing the test runner's time zone.
    const min = new Date('2026-06-10T00:30:00+05:30');
    const max = new Date('2026-06-20T00:30:00+05:30');
    jest.spyOn(min, 'getDate').mockReturnValue(10);
    jest.spyOn(max, 'getDate').mockReturnValue(20);

    const wrapper = shallowMount(DatePicker as ComponentOptions<Vue>, {
      propsData: { value: min, min, max },
    });

    expect(wrapper.attributes('min')).toBe('2026-06-10');
    expect(wrapper.attributes('max')).toBe('2026-06-20');
  });
});

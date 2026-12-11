import { shallowMount } from '@vue/test-utils';
import Vue, { ComponentOptions } from 'vue';
import common_GraderBadge from './GraderBadge.vue';

describe('GraderBadge.vue', () => {
  it('Should show ellipsis when queueLength is -1 and no error', () => {
    const wrapper = shallowMount(common_GraderBadge as ComponentOptions<Vue>, {
      propsData: {
        queueLength: -1,
        error: false,
      },
    });

    expect(wrapper.text()).toBe('…');
    expect(wrapper.classes()).not.toContain('grader-ok');
    expect(wrapper.classes()).not.toContain('grader-warning');
    expect(wrapper.classes()).not.toContain('grader-error');
  });

  it('Should show grader-ok when queueLength is below 5', () => {
    const wrapper = shallowMount(common_GraderBadge as ComponentOptions<Vue>, {
      propsData: {
        queueLength: 2,
        error: false,
      },
    });

    expect(wrapper.text()).toBe('2');
    expect(wrapper.classes()).toContain('grader-ok');
  });

  it('Should show grader-warning when queueLength is 5 or more', () => {
    const wrapper = shallowMount(common_GraderBadge as ComponentOptions<Vue>, {
      propsData: {
        queueLength: 5,
        error: false,
      },
    });

    expect(wrapper.text()).toBe('5');
    expect(wrapper.classes()).toContain('grader-warning');
  });

  it('Should show ? and grader-error when error is true', () => {
    const wrapper = shallowMount(common_GraderBadge as ComponentOptions<Vue>, {
      propsData: {
        queueLength: 0,
        error: true,
      },
    });

    expect(wrapper.text()).toBe('?');
    expect(wrapper.classes()).toContain('grader-error');
  });
});

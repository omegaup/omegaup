import { shallowMount } from '@vue/test-utils';
import Vue, { ComponentOptions } from 'vue';
import T from '../../lang';
import common_GraderStatus from './GraderStatus.vue';

describe('GraderStatus.vue', () => {
  it('Should display grader metrics when status is ok', () => {
    const wrapper = shallowMount(common_GraderStatus as ComponentOptions<Vue>, {
      propsData: {
        status: 'ok',
        error: null,
        graderInfo: {
          broadcaster_sockets: 12,
          embedded_runner: true,
          queue: {
            run_queue_length: 1,
            runner_queue_length: 0,
            runners: ['runner-1'],
            running: [],
          },
          status: 'ok',
        },
      },
    });

    expect(wrapper.find('.grader-submissions-link').text()).toBe(
      T.latestSubmissionsTitle,
    );
    expect(wrapper.find('.grader-status').text()).toBe('Grader OK');
    expect(wrapper.find('.grader-broadcaster-sockets').text()).toContain('12');
    expect(wrapper.find('.grader-embedded-runner').text()).toContain('true');
    expect(wrapper.find('.grader-queues pre').text()).toContain('runner-1');
  });

  it('Should display error details when status is down', () => {
    const wrapper = shallowMount(common_GraderStatus as ComponentOptions<Vue>, {
      propsData: {
        status: 'down',
        error: 'Connection refused',
        graderInfo: null,
      },
    });

    expect(wrapper.find('.grader-status').text()).toBe('Grader DOWN');
    expect(wrapper.find('.grader-broadcaster-sockets pre').text()).toBe(
      'Connection refused',
    );
    expect(wrapper.find('.grader-queues').exists()).toBe(false);
  });
});

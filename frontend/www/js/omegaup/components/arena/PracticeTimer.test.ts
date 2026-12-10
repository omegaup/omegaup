import { mount } from '@vue/test-utils';

import arena_PracticeTimer from './PracticeTimer.vue';

describe('PracticeTimer.vue', () => {
  const mountTimer = (problemAlias = 'problemA', isActive = true) =>
    mount(arena_PracticeTimer, {
      propsData: {
        contestAlias: 'contestA',
        problemAlias,
        isActive,
      },
    });

  beforeEach(() => {
    localStorage.clear();
    jest.useFakeTimers('modern');
  });

  afterEach(() => {
    jest.useRealTimers();
    localStorage.clear();
  });

  it('Should render the practice timer with only timing controls', () => {
    const wrapper = mountTimer();

    expect(wrapper.find('[data-practice-timer]').exists()).toBe(true);
    expect(wrapper.find('.practice-timer__display').exists()).toBe(true);
    expect(wrapper.find('.practice-timer__toggle').exists()).toBe(true);
    expect(wrapper.find('.practice-timer__reset').exists()).toBe(true);
    expect(wrapper.find('.practice-timer__minimize').exists()).toBe(false);
    expect(wrapper.find('.practice-timer__restore').exists()).toBe(false);

    wrapper.destroy();
  });

  it('Should start automatically and support pause and resume', async () => {
    const wrapper = mountTimer();

    expect(wrapper.find('.practice-timer__display').text()).toBe('00:00:00');

    jest.advanceTimersByTime(3000);

    await wrapper.vm.$nextTick();

    expect(wrapper.find('.practice-timer__display').text()).toBe('00:00:03');

    await wrapper.find('.practice-timer__toggle').trigger('click');

    jest.advanceTimersByTime(2000);

    expect(wrapper.find('.practice-timer__display').text()).toBe('00:00:03');

    expect(
      JSON.parse(
        localStorage.getItem('arena:practice-timer:contestA:problemA') || '{}',
      ).isPaused,
    ).toBe(true);

    await wrapper.find('.practice-timer__toggle').trigger('click');

    jest.advanceTimersByTime(2000);

    await wrapper.vm.$nextTick();

    expect(wrapper.find('.practice-timer__display').text()).toBe('00:00:05');

    wrapper.destroy();
  });

  it('Should preserve independent elapsed times for different problems', async () => {
    const firstProblem = mountTimer('problemA');

    jest.advanceTimersByTime(2000);

    firstProblem.destroy();

    const secondProblem = mountTimer('problemB');

    expect(secondProblem.find('.practice-timer__display').text()).toBe(
      '00:00:00',
    );

    secondProblem.destroy();

    const restoredProblem = mountTimer('problemA');

    await restoredProblem.vm.$nextTick();

    expect(restoredProblem.find('.practice-timer__display').text()).toBe(
      '00:00:02',
    );

    restoredProblem.destroy();
  });

  it('Should preserve manually paused state after remounting', async () => {
    const wrapper = mountTimer();

    jest.advanceTimersByTime(2000);

    await wrapper.find('.practice-timer__toggle').trigger('click');

    wrapper.destroy();

    const restored = mountTimer();

    await restored.vm.$nextTick();

    expect(
      JSON.parse(
        localStorage.getItem('arena:practice-timer:contestA:problemA') || '{}',
      ).isPaused,
    ).toBe(true);

    jest.advanceTimersByTime(3000);

    expect(restored.find('.practice-timer__display').text()).toBe('00:00:02');

    restored.destroy();
  });

  it('Should reset the timer without changing its running state', async () => {
    const wrapper = mountTimer();

    jest.advanceTimersByTime(3000);
    await wrapper.vm.$nextTick();

    await wrapper.find('.practice-timer__reset').trigger('click');

    expect(wrapper.find('.practice-timer__display').text()).toBe('00:00:00');

    expect(
      JSON.parse(
        localStorage.getItem('arena:practice-timer:contestA:problemA') || '{}',
      ),
    ).toEqual({
      elapsedMs: 0,
      isPaused: false,
    });

    jest.advanceTimersByTime(2000);
    await wrapper.vm.$nextTick();

    expect(wrapper.find('.practice-timer__display').text()).toBe('00:00:02');

    await wrapper.find('.practice-timer__toggle').trigger('click');
    await wrapper.find('.practice-timer__reset').trigger('click');

    expect(wrapper.find('.practice-timer__display').text()).toBe('00:00:00');

    expect(
      JSON.parse(
        localStorage.getItem('arena:practice-timer:contestA:problemA') || '{}',
      ),
    ).toEqual({
      elapsedMs: 0,
      isPaused: true,
    });

    jest.advanceTimersByTime(2000);
    await wrapper.vm.$nextTick();

    expect(wrapper.find('.practice-timer__display').text()).toBe('00:00:00');

    wrapper.destroy();
  });

  it('Should pause while the problems tab is inactive', async () => {
    const wrapper = mountTimer('problemA', false);

    jest.advanceTimersByTime(3000);
    await wrapper.vm.$nextTick();

    expect(wrapper.find('.practice-timer__display').text()).toBe('00:00:00');

    await wrapper.setProps({ isActive: true });

    jest.advanceTimersByTime(2000);
    await wrapper.vm.$nextTick();

    expect(wrapper.find('.practice-timer__display').text()).toBe('00:00:02');

    await wrapper.setProps({ isActive: false });

    jest.advanceTimersByTime(3000);
    await wrapper.vm.$nextTick();

    expect(wrapper.find('.practice-timer__display').text()).toBe('00:00:02');

    await wrapper.setProps({ isActive: true });

    jest.advanceTimersByTime(2000);
    await wrapper.vm.$nextTick();

    expect(wrapper.find('.practice-timer__display').text()).toBe('00:00:04');

    wrapper.destroy();
  });
});

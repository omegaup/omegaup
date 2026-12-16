import { shallowMount, Wrapper } from '@vue/test-utils';

import T from '../../lang';
import AuthTabs, { AvailableTabs } from './AuthTabs.vue';

describe('AuthTabs.vue', () => {
  let wrapper: Wrapper<AuthTabs>;
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    wrapper = shallowMount(AuthTabs, { attachTo: container });
  });

  afterEach(() => {
    wrapper.destroy();
    container.remove();
  });

  it('labels the tab list and links the translated tabs to their panels', () => {
    const tablist = wrapper.find('[role="tablist"]');
    const loginTab = tablist.find('#tab-login[role="tab"]');
    const signupTab = tablist.find('#tab-signup[role="tab"]');

    expect(tablist.attributes('aria-label')).toBe(T.loginNative);
    expect(loginTab.text()).toBe(T.omegaupTitleLogin);
    expect(loginTab.attributes('aria-controls')).toBe('tabpanel-login');
    expect(signupTab.text()).toBe(T.loginSignUp);
    expect(signupTab.attributes('aria-controls')).toBe('tabpanel-signup');
  });

  it('puts only the selected tab in the tab order', async () => {
    const loginTab = wrapper.find('#tab-login');
    const signupTab = wrapper.find('#tab-signup');

    expect(loginTab.attributes('aria-selected')).toBe('true');
    expect(loginTab.attributes('tabindex')).toBe('0');
    expect(signupTab.attributes('aria-selected')).toBe('false');
    expect(signupTab.attributes('tabindex')).toBe('-1');

    await wrapper.setProps({ activeTab: AvailableTabs.Signup });

    expect(loginTab.attributes('aria-selected')).toBe('false');
    expect(loginTab.attributes('tabindex')).toBe('-1');
    expect(signupTab.attributes('aria-selected')).toBe('true');
    expect(signupTab.attributes('tabindex')).toBe('0');
  });

  it('emits the selected tab when clicked', async () => {
    await wrapper.find('#tab-signup').trigger('click');
    await wrapper.find('#tab-login').trigger('click');

    expect(wrapper.emitted('change-tab')).toEqual([
      [AvailableTabs.Signup],
      [AvailableTabs.Login],
    ]);
  });

  it.each(['ArrowLeft', 'ArrowRight'])(
    'moves focus and wraps around with %s',
    async (key) => {
      const loginTab = wrapper.find('#tab-login');
      const signupTab = wrapper.find('#tab-signup');

      await loginTab.trigger('keydown', { key });
      expect(signupTab.element).toHaveFocus();

      await wrapper.setProps({ activeTab: AvailableTabs.Signup });
      await signupTab.trigger('keydown', { key });
      expect(loginTab.element).toHaveFocus();

      expect(wrapper.emitted('change-tab')).toEqual([
        [AvailableTabs.Signup],
        [AvailableTabs.Login],
      ]);
    },
  );

  it('moves focus to the last tab with End and to the first tab with Home', async () => {
    const loginTab = wrapper.find('#tab-login');
    const signupTab = wrapper.find('#tab-signup');

    await loginTab.trigger('keydown', { key: 'End' });
    expect(signupTab.element).toHaveFocus();

    await wrapper.setProps({ activeTab: AvailableTabs.Signup });
    await signupTab.trigger('keydown', { key: 'Home' });
    expect(loginTab.element).toHaveFocus();

    expect(wrapper.emitted('change-tab')).toEqual([
      [AvailableTabs.Signup],
      [AvailableTabs.Login],
    ]);
  });
});

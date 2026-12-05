jest.mock('intro.js', () => {
  const startMock = jest.fn();
  const setOptionsMock = jest.fn().mockReturnValue({ start: startMock });
  const introJsMock = jest.fn().mockReturnValue({
    setOptions: setOptionsMock,
    start: startMock,
  });
  return { __esModule: true, default: introJsMock };
});

import { shallowMount, Wrapper } from '@vue/test-utils';

import T from '../../lang';
import SignupV2 from './SignupV2.vue';

describe('SignupV2.vue', () => {
  function createWrapper(
    propsData: Record<string, unknown> = {},
  ): Wrapper<SignupV2> {
    return shallowMount(SignupV2, {
      propsData: {
        githubClientId: 'dummy-github-id',
        githubState: 'dummy-state',
        googleClientId: 'dummy-google-id',
        validateRecaptcha: false,
        activeTab: 'signup',
        ...propsData,
      },
      mocks: {
        $cookies: {
          set: jest.fn(),
          get: jest.fn().mockReturnValue('true'),
          remove: jest.fn(),
        },
      },
    });
  }

  // ─── Rendering ───────────────────────────────────────────────────────

  it('renders all required signup form fields', () => {
    const wrapper = createWrapper();

    expect(wrapper.find('[data-signup-username]').exists()).toBe(true);
    expect(wrapper.find('[data-signup-email]').exists()).toBe(true);
    expect(wrapper.find('[data-signup-password]').exists()).toBe(true);
    expect(wrapper.find('[data-signup-repeat-password]').exists()).toBe(true);
    expect(wrapper.find('[data-signup-password-confirm]').exists()).toBe(true);
    expect(wrapper.find('[data-signup-submit]').exists()).toBe(true);
    expect(wrapper.find('[data-signup-accept-policies]').exists()).toBe(true);
    expect(wrapper.find('[data-signup-accept-privacy]').exists()).toBe(true);
    expect(wrapper.find('[data-signup-accept-conduct]').exists()).toBe(true);
    expect(wrapper.find('[data-signup-accept-terms]').exists()).toBe(true);
  });

  it('renders the cropped SVG brand logo and omits left-side subtext', () => {
    const wrapper = createWrapper();
    const logo = wrapper.find('svg.brand-logo');
    expect(logo.exists()).toBe(true);
    expect(logo.attributes('viewBox')).toBe('64 313 680 178');
    expect(logo.attributes('aria-label')).toBe('omegaUp');
    expect(wrapper.find('.signup-subtext').exists()).toBe(false);
  });

  it('renders the left pane headline from T.loginMotivationalHeadline', () => {
    const wrapper = createWrapper();
    expect(wrapper.text()).toContain(T.loginMotivationalHeadline);
  });

  it('renders the signup card title from T', () => {
    const wrapper = createWrapper();
    expect(wrapper.find('.signup-title').text()).toContain(T.signupV2Header);
  });

  it('renders two tabs: login and signup', () => {
    const wrapper = createWrapper();
    const tabs = wrapper.findAll('button.auth-tab');
    expect(tabs.length).toBe(2);
  });

  it('marks the signup tab as active when activeTab is signup', () => {
    const wrapper = createWrapper({ activeTab: 'signup' });
    const tabs = wrapper.findAll('button.auth-tab');
    const loginTab = tabs.at(0);
    const signupTab = tabs.at(1);
    expect(loginTab.classes()).not.toContain('active');
    expect(loginTab.attributes('aria-selected')).toBe('false');
    expect(signupTab.classes()).toContain('active');
    expect(signupTab.attributes('aria-selected')).toBe('true');
  });

  it('marks the login tab as active when activeTab is login', () => {
    const wrapper = createWrapper({ activeTab: 'login' });
    const tabs = wrapper.findAll('button.auth-tab');
    const loginTab = tabs.at(0);
    const signupTab = tabs.at(1);
    expect(loginTab.classes()).toContain('active');
    expect(loginTab.attributes('aria-selected')).toBe('true');
    expect(signupTab.classes()).not.toContain('active');
    expect(signupTab.attributes('aria-selected')).toBe('false');
  });

  // ─── Panel Visibility ────────────────────────────────────────────────

  it('shows only the signup panel when activeTab is signup', () => {
    const wrapper = createWrapper({ activeTab: 'signup' });
    const signupPanel = wrapper.find('#signup-tabpanel-signup');
    const loginPanel = wrapper.find('#signup-tabpanel-login');

    expect(signupPanel.exists()).toBe(true);
    expect(signupPanel.attributes('hidden')).toBeUndefined();
    expect(signupPanel.element).toBeVisible();

    expect(loginPanel.exists()).toBe(true);
    expect(loginPanel.attributes('hidden')).toBe('hidden');
    expect(loginPanel.element).not.toBeVisible();
  });

  it('shows only the login panel when activeTab is login', () => {
    const wrapper = createWrapper({ activeTab: 'login' });
    const signupPanel = wrapper.find('#signup-tabpanel-signup');
    const loginPanel = wrapper.find('#signup-tabpanel-login');

    expect(signupPanel.exists()).toBe(true);
    expect(signupPanel.attributes('hidden')).toBe('hidden');
    expect(signupPanel.element).not.toBeVisible();

    expect(loginPanel.exists()).toBe(true);
    expect(loginPanel.attributes('hidden')).toBeUndefined();
    expect(loginPanel.element).toBeVisible();
  });

  // ─── Events ──────────────────────────────────────────────────────────

  it('emits change-tab with login when login tab is clicked', async () => {
    const wrapper = createWrapper({ activeTab: 'signup' });
    const tabs = wrapper.findAll('button.auth-tab');
    await tabs.at(0).trigger('click');

    expect(wrapper.emitted('change-tab')).toEqual([['login']]);
  });

  it('emits change-tab with signup when signup tab is clicked', async () => {
    const wrapper = createWrapper({ activeTab: 'login' });
    const tabs = wrapper.findAll('button.auth-tab');
    await tabs.at(1).trigger('click');

    expect(wrapper.emitted('change-tab')).toEqual([['signup']]);
  });

  it('emits register-and-login with correct payload on form submit', async () => {
    const wrapper = createWrapper();

    wrapper.vm.username = 'newuser';
    wrapper.vm.email = 'newuser@example.com';
    wrapper.vm.password = 'password123';
    wrapper.vm.passwordConfirmation = 'password123';
    wrapper.vm.privacyPolicyAccepted = true;
    wrapper.vm.codeOfConductAccepted = true;

    await wrapper.find('form.signup-form').trigger('submit');

    expect(wrapper.emitted('register-and-login')).toEqual([
      [
        {
          username: 'newuser',
          email: 'newuser@example.com',
          password: 'password123',
          passwordConfirmation: 'password123',
          recaptchaResponse: '',
          termsAndPolicies: true,
        },
      ],
    ]);
  });

  it('supports keyboard left/right navigation on tablist', async () => {
    const wrapper = createWrapper();
    const tablist = wrapper.find('[role="tablist"]');

    await tablist.trigger('keydown.left');
    expect(wrapper.emitted('change-tab')).toEqual([['login']]);

    await tablist.trigger('keydown.right');
    expect(wrapper.emitted('change-tab')).toEqual([['login'], ['signup']]);
  });

  // ─── Accessibility ───────────────────────────────────────────────────

  it('tablist has role="tablist" and tabs link to matching panels via ARIA', () => {
    const wrapper = createWrapper();
    expect(wrapper.find('[role="tablist"]').exists()).toBe(true);

    const tabs = wrapper.findAll('[role="tab"]');
    expect(tabs.length).toBe(2);
    expect(tabs.at(0).attributes('aria-controls')).toBe(
      'signup-tabpanel-login',
    );
    expect(tabs.at(1).attributes('aria-controls')).toBe(
      'signup-tabpanel-signup',
    );

    const loginPanel = wrapper.find('#signup-tabpanel-login');
    const signupPanel = wrapper.find('#signup-tabpanel-signup');
    expect(loginPanel.attributes('role')).toBe('tabpanel');
    expect(loginPanel.attributes('aria-labelledby')).toBe('signup-tab-login');
    expect(signupPanel.attributes('role')).toBe('tabpanel');
    expect(signupPanel.attributes('aria-labelledby')).toBe('signup-tab-signup');
  });

  it('sets tabindex 0 on active tab and -1 on inactive tab', () => {
    const signupWrapper = createWrapper({ activeTab: 'signup' });
    const signupTabs = signupWrapper.findAll('button.auth-tab');
    expect(signupTabs.at(0).attributes('tabindex')).toBe('-1');
    expect(signupTabs.at(1).attributes('tabindex')).toBe('0');

    const loginWrapper = createWrapper({ activeTab: 'login' });
    const loginTabs = loginWrapper.findAll('button.auth-tab');
    expect(loginTabs.at(0).attributes('tabindex')).toBe('0');
    expect(loginTabs.at(1).attributes('tabindex')).toBe('-1');
  });

  // ─── GitHub / Social Buttons ─────────────────────────────────────────

  it('GitHub button is disabled when githubClientId is empty', () => {
    const wrapper = createWrapper({ githubClientId: '' });
    const githubBtn = wrapper.find('[data-signup-github]');
    expect(githubBtn.exists()).toBe(true);
    expect(githubBtn.attributes('disabled')).toBe('disabled');
  });

  it('GitHub button is enabled when githubClientId is present', () => {
    const wrapper = createWrapper({ githubClientId: 'dummy-id' });
    const githubBtn = wrapper.find('[data-signup-github]');
    expect(githubBtn.exists()).toBe(true);
    expect(githubBtn.attributes('disabled')).toBeUndefined();
  });

  // ─── termsAndPolicies computed ───────────────────────────────────────

  it('termsAndPolicies is false when neither checkbox is checked', () => {
    const wrapper = createWrapper();
    wrapper.vm.privacyPolicyAccepted = false;
    wrapper.vm.codeOfConductAccepted = false;
    expect(wrapper.vm.termsAndPolicies).toBe(false);
  });

  it('termsAndPolicies is true when both checkboxes are checked', () => {
    const wrapper = createWrapper();
    wrapper.vm.privacyPolicyAccepted = true;
    wrapper.vm.codeOfConductAccepted = true;
    expect(wrapper.vm.termsAndPolicies).toBe(true);
  });

  // ─── Current Year ────────────────────────────────────────────────────

  it('currentYear is initialized to the current year', () => {
    const wrapper = createWrapper();
    const year = new Date().getFullYear();
    expect(wrapper.vm.currentYear).toBe(year);
    expect(wrapper.vm.currentYear).toBe(year);
  });
});

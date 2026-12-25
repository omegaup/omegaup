import { shallowMount } from '@vue/test-utils';

import T from '../../lang';
import AuthBrandingPane from './AuthBrandingPane.vue';

describe('AuthBrandingPane.vue', () => {
  it('exposes the omegaUp logo as an accessible image', () => {
    const wrapper = shallowMount(AuthBrandingPane);

    expect(wrapper.find('svg[role="img"]').attributes('aria-label')).toBe(
      'omegaUp',
    );
  });

  it('shows the translated headline and copyright for the current year', () => {
    const wrapper = shallowMount(AuthBrandingPane);

    expect(wrapper.find('h2').text()).toBe(T.loginMotivationalHeadline);
    expect(wrapper.text()).toContain(
      `${T.loginFooterCopyright} © ${new Date().getFullYear()}`,
    );
  });
});

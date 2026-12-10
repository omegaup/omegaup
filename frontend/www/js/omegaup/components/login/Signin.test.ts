import { shallowMount } from '@vue/test-utils';
import Vue from 'vue';
import type { ComponentOptions } from 'vue';

import login_Signin, { AvailableTabs } from './Signin.vue';

const Signin = login_Signin as ComponentOptions<Vue>;

describe('Signin.vue', () => {
  const propsData = {
    validateRecaptcha: false,
  };

  afterEach(() => {
    window.location.hash = '';
  });

  it('Should start on the tab given by initialActiveTab and follow later changes', async () => {
    const wrapper = shallowMount(Signin, {
      propsData: { ...propsData, initialActiveTab: AvailableTabs.Signup },
    });

    const loginLink = wrapper.find(`a[href="#${AvailableTabs.Login}"]`);
    const signupLink = wrapper.find(`a[href="#${AvailableTabs.Signup}"]`);
    expect(signupLink.classes()).toContain('active');
    expect(loginLink.classes()).not.toContain('active');
    expect(wrapper.findComponent({ name: 'Signup' }).props('activeTab')).toBe(
      AvailableTabs.Signup,
    );

    await wrapper.setProps({ initialActiveTab: AvailableTabs.Login });

    expect(loginLink.classes()).toContain('active');
    expect(signupLink.classes()).not.toContain('active');
    expect(wrapper.findComponent({ name: 'Login' }).props('activeTab')).toBe(
      AvailableTabs.Login,
    );
    expect(wrapper.findComponent({ name: 'Signup' }).props('activeTab')).toBe(
      AvailableTabs.Login,
    );
  });

  it('Should switch tabs and update the hash when a tab is clicked', async () => {
    const wrapper = shallowMount(Signin, { propsData });

    const loginLink = wrapper.find(`a[href="#${AvailableTabs.Login}"]`);
    const signupLink = wrapper.find(`a[href="#${AvailableTabs.Signup}"]`);
    expect(loginLink.classes()).toContain('active');

    await signupLink.trigger('click');

    expect(signupLink.classes()).toContain('active');
    expect(loginLink.classes()).not.toContain('active');
    expect(window.location.hash).toBe(`#${AvailableTabs.Signup}`);
  });
});

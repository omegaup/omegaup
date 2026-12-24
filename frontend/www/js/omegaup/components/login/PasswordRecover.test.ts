import { shallowMount } from '@vue/test-utils';
import Vue from 'vue';
import type { ComponentOptions } from 'vue';
import T from '../../lang';

import login_PasswordRecover from './PasswordRecover.vue';

const PasswordRecover = login_PasswordRecover as ComponentOptions<Vue>;

describe('PasswordRecover.vue', () => {
  it('Should render the recover form with required email input', () => {
    const wrapper = shallowMount(PasswordRecover);
    const emailInput = wrapper.find('input[name="email"]');

    expect(wrapper.text()).toContain(T.passwordResetRequestTitle);
    expect(emailInput.exists()).toBe(true);
    expect(emailInput.attributes('type')).toBe('email');
    expect(emailInput.attributes('required')).toBeDefined();
    expect(wrapper.find('button').attributes('type')).toBe('submit');
  });

  it('Should emit forgot-password with the trimmed typed email', async () => {
    const wrapper = shallowMount(PasswordRecover);

    await wrapper.find('input[name="email"]').setValue('  user@omegaup.com  ');
    await wrapper.find('form').trigger('submit');

    expect(wrapper.emitted('forgot-password')).toEqual([['user@omegaup.com']]);
  });

  it('Should not emit forgot-password when email is empty or whitespace', async () => {
    const wrapper = shallowMount(PasswordRecover);

    await wrapper.find('form').trigger('submit');
    expect(wrapper.emitted('forgot-password')).toBeUndefined();

    await wrapper.find('input[name="email"]').setValue('   ');
    await wrapper.find('form').trigger('submit');
    expect(wrapper.emitted('forgot-password')).toBeUndefined();
  });

  it('Should not emit forgot-password when email is invalid', async () => {
    const wrapper = shallowMount(PasswordRecover);

    await wrapper.find('input[name="email"]').setValue('not-an-email');
    await wrapper.find('form').trigger('submit');

    expect(wrapper.emitted('forgot-password')).toBeUndefined();
  });
});

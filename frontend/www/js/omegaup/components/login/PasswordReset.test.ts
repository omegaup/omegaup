import { mount } from '@vue/test-utils';
import Vue from 'vue';
import type { ComponentOptions } from 'vue';
import T from '../../lang';
import login_PasswordReset from './PasswordReset.vue';

const PasswordReset = login_PasswordReset as ComponentOptions<Vue>;

describe('PasswordReset', () => {
  it('leaves an empty confirmation neutral, including after clearing it', async () => {
    const wrapper = mount(PasswordReset);
    const confirmation = wrapper.get('input[name="password_confirmation"]');
    await wrapper.get('input[name="password"]').setValue('example');
    expect(wrapper.get('[role="status"]').text()).toBe('');
    await confirmation.setValue('example');
    await confirmation.setValue('');
    expect(wrapper.get('[role="status"]').text()).toBe('');
    expect(confirmation.classes()).not.toContain('is-valid');
    expect(confirmation.classes()).not.toContain('is-invalid');
  });

  it('shows a match when the confirmation equals the password', async () => {
    const wrapper = mount(PasswordReset);
    const confirmation = wrapper.get('input[name="password_confirmation"]');
    await wrapper.get('input[name="password"]').setValue('example');
    await confirmation.setValue('example');
    expect(wrapper.get('[role="status"]').text()).toBe(
      T.passwordResetPasswordsMatch,
    );
    expect(confirmation.classes()).toContain('is-valid');
    expect(confirmation.attributes('aria-invalid')).toBe('false');
  });

  it('updates the mismatch when the original password changes', async () => {
    const wrapper = mount(PasswordReset);
    const password = wrapper.get('input[name="password"]');
    const confirmation = wrapper.get('input[name="password_confirmation"]');
    await confirmation.setValue('example');
    expect(wrapper.get('[role="status"]').text()).toBe(T.passwordMismatch);
    await password.setValue('example');
    expect(confirmation.classes()).toContain('is-valid');
    await password.setValue('Example');
    expect(wrapper.get('[role="status"]').text()).toBe(T.passwordMismatch);
    expect(confirmation.classes()).toContain('is-invalid');
    expect(confirmation.attributes('aria-invalid')).toBe('true');
  });

  describe('with email and reset token', () => {
    const propsData = {
      email: 'user@omegaup.com',
      resetToken: 'reset-token',
    };

    it('Should render the reset form', () => {
      const wrapper = mount(PasswordReset, { propsData });

      expect(wrapper.text()).toContain(T.passwordResetResetTitle);
      expect(wrapper.find('input[name="password"]').exists()).toBe(true);
      expect(wrapper.find('input[name="password_confirmation"]').exists()).toBe(
        true,
      );
    });

    it('Should emit reset-password with email, token, password and confirmation in order', async () => {
      const wrapper = mount(PasswordReset, { propsData });

      await wrapper.find('input[name="password"]').setValue('new-password');
      await wrapper
        .find('input[name="password_confirmation"]')
        .setValue('confirmation-value');
      await wrapper.find('button.btn-primary').trigger('click');

      const emitted = wrapper.emitted('reset-password') ?? [];
      expect(emitted).toHaveLength(1);
      const [email, resetToken, password, passwordConfirmation] = emitted[0];
      expect(email).toBe('user@omegaup.com');
      expect(resetToken).toBe('reset-token');
      expect(password).toBe('new-password');
      expect(passwordConfirmation).toBe('confirmation-value');
    });
  });
});

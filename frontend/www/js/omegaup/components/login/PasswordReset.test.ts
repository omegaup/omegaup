import { mount } from '@vue/test-utils';
import T from '../../lang';
import PasswordReset from './PasswordReset.vue';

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
});

import { shallowMount } from '@vue/test-utils';
import Vue, { ComponentOptions } from 'vue';
import T from '../../lang';
import common_PasswordInput from './PasswordInput.vue';

describe('PasswordInput.vue', () => {
  it('Should render password input and toggle visibility on click', async () => {
    const wrapper = shallowMount(
      common_PasswordInput as ComponentOptions<Vue>,
      {
        propsData: {
          value: 'secret123',
          name: 'password',
          inputClass: 'custom-input',
          required: true,
        },
        attrs: {
          id: 'pwd-field',
          placeholder: 'Enter password',
        },
      },
    );

    const input = wrapper.find('input');
    const toggleBtn = wrapper.find('button.password-toggle-btn');

    expect(input.attributes('type')).toBe('password');
    expect(input.attributes('id')).toBe('pwd-field');
    expect(input.attributes('name')).toBe('password');
    expect(input.classes()).toContain('form-control');
    expect(input.classes()).toContain('custom-input');
    expect((input.element as HTMLInputElement).value).toBe('secret123');
    expect(toggleBtn.attributes('aria-label')).toBe(T.passwordShowPassword);

    await toggleBtn.trigger('click');
    expect(input.attributes('type')).toBe('text');
    expect(toggleBtn.attributes('aria-label')).toBe(T.passwordHidePassword);

    await toggleBtn.trigger('click');
    expect(input.attributes('type')).toBe('password');
  });

  it('Should emit input event when value changes', async () => {
    const wrapper = shallowMount(
      common_PasswordInput as ComponentOptions<Vue>,
      {
        propsData: {
          value: '',
        },
      },
    );

    const input = wrapper.find('input');
    (input.element as HTMLInputElement).value = 'new-pass';
    await input.trigger('input');

    expect(wrapper.emitted('input')).toEqual([['new-pass']]);
  });
});

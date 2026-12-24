import { shallowMount } from '@vue/test-utils';
import Vue from 'vue';
import type { ComponentOptions } from 'vue';
import T from '../lang';

import omegaup_RadioSwitch from './RadioSwitch.vue';

const RadioSwitch = omegaup_RadioSwitch as ComponentOptions<Vue>;

describe('RadioSwitch.vue', () => {
  it('Should render a simple radio switch with default descriptions', () => {
    const wrapper = shallowMount(RadioSwitch, {
      propsData: {
        selectedValue: true,
      },
    });
    expect(wrapper.text()).toContain(T.wordsYes);
    expect(wrapper.text()).toContain(T.wordsNo);
  });

  it('Should render a simple radio switch with custom descriptions', () => {
    const wrapper = shallowMount(RadioSwitch, {
      propsData: {
        selectedValue: true,
        textForTrue: 'Red',
        textForFalse: 'Yellow',
      },
    });
    expect(wrapper.text()).toContain('Red');
    expect(wrapper.text()).toContain('Yellow');
    expect(wrapper.text()).not.toContain(T.wordsYes);
    expect(wrapper.text()).not.toContain(T.wordsNo);
  });

  it('Should emit update:value once with the selected value', async () => {
    const wrapper = shallowMount(RadioSwitch, {
      propsData: {
        selectedValue: false,
      },
    });

    await wrapper.findAll('input[type="radio"]').at(0).setChecked();

    expect(wrapper.emitted('update:value')).toEqual([[true]]);
  });

  it('Should update checked radio when selectedValue prop changes', async () => {
    const wrapper = shallowMount(RadioSwitch, {
      propsData: {
        selectedValue: true,
      },
    });

    const radios = wrapper.findAll('input[type="radio"]');
    expect((radios.at(0).element as HTMLInputElement).checked).toBe(true);
    expect((radios.at(1).element as HTMLInputElement).checked).toBe(false);

    await wrapper.setProps({ selectedValue: false });

    expect((radios.at(0).element as HTMLInputElement).checked).toBe(false);
    expect((radios.at(1).element as HTMLInputElement).checked).toBe(true);
  });
});

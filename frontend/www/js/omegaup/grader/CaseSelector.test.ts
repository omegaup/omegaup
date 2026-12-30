import { mount } from '@vue/test-utils';

import CaseSelector from './CaseSelector.vue';
import store from './GraderStore';

describe('CaseSelector.vue', () => {
  beforeEach(async () => {
    await store.dispatch('reset');
  });

  async function addCase(...weights: string[]): Promise<unknown> {
    const wrapper = mount(CaseSelector);
    for (const weight of weights) {
      await wrapper.find('input.case-weight').setValue(weight);
    }
    await wrapper.find('input[data-case-name]').setValue('group.case');
    await wrapper.find('form').trigger('submit');
    wrapper.destroy();
    return store.getters['request'].input.cases['group.case'].weight;
  }

  it.each([
    ['0', 0],
    ['0.5', 0.5],
    ['5', 5],
  ])('Should send weight %s as a number', async (weight, expected) => {
    expect(await addCase(weight)).toBe(expected);
  });

  it('Should default to 1 when no weight is given', async () => {
    expect(await addCase()).toBe(1);
  });

  it('Should default to 1 when the weight is cleared', async () => {
    expect(await addCase('5', '')).toBe(1);
  });
});

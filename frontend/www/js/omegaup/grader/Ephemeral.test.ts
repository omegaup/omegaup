import { mount } from '@vue/test-utils';
import type { ComponentOptions } from 'vue';
import type Vue from 'vue';
import JSZip from 'jszip';

import Ephemeral from './Ephemeral.vue';
import store from './GraderStore';
import * as Util from './util';

describe('Ephemeral.vue', () => {
  const testplan = 'group.1 5\ngroup.2 0\ninvalid foo\n';
  const expectedWeights = {
    'group.1': 5,
    'group.2': 0,
    invalid: 1,
    missing: 1,
  };

  async function waitFor(condition: () => boolean): Promise<void> {
    for (let i = 0; i < 100 && !condition(); i++) {
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    expect(condition()).toBe(true);
  }

  function getWeights(): Record<string, number> {
    const cases = store.getters['request'].input.cases;
    return Object.fromEntries(
      Object.keys(expectedWeights).map((name) => [name, cases[name]?.weight]),
    );
  }

  it('Should keep the testplan weights when importing and exporting a zip', async () => {
    const root = document.createElement('div');
    document.body.appendChild(root);
    const wrapper = mount(Ephemeral as ComponentOptions<Vue>, {
      attachTo: root,
      propsData: {
        acceptedLanguages: ['cpp17-gcc'],
        isEmbedded: false,
        canRun: true,
        shouldShowSubmitButton: false,
        initialLanguage: 'cpp17-gcc',
        initialTheme: Util.MonacoThemes.VSLight,
        problem: Util.DUMMY_PROBLEM,
      },
    });

    const zip = new JSZip();
    zip.file('testplan', testplan);
    for (const name of Object.keys(expectedWeights)) {
      zip.file(`cases/${name}.in`, '1 2\n');
      zip.file(`cases/${name}.out`, '3\n');
    }
    const content = await zip.generateAsync({ type: 'arraybuffer' });

    const input = wrapper.find('input[type="file"]');
    Object.defineProperty(input.element, 'files', {
      value: [new File([content], 'problem.zip')],
    });
    await input.trigger('change');
    await waitFor(
      () => !Object.values(getWeights()).includes(undefined as any),
    );
    expect(getWeights()).toEqual(expectedWeights);

    const createObjectURL = jest
      .spyOn(URL, 'createObjectURL')
      .mockReturnValue('blob:problem');
    await wrapper.find('a[data-zip-download]').trigger('click');
    await waitFor(() => createObjectURL.mock.calls.length > 0);
    const exported = await JSZip.loadAsync(
      createObjectURL.mock.calls[0][0] as Blob,
    );
    const exportedTestplan = await exported.file('testplan')?.async('string');
    expect(exportedTestplan?.split('\n')).toEqual(
      expect.arrayContaining(['group.1 5', 'group.2 0']),
    );

    createObjectURL.mockRestore();
    wrapper.destroy();
  });
});

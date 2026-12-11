import { mount, shallowMount } from '@vue/test-utils';

import T from '../../lang';

import problem_SearchBar from './SearchBar.vue';

describe('SearchBar.vue', () => {
  function mountSearch() {
    const wrapper = mount(problem_SearchBar, {
      attachTo: document.body.appendChild(document.createElement('div')),
      propsData: {
        tags: ['math'],
        keyword: '',
        language: 'en',
        languages: ['en'],
        onlyQualitySeal: true,
        searchResultProblems: [{ key: 'sum', value: 'Sum of two numbers' }],
      },
    });
    const form = wrapper.get('form').element as HTMLFormElement;
    const submitted = jest.fn();
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      submitted(new FormData(form));
    });
    return { wrapper, input: wrapper.get('input[type="text"]'), submitted };
  }

  it.each(['12', 'missing problem', 'Sum'])(
    'submits "%s" once on Enter',
    async (query) => {
      const { wrapper, input, submitted } = mountSearch();
      await input.setValue(query);
      await input.trigger('keypress', { key: 'Enter', keyCode: 13 });
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(submitted).toHaveBeenCalledTimes(1);
      expect(submitted.mock.calls[0][0].get('query')).toBe(query);
      wrapper.destroy();
    },
  );

  it('keeps the typed query and filters when clicking Search after blur', async () => {
    const { wrapper, input, submitted } = mountSearch();
    await input.trigger('focus');
    await input.setValue('Sum');
    await input.trigger('blur');
    expect((input.element as HTMLInputElement).value).toBe('Sum');
    await wrapper.get('input[type="submit"]').trigger('click');
    expect(submitted).toHaveBeenCalledTimes(1);
    const data = submitted.mock.calls[0][0];
    expect(data.get('query')).toBe('Sum');
    expect(data.get('language')).toBe('en');
    expect(data.get('only_quality_seal')).toBe('true');
    expect(data.getAll('tag[]')).toEqual(['math']);
    wrapper.destroy();
  });

  it('submits the suggestion highlighted with the arrow key', async () => {
    const { wrapper, input, submitted } = mountSearch();
    await input.trigger('focus');
    await input.setValue('Sum');
    await input.trigger('keydown', { key: 'ArrowDown', keyCode: 40 });
    await input.trigger('keypress', { key: 'Enter', keyCode: 13 });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(submitted).toHaveBeenCalledTimes(1);
    expect(submitted.mock.calls[0][0].get('query')).toBe('Sum of two numbers');
    wrapper.destroy();
  });

  it('allows clicking a suggestion before submitting with Search', async () => {
    const { wrapper, input, submitted } = mountSearch();
    await input.trigger('focus');
    await input.setValue('Sum');
    await wrapper.findAll('.multiselect__option').at(1).trigger('click');
    expect(submitted).not.toHaveBeenCalled();
    await wrapper.get('input[type="submit"]').trigger('click');
    expect(submitted.mock.calls[0][0].get('query')).toBe('Sum of two numbers');
    wrapper.destroy();
  });

  it('Should handle empty initial values', async () => {
    const languages: { [key: string]: string } = {
      all: T.wordsAll,
      en: T.wordsEnglish,
      es: T.wordsSpanish,
      pt: T.wordsPortuguese,
    };
    const wrapper = shallowMount(problem_SearchBar, {
      propsData: {
        columns: ['title', 'quality', 'difficulty'],
        initialColumn: '',
        initialMode: '',
        initialLanguage: '',
        initialKeyword: '',
        languages: Object.keys(languages),
        modes: ['asc', 'desc'],
        tags: [],
      },
    });

    expect(wrapper.text()).toContain(T.wordsFilterByLanguage);

    for (const [key, language] of Object.entries(languages)) {
      expect(wrapper.find(`select>option[value="${key}"]`).text()).toBe(
        language,
      );
    }
  });

  it('Should handle the "only quality seal problems" checkbox', async () => {
    const wrapper = shallowMount(problem_SearchBar, {
      propsData: {
        tags: [],
        keyword: '',
        language: '',
        languages: ['all', 'en', 'es', 'pt'],
        onlyQualitySeal: false,
        searchResultProblems: [],
      },
    });

    const checkboxOnlyQualitySeal = wrapper.find(
      'input[name="only_quality_seal"]',
    );
    expect(
      (checkboxOnlyQualitySeal.element as HTMLInputElement).checked,
    ).toBeFalsy();
    await checkboxOnlyQualitySeal.setChecked();
    expect(
      (checkboxOnlyQualitySeal.element as HTMLInputElement).checked,
    ).toBeTruthy();
    await wrapper.find('input[type="submit"]').trigger('click');
  });
});

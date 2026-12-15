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
    await wrapper.get('[data-filter-submit-button]').trigger('click');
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
    await wrapper.get('[data-filter-submit-button]').trigger('click');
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
        tags: [],
        keyword: '',
        language: 'all',
        languages: Object.keys(languages),
        onlyQualitySeal: false,
        searchResultProblems: [],
      },
    });

    expect(wrapper.text()).toContain(T.wordsLanguage);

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
        language: 'all',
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

    await wrapper.find('button[data-filter-submit-button]').trigger('click');
  });

  it('Should preserve all URL parameters when removing one selected tag', () => {
    const originalUrl = window.location.href;

    window.history.replaceState(
      {},
      '',
      '/problem/?some_tags=true&difficulty_range=0%2C4&order_by=quality&sort_order=desc&query=breadth+first&language=en&only_quality_seal=true&tag%5B%5D=graphs&tag%5B%5D=dynamic_programming',
    );

    try {
      const wrapper = shallowMount(problem_SearchBar, {
        propsData: {
          tags: ['graphs', 'dynamic_programming'],
          keyword: 'breadth first',
          language: 'en',
          languages: ['all', 'en', 'es', 'pt'],
          onlyQualitySeal: true,
          searchResultProblems: [],
        },
      });

      const removeTagLink = wrapper.find('[data-remove-tag="graphs"]');

      expect(removeTagLink.exists()).toBe(true);

      const href = removeTagLink.attributes('href');

      if (href === undefined) {
        throw new Error('Expected selected tag removal link to have an href');
      }

      const params = new URL(href, window.location.origin).searchParams;

      expect(params.get('some_tags')).toBe('true');
      expect(params.get('difficulty_range')).toBe('0,4');
      expect(params.get('order_by')).toBe('quality');
      expect(params.get('sort_order')).toBe('desc');
      expect(params.get('query')).toBe('breadth first');
      expect(params.get('language')).toBe('en');
      expect(params.get('only_quality_seal')).toBe('true');
      expect(params.getAll('tag[]')).toEqual(['dynamic_programming']);
    } finally {
      window.history.replaceState({}, '', originalUrl);
    }
  });

  it('Should retain the existing clear-all destination', () => {
    const wrapper = shallowMount(problem_SearchBar, {
      propsData: {
        tags: ['graphs'],
        keyword: '',
        language: 'all',
        languages: ['all', 'en', 'es', 'pt'],
        onlyQualitySeal: false,
        searchResultProblems: [],
      },
    });

    expect(wrapper.find('.remove-all-tags').attributes('href')).toBe(
      '/problem/',
    );
  });
});

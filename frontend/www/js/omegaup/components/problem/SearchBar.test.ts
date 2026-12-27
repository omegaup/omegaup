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

  describe('Clear all filters', () => {
    const originalUrl = window.location.href;
    const propsData = {
      tags: [],
      keyword: '',
      language: 'all',
      languages: ['all', 'en', 'es', 'pt'],
      onlyQualitySeal: false,
      searchResultProblems: [],
    };
    afterEach(() => window.history.replaceState({}, '', originalUrl));

    it('keeps the action hidden for a keyword and default filters', () => {
      window.history.replaceState(
        {},
        '',
        '/problem/?query=graph&difficulty_range=0,4&some_tags=true',
      );
      const wrapper = shallowMount(problem_SearchBar, {
        propsData: { ...propsData, keyword: 'graph' },
      });
      expect(wrapper.find('[data-clear-filters]').exists()).toBe(false);
    });

    it.each([
      ['tag[]=graphs', { tags: ['graphs'] }],
      ['language=en', { language: 'en' }],
      ['only_quality_seal=true', { onlyQualitySeal: true }],
      ['difficulty_range=1,3', {}],
      ['only_karel=true', {}],
      ['programming_languages=py3', {}],
      ['solved_status=unsolved', {}],
      ['author[]=test', {}],
    ])('clears %s when it is the only filter', (query, overrides) => {
      window.history.replaceState({}, '', `/problem/?${query}`);
      const wrapper = shallowMount(problem_SearchBar, {
        propsData: Object.assign({}, propsData, overrides),
      });
      expect(wrapper.get('[data-clear-filters]').attributes('href')).toBe(
        '/problem/',
      );
    });

    it('responds to changes in the language and quality controls before submitting', async () => {
      const wrapper = shallowMount(problem_SearchBar, { propsData });
      const select = wrapper.get('[data-filter-language]');
      await select.setValue('es');
      expect(wrapper.get('[data-clear-filters]').text()).toBe(
        T.problemSearchClearAll,
      );
      await select.setValue('all');
      expect(wrapper.find('[data-clear-filters]').exists()).toBe(false);
      await wrapper.get('input[type="checkbox"]').setChecked();
      expect(wrapper.find('[data-clear-filters]').exists()).toBe(true);
    });

    it('keeps a typed keyword without selecting a suggestion', async () => {
      const { wrapper, input } = mountSearch();
      await input.trigger('focus');
      await input.setValue('sum');
      await input.trigger('blur');
      expect(wrapper.get('[data-clear-filters]').attributes('href')).toBe(
        '/problem/?query=sum',
      );
      wrapper.destroy();
    });

    it('returns to page one with the current keyword, sort and page size', async () => {
      window.history.replaceState(
        {},
        '',
        '/problem/?query=old&order_by=quality&sort_order=desc&page=3&offset=20&rowcount=10&tag[]=graphs&tag[]=trees&some_tags=true&difficulty_range=1,3&only_karel=true&language=en&only_quality_seal=true',
      );
      const wrapper = shallowMount(problem_SearchBar, {
        propsData: {
          ...propsData,
          keyword: 'old',
          tags: ['graphs', 'trees'],
          language: 'en',
          onlyQualitySeal: true,
        },
      });
      const keywordSearch = wrapper.get('[data-problem-keyword-search]');
      keywordSearch.vm.$emit('update:value', {
        key: 'c++ & graphs',
        value: 'c++ & graphs',
      });
      await wrapper.vm.$nextTick();
      expect(wrapper.get('[data-clear-filters]').attributes('href')).toBe(
        '/problem/?query=c%2B%2B+%26+graphs&order_by=quality&sort_order=desc&rowcount=10',
      );
    });
  });
});

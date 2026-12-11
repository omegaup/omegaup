import { mount } from '@vue/test-utils';
import T from '../../lang';
import List from './List.vue';

describe('Problem List search results', () => {
  it('switches the results table and pagination together with the completed list', async () => {
    const wrapper = mount(List, {
      propsData: {
        problems: [],
        pagerItems: [{ page: 1, label: '1' }],
        searchResultProblems: [{ key: 'sum', value: 'Sum' }],
      },
      stubs: ['omegaup-problem-finder', 'omegaup-problem-search-bar'],
    });
    expect(wrapper.text()).toContain(T.problemListNoResultsTitle);
    expect(wrapper.text()).toContain(T.problemListNoResultsDescription);
    expect(wrapper.find('.pagination').exists()).toBe(false);
    expect(wrapper.find('table').exists()).toBe(false);

    await wrapper.setProps({
      problems: [
        {
          problem_id: 1,
          alias: 'sum',
          title: 'Sum',
          tags: [],
          quality: null,
          difficulty: null,
          points: 1,
        },
      ],
      searchResultProblems: [],
    });
    expect(wrapper.get('[data-problem-title-list]').text()).toBe('Sum');
    expect(wrapper.find('.pagination').exists()).toBe(true);
    expect(wrapper.text()).not.toContain(T.problemListNoResultsTitle);
  });
});

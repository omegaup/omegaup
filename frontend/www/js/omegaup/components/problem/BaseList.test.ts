import { shallowMount } from '@vue/test-utils';
import Vue from 'vue';

import problem_BaseList from './BaseList.vue';

describe('BaseList.vue', () => {
  it('Should handle empty list of problems', async () => {
    const wrapper = shallowMount(problem_BaseList, {
      propsData: {
        isSysadmin: false,
        problems: [],
        pagerItems: [
          {
            class: 'disabled',
            label: '1',
            page: 1,
          },
        ],
      },
    });

    expect(wrapper.find('table tbody').text()).toBe('');
  });

  it.each([
    {
      selectedTags: ['problemTagArrays'],
      excludedTags: ['problemTagLoops', 'problemTagConditionals'],
      expected:
        '?tag[]=problemTagArrays&tag[]=problemTagMatrices&excluded_tag[]=problemTagLoops&excluded_tag[]=problemTagConditionals',
    },
    {
      selectedTags: undefined,
      excludedTags: ['problemTagLoops'],
      expected: '?tag[]=problemTagMatrices&excluded_tag[]=problemTagLoops',
    },
    {
      selectedTags: [],
      excludedTags: [],
      expected: '?tag[]=problemTagMatrices',
    },
  ])(
    'Should build tag links that preserve excluded tags',
    ({ selectedTags, excludedTags, expected }) => {
      const wrapper = shallowMount(problem_BaseList, {
        propsData: {
          problems: [
            {
              alias: 'problem',
              title: 'Problem',
              difficulty: 1,
              points: 1,
              problem_id: 1,
              quality: 1,
              ratio: 0,
              visibility: 2,
              tags: [{ name: 'problemTagMatrices', source: 'owner' }],
            },
          ],
          selectedTags,
          excludedTags,
          path: '/problem/collection/problemLevelBasic/',
        },
      });

      expect(wrapper.find('tbody a.badge').attributes('href')).toBe(
        `/problem/collection/problemLevelBasic/${expected}`,
      );
    },
  );

  it('Should not keep a clicked tag in the excluded tags', () => {
    const wrapper = shallowMount(problem_BaseList, {
      propsData: {
        problems: [
          {
            alias: 'problem',
            title: 'Problem',
            difficulty: 1,
            points: 1,
            problem_id: 1,
            quality: 1,
            ratio: 0,
            visibility: 2,
            tags: [{ name: 'problemTagMatrices', source: 'owner' }],
          },
        ],
        selectedTags: [],
        excludedTags: ['problemTagMatrices', 'problemTagLoops'],
        path: '/problem/collection/problemLevelBasic/',
      },
    });

    expect(wrapper.find('tbody a.badge').attributes('href')).toBe(
      '/problem/collection/problemLevelBasic/?tag[]=problemTagMatrices&excluded_tag[]=problemTagLoops',
    );
  });

  it('Should append problem_id_cursor to the next pager link when sorting by problem_id', () => {
    const wrapper = shallowMount(problem_BaseList, {
      propsData: {
        problems: [
          {
            alias: 'problem-a',
            title: 'Problem A',
            difficulty: 1,
            points: 1,
            problem_id: 42,
            quality: 1,
            ratio: 0,
            visibility: 2,
            tags: [],
          },
          {
            alias: 'problem-b',
            title: 'Problem B',
            difficulty: 1,
            points: 1,
            problem_id: 41,
            quality: 1,
            ratio: 0,
            visibility: 2,
            tags: [],
          },
        ],
        columnName: 'problem_id',
        sortOrder: 'desc',
        pagerItems: [
          {
            class: 'active',
            label: '1',
            page: 1,
            url:
              '/problem/collection/problemLevelBasic/?page=1&order_by=problem_id',
          },
          {
            class: '',
            label: '2',
            page: 2,
            url:
              '/problem/collection/problemLevelBasic/?page=2&order_by=problem_id',
          },
        ],
        path: '/problem/collection/problemLevelBasic/',
      },
    });

    const vm = wrapper.vm as Vue & {
      pagerItemsWithCursor: Array<{ page: number; url?: string }>;
    };
    const next = vm.pagerItemsWithCursor.find((item) => item.page === 2);
    expect(next?.url).toContain('problem_id_cursor=41');
    expect(next?.url).toContain('page=2');
  });
});

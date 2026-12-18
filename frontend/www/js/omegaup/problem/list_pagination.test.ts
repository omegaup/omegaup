import { withProblemIdCursorOnNextPage } from './list_pagination';
import { types } from '../api_types';

const pagerItems: types.PageItem[] = [
  {
    class: '',
    label: '«',
    page: 1,
    url: '/problem/collection/level/?page=1&order_by=problem_id',
  },
  {
    class: 'active',
    label: '2',
    page: 2,
    url: '/problem/collection/level/?page=2&order_by=problem_id',
  },
  {
    class: '',
    label: '3',
    page: 3,
    url: '/problem/collection/level/?page=3&order_by=problem_id',
  },
  {
    class: '',
    label: '»',
    page: 3,
    url: '/problem/collection/level/?page=3&order_by=problem_id',
  },
];

describe('withProblemIdCursorOnNextPage', () => {
  it('Adds problem_id_cursor only to the immediate next page links', () => {
    const result = withProblemIdCursorOnNextPage(
      pagerItems,
      [{ problem_id: 100 }, { problem_id: 90 }, { problem_id: 80 }],
      'problem_id',
    );

    expect(result[0].url).toBe(pagerItems[0].url);
    expect(result[1].url).toBe(pagerItems[1].url);

    const nextUrl = new URL(result[2].url ?? '', 'https://omegaup.test');
    expect(nextUrl.searchParams.get('page')).toBe('3');
    expect(nextUrl.searchParams.get('problem_id_cursor')).toBe('80');
    expect(nextUrl.searchParams.get('order_by')).toBe('problem_id');

    const nextButtonUrl = new URL(result[3].url ?? '', 'https://omegaup.test');
    expect(nextButtonUrl.searchParams.get('problem_id_cursor')).toBe('80');
  });

  it('Does not rewrite links when sorting by another column', () => {
    const result = withProblemIdCursorOnNextPage(
      pagerItems,
      [{ problem_id: 80 }],
      'title',
    );
    expect(result).toEqual(pagerItems);
  });

  it('Does not rewrite links when the current page has no problems', () => {
    const result = withProblemIdCursorOnNextPage(pagerItems, [], 'problem_id');
    expect(result).toEqual(pagerItems);
  });
});

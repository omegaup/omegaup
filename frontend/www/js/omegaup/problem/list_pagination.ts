import { types } from '../api_types';

/**
 * Appends problem_id_cursor to the immediate next-page pager link when the
 * list is sorted by problem_id. Deep jumps and previous pages keep offset
 * semantics (same rollout pattern as /rank/).
 */
export function withProblemIdCursorOnNextPage(
  pagerItems: types.PageItem[],
  problems: Array<{ problem_id?: number }>,
  columnName: string,
): types.PageItem[] {
  if (columnName !== 'problem_id' || problems.length === 0) {
    return pagerItems;
  }
  const lastProblemId = problems[problems.length - 1].problem_id;
  if (typeof lastProblemId !== 'number') {
    return pagerItems;
  }
  const current = pagerItems.find((item) => item.class === 'active');
  if (!current || current.page <= 0) {
    return pagerItems;
  }
  const nextPage = current.page + 1;
  return pagerItems.map((item) => {
    if (!item.url || item.page !== nextPage) {
      return item;
    }
    const queryIndex = item.url.indexOf('?');
    const path = queryIndex === -1 ? item.url : item.url.slice(0, queryIndex);
    const query = queryIndex === -1 ? '' : item.url.slice(queryIndex + 1);
    const params = new URLSearchParams(query);
    params.set('problem_id_cursor', String(lastProblemId));
    return {
      ...item,
      url: `${path}?${params.toString()}`,
    };
  });
}

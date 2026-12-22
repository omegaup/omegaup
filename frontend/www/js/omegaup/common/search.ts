import type { types } from '../api_types';

export function normalizeForSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function prioritizeExactProblemResults(
  results: types.ListItem[],
  query: string,
): types.ListItem[] {
  const normalizedQuery = normalizeForSearch(query);
  return results
    .map((problem, index) => ({
      problem,
      index,
      exact:
        normalizeForSearch(problem.key) === normalizedQuery ||
        normalizeForSearch(problem.value) === normalizedQuery,
    }))
    .sort(
      (left, right) =>
        Number(right.exact) - Number(left.exact) || left.index - right.index,
    )
    .map(({ problem }) => problem);
}

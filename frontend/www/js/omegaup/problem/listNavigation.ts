const contextParameter = 'problem_list';

export interface ProblemNavigation {
  previous: string | null;
  next: string | null;
}

export function problemUrl(alias: string, context: string | null): string {
  const path = `/arena/problem/${encodeURIComponent(alias)}/`;
  return context
    ? `${path}?${contextParameter}=${encodeURIComponent(context)}`
    : path;
}

export function getProblemNavigation(
  alias: string,
  search: string,
): ProblemNavigation | null {
  const contexts = new URLSearchParams(search).getAll(contextParameter);
  if (contexts.length !== 1) return null;
  const [context] = contexts;
  const aliases = context.split(',');
  if (
    !aliases.every((item) => /^[a-zA-Z0-9_-]{1,32}$/.test(item)) ||
    new Set(aliases).size !== aliases.length
  ) {
    return null;
  }
  const index = aliases.indexOf(alias);
  if (index === -1) return null;
  return {
    previous: index > 0 ? problemUrl(aliases[index - 1], context) : null,
    next:
      index + 1 < aliases.length
        ? problemUrl(aliases[index + 1], context)
        : null,
  };
}

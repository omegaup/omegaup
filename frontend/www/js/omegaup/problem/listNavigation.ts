const contextParameter = 'problem_list';
// Each row repeats the page's aliases. Limit this to the default page size.
const maxAliases = 100;
// Leave room for the origin, problem path and query key in a 2 KB URL.
const maxEncodedContextLength = 1900;

export interface ProblemNavigation {
  previous: string | null;
  next: string | null;
}

export function getNavigationContext(
  problems: { alias: string }[],
): string | null {
  if (problems.length > maxAliases) return null;
  const context = problems.map((problem) => problem.alias).join(',');
  return encodeURIComponent(context).length <= maxEncodedContextLength
    ? context
    : null;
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
    aliases.length > maxAliases ||
    encodeURIComponent(context).length > maxEncodedContextLength ||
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

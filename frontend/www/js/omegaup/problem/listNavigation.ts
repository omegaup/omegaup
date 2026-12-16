import { v4 as uuid } from 'uuid';
import { SafeSessionStorage } from '../safe_storage';

const storagePrefix = 'problem-list:';
const contextParameter = 'problem_list';

export interface ProblemNavigation {
  previous: string | null;
  next: string | null;
}

export function saveProblemList(aliases: string[]): string | null {
  if (!aliases.length) return null;
  const context = uuid();
  return SafeSessionStorage.setItem(
    storagePrefix + context,
    JSON.stringify(aliases),
  )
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
  const context = new URLSearchParams(search).get(contextParameter);
  if (!context) return null;
  const stored = SafeSessionStorage.getItem(storagePrefix + context);
  if (!stored) return null;
  let aliases: unknown;
  try {
    aliases = JSON.parse(stored);
  } catch {
    return null;
  }
  if (
    !Array.isArray(aliases) ||
    !aliases.every(
      (item) => typeof item === 'string' && /^[a-zA-Z0-9_-]+$/.test(item),
    )
  )
    return null;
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

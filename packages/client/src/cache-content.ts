import type { ApiClient } from '@snooker365/shared';

/** Remembers programme content, which does not change during a visit. Failures are not kept. */
export function cacheContent(api: ApiClient): ApiClient {
  const cache = new Map<string, Promise<unknown>>();
  function remember<T>(key: string, load: () => Promise<T>): Promise<T> {
    let result = cache.get(key) as Promise<T> | undefined;
    if (!result) {
      result = load();
      cache.set(key, result);
      result.catch(() => cache.delete(key));
    }
    return result;
  }
  return {
    ...api,
    listWeeks: (highestBreak) =>
      remember(`weeks:${highestBreak}`, () => api.listWeeks(highestBreak)),
    getWeek: (week, highestBreak) =>
      remember(`week:${week}:${highestBreak}`, () => api.getWeek(week, highestBreak)),
  };
}

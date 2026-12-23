import { SafeStorage } from './safe_storage';

describe('SafeStorage.clearOldItems', () => {
  const now = 1_700_000_000_000;
  const oneDay = 24 * 60 * 60 * 1000;
  const old = String(now - 31 * oneDay);
  const recent = String(now - 1 * oneDay);

  beforeEach(() => {
    localStorage.clear();
    jest.spyOn(Date, 'now').mockReturnValue(now);
  });

  afterEach(() => {
    jest.restoreAllMocks();
    localStorage.clear();
  });

  it('removes all consecutive old clarification entries', () => {
    localStorage.setItem('clarification-a', old);
    localStorage.setItem('clarification-b', old);
    localStorage.setItem('clarification-c', old);

    SafeStorage.clearOldItems();

    expect(localStorage.getItem('clarification-a')).toBeNull();
    expect(localStorage.getItem('clarification-b')).toBeNull();
    expect(localStorage.getItem('clarification-c')).toBeNull();
    expect(localStorage.length).toBe(0);
  });

  it('keeps recent clarification entries and unrelated keys', () => {
    localStorage.setItem('clarification-old', old);
    localStorage.setItem('clarification-recent', recent);
    localStorage.setItem('other-key', old);

    SafeStorage.clearOldItems();

    expect(localStorage.getItem('clarification-old')).toBeNull();
    expect(localStorage.getItem('clarification-recent')).toBe(recent);
    expect(localStorage.getItem('other-key')).toBe(old);
  });

  it('removes old entries interleaved with recent ones', () => {
    localStorage.setItem('clarification-1', old);
    localStorage.setItem('clarification-2', recent);
    localStorage.setItem('clarification-3', old);
    localStorage.setItem('clarification-4', old);
    localStorage.setItem('clarification-5', recent);

    SafeStorage.clearOldItems();

    expect(localStorage.getItem('clarification-1')).toBeNull();
    expect(localStorage.getItem('clarification-2')).toBe(recent);
    expect(localStorage.getItem('clarification-3')).toBeNull();
    expect(localStorage.getItem('clarification-4')).toBeNull();
    expect(localStorage.getItem('clarification-5')).toBe(recent);
  });
});

describe('SafeStorage.setItem', () => {
  const now = 1_700_000_000_000;
  const old = String(now - 31 * 24 * 60 * 60 * 1000);

  beforeEach(() => {
    localStorage.clear();
    jest.spyOn(Date, 'now').mockReturnValue(now);
    jest.spyOn(console, 'warn').mockImplementation();
  });

  afterEach(() => {
    jest.restoreAllMocks();
    localStorage.clear();
  });

  it('retries the requested write after removing stale entries', () => {
    localStorage.setItem('clarification-old', old);
    const originalSetItem = Storage.prototype.setItem;
    let attempts = 0;
    jest
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(function (key, value) {
        if (key === 'codeTemplates:py' && ++attempts === 1) {
          throw new DOMException('full', 'QuotaExceededError');
        }
        originalSetItem.call(localStorage, key, value);
      });

    expect(SafeStorage.setItem('codeTemplates:py', 'print(1)')).toBe(true);
    expect(attempts).toBe(2);
    expect(localStorage.getItem('clarification-old')).toBeNull();
    expect(localStorage.getItem('codeTemplates:py')).toBe('print(1)');
  });

  it('returns false after one failed retry', () => {
    localStorage.setItem('clarification-old', old);
    let attempts = 0;
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation((key) => {
      if (key === 'codeTemplates:py') {
        attempts++;
        throw new DOMException('full', 'QuotaExceededError');
      }
    });

    expect(SafeStorage.setItem('codeTemplates:py', 'print(1)')).toBe(false);
    expect(attempts).toBe(2);
    expect(localStorage.getItem('clarification-old')).toBeNull();
    expect(localStorage.getItem('codeTemplates:py')).toBeNull();
  });
});

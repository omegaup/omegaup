import Vue, { CreateElement } from 'vue';
import { types } from '../api_types';

type ProblemListStub = Vue & {
  searchResultProblems: types.ListItem[];
};
type MockedOmegaUp = { readyHandlers: Array<() => void> };

let mockProblemList: ProblemListStub | null = null;

jest.mock('../omegaup', () => ({
  ...jest.requireActual('../omegaup'),
  OmegaUp: {
    readyHandlers: [] as Array<() => void>,
    on(this: MockedOmegaUp, _events: string, handler: () => void) {
      this.readyHandlers.push(handler);
    },
  },
}));

jest.mock('../components/problem/List.vue', () => ({
  name: 'omegaup-problem-list-stub',
  props: ['searchResultProblems'],
  render(this: ProblemListStub, createElement: CreateElement) {
    mockProblemList = this;
    return createElement('div');
  },
}));

jest.mock('../api', () => ({
  ...jest.requireActual('../api'),
  Problem: {
    ...jest.requireActual('../api').Problem,
    listForTypeahead: jest.fn(),
  },
}));

type MockLocation = Pick<Location, 'search' | 'replace'>;

function mockedOmegaUp(): MockedOmegaUp {
  return jest.requireMock('../omegaup').OmegaUp;
}

function loadPage(): ProblemListStub {
  jest.resetModules();
  mockedOmegaUp().readyHandlers.length = 0;
  mockProblemList = null;
  document.body.innerHTML =
    '<div id="main-container"></div><script id="payload" type="application/json"></script>';
  (document.getElementById(
    'payload',
  ) as HTMLElement).innerText = JSON.stringify({
    problems: [],
    loggedIn: false,
    selectedTags: [],
    pagerItems: [],
    tagData: [],
    language: 'all',
    languages: [],
    keyword: '',
    tags: [],
  });
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  require('./list');
  mockedOmegaUp().readyHandlers[0]();
  if (!mockProblemList) {
    throw new Error('The problem list component was not rendered.');
  }
  return mockProblemList;
}

function deferred<T>(): {
  promise: Promise<T>;
  resolve: (value: T) => void;
} {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((resolvePromise) => {
    resolve = resolvePromise;
  });
  return { promise, resolve };
}

describe('problem list typeahead', () => {
  const originalLocation = window.location;
  let page: ProblemListStub | null = null;

  beforeEach(() => {
    delete (window as { location?: Location }).location;
    (window as { location: MockLocation | Location }).location = {
      search: '',
      replace: jest.fn(),
    };
    page = loadPage();
  });

  afterEach(() => {
    page?.$root.$destroy();
    page = null;
    document.body.innerHTML = '';
    (window as {
      location: MockLocation | Location;
    }).location = originalLocation;
    jest.clearAllMocks();
  });

  function search(query: string): void {
    page?.$emit('update-search-result-problems', query);
  }

  function results(query: string): types.ListItem[] {
    return [{ key: `${query}-problem`, value: `${query}-problem` }];
  }

  it('ignores an older response while the newer request is pending', async () => {
    const oldRequest = deferred<{ results: types.ListItem[] }>();
    const newRequest = deferred<{ results: types.ListItem[] }>();
    const listForTypeahead = jest.requireMock('../api').Problem
      .listForTypeahead as jest.Mock;
    listForTypeahead.mockReturnValueOnce(oldRequest.promise);
    listForTypeahead.mockReturnValueOnce(newRequest.promise);

    search('pil');
    search('pila');
    oldRequest.resolve({ results: results('pil') });
    await oldRequest.promise;
    await Promise.resolve();

    expect(page?.searchResultProblems).toEqual([]);

    newRequest.resolve({ results: results('pila') });
    await newRequest.promise;
    await Promise.resolve();
    expect(page?.searchResultProblems).toEqual([
      ...results('pila'),
      { key: 'pila', value: 'pila' },
    ]);
  });

  it('ignores an older response after the newer request has completed', async () => {
    const oldRequest = deferred<{ results: types.ListItem[] }>();
    const newRequest = deferred<{ results: types.ListItem[] }>();
    const listForTypeahead = jest.requireMock('../api').Problem
      .listForTypeahead as jest.Mock;
    listForTypeahead.mockReturnValueOnce(oldRequest.promise);
    listForTypeahead.mockReturnValueOnce(newRequest.promise);

    search('pil');
    search('pila');
    newRequest.resolve({ results: results('pila') });
    await newRequest.promise;
    await Promise.resolve();

    oldRequest.resolve({ results: results('pil') });
    await oldRequest.promise;
    await Promise.resolve();

    expect(page?.searchResultProblems).toEqual([
      ...results('pila'),
      { key: 'pila', value: 'pila' },
    ]);
  });
});

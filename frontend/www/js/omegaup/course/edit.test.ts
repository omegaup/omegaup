import type { messages, types } from '../api_types';

jest.mock('../omegaup', () => ({
  ...jest.requireActual('../omegaup'),
  OmegaUp: { on: jest.fn() },
}));

import {
  createProblemSearchHandler,
  prioritizeExactProblemResults,
} from './edit';

const problem = (key: string, value: string): types.ListItem => ({
  key,
  value,
});

describe('course problem search', () => {
  it('prioritizes exact aliases and titles while preserving the other order', () => {
    const results = [
      problem('similar-one', 'A very relevant title'),
      problem('exact-alias', 'Another title'),
      problem('similar-two', 'Exact title'),
      problem('similar-three', 'A third title'),
    ];

    expect(
      prioritizeExactProblemResults(results, 'exact-alias').map(
        ({ key }) => key,
      ),
    ).toEqual(['exact-alias', 'similar-one', 'similar-two', 'similar-three']);
    expect(
      prioritizeExactProblemResults(results, 'Exact title').map(
        ({ key }) => key,
      ),
    ).toEqual(['similar-two', 'similar-one', 'exact-alias', 'similar-three']);
  });

  it('keeps accent-insensitive exact matches', () => {
    expect(
      prioritizeExactProblemResults(
        [
          problem('other', 'Divisor'),
          problem('divisiones', 'División'),
          problem('third', 'Another problem'),
        ],
        'division',
      ).map(({ key }) => key),
    ).toEqual(['divisiones', 'other', 'third']);
  });

  it('keeps exact aliases and titles in the five visible options', async () => {
    const setSearchResults = jest.fn<void, [types.ListItem[]]>();
    const search = createProblemSearchHandler(
      () =>
        Promise.resolve({
          results: [
            problem(
              'La-Sucesion-Caotica-del-Joker',
              'La Sucesión Caótica del Joker',
            ),
            problem(
              'Yo-solo-queria-un-problema-dific',
              'Yo sólo quería un problema difícil, no uno imposible',
            ),
            problem(
              'Minimizando-el-tamano-de-un-arre',
              'Minimizando el tamaño de un arreglo',
            ),
            problem('Progresion-aritmetica1', 'Progresión aritmética'),
            problem(
              'La-i-esima-instruccion-mas-peque',
              'La i-ésima instrucción más pequeña',
            ),
            problem('Es-divisor-o-no', 'Other title'),
            problem('other-alias', 'Es divisor o no'),
          ],
        }),
      () => [],
      setSearchResults,
      jest.fn(),
    );

    search('Es-divisor-o-no');
    await Promise.resolve();
    await Promise.resolve();
    const visibleOptions = setSearchResults.mock.calls[0][0].slice(0, 5);
    expect(visibleOptions.map(({ key }) => key)).toContain('Es-divisor-o-no');

    setSearchResults.mockClear();
    search('Es divisor o no');
    await Promise.resolve();
    await Promise.resolve();
    expect(
      setSearchResults.mock.calls[0][0].slice(0, 5).map(({ key }) => key),
    ).toContain('other-alias');
  });

  it('excludes added problems and ignores stale responses', async () => {
    let resolveOld: (
      value: messages.ProblemListForTypeaheadResponse,
    ) => void = () => {};
    let resolveLatest: (
      value: messages.ProblemListForTypeaheadResponse,
    ) => void = () => {};
    const listProblems = jest
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise<messages.ProblemListForTypeaheadResponse>((resolve) => {
            resolveOld = resolve;
          }),
      )
      .mockImplementationOnce(
        () =>
          new Promise<messages.ProblemListForTypeaheadResponse>((resolve) => {
            resolveLatest = resolve;
          }),
      );
    const setSearchResults = jest.fn();
    const search = createProblemSearchHandler(
      listProblems,
      () => ['already-added'],
      setSearchResults,
      jest.fn(),
    );

    search('old query');
    search('latest alias');
    resolveLatest({
      results: [
        problem('competitor', 'Competitor'),
        problem('already-added', 'Already added'),
        problem('latest alias', 'Latest title'),
      ],
    });
    await Promise.resolve();
    await Promise.resolve();

    expect(setSearchResults).toHaveBeenCalledTimes(1);
    expect(setSearchResults.mock.calls[0][0]).toEqual([
      {
        key: 'latest alias',
        value: '01.- Latest title (<strong>latest alias</strong>)',
      },
      {
        key: 'competitor',
        value: '02.- Competitor (<strong>competitor</strong>)',
      },
    ]);

    resolveOld({
      results: [problem('old query', 'Old query')],
    });
    await Promise.resolve();
    await Promise.resolve();
    expect(setSearchResults).toHaveBeenCalledTimes(1);
  });

  it('does not invent an exact result omitted by the API', async () => {
    const setSearchResults = jest.fn();
    const search = createProblemSearchHandler(
      () =>
        Promise.resolve({
          results: [problem('other', 'Other problem')],
        }),
      () => [],
      setSearchResults,
      jest.fn(),
    );

    search('missing-exact-alias');
    await Promise.resolve();
    await Promise.resolve();

    expect(setSearchResults.mock.calls[0][0]).toEqual([
      { key: 'other', value: '01.- Other problem (<strong>other</strong>)' },
    ]);
  });
});

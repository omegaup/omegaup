import type { types } from '../api_types';

jest.mock('../omegaup', () => ({
  ...jest.requireActual('../omegaup'),
  OmegaUp: { on: jest.fn() },
}));

import { prioritizeExactProblemResults } from './edit';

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
});

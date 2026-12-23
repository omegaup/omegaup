import { shallowMount } from '@vue/test-utils';
import problem_BaseList from '../components/problem/BaseList.vue';
import problem_List from '../components/problem/List.vue';
import { getProblemNavigation, problemUrl } from './listNavigation';

describe('problem list navigation', () => {
  function renderList(aliases: string[]) {
    const problems = aliases.map((alias, i) => ({
      alias,
      title: alias,
      problem_id: i + 1,
      points: 1,
      ratio: 0,
      quality: null,
      difficulty: null,
      tags: [],
    }));
    const list = shallowMount(problem_List, {
      propsData: { problems },
      stubs: { 'omegaup-problem-base-list': problem_BaseList },
    });
    const links = Array.from(
      list.element.querySelectorAll<HTMLAnchorElement>(
        '[data-problem-title-list]',
      ),
      (link) => new URL(link.href),
    );
    return { list, problems, links };
  }

  it('navigates between the rendered links in result order and stops at the page boundaries', async () => {
    const { list, problems, links } = renderList(['trees', 'arrays', 'graphs']);
    const [first, middle, last] = links;
    expect(middle.searchParams.get('problem_list')).toBe('trees,arrays,graphs');
    expect(links.map((link) => link.pathname)).toEqual([
      '/arena/problem/trees/',
      '/arena/problem/arrays/',
      '/arena/problem/graphs/',
    ]);
    expect(getProblemNavigation('trees', first.search)).toEqual({
      previous: null,
      next: middle.pathname + middle.search,
    });
    expect(getProblemNavigation('arrays', middle.search)).toEqual({
      previous: first.pathname + first.search,
      next: last.pathname + last.search,
    });
    expect(getProblemNavigation('graphs', last.search)).toEqual({
      previous: middle.pathname + middle.search,
      next: null,
    });

    await list.setProps({ problems: [problems[1]] });
    const single = list.get('[data-problem-title-list]')
      .element as HTMLAnchorElement;
    expect(getProblemNavigation('arrays', single.search)).toEqual({
      previous: null,
      next: null,
    });
    expect(getProblemNavigation('trees', single.search)).toBeNull();
    expect(getProblemNavigation('trees', first.search)?.next).toBe(
      middle.pathname + middle.search,
    );
  });

  function expectPlainLinks(aliases: string[]) {
    const { links } = renderList(aliases);
    expect(links.map((link) => link.pathname + link.search)).toEqual(
      aliases.map((alias) => `/arena/problem/${alias}/`),
    );
    expect(
      getProblemNavigation(aliases[0], `?problem_list=${aliases.join(',')}`),
    ).toBeNull();
  }

  it('keeps navigation for 100 aliases and uses plain links for 101', () => {
    const aliases = Array.from({ length: 100 }, (_, i) => `p${i}`);
    const { links } = renderList(aliases);
    expect(links[0].searchParams.get('problem_list')).toBe(aliases.join(','));
    expectPlainLinks([...aliases, 'extra']);
  });

  it('limits the encoded context to 1900 characters including %2C separators', () => {
    const aliases = Array.from({ length: 75 }, (_, i) =>
      String(i).padStart(22, 'p'),
    );
    const last = 'a'.repeat(25);
    const { links } = renderList([...aliases, last]);
    expect(links[0].search).toHaveLength('?problem_list='.length + 1900);
    expect(getProblemNavigation(last, links[0].search)).not.toBeNull();
    expectPlainLinks([...aliases, last + 'a']);
  });

  it.each([
    '',
    '?problem_list=',
    '?problem_list=other',
    '?problem_list=graphs,,trees',
    '?problem_list=graphs,graphs',
    '?problem_list=graphs,%2Ftrees',
    '?problem_list=graphs&problem_list=trees',
  ])('hides navigation for a missing or invalid context (%s)', (search) => {
    expect(getProblemNavigation('graphs', search)).toBeNull();
  });

  it('uses the ordinary standalone URL without list context', () => {
    expect(problemUrl('graphs', null)).toBe('/arena/problem/graphs/');
  });
});

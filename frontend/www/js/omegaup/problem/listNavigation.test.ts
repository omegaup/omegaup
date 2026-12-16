import { shallowMount } from '@vue/test-utils';
import problem_BaseList from '../components/problem/BaseList.vue';
import problem_List from '../components/problem/List.vue';
import { SafeSessionStorage } from '../safe_storage';
import {
  getProblemNavigation,
  problemUrl,
  saveProblemList,
} from './listNavigation';

describe('problem list navigation', () => {
  afterEach(() => {
    sessionStorage.clear();
    jest.restoreAllMocks();
  });

  it('does not save navigation for an empty result page', () => {
    expect(saveProblemList([])).toBeNull();
    expect(sessionStorage.length).toBe(0);
  });

  it('navigates between the rendered links in result order and stops at the page boundaries', async () => {
    const problems = ['trees', 'arrays', 'graphs'].map((alias, i) => ({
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
    const [first, middle, last] = links;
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

  it('hides navigation for direct links, missing contexts and corrupt storage', () => {
    const context = saveProblemList(['graphs']);
    expect(getProblemNavigation('graphs', '')).toBeNull();
    expect(getProblemNavigation('graphs', '?problem_list=missing')).toBeNull();
    const search = new URL(
      problemUrl('graphs', context),
      window.location.origin,
    ).search;
    for (const value of [
      'invalid json',
      '{}',
      '["graphs",null]',
      '["graphs",".."]',
    ]) {
      jest.spyOn(SafeSessionStorage, 'getItem').mockReturnValue(value);
      expect(getProblemNavigation('graphs', search)).toBeNull();
    }
  });

  it('uses the ordinary standalone problem URL when storage is unavailable', () => {
    jest.spyOn(SafeSessionStorage, 'setItem').mockReturnValue(false);
    expect(problemUrl('graphs', saveProblemList(['graphs']))).toBe(
      '/arena/problem/graphs/',
    );
  });
});

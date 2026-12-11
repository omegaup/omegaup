import { mount } from '@vue/test-utils';
import { types } from '../../api_types';
import T from '../../lang';
import { PracticeBookmarkProblem } from '../../linkable_resource';
import user_ViewProfile from './ViewProfile.vue';

const profile: types.UserProfileInfo = {
  country: 'Mexico',
  country_id: 'MX',
  name: 'omegaUp admin',
  classname: 'user-rank-unranked',
  email: 'admin@omegaup.com',
  username: 'omegaup',
  verified: true,
  hide_problem_tags: false,
  is_private: false,
  preferred_language: 'py2',
  programming_languages: {
    py2: 'python2',
  },
  rankinfo: {
    name: 'Test',
    problems_solved: 2,
    rank: 1,
  },
  is_own_profile: true,
};

const createdContests: types.Contest[] = [
  {
    admission_mode: 'public',
    alias: 'contest-1',
    contest_id: 1,
    description: 'description',
    finish_time: new Date(),
    last_updated: new Date(),
    score_mode: 'all_or_nothing',
    problemset_id: 1,
    recommended: true,
    scoreboard_url: 'scoreboard_url',
    scoreboard_url_admin: 'scoreboard_url_admin',
    start_time: new Date(),
    title: 'contest 1',
  },
  {
    admission_mode: 'private',
    alias: 'contest-2',
    contest_id: 2,
    description: 'description',
    finish_time: new Date(),
    last_updated: new Date(),
    score_mode: 'all_or_nothing',
    problemset_id: 2,
    recommended: true,
    scoreboard_url: 'scoreboard_url',
    scoreboard_url_admin: 'scoreboard_url_admin',
    start_time: new Date(),
    title: 'contest 2',
  },
  {
    admission_mode: 'private',
    alias: 'contest-3',
    contest_id: 3,
    description: 'description',
    finish_time: new Date(),
    last_updated: new Date(),
    score_mode: 'all_or_nothing',
    problemset_id: 3,
    recommended: true,
    scoreboard_url: 'scoreboard_url',
    scoreboard_url_admin: 'scoreboard_url_admin',
    start_time: new Date(),
    title: 'contest 3',
  },
];

const createdCourses: types.Course[] = [
  {
    admission_mode: 'public',
    alias: 'course-1',
    archived: false,
    course_id: 1,
    description: 'description',
    name: 'course 1',
    needs_basic_information: false,
    requests_user_information: 'no',
    show_scoreboard: true,
    start_time: new Date(),
  },
  {
    admission_mode: 'private',
    alias: 'course-2',
    archived: false,
    course_id: 2,
    description: 'description',
    name: 'course 2',
    needs_basic_information: false,
    requests_user_information: 'no',
    show_scoreboard: true,
    start_time: new Date(),
  },
  {
    admission_mode: 'private',
    alias: 'course-3',
    archived: false,
    course_id: 3,
    description: 'description',
    name: 'course 3',
    needs_basic_information: false,
    requests_user_information: 'no',
    show_scoreboard: true,
    start_time: new Date(),
  },
];

const data: types.ExtraProfileDetails = {
  badges: ['100SolvedProblems'],
  contests: {
    prueba: {
      data: {
        alias: 'prueba',
        finish_time: new Date(),
        last_updated: new Date(),
        start_time: new Date(),
        title: 'prueba',
      },
      place: 1,
    },
  },
  createdContests: createdContests,
  createdCourses: createdCourses,
  createdProblems: [],
  solvedProblems: [],
  stats: [],
  unsolvedProblems: [],
  ownedBadges: [],
  bookmarkedProblems: [],
  hasPassword: true,
};

describe('Profilev2.vue', () => {
  it('Should display navtab', () => {
    const badgeAlias = 'contestManager';
    const wrapper = mount(user_ViewProfile, {
      propsData: {
        profile,
        data,
        profileBadges: new Set([badgeAlias]),
        visitorBadges: new Set([badgeAlias]),
      },
    });
    expect(wrapper.find('[data-profile-navtabs]').exists()).toBe(true);
  });

  it('Should display all contests', async () => {
    const badgeAlias = 'contestManager';
    const wrapper = mount(user_ViewProfile, {
      propsData: {
        profile,
        data,
        profileBadges: new Set([badgeAlias]),
        visitorBadges: new Set([badgeAlias]),
      },
    });
    await wrapper.find('a[data-created-content-tab]').trigger('click');
    for (const contest of createdContests) {
      expect(wrapper.find(`a[href="/arena/${contest.alias}/"]`)).toBeDefined();
    }
  });

  it('Should only display public contests', async () => {
    const badgeAlias = 'contestManager';
    const wrapper = mount(user_ViewProfile, {
      propsData: {
        profile: { ...profile, is_own_profile: false },
        data,
        profileBadges: new Set([badgeAlias]),
        visitorBadges: new Set([badgeAlias]),
      },
    });
    await wrapper.find('a[data-created-content-tab]').trigger('click');
    const publicContests = createdContests.filter(
      (contest) => contest.admission_mode === 'public',
    );
    const otherContests = createdContests.filter(
      (contest) => contest.admission_mode !== 'public',
    );
    for (const contest of publicContests) {
      expect(wrapper.find(`a[href="/arena/${contest.alias}/"]`)).toBeDefined();
    }
    for (const contest of otherContests) {
      expect(!wrapper.find(`a[href="/arena/${contest.alias}/"]`));
    }
  });

  it('Should display all Courses', async () => {
    const badgeAlias = 'contestManager';
    const wrapper = mount(user_ViewProfile, {
      propsData: {
        profile,
        data,
        profileBadges: new Set([badgeAlias]),
        visitorBadges: new Set([badgeAlias]),
      },
    });
    await wrapper.find('a[data-created-content-tab]').trigger('click');
    for (const course of createdCourses) {
      expect(wrapper.find(`a[href="/course/${course.alias}/"]`)).toBeDefined();
    }
  });

  it('Should only display public Courses', async () => {
    const badgeAlias = 'contestManager';
    const wrapper = mount(user_ViewProfile, {
      propsData: {
        profile: { ...profile, is_own_profile: false },
        data,
        profileBadges: new Set([badgeAlias]),
        visitorBadges: new Set([badgeAlias]),
      },
    });
    await wrapper.find('a[data-created-content-tab]').trigger('click');
    const publicCourses = createdCourses.filter(
      (course) => course.admission_mode === 'public',
    );
    const otherCourses = createdCourses.filter(
      (course) => course.admission_mode !== 'public',
    );
    for (const course of publicCourses) {
      expect(wrapper.find(`a[href="/course/${course.alias}/"]`)).toBeDefined();
    }
    for (const course of otherCourses) {
      expect(!wrapper.find(`a[href="/course/${course.alias}/"]`));
    }
  });

  it('Should display bookmarked problems with their solve status', async () => {
    const badgeAlias = 'contestManager';
    const bookmarkedProblems: PracticeBookmarkProblem[] = [
      {
        alias: 'solved-problem',
        attempted: true,
        solved: true,
        title: 'Problem A',
      },
      {
        alias: 'attempted-problem',
        attempted: true,
        solved: false,
        title: 'Problem B',
      },
      {
        alias: 'pending-problem',
        attempted: false,
        solved: false,
        title: 'Problem C',
      },
    ];
    const wrapper = mount(user_ViewProfile, {
      propsData: {
        profile,
        data: { ...data, bookmarkedProblems },
        profileBadges: new Set([badgeAlias]),
        visitorBadges: new Set([badgeAlias]),
      },
    });
    await wrapper.find('a[href="#problems"]').trigger('click');
    for (const problem of bookmarkedProblems) {
      const link = wrapper.find(`a[href="/arena/problem/${problem.alias}/"]`);
      expect(link.exists()).toBe(true);
      const cellText = link.element.parentElement?.textContent ?? '';
      if (problem.solved) {
        expect(cellText).toContain(T.problemStatusSolved);
      } else if (problem.attempted) {
        expect(cellText).toContain(T.problemStatusAttempted);
      } else {
        expect(cellText).not.toContain(T.problemStatusSolved);
        expect(cellText).not.toContain(T.problemStatusAttempted);
      }
    }
  });

  it('Should display practice badge and link for bookmarked contest problem', async () => {
    const badgeAlias = 'contestManager';
    const bookmarkedProblems: PracticeBookmarkProblem[] = [
      {
        alias: 'contest-problem',
        attempted: false,
        contest_alias: 'test-contest',
        contest_title: 'Test Contest Title',
        is_private: false,
        practice_url: '/arena/test-contest/practice/#problems/contest-problem',
        solved: false,
        title: 'Contest Problem',
      },
    ];
    const wrapper = mount(user_ViewProfile, {
      propsData: {
        profile,
        data: { ...data, bookmarkedProblems },
        profileBadges: new Set([badgeAlias]),
        visitorBadges: new Set([badgeAlias]),
      },
    });
    await wrapper.find('a[href="#problems"]').trigger('click');

    const problemLink = wrapper.find(
      'a[href="/arena/problem/contest-problem/"]',
    );
    expect(problemLink.exists()).toBe(true);

    const practiceLink = wrapper.find(
      'a[href="/arena/test-contest/practice/#problems/contest-problem"]',
    );
    expect(practiceLink.exists()).toBe(true);
    expect(practiceLink.text()).toBe(T.contestPracticeMode);
    expect(practiceLink.attributes('title')).toBe('Test Contest Title');
  });

  it('Should route problem link to practice arena for private problems with practice access', async () => {
    const badgeAlias = 'contestManager';
    const bookmarkedProblems: PracticeBookmarkProblem[] = [
      {
        alias: 'private-contest-problem',
        attempted: false,
        contest_alias: 'private-contest',
        contest_title: 'Private Contest Title',
        is_private: true,
        practice_url:
          '/arena/private-contest/practice/#problems/private-contest-problem',
        solved: false,
        title: 'Private Contest Problem',
      },
    ];
    const wrapper = mount(user_ViewProfile, {
      propsData: {
        profile,
        data: { ...data, bookmarkedProblems },
        profileBadges: new Set([badgeAlias]),
        visitorBadges: new Set([badgeAlias]),
      },
    });
    await wrapper.find('a[href="#problems"]').trigger('click');

    // Title link should directly link to practice arena to prevent 403 on standalone page
    const problemLink = wrapper.find(
      'a[href="/arena/private-contest/practice/#problems/private-contest-problem"]',
    );
    expect(problemLink.exists()).toBe(true);

    // Standalone URL should not exist for private problem
    expect(
      wrapper
        .find('a[href="/arena/problem/private-contest-problem/"]')
        .exists(),
    ).toBe(false);
  });

  it('Should not display bookmarked problems when viewing another user profile', async () => {
    const badgeAlias = 'contestManager';
    const bookmarkedProblems: PracticeBookmarkProblem[] = [
      {
        alias: 'some-problem',
        attempted: false,
        solved: false,
        title: 'Some Problem',
      },
    ];
    const wrapper = mount(user_ViewProfile, {
      propsData: {
        profile: { ...profile, is_own_profile: false },
        data: { ...data, bookmarkedProblems },
        profileBadges: new Set([badgeAlias]),
        visitorBadges: new Set([badgeAlias]),
      },
    });
    await wrapper.find('a[href="#problems"]').trigger('click');

    expect(
      wrapper.find('a[href="/arena/problem/some-problem/"]').exists(),
    ).toBe(false);
  });
});

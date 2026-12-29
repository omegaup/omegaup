// https://on.cypress.io/custom-commands
import 'cypress-wait-until';
import 'cypress-file-upload';
import {
  CourseOptions,
  LoginOptions,
  ProblemOptions,
  RunOptions,
  Status,
} from './types';

// Types into a typeahead and chooses the result that contains the query.
// The search box is visible before the menu opens, so this does not click the
// widget first (that click opens a layer that can cover the input).
Cypress.Commands.add(
  'chooseTypeaheadOption',
  (rootSelector: string, query: string) => {
    cy.get(rootSelector)
      .first()
      .scrollIntoView({ block: 'center' })
      .find('.multiselect__input')
      .type(query, { delay: 40 });
    cy.get(rootSelector)
      .first()
      .contains('.multiselect__option', query, { timeout: 10000 })
      .click({ position: 'left' });
  },
);

// Logins the user given a username and password
Cypress.Commands.add('login', ({ username, password }: LoginOptions) => {
  cy.request({
    method: 'POST',
    url: '/api/user/login/',
    form: true,
    body: { usernameOrEmail: username, password },
  }).then((response) => {
    expect(response.status).to.equal(200);
    cy.reload();
  });
});

// Logins the user as an admin
Cypress.Commands.add('loginAdmin', () => {
  const username = 'omegaup';
  const password = 'omegaup';

  cy.request({
    method: 'POST',
    url: '/api/user/login/',
    form: true,
    body: { usernameOrEmail: username, password },
  }).then((response) => {
    expect(response.status).to.equal(200);
    cy.reload();
  });
});

// Logouts the user
Cypress.Commands.add('logout', () => {
  cy.get('a[data-nav-user]').click();
  cy.get('a[data-logout-button]').click({ force: true });
  cy.get('footer.logout-confirmation-modal>button.btn-primary').click();
  cy.waitUntil(() => cy.url().should('eq', 'http://127.0.0.1:8001/'));
});

// Logouts the user
Cypress.Commands.add('logoutUsingApi', () => {
  const URL = '/logout/?redirect=/';
  cy.request(URL).then((response) => {
    expect(response.status).to.equal(200);
    cy.reload();
  });
});

// Registers and logs in a new user given a username and password.
Cypress.Commands.add('register', ({ username, password }: LoginOptions) => {
  cy.request({
    method: 'POST',
    url: '/api/user/create/',
    form: true,
    body: { username, password, email: username + '@omegaup.com' },
  }).then((response) => {
    expect(response.status).to.equal(200);
    cy.login({ username, password });
  });
});

Cypress.Commands.add(
  'createProblem',
  ({
    problemAlias,
    tag,
    autoCompleteTextTag,
    problemLevelIndex,
    publicAccess = false,
    firstTimeVisited = true,
    languagesValue,
    zipFile = 'testproblem.zip',
  }: ProblemOptions) => {
    cy.visit('/');
    // Select problem nav
    cy.get('[data-nav-problems]').click();
    cy.get('[data-nav-problems-create]').click();
    if (firstTimeVisited) {
      cy.get('.introjs-skipbutton').click();
    }
    // Fill basic problem form
    cy.get('[name="title"]').type(problemAlias).blur();

    // Alias should be the same as title.
    cy.get('[name="problem_alias"]').should('have.value', problemAlias);

    cy.get('[name="source"]').type(problemAlias);
    // Creation method selector is always on; pick ZIP so the visible
    // problem_contents input is the upload field (not the hidden Creator one).
    cy.get('.introjs-creation-method .btn-group button').eq(1).click();
    cy.get(
      '.introjs-creation-method .introjs-file input[name="problem_contents"]',
    ).attachFile(zipFile);
    cy.get('[data-tags-input]').type(autoCompleteTextTag);

    if (languagesValue === 'cat') {
      cy.get('select[name="languages"]').should('exist').select(languagesValue);
    }
    // Tags panel
    cy.waitUntil(() =>
      cy
        .get('[data-tags-input] .vbt-autcomplete-list a.vbst-item:first')
        .should('have.text', tag) // Maybe theres another way to avoid to hardcode this
        .click({ force: true }),
    );

    if (publicAccess) {
      cy.get('[data-target=".access"]').click();
      cy.get('[data-problem-access-radio-yes]').check();
    }

    cy.get('[name="problem-level"]').select(problemLevelIndex); // How can we assert this with the real text?

    cy.get('button[type="submit"]').click(); // Submit
    cy.url().should('include', problemAlias);
  },
);

Cypress.Commands.add(
  'createCourse',
  ({
    courseAlias,
    startDate,
    endDate,
    showScoreboard = false,
    unlimitedDuration = true,
    school = 'Escuela curso',
    basicInformation = false,
    requestParticipantInformation = 'no',
    problemLevel = 'introductory',
    description = 'This is the description',
    objective = 'This is an objective',
  }: Partial<CourseOptions> & Pick<CourseOptions, 'courseAlias'>) => {
    cy.get('[data-nav-courses]').click();
    cy.get('[data-nav-courses-create]').click();
    cy.get('.introjs-skipbutton').click();
    cy.get('[data-course-new-name]').type(courseAlias);
    cy.get('[data-course-new-alias]').type(courseAlias);
    cy.get('[name="show-scoreboard"]') // Currently the two radios are named equally, thus we need to use the eq, to get the correct index and click it
      .eq(showScoreboard ? 0 : 1)
      .click();
    cy.get('[name="start-date"]').type(getISODate(startDate));
    cy.get('[name="unlimited-duration"]')
      .eq(unlimitedDuration ? 0 : 1)
      .click();
    // only if unlimited duration is false we should change the end date
    if (!unlimitedDuration) {
      cy.get('[name="end-date"]').type(getISODate(endDate));
    } else {
      // the end date input should be disabled
      cy.get('[name="end-date"]').should('be.disabled');
    }
    cy.chooseTypeaheadOption('.omegaup-typeahead', school);
    cy.get('[name="basic-information"]') // Currently the two radios are named equally, thus we need to use the eq, to get the correct index and click it
      .eq(basicInformation ? 0 : 1)
      .click();
    cy.get('[data-course-participant-information]').select(
      requestParticipantInformation,
    );
    cy.get('[data-course-problem-level]').select(problemLevel);
    cy.get('[data-course-objective]').type(objective);
    cy.get('[data-course-new-description]').type(description);
    cy.get('button[type="submit"]').click();
  },
);

Cypress.Commands.add(
  'createRun',
  ({ problemAlias, fixturePath, language }: RunOptions) => {
    cy.visit(`arena/problem/${encodeURIComponent(problemAlias)}/`);
    cy.get('[data-new-run]').click();
    cy.get('[name="language"]').select(language);
    cy.fixture(fixturePath).then((fileContent) => {
      cy.get('.CodeMirror-line').first().type(fileContent);
      cy.get('[data-submit-run]').click();
    });
  },
);

declare enum ScoreMode {
  AllOrNothing = 'all_or_nothing',
  Partial = 'partial',
  MaxPerGroup = 'max_per_group',
}

Cypress.Commands.add(
  'createContest',
  (
    {
      contestAlias,
      startDate,
      endDate,
      description = 'Default Description',
      showScoreboard = true,
      scoreBoardVisibleTime = '100',
      scoreMode = ScoreMode.Partial,
      basicInformation = false,
      requestParticipantInformation = 'no',
      differentStart = false,
      differentStartTime = '',
      contestForTeams = false,
      teamGroupAlias = '',
    },
    shouldShowIntro: boolean = true,
  ) => {
    cy.visit('contest/new/');
    if (shouldShowIntro) {
      cy.get('.introjs-skipbutton').click();
    }
    cy.get('[name="title"]').type(contestAlias);
    cy.get('[name="alias"]').type(contestAlias);
    cy.get('[name="description"]').type(description);
    cy.get('[data-start-date]').type(getISODateTime(startDate));
    cy.get('[data-end-date]').type(getISODateTime(endDate));
    cy.get('[data-target=".logistics"]').click();
    cy.get('[data-score-board-visible-time]')
      .clear()
      .type(scoreBoardVisibleTime);
    if (differentStart) {
      cy.get('[data-different-start-check]').click();
      cy.get('[data-different-start-time-input]').type(differentStartTime);
    }
    cy.get('[data-show-scoreboard-at-end]').select(`${showScoreboard}`); // "true" | "false"
    cy.get('[data-target=".scoring-rules"]').click();
    cy.get('[data-score-mode]').select(`${scoreMode}`);
    cy.get('[data-target=".privacy"]').click();
    if (basicInformation) {
      cy.get('[data-basic-information-required]').click();
    }
    cy.get('[data-request-user-information]').select(
      requestParticipantInformation,
    ); // no | optional | required
    if (contestForTeams) {
      cy.get('[data-contest-for-teams]').click();
      cy.chooseTypeaheadOption('.omegaup-typeahead', teamGroupAlias);
    }
    cy.get('button[type="submit"]').click();
  },
);

Cypress.Commands.add('addProblemsToContest', ({ contestAlias, problems }) => {
  cy.visit(`contest/${contestAlias}/edit/`);
  cy.get('a.nav-link.problems').click();

  for (const idx in problems) {
    cy.chooseTypeaheadOption('.omegaup-typeahead', problems[idx].problemAlias);
    cy.get('.add-problem').click();
  }
});

Cypress.Commands.add(
  'changeAdmissionModeContest',
  ({ contestAlias, admissionMode }) => {
    cy.visit(`contest/${contestAlias}/edit/`);
    cy.get('a.nav-link.admission-mode').click();
    cy.get('select[name="admission-mode"]').select(admissionMode); // private | registration | public
    cy.get('.change-admission-mode').click();
  },
);

Cypress.Commands.add('enterContest', ({ contestAlias }) => {
  cy.visit(`arena/${contestAlias}`);
  cy.get('button[data-start-contest]').click();
});

Cypress.Commands.add(
  'createRunsInsideContest',
  ({ contestAlias, problems, runs, statusCheck = false }) => {
    for (const idx in runs) {
      const problem = problems[idx];
      if (!problem) {
        return;
      }
      cy.visit(`/arena/${contestAlias}/#problems`);
      cy.get(`a[data-problem="${problem.problemAlias}"]`, {
        timeout: 10000,
      })
        .should('be.visible')
        .click();

      // Mocking date just a few seconds after to allow create new run
      cy.clock(new Date(), ['Date']).then((clock) => clock.tick(9000));
      cy.get('[data-new-run]').click();

      // Wait for the language selector to be visible before trying to interact with it
      cy.get('[name="language"]', { timeout: 10000 })
        .should('be.visible')
        .select(runs[idx].language);

      // Only the first submission is created because of server validations
      if (!runs[idx].valid) {
        cy.fixture(runs[idx].fixturePath).then((fileContent) => {
          cy.get('.CodeMirror-line').first().type(fileContent);
          cy.get('[data-submit-run]').should('be.disabled');
        });
        break;
      }

      cy.fixture(runs[idx].fixturePath).then((fileContent) => {
        cy.get('.CodeMirror-line').first().type(fileContent);
        cy.get('[data-submit-run]').click();
      });

      if (statusCheck) {
        continue;
      }
      const expectedStatus: Status = runs[idx].status;
      // The verdict arrives through the events socket, or through a status
      // poll when the socket is down or silent about the run, so wait for it
      // to show rather than for a particular request.
      cy.get('[data-run-status] > span', { timeout: 30000 })
        .first()
        .should('have.text', expectedStatus);
      statusCheck = true;
    }
  },
);

/**
 *
 * @param date Date object to convert
 * @returns ISO date required to type on a date input inside cypress
 */
export const getISODate = (date: Date) => {
  return date.toISOString().split('T')[0];
};

/**
 *
 * @param date Date object to convert
 * @returns ISO datetime required to type on a date input inside cypress
 */
export const getISODateTime = (date: Date) => {
  const isoDateTime = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000,
  ).toISOString();
  return isoDateTime.slice(0, 16);
};

/**
 * Return a date relative to another date
 * @param date original Date object
 * @param object number of days, hours, minutes or seconds to add to the date
 * @returns Date Relative Date Object
 */
export const addSubtractDateTime = (
  date: Date,
  {
    days = 0,
    hours = 0,
    minutes = 0,
    seconds = 0,
  }: {
    days?: number;
    hours?: number;
    minutes?: number;
    seconds?: number;
  },
): Date => {
  const newDate = new Date(date.getTime());
  newDate.setDate(newDate.getDate() + days);
  newDate.setHours(newDate.getHours() + hours);
  newDate.setMinutes(newDate.getMinutes() + minutes);
  newDate.setSeconds(newDate.getSeconds() + seconds);
  return newDate;
};

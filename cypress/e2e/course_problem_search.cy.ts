import { v4 as uuid } from 'uuid';
import { coursePage } from '../support/pageObjects/coursePage';
import { loginPage } from '../support/pageObjects/loginPage';
import { problemPage } from '../support/pageObjects/problemPage';

describe('Course problem search', () => {
  beforeEach(() => {
    cy.clearCookies();
    cy.clearLocalStorage();
    cy.visit('/');
  });

  it('keeps exact private and public problems visible after a stale response', () => {
    const [login] = loginPage.registerMultipleUsers(1);
    const courseOptions = coursePage.generateCourseOptions();
    const privateProblem = problemPage.generateProblemOptions(1)[0];
    const publicProblem = problemPage.generateProblemOptions(1)[0];
    const homeworkAlias = `search-hw-${uuid()}`.slice(0, 30);
    const examAlias = `search-exam-${uuid()}`.slice(0, 30);
    const problemResults = [
      { key: 'fulltext-one', value: 'Fulltext one' },
      { key: 'fulltext-two', value: 'Fulltext two' },
      { key: 'fulltext-three', value: 'Fulltext three' },
      { key: 'fulltext-four', value: 'Fulltext four' },
      { key: 'fulltext-five', value: 'Fulltext five' },
      { key: privateProblem.problemAlias, value: privateProblem.problemAlias },
      { key: publicProblem.problemAlias, value: publicProblem.problemAlias },
    ];

    cy.login(login);
    cy.createProblem(privateProblem);
    cy.createProblem({
      ...publicProblem,
      firstTimeVisited: false,
      publicAccess: true,
    });
    coursePage.createCourse(courseOptions);

    cy.intercept('POST', '/api/problem/listForTypeahead/', (request) => {
      const query = new URLSearchParams(request.body as string).get('query');
      if (query === 'slow-query') {
        request.alias = 'slowProblemSearch';
        request.reply({
          delay: 500,
          body: { results: [{ key: 'stale', value: 'Stale result' }] },
        });
        return;
      }
      if (
        query === privateProblem.problemAlias ||
        query === publicProblem.problemAlias
      ) {
        request.alias = 'latestProblemSearch';
        request.reply({ body: { results: problemResults } });
        return;
      }
      request.continue();
    });

    const typeaheadInput = () =>
      cy
        .get('.omegaup-course-assignmentdetails .multiselect__input', {
          timeout: 10000,
        })
        .should('be.visible');

    const addSelectedProblem = (problemAlias: string) => {
      cy.get('.omegaup-course-assignmentdetails .multiselect__option', {
        timeout: 10000,
      })
        .first()
        .should('contain', problemAlias)
        .click();
      cy.get(
        '.omegaup-course-assignmentdetails [data-add-problem]:visible',
      ).click();
      cy.get('[data-course-problemlist]:visible table').should(
        'contain',
        problemAlias,
      );
    };

    cy.get('[data-course-edit-content]').click();
    cy.get('div[data-content-tab]').should('be.visible');
    cy.get('button[data-course-add-new-content]:visible').click();
    cy.get('.omegaup-course-assignmentdetails').should('be.visible');
    cy.get('[data-course-assignment-name]').type('Search regression homework');
    cy.get('[data-course-assignment-alias]').type(homeworkAlias);
    cy.get('[data-course-assignment-description]').type('Search regression');
    cy.get('.omegaup-course-assignmentdetails select').select('homework');

    typeaheadInput().type(privateProblem.problemAlias);
    cy.wait('@latestProblemSearch');
    addSelectedProblem(privateProblem.problemAlias);
    cy.get('button[data-schedule-assignment]').click();
    cy.get('.omegaup-course-assignmentdetails').should('not.be.visible');

    cy.get('button[data-course-add-new-content]:visible').click();
    cy.get('.omegaup-course-assignmentdetails').should('be.visible');
    cy.get('[data-course-assignment-name]').type('Search regression exam');
    cy.get('[data-course-assignment-alias]').type(examAlias);
    cy.get('[data-course-assignment-description]').type('Search regression');
    cy.get('.omegaup-course-assignmentdetails select').select('test');

    typeaheadInput().type('slow-query');
    cy.wait(400);
    typeaheadInput().clear().type(publicProblem.problemAlias);
    cy.wait('@latestProblemSearch');
    cy.get('.omegaup-course-assignmentdetails .multiselect__option', {
      timeout: 10000,
    })
      .first()
      .should('contain', publicProblem.problemAlias);
    cy.wait('@slowProblemSearch');
    cy.get('.omegaup-course-assignmentdetails .multiselect__option', {
      timeout: 10000,
    })
      .first()
      .should('contain', publicProblem.problemAlias);
    addSelectedProblem(publicProblem.problemAlias);
    cy.get('button[data-schedule-assignment]').click();
    cy.get('.omegaup-course-assignmentdetails').should('not.be.visible');
  });
});

import T from '../lang';
import Vue, { CreateElement } from 'vue';

type MockedOmegaUp = {
  readyHandlers: Array<() => void>;
};

type ReadCsvSource = {
  identitiesTeams: Record<
    string,
    { username: string; password?: string }[]
  >;
  identities: [];
  file: File;
  humanReadable: boolean;
  selfGeneratedIdentities: boolean;
  numberOfContestants: number;
};

type ReadCsvHandler = (source: ReadCsvSource) => void;

let mockReadCsvHandler: ReadCsvHandler | null = null;

jest.mock('../omegaup', () => ({
  ...jest.requireActual('../omegaup'),
  OmegaUp: {
    readyHandlers: [] as Array<() => void>,
    on(this: MockedOmegaUp, _events: string, handler: () => void) {
      this.readyHandlers.push(handler);
    },
  },
}));

jest.mock('../components/teamsgroup/Edit.vue', () => ({
  __esModule: true,
  default: {
    name: 'omegaup-teams-group-edit-stub',
    render(this: Vue, createElement: CreateElement) {
      const listener = this.$listeners['read-csv'];
      if (typeof listener === 'function') {
        mockReadCsvHandler = listener as ReadCsvHandler;
      }
      return createElement('div');
    },
  },
  AvailableTabs: {
    Edit: 'edit',
    Teams: 'teams',
    Upload: 'upload',
  },
}));

jest.mock('@/third_party/js/csv.js/csv.js', () => ({
  fetch: jest.fn(() => ({
    done: jest.fn().mockReturnThis(),
    fail: jest.fn(
      (callback: (data: { error: { message: string } }) => void) => {
        callback({
          error: { message: 'Failed to load file' },
        });
      },
    ),
  })),
}));

jest.mock('../ui', () => ({
  error: jest.fn(),
}));

const payload = {
  countries: [],
  identities: [],
  isOrganizer: true,
  maxNumberOfContestants: 10,
  teamGroup: {
    alias: 'test-group',
    archived: false,
    name: 'Test Group',
    numberOfContestants: 2,
  },
  teamsMembers: [],
};

function mockedOmegaUp(): MockedOmegaUp {
  return jest.requireMock('../omegaup').OmegaUp;
}

function loadPage(): void {
  jest.resetModules();

  const readyHandlers = mockedOmegaUp().readyHandlers;
  readyHandlers.length = 0;
  mockReadCsvHandler = null;

  document.body.innerHTML =
    '<div id="main-container"></div><script id="payload" type="application/json"></script>';

  (document.getElementById('payload') as HTMLElement).innerText =
    JSON.stringify(payload);

  // eslint-disable-next-line @typescript-eslint/no-var-requires
  require('./edit');

  expect(readyHandlers).toHaveLength(1);
  readyHandlers[0]();

  if (!mockReadCsvHandler) {
    throw new Error('The Teams Group read-csv handler was not registered.');
  }
}

describe('Teams Group edit page CSV import', () => {
  afterEach(() => {
    mockedOmegaUp().readyHandlers.length = 0;
    mockReadCsvHandler = null;
    document.body.innerHTML = '';
    jest.clearAllMocks();
  });

  it('Should display an error when reading the CSV file fails', () => {
    loadPage();

    const ui = jest.requireMock('../ui') as {
      error: jest.Mock;
    };

    const file = new File(['invalid'], 'broken.csv');

    if (!mockReadCsvHandler) {
      throw new Error('The read-csv handler is unavailable.');
    }

    mockReadCsvHandler({
      identitiesTeams: {},
      identities: [],
      file,
      humanReadable: false,
      selfGeneratedIdentities: false,
      numberOfContestants: 1,
    });

    expect(ui.error).toHaveBeenCalledWith(T.groupsInvalidCsv);
  });
});

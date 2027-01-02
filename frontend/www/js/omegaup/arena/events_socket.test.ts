jest.mock('../../../third_party/js/diff_match_patch.js');
jest.mock('./ranking');
jest.mock('../ui', () => ({
  ...jest.requireActual('../ui'),
  info: jest.fn(),
}));

import { types } from '../api_types';
import { OmegaUp } from '../omegaup';
import * as time from '../time';
import * as ui from '../ui';
import { SocketOptions, SocketStatus, EventsSocket } from './events_socket';
import WS from 'jest-websocket-mock';
import { runsStoreConfig } from './runsStore';
import { clarificationStoreConfig } from './clarificationsStore';
import { createLocalVue } from '@vue/test-utils';
import Vuex from 'vuex';
import fetchMock from 'jest-fetch-mock';
import {
  createChart,
  onRankingChanged,
  onRankingEvents,
  onVirtualRankingChanged,
} from './ranking';
import rankingStore from './rankingStore';
import { mocked } from 'ts-jest/utils';
import { ScoreMode } from './navigation';

const navbarProblems: types.NavbarProblemsetProblem[] = [
  {
    acceptsSubmissions: true,
    alias: 'problem_alias',
    bestScore: 100,
    hasRuns: true,
    maxScore: 100,
    text: 'A. Problem',
  },
  {
    acceptsSubmissions: true,
    alias: 'problem_alias_2',
    bestScore: 80,
    hasRuns: true,
    maxScore: 100,
    text: 'B. Problem 2',
  },
];

const options: SocketOptions = {
  disableSockets: false,
  problemsetAlias: 'hello',
  isVirtual: false,
  startTime: new Date(0),
  finishTime: new Date(1),
  locationProtocol: 'http',
  locationHost: 'localhost:1234',
  problemsetId: 1,
  scoreboardToken: 'token',
  clarificationsOffset: 1,
  clarificationsRowcount: 30,
  navbarProblems: navbarProblems,
  currentUsername: 'omegaUp',
  intervalInMilliseconds: 500,
  scoreMode: ScoreMode.Partial,
};

// The polling fallback is several promise hops deep -- scoreboard fetch,
// commit, scoreboardEvents fetch, chart. Fake timers are installed, so reach
// past them to the real macrotask queue to let every hop settle.
const { setImmediate: realSetImmediate } = jest.requireActual('timers');
const flushPromises = (): Promise<void> =>
  new Promise((resolve) => realSetImmediate(resolve));

// Fallback intervals outlive the test that armed them, and afterEach's
// runOnlyPendingTimers would fire them against a torn-down server.
const stopPolling = (client: EventsSocket): void => {
  const internals = client as any;
  clearInterval(internals.clarificationInterval);
  clearInterval(internals.rankingInterval);
  clearTimeout(internals.pollJitterTimeout);
  internals.clarificationInterval = null;
  internals.rankingInterval = null;
  internals.pollJitterTimeout = null;
  internals.pollingActive = false;
};

describe('EventsSocket', () => {
  let server: WS | null = null;

  beforeEach(() => {
    OmegaUp.ready = true;
    jest.useFakeTimers();
    server = new WS(`ws://${options.locationHost}/events/`, {
      selectProtocol: () => 'com.omegaup.events',
      jsonProtocol: true,
    });

    fetchMock.enableMocks();
    fetchMock.mockIf(/^\/api\/.*/, (req: Request) => {
      if (req.url == '/api/contest/clarifications/') {
        return Promise.resolve({
          status: 200,
          body: JSON.stringify({
            clarifications: [],
            status: 'ok',
          }),
        });
      } else if (req.url == '/api/problemset/scoreboard/') {
        return Promise.resolve({
          status: 200,
          body: JSON.stringify({
            finish_time: null,
            problems: [],
            ranking: [],
            start_time: new Date(),
            time: new Date(),
            title: 'someTitle',
            status: 'ok',
          }),
        });
      } else if (req.url == '/api/problemset/scoreboardEvents/') {
        return Promise.resolve({
          status: 200,
          body: JSON.stringify({
            events: [],
            status: 'ok',
          }),
        });
      }
      return Promise.resolve({
        ok: false,
        status: 404,
        body: JSON.stringify({
          status: 'error',
          error: `Invalid call to "${req.url}" in test`,
          errorcode: 403,
        }),
      });
    });
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
    server = null;
    WS.clean();
  });

  it('can be instantiated', () => {
    const socket = new EventsSocket(options);
    expect(socket.shouldRetry).toEqual(false);
    expect(socket.retries).toEqual(10);
    expect(socket.socketStatus).toEqual(SocketStatus.Waiting);

    socket.connect();
    expect(socket.socketStatus).toEqual(SocketStatus.Waiting);
  });

  it('should handle a socket when it is disabled', () => {
    const socket = new EventsSocket({ ...options, disableSockets: true });
    expect(socket.shouldRetry).toEqual(false);
    expect(socket.retries).toEqual(10);
    expect(socket.socketStatus).toEqual(SocketStatus.Waiting);

    socket.connect();
    expect(socket.socketStatus).toEqual(SocketStatus.Failed);
  });

  it('should handle a socket successfully connected', async () => {
    const socket = new EventsSocket({ ...options, disableSockets: false });
    socket.connect();
    jest.runOnlyPendingTimers();
    await server?.connected;
    expect(socket.socketStatus).toEqual(SocketStatus.Connected);
  });

  it('should handle a socket when it is closed', async () => {
    server?.on('connection', (socket) => {
      socket.close({ wasClean: false, code: 1003, reason: 'any' });
    });
    const client = new EventsSocket({ ...options, disableSockets: true });

    expect(client.shouldRetry).toEqual(false);
    expect(client.retries).toEqual(10);
    expect(client.socketStatus).toEqual(SocketStatus.Waiting);

    client.connect();
    expect(client.socketStatus).toEqual(SocketStatus.Failed);
  });

  it('should clear intervals when the connection is closed', async () => {
    const client = new EventsSocket({ ...options, disableSockets: false });

    // Step 1: Simulate socket failing to connect (fallback path)
    // setupPolls is called internally; we replicate that here by setting socket=null
    (client as any).socket = null;
    (client as any).setupPolls();

    // Step 2: clarificationInterval and rankingInterval are now active
    expect((client as any).clarificationInterval).not.toBeNull();
    expect((client as any).rankingInterval).not.toBeNull();

    // Step 3: Socket reconnects — fresh server accepts the connection
    WS.clean();
    const freshServer = new WS(`ws://${options.locationHost}/events/`, {
      selectProtocol: () => 'com.omegaup.events',
      jsonProtocol: true,
    });

    client.shouldRetry = true;
    (client as any).connectSocket().catch(() => {});
    jest.runOnlyPendingTimers();
    await freshServer.connected;

    // Step 4: onopen fires — polling intervals must be cleared
    expect((client as any).clarificationInterval).toBeNull();
    expect((client as any).rankingInterval).toBeNull();
  });

  it('should not leak polling intervals during reconnect cycles with setupPolls', async () => {
    const client = new EventsSocket({ ...options, disableSockets: false });

    // === Cycle 1: fail → poll → reconnect → clear ===

    // Simulate connection failure / fallback
    (client as any).socket = null;
    (client as any).setupPolls();

    const clarificationInterval1 = (client as any).clarificationInterval;
    const rankingInterval1 = (client as any).rankingInterval;

    expect(clarificationInterval1).not.toBeNull();
    expect(rankingInterval1).not.toBeNull();

    // Reconnect — fresh server accepts the connection
    WS.clean();
    let freshServer = new WS(`ws://${options.locationHost}/events/`, {
      selectProtocol: () => 'com.omegaup.events',
      jsonProtocol: true,
    });
    client.shouldRetry = true;
    (client as any).connectSocket().catch(() => {});
    jest.runOnlyPendingTimers();
    await freshServer.connected;

    // Intervals must be cleared after onopen
    expect((client as any).clarificationInterval).toBeNull();
    expect((client as any).rankingInterval).toBeNull();

    // === Cycle 2: fail → poll → reconnect → clear ===

    // Capture current (null) before next failure
    const prevClarification2 = (client as any).clarificationInterval;
    const prevRanking2 = (client as any).rankingInterval;

    // Simulate next failure and fallback
    freshServer.close();
    (client as any).socket = null;
    (client as any).setupPolls();

    // New intervals must be non-null and different from the previous (null) ones
    expect((client as any).clarificationInterval).not.toBeNull();
    expect((client as any).rankingInterval).not.toBeNull();
    expect((client as any).clarificationInterval).not.toBe(prevClarification2);
    expect((client as any).rankingInterval).not.toBe(prevRanking2);

    // Reconnect again
    WS.clean();
    freshServer = new WS(`ws://${options.locationHost}/events/`, {
      selectProtocol: () => 'com.omegaup.events',
      jsonProtocol: true,
    });
    client.shouldRetry = true;
    (client as any).connectSocket().catch(() => {});
    jest.runOnlyPendingTimers();
    await freshServer.connected;

    expect((client as any).clarificationInterval).toBeNull();
    expect((client as any).rankingInterval).toBeNull();

    // === Cycle 3: fail → poll → reconnect → clear ===

    const prevClarification3 = (client as any).clarificationInterval;
    const prevRanking3 = (client as any).rankingInterval;

    freshServer.close();
    (client as any).socket = null;
    (client as any).setupPolls();

    expect((client as any).clarificationInterval).not.toBeNull();
    expect((client as any).rankingInterval).not.toBeNull();
    expect((client as any).clarificationInterval).not.toBe(prevClarification3);
    expect((client as any).rankingInterval).not.toBe(prevRanking3);

    // Reconnect a third time
    WS.clean();
    freshServer = new WS(`ws://${options.locationHost}/events/`, {
      selectProtocol: () => 'com.omegaup.events',
      jsonProtocol: true,
    });
    client.shouldRetry = true;
    (client as any).connectSocket().catch(() => {});
    jest.runOnlyPendingTimers();
    await freshServer.connected;

    expect((client as any).clarificationInterval).toBeNull();
    expect((client as any).rankingInterval).toBeNull();

    // Clean up keepalive timer so afterEach's runOnlyPendingTimers doesn't fire on a closed socket
    (client as any).onclose();
  });

  it('should commit the polled scoreboard to the ranking store', async () => {
    mocked(onRankingChanged, true).mockReset();
    mocked(onRankingEvents, false).mockReset();
    mocked(createChart, false).mockReset();

    const ranking: types.ScoreboardRankingEntry[] = [
      {
        classname: 'user-rank-unranked',
        country: 'MX',
        is_invited: true,
        place: 1,
        problems: [],
        total: { penalty: 20, points: 100 },
        username: 'omegaUp',
      },
    ];
    const miniRankingUsers = [
      {
        classname: 'user-rank-unranked',
        country: 'MX',
        position: 1,
        penalty: 20,
        points: 100,
        username: 'omegaUp',
      },
    ];
    const lastTimeUpdated = new Date(1674625378734);

    mocked(onRankingChanged, true).mockReturnValue({
      users: miniRankingUsers,
      ranking,
      currentRanking: { omegaUp: 0 },
      maxPoints: 200,
      lastTimeUpdated,
    });
    mocked(onRankingEvents, false).mockReturnValue({
      series: [
        {
          type: 'line',
          rank: 0,
          data: [[1674625378734, 100]],
          name: 'omegaUp',
          step: 'right',
        },
      ],
      navigatorData: [[1674625378734, 100]],
    });

    rankingStore.commit('updateRanking', []);
    rankingStore.commit('updateMiniRankingUsers', []);
    rankingStore.commit('updateLastTimeUpdated', null);

    const client = new EventsSocket({ ...options, disableSockets: false });
    (client as any).socket = null;
    (client as any).setupPolls();
    await flushPromises();

    // The socket path commits all three of these; the fallback used to call
    // onRankingChanged and drop the result on the floor.
    expect(rankingStore.state.ranking).toEqual(ranking);
    expect(rankingStore.state.miniRankingUsers).toEqual(miniRankingUsers);
    expect(rankingStore.state.lastTimeUpdated).toEqual(lastTimeUpdated);
    expect(createChart).toHaveBeenCalled();

    stopPolling(client);
  });

  it('should route virtual contests through onVirtualRankingChanged while polling', async () => {
    mocked(onRankingChanged, true).mockReset();
    mocked(onVirtualRankingChanged, false).mockReset();

    const client = new EventsSocket({
      ...options,
      disableSockets: false,
      isVirtual: true,
      originalProblemsetId: 2,
    });
    (client as any).socket = null;
    (client as any).setupPolls();
    await flushPromises();

    expect(onVirtualRankingChanged).toHaveBeenCalled();
    expect(onRankingChanged).not.toHaveBeenCalled();

    stopPolling(client);
  });

  it('should apply remoteTimeAdapter to polled scoreboards in refreshRanking', async () => {
    mocked(onRankingChanged, true).mockReset();
    mocked(onRankingEvents, false).mockReset();
    mocked(onRankingChanged, true).mockReturnValue({
      users: [],
      ranking: [],
      currentRanking: {},
      maxPoints: 100,
      lastTimeUpdated: new Date(0),
    });
    mocked(onRankingEvents, false).mockReturnValue({
      series: [],
      navigatorData: [],
    });

    fetchMock.mockIf(/^\/api\/.*/, (req: Request) => {
      if (req.url == '/api/contest/clarifications/') {
        return Promise.resolve({
          status: 200,
          body: JSON.stringify({
            clarifications: [],
            status: 'ok',
          }),
        });
      } else if (req.url == '/api/problemset/scoreboard/') {
        return Promise.resolve({
          status: 200,
          body: JSON.stringify({
            finish_time: 3000,
            problems: [],
            ranking: [],
            start_time: 1000,
            time: 2000,
            title: 'someTitle',
            status: 'ok',
          }),
        });
      } else if (req.url == '/api/problemset/scoreboardEvents/') {
        return Promise.resolve({
          status: 200,
          body: JSON.stringify({
            events: [],
            status: 'ok',
          }),
        });
      }
      return Promise.resolve({
        ok: false,
        status: 404,
        body: JSON.stringify({
          status: 'error',
          error: `Invalid call to "${req.url}" in test`,
          errorcode: 403,
        }),
      });
    });

    const deltaMs = 5000;
    time._setRemoteDeltaTime(deltaMs);
    const client = new EventsSocket({ ...options, disableSockets: false });
    try {
      (client as any).socket = null;
      (client as any).setupPolls();
      await flushPromises();

      expect(onRankingChanged).toHaveBeenCalledWith(
        expect.objectContaining({
          scoreboard: expect.objectContaining({
            start_time: new Date(1000 * 1000 + deltaMs),
            time: new Date(2000 * 1000 + deltaMs),
            finish_time: new Date(3000 * 1000 + deltaMs),
          }),
        }),
      );
    } finally {
      time._setRemoteDeltaTime(0);
      stopPolling(client);
    }
  });

  it('should start polling when the socket gives up reconnecting', () => {
    const client = new EventsSocket({ ...options, disableSockets: false });

    // A socket that connected once and then dropped for good: the retry
    // budget is spent, so onclose takes the give-up branch.
    client.shouldRetry = true;
    client.retries = 0;
    (client as any).onclose();
    expect(client.socketStatus).toEqual(SocketStatus.Failed);

    jest.advanceTimersByTime(30000);
    expect((client as any).clarificationInterval).not.toBeNull();
    expect((client as any).rankingInterval).not.toBeNull();

    stopPolling(client);
  });

  it('should arm the fallback only once across repeated close events', () => {
    const client = new EventsSocket({ ...options, disableSockets: false });

    client.shouldRetry = true;
    client.retries = 0;
    (client as any).onclose();
    jest.advanceTimersByTime(30000);

    const clarificationInterval = (client as any).clarificationInterval;
    const rankingInterval = (client as any).rankingInterval;
    expect(clarificationInterval).not.toBeNull();
    expect(rankingInterval).not.toBeNull();

    (client as any).onclose();
    jest.advanceTimersByTime(30000);

    expect((client as any).clarificationInterval).toBe(clarificationInterval);
    expect((client as any).rankingInterval).toBe(rankingInterval);

    stopPolling(client);
  });

  it('should delay the first fallback poll with jitter after a close', () => {
    const randomSpy = jest.spyOn(Math, 'random').mockReturnValue(0.5);
    const client = new EventsSocket({ ...options, disableSockets: false });
    const setupPollsSpy = jest.spyOn(client as any, 'setupPolls');

    client.shouldRetry = true;
    client.retries = 0;
    (client as any).onclose();
    expect(setupPollsSpy).not.toHaveBeenCalled();

    // A second close must neither add another timer nor postpone the first.
    jest.advanceTimersByTime(10000);
    (client as any).onclose();
    jest.advanceTimersByTime(4999);
    expect(setupPollsSpy).not.toHaveBeenCalled();

    jest.advanceTimersByTime(1);
    expect(setupPollsSpy).toHaveBeenCalledTimes(1);

    jest.advanceTimersByTime(30000);
    expect(setupPollsSpy).toHaveBeenCalledTimes(1);

    stopPolling(client);
    randomSpy.mockRestore();
  });

  it('should not trigger an early poll when the initial connect fails', async () => {
    const randomSpy = jest.spyOn(Math, 'random').mockReturnValue(0.5);
    const consoleErrorSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    const client = new EventsSocket({
      ...options,
      disableSockets: false,
      intervalInMilliseconds: 10000,
    });
    const setupPollsSpy = jest.spyOn(client as any, 'setupPolls');

    server?.close();
    client.connect();
    // Wait for the failed connection attempt to fire onclose and reject
    // connectSocket(), triggering both onclose() and connect().catch().
    jest.advanceTimersByTime(100);
    await new Promise((resolve) =>
      jest.requireActual('timers').setImmediate(resolve),
    );
    expect(consoleErrorSpy).toHaveBeenCalledTimes(1);

    // Even past intervalInMilliseconds / 2 (5s), the poll must wait for the
    // jitter delay (15s) scheduled by schedulePolls().
    jest.advanceTimersByTime(14899);
    expect(setupPollsSpy).not.toHaveBeenCalled();

    jest.advanceTimersByTime(101);
    expect(setupPollsSpy).toHaveBeenCalledTimes(1);

    stopPolling(client);
    consoleErrorSpy.mockRestore();
    randomSpy.mockRestore();
  });

  it('should cancel the delayed poll on reconnect', async () => {
    const randomSpy = jest.spyOn(Math, 'random').mockReturnValue(0.5);
    const client = new EventsSocket({ ...options, disableSockets: false });
    const setupPollsSpy = jest.spyOn(client as any, 'setupPolls');

    // The last retry is spent here; it reconnects well before the poll is due.
    client.shouldRetry = true;
    client.retries = 1;
    (client as any).onclose();
    expect(client.retries).toEqual(0);
    expect((client as any).pollJitterTimeout).not.toBeNull();

    jest.advanceTimersByTime(200);
    await server?.connected;

    expect(client.socketStatus).toEqual(SocketStatus.Connected);
    expect(client.retries).toEqual(0);
    expect((client as any).pollJitterTimeout).toBeNull();

    jest.advanceTimersByTime(30000);
    expect(setupPollsSpy).not.toHaveBeenCalled();

    randomSpy.mockRestore();
  });

  it('should not reset the retries when the connection closes before being stable', async () => {
    const client = new EventsSocket({ ...options, disableSockets: false });
    client.retries = 5;
    client.connect();
    jest.advanceTimersByTime(100);
    await server?.connected;
    expect(client.socketStatus).toEqual(SocketStatus.Connected);

    jest.advanceTimersByTime(59000);
    expect(client.retries).toEqual(5);

    // Keep the reconnect from opening a new socket, so that only a timer
    // leaked by the closed connection could restore the budget.
    const connectSocketSpy = jest
      .spyOn(client as any, 'connectSocket')
      .mockResolvedValue(undefined);
    server?.close();
    jest.advanceTimersByTime(100);
    expect(client.retries).toEqual(4);

    jest.advanceTimersByTime(60000);
    expect(connectSocketSpy).toHaveBeenCalledTimes(1);
    expect(client.retries).toEqual(4);

    stopPolling(client);
  });

  it('should reset the retries once the connection has been stable', async () => {
    const client = new EventsSocket({ ...options, disableSockets: false });
    client.retries = 0;
    client.connect();
    jest.advanceTimersByTime(100);
    await server?.connected;
    expect(client.socketStatus).toEqual(SocketStatus.Connected);
    expect(client.retries).toEqual(0);

    jest.advanceTimersByTime(60000);
    expect(client.socketStatus).toEqual(SocketStatus.Connected);
    expect(client.retries).toEqual(10);
  });

  it('should arm the fallback while a reconnect is still in progress', async () => {
    const client = new EventsSocket({ ...options, disableSockets: false });

    (client as any).connectSocket().catch(() => {});
    expect((client as any).socket.readyState).toEqual(WebSocket.CONNECTING);
    (client as any).setupPolls();

    expect((client as any).pollingActive).toEqual(true);
    expect((client as any).clarificationInterval).not.toBeNull();
    expect((client as any).rankingInterval).not.toBeNull();

    // Once the attempt succeeds the fallback is no longer needed.
    jest.advanceTimersByTime(100);
    await server?.connected;
    expect((client as any).pollingActive).toEqual(false);
    expect((client as any).clarificationInterval).toBeNull();
    expect((client as any).rankingInterval).toBeNull();
  });

  it('should spend the whole retry budget on repeated reconnect failures', () => {
    const client = new EventsSocket({ ...options, disableSockets: false });

    // connectSocket used to clear shouldRetry on every attempt, so the first
    // failed reconnect fell through to the give-up branch and the remaining
    // nine retries were never spent.
    client.shouldRetry = true;
    (client as any).connectSocket().catch(() => {});
    expect(client.shouldRetry).toEqual(true);

    (client as any).onclose();
    expect(client.retries).toEqual(9);
    expect(client.socketStatus).toEqual(SocketStatus.Waiting);

    (client as any).onclose();
    expect(client.retries).toEqual(8);
    expect(client.socketStatus).toEqual(SocketStatus.Waiting);

    stopPolling(client);
  });

  it('should handle a socket when server sends /run/update/ message', async () => {
    const socket = new EventsSocket({ ...options, disableSockets: false });

    socket.connect();
    jest.runOnlyPendingTimers();
    await server?.connected;

    const localVue = createLocalVue();
    localVue.use(Vuex);
    const store = new Vuex.Store(runsStoreConfig);

    server?.send({
      message: '/run/update/',
      run: {
        alias: 'hello',
        classname: 'user-rank-unranked',
        country: 'MX',
        guid: 'abcdef',
        language: 'py2',
        memory: 10240,
        penalty: 20,
        runtime: 1,
        score: 100,
        status: 'ready',
        submit_delay: 1,
        time: new Date(0),
        username: 'omegaUp',
        verdict: 'AC',
      } as types.Run,
    });

    expect(socket.socketStatus).toEqual(SocketStatus.Connected);
    expect(store.state.runs).toHaveLength(1);
    expect(store.state.runs[0]['alias']).toBe('hello');
    expect(store.state.runs[0]['classname']).toBe('user-rank-unranked');
  });

  it('should fill in the country and classname of a /run/update/ message from the ranking', async () => {
    const socket = new EventsSocket({ ...options, disableSockets: false });

    socket.connect();
    jest.runOnlyPendingTimers();
    await server?.connected;

    const store = new Vuex.Store(runsStoreConfig);
    rankingStore.commit('updateRanking', [
      {
        classname: 'user-rank-expert',
        country: 'MX',
        is_invited: true,
        problems: [],
        total: { penalty: 0, points: 0 },
        username: 'contestant',
      },
    ]);

    server?.send({
      message: '/run/update/',
      run: {
        alias: 'hello',
        contest_score: 100,
        guid: 'fedcba',
        language: 'py3',
        memory: 10240,
        penalty: 20,
        runtime: 1,
        score: 1,
        score_by_group: {},
        status: 'ready',
        submit_delay: 1,
        time: 0,
        username: 'contestant',
        verdict: 'AC',
      },
    });

    const run = store.state.runs.find((run) => run.guid === 'fedcba');
    expect(run?.country).toBe('MX');
    expect(run?.classname).toBe('user-rank-expert');

    rankingStore.commit('updateRanking', []);
  });

  it('should handle a socket when server sends /clarification/update/ message', async () => {
    const socket = new EventsSocket({ ...options, disableSockets: false });

    socket.connect();
    jest.runOnlyPendingTimers();
    await server?.connected;

    const localVue = createLocalVue();
    localVue.use(Vuex);
    const clarificationStore = new Vuex.Store(clarificationStoreConfig);

    server?.send({
      message: '/clarification/update/',
      clarification: {
        answer: 'some answer',
        assignment_alias: 'assignment_01',
        author: 'user_1',
        clarification_id: 1,
        contest_alias: 'contest_alias',
        message: 'some message',
        problem_alias: 'problem_alias',
        public: true,
        time: new Date(0),
      } as types.Clarification,
    });

    expect(socket.socketStatus).toEqual(SocketStatus.Connected);
    expect(clarificationStore.state.clarifications).toHaveLength(1);
    expect(clarificationStore.state.clarifications[0]['answer']).toBe(
      'some answer',
    );
    expect(clarificationStore.state.clarifications[0]['message']).toBe(
      'some message',
    );
  });

  it('should handle a socket when server sends /scoreboard/update/ message', async () => {
    const socket = new EventsSocket({ ...options, disableSockets: false });

    socket.connect();
    jest.runOnlyPendingTimers();
    await server?.connected;

    const onRankingChangedMock = mocked(onRankingChanged, true);
    const onRankingEventsMock = mocked(onRankingEvents, false);
    onRankingChangedMock.mockReturnValueOnce({
      users: [],
      ranking: [],
      currentRanking: { omegaUp: 0 },
      maxPoints: 300,
      lastTimeUpdated: new Date(0),
    });
    onRankingEventsMock.mockReturnValueOnce({
      series: [
        {
          type: 'line',
          rank: 0,
          data: [
            [1674625311000, 0],
            [1674625378000, 0],
            [1674625378734, 100],
          ],
          name: 'test-user',
          step: 'right',
        },
      ],
      navigatorData: [
        [1674625311000, 0],
        [1674625378000, 0],
        [1674625378734, 100],
      ],
    });
    server?.send({
      message: '/scoreboard/update/',
      scoreboard: {
        problems: [
          { alias: 'problem_1', order: 1 },
          { alias: 'problem_2', order: 2 },
          { alias: 'problem_3', order: 3 },
        ],
        ranking: [
          {
            classname: 'user-rank-unranked',
            country: 'MX',
            is_invited: true,
            problems: [
              {
                alias: 'problem_1',
                penalty: 20,
                percent: 1,
                points: 100,
                runs: 1,
              },
              {
                alias: 'problem_2',
                penalty: 10,
                percent: 1,
                points: 100,
                runs: 4,
              },
              {
                alias: 'problem_3',
                penalty: 30,
                percent: 1,
                points: 100,
                runs: 5,
              },
            ],
            total: { penalty: 20, points: 100 },
            username: 'omegaUp',
          },
        ],
        title: 'omegaUp',
        time: 0,
        start_time: 0,
        finish_time: 0,
      },
    });

    expect(socket.socketStatus).toEqual(SocketStatus.Connected);

    expect(onRankingChanged).toHaveBeenCalledWith({
      currentUsername: 'omegaUp',
      scoreMode: ScoreMode.Partial,
      navbarProblems: [
        {
          acceptsSubmissions: true,
          alias: 'problem_alias',
          bestScore: 100,
          hasRuns: true,
          maxScore: 100,
          text: 'A. Problem',
        },
        {
          acceptsSubmissions: true,
          alias: 'problem_alias_2',
          bestScore: 80,
          hasRuns: true,
          maxScore: 100,
          text: 'B. Problem 2',
        },
      ],
      scoreboard: {
        finish_time: new Date(0),
        problems: [
          {
            alias: 'problem_1',
            order: 1,
          },
          {
            alias: 'problem_2',
            order: 2,
          },
          {
            alias: 'problem_3',
            order: 3,
          },
        ],
        ranking: [
          {
            classname: 'user-rank-unranked',
            country: 'MX',
            is_invited: true,
            problems: [
              {
                alias: 'problem_1',
                penalty: 20,
                percent: 1,
                points: 100,
                runs: 1,
              },
              {
                alias: 'problem_2',
                penalty: 10,
                percent: 1,
                points: 100,
                runs: 4,
              },
              {
                alias: 'problem_3',
                penalty: 30,
                percent: 1,
                points: 100,
                runs: 5,
              },
            ],
            total: {
              penalty: 20,
              points: 100,
            },
            username: 'omegaUp',
          },
        ],
        start_time: new Date(0),
        time: new Date(0),
        title: 'omegaUp',
      },
    });
    expect(onRankingChanged).toHaveBeenCalled();
  });

  it('should handle a socket when server sends /contest/problem/update/ with type added', async () => {
    const uiInfoSpy = jest.spyOn(ui, 'info');
    const onProblemListChangedMock = jest.fn();
    const socket = new EventsSocket({
      ...options,
      disableSockets: false,
      onProblemListChanged: onProblemListChangedMock,
    });

    socket.connect();
    jest.runOnlyPendingTimers();
    await server?.connected;

    server?.send({
      message: '/contest/problem/update/',
      type: 'added',
      contest_alias: 'hello',
      problem_alias: 'problem_alias',
    });

    expect(socket.socketStatus).toEqual(SocketStatus.Connected);
    expect(uiInfoSpy).toHaveBeenCalledWith(
      'Actualización del concurso: El problema "problem_alias" fue agregado a este concurso.',
    );
    expect(onProblemListChangedMock).toHaveBeenCalledTimes(1);

    uiInfoSpy.mockRestore();
  });

  it('should handle a socket when server sends /contest/problem/update/ with type modified', async () => {
    const uiInfoSpy = jest.spyOn(ui, 'info');
    const onProblemListChangedMock = jest.fn();
    const socket = new EventsSocket({
      ...options,
      disableSockets: false,
      onProblemListChanged: onProblemListChangedMock,
    });

    socket.connect();
    jest.runOnlyPendingTimers();
    await server?.connected;

    server?.send({
      message: '/contest/problem/update/',
      type: 'modified',
      contest_alias: 'hello',
      problem_alias: 'problem_alias',
    });

    expect(socket.socketStatus).toEqual(SocketStatus.Connected);
    expect(uiInfoSpy).toHaveBeenCalledWith(
      'Actualización del concurso: El problema "problem_alias" fue actualizado. Por favor recarga la página.',
    );
    expect(onProblemListChangedMock).toHaveBeenCalledTimes(1);

    uiInfoSpy.mockRestore();
  });

  it('should handle a socket when server sends /contest/problem/update/ with type removed', async () => {
    const uiInfoSpy = jest.spyOn(ui, 'info');
    const onProblemListChangedMock = jest.fn();
    const socket = new EventsSocket({
      ...options,
      disableSockets: false,
      onProblemListChanged: onProblemListChangedMock,
    });

    socket.connect();
    jest.runOnlyPendingTimers();
    await server?.connected;

    server?.send({
      message: '/contest/problem/update/',
      type: 'removed',
      contest_alias: 'hello',
      problem_alias: 'problem_alias',
    });

    expect(socket.socketStatus).toEqual(SocketStatus.Connected);
    expect(uiInfoSpy).toHaveBeenCalledWith(
      'Actualización del concurso: El problema "problem_alias" fue eliminado de este concurso.',
    );
    expect(onProblemListChangedMock).toHaveBeenCalledTimes(1);

    uiInfoSpy.mockRestore();
  });

  it('should not call callback for /contest/problem/update/ when onProblemListChanged is not provided', async () => {
    const uiInfoSpy = jest.spyOn(ui, 'info');
    const socket = new EventsSocket({
      ...options,
      disableSockets: false,
      // onProblemListChanged is intentionally not provided
    });

    socket.connect();
    jest.runOnlyPendingTimers();
    await server?.connected;

    server?.send({
      message: '/contest/problem/update/',
      type: 'added',
      contest_alias: 'hello',
      problem_alias: 'problem_alias',
    });

    expect(socket.socketStatus).toEqual(SocketStatus.Connected);
    expect(uiInfoSpy).toHaveBeenCalledWith(
      'Actualización del concurso: El problema "problem_alias" fue agregado a este concurso.',
    );

    uiInfoSpy.mockRestore();
  });

  it('should ignore /contest/problem/update/ with unknown type', async () => {
    const uiInfoSpy = jest.spyOn(ui, 'info');
    const onProblemListChangedMock = jest.fn();
    const socket = new EventsSocket({
      ...options,
      disableSockets: false,
      onProblemListChanged: onProblemListChangedMock,
    });

    socket.connect();
    jest.runOnlyPendingTimers();
    await server?.connected;

    server?.send({
      message: '/contest/problem/update/',
      type: 'unknown_type',
      contest_alias: 'hello',
      problem_alias: 'problem_alias',
    });

    expect(socket.socketStatus).toEqual(SocketStatus.Connected);
    expect(uiInfoSpy).not.toHaveBeenCalled();
    expect(onProblemListChangedMock).not.toHaveBeenCalled();

    uiInfoSpy.mockRestore();
  });
});

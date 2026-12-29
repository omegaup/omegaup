import * as api from '../api';
import { types } from '../api_types';
import {
  MAX_STATUS_POLL_RETRIES,
  showSubmission,
  SubmissionRequest,
  updateRun,
} from './submissions';

describe('submissions', () => {
  const mockCreateObjectURL = jest.fn();
  const mockRevokeObjectURL = jest.fn();
  global.URL.createObjectURL = mockCreateObjectURL;
  (global.URL as any).revokeObjectURL = mockRevokeObjectURL;

  beforeEach(() => {
    mockCreateObjectURL.mockReset();
    mockRevokeObjectURL.mockReset();
  });

  it('Should handle showSubmissions function', () => {
    const request: SubmissionRequest = {
      guid: '78099022574726af861839e1b4210188',
      hash: '#problems/test/show-run:78099022574726af861839e1b4210188',
      isAdmin: false,
    };
    const runDetails: types.RunDetails = {
      admin: false,
      alias: 'test',
      cases: {
        statement_001: {
          in: '6\n2 3 2 3 2 4',
          out: '10',
        },
      },
      guid: '78099022574726af861839e1b4210188',
      language: 'py2',
      show_diff: 'none',
      feedback: [],
    };
    const formattedRunDetails = showSubmission({ request, runDetails });
    expect(formattedRunDetails).toEqual({
      admin: false,
      alias: 'test',
      cases: { statement_001: { in: '6\n2 3 2 3 2 4', out: '10' } },
      feedback: [],
      guid: '78099022574726af861839e1b4210188',
      judged_by: '',
      language: 'py2',
      logs: '',
      show_diff: 'none',
      source_link: false,
      source_name: 'Main.py2',
    });
  });

  it('Should revoke previous Object URL when viewing a new submission', () => {
    const firstUrl = 'blob:http://localhost/first-url';
    const secondUrl = 'blob:http://localhost/second-url';
    mockCreateObjectURL
      .mockReturnValueOnce(firstUrl)
      .mockReturnValueOnce(secondUrl);

    const request: SubmissionRequest = {
      guid: '78099022574726af861839e1b4210188',
      isAdmin: false,
    };
    const runDetails: types.RunDetails = {
      admin: false,
      alias: 'test',
      cases: {},
      guid: '78099022574726af861839e1b4210188',
      language: 'py3',
      show_diff: 'none',
      feedback: [],
    };

    // First call — should create URL but not revoke anything
    const firstResult = showSubmission({ request, runDetails });
    expect(mockCreateObjectURL).toHaveBeenCalledTimes(1);
    expect(mockRevokeObjectURL).not.toHaveBeenCalled();
    expect(firstResult.source_url).toBe(firstUrl);

    // Second call — should revoke the first URL before creating a new one
    const secondResult = showSubmission({ request, runDetails });
    expect(mockCreateObjectURL).toHaveBeenCalledTimes(2);
    expect(mockRevokeObjectURL).toHaveBeenCalledTimes(1);
    expect(mockRevokeObjectURL).toHaveBeenCalledWith(firstUrl);
    expect(secondResult.source_url).toBe(secondUrl);
  });

  describe('updateRun status polling', () => {
    const flushPromises = () =>
      new Promise((resolve) =>
        jest.requireActual('timers').setImmediate(resolve),
      );

    const makeRun = (guid: string, status: string): types.Run => ({
      guid,
      submit_delay: 0,
      username: 'test_user',
      classname: 'user-rank-unranked',
      country: 'xx',
      execution: 'EXECUTION_JUDGE_ERROR',
      status,
      status_memory: 'MEMORY_NOT_AVAILABLE',
      status_runtime: 'RUNTIME_NOT_AVAILABLE',
      alias: 'test',
      time: new Date(0),
      output: 'OUTPUT_INTERRUPTED',
      penalty: 0,
      runtime: 0,
      memory: 0,
      verdict: 'JE',
      score: 0,
      language: 'py3',
    });

    let statusSpy: jest.SpyInstance;

    beforeEach(() => {
      jest.useFakeTimers();
      statusSpy = jest.spyOn(api.Run, 'status');
    });

    afterEach(() => {
      statusSpy.mockRestore();
      jest.useRealTimers();
    });

    it('Should poll a pending run only once per interval', async () => {
      const guid = 'dedup0000000000000000000000000001';
      statusSpy.mockResolvedValue(makeRun(guid, 'ready'));

      // The submission and three socket updates for the same run.
      for (const status of ['new', 'waiting', 'compiling', 'running']) {
        updateRun({ run: makeRun(guid, status) });
      }

      jest.advanceTimersByTime(5000);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(1);

      // The run is ready, so polling stops.
      jest.advanceTimersByTime(20000);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(1);
    });

    it('Should keep polling while the run is pending', async () => {
      const guid = 'dedup0000000000000000000000000002';
      statusSpy
        .mockResolvedValueOnce(makeRun(guid, 'compiling'))
        .mockResolvedValueOnce(makeRun(guid, 'running'))
        .mockResolvedValue(makeRun(guid, 'ready'));

      updateRun({ run: makeRun(guid, 'new') });
      for (let i = 1; i <= 3; i++) {
        // A socket update in the middle must not start a second chain.
        updateRun({ run: makeRun(guid, 'waiting') });
        jest.advanceTimersByTime(5000);
        await flushPromises();
        expect(statusSpy).toHaveBeenCalledTimes(i);
      }

      jest.advanceTimersByTime(20000);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(3);
    });

    it('Should stop polling when a socket update marks the run ready', async () => {
      const guid = 'dedup0000000000000000000000000004';
      statusSpy.mockResolvedValue(makeRun(guid, 'ready'));

      // The submission schedules a status poll for 5 seconds later.
      updateRun({ run: makeRun(guid, 'new') });
      jest.advanceTimersByTime(2000);
      await flushPromises();
      expect(statusSpy).not.toHaveBeenCalled();

      // The run becomes ready through the socket while that poll is
      // scheduled.
      updateRun({ run: makeRun(guid, 'ready') });

      // The poll that was already scheduled runs once, gets the ready
      // status and does not schedule another one.
      jest.advanceTimersByTime(3000);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(1);

      jest.advanceTimersByTime(60000);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(1);
    });

    it('Should retry a failed request with backoff', async () => {
      const guid = 'dedup0000000000000000000000000003';
      const networkError = { status: 'error', error: 'network' };
      statusSpy
        .mockRejectedValueOnce(networkError)
        .mockRejectedValueOnce(networkError)
        .mockResolvedValueOnce(makeRun(guid, 'running'))
        .mockResolvedValue(makeRun(guid, 'ready'));

      updateRun({ run: makeRun(guid, 'new') });
      jest.advanceTimersByTime(5000);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(1);

      // The first retry waits 10 seconds.
      jest.advanceTimersByTime(9999);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(1);
      jest.advanceTimersByTime(1);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(2);

      // The second retry waits 20 seconds, and succeeds.
      jest.advanceTimersByTime(20000);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(3);

      // After a success, the run is polled every 5 seconds again.
      jest.advanceTimersByTime(5000);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(4);

      jest.advanceTimersByTime(60000);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(4);
    });

    it('Should not start a second chain while waiting to retry', async () => {
      const guid = 'dedup0000000000000000000000000005';
      statusSpy
        .mockRejectedValueOnce({ status: 'error', error: 'network' })
        .mockResolvedValue(makeRun(guid, 'ready'));

      updateRun({ run: makeRun(guid, 'new') });
      jest.advanceTimersByTime(5000);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(1);

      // A socket update during the backoff doesn't schedule its own poll.
      updateRun({ run: makeRun(guid, 'waiting') });
      jest.advanceTimersByTime(5000);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(1);

      jest.advanceTimersByTime(5000);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(2);

      jest.advanceTimersByTime(60000);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(2);
    });

    it('Should stop retrying after the limit and allow polling again later', async () => {
      const guid = 'dedup0000000000000000000000000006';
      statusSpy.mockRejectedValue({ status: 'error', error: 'network' });

      updateRun({ run: makeRun(guid, 'new') });
      // The first request after 5 seconds, then retries after 10, 20, 40
      // and 80 seconds.
      for (const delay of [5000, 10000, 20000, 40000, 80000]) {
        jest.advanceTimersByTime(delay);
        await flushPromises();
      }
      expect(statusSpy).toHaveBeenCalledTimes(1 + MAX_STATUS_POLL_RETRIES);

      // No more requests once the limit is reached.
      jest.advanceTimersByTime(600000);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(1 + MAX_STATUS_POLL_RETRIES);

      // A later update for the run starts polling again.
      statusSpy.mockResolvedValue(makeRun(guid, 'ready'));
      updateRun({ run: makeRun(guid, 'waiting') });
      jest.advanceTimersByTime(5000);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(2 + MAX_STATUS_POLL_RETRIES);
    });
  });

  describe('status polling and the socket', () => {
    const flushPromises = () =>
      new Promise((resolve) =>
        jest.requireActual('timers').setImmediate(resolve),
      );

    const makeRun = (guid: string, status: string): types.Run => ({
      guid,
      submit_delay: 0,
      username: 'test_user',
      classname: 'user-rank-unranked',
      country: 'xx',
      execution: 'EXECUTION_JUDGE_ERROR',
      status,
      status_memory: 'MEMORY_NOT_AVAILABLE',
      status_runtime: 'RUNTIME_NOT_AVAILABLE',
      alias: 'test',
      time: new Date(0),
      output: 'OUTPUT_INTERRUPTED',
      penalty: 0,
      runtime: 0,
      memory: 0,
      verdict: 'JE',
      score: 0,
      language: 'py3',
    });

    const guid = 'socket00000000000000000000000001';

    // The polling state and the socket status live in module-level state, so
    // each test loads fresh copies of the modules.
    let submissions: typeof import('./submissions');
    let socketStoreModule: typeof import('./socketStore');
    let statusSpy: jest.SpyInstance;

    const setSocketStatus = (status: string) =>
      socketStoreModule.default.commit('updateSocketStatus', status);

    // Returns the given statuses in order, then 'ready'.
    const respondWith = (...statuses: string[]) => {
      for (const status of statuses) {
        statusSpy.mockResolvedValueOnce(makeRun(guid, status));
      }
      statusSpy.mockResolvedValue(makeRun(guid, 'ready'));
    };

    const advance = async (ms: number) => {
      jest.advanceTimersByTime(ms);
      await flushPromises();
    };

    beforeEach(() => {
      jest.useFakeTimers();
      jest.resetModules();
      submissions = require('./submissions');
      socketStoreModule = require('./socketStore');
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      statusSpy = jest.spyOn(require('../api').Run, 'status');
    });

    afterEach(() => {
      statusSpy.mockRestore();
      jest.useRealTimers();
    });

    it('Should not poll while the socket is connected and sending updates', async () => {
      respondWith();
      setSocketStatus(socketStoreModule.SocketStatus.Connected);

      // The submission and the socket updates for the run, each arriving
      // before the socket counts as silent.
      for (const status of ['new', 'waiting', 'compiling', 'ready']) {
        submissions.updateRun({ run: makeRun(guid, status) });
        await advance(4000);
      }
      await advance(60000);
      expect(statusSpy).not.toHaveBeenCalled();
    });

    it('Should poll a run the connected socket is silent about, backing off', async () => {
      respondWith(...Array(6).fill('running'));
      setSocketStatus(socketStoreModule.SocketStatus.Connected);

      submissions.updateRun({ run: makeRun(guid, 'new') });
      // Requests 5, 10, 20, 40, 80 and 140 seconds after the submission:
      // the wait doubles after each poll, up to a minute.
      let elapsed = 0;
      for (const [i, at] of [5, 10, 20, 40, 80, 140].entries()) {
        await advance(at * 1000 - elapsed - 1);
        expect(statusSpy).toHaveBeenCalledTimes(i);
        await advance(1);
        expect(statusSpy).toHaveBeenCalledTimes(i + 1);
        elapsed = at * 1000;
      }
      // The 7th request says 'ready', and polling stops.
      await advance(60000);
      expect(statusSpy).toHaveBeenCalledTimes(7);
      await advance(600000);
      expect(statusSpy).toHaveBeenCalledTimes(7);
    });

    it('Should restart the silence timer on each socket update', async () => {
      respondWith('running', 'running');
      setSocketStatus(socketStoreModule.SocketStatus.Connected);

      submissions.updateRun({ run: makeRun(guid, 'new') });
      await advance(4000);
      submissions.updateRun({ run: makeRun(guid, 'waiting') });
      await advance(4999);
      expect(statusSpy).not.toHaveBeenCalled();
      await advance(1);
      expect(statusSpy).toHaveBeenCalledTimes(1);

      // The poll says the run is still pending, so the next one waits 5 s.
      // A socket update in between starts the count again.
      await advance(3000);
      submissions.updateRun({ run: makeRun(guid, 'compiling') });
      await advance(4999);
      expect(statusSpy).toHaveBeenCalledTimes(1);
      await advance(1);
      expect(statusSpy).toHaveBeenCalledTimes(2);
    });

    it('Should not poll twice when the socket drops during a silence', async () => {
      respondWith('running');
      setSocketStatus(socketStoreModule.SocketStatus.Connected);
      submissions.updateRun({ run: makeRun(guid, 'new') });

      // The socket drops right away, so regular polling takes over and the
      // silence timer doesn't add a request of its own.
      setSocketStatus(socketStoreModule.SocketStatus.Waiting);
      submissions.pollRunsAwaitingSocket();
      await advance(5000);
      expect(statusSpy).toHaveBeenCalledTimes(1);
      await advance(5000);
      expect(statusSpy).toHaveBeenCalledTimes(2);
      await advance(60000);
      expect(statusSpy).toHaveBeenCalledTimes(2);
    });

    it.each(['Waiting', 'Failed'] as const)(
      'Should poll every 5 seconds while the socket is %s',
      async (status) => {
        respondWith('compiling', 'running');
        setSocketStatus(socketStoreModule.SocketStatus[status]);

        submissions.updateRun({ run: makeRun(guid, 'new') });
        for (let i = 1; i <= 3; i++) {
          await advance(5000);
          expect(statusSpy).toHaveBeenCalledTimes(i);
        }
        await advance(60000);
        expect(statusSpy).toHaveBeenCalledTimes(3);
      },
    );

    it('Should keep polling an admin rejudge while the socket is connected', async () => {
      respondWith('compiling', 'running');
      setSocketStatus(socketStoreModule.SocketStatus.Connected);

      submissions.updateRunFallback({ run: makeRun(guid, 'new') });
      for (let i = 1; i <= 3; i++) {
        await advance(5000);
        expect(statusSpy).toHaveBeenCalledTimes(i);
      }
      await advance(60000);
      expect(statusSpy).toHaveBeenCalledTimes(3);
    });

    it('Should keep an admin chain when a socket update for the run arrives', async () => {
      respondWith('compiling', 'running');
      setSocketStatus(socketStoreModule.SocketStatus.Connected);

      submissions.updateRunFallback({ run: makeRun(guid, 'new') });
      submissions.updateRun({ run: makeRun(guid, 'waiting') });
      for (let i = 1; i <= 3; i++) {
        await advance(5000);
        expect(statusSpy).toHaveBeenCalledTimes(i);
      }
      await advance(60000);
      expect(statusSpy).toHaveBeenCalledTimes(3);
    });

    it('Should refresh a disqualified run once while the socket is connected', async () => {
      respondWith();
      setSocketStatus(socketStoreModule.SocketStatus.Connected);

      submissions.updateRunFallback({ run: makeRun(guid, 'ready') });
      await advance(5000);
      expect(statusSpy).toHaveBeenCalledTimes(1);
      await advance(60000);
      expect(statusSpy).toHaveBeenCalledTimes(1);
    });

    it('Should stop the regular polling once the socket connects', async () => {
      respondWith('compiling', 'running', 'running');

      submissions.updateRun({ run: makeRun(guid, 'new') });
      await advance(5000);
      expect(statusSpy).toHaveBeenCalledTimes(1);

      // The poll that's already scheduled still runs. After it, the run is
      // only polled if the socket stays silent about it: 5 s later, then
      // 5 s, then 10 s.
      setSocketStatus(socketStoreModule.SocketStatus.Connected);
      await advance(5000);
      expect(statusSpy).toHaveBeenCalledTimes(2);
      await advance(5000);
      expect(statusSpy).toHaveBeenCalledTimes(3);
      await advance(5000);
      expect(statusSpy).toHaveBeenCalledTimes(4);
      await advance(600000);
      expect(statusSpy).toHaveBeenCalledTimes(4);
    });

    it('Should poll while the socket is down and check once when it reconnects', async () => {
      respondWith('compiling', 'compiling', 'running');
      setSocketStatus(socketStoreModule.SocketStatus.Connected);
      submissions.updateRun({ run: makeRun(guid, 'new') });
      await advance(4000);
      expect(statusSpy).not.toHaveBeenCalled();

      // The socket drops.
      setSocketStatus(socketStoreModule.SocketStatus.Waiting);
      submissions.pollRunsAwaitingSocket();
      await advance(5000);
      expect(statusSpy).toHaveBeenCalledTimes(1);
      await advance(5000);
      expect(statusSpy).toHaveBeenCalledTimes(2);

      // The socket comes back: one request right after, then the run is
      // polled only because the socket stays silent about it (5 s later).
      setSocketStatus(socketStoreModule.SocketStatus.Connected);
      submissions.pollRunsAwaitingSocket();
      await advance(5000);
      expect(statusSpy).toHaveBeenCalledTimes(3);
      await advance(4999);
      expect(statusSpy).toHaveBeenCalledTimes(3);
      await advance(1);
      expect(statusSpy).toHaveBeenCalledTimes(4);
      await advance(600000);
      expect(statusSpy).toHaveBeenCalledTimes(4);
    });

    it('Should check a waiting run when the socket reconnects', async () => {
      respondWith();
      setSocketStatus(socketStoreModule.SocketStatus.Connected);
      submissions.updateRun({ run: makeRun(guid, 'new') });

      // The run became ready while the socket was down and nothing polled
      // it, so the check on reconnect is what picks up the result.
      submissions.pollRunsAwaitingSocket();
      await advance(5000);
      expect(statusSpy).toHaveBeenCalledTimes(1);
      await advance(60000);
      expect(statusSpy).toHaveBeenCalledTimes(1);
    });

    it('Should not poll a ready run again after a disconnect', async () => {
      respondWith();
      setSocketStatus(socketStoreModule.SocketStatus.Connected);
      submissions.updateRun({ run: makeRun(guid, 'new') });
      submissions.updateRun({ run: makeRun(guid, 'ready') });

      setSocketStatus(socketStoreModule.SocketStatus.Failed);
      submissions.pollRunsAwaitingSocket();
      await advance(60000);
      expect(statusSpy).not.toHaveBeenCalled();
    });
  });
});

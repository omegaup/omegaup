import * as api from '../api';
import { types } from '../api_types';
import {
  clearRunStatusPollStateForTesting,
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
    let randomSpy: jest.SpyInstance;

    beforeEach(() => {
      jest.useFakeTimers();
      statusSpy = jest.spyOn(api.Run, 'status');
      randomSpy = jest.spyOn(Math, 'random').mockReturnValue(0.5);
    });

    afterEach(() => {
      clearRunStatusPollStateForTesting();
      randomSpy.mockRestore();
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
      jest.advanceTimersByTime(60000);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(1);
    });

    it('Should back off exponentially while the run is pending', async () => {
      const guid = 'dedup0000000000000000000000000002';
      statusSpy
        .mockResolvedValueOnce(makeRun(guid, 'compiling'))
        .mockResolvedValueOnce(makeRun(guid, 'running'))
        .mockResolvedValue(makeRun(guid, 'ready'));

      updateRun({ run: makeRun(guid, 'new') });
      const expectedDelays = [5000, 10000, 20000];
      for (let i = 0; i < expectedDelays.length; i++) {
        // A socket update in the middle must not start a second chain.
        updateRun({ run: makeRun(guid, 'waiting') });
        jest.advanceTimersByTime(expectedDelays[i] - 1);
        await flushPromises();
        expect(statusSpy).toHaveBeenCalledTimes(i);
        jest.advanceTimersByTime(1);
        await flushPromises();
        expect(statusSpy).toHaveBeenCalledTimes(i + 1);
      }

      jest.advanceTimersByTime(60000);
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

    it('Should retry automatically after a transient network error', async () => {
      const guid = 'dedup0000000000000000000000000003';
      statusSpy
        .mockRejectedValueOnce({
          status: 'error',
          error: 'network',
          httpStatusCode: 200,
        })
        .mockResolvedValue(makeRun(guid, 'ready'));

      updateRun({ run: makeRun(guid, 'new') });
      jest.advanceTimersByTime(5000);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(1);

      // Retries automatically with backoff (10s).
      jest.advanceTimersByTime(10000);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(2);
    });

    it('Should stop retrying after consecutive transient errors', async () => {
      const guid = 'dedup0000000000000000000000000006';
      statusSpy.mockRejectedValue({
        status: 'error',
        httpStatusCode: 500,
      });

      updateRun({ run: makeRun(guid, 'new') });
      for (let i = 0; i < 12; i++) {
        jest.advanceTimersByTime(20000);
        await flushPromises();
      }
      // 1 initial attempt + 10 retries.
      expect(statusSpy).toHaveBeenCalledTimes(11);
    });

    it('Should not retry automatically after a 404 error', async () => {
      const guid = 'dedup0000000000000000000000000005';
      statusSpy.mockRejectedValueOnce({
        status: 'error',
        httpStatusCode: 404,
      });

      updateRun({ run: makeRun(guid, 'new') });
      jest.advanceTimersByTime(5000);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(1);

      jest.advanceTimersByTime(60000);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(1);
    });

    it('Should reset backoff when a socket update marks the run ready', async () => {
      const guid = 'dedup0000000000000000000000000007';
      statusSpy
        .mockResolvedValueOnce(makeRun(guid, 'compiling'))
        .mockResolvedValue(makeRun(guid, 'ready'));

      // First poll runs at 5s and schedules a second poll at 10s.
      updateRun({ run: makeRun(guid, 'new') });
      jest.advanceTimersByTime(5000);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(1);

      // Socket settles the run before the second poll fires, clearing state.
      updateRun({ run: makeRun(guid, 'ready') });
      jest.advanceTimersByTime(10000);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(2);

      // A later rejudge must start from the base 5s delay, not 20s.
      updateRun({ run: makeRun(guid, 'new') });
      jest.advanceTimersByTime(4999);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(2);
      jest.advanceTimersByTime(1);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(3);
    });
  });
});

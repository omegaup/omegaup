import * as api from '../api';
import * as ui from '../ui';
import { types } from '../api_types';
import {
  showSubmission,
  SubmissionRequest,
  updateRun,
  updateRunFallback,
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
    const { setImmediate: realSetImmediate } = jest.requireActual('timers');
    const flushPromises = (): Promise<void> =>
      new Promise((resolve) => realSetImmediate(resolve));

    const makeRun = (guid: string, status: string = 'new'): types.Run => ({
      alias: 'problem',
      classname: 'user-role-student',
      country: 'xx',
      execution: 'EXECUTION_JUDGE_ERROR',
      guid,
      language: 'py3',
      memory: 0,
      output: 'OUTPUT_INTERRUPTED',
      penalty: 0,
      runtime: 0,
      score: 0,
      status,
      status_memory: 'MEMORY_NOT_AVAILABLE',
      status_runtime: 'RUNTIME_NOT_AVAILABLE',
      submit_delay: 0,
      time: new Date(0),
      username: 'contestant',
      verdict: 'JE',
    });

    const activeGuids: string[] = [];

    const registerRun = (guid: string, status: string = 'new'): types.Run => {
      activeGuids.push(guid);
      return makeRun(guid, status);
    };

    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      for (const guid of activeGuids.splice(0, activeGuids.length)) {
        updateRun({ run: makeRun(guid, 'ready') });
      }
      jest.runOnlyPendingTimers();
      jest.useRealTimers();
      jest.restoreAllMocks();
    });

    it('Should retry with exponential backoff after failures and reset after a successful response', async () => {
      const pendingRun = registerRun('run-retry-recover', 'new');
      const waitingRun = makeRun('run-retry-recover', 'waiting');
      const readyRun = makeRun('run-retry-recover', 'ready');

      const statusSpy = jest
        .spyOn(api.Run, 'status')
        .mockRejectedValueOnce(new Error('network error 1'))
        .mockRejectedValueOnce(new Error('network error 2'))
        .mockResolvedValueOnce(waitingRun)
        .mockRejectedValueOnce(new Error('network error 3'))
        .mockResolvedValueOnce(readyRun);

      updateRun({ run: pendingRun });
      expect(statusSpy).not.toHaveBeenCalled();

      // Initial poll after 5 s fails -> retry 1 scheduled for +5 s
      jest.advanceTimersByTime(5000);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(1);

      // Retry 1 fires after 5 s and fails -> retry 2 scheduled for +10 s
      jest.advanceTimersByTime(4999);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(1);
      jest.advanceTimersByTime(1);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(2);

      // Retry 2 fires after 10 s and returns 'waiting' -> resets failure counter and polls again in 5 s
      jest.advanceTimersByTime(9999);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(2);
      jest.advanceTimersByTime(1);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(3);

      // Next poll after 5 s fails -> backoff restarts from 5 s (not 20 s)
      jest.advanceTimersByTime(5000);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(4);

      jest.advanceTimersByTime(5000);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(5);

      // No more polls once status becomes 'ready'
      jest.advanceTimersByTime(60000);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(5);
    });

    it('Should stop polling after exceeding the retry cap', async () => {
      const pendingRun = registerRun('run-retry-cap', 'new');
      const networkError = new Error('503 Service Unavailable');
      const statusSpy = jest
        .spyOn(api.Run, 'status')
        .mockRejectedValue(networkError);
      const ignoreErrorSpy = jest.spyOn(ui, 'ignoreError');

      updateRunFallback({ run: pendingRun });

      // Initial poll (5 s) + 5 retries (5 s, 10 s, 20 s, 40 s, 60 s) = 6 total attempts
      const expectedDelays = [5000, 5000, 10000, 20000, 40000, 60000];
      for (const [index, delayMs] of expectedDelays.entries()) {
        jest.advanceTimersByTime(delayMs - 1);
        await flushPromises();
        expect(statusSpy).toHaveBeenCalledTimes(index);
        jest.advanceTimersByTime(1);
        await flushPromises();
        expect(statusSpy).toHaveBeenCalledTimes(index + 1);
      }

      expect(ignoreErrorSpy).toHaveBeenCalledTimes(1);
      expect(ignoreErrorSpy).toHaveBeenCalledWith(networkError);

      // Advance well beyond max delay; no further attempts should be scheduled
      jest.advanceTimersByTime(300000);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(6);
    });

    it('Should ignore stale poll rejection when run becomes ready while request is in flight', async () => {
      const pendingRun = registerRun('run-stale-inflight', 'new');
      let rejectStatus!: (reason: Error) => void;
      const inFlightPromise = new Promise<types.Run>((_, reject) => {
        rejectStatus = reject;
      });
      const statusSpy = jest
        .spyOn(api.Run, 'status')
        .mockReturnValueOnce(inFlightPromise);

      updateRun({ run: pendingRun });
      jest.advanceTimersByTime(5000);
      expect(statusSpy).toHaveBeenCalledTimes(1);

      // Socket update marks the run as ready before the HTTP poll settles
      updateRun({ run: makeRun('run-stale-inflight', 'ready') });
      rejectStatus(new Error('late timeout'));
      await flushPromises();

      // Should not resurrect polling after the run became ready
      jest.advanceTimersByTime(60000);
      await flushPromises();
      expect(statusSpy).toHaveBeenCalledTimes(1);
    });
  });
});

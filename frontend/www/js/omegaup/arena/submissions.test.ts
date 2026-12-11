import * as api from '../api';
import * as time from '../time';
import { types } from '../api_types';
import socketStore, { SocketStatus } from './socketStore';
import {
  refreshWaitingRunsOnce,
  resumePollingWaitingRuns,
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
});

describe('updateRun socket-aware polling', () => {
  const flushPromises = () =>
    new Promise((resolve) => jest.requireActual('timers').setImmediate(resolve));

  const makeRun = (
    overrides: Partial<types.Run> = {},
  ): types.Run => ({
    guid: 'run-guid-1',
    language: 'py3',
    status: 'waiting',
    verdict: 'JE',
    runtime: 0,
    penalty: 0,
    memory: 0,
    score: 0,
    contest_score: 0,
    time: new Date(),
    submit_delay: 0,
    username: 'contestant',
    ...overrides,
  });

  let statusSpy: jest.SpyInstance;
  let adapterSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.useFakeTimers();
    socketStore.commit('updateSocketStatus', SocketStatus.Waiting);
    statusSpy = jest.spyOn(api.Run, 'status');
    adapterSpy = jest
      .spyOn(time, 'remoteTimeAdapter')
      .mockImplementation((run) => run);
  });

  afterEach(() => {
    // Clear any leftover waiting runs from previous tests
    updateRun({ run: makeRun({ guid: 'run-guid-1', status: 'ready' }) });
    jest.useRealTimers();
    statusSpy.mockRestore();
    adapterSpy.mockRestore();
  });

  it('does not poll when socket is Connected', () => {
    socketStore.commit('updateSocketStatus', SocketStatus.Connected);
    updateRun({ run: makeRun({ status: 'waiting' }) });

    jest.advanceTimersByTime(15000);
    expect(statusSpy).not.toHaveBeenCalled();
  });

  it('polls every 5s when socket is Waiting or Failed until ready', async () => {
    socketStore.commit('updateSocketStatus', SocketStatus.Failed);
    statusSpy
      .mockResolvedValueOnce(makeRun({ status: 'compiling' }))
      .mockResolvedValueOnce(makeRun({ status: 'ready', verdict: 'AC' }));

    updateRun({ run: makeRun({ status: 'waiting' }) });

    jest.advanceTimersByTime(5000);
    await flushPromises();
    expect(statusSpy).toHaveBeenCalledTimes(1);

    jest.advanceTimersByTime(5000);
    await flushPromises();
    expect(statusSpy).toHaveBeenCalledTimes(2);

    jest.advanceTimersByTime(10000);
    await flushPromises();
    expect(statusSpy).toHaveBeenCalledTimes(2);
  });

  it('continues admin polling via updateRunFallback even when socket is Connected', async () => {
    socketStore.commit('updateSocketStatus', SocketStatus.Connected);
    statusSpy
      .mockResolvedValueOnce(makeRun({ status: 'compiling' }))
      .mockResolvedValueOnce(makeRun({ status: 'ready', verdict: 'AC' }));

    updateRunFallback({ run: makeRun({ status: 'waiting' }) });

    jest.advanceTimersByTime(5000);
    await flushPromises();
    expect(statusSpy).toHaveBeenCalledTimes(1);

    jest.advanceTimersByTime(5000);
    await flushPromises();
    expect(statusSpy).toHaveBeenCalledTimes(2);
  });

  it('resumes polling on disconnect and checks once on reconnect', async () => {
    socketStore.commit('updateSocketStatus', SocketStatus.Connected);
    updateRun({ run: makeRun({ status: 'waiting' }) });
    expect(statusSpy).not.toHaveBeenCalled();

    // Socket drops: resumePollingWaitingRuns starts polling
    socketStore.commit('updateSocketStatus', SocketStatus.Waiting);
    statusSpy.mockResolvedValueOnce(makeRun({ status: 'compiling' }));
    resumePollingWaitingRuns();

    jest.advanceTimersByTime(5000);
    await flushPromises();
    expect(statusSpy).toHaveBeenCalledTimes(1);

    // Socket reconnects before next poll: in-flight poll completes, records run as waiting, and stops polling
    socketStore.commit('updateSocketStatus', SocketStatus.Connected);
    statusSpy.mockResolvedValueOnce(makeRun({ status: 'compiling' }));
    jest.advanceTimersByTime(5000);
    await flushPromises();
    expect(statusSpy).toHaveBeenCalledTimes(2);

    // refreshWaitingRunsOnce checks once on reconnect
    statusSpy.mockResolvedValueOnce(makeRun({ status: 'ready', verdict: 'AC' }));
    refreshWaitingRunsOnce();
    await flushPromises();
    expect(statusSpy).toHaveBeenCalledTimes(3);

    // Subsequent disconnect does not poll the already-ready run
    socketStore.commit('updateSocketStatus', SocketStatus.Waiting);
    resumePollingWaitingRuns();
    jest.advanceTimersByTime(10000);
    await flushPromises();
    expect(statusSpy).toHaveBeenCalledTimes(3);
  });
});

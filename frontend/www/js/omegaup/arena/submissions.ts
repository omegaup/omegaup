import Vue from 'vue';
import * as api from '../api';
import * as ui from '../ui';
import * as time from '../time';
import { types } from '../api_types';
import { myRunsStore, runsStore } from './runsStore';
import socketStore, { SocketStatus } from './socketStore';
import { OmegaUp } from '../omegaup';
import JSZip from 'jszip';
import T from '../lang';

// Track the previous source blob URL so we can revoke it to prevent memory leaks.
let previousSourceUrl: string | null = null;

interface RunSubmit {
  classname: string;
  username: string;
  guid: string;
  submitDelay: number;
  language: string;
  problemAlias: string;
}

interface SubmissionResponse {
  request: SubmissionRequest;
  runDetails: types.RunDetails;
}

export interface SubmissionRequest {
  guid: string;
  hash?: string;
  isAdmin: boolean;
}

export function submitRun({
  classname,
  username,
  guid,
  language,
  problemAlias,
  submitDelay,
}: RunSubmit): void {
  ui.reportEvent('submission', 'submit');
  const run: types.Run = {
    guid,
    submit_delay: submitDelay,
    username,
    classname,
    country: 'xx',
    execution: 'EXECUTION_JUDGE_ERROR',
    status: 'new',
    status_memory: 'MEMORY_NOT_AVAILABLE',
    status_runtime: 'RUNTIME_NOT_AVAILABLE',
    alias: problemAlias,
    time: new Date(),
    output: 'OUTPUT_INTERRUPTED',
    penalty: 0,
    runtime: 0,
    memory: 0,
    verdict: 'JE',
    score: 0,
    language,
  };
  updateRun({ run });
}

export function submitRunFailed({
  error,
  errorname,
  run,
}: {
  error: string;
  errorname: string;
  run: types.Run;
}): void {
  ui.error(error ?? run);
  if (errorname) {
    ui.reportEvent('submission', 'submit-fail', errorname);
  }
}

export function showSubmission({
  request,
  runDetails,
}: SubmissionResponse): types.RunDetails {
  if (runDetails.show_diff === 'none' || !request.isAdmin) {
    return displayRunDetails({
      request,
      runDetails,
    });
  }
  fetch(`/api/run/download/run_alias/${request.guid}/show_diff/true/`)
    .then((response) => {
      if (!response.ok) {
        return Promise.reject(new Error(response.statusText));
      }
      return Promise.resolve(response.blob());
    })
    .then(JSZip.loadAsync)
    .then((zip: JSZip) => {
      const result: {
        cases: string[];
        promises: Promise<string>[];
      } = { cases: [], promises: [] };
      zip.forEach(async (relativePath, zipEntry) => {
        const pos = relativePath.lastIndexOf('.');
        const basename = relativePath.substring(0, pos);
        const extension = relativePath.substring(pos + 1);
        if (extension !== 'out' || relativePath.indexOf('/') !== -1) {
          return;
        }
        if (
          runDetails.show_diff === 'examples' &&
          relativePath.indexOf('sample/') === 0
        ) {
          return;
        }
        result.cases.push(basename);
        const zipFile = zip.file(zipEntry.name);
        if (zipFile) {
          result.promises.push(zipFile.async('text'));
        }
      });
      return result;
    })
    .then((response) => {
      Promise.allSettled(response.promises).then((results) => {
        results.forEach((result: any, index: number) => {
          if (runDetails.cases[response.cases[index]]) {
            runDetails.cases[response.cases[index]].contestantOutput =
              result.value;
          }
        });
      });
      return displayRunDetails({ request, runDetails });
    })
    .catch(ui.apiError);
  return displayRunDetails({
    request,
    runDetails,
  });
}

function numericSort<T extends { [key: string]: any }>(key: string) {
  const isDigit = (ch: string) => '0' <= ch && ch <= '9';
  return (x: T, y: T) => {
    let i = 0,
      j = 0;
    for (; i < x[key].length && j < y[key].length; i++, j++) {
      if (isDigit(x[key][i]) && isDigit(x[key][j])) {
        let nx = 0,
          ny = 0;
        while (i < x[key].length && isDigit(x[key][i]))
          nx = nx * 10 + parseInt(x[key][i++], 10);
        while (j < y[key].length && isDigit(y[key][j]))
          ny = ny * 10 + parseInt(y[key][j++], 10);
        i--;
        j--;
        if (nx != ny) return nx - ny;
      } else if (x[key][i] < y[key][j]) {
        return -1;
      } else if (x[key][i] > y[key][j]) {
        return 1;
      }
    }
    return x[key].length - i - (y[key].length - j);
  };
}

function displayRunDetails({
  request,
  runDetails,
}: SubmissionResponse): types.RunDetails {
  let sourceHTML,
    sourceLink = false;
  if (runDetails.source?.indexOf('data:') === 0) {
    sourceLink = true;
    sourceHTML = runDetails.source;
  } else if (runDetails.source == 'lockdownDetailsDisabled') {
    sourceHTML =
      (typeof sessionStorage !== 'undefined' &&
        sessionStorage.getItem(`run:${request.guid}`)) ||
      T.lockdownDetailsDisabled;
  } else {
    sourceHTML = runDetails.source;
  }

  const detailsGroups = runDetails.details && runDetails.details.groups;

  let groups = undefined;
  if (detailsGroups && detailsGroups.length) {
    detailsGroups.sort(numericSort('group'));
    for (const detailGroup of detailsGroups) {
      if (!detailGroup.cases) {
        continue;
      }
      detailGroup.cases.sort(numericSort('name'));
    }
    groups = detailsGroups;
  }

  return {
    ...runDetails,
    ...{
      logs: runDetails.logs || '',
      judged_by: runDetails.judged_by || '',
      source: sourceHTML,
      source_link: sourceLink,
      source_url: (() => {
        // Revoke the previous blob URL to prevent memory leaks. Each call to
        // createObjectURL pins the Blob data in memory until revokeObjectURL
        // is called or the page is unloaded.
        if (previousSourceUrl) {
          window.URL.revokeObjectURL(previousSourceUrl);
        }
        previousSourceUrl = window.URL.createObjectURL(
          new Blob([runDetails.source || ''], { type: 'text/plain' }),
        );
        return previousSourceUrl;
      })(),
      source_name: `Main.${runDetails.language}`,
      groups,
      show_diff: request.isAdmin ? runDetails.show_diff : 'none',
      feedback: runDetails.feedback,
    },
  };
}

export function updateRun({ run }: { run: types.Run }): void {
  handleRunUpdate({ run, fromPoll: false });
}

function handleRunUpdate({
  run,
  fromPoll,
}: {
  run: types.Run;
  fromPoll: boolean;
}): void {
  trackRun({ run });

  if (run.status == 'ready') {
    runsAwaitingSocket.delete(run.guid);
    clearSocketWatchdog(run.guid);
    return;
  }
  // Remember the run, so that its polling can start again if the socket
  // drops before the run is ready.
  runsAwaitingSocket.set(run.guid, run);
  if (socketStore.state.socketStatus == SocketStatus.Connected) {
    // The socket should deliver this run's updates, so don't poll it now.
    // Poll it only if the socket stays silent about it for a while.
    armSocketWatchdog({ run, fromPoll });
    return;
  }
  clearSocketWatchdog(run.guid);
  startStatusPoll({ run, isAdmin: false });
}

// The status polls that are scheduled or in flight, one per pending run,
// so that each run has a single polling chain no matter how many updates
// (the submission, socket messages, admin actions) it receives. An admin
// chain keeps polling until the run is ready even while the socket is
// connected, because the socket isn't known to deliver every update that an
// admin action causes.
const pendingStatusPolls = new Map<string, { isAdmin: boolean }>();

// The pending runs whose updates are expected from the socket.
const runsAwaitingSocket = new Map<string, types.Run>();

const STATUS_POLL_INTERVAL_MS = 5000;

// A connected socket isn't guaranteed to deliver every run update, and it
// doesn't say when it misses one. So while it's connected, a pending run that
// gets no update for SOCKET_SILENCE_TIMEOUT_MS is polled once. If the socket
// stays silent, the wait doubles after each poll, up to
// MAX_SOCKET_SILENCE_TIMEOUT_MS. Any update from the socket resets it.
const SOCKET_SILENCE_TIMEOUT_MS = 5000;
const MAX_SOCKET_SILENCE_TIMEOUT_MS = 60000;
const socketWatchdogs = new Map<
  string,
  { timer: ReturnType<typeof setTimeout>; silentPolls: number }
>();

function armSocketWatchdog({
  run,
  fromPoll,
}: {
  run: types.Run;
  fromPoll: boolean;
}): void {
  const previous = socketWatchdogs.get(run.guid);
  if (previous) {
    clearTimeout(previous.timer);
  }
  // Only the polls this watchdog started count as silence. An update from
  // the socket (or a new submission) starts the count again.
  const silentPolls = fromPoll && previous ? previous.silentPolls : 0;
  const delay = Math.min(
    SOCKET_SILENCE_TIMEOUT_MS * 2 ** Math.max(0, silentPolls - 1),
    MAX_SOCKET_SILENCE_TIMEOUT_MS,
  );
  const timer = setTimeout(() => {
    if (
      !runsAwaitingSocket.has(run.guid) ||
      socketStore.state.socketStatus != SocketStatus.Connected ||
      pendingStatusPolls.has(run.guid)
    ) {
      // The run is ready, regular polling has taken over because the socket
      // dropped, or a poll is already on its way.
      return;
    }
    socketWatchdogs.set(run.guid, { timer, silentPolls: silentPolls + 1 });
    startStatusPoll({ run, isAdmin: false, delayMs: 0 });
  }, delay);
  socketWatchdogs.set(run.guid, { timer, silentPolls });
}

function clearSocketWatchdog(guid: string): void {
  const watchdog = socketWatchdogs.get(guid);
  if (!watchdog) {
    return;
  }
  clearTimeout(watchdog.timer);
  socketWatchdogs.delete(guid);
}
// A failed status request is retried after 10, 20, 40 and 80 seconds. After
// that, polling for the run stops until another update for it arrives.
export const MAX_STATUS_POLL_RETRIES = 4;

// Polls a run's status until it's ready. Used directly by the admin actions
// (rejudge, requalify, disqualify).
export function updateRunFallback({ run }: { run: types.Run }): void {
  startStatusPoll({ run, isAdmin: true });
}

// Polls each run that waits on the socket once more. Called when the socket
// closes, so that these runs keep being polled while it's down, and when it
// opens, because it doesn't replay the updates sent while it was down.
export function pollRunsAwaitingSocket(): void {
  for (const run of runsAwaitingSocket.values()) {
    startStatusPoll({ run, isAdmin: false });
  }
}

function startStatusPoll({
  run,
  isAdmin,
  delayMs = STATUS_POLL_INTERVAL_MS,
}: {
  run: types.Run;
  isAdmin: boolean;
  delayMs?: number;
}): void {
  const pendingPoll = pendingStatusPolls.get(run.guid);
  if (pendingPoll) {
    pendingPoll.isAdmin = pendingPoll.isAdmin || isAdmin;
    return;
  }
  pendingStatusPolls.set(run.guid, { isAdmin });
  scheduleStatusPoll({ run, failedAttempts: 0, delayMs });
}

function scheduleStatusPoll({
  run,
  failedAttempts,
  delayMs = STATUS_POLL_INTERVAL_MS * 2 ** failedAttempts,
}: {
  run: types.Run;
  failedAttempts: number;
  delayMs?: number;
}): void {
  setTimeout(() => {
    api.Run.status({ run_alias: run.guid, username: run.username })
      .then(time.remoteTimeAdapter)
      .then(
        (response) => {
          // Free the slot before scheduling the next poll.
          const isAdmin = pendingStatusPolls.get(run.guid)?.isAdmin ?? false;
          pendingStatusPolls.delete(run.guid);
          if (isAdmin && response.status != 'ready') {
            trackRun({ run: response });
            startStatusPoll({ run: response, isAdmin: true });
            return;
          }
          // Schedules the next poll if the run is still pending: right away
          // while the socket is down, or after a silence while it's connected.
          handleRunUpdate({ run: response, fromPoll: true });
        },
        (error) => {
          if (failedAttempts < MAX_STATUS_POLL_RETRIES) {
            // Keep the slot, so that updates arriving during the backoff
            // don't start a second chain for this run.
            scheduleStatusPoll({ run, failedAttempts: failedAttempts + 1 });
            return;
          }
          pendingStatusPolls.delete(run.guid);
          ui.ignoreError(error);
        },
      )
      .catch(ui.ignoreError);
  }, delayMs);
}

export function trackRun({ run }: { run: types.Run }): void {
  runsStore.commit('addRun', run);
  if (run.username !== OmegaUp.username) {
    return;
  }
  myRunsStore.commit('addRun', run);
}

export function onSetNominationStatus({
  run,
  nominationStatus,
}: {
  run: types.Run;
  nominationStatus: types.NominationStatus;
}): void {
  if (run.verdict !== 'AC' && run.verdict !== 'CE' && run.verdict !== 'JE') {
    Vue.set(nominationStatus, 'tried', true);
  }
  if (run.verdict === 'AC') {
    Vue.set(nominationStatus, 'solved', true);
  }
}

export function onRefreshRuns({
  runs,
  totalRuns,
}: {
  runs: types.Run[];
  totalRuns: number;
}): void {
  runsStore.commit('setTotalRuns', totalRuns);
  runsStore.commit('clear');
  for (const run of runs) {
    trackRun({ run });
  }
}

export function onAppendRuns({
  runs,
  totalRuns,
}: {
  runs: types.Run[];
  totalRuns: number;
}): void {
  runsStore.commit('setTotalRuns', totalRuns);
  runsStore.commit('appendRuns', runs);
}

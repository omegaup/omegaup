// Copyright (c) 2014-2025 omegaUp. All rights reserved.
// Use of this source code is governed by the BSD-style license found in
// the LICENSE file in the root directory of the source tree.

import T from '../lang';

/**
 * Interface for messages exchanged between tabs via BroadcastChannel.
 */
interface TabMessage {
  type: 'ping' | 'pong';
  /**
   * Identifies the tab that sent the ping. Pongs echo it back, since every tab
   * in the channel receives them and only the one that asked must be blocked.
   */
  tabId: string;
  /**
   * Unix timestamp in milliseconds. Currently not used by the enforcer logic,
   * but reserved for future features such as detecting stale messages or
   * aiding debugging of cross-tab communication.
   */
  timestamp: number;
}

/**
 * Options for configuring the SingleTabEnforcer.
 */
export interface SingleTabEnforcerOptions {
  /** The contest alias used to create a unique channel name */
  contestAlias: string;
  /** Callback invoked when another tab is detected */
  onBlocked: (message: string) => void;
}

/**
 * Enforces that only one browser tab can have a contest open at a time.
 *
 * Uses the BroadcastChannel API to detect when multiple tabs are attempting
 * to access the same contest. When a second tab is opened, it will be blocked
 * and the onBlocked callback will be invoked.
 *
 * @example
 * ```typescript
 * const enforcer = new SingleTabEnforcer({
 *   contestAlias: 'my-contest',
 *   onBlocked: (message) => {
 *     // Show error UI using safe DOM manipulation to avoid XSS
 *     const errorDiv = document.createElement('div');
 *     errorDiv.className = 'error';
 *     errorDiv.textContent = message;
 *     document.body.innerHTML = '';
 *     document.body.appendChild(errorDiv);
 *   },
 * });
 *
 * // Start enforcement
 * enforcer.init();
 *
 * // Clean up when leaving the page
 * enforcer.registerPageLifecycleHandlers();
 * ```
 */
export class SingleTabEnforcer {
  private channel: BroadcastChannel | null = null;
  private readonly contestAlias: string;
  private readonly onBlocked: (message: string) => void;
  private isBlocked: boolean = false;
  private readonly channelName: string;
  private readonly tabId: string = `${Date.now()}-${Math.random()}`;
  private stopCallbacks: (() => void)[] = [];

  constructor(options: SingleTabEnforcerOptions) {
    this.contestAlias = options.contestAlias;
    this.onBlocked = options.onBlocked;
    this.channelName = `omegaup-contest-${this.contestAlias}`;
  }

  /**
   * Initializes the single tab enforcement.
   *
   * Note: This method uses async messaging via BroadcastChannel, so blocking
   * state is determined asynchronously. Callers should NOT wait for it; they
   * should react to the `onBlocked` callback (passed in constructor) and start
   * any background work through `runWhileUnblocked`.
   *
   * @example
   * ```typescript
   * const enforcer = new SingleTabEnforcer({ contestAlias, onBlocked });
   * enforcer.init();
   * enforcer.runWhileUnblocked(() => {
   *   socket.connect();
   *   return () => socket.disconnect();
   * });
   * ```
   */
  public init(): void {
    if (this.channel) {
      return;
    }

    // Check if BroadcastChannel is supported
    if (typeof BroadcastChannel === 'undefined') {
      // BroadcastChannel not supported, allow the tab to continue
      console.warn(
        'BroadcastChannel API not supported, single tab enforcement disabled',
      );
      return;
    }

    try {
      this.channel = new BroadcastChannel(this.channelName);

      // Set up message handler
      this.channel.onmessage = (event: MessageEvent<TabMessage>) => {
        this.handleMessage(event.data);
      };

      // Send a ping to detect existing tabs (response arrives asynchronously)
      this.sendPing();
    } catch (error) {
      console.error('Failed to initialize SingleTabEnforcer:', error);
      // On error, allow the tab to continue
    }
  }

  /**
   * Handles incoming messages from other tabs.
   */
  private handleMessage(message: TabMessage): void {
    if (message.type === 'ping') {
      // Only respond if this tab is not blocked - blocked tabs should not
      // claim to be active participants
      if (!this.isBlocked) {
        this.sendPong(message.tabId);
      }
    } else if (message.type === 'pong' && message.tabId === this.tabId) {
      // Another tab already exists, block this one
      this.block();
    }
  }

  /**
   * Sends a ping message to detect other tabs.
   */
  private sendPing(): void {
    if (this.channel) {
      const message: TabMessage = {
        type: 'ping',
        tabId: this.tabId,
        timestamp: Date.now(),
      };
      this.channel.postMessage(message);
    }
  }

  /**
   * Tells the tab that sent the ping that this one is already active.
   */
  private sendPong(tabId: string): void {
    if (this.channel) {
      const message: TabMessage = {
        type: 'pong',
        tabId,
        timestamp: Date.now(),
      };
      this.channel.postMessage(message);
    }
  }

  /**
   * Blocks this tab, stops its background work and invokes the onBlocked
   * callback.
   */
  private block(): void {
    if (this.isBlocked) {
      return;
    }
    this.isBlocked = true;
    for (const stop of this.stopCallbacks) {
      stop();
    }
    this.stopCallbacks = [];
    this.onBlocked(T.arenaContestMultipleTabsDetected);
  }

  /**
   * Returns whether this tab is blocked.
   */
  public get blocked(): boolean {
    return this.isBlocked;
  }

  /**
   * Runs `start` right away unless this tab is already blocked, and calls the
   * cleanup function it returns if the tab gets blocked later on.
   *
   * Detecting another tab is asynchronous, so this lets callers begin working
   * without waiting for an answer that never arrives in the usual case.
   */
  public runWhileUnblocked(start: () => () => void): void {
    if (this.isBlocked) {
      return;
    }
    this.stopCallbacks.push(start());
  }

  /**
   * Cleans up resources: closes the channel and removes the page lifecycle
   * listeners if they were registered.
   */
  public destroy(): void {
    this.closeChannel();
    window.removeEventListener('pagehide', this.onPageHide);
    window.removeEventListener('pageshow', this.onPageShow);
  }

  /**
   * Closes the channel when the page goes away, and opens it again if the page
   * is restored from the back/forward cache.
   *
   * `pagehide` is used rather than `beforeunload` because the latter also fires
   * when the user ends up cancelling the navigation, which would leave a live
   * tab without a channel.
   */
  public registerPageLifecycleHandlers(): void {
    window.addEventListener('pagehide', this.onPageHide);
    window.addEventListener('pageshow', this.onPageShow);
  }

  private readonly onPageHide = (): void => {
    this.closeChannel();
  };

  private readonly onPageShow = (event: PageTransitionEvent): void => {
    if (event.persisted) {
      this.init();
    }
  };

  private closeChannel(): void {
    if (this.channel) {
      this.channel.close();
      this.channel = null;
    }
  }
}

/**
 * Creates and initializes a SingleTabEnforcer for a contest.
 *
 * This function creates an enforcer, initializes it, and registers the page
 * lifecycle handlers for automatic cleanup. The blocking state is determined
 * asynchronously via the onBlocked callback.
 *
 * @param contestAlias - The contest alias
 * @param onBlocked - Callback invoked asynchronously when another tab is detected
 * @returns The enforcer instance (always returns the enforcer; use the
 *          onBlocked callback or enforcer.blocked property to check blocking state)
 */
export function enforceSingleTab(
  contestAlias: string,
  onBlocked: (message: string) => void,
): SingleTabEnforcer {
  const enforcer = new SingleTabEnforcer({
    contestAlias,
    onBlocked,
  });

  enforcer.init();
  enforcer.registerPageLifecycleHandlers();

  return enforcer;
}

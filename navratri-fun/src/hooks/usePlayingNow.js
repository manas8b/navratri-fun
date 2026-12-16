/* ============================================================
   usePlayingNow.js – Realtime Playing-Now WebSocket Hook
   Connects to Cloudflare Worker to track and broadcast
   the live count of users currently playing audio.
   ============================================================ */

import { useState, useEffect, useRef, useCallback } from 'react';

const WS_ENDPOINT = import.meta.env.VITE_PLAYING_NOW_WS_URL || '';

/**
 * Generates or retrieves an anonymous, non-identifying session ID for the current tab
 */
function getAnonymousSessionId() {
  try {
    const storageKey = 'navratri_playing_session_id';
    let sid = window.sessionStorage.getItem(storageKey);
    if (!sid) {
      sid = (typeof crypto !== 'undefined' && crypto.randomUUID)
        ? crypto.randomUUID()
        : 'sess_' + Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
      window.sessionStorage.setItem(storageKey, sid);
    }
    return sid;
  } catch {
    return 'sess_fallback_' + Math.random().toString(36).substring(2, 10);
  }
}

/**
 * Safely discards and closes a WebSocket instance without triggering
 * "WebSocket is closed before the connection is established" browser warnings.
 */
function safelyTerminateSocket(ws) {
  if (!ws) return;
  try {
    // Detach all message and lifecycle listeners immediately
    ws.onmessage = null;
    ws.onerror = null;
    ws.onclose = null;

    if (ws.readyState === WebSocket.OPEN) {
      try {
        ws.send(JSON.stringify({ type: 'playing', value: false }));
      } catch {
        // Ignore write errors during socket termination
      }
      ws.onopen = null;
      ws.close(1000, 'Normal closure');
    } else if (ws.readyState === WebSocket.CONNECTING) {
      // Calling close() while CONNECTING causes modern browser engines to log:
      // "WebSocket is closed before the connection is established."
      // Instead, we wait for the in-flight handshake to settle onopen, then close cleanly.
      ws.onopen = () => {
        try {
          ws.close(1000, 'Closed after connection established');
        } catch {
          // Ignore
        }
      };
    }
    // If CLOSING (2) or CLOSED (3), no action is needed
  } catch {
    // Suppress any unexpected termination errors
  }
}

export function usePlayingNow(isPlaying) {
  const [playingCount, setPlayingCount] = useState(0);

  const wsRef = useRef(null);
  const reconnectTimerRef = useRef(null);
  const reconnectAttemptsRef = useRef(0);
  const isMountedRef = useRef(true);
  const desiredPlayingRef = useRef(Boolean(isPlaying));
  const lastSentStateRef = useRef(null);
  const connectionGenRef = useRef(0);
  const isUnloadingRef = useRef(false);

  // Keep desired playing state updated synchronously
  desiredPlayingRef.current = Boolean(isPlaying);

  // Safe message sender that only transmits when the active socket is OPEN and state has genuinely changed
  const sendPlayingState = useCallback((targetPlaying) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      const boolVal = Boolean(targetPlaying);
      if (lastSentStateRef.current !== boolVal) {
        try {
          ws.send(JSON.stringify({ type: 'playing', value: boolVal }));
          lastSentStateRef.current = boolVal;
        } catch {
          // Ignore transient socket write errors
        }
      }
    }
  }, []);

  // Synchronize playing state changes whenever isPlaying prop changes without reconnecting
  useEffect(() => {
    sendPlayingState(isPlaying);
  }, [isPlaying, sendPlayingState]);

  // Main WebSocket connection and lifecycle management
  useEffect(() => {
    if (!WS_ENDPOINT) return;

    isMountedRef.current = true;
    isUnloadingRef.current = false;
    getAnonymousSessionId();

    function connect() {
      if (!isMountedRef.current || isUnloadingRef.current) return;

      // If existing socket is already OPEN or CONNECTING, do not create duplicate
      if (wsRef.current) {
        const currentReadyState = wsRef.current.readyState;
        if (currentReadyState === WebSocket.OPEN || currentReadyState === WebSocket.CONNECTING) {
          return;
        }
        safelyTerminateSocket(wsRef.current);
        wsRef.current = null;
      }

      // Increment generation ID so all older socket callbacks become obsolete
      const currentGen = ++connectionGenRef.current;

      try {
        const ws = new WebSocket(WS_ENDPOINT);
        wsRef.current = ws;

        ws.onopen = () => {
          // Verify generation and mount status
          if (currentGen !== connectionGenRef.current || !isMountedRef.current || isUnloadingRef.current) {
            safelyTerminateSocket(ws);
            return;
          }

          reconnectAttemptsRef.current = 0;

          // Always transmit the latest desired playback state upon connection
          const currentDesired = desiredPlayingRef.current;
          try {
            ws.send(JSON.stringify({ type: 'playing', value: currentDesired }));
            lastSentStateRef.current = currentDesired;
          } catch {
            // Ignore write errors
          }
        };

        ws.onmessage = (event) => {
          if (currentGen !== connectionGenRef.current || !isMountedRef.current) return;
          try {
            const data = JSON.parse(event.data);
            if (
              data &&
              data.type === 'playing-count' &&
              typeof data.count === 'number' &&
              Number.isFinite(data.count)
            ) {
              setPlayingCount(Math.max(0, Math.floor(data.count)));
            }
          } catch {
            // Safely ignore malformed messages
          }
        };

        ws.onerror = () => {
          // Handled silently — onclose will trigger graceful backoff reconnection if still active
        };

        ws.onclose = () => {
          if (currentGen !== connectionGenRef.current || !isMountedRef.current || isUnloadingRef.current) {
            return;
          }

          lastSentStateRef.current = null;

          // Schedule reconnection with exponential backoff and jitter
          if (reconnectTimerRef.current) {
            clearTimeout(reconnectTimerRef.current);
            reconnectTimerRef.current = null;
          }

          const attempts = reconnectAttemptsRef.current;
          const delay = Math.min(1500 * Math.pow(1.5, attempts) + Math.random() * 500, 10000);
          reconnectAttemptsRef.current += 1;

          reconnectTimerRef.current = setTimeout(() => {
            if (isMountedRef.current && !isUnloadingRef.current) {
              connect();
            }
          }, delay);
        };
      } catch {
        // If socket initialization fails, schedule retry
        if (isMountedRef.current && !isUnloadingRef.current) {
          reconnectTimerRef.current = setTimeout(() => {
            if (isMountedRef.current && !isUnloadingRef.current) {
              connect();
            }
          }, 3000);
        }
      }
    }

    connect();

    // Clean unregister on page navigation / tab close
    const handleUnload = () => {
      isUnloadingRef.current = true;
      const ws = wsRef.current;
      if (ws && ws.readyState === WebSocket.OPEN) {
        try {
          if (lastSentStateRef.current === true) {
            ws.send(JSON.stringify({ type: 'playing', value: false }));
          }
          ws.close(1000, 'Page unloaded');
        } catch {
          // Ignore
        }
      }
    };

    window.addEventListener('beforeunload', handleUnload);
    window.addEventListener('pagehide', handleUnload);

    return () => {
      isMountedRef.current = false;
      // Invalidate active generation so in-flight callbacks are ignored
      connectionGenRef.current += 1;

      window.removeEventListener('beforeunload', handleUnload);
      window.removeEventListener('pagehide', handleUnload);

      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }

      if (wsRef.current) {
        safelyTerminateSocket(wsRef.current);
        wsRef.current = null;
      }
    };
  }, []);

  return { playingCount };
}

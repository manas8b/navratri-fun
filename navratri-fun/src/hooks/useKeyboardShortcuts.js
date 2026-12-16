/* ============================================================
   useKeyboardShortcuts.js – Global Keyboard Shortcuts Hook
   ============================================================ */

import { useEffect } from 'react';

export function useKeyboardShortcuts({
  togglePlay,
  nextTrack,
  prevTrack,
  toggleMute,
  toggleQueue,
  seekBackward,
  seekForward,
  seekRelative,
  onOpenPass,
}) {
  useEffect(() => {
    const onKey = (e) => {
      if (
        e.target?.tagName === 'INPUT' ||
        e.target?.tagName === 'TEXTAREA' ||
        e.target?.isContentEditable ||
        e.target?.getAttribute?.('role') === 'slider' ||
        e.target?.closest?.('[role="slider"]')
      ) {
        return;
      }
      switch (e.key) {
        case ' ':
          e.preventDefault();
          togglePlay?.();
          break;
        case 'ArrowRight':
          e.preventDefault();
          if (seekForward) {
            seekForward();
          } else {
            seekRelative?.(10);
          }
          break;
        case 'ArrowLeft':
          e.preventDefault();
          if (seekBackward) {
            seekBackward();
          } else {
            seekRelative?.(-10);
          }
          break;
        case 'n':
        case 'N':
          nextTrack?.();
          break;
        case 'p':
        case 'P':
          prevTrack?.();
          break;
        case 'm':
        case 'M':
          toggleMute?.();
          break;
        case 'q':
        case 'Q':
          toggleQueue?.();
          break;
        case 't':
        case 'T':
          e.preventDefault();
          onOpenPass?.();
          break;
        default:
          break;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [togglePlay, nextTrack, prevTrack, toggleMute, toggleQueue, seekBackward, seekForward, seekRelative, onOpenPass]);
}


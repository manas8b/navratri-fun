import { memo } from 'react';

const ShortcutsBar = memo(function ShortcutsBar({
  onPlay,
  onSeekBackward,
  onSeekForward,
  onNext,
  onPrev,
  onToggleMute,
  onToggleQueue,
  onOpenPass,
  queueOpen,
}) {
  return (
    <div className={`shortcuts-bar${queueOpen ? ' queue-open' : ''}`} role="toolbar" aria-label="Keyboard shortcuts and quick actions">
      <button
        type="button"
        className="shortcut-pill"
        onClick={onPlay}
        aria-label="Play or Pause (Space)"
        title="Play / Pause (Space)"
      >
        <kbd>Space</kbd>
        <span>PLAY / PAUSE</span>
      </button>

      <div className="shortcut-pill shortcut-seek-container" role="group" aria-label="Seek Controls">
        <button
          type="button"
          className="shortcut-key-btn"
          onClick={(e) => {
            e.stopPropagation();
            onSeekBackward?.();
          }}
          aria-label="Seek Backward 10 Seconds (Left Arrow)"
          title="Seek Backward 10s (←)"
        >
          <kbd>←</kbd>
        </button>
        <button
          type="button"
          className="shortcut-key-btn"
          onClick={(e) => {
            e.stopPropagation();
            onSeekForward?.();
          }}
          aria-label="Seek Forward 10 Seconds (Right Arrow)"
          title="Seek Forward 10s (→)"
        >
          <kbd>→</kbd>
        </button>
        <span>SEEK</span>
      </div>

      <button
        type="button"
        className="shortcut-pill"
        onClick={onNext}
        aria-label="Next Track (N)"
        title="Next Track (N)"
      >
        <kbd>N</kbd>
        <span>NEXT TRACK</span>
      </button>

      <button
        type="button"
        className="shortcut-pill"
        onClick={onPrev}
        aria-label="Previous Track (P)"
        title="Previous Track (P)"
      >
        <kbd>P</kbd>
        <span>PREV TRACK</span>
      </button>

      <button
        type="button"
        className="shortcut-pill"
        onClick={onToggleMute}
        aria-label="Mute or Unmute (M)"
        title="Mute / Unmute (M)"
      >
        <kbd>M</kbd>
        <span>MUTE</span>
      </button>

      <button
        type="button"
        id="shortcutPass"
        className="shortcut-pill shortcut-pass-btn"
        onClick={onOpenPass}
        aria-label="Get Garba Entry Pass / Share Card (T)"
        title="Garba Entry Pass (T)"
      >
        <kbd>T</kbd>
        <span>PASS</span>
      </button>

      <button
        type="button"
        id="shortcutQueue"
        data-queue-toggle="true"
        className={`shortcut-pill shortcut-queue-btn ${queueOpen ? 'active' : ''}`}
        onClick={onToggleQueue}
        aria-label={queueOpen ? 'Close Playlist (Q)' : 'Open Playlist (Q)'}
        title={queueOpen ? 'Close Playlist (Q)' : 'Open Playlist (Q)'}
        aria-pressed={queueOpen}
      >
        <kbd>Q</kbd>
        <span>PLAYLIST</span>
      </button>
    </div>
  );
});


export default ShortcutsBar;


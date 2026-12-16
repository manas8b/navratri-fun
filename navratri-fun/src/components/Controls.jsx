import { useState, useRef, useCallback, memo } from 'react';

const Controls = memo(function Controls({
  isPlaying, isShuffle, isMuted, isQueueOpen, isFavorite,
  volume = 1,
  onVolumeChange,
  onPlay, onPrev, onNext, onShuffle, onToggleFavorite,
  onQueue, onToggleMute, onOpenPass,
}) {

  const sliderRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const effectiveVolume = isMuted ? 0 : (volume !== undefined ? volume : 1);
  const volumePct = Math.min(Math.max(Math.round(effectiveVolume * 100), 0), 100);

  const volFromEvent = useCallback((e) => {
    if (!sliderRef.current) return 1;
    const rect = sliderRef.current.getBoundingClientRect();
    const width = rect.width || 1;
    const clientX = e.touches && e.touches.length > 0 ? e.touches[0].clientX : e.clientX;
    if (typeof clientX !== 'number' || isNaN(clientX)) return 1;
    const ratio = (clientX - rect.left) / width;
    return Math.min(Math.max(ratio, 0), 1);
  }, []);

  const handleMouseDown = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
    const newVol = volFromEvent(e);
    onVolumeChange?.(newVol);

    const onMove = (ev) => {
      onVolumeChange?.(volFromEvent(ev));
    };
    const onUp = () => {
      setIsDragging(false);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }, [onVolumeChange, volFromEvent]);

  const handleTouchStart = useCallback((e) => {
    setIsDragging(true);
    const newVol = volFromEvent(e);
    onVolumeChange?.(newVol);

    const onTouchMove = (ev) => {
      onVolumeChange?.(volFromEvent(ev));
    };
    const onTouchEnd = () => {
      setIsDragging(false);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
    };
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd);
    window.addEventListener('touchcancel', onTouchEnd);
  }, [onVolumeChange, volFromEvent]);

  const handleKeyDown = useCallback((e) => {
    let nextVol = null;
    const stepSmall = 0.05;
    const stepLarge = 0.10;

    switch (e.key) {
      case 'ArrowLeft':
      case 'ArrowDown':
        nextVol = Math.max(effectiveVolume - stepSmall, 0);
        break;
      case 'ArrowRight':
      case 'ArrowUp':
        nextVol = Math.min(effectiveVolume + stepSmall, 1);
        break;
      case 'PageDown':
        nextVol = Math.max(effectiveVolume - stepLarge, 0);
        break;
      case 'PageUp':
        nextVol = Math.min(effectiveVolume + stepLarge, 1);
        break;
      case 'Home':
        nextVol = 0;
        break;
      case 'End':
        nextVol = 1;
        break;
      default:
        return;
    }

    e.preventDefault();
    e.stopPropagation();
    onVolumeChange?.(nextVol);
  }, [effectiveVolume, onVolumeChange]);

  return (
    <div className="controls" role="group" aria-label="Audio Playback Controls">
      {/* Previous Track */}
      <button
        className="ctrl-btn prev-btn"
        id="prevBtn"
        title="Previous Track (P)"
        onClick={onPrev}
        aria-label="Previous Track (P)"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
          <path d="M6 5a1 1 0 0 1 1 1v12a1 1 0 1 1-2 0V6a1 1 0 0 1 1-1zm13.12 1.62a1.2 1.2 0 0 1 .38.88v9a1.2 1.2 0 0 1-1.85 1l-7.2-4.5a1.2 1.2 0 0 1 0-2l7.2-4.5a1.2 1.2 0 0 1 1.47.12z"/>
        </svg>
      </button>

      {/* Play / Pause */}
      <button
        className={`ctrl-btn play-btn${isPlaying ? ' playing' : ''}`}
        id="playBtn"
        title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
        onClick={onPlay}
        aria-label={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
      >
        <span className={`play-icon-wrap ${isPlaying ? 'is-playing' : 'is-paused'}`} aria-hidden="true">
          {isPlaying ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
              <rect x="6" y="5" width="4" height="14" rx="2"/>
              <rect x="14" y="5" width="4" height="14" rx="2"/>
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
              <path d="M8 5.14v13.72a1.2 1.2 0 0 0 1.84 1.02l10.7-6.86a1.2 1.2 0 0 0 0-2.04L9.84 4.12A1.2 1.2 0 0 0 8 5.14z"/>
            </svg>
          )}
        </span>
      </button>

      {/* Next Track */}
      <button
        className="ctrl-btn next-btn"
        id="nextBtn"
        title="Next Track (N)"
        onClick={onNext}
        aria-label="Next Track (N)"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
          <path d="M18 5a1 1 0 0 1 1 1v12a1 1 0 1 1-2 0V6a1 1 0 0 1 1-1zM4.88 6.62A1.2 1.2 0 0 1 6.35 6.5l7.2 4.5a1.2 1.2 0 0 1 0 2l-7.2 4.5a1.2 1.2 0 0 1-1.85-1v-9a1.2 1.2 0 0 1 .38-.88z"/>
        </svg>
      </button>

      {/* Shuffle */}
      <button
        className={`ctrl-btn shuffle-btn${isShuffle ? ' active' : ''}`}
        id="shuffleBtn"
        title="Toggle Shuffle"
        onClick={onShuffle}
        aria-label="Toggle Shuffle"
        aria-pressed={isShuffle}
      >
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
          <path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>
        </svg>
      </button>

      {/* Favorite (Heart) */}
      <button
        className={`ctrl-btn fav-btn${isFavorite ? ' active' : ''}`}
        id="favBtn"
        title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        onClick={onToggleFavorite}
        aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        aria-pressed={!!isFavorite}
      >
        {isFavorite ? (
          <svg className="icon-fav-filled" width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
        ) : (
          <svg className="icon-fav-outline" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
        )}
      </button>

      {/* Garba Pass / Ticket (Share Card) */}
      <button
        className="ctrl-btn pass-ctrl-btn"
        id="passBtn"
        title="ગરબા પાસ / Share Pass (T)"
        onClick={onOpenPass}
        aria-label="Get Garba Entry Pass (T)"
      >
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
          <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z" />
          <path d="M13 5v2" />
          <path d="M13 11v2" />
          <path d="M13 17v2" />
        </svg>
      </button>

      {/* Volume & Mute Group with Horizontal Slider (Desktop Expandable) */}

      <div className={`volume-control-group${isDragging ? ' is-dragging' : ''}`}>
        <button
          className={`ctrl-btn volume-btn${isMuted ? ' muted' : ''}`}
          id="volumeBtn"
          title={isMuted ? 'Unmute (M)' : 'Mute (M)'}
          onClick={onToggleMute}
          aria-label={isMuted ? 'Unmute (M)' : `Volume ${volumePct}% (M to mute)`}
          aria-pressed={isMuted}
        >
          {isMuted ? (
            <svg className="icon-vol" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" fillOpacity="0.2"/>
              <line x1="22" y1="9" x2="16" y2="15"/>
              <line x1="16" y1="9" x2="22" y2="15"/>
            </svg>
          ) : (
            <svg className="icon-vol" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" fillOpacity="0.2"/>
              {volumePct > 40 && <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>}
              {volumePct > 70 && <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>}
            </svg>
          )}
        </button>

        {/* Horizontal Volume Slider */}
        <div
          ref={sliderRef}
          className="volume-slider-wrap"
          id="volumeWrap"
          role="slider"
          aria-label="Volume"
          aria-orientation="horizontal"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={volumePct}
          aria-valuetext={`${volumePct}%`}
          tabIndex={0}
          onMouseDown={handleMouseDown}
          onTouchStart={handleTouchStart}
          onKeyDown={handleKeyDown}
        >
          <div className="volume-slider-track">
            <div
              className="volume-slider-fill"
              style={{ width: `${volumePct}%` }}
            />
            <div
              className="volume-slider-thumb"
              style={{ left: `${volumePct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Playlist */}
      <button
        className={`ctrl-btn queue-btn${isQueueOpen ? ' active' : ''}`}
        id="queueBtn"
        data-queue-toggle="true"
        title={isQueueOpen ? 'ગરબા લિસ્ટ બંધ કરો (Q)' : 'ગરબા લિસ્ટ (Q)'}
        onClick={onQueue}
        aria-label={isQueueOpen ? 'Close Garba Playlist (Q)' : 'Open Garba Playlist (Q)'}
        aria-haspopup="dialog"
        aria-pressed={isQueueOpen}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
          <path d="M4 6h16M4 12h10M4 18h16"/>
        </svg>
      </button>
    </div>
  );
});

export default Controls;

/* ============================================================
   ProgressBar.jsx – Seekable progress bar (Touch & Mouse Ready)
   ============================================================ */
import { useCallback, useRef } from 'react';

export default function ProgressBar({ pct, timeStr, dur, onSeek, onDragChange }) {
  const wrapRef = useRef(null);

  const pctFromEvent = useCallback((e) => {
    if (!wrapRef.current) return 0;
    const rect = wrapRef.current.getBoundingClientRect();
    const width = rect.width || 1;
    const x = e.touches && e.touches.length > 0 ? e.touches[0].clientX : e.clientX;
    if (typeof x !== 'number' || isNaN(x)) return 0;
    return Math.min(Math.max(((x - rect.left) / width) * 100, 0), 100);
  }, []);

  const handleMouseDown = useCallback((e) => {
    onDragChange(true);
    onSeek(pctFromEvent(e));

    const onMove = (ev) => onSeek(pctFromEvent(ev));
    const onUp = () => {
      onDragChange(false);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }, [onSeek, onDragChange, pctFromEvent]);

  const handleTouchStart = useCallback((e) => {
    onDragChange(true);
    onSeek(pctFromEvent(e));

    const onTouchMove = (ev) => onSeek(pctFromEvent(ev));
    const onTouchEnd = () => {
      onDragChange(false);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
    };
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd);
    window.addEventListener('touchcancel', onTouchEnd);
  }, [onSeek, onDragChange, pctFromEvent]);

  const safePct = Math.min(Math.max(pct || 0, 0), 100);

  const handleKeyDown = useCallback((e) => {
    const stepSmall = 2.5;
    const stepLarge = 10;
    let newPct = null;

    switch (e.key) {
      case 'ArrowLeft':
      case 'ArrowDown':
        newPct = Math.max(safePct - stepSmall, 0);
        break;
      case 'ArrowRight':
      case 'ArrowUp':
        newPct = Math.min(safePct + stepSmall, 100);
        break;
      case 'PageDown':
        newPct = Math.max(safePct - stepLarge, 0);
        break;
      case 'PageUp':
        newPct = Math.min(safePct + stepLarge, 100);
        break;
      case 'Home':
        newPct = 0;
        break;
      case 'End':
        newPct = 100;
        break;
      default:
        return;
    }

    e.preventDefault();
    e.stopPropagation();
    onSeek(newPct);
  }, [safePct, onSeek]);

  return (
    <div className="progress-container">
      <span className="time-current" id="timeCurrent">{timeStr}</span>

      <div
        className="progress-bar-wrap"
        id="progressWrap"
        ref={wrapRef}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        onKeyDown={handleKeyDown}
        role="slider"
        aria-label="Seek track"
        aria-orientation="horizontal"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(safePct)}
        aria-valuetext={`${timeStr || '0:00'} of ${dur || '0:00'}`}
        tabIndex={0}
      >
        <div className="progress-bar" id="progressBar">
          <div
            className="progress-fill"
            id="progressFill"
            style={{ width: `${safePct}%` }}
          />
          <div
            className="progress-thumb"
            id="progressThumb"
            style={{ left: `${safePct}%` }}
          />
        </div>
      </div>

      <span className="time-total" id="timeTotal">{dur}</span>
    </div>
  );
}

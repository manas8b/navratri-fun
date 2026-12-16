import { useEffect, useRef, memo } from 'react';

/**
 * CustomCursor
 * 
 * Luxury minimal custom cursor with:
 * - Immediate-response crisp warm-gold/white center dot.
 * - Smooth inertia trailing outer ring with soft golden glow.
 * - Guaranteed visibility across all backgrounds, overlays, and modals (z-index: 2147483647).
 * - Immediate appearance on first pointer move.
 * - Intelligent interactive hover states (buttons, links, player controls, shortcuts).
 * - Subtle main title hover enhancement.
 * - Reduced micro-magnetic attraction on primary controls (play button, ctrl buttons, pills).
 * - Clean page-leave hide behavior (without resetting the hero title).
 * - Full accessibility (prefers-reduced-motion) and automatic touch/mobile suppression.
 */
const CustomCursor = memo(function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    const reducedMotionMQ = window.matchMedia('(prefers-reduced-motion: reduce)');

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;

    let magnetTargetX = 0;
    let magnetTargetY = 0;
    let currentMagnetX = 0;
    let currentMagnetY = 0;

    let currentMagnetEl = null;
    let isInitialized = false;
    let isRunning = false;
    let rafId = null;

    const RING_EASE = 0.16;
    const MAGNET_EASE = 0.20;
    const EPSILON = 0.05;

    function enableCursorUI() {
      document.documentElement.classList.add('has-custom-cursor');
      if (dot) dot.style.opacity = '1';
      if (ring) ring.style.opacity = '1';
    }

    function disableCursorUI() {
      document.documentElement.classList.remove('has-custom-cursor');
      if (dot) dot.style.opacity = '0';
      if (ring) ring.style.opacity = '0';
      clearMagnet();
    }

    function startLoop() {
      if (!isRunning) {
        isRunning = true;
        rafId = requestAnimationFrame(update);
      }
    }

    function update() {
      const isReducedMotion = reducedMotionMQ.matches;

      if (isReducedMotion) {
        ringX = mouseX;
        ringY = mouseY;
        currentMagnetX = 0;
        currentMagnetY = 0;
      } else {
        currentMagnetX += (magnetTargetX - currentMagnetX) * MAGNET_EASE;
        currentMagnetY += (magnetTargetY - currentMagnetY) * MAGNET_EASE;

        ringX += (mouseX + currentMagnetX - ringX) * RING_EASE;
        ringY += (mouseY + currentMagnetY - ringY) * RING_EASE;
      }

      if (ring) {
        ring.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0) translate(-50%, -50%)`;
      }

      // Check if trailing has settled
      const dx = Math.abs(mouseX + currentMagnetX - ringX);
      const dy = Math.abs(mouseY + currentMagnetY - ringY);
      const dMagX = Math.abs(magnetTargetX - currentMagnetX);
      const dMagY = Math.abs(magnetTargetY - currentMagnetY);

      if (dx < EPSILON && dy < EPSILON && dMagX < EPSILON && dMagY < EPSILON) {
        ringX = mouseX + currentMagnetX;
        ringY = mouseY + currentMagnetY;
        if (ring) {
          ring.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0) translate(-50%, -50%)`;
        }
        isRunning = false;
        rafId = null;
        return;
      }

      rafId = requestAnimationFrame(update);
    }

    function clearMagnet() {
      magnetTargetX = 0;
      magnetTargetY = 0;
      if (currentMagnetEl) {
        currentMagnetEl.style.transform = '';
        currentMagnetEl = null;
      }
    }

    function onPointerMove(e) {
      // Ignore touch events (only activate on real mouse / pen / trackpad)
      if (e.pointerType === 'touch') {
        disableCursorUI();
        return;
      }

      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!isInitialized) {
        isInitialized = true;
        ringX = mouseX;
        ringY = mouseY;
        enableCursorUI();
      } else {
        if (dot && dot.style.opacity !== '1' && !dot.classList.contains('is-text-input')) {
          dot.style.opacity = '1';
        }
        if (ring && ring.style.opacity !== '1' && !ring.classList.contains('is-hidden')) {
          ring.style.opacity = '1';
        }
      }

      // Center dot follows pointer immediately
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;

      // Intelligent Interactive & Magnetic Detection
      const target = e.target;
      if (!target) {
        startLoop();
        return;
      }

      const textInput = target.closest('input, textarea, [contenteditable="true"], .queue-search-input');
      const titleElement = !textInput && target.closest('.hero-title, .hero-title-wrap, .hero-title-motion-wrapper, .hero');
      const interactiveElement = !textInput && !titleElement && target.closest(
        'button, a, [role="button"], [role="slider"], .ctrl-btn, .play-btn, .shortcut-pill, .shortcut-key-btn, .queue-item, .queue-tab-btn, .queue-close, .queue-fav-mode-control, .progress-bar-wrap, .brand-icon'
      );

      if (textInput) {
        dot.classList.add('is-text-input');
        ring.classList.add('is-hidden');
        ring.classList.remove('is-hovering-interactive', 'is-hovering-title');
        clearMagnet();
      } else if (titleElement) {
        dot.classList.remove('is-text-input');
        dot.style.opacity = '1';
        ring.classList.remove('is-hidden', 'is-hovering-interactive');
        ring.classList.add('is-hovering-title');
        ring.style.opacity = '1';
        clearMagnet();
      } else if (interactiveElement) {
        dot.classList.remove('is-text-input');
        dot.style.opacity = '1';
        ring.classList.remove('is-hidden', 'is-hovering-title');
        ring.classList.add('is-hovering-interactive');
        ring.style.opacity = '1';

        // Check for subtle magnetic pull on primary controls
        const magnetEl = interactiveElement.closest(
          '.play-btn, .ctrl-btn, .brand-icon, .shortcut-key-btn, .shortcut-pill, .queue-close, .queue-tab-btn, .creator-trigger, .creator-close'
        );

        if (magnetEl && !reducedMotionMQ.matches) {
          if (currentMagnetEl && currentMagnetEl !== magnetEl) {
            currentMagnetEl.style.transform = '';
          }
          currentMagnetEl = magnetEl;

          const rect = magnetEl.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const dx = mouseX - cx;
          const dy = mouseY - cy;

          // Subtle pull on cursor ring (reduced by ~35%)
          magnetTargetX = -dx * 0.18;
          magnetTargetY = -dy * 0.18;

          // Gentle micro-shift on element: ~2.5px for smaller controls, up to 3.5px for play button
          const isPlayBtn = magnetEl.classList.contains('play-btn');
          const maxShift = isPlayBtn ? 3.5 : 2.5;
          const shiftFactor = isPlayBtn ? 0.10 : 0.08;

          const elShiftX = Math.max(-maxShift, Math.min(maxShift, dx * shiftFactor));
          const elShiftY = Math.max(-maxShift, Math.min(maxShift, dy * shiftFactor));
          magnetEl.style.transform = `translate3d(${elShiftX.toFixed(2)}px, ${elShiftY.toFixed(2)}px, 0)`;
        } else {
          clearMagnet();
        }
      } else {
        dot.classList.remove('is-text-input');
        dot.style.opacity = '1';
        ring.classList.remove('is-hidden', 'is-hovering-interactive', 'is-hovering-title');
        ring.style.opacity = '1';
        clearMagnet();
      }

      startLoop();
    }

    function onMouseDown() {
      if (ring) {
        ring.classList.add('is-pressed');
      }
    }

    function onMouseUp() {
      if (ring) {
        ring.classList.remove('is-pressed');
      }
    }

    function onMouseLeave() {
      if (dot) dot.style.opacity = '0';
      if (ring) ring.style.opacity = '0';
      clearMagnet();
    }

    function onMouseEnter() {
      if (isInitialized) {
        if (dot && !dot.classList.contains('is-text-input')) dot.style.opacity = '1';
        if (ring && !ring.classList.contains('is-hidden')) ring.style.opacity = '1';
        startLoop();
      }
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown, { passive: true });
    window.addEventListener('mouseup', onMouseUp, { passive: true });
    document.documentElement.addEventListener('mouseleave', onMouseLeave, { passive: true });
    document.documentElement.addEventListener('mouseenter', onMouseEnter, { passive: true });
    window.addEventListener('blur', onMouseLeave, { passive: true });

    return () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      document.documentElement.removeEventListener('mouseleave', onMouseLeave);
      document.documentElement.removeEventListener('mouseenter', onMouseEnter);
      window.removeEventListener('blur', onMouseLeave);
      clearMagnet();
    };
  }, []);

  return (
    <div className="custom-cursor-container" aria-hidden="true" ref={containerRef}>
      <div className="custom-cursor-ring" ref={ringRef} />
      <div className="custom-cursor-dot" ref={dotRef} />
    </div>
  );
});

export default CustomCursor;

/* ============================================================
   AlbumArt.jsx – Borderless Circular Album Art with Inertia (React)
   ============================================================ */

import { useState, useEffect, useRef, memo } from 'react';
import { preloadImage, isImageLoaded } from '../utils/imagePreloader';

const AlbumArt = memo(function AlbumArt({ coverUrl, title, isPlaying, analyserRef }) {
  const imgRef = useRef(null);
  const [displayedCover, setDisplayedCover] = useState(coverUrl);
  const [isSwitching, setIsSwitching] = useState(false);
  const latestRequestIdRef = useRef(0);
  const currentDisplayedRef = useRef(displayedCover);
  const switchTimerRef = useRef(null);

  // Sync ref with current displayed cover
  useEffect(() => {
    currentDisplayedRef.current = displayedCover;
  }, [displayedCover]);

  // Race-proof, asynchronous artwork loader with request token
  useEffect(() => {
    if (!coverUrl) {
      setDisplayedCover(null);
      return;
    }

    // If already showing this coverUrl, do nothing
    if (currentDisplayedRef.current === coverUrl) {
      return;
    }

    const requestId = ++latestRequestIdRef.current;

    const applyCover = () => {
      setDisplayedCover(coverUrl);
      setIsSwitching(true);
      if (switchTimerRef.current) clearTimeout(switchTimerRef.current);
      switchTimerRef.current = setTimeout(() => {
        if (latestRequestIdRef.current === requestId) {
          setIsSwitching(false);
        }
      }, 720);
    };

    // If already cached/loaded, update immediately with transition
    if (isImageLoaded(coverUrl)) {
      applyCover();
      return;
    }

    // Keep current artwork displayed until new artwork finishes loading
    let isCancelled = false;
    preloadImage(coverUrl)
      .then(() => {
        // Confirm this is STILL the latest requested artwork
        if (!isCancelled && latestRequestIdRef.current === requestId) {
          applyCover();
        }
      })
      .catch(() => {
        // On load error, if this is still the active request, display it so fallback triggers gracefully
        if (!isCancelled && latestRequestIdRef.current === requestId) {
          applyCover();
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [coverUrl]);

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      if (switchTimerRef.current) clearTimeout(switchTimerRef.current);
    };
  }, []);

  const physicsRef = useRef({
    angle: 0,
    velocity: 0,
    targetVelocity: 0,
    beatScale: 1,
    prevBass: 0,
    freqData: new Uint8Array(16),
    rafId: null,
    isLoopRunning: false,
  });

  /* ── Smooth Inertial Rotation & Beat-Pulse Animation Loop ── */
  useEffect(() => {
    const prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const state = physicsRef.current;

    const updatePhysics = () => {
      state.targetVelocity = isPlaying ? 0.42 : 0;
      const accel = isPlaying ? 0.08 : 0.025;
      state.velocity += (state.targetVelocity - state.velocity) * accel;

      let targetBeatScale = 1.0;
      if (isPlaying && analyserRef?.current) {
        try {
          analyserRef.current.getByteFrequencyData(state.freqData);
          let bassSum = 0;
          for (let k = 0; k <= 5; k++) {
            bassSum += state.freqData[k] || 0;
          }
          const rawBass = bassSum / (6 * 255.0);
          const bassEnergy = rawBass > 0.03 ? Math.min(1.0, (rawBass - 0.03) / 0.97) : 0;
          const kickSurge = Math.max(0, bassEnergy - (state.prevBass || 0));
          state.prevBass = (state.prevBass || 0) * 0.6 + bassEnergy * 0.4;

          const dynamicBeat = Math.min(1.0, bassEnergy * 0.65 + kickSurge * 1.35);
          targetBeatScale = 1.0 + dynamicBeat * 0.035; // Maximum 3.5% scale on intense beats
        } catch {
          targetBeatScale = 1.0;
        }
      } else {
        state.prevBass = 0;
      }

      const isRising = targetBeatScale > state.beatScale;
      const beatLerp = isRising ? 0.35 : 0.12;
      state.beatScale += (targetBeatScale - state.beatScale) * beatLerp;

      const hasMovement = state.velocity > 0.001 || Math.abs(state.beatScale - 1.0) > 0.001;

      if (hasMovement) {
        state.angle = (state.angle + state.velocity) % 360;
        if (imgRef.current) {
          imgRef.current.style.transform = `rotate(${state.angle.toFixed(2)}deg) scale(${state.beatScale.toFixed(4)})`;
        }
        state.rafId = requestAnimationFrame(updatePhysics);
      } else {
        state.velocity = 0;
        state.beatScale = 1.0;
        if (imgRef.current) {
          imgRef.current.style.transform = `rotate(${state.angle.toFixed(2)}deg) scale(1)`;
        }
        state.isLoopRunning = false;
        state.rafId = null;
      }
    };

    const startLoop = () => {
      if (!state.isLoopRunning && (typeof document === 'undefined' || !document.hidden)) {
        state.isLoopRunning = true;
        state.rafId = requestAnimationFrame(updatePhysics);
      }
    };

    const stopLoop = () => {
      if (state.rafId) {
        cancelAnimationFrame(state.rafId);
        state.rafId = null;
      }
      state.isLoopRunning = false;
    };

    startLoop();

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (isPlaying || state.velocity > 0.001 || Math.abs(state.beatScale - 1.0) > 0.001) {
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      stopLoop();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isPlaying, analyserRef]);

  return (
    <div className="album-art-container" aria-hidden="true">
      <div className={`album-art${isPlaying ? ' playing' : ''}`} id="albumArt">
        <div className={`album-art-inner${isSwitching ? ' album-art-switching' : ''}`}>
          <div className="album-art-img" id="albumArtImg" ref={imgRef}>
            {displayedCover ? (
              <img
                src={displayedCover}
                alt={title || ''}
                className="album-cover-img"
                width="82"
                height="82"
                loading="eager"
                decoding="async"
                fetchPriority="high"
              />
            ) : (
              <div className="album-cover-fallback" role="img" aria-label="Music note icon">🎵</div>
            )}
            <div className="disc-center-hole" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
});

export default AlbumArt;

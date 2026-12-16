import { useEffect, useRef, memo } from 'react';
import AlbumArt from './AlbumArt';
import TrackInfo from './TrackInfo';
import ProgressBar from './ProgressBar';
import Controls from './Controls';
import WaveformEqualizer from './WaveformEqualizer';
import { useAlbumColor } from '../hooks/useAlbumColor';

const Player = memo(function Player({
  track, isPlaying, isShuffle, isMuted, isFavorite, pct, timeStr, durStr,
  volume, onVolumeChange,
  audioRef,
  analyserRef,
  onPlay, onPrev, onNext, onShuffle, onToggleMute, onToggleFavorite,
  onSeek, onDragChange,
  onQueue,
  isQueueOpen,
  onOpenCreator,
  onOpenPass,
}) {

  const ambientGlow = useAlbumColor(track?.coverUrl);
  const glowRef = useRef(null);
  const playerCardRef = useRef(null);

  /* ── Smooth Ambient Glow & Player Card Beat Reaction ── */
  useEffect(() => {
    const prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 600;

    let rafId = null;
    let isRunning = false;
    let smoothEnergy = 0;
    let prevBass = 0;
    const freqData = new Uint8Array(32);

    const updateGlow = () => {
      let targetEnergy = 0;

      if (isPlaying && analyserRef?.current) {
        try {
          analyserRef.current.getByteFrequencyData(freqData);

          let bassSum = 0;
          for (let k = 0; k <= 5; k++) {
            bassSum += freqData[k] || 0;
          }
          const rawBass = bassSum / (6 * 255.0);
          const bassEnergy = rawBass > 0.03 ? Math.min(1.0, (rawBass - 0.03) / 0.97) : 0;
          const kickSurge = Math.max(0, bassEnergy - prevBass);
          prevBass = prevBass * 0.6 + bassEnergy * 0.4;

          let midSum = 0;
          for (let k = 6; k <= 18; k++) {
            midSum += freqData[k] || 0;
          }
          const midEnergy = midSum / (13 * 255.0);

          targetEnergy = Math.min(1.0, bassEnergy * 0.65 + kickSurge * 1.4 + midEnergy * 0.25);
        } catch {
          targetEnergy = 0;
        }
      } else {
        prevBass = 0;
      }

      const isRising = targetEnergy > smoothEnergy;
      const lerpFactor = isRising ? (isPlaying ? 0.32 : 0.15) : 0.08;
      smoothEnergy += (targetEnergy - smoothEnergy) * lerpFactor;

      const effectiveEnergy = isMobile ? smoothEnergy * 0.65 : smoothEnergy;

      if (glowRef.current) {
        const glowScale = prefersReducedMotion ? 1.0 : (1.0 + effectiveEnergy * 0.08);
        const baseOpacity = isPlaying ? 0.68 : 0.45;
        const glowOpacity = Math.min(1.0, baseOpacity + effectiveEnergy * 0.32);
        glowRef.current.style.transform = `scale(${glowScale.toFixed(4)}) translateZ(0)`;
        glowRef.current.style.opacity = glowOpacity.toFixed(3);
      }

      if (isPlaying || smoothEnergy > 0.002) {
        rafId = requestAnimationFrame(updateGlow);
      } else {
        smoothEnergy = 0;
        if (glowRef.current) {
          glowRef.current.style.transform = 'scale(1) translateZ(0)';
          glowRef.current.style.opacity = '0.45';
        }
        isRunning = false;
        rafId = null;
      }
    };

    const startLoop = () => {
      if (!isRunning && (typeof document === 'undefined' || !document.hidden)) {
        isRunning = true;
        rafId = requestAnimationFrame(updateGlow);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      isRunning = false;
    };

    startLoop();

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (isPlaying || smoothEnergy > 0.002) {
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
    <section className={`player-wrapper${isQueueOpen ? ' queue-open' : ''}`} aria-label="Music Player">
      {/* Dynamic Ambient Glow behind the Player Card */}
      <div
        ref={glowRef}
        className={`player-ambient-glow${isPlaying ? ' playing' : ''}`}
        style={{ '--ambient-color': ambientGlow }}
        aria-hidden="true"
      />

      {/* Beat-Reactive Waveform / Equalizer around Player */}
      <WaveformEqualizer trackId={track?.id} isPlaying={isPlaying} audioRef={audioRef} analyserRef={analyserRef} />

      <div className={`player${isPlaying ? ' playing' : ''}`} id="musicPlayer" ref={playerCardRef}>

        {/* Left: Circular Album Art */}
        <AlbumArt coverUrl={track?.coverUrl} title={track?.name} isPlaying={isPlaying} analyserRef={analyserRef} />

        {/* Center: Track Info + Scrubber Bar + Mobile Creator Sparkle Trigger */}
        <div className="player-center">
          <div className="player-center-top">
            <TrackInfo name={track?.name} translit={track?.translit} artist={track?.artist} />
            <div className="creator-glow-wrapper player-creator-glow-wrap">
              <div className="creator-trigger-glow" aria-hidden="true" />
              <button
                type="button"
                className="creator-trigger player-creator-trigger"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenCreator?.();
                }}
                aria-label="Meet the Creator"
                title="Meet the Creator"
              >
                <img
                  src="/creator-avatar-placeholder.svg"
                  alt="Meet the Creator"
                  className="creator-trigger-avatar"
                  width="36"
                  height="36"
                />
              </button>
            </div>
          </div>
          <ProgressBar
            pct={pct}
            timeStr={timeStr}
            dur={durStr || track?.dur}
            onSeek={onSeek}
            onDragChange={onDragChange}
          />
        </div>

        {/* Right: iOS Controls */}
        <Controls
          isPlaying={isPlaying}
          isShuffle={isShuffle}
          isMuted={isMuted}
          isQueueOpen={isQueueOpen}
          isFavorite={isFavorite}
          volume={volume}
          onVolumeChange={onVolumeChange}
          onPlay={onPlay}
          onPrev={onPrev}
          onNext={onNext}
          onShuffle={onShuffle}
          onToggleFavorite={onToggleFavorite}
          onToggleMute={onToggleMute}
          onQueue={onQueue}
          onOpenPass={onOpenPass}
        />


      </div>
    </section>
  );
});

export default Player;

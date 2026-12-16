/* ============================================================
   WaveformEqualizer.jsx – Highly Sensitive Audio-Reactive Fluid Wave
   Real-time multi-band Web Audio spectrum analysis, kick transient surge,
   dual golden spline curves, and natural asymmetric attack/release physics.
   ============================================================ */

import { useEffect, useRef, memo } from 'react';

const WaveformEqualizer = memo(function WaveformEqualizer({ trackId, isPlaying, analyserRef }) {
  const canvasRef = useRef(null);

  // Smooth animation and frequency state
  const animStateRef = useRef({
    energy: 0,
    prevBass: 0,
    beatIntensity: 0,
    playBurst: 0,
    layerHeights: [new Array(24).fill(0), new Array(24).fill(0)],
    time: 0,
    isLoopRunning: false,
    rafId: null,
  });

  /* ── 1. Trigger visual pulse animation on track switch ── */
  useEffect(() => {
    if (trackId !== undefined) {
      animStateRef.current.playBurst = 0.8;
    }
  }, [trackId]);

  /* ── 2. Canvas Rendering Loop ── */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    // Fewer curve points on mobile = fewer bezier calculations per frame
    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 600;
    const NUM_POINTS = isMobile ? 12 : 24;
    const dataArray = new Uint8Array(64);
    const prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(rect.width || canvas.parentElement?.clientWidth || 800, 100);
      height = Math.max(rect.height || 56, 30);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => resize());
      if (canvas.parentElement) {
        resizeObserver.observe(canvas.parentElement);
      }
    }
    window.addEventListener('resize', resize);

    const state = animStateRef.current;

    const render = () => {
      if (typeof document !== 'undefined' && document.hidden) {
        state.isLoopRunning = false;
        return;
      }

      ctx.clearRect(0, 0, width, height);

      const targetEnergy = isPlaying ? 1 : 0;
      const lerpSpeed = isPlaying ? 0.20 : 0.05;
      state.energy += (targetEnergy - state.energy) * lerpSpeed;
      state.playBurst *= 0.88;

      // When energy is exhausted and not playing, halt loop
      if (!isPlaying && state.energy <= 0.003) {
        state.energy = 0;
        state.isLoopRunning = false;
        ctx.clearRect(0, 0, width, height);
        return;
      }

      if (state.energy > 0.001) {
        let hasRealAudio = false;
        let bassEnergy = 0;
        let midEnergy = 0;
        let trebleEnergy = 0;
        let instantSurge = 0;

        /* ── Real Audio Frequency Analysis ── */
        if (analyserRef?.current && isPlaying) {
          analyserRef.current.getByteFrequencyData(dataArray);

          // Sub-bass & kick (bins 0 to 4)
          let bassSum = 0;
          for (let k = 0; k <= 4; k++) {
            bassSum += dataArray[k] || 0;
          }
          const rawBass = bassSum / (5 * 255.0);
          bassEnergy = rawBass > 0.02 ? Math.min(1.0, (rawBass - 0.02) / 0.98) : 0;

          // Vocals & low-mids (bins 5 to 20)
          let midSum = 0;
          for (let k = 5; k <= 20; k++) {
            midSum += dataArray[k] || 0;
          }
          midEnergy = midSum / (16 * 255.0);

          // Treble & percussion (bins 21 to 45)
          let trebleSum = 0;
          for (let k = 21; k <= 45; k++) {
            trebleSum += dataArray[k] || 0;
          }
          trebleEnergy = trebleSum / (25 * 255.0);

          // Instant kick & dhol transient surge
          instantSurge = Math.max(0, bassEnergy - (state.prevBass || 0));
          state.prevBass = (state.prevBass || 0) * 0.55 + bassEnergy * 0.45;

          if (bassSum > 8 || midSum > 8 || trebleSum > 8) {
            hasRealAudio = true;
          }

          // Advance wave phase strictly in sync with real music energy & beats
          state.time += (bassEnergy * 0.08 + instantSurge * 0.20 + midEnergy * 0.03);
        }

        const maxWaveHeight = (height * 0.78) * state.energy;
        const step = width / (NUM_POINTS - 1);

        /* ── Helper: Draw Dynamic Audio-Reactive Fluid Wave Curve ── */
        const drawFluidWave = (layerIdx, heightScale, fillGrad, strokeColor, lineWidth) => {
          const points = [];
          const prevHeights = state.layerHeights[layerIdx] || (state.layerHeights[layerIdx] = new Array(NUM_POINTS).fill(0));

          for (let i = 0; i < NUM_POINTS; i++) {
            const x = i * step;
            const normX = i / (NUM_POINTS - 1);

            // Natural arch envelope across the player
            const envelope = Math.sin(Math.PI * normX);

            let liveAmp = 0;

            if (hasRealAudio && isPlaying) {
              // Direct frequency spectrum sampling:
              // Left: Sub-bass & Dhol kicks (Bins 0-5)
              // Center: Melodic vocals & low-mids (Bins 6-20)
              // Right: Percussion & high transients (Bins 21-45)
              const sampleBin = Math.min(45, Math.floor(Math.pow(normX, 0.82) * 40));
              const rawBinAmp = (dataArray[sampleBin] || 0) / 255.0;

              // Frequency weighting for punchy bass & clear melody
              let freqWeight = 1.0;
              if (sampleBin <= 4) {
                freqWeight = 1.85 - (sampleBin / 4) * 0.45; // 1.85 down to 1.40
              } else if (sampleBin <= 16) {
                freqWeight = 1.40 - ((sampleBin - 4) / 12) * 0.30; // 1.40 down to 1.10
              } else {
                freqWeight = 1.10 - ((sampleBin - 16) / 29) * 0.25; // 1.10 down to 0.85
              }

              // Dynamic nonlinear power response curve
              const dynamicVal = Math.pow(Math.min(1.2, rawBinAmp * freqWeight), 1.25);

              // Pure kick/dhol beat surge
              const beatImpact = (normX < 0.6 ? 1.8 : 1.0) * instantSurge * 2.8 + bassEnergy * 0.35;
              
              // Secondary layer harmonic offset
              const harmonicOffset = (layerIdx === 0) ? 0 : Math.sin(normX * Math.PI * 4 + state.time) * (midEnergy * 0.16 + trebleEnergy * 0.12);

              const rawCombined = dynamicVal * 1.05 + beatImpact + harmonicOffset;
              liveAmp = Math.tanh(rawCombined * 1.25) * 0.98;
            } else {
              // Clean resting baseline when quiet/paused
              liveAmp = 0.02;
            }

            const minBaseH = height * 0.04;
            const targetPointH = Math.max(minBaseH * envelope * state.energy, liveAmp * maxWaveHeight * heightScale * envelope);

            const prevH = prevHeights[i] || 0;
            const isRising = targetPointH > prevH;

            // Fast Snappy Attack on beat hits (0.45) & Smooth gravity decay (0.10)
            const lerpFactor = isPlaying ? (isRising ? 0.45 : 0.10) : 0.08;
            const smoothH = prevH + (targetPointH - prevH) * lerpFactor;
            prevHeights[i] = smoothH;

            const maxAllowedH = height * (layerIdx === 0 ? 0.72 : 0.85);
            const burstBonus = prefersReducedMotion ? 0 : Math.min(state.playBurst * (height * 0.08), height * 0.08) * envelope;
            const finalH = Math.min(Math.max(minBaseH * 0.3, (smoothH + burstBonus) * (layerIdx === 0 ? 0.80 : 1.0)), maxAllowedH);

            const waveY = height - finalH;
            points.push({ x, y: waveY });
          }

          // Fill Fluid Wave Body
          ctx.beginPath();
          ctx.moveTo(points[0].x, height);
          ctx.lineTo(points[0].x, points[0].y);

          for (let i = 1; i < points.length; i++) {
            const xc = (points[i - 1].x + points[i].x) / 2;
            const yc = (points[i - 1].y + points[i].y) / 2;
            ctx.quadraticCurveTo(points[i - 1].x, points[i - 1].y, xc, yc);
          }

          ctx.lineTo(width, height);
          ctx.closePath();
          ctx.fillStyle = fillGrad;
          ctx.fill();

          // Luminous Crest Edge Line
          ctx.beginPath();
          ctx.moveTo(points[0].x, points[0].y);
          for (let i = 1; i < points.length; i++) {
            const xc = (points[i - 1].x + points[i].x) / 2;
            const yc = (points[i - 1].y + points[i].y) / 2;
            ctx.quadraticCurveTo(points[i - 1].x, points[i - 1].y, xc, yc);
          }
          ctx.strokeStyle = strokeColor;
          ctx.lineWidth = lineWidth;
          ctx.stroke();
        };

        // 1. Back Layer (Warm Ambient Orange/Amber Depth)
        const backGrad = ctx.createLinearGradient(0, height - maxWaveHeight, 0, height);
        backGrad.addColorStop(0, `rgba(232, 118, 42, ${0.42 * state.energy})`);
        backGrad.addColorStop(0.5, `rgba(245, 200, 110, ${0.22 * state.energy})`);
        backGrad.addColorStop(1, 'rgba(30, 15, 6, 0)');
        drawFluidWave(0, 0.80, backGrad, `rgba(245, 180, 80, ${0.60 * state.energy})`, 1.6);

        // 2. Front Layer (Bold Luminous Golden Wave with live frequency peaks)
        const frontGrad = ctx.createLinearGradient(0, height - maxWaveHeight, 0, height);
        frontGrad.addColorStop(0, `rgba(255, 245, 215, ${0.85 * state.energy})`);
        frontGrad.addColorStop(0.4, `rgba(245, 223, 160, ${0.48 * state.energy})`);
        frontGrad.addColorStop(1, 'rgba(30, 15, 6, 0)');
        drawFluidWave(1, 1.0, frontGrad, `rgba(255, 255, 255, ${0.98 * state.energy})`, 2.4);
      }

      state.rafId = requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (!state.isLoopRunning && !document.hidden) {
        state.isLoopRunning = true;
        state.rafId = requestAnimationFrame(render);
      }
    };

    startLoop();

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (state.rafId) {
          cancelAnimationFrame(state.rafId);
          state.rafId = null;
        }
        state.isLoopRunning = false;
      } else if (isPlaying || state.energy > 0.003) {
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      if (state.rafId) {
        cancelAnimationFrame(state.rafId);
        state.rafId = null;
      }
      state.isLoopRunning = false;
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isPlaying, analyserRef]);

  return (
    <div className={`player-waveform-wrap${isPlaying ? ' active' : ''}`} aria-hidden="true">
      <canvas ref={canvasRef} className="waveform-canvas" />
    </div>
  );
});

export default WaveformEqualizer;

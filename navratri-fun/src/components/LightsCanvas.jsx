/* ============================================================
   LightsCanvas.jsx – Floating Navratri Festive Particles (Optimized Canvas)
   Clear, vibrant floating festive particles with golden dust,
   rare hero particles, micro sparkle bursts, delta-time timing,
   tab visibility pausing, responsive density scaling, and zero-leak cleanup.
   ============================================================ */

import { useEffect, useRef, memo } from 'react';

// Active 4-asset particle set (dhol and rangoli preserved in /particles/ for future use)
const PARTICLE_SOURCES = [
  '/particles/diya.svg',     // 0: Diya (Eligible for Hero)
  '/particles/dandiya.svg',  // 1: Dandiya (Eligible for Hero)
  '/particles/sparkle.svg',  // 2: Sparkle (Eligible for Micro-bursts)
  '/particles/marigold.svg', // 3: Marigold
];

const LightsCanvas = memo(function LightsCanvas({ analyserRef, isPlaying }) {
  const canvasRef = useRef(null);
  const isPlayingRef = useRef(isPlaying);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    // Preload custom artwork assets once
    const loadedImages = PARTICLE_SOURCES.map((src) => {
      const img = new Image();
      img.src = src;
      return img;
    });

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = null;
    let isRunning = false;
    let lastTime = 0;
    let smoothAudioPulse = 0;
    const audioData = new Uint8Array(16);

    const prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Low-end device heuristic: ≤2 CPU cores signals a budget/entry-level device
    const isLowEnd = typeof navigator !== 'undefined' && navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 2;

    // Responsive base particle size: 19px desktop, 16px tablet, 13px mobile, 11px compact
    const getParticleSize = (w) => {
      const base = w <= 380 ? 11 : w <= 600 ? 13 : w <= 1024 ? 16 : 19;
      return isLowEnd ? Math.max(10, base - 2) : base;
    };

    // Visual depth sizing distribution: 70% Small, 25% Medium, 5% Large
    const getScaleFactor = () => {
      const r = Math.random();
      if (r < 0.70) {
        // 70% Small: 0.75x–0.95x
        return 0.75 + Math.random() * 0.20;
      }
      if (r < 0.95) {
        // 25% Medium: 1.00x–1.25x
        return 1.00 + Math.random() * 0.25;
      }
      // 5% Large: 1.35x–1.65x
      return 1.35 + Math.random() * 0.30;
    };

    // Main particle count
    const getParticleCount = (w) => {
      const base = w < 600 ? 10 : w < 1024 ? 14 : 18;
      return isLowEnd ? Math.max(4, Math.floor(base * 0.55)) : base;
    };

    // Golden dust point count
    const getDustCount = (w) => {
      const base = w < 600 ? 12 : w < 1024 ? 20 : 30;
      return isLowEnd ? Math.max(5, Math.floor(base * 0.45)) : base;
    };

    let numParticles = getParticleCount(width);
    let numDust = getDustCount(width);

    /* ── Main Particle Factory ── */
    const createParticle = (spawnBelow = true, currentParticles = []) => {
      const imgIdx = Math.floor(Math.random() * PARTICLE_SOURCES.length);
      const isEligibleHero = (imgIdx === 0 || imgIdx === 1) && !prefersReducedMotion;
      const heroLimit = width < 600 ? 1 : 2;
      const currentHeroCount = currentParticles.filter(p => p.isHero).length;
      const isHero = isEligibleHero && currentHeroCount < heroLimit && Math.random() < 0.16;

      const scale = isHero
        ? 1.55 + Math.random() * 0.22 // 1.55x–1.77x for hero particles
        : getScaleFactor();

      const opacity = isHero
        ? 0.60 + Math.random() * 0.15 // Slightly richer presence, remains subtle
        : 0.45 + Math.random() * 0.25;

      const baseSpeedY = (0.38 + Math.random() * 0.45) * (prefersReducedMotion ? 0.4 : isLowEnd ? 0.65 : 1.0);
      const speedY = isHero ? baseSpeedY * 0.72 : baseSpeedY; // Hero particles float slightly slower

      return {
        imgIdx,
        isHero,
        scale,
        x: Math.random() * width,
        y: spawnBelow
          ? height + Math.random() * (height * 0.8)
          : Math.random() * height,
        speedY,
        speedX: (Math.random() - 0.5) * (isLowEnd ? 0.2 : 0.3),
        oscSpeed: 0.7 + Math.random() * 1.0,
        phase: Math.random() * Math.PI * 2,
        opacity,
      };
    };

    /* ── Golden Dust Factory ── */
    const createDust = (spawnBelow = false) => ({
      x: Math.random() * width,
      y: spawnBelow ? height + Math.random() * 20 : Math.random() * height,
      radius: 0.75 + Math.random() * 0.65, // 0.75px to 1.4px
      speedY: (0.15 + Math.random() * 0.18) * (prefersReducedMotion ? 0.3 : 1.0),
      speedX: (Math.random() - 0.5) * 0.12,
      opacity: 0.12 + Math.random() * 0.16, // Very subtle, 12% to 28%
    });

    let particles = [];
    particles = Array.from({ length: numParticles }, () => createParticle(false, particles));

    let dustPool = Array.from({ length: numDust }, () => createDust(false));

    /* ── Micro-burst State (Reusable, zero allocations) ── */
    const burstState = {
      active: false,
      x: 0,
      y: 0,
      startTime: 0,
      duration: 0.75, // Seconds
      lastTriggerTime: 0,
      nextInterval: 5.0 + Math.random() * 3.0, // Every 5–8 seconds
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high'; // Maximum visual fidelity for festive particles

      // Update main particles
      const targetCount = getParticleCount(width);
      if (particles.length !== targetCount) {
        if (particles.length < targetCount) {
          const toAdd = targetCount - particles.length;
          for (let i = 0; i < toAdd; i++) {
            particles.push(createParticle(true, particles));
          }
        } else {
          particles.length = targetCount;
        }
      }

      // Update dust pool
      const targetDust = getDustCount(width);
      if (dustPool.length !== targetDust) {
        if (dustPool.length < targetDust) {
          const toAdd = targetDust - dustPool.length;
          for (let i = 0; i < toAdd; i++) {
            dustPool.push(createDust(true));
          }
        } else {
          dustPool.length = targetDust;
        }
      }
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    let elapsedTime = 0;

    const render = (now) => {
      if (typeof document !== 'undefined' && document.hidden) {
        isRunning = false;
        return;
      }

      if (!lastTime) lastTime = now;
      const delta = Math.min((now - lastTime) / 1000, 0.1); // Clamp delta to avoid huge jumps
      lastTime = now;
      elapsedTime += delta;

      /* ── Audio Pulse Extraction ── */
      if (isPlayingRef.current && analyserRef?.current && !prefersReducedMotion) {
        try {
          analyserRef.current.getByteFrequencyData(audioData);
          let sum = 0;
          for (let k = 0; k <= 5; k++) {
            sum += audioData[k] || 0;
          }
          const rawEnergy = sum / (6 * 255.0);
          const energyNorm = rawEnergy > 0.03 ? Math.min(1.0, (rawEnergy - 0.03) / 0.97) : 0;
          const lerp = energyNorm > smoothAudioPulse ? 0.25 : 0.08;
          smoothAudioPulse += (energyNorm - smoothAudioPulse) * lerp;
        } catch {
          smoothAudioPulse = 0;
        }
      } else {
        smoothAudioPulse += (0 - smoothAudioPulse) * 0.1;
      }

      const audioSpeedMul = isLowEnd || prefersReducedMotion ? 1.0 : (1.0 + (width < 600 ? smoothAudioPulse * 0.10 : smoothAudioPulse * 0.22));

      ctx.clearRect(0, 0, width, height);

      /* ── 1. Render Golden Dust Layer (Batched single GPU draw call) ── */
      const baseDustAlpha = Math.min(0.24, 0.16 * (1.0 + (width < 600 ? smoothAudioPulse * 0.15 : smoothAudioPulse * 0.35)));
      ctx.fillStyle = '#FBD786';
      ctx.globalAlpha = baseDustAlpha;
      ctx.beginPath();
      for (let j = 0; j < dustPool.length; j++) {
        const d = dustPool[j];
        d.y -= d.speedY * (delta * 60) * audioSpeedMul;
        d.x += d.speedX * (delta * 60);

        if (d.y < -5) {
          d.y = height + 5;
          d.x = Math.random() * width;
        }

        ctx.moveTo(d.x + d.radius, d.y);
        ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
      }
      ctx.fill();

      /* ── 2. Trigger & Render Occasional Sparkle Micro-Burst ── */
      if (!prefersReducedMotion && !isLowEnd) {
        if (!burstState.active && (elapsedTime - burstState.lastTriggerTime > burstState.nextInterval)) {
          // Find an active sparkle on screen
          const eligibleSparkles = particles.filter(p => p.imgIdx === 2 && p.y > 60 && p.y < height - 60);
          if (eligibleSparkles.length > 0) {
            const targetSparkle = eligibleSparkles[Math.floor(Math.random() * eligibleSparkles.length)];
            burstState.active = true;
            burstState.x = targetSparkle.x;
            burstState.y = targetSparkle.y;
            burstState.startTime = elapsedTime;
            burstState.lastTriggerTime = elapsedTime;
            burstState.nextInterval = 5.0 + Math.random() * 4.0;
          }
        }

        if (burstState.active) {
          const progress = (elapsedTime - burstState.startTime) / burstState.duration;
          if (progress >= 1.0) {
            burstState.active = false;
          } else {
            const easeOut = Math.sin((progress * Math.PI) / 2);
            const fade = (1 - progress) * 0.75;
            const dist = 10 + easeOut * 12; // Expands outward subtly

            ctx.fillStyle = '#FFF5D7';
            ctx.globalAlpha = fade;

            // 3 delicate micro-dots around the sparkle
            const angles = [0, 2.094, 4.188]; // 0, 120, 240 deg
            for (let a = 0; a < 3; a++) {
              const dotX = burstState.x + Math.cos(angles[a] + easeOut * 0.5) * dist;
              const dotY = burstState.y + Math.sin(angles[a] + easeOut * 0.5) * dist;
              ctx.beginPath();
              ctx.arc(dotX, dotY, 1.1, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }

      /* ── 3. Render Main Navratri Festive Particles ── */
      const baseSize = getParticleSize(width);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y -= p.speedY * (delta * 60) * audioSpeedMul;
        p.x += (p.speedX + Math.sin(elapsedTime * p.oscSpeed + p.phase) * 0.4) * (delta * 60);

        // Reset to bottom once floated past top
        if (p.y < -35) {
          const newP = createParticle(true, particles);
          p.imgIdx = newP.imgIdx;
          p.isHero = newP.isHero;
          p.scale = newP.scale;
          p.x = Math.random() * width;
          p.y = height + 30;
          p.speedY = newP.speedY;
          p.opacity = newP.opacity;
        }

        const img = loadedImages[p.imgIdx];
        if (img && img.complete && img.naturalWidth > 0) {
          const size = baseSize * p.scale;
          const halfSize = size / 2;
          const particleAlpha = Math.min(1.0, p.opacity * (1.0 + (width < 600 ? smoothAudioPulse * 0.10 : smoothAudioPulse * 0.20)));
          ctx.globalAlpha = particleAlpha;
          ctx.drawImage(img, p.x - halfSize, p.y - halfSize, size, size);
        }
      }

      rafId = requestAnimationFrame(render);
    };

    const startAnimation = () => {
      if (!isRunning && !(typeof document !== 'undefined' && document.hidden)) {
        isRunning = true;
        lastTime = 0;
        rafId = requestAnimationFrame(render);
      }
    };

    const stopAnimation = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      isRunning = false;
    };

    startAnimation();

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopAnimation();
      } else {
        startAnimation();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      stopAnimation();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return <canvas id="lightsCanvas" ref={canvasRef} />;
});

export default LightsCanvas;

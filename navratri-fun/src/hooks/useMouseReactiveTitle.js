import { useEffect } from 'react';

/**
 * useMouseReactiveTitle
 * 
 * Provides a high-performance, responsive, coordinated mouse-reactive
 * floating and 3D tilt animation for the main title and flanking decorative icons.
 * 
 * Features:
 * - Single unified requestAnimationFrame loop with smooth LERP interpolation.
 * - Coordinated layered depth:
 *   * Main title moves at 100% intensity (closest to viewer).
 *   * Side decorative icons move at ~52% intensity (middle depth plane).
 * - Direct DOM style mutations without triggering React re-renders.
 * - Freezes at last known pointer-based position when cursor leaves webpage/window.
 * - Smoothly resumes interpolation from frozen position when cursor returns (no snapping/jumping).
 * - Automatic idle detection (pauses rAF loop when settled).
 * - Responsive: Full effect on desktop, scaled-down on tablet, disabled on touch/coarse devices.
 * - Full support for prefers-reduced-motion.
 */
export function useMouseReactiveTitle(optionsOrTitleRef, maybeLeftIconRef, maybeRightIconRef) {
  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    let titleRef;
    let leftIconRef;
    let rightIconRef;

    if (optionsOrTitleRef && optionsOrTitleRef.current !== undefined) {
      titleRef = optionsOrTitleRef;
      leftIconRef = maybeLeftIconRef;
      rightIconRef = maybeRightIconRef;
    } else if (optionsOrTitleRef) {
      titleRef = optionsOrTitleRef.titleRef;
      leftIconRef = optionsOrTitleRef.leftIconRef;
      rightIconRef = optionsOrTitleRef.rightIconRef;
    }

    const titleEl = titleRef?.current || null;
    const leftIconEl = leftIconRef?.current || null;
    const rightIconEl = rightIconRef?.current || null;

    if (!titleEl && !leftIconEl && !rightIconEl) {
      return;
    }

    // Check media queries for fine pointer and reduced motion
    const reducedMotionMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointerMQ = window.matchMedia('(hover: hover) and (pointer: fine)');

    // Motion state (retained across pointer exits)
    let targetX = 0;
    let targetY = 0;
    let targetRotX = 0;
    let targetRotY = 0;

    let currentX = 0;
    let currentY = 0;
    let currentRotX = 0;
    let currentRotY = 0;

    let rafId = null;
    let isRunning = false;

    // Smoothing & depth factors
    const EASE = 0.10;
    const EPSILON = 0.005;
    const ICON_PARALLAX_FACTOR = 0.52; // 52% of title translation (within 45–60% range)
    const ICON_ROT_FACTOR = 0.50;      // 50% of title rotation (max ~0.75deg, within 0.5–1deg range)

    function getIntensity() {
      const isFinePointer = finePointerMQ.matches;
      const isReducedMotion = reducedMotionMQ.matches;

      if (!isFinePointer || isReducedMotion) {
        return { maxTranslate: 0, maxTilt: 0, isEnabled: false };
      }

      const screenWidth = window.innerWidth;
      // Tablet / medium viewport with fine pointer
      if (screenWidth <= 1024) {
        return { maxTranslate: 7, maxTilt: 0.75, isEnabled: true };
      }

      // Desktop full intensity: 14px translate, 1.5deg tilt
      return { maxTranslate: 14, maxTilt: 1.5, isEnabled: true };
    }

    function applyTransforms(x, y, rx, ry) {
      const isZero = x === 0 && y === 0 && rx === 0 && ry === 0;

      // 1. Foreground Main Title (Full depth & movement)
      if (titleEl) {
        if (isZero) {
          titleEl.style.transform = '';
        } else {
          titleEl.style.transform = `perspective(1000px) translate3d(${x.toFixed(3)}px, ${y.toFixed(3)}px, 0) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg)`;
        }
      }

      // 2. Mid-ground Side Decorative Icons (Soft coordinated parallax)
      const iconX = x * ICON_PARALLAX_FACTOR;
      const iconY = y * ICON_PARALLAX_FACTOR;
      const iconRx = rx * ICON_ROT_FACTOR;
      const iconRy = ry * ICON_ROT_FACTOR;

      if (leftIconEl) {
        if (isZero) {
          leftIconEl.style.transform = '';
        } else {
          leftIconEl.style.transform = `perspective(1000px) translate3d(${iconX.toFixed(3)}px, ${iconY.toFixed(3)}px, 0) rotateX(${iconRx.toFixed(3)}deg) rotateY(${iconRy.toFixed(3)}deg)`;
        }
      }

      if (rightIconEl) {
        if (isZero) {
          rightIconEl.style.transform = '';
        } else {
          rightIconEl.style.transform = `perspective(1000px) translate3d(${iconX.toFixed(3)}px, ${iconY.toFixed(3)}px, 0) rotateX(${iconRx.toFixed(3)}deg) rotateY(${iconRy.toFixed(3)}deg)`;
        }
      }
    }

    function update() {
      // Interpolate current values toward targets
      currentX += (targetX - currentX) * EASE;
      currentY += (targetY - currentY) * EASE;
      currentRotX += (targetRotX - currentRotX) * EASE;
      currentRotY += (targetRotY - currentRotY) * EASE;

      const dx = Math.abs(targetX - currentX);
      const dy = Math.abs(targetY - currentY);
      const drx = Math.abs(targetRotX - currentRotX);
      const dry = Math.abs(targetRotY - currentRotY);

      // Check if motion has settled at the target position
      if (dx < EPSILON && dy < EPSILON && drx < EPSILON && dry < EPSILON) {
        currentX = targetX;
        currentY = targetY;
        currentRotX = targetRotX;
        currentRotY = targetRotY;

        applyTransforms(currentX, currentY, currentRotX, currentRotY);
        isRunning = false;
        rafId = null;
        return;
      }

      applyTransforms(currentX, currentY, currentRotX, currentRotY);
      rafId = requestAnimationFrame(update);
    }

    function startLoop() {
      if (!isRunning) {
        isRunning = true;
        rafId = requestAnimationFrame(update);
      }
    }

    function onPointerMove(e) {
      const { maxTranslate, maxTilt, isEnabled } = getIntensity();
      if (!isEnabled) return;

      // Calculate normalized viewport offset [-1, 1] relative to center
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;

      const normX = Math.max(-1, Math.min(1, (e.clientX - centerX) / (centerX || 1)));
      const normY = Math.max(-1, Math.min(1, (e.clientY - centerY) / (centerY || 1)));

      targetX = normX * maxTranslate;
      targetY = normY * maxTranslate;
      // Tilt: cursor above center tilts top away (negative X rot), cursor right tilts right away (positive Y rot)
      targetRotX = -normY * maxTilt;
      targetRotY = normX * maxTilt;

      startLoop();
    }

    function handlePreferenceChange() {
      const { isEnabled } = getIntensity();
      if (!isEnabled) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        isRunning = false;
        currentX = 0;
        currentY = 0;
        currentRotX = 0;
        currentRotY = 0;
        targetX = 0;
        targetY = 0;
        targetRotX = 0;
        targetRotY = 0;
        applyTransforms(0, 0, 0, 0);
      }
    }

    function onResize() {
      handlePreferenceChange();
    }

    // Attach pointer tracking listener (no reset on pointerleave/blur/mouseleave to freeze last position)
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    if (reducedMotionMQ.addEventListener) {
      reducedMotionMQ.addEventListener('change', handlePreferenceChange);
      finePointerMQ.addEventListener('change', handlePreferenceChange);
    } else {
      reducedMotionMQ.addListener(handlePreferenceChange);
      finePointerMQ.addListener(handlePreferenceChange);
    }

    return () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);

      if (reducedMotionMQ.removeEventListener) {
        reducedMotionMQ.removeEventListener('change', handlePreferenceChange);
        finePointerMQ.removeEventListener('change', handlePreferenceChange);
      } else {
        reducedMotionMQ.removeListener(handlePreferenceChange);
        finePointerMQ.removeListener(handlePreferenceChange);
      }

      applyTransforms(0, 0, 0, 0);
    };
  }, [optionsOrTitleRef, maybeLeftIconRef, maybeRightIconRef]);
}

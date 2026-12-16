import { useState, useEffect } from 'react';

export default function PageLoader() {
  const [loadingState, setLoadingState] = useState('active'); // 'active' | 'fading' | 'done'

  useEffect(() => {
    // Check reduced motion preference
    const prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fadeTimer = prefersReducedMotion ? 250 : 1200;
    const doneTimer = prefersReducedMotion ? 450 : 1550;

    const t1 = setTimeout(() => {
      setLoadingState('fading');
    }, fadeTimer);

    const t2 = setTimeout(() => {
      setLoadingState('done');
    }, doneTimer);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  if (loadingState === 'done') {
    return null;
  }

  return (
    <div
      className={`page-loader-overlay ${loadingState === 'fading' ? 'loader-fading' : ''}`}
      aria-hidden="true"
    >
      <div className="loader-ambient-glow" />

      <div className="loader-stage">
        {/* Left Dandiya Stick (Top-Left to Center) */}
        <div className="dandiya-stick dandiya-left">
          <svg viewBox="0 0 32 64" className="dandiya-svg" fill="none">
            <defs>
              <linearGradient id="loaderStickGrad1" x1="0" y1="0" x2="32" y2="64" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFF5D7" />
                <stop offset="30%" stopColor="#FBD786" />
                <stop offset="60%" stopColor="#F7A01D" />
                <stop offset="100%" stopColor="#E85D04" />
              </linearGradient>
            </defs>
            <g transform="translate(13, 8)">
              <rect x="0" y="0" width="6" height="48" rx="3" fill="url(#loaderStickGrad1)" stroke="#B84400" strokeWidth="0.8" />
              <rect x="0" y="6" width="6" height="2.5" fill="#FFF5D7" />
              <rect x="0" y="12" width="6" height="3" fill="#E85D04" />
              <rect x="0" y="19" width="6" height="2.5" fill="#FFF5D7" />
              <rect x="0" y="26" width="6" height="2.5" fill="#FFF5D7" />
              <rect x="0" y="33" width="6" height="3" fill="#E85D04" />
              <rect x="0" y="39" width="6" height="2.5" fill="#FFF5D7" />
              <circle cx="3" cy="0" r="3.2" fill="#FBD786" />
              <circle cx="3" cy="48" r="3.2" fill="#FBD786" />
              <circle cx="1" cy="51" r="1.4" fill="#FFF5D7" />
              <circle cx="5" cy="51" r="1.4" fill="#FFF5D7" />
            </g>
          </svg>
        </div>

        {/* Right Dandiya Stick (Top-Right to Center) */}
        <div className="dandiya-stick dandiya-right">
          <svg viewBox="0 0 32 64" className="dandiya-svg" fill="none">
            <defs>
              <linearGradient id="loaderStickGrad2" x1="32" y1="0" x2="0" y2="64" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFF5D7" />
                <stop offset="30%" stopColor="#FBD786" />
                <stop offset="60%" stopColor="#F7A01D" />
                <stop offset="100%" stopColor="#E85D04" />
              </linearGradient>
            </defs>
            <g transform="translate(13, 8)">
              <rect x="0" y="0" width="6" height="48" rx="3" fill="url(#loaderStickGrad2)" stroke="#B84400" strokeWidth="0.8" />
              <rect x="0" y="6" width="6" height="2.5" fill="#FFF5D7" />
              <rect x="0" y="12" width="6" height="3" fill="#E85D04" />
              <rect x="0" y="19" width="6" height="2.5" fill="#FFF5D7" />
              <rect x="0" y="26" width="6" height="2.5" fill="#FFF5D7" />
              <rect x="0" y="33" width="6" height="3" fill="#E85D04" />
              <rect x="0" y="39" width="6" height="2.5" fill="#FFF5D7" />
              <circle cx="3" cy="0" r="3.2" fill="#FBD786" />
              <circle cx="3" cy="48" r="3.2" fill="#FBD786" />
              <circle cx="1" cy="51" r="1.4" fill="#FFF5D7" />
              <circle cx="5" cy="51" r="1.4" fill="#FFF5D7" />
            </g>
          </svg>
        </div>

        {/* Refined Tap Contact Sparkle Group (Centered at Crossing Point) */}
        <div className="loader-sparkle-burst">
          <div className="sparkle-burst-center" />
          <span className="burst-sparkle bs-1" />
          <span className="burst-sparkle bs-2" />
          <span className="burst-sparkle bs-3" />
          <span className="burst-sparkle bs-4" />
        </div>
      </div>
    </div>
  );
}

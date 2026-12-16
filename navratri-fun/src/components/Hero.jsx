import { memo, useRef } from 'react';
import { useMouseReactiveTitle } from '../hooks/useMouseReactiveTitle';

function LotusIcon({ direction = 'left' }) {
  const rotation = direction === 'left' ? -90 : 90;
  const gradId = `heroLotusGrad_${direction}`;

  return (
    <svg
      viewBox="-15 -15 130 130"
      className="lotus-svg"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      style={{ overflow: 'visible', width: '100%', height: '100%' }}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="22%" stopColor="#fff4d2" />
          <stop offset="42%" stopColor="#f7df9d" />
          <stop offset="68%" stopColor="#e5b04c" />
          <stop offset="88%" stopColor="#b36e16" />
          <stop offset="100%" stopColor="#783b05" />
        </linearGradient>
      </defs>
      <g transform={`rotate(${rotation} 50 48)`}>
        {/* Center Petal */}
        <path d="M 50 12 C 58 32 59 50 50 70 C 41 50 42 32 50 12 Z" fill={`url(#${gradId})`} />
        {/* Left Middle Petal */}
        <path d="M 22 36 C 36 43 45 54 47 72 C 35 68 24 54 22 36 Z" fill={`url(#${gradId})`} />
        {/* Right Middle Petal */}
        <path d="M 78 36 C 64 43 55 54 53 72 C 65 68 76 54 78 36 Z" fill={`url(#${gradId})`} />
        {/* Left Outer Petal */}
        <path d="M 12 62 C 28 64 38 72 45 76 C 33 80 18 76 12 62 Z" fill={`url(#${gradId})`} />
        {/* Right Outer Petal */}
        <path d="M 88 62 C 72 64 62 72 55 76 C 67 80 82 76 88 62 Z" fill={`url(#${gradId})`} />
      </g>
    </svg>
  );
}

const Hero = memo(function Hero() {
  const titleMotionRef = useRef(null);
  const leftIconMotionRef = useRef(null);
  const rightIconMotionRef = useRef(null);

  useMouseReactiveTitle({
    titleRef: titleMotionRef,
    leftIconRef: leftIconMotionRef,
    rightIconRef: rightIconMotionRef,
  });

  return (
    <main className="hero">
      <div className="tagline">
        <span className="tagline-bar">||</span>
        <span className="tagline-text">TRADITIONAL NAVRATRI VIBES</span>
        <span className="tagline-bar">||</span>
      </div>

      <div className="hero-title-wrap">
        <span className="hero-icon-motion-wrapper hero-icon-motion-left" ref={leftIconMotionRef}>
          <span className="hero-title-icon hero-title-icon-left" aria-hidden="true">
            <LotusIcon direction="left" />
          </span>
        </span>
        <div className="hero-title-motion-wrapper" ref={titleMotionRef}>
          <h2 className="hero-title">
            નવરાત્રી
          </h2>
        </div>
        <span className="hero-icon-motion-wrapper hero-icon-motion-right" ref={rightIconMotionRef}>
          <span className="hero-title-icon hero-title-icon-right" aria-hidden="true">
            <LotusIcon direction="right" />
          </span>
        </span>
      </div>

      <div className="hero-subtitle">
        <span className="subtitle-bar">||</span>
        <span className="subtitle-text">નવ દિવસ, નવ રંગ, નવો ઉત્સાહ.</span>
        <span className="subtitle-bar">||</span>
      </div>

      <div className="subtitle-ornament">✦</div>
    </main>
  );
});

export default Hero;

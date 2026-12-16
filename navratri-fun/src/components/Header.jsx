/* ============================================================
   Header.jsx – Brand + Live Clock (Accessible Header)
   Clean, independent header layout (Brand on Left, Clock on Right).
   ============================================================ */

import { memo } from 'react';

const Header = memo(function Header({ clockStr, playingCount = 0 }) {
  const count = (typeof playingCount === 'number' && !isNaN(playingCount) && playingCount >= 0)
    ? playingCount
    : 0;

  return (
    <header className="header" role="banner">
      {/* Brand Column */}
      <div className="brand">
        <div className="brand-icon">
          <picture>
            <source srcSet="/brand-icon.webp" type="image/webp" />
            <img
              src="/brand-icon.png"
              alt="ગરબા Navratri Garba Logo"
              className="brand-logo-img"
              width="32"
              height="32"
              loading="eager"
              decoding="async"
            />
          </picture>
        </div>
        <div className="brand-text">
          <h1 className="brand-name">ગરબા</h1>
          <p className="brand-sub">Navratri Playlist</p>
        </div>
      </div>

      {/* Right block: Clock & Live Playing Status */}
      <div className="header-right">
        <div className="clock-block" aria-label={`Current time: ${clockStr}`}>
          <time id="clockTime" className="clock-time">{clockStr}</time>
          <span className="online-badge" role="status" aria-label={`${count} playing now`}>
            <span className="online-dot" aria-hidden="true" />
            <span className="online-text">{count} PLAYING NOW</span>
          </span>
        </div>
      </div>
    </header>
  );
});

export default Header;

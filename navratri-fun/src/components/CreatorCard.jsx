/* ============================================================
   CreatorCard.jsx – Meet the Creator Modal & Responsive Glass Card
   Desktop & Mobile: Centered glassmorphism modal with unified
   fade/scale transition matching playlist open & close.
   ============================================================ */

import { useEffect, useRef, memo } from 'react';
import { CREATOR_INFO } from '../data/creator';

const CreatorCard = memo(function CreatorCard({ isOpen, onClose }) {
  const modalRef = useRef(null);
  const closeBtnRef = useRef(null);
  const lastActiveElementRef = useRef(null);

  // Focus trap, Escape key handling, and outside click management
  useEffect(() => {
    if (!isOpen) return;

    lastActiveElementRef.current = document.activeElement;
    closeBtnRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab') {
        const modal = modalRef.current;
        if (!modal) return;

        const focusable = Array.from(
          modal.querySelectorAll(
            'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null || el.getClientRects().length > 0);

        if (focusable.length === 0) {
          e.preventDefault();
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first || !modal.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last || !modal.contains(document.activeElement)) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (lastActiveElementRef.current && typeof lastActiveElementRef.current.focus === 'function') {
        lastActiveElementRef.current.focus();
      }
    };
  }, [isOpen, onClose]);

  return (
    <>
      {/* Dark Translucent Backdrop with Smooth Blur Transition */}
      <div
        className={`creator-backdrop${isOpen ? ' open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Creator Modal Dialog with Matching Scale/Fade In & Out Transition */}
      <aside
        ref={modalRef}
        className={`creator-modal${isOpen ? ' open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!isOpen}
        aria-labelledby="creatorName"
        aria-describedby="creatorDesc"
      >
        {/* Mobile Drag Indicator Bar */}
        <div className="creator-drag-handle" aria-hidden="true" />

        {/* Close Button */}
        <button
          ref={closeBtnRef}
          type="button"
          className="creator-close"
          onClick={onClose}
          aria-label="Close Creator Card"
          title="Close (Esc)"
          tabIndex={isOpen ? 0 : -1}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {/* Creator Avatar */}
        <div className="creator-avatar-wrap">
          <img
            src={CREATOR_INFO.avatarUrl || '/creator-avatar-placeholder.svg'}
            alt={CREATOR_INFO.name}
            className="creator-avatar-img"
            width="88"
            height="88"
            loading="eager"
            decoding="async"
          />
          <div className="creator-avatar-glow" aria-hidden="true" />
        </div>

        {/* Header Sparkle Badge */}
        <div className="creator-badge" aria-hidden="true">
          <span className="creator-badge-sparkle">✦</span>
          <span>Meet the Creator</span>
          <span className="creator-badge-sparkle">✦</span>
        </div>

        {/* Creator Name & Subtitle */}
        <h3 id="creatorName" className="creator-name">
          {CREATOR_INFO.name}
        </h3>
        <p className="creator-subtitle">
          {CREATOR_INFO.subtitle}
        </p>

        {/* Golden Divider */}
        <div className="creator-divider" aria-hidden="true">
          <span className="divider-line" />
          <span className="divider-sparkle">✦</span>
          <span className="divider-line" />
        </div>

        {/* Personal / Project Message */}
        <p id="creatorDesc" className="creator-message">
          {CREATOR_INFO.message}
        </p>

        {/* Instagram Action Button */}
        {CREATOR_INFO.instagramUrl ? (
          <a
            href={CREATOR_INFO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="creator-ig-btn"
            aria-label={`Follow ${CREATOR_INFO.name} on Instagram (${CREATOR_INFO.instagramUsername})`}
            tabIndex={isOpen ? 0 : -1}
          >
            <svg
              className="creator-ig-icon"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
            </svg>
            <div className="creator-ig-text">
              <span className="ig-action-label">Follow on Instagram</span>
              {CREATOR_INFO.instagramUsername && (
                <span className="ig-username">{CREATOR_INFO.instagramUsername}</span>
              )}
            </div>
          </a>
        ) : (
          <button type="button" className="creator-ig-btn disabled" disabled tabIndex={-1}>
            <span className="ig-action-label">Instagram Coming Soon</span>
          </button>
        )}
      </aside>
    </>
  );
});

export default CreatorCard;

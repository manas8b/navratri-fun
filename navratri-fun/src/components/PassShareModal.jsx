/* ============================================================
   PassShareModal.jsx – Navratri Garba VIP Pass Share Modal
   Displays the generated retro Garba Pass with Web Share API,
   PNG download, link copy, and responsive touch/keyboard actions.
   ============================================================ */

import { useState, useEffect, useCallback, useRef, memo } from 'react';
import { generateGarbaPass } from '../utils/passGenerator';

const PassShareModal = memo(function PassShareModal({
  isOpen,
  onClose,
  track,
}) {
  const [passData, setPassData] = useState(null);
  const [loadPhase, setLoadPhase] = useState('loading'); // 'loading' | 'revealing' | 'ready'
  const [sharing, setSharing] = useState(false);
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth <= 768;
  });
  const modalRef = useRef(null);

  // Monitor window resize / orientation changes to update layout
  useEffect(() => {
    if (!isOpen) return;

    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile((prev) => (prev !== mobile ? mobile : prev));
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isOpen]);

  // Generate or re-generate pass whenever track changes or modal opens with ceremonial sequence
  useEffect(() => {
    if (!isOpen || !track) {
      setPassData(null);
      setLoadPhase('loading');
      return;
    }

    let isCancelled = false;
    setPassData(null);
    setLoadPhase('loading');

    const startTime = Date.now();
    const MIN_CEREMONIAL_MS = 1400; // 1.2–1.8s ceremonial opening sequence
    let revealTimer = null;
    let finishTimer = null;
    let fallbackTimer = null;

    // Safety fallback (maximum 8s so slow loads never trap the UI)
    fallbackTimer = setTimeout(() => {
      if (!isCancelled) {
        setLoadPhase((prev) => (prev === 'loading' ? 'ready' : prev));
      }
    }, 8000);

    generateGarbaPass({ track, isMobile })
      .then((res) => {
        if (isCancelled) return;

        const elapsed = Date.now() - startTime;
        const remaining = Math.max(0, MIN_CEREMONIAL_MS - elapsed);

        revealTimer = setTimeout(() => {
          if (isCancelled) return;
          setPassData(res);
          setLoadPhase('revealing');

          // Smooth reveal transition duration (600ms ease-out)
          finishTimer = setTimeout(() => {
            if (isCancelled) return;
            setLoadPhase('ready');
          }, 600);
        }, remaining);
      })
      .catch((err) => {
        console.error('Failed to generate Garba Pass:', err);
        if (!isCancelled) {
          setLoadPhase('ready');
        }
      });

    return () => {
      isCancelled = true;
      if (revealTimer) clearTimeout(revealTimer);
      if (finishTimer) clearTimeout(finishTimer);
      if (fallbackTimer) clearTimeout(fallbackTimer);
    };
  }, [isOpen, track, isMobile]);

  // Keyboard accessibility (Escape key or 'T' key closes the modal when open)
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (
        e.target?.tagName === 'INPUT' ||
        e.target?.tagName === 'TEXTAREA' ||
        e.target?.isContentEditable
      ) {
        return;
      }
      if (e.key === 'Escape' || e.key === 't' || e.key === 'T') {
        e.preventDefault();
        e.stopPropagation();
        onClose?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [isOpen, onClose]);

  // Keep focus on close button or modal when opened
  useEffect(() => {
    if (isOpen && modalRef.current) {
      modalRef.current.focus();
    }
  }, [isOpen]);

  // Handle PNG Download
  const handleDownload = useCallback(() => {
    if (!passData?.dataUrl || loadPhase !== 'ready') return;

    const link = document.createElement('a');
    link.download = `garba-pass-${track?.translit?.toLowerCase().replace(/\s+/g, '-') || 'navratri'}.png`;
    link.href = passData.dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [passData, track, loadPhase]);

  // Handle Web Share
  const handleShare = useCallback(async () => {
    if (!passData || loadPhase !== 'ready') return;
    setSharing(true);

    const shareTitle = `ગરબા પાસ • ${track?.name || 'Navratri Garba'}`;
    const shareText = `🎶 નવરાત્રી ગરબા રાસોત્સવ • ${track?.name || 'Garba'} (${track?.translit || ''})\n🎙️ ${track?.artist || 'Folk Artist'}\nચાલો ગરબે ઘૂમીએ! 🪔✨`;
    const shareUrl = window.location.href;

    // Check if Web Share API with files is supported
    if (navigator.canShare && passData.file && navigator.canShare({ files: [passData.file] })) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
          files: [passData.file],
        });
      } catch (err) {
        if (err?.name !== 'AbortError') {
          console.warn('Share error, falling back to download:', err);
          handleDownload();
        }
      } finally {
        setSharing(false);
      }
    } else if (navigator.share) {
      // Fallback text share
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
      } catch (err) {
        if (err?.name !== 'AbortError') {
          handleDownload();
        }
      } finally {
        setSharing(false);
      }
    } else {
      handleDownload();
      setSharing(false);
    }
  }, [passData, track, handleDownload, loadPhase]);

  return (
    <>
      {/* Backdrop with Smooth Fade & Blur Transition */}
      <div
        className={`pass-modal-overlay${isOpen ? ' open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Main Glassmorphism Modal Card with Smooth Scale & Fade In/Out */}
      <div
        className={`pass-modal-card${isOpen ? ' open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!isOpen}
        aria-label={`Festival Pass for ${track?.name || 'Garba Song'}`}
        ref={modalRef}
        tabIndex={isOpen ? -1 : undefined}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Close Button */}
        <button
          type="button"
          className="pass-modal-close"
          onClick={onClose}
          aria-label="Close pass modal"
          title="Close (Esc)"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {/* Modal Top Header */}
        <div className="pass-modal-header">
          <div className="pass-modal-badge">
            <svg className="pass-sun-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f8c773" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="4" fill="#ff9800" stroke="#f8c773" />
              <line x1="12" y1="2" x2="12" y2="5" />
              <line x1="12" y1="19" x2="12" y2="22" />
              <line x1="4.93" y1="4.93" x2="7.05" y2="7.05" />
              <line x1="16.95" y1="16.95" x2="19.07" y2="19.07" />
              <line x1="2" y1="12" x2="5" y2="12" />
              <line x1="19" y1="12" x2="22" y2="12" />
              <line x1="4.93" y1="19.07" x2="7.05" y2="16.95" />
              <line x1="16.95" y1="7.05" x2="19.07" y2="4.93" />
            </svg>
            <span className="pass-badge-pink">ગરબા પ્રેમીઓ</span>
            <span className="pass-badge-gold">માટે પાસ</span>
          </div>
        </div>

        {/* Live Canvas Preview Card Container */}
        <div className="pass-preview-wrapper" role="region" aria-label="Festival Pass Preview">
          {loadPhase !== 'ready' && (
            <div
              className={`pass-loading-state${loadPhase === 'revealing' ? ' is-exiting' : ''}`}
              role="status"
              aria-live="polite"
              aria-busy={loadPhase !== 'ready'}
            >
              {/* 1. Subtle Ambient Vignette Glow & Inset Gold Frame */}
              <div className="ceremonial-frame" aria-hidden="true" />
              <div className="ceremonial-ambient-glow" aria-hidden="true" />

              {/* 2. Central Ceremonial Navratri Motif (Refined arcs & sacred diya) */}
              <div className="ceremonial-motif" aria-hidden="true">
                <svg
                  className="ceremonial-svg"
                  width="114"
                  height="114"
                  viewBox="0 0 120 120"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <radialGradient id="ceremonialCoreGlow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#ffd280" stopOpacity="0.95" />
                      <stop offset="50%" stopColor="#ff9800" stopOpacity="0.75" />
                      <stop offset="100%" stopColor="#d84315" stopOpacity="0" />
                    </radialGradient>
                    <linearGradient id="ceremonialGoldArc" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#ffe6a3" />
                      <stop offset="50%" stopColor="#f8c773" />
                      <stop offset="100%" stopColor="#d89020" />
                    </linearGradient>
                  </defs>

                  {/* Outer Arc: Slow 6.2s continuous clockwise rotation */}
                  <g className="ceremonial-arc-outer">
                    <circle
                      cx="60"
                      cy="60"
                      r="54"
                      stroke="url(#ceremonialGoldArc)"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      strokeDasharray="235 104"
                      opacity="0.5"
                    />
                    <circle cx="114" cy="60" r="2" fill="#ffe082" />
                  </g>

                  {/* Middle Arc: Medium 4.4s reverse counter-clockwise rotation */}
                  <g className="ceremonial-arc-middle">
                    <circle
                      cx="60"
                      cy="60"
                      r="43"
                      stroke="#ff9800"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeDasharray="92 43 92 43"
                      opacity="0.68"
                    />
                  </g>

                  {/* Inner Arc: Delicate 3.2s rotation */}
                  <g className="ceremonial-arc-inner">
                    <circle
                      cx="60"
                      cy="60"
                      r="32"
                      stroke="#fce074"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      strokeDasharray="46 21 46 21 46 21"
                      opacity="0.85"
                    />
                  </g>

                  {/* Central Navratri Sun & Diya Symbol (Stable with subtle breathing pulse) */}
                  <g className="ceremonial-center-symbol">
                    {/* Soft warm aura */}
                    <circle cx="60" cy="60" r="16" fill="url(#ceremonialCoreGlow)" />

                    {/* 8 Delicate Radiant Rays */}
                    <line x1="60" y1="41" x2="60" y2="45" stroke="#fce074" strokeWidth="1.5" strokeLinecap="round" />
                    <line x1="60" y1="75" x2="60" y2="79" stroke="#fce074" strokeWidth="1.5" strokeLinecap="round" />
                    <line x1="41" y1="60" x2="45" y2="60" stroke="#fce074" strokeWidth="1.5" strokeLinecap="round" />
                    <line x1="75" y1="60" x2="79" y2="60" stroke="#fce074" strokeWidth="1.5" strokeLinecap="round" />
                    <line x1="47" y1="47" x2="50" y2="50" stroke="#fce074" strokeWidth="1.3" strokeLinecap="round" />
                    <line x1="70" y1="70" x2="73" y2="73" stroke="#fce074" strokeWidth="1.3" strokeLinecap="round" />
                    <line x1="47" y1="73" x2="50" y2="70" stroke="#fce074" strokeWidth="1.3" strokeLinecap="round" />
                    <line x1="70" y1="50" x2="73" y2="47" stroke="#fce074" strokeWidth="1.3" strokeLinecap="round" />

                    {/* Festive Diya Flame */}
                    <path
                      d="M60 48 C62 52 64.5 55 64.5 58 C64.5 60.5 62.5 62.5 60 62.5 C57.5 62.5 55.5 60.5 55.5 58 C55.5 55 58 52 60 48 Z"
                      fill="#ffd54f"
                      stroke="#f8c773"
                      strokeWidth="1.0"
                    />
                    <circle cx="60" cy="58.5" r="2" fill="#ffffff" />

                    {/* Diya Base Bowl */}
                    <path
                      d="M52 62.5 C52 67.5 68 67.5 68 62.5 Z"
                      fill="#e65100"
                      stroke="#f8c773"
                      strokeWidth="1.2"
                    />
                  </g>
                </svg>
              </div>

              {/* 3. Loading Text Hierarchy (Gujarati-first, calm & centered) */}
              <div className="ceremonial-text-block">
                <span className="ceremonial-brand">NAVRATRI GARBA</span>
                <h4 className="ceremonial-title">પાસ તૈયાર થઈ રહ્યો છે...</h4>
                <p className="ceremonial-subtitle">Crafting Your VIP Festival Pass</p>
                <div className="ceremonial-dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            </div>
          )}

          {/* Rendered Pass Image Container (Revealed smoothly into view) */}
          {passData?.dataUrl && (
            <div className={`pass-image-container${loadPhase === 'revealing' ? ' is-revealing' : ''}`}>
              <img
                src={passData.dataUrl}
                alt={`Navratri Garba Playlist Pass for ${track?.name || 'Garba Song'}`}
                className="pass-rendered-img"
              />
            </div>
          )}
        </div>

        {/* Action Controls Bar (Prominent Balanced Buttons: Share & Save) */}
        <div className="pass-modal-actions">
          {/* Share Button (Web Share API) */}
          <button
            type="button"
            className="pass-btn pass-btn-primary"
            onClick={handleShare}
            disabled={loadPhase !== 'ready' || sharing}
            title="Share your Garba Playlist Pass"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
            <span>{sharing ? 'Sharing…' : 'Share'}</span>
          </button>

          {/* Download Image Button */}
          <button
            type="button"
            className="pass-btn pass-btn-secondary"
            onClick={handleDownload}
            disabled={loadPhase !== 'ready'}
            title="Save Garba Pass PNG"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            <span>Save</span>
          </button>
        </div>
      </div>
    </>
  );
});

export default PassShareModal;


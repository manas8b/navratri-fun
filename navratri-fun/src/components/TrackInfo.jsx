/* ============================================================
   TrackInfo.jsx – Animated Dual-Language Song Title (Accessible)
   ============================================================ */

import { useState, useEffect, useRef, memo } from 'react';

const TrackInfo = memo(function TrackInfo({ name, translit, artist }) {
  const [showEnglish, setShowEnglish] = useState(false);
  const [animState, setAnimState] = useState('in'); // 'in' | 'out'
  const timeoutRef = useRef(null);
  const rafRef = useRef(null);

  // Reset to Gujarati when track changes
  useEffect(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setShowEnglish(false);
    setAnimState('in');
  }, [name, translit]);

  // Automatic switching every 3.5 seconds with frame-synchronized transition
  useEffect(() => {
    if (!translit || translit === name) return;

    const timer = setInterval(() => {
      setAnimState('out');

      timeoutRef.current = setTimeout(() => {
        setShowEnglish((prev) => !prev);
        rafRef.current = requestAnimationFrame(() => {
          rafRef.current = requestAnimationFrame(() => {
            setAnimState('in');
          });
        });
      }, 350);
    }, 3500);

    return () => {
      clearInterval(timer);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [name, translit]);

  const currentTitle = showEnglish ? (translit || name) : name;
  const isEnglish = showEnglish && !!translit;

  return (
    <div className="track-info" aria-live="polite" aria-atomic="true">
      <div className="track-name-wrap">
        <p
          className={`track-name ${isEnglish ? 'title-en' : 'title-gu'} anim-track-name ${animState}`}
          id="trackName"
        >
          {currentTitle}
        </p>
      </div>
      <p className="track-artist" id="trackArtist">
        {artist}
      </p>
    </div>
  );
});

export default TrackInfo;

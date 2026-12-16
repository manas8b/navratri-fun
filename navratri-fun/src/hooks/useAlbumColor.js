/* ============================================================
   useAlbumColor.js – Dynamic Ambient Album Color Hook
   Derives and caches the representative accent color of the playing track's artwork.
   ============================================================ */

import { useState, useEffect } from 'react';
import { extractAlbumColor } from '../utils/colorExtractor';

const DEFAULT_GLOW = 'rgba(232, 118, 42, 0.35)';

export function useAlbumColor(coverUrl) {
  const [ambientGlow, setAmbientGlow] = useState(DEFAULT_GLOW);

  useEffect(() => {
    let isCancelled = false;

    if (!coverUrl) {
      setAmbientGlow(DEFAULT_GLOW);
      return;
    }

    extractAlbumColor(coverUrl).then((color) => {
      if (!isCancelled) {
        setAmbientGlow(color || DEFAULT_GLOW);
      }
    });

    return () => {
      isCancelled = true;
    };
  }, [coverUrl]);

  return ambientGlow;
}

/* ============================================================
   colorExtractor.js – Lightweight Browser-Native Album Art Color Extraction
   Samples a micro-canvas thumbnail to derive a balanced ambient glow color.
   Includes in-memory caching and resilient fallback handling.
   ============================================================ */

const colorCache = new Map();
const DEFAULT_GLOW = 'rgba(232, 118, 42, 0.35)'; // Warm festive golden-amber fallback

/**
 * Extracts a dominant, vibrant accent color from an image URL.
 * Safely handles CORS restrictions and network errors with fallback.
 * @param {string} url - Artwork image URL
 * @returns {Promise<string>} CSS rgba color string
 */
export function extractAlbumColor(url) {
  if (!url || typeof url !== 'string') {
    return Promise.resolve(DEFAULT_GLOW);
  }

  if (colorCache.has(url)) {
    return Promise.resolve(colorCache.get(url));
  }

  return new Promise((resolve) => {
    // Safety check for browser environment
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      resolve(DEFAULT_GLOW);
      return;
    }

    // If external cross-origin URL without CORS headers, use default festive amber glow directly
    try {
      const isLocalOrSameOrigin = url.startsWith('/') || url.startsWith('data:') || url.startsWith('blob:') || url.startsWith(window.location.origin);
      if (!isLocalOrSameOrigin) {
        colorCache.set(url, DEFAULT_GLOW);
        resolve(DEFAULT_GLOW);
        return;
      }
    } catch {
      resolve(DEFAULT_GLOW);
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';

    // Timeout fallback in case image hangs
    const timeout = setTimeout(() => {
      colorCache.set(url, DEFAULT_GLOW);
      resolve(DEFAULT_GLOW);
    }, 2500);

    img.onload = () => {
      clearTimeout(timeout);
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          colorCache.set(url, DEFAULT_GLOW);
          resolve(DEFAULT_GLOW);
          return;
        }

        // Sample at 16x16 for ultra-fast, sub-millisecond execution
        const size = 16;
        canvas.width = size;
        canvas.height = size;
        ctx.drawImage(img, 0, 0, size, size);

        const imageData = ctx.getImageData(0, 0, size, size);
        const data = imageData.data;
        let rSum = 0;
        let gSum = 0;
        let bSum = 0;
        let totalWeight = 0;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];

          if (a < 128) continue; // Ignore transparent pixels

          // Calculate perceived brightness
          const brightness = (r * 299 + g * 587 + b * 114) / 1000;

          // Exclude extreme darks (< 20) and extreme lights (> 245) to capture colorful hues
          if (brightness > 20 && brightness < 245) {
            const max = Math.max(r, g, b);
            const min = Math.min(r, g, b);
            const saturation = max === 0 ? 0 : (max - min) / max;

            // Prioritize saturated/vibrant pixels
            const weight = 1 + saturation * 2.5;

            rSum += r * weight;
            gSum += g * weight;
            bSum += b * weight;
            totalWeight += weight;
          }
        }

        if (totalWeight > 0) {
          let r = Math.round(rSum / totalWeight);
          let g = Math.round(gSum / totalWeight);
          let b = Math.round(bSum / totalWeight);

          // Boost color saturation slightly if it's too muted
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          if (max - min < 25) {
            // Warm golden lift to blend with festive dark UI
            r = Math.min(255, r + 20);
            g = Math.min(255, g + 10);
          }

          const extractedRgba = `rgba(${r}, ${g}, ${b}, 0.38)`;
          colorCache.set(url, extractedRgba);
          resolve(extractedRgba);
        } else {
          colorCache.set(url, DEFAULT_GLOW);
          resolve(DEFAULT_GLOW);
        }
      } catch {
        // Fallback for CORS security restriction or Canvas taint
        colorCache.set(url, DEFAULT_GLOW);
        resolve(DEFAULT_GLOW);
      }
    };

    img.onerror = () => {
      clearTimeout(timeout);
      colorCache.set(url, DEFAULT_GLOW);
      resolve(DEFAULT_GLOW);
    };

    img.src = url;
  });
}

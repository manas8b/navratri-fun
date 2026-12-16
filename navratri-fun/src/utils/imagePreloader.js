/* ============================================================
   imagePreloader.js – Resilient In-Memory & Browser Cache Image Preloader
   Caches loaded artwork URLs in-memory and handles intelligent adjacent preloading.
   ============================================================ */

const loadedUrls = new Set();
const pendingLoads = new Map();

/**
 * Preloads an image URL into browser cache safely.
 * Reuses active pending promises to prevent duplicate simultaneous requests.
 * @param {string} url - Image URL
 * @returns {Promise<string>}
 */
export function preloadImage(url) {
  if (!url || typeof url !== 'string') {
    return Promise.resolve('');
  }

  if (loadedUrls.has(url)) {
    return Promise.resolve(url);
  }

  if (pendingLoads.has(url)) {
    return pendingLoads.get(url);
  }

  const promise = new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || typeof Image === 'undefined') {
      resolve(url);
      return;
    }

    const img = new Image();

    img.onload = () => {
      loadedUrls.add(url);
      pendingLoads.delete(url);
      resolve(url);
    };

    img.onerror = () => {
      pendingLoads.delete(url);
      resolve('');
    };

    img.src = url;
  });

  pendingLoads.set(url, promise);
  return promise;
}

/**
 * Synchronously checks if an image URL has finished loading in this session.
 * @param {string} url
 * @returns {boolean}
 */
export function isImageLoaded(url) {
  return Boolean(url && loadedUrls.has(url));
}

/**
 * Preloads an array of image URLs (e.g. current, next, previous track artwork).
 * @param {string[]} urls
 */
export function preloadAdjacentArtwork(urls) {
  if (!Array.isArray(urls)) return;
  for (const url of urls) {
    if (url && !loadedUrls.has(url)) {
      preloadImage(url).catch(() => {
        // Silently ignore preload errors to avoid unhandled rejections
      });
    }
  }
}

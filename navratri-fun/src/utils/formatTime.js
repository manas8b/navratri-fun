/* ============================================================
   formatTime.js – Time formatting utilities
   ============================================================ */

/**
 * Formats seconds into MM:SS or HH:MM:SS format.
 * If duration is 60 minutes or longer (>= 3600 seconds) or forceHours is true,
 * it switches to hour format (HH:MM:SS).
 * @param {number} sec
 * @param {boolean} [forceHours=false]
 * @returns {string}
 */
export function fmt(sec, forceHours = false) {
  if (isNaN(sec) || sec < 0) return forceHours ? '00:00:00' : '00:00';
  const totalSec = Math.floor(sec);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = Math.floor(totalSec % 60);

  if (h > 0 || forceHours) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

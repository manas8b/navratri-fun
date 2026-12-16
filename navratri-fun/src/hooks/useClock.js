/* ============================================================
   useClock.js – Live Clock Hook (1-second tick)
   ============================================================ */

import { useState, useEffect } from 'react';

export function useClock() {
  const [clockStr, setClockStr] = useState('');

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      let h = now.getHours();
      const m = String(now.getMinutes()).padStart(2, '0');
      const ampm = h >= 12 ? 'PM' : 'AM';
      h = h % 12 || 12;
      setClockStr(`${h}:${m} ${ampm}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return clockStr;
}

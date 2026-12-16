import { useState, useEffect, memo } from 'react';
import { NAVRATRI_QUOTES } from '../data/quotes';

const getRandomQuote = () => {
  if (!Array.isArray(NAVRATRI_QUOTES) || NAVRATRI_QUOTES.length === 0) {
    return 'આજની રાત ગરબાની મોજ...';
  }
  if (NAVRATRI_QUOTES.length === 1) {
    return NAVRATRI_QUOTES[0];
  }

  let prevQuote = '';
  if (typeof window !== 'undefined') {
    try {
      if (window.name && window.name.startsWith('navratri_quote:')) {
        prevQuote = window.name.replace('navratri_quote:', '');
      } else if (NAVRATRI_QUOTES.includes(window.name)) {
        prevQuote = window.name;
      }
    } catch {
      // Safe fallback
    }
  }

  // Filter out the immediately previous quote to guarantee a different quote
  const availableQuotes = NAVRATRI_QUOTES.filter(q => q !== prevQuote);
  const pool = availableQuotes.length > 0 ? availableQuotes : NAVRATRI_QUOTES;
  const selected = pool[Math.floor(Math.random() * pool.length)];

  if (typeof window !== 'undefined') {
    try {
      window.name = `navratri_quote:${selected}`;
    } catch {
      // Safe fallback
    }
  }

  return selected;
};

const Toast = memo(function Toast() {
  const [quote] = useState(getRandomQuote);
  const [isHiding, setIsHiding] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Keep fully visible for 15 seconds, then start smooth 1.5s fade/slide out
    const fadeTimer = setTimeout(() => {
      setIsHiding(true);
    }, 15000);

    // Completely remove from layout once the 1.5s animation finishes (at 16.5s)
    const removeTimer = setTimeout(() => {
      setIsVisible(false);
    }, 16500);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  if (!isVisible) {
    return null;
  }

  return (
    <aside
      className={`toast${isHiding ? ' toast-hiding' : ''}`}
      id="toast"
      aria-label="Festive Greeting"
    >
      <div className="toast-icon">🪔</div>
      <div className="toast-content">
        <p className="toast-title">શુભ નવરાત્રી!</p>
        <p className="toast-sub">{quote}</p>
      </div>
    </aside>
  );
});

export default Toast;

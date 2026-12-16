import { useState, useEffect, useRef, useMemo, memo } from 'react';
import { TRACKS } from '../data/tracks';

const QueuePanel = memo(function QueuePanel({
  isOpen,
  currentTrackIdx,
  isPlaying = true,
  favoriteIds = [],
  isFavoritesMode = false,
  onStartFavoritesMode,
  onExitFavoritesMode,
  onClose,
  onJump,
}) {
  const panelRef = useRef(null);
  const listRef = useRef(null);
  const closeBtnRef = useRef(null);
  const searchInputRef = useRef(null);
  const activeItemRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'favorites'

  const lastActiveElementRef = useRef(null);

  // Focus management, outside click detection, and Escape key handler
  useEffect(() => {
    if (!isOpen) {
      setSearchQuery('');
      return;
    }

    lastActiveElementRef.current = document.activeElement;
    closeBtnRef.current?.focus();

    const handlePointerDown = (event) => {
      const panel = panelRef.current;
      if (!panel) return;

      // Keep open if click originates inside the playlist panel
      if (panel.contains(event.target)) {
        return;
      }

      // If click is on a queue toggle button, let its own onClick handle toggling
      if (event.target.closest('#queueBtn, .queue-btn, #shortcutQueue, .shortcut-queue-btn, [data-queue-toggle]')) {
        return;
      }

      // Outside click detected -> close the playlist
      onClose();
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab') {
        const panel = panelRef.current;
        if (!panel) return;

        const focusable = Array.from(
          panel.querySelectorAll(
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
          if (document.activeElement === first || !panel.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last || !panel.contains(document.activeElement)) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
      if (lastActiveElementRef.current && typeof lastActiveElementRef.current.focus === 'function') {
        lastActiveElementRef.current.focus();
      } else {
        document.getElementById('queueBtn')?.focus();
      }
    };
  }, [isOpen, onClose]);

  // Total favorites count in entire library
  const totalFavoritesCount = useMemo(() => {
    return TRACKS.filter((t) => favoriteIds.includes(t.id)).length;
  }, [favoriteIds]);

  // Filter tracks based on activeTab (all vs favorites) + search query (name, translit, artist)
  const filteredTracks = useMemo(() => {
    let list = TRACKS.map((t, originalIndex) => ({ track: t, originalIndex }));

    if (activeTab === 'favorites') {
      list = list.filter(({ track }) => favoriteIds.includes(track.id));
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(({ track }) => {
        const name = (track.name || '').toLowerCase();
        const translit = (track.translit || '').toLowerCase();
        const artist = (track.artist || '').toLowerCase();
        return name.includes(q) || translit.includes(q) || artist.includes(q);
      });
    }

    return list;
  }, [activeTab, searchQuery, favoriteIds]);

  // Auto-scroll to active track inside the playlist container (without hijacking window scroll)
  useEffect(() => {
    if (!isOpen) return;

    const timer = setTimeout(() => {
      const list = listRef.current;
      const activeItem = activeItemRef.current;
      if (!list || !activeItem) return;

      const listRect = list.getBoundingClientRect();
      const itemRect = activeItem.getBoundingClientRect();

      // Only scroll if the active item is not already fully visible in the list viewport
      const isVisible = itemRect.top >= listRect.top && itemRect.bottom <= listRect.bottom;
      if (!isVisible) {
        const targetScrollTop =
          activeItem.offsetTop - list.offsetTop - (list.clientHeight / 2) + (activeItem.clientHeight / 2);

        list.scrollTo({
          top: Math.max(0, targetScrollTop),
          behavior: 'smooth',
        });
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [isOpen, currentTrackIdx, activeTab]);

  const handleClose = () => {
    onClose();
  };

  const isSearching = searchQuery.trim().length > 0;

  // Dynamic header count badge
  let badgeText = `${TRACKS.length} songs`;
  if (activeTab === 'all') {
    badgeText = isSearching ? `${filteredTracks.length} of ${TRACKS.length}` : `${TRACKS.length} songs`;
  } else {
    badgeText = isSearching
      ? `${filteredTracks.length} of ${totalFavoritesCount} favorites`
      : `${totalFavoritesCount} ${totalFavoritesCount === 1 ? 'favorite' : 'favorites'}`;
  }

  const handleToggleFavMode = () => {
    if (totalFavoritesCount === 0) return;
    if (isFavoritesMode) {
      onExitFavoritesMode?.();
    } else {
      onStartFavoritesMode?.();
    }
  };

  return (
    <>
      {/* Translucent Backdrop Overlay */}
      <div
        className={`queue-backdrop${isOpen ? ' open' : ''}`}
        onClick={handleClose}
        aria-hidden="true"
      />

      <aside
        ref={panelRef}
        className={`queue-panel${isOpen ? ' open' : ''}`}
        id="queuePanel"
        role="dialog"
        aria-modal="true"
        aria-label="ગરબા લિસ્ટ પ્લેલિસ્ટ"
        aria-hidden={!isOpen}
      >
        <div className="queue-header">
        <div className="queue-header-left">
          <h3 id="queueTitle">🪔 ગરબા લિસ્ટ</h3>
          <span className="queue-count-badge" aria-live="polite">
            {badgeText}
          </span>
        </div>
        <button
          ref={closeBtnRef}
          className="queue-close"
          id="queueClose"
          title="Close (Esc)"
          onClick={handleClose}
          aria-label="Close Playlist"
        >
          ✕
        </button>
      </div>

      {/* Bilingual Instant Search Box */}
      <div className="queue-search-wrap">
        <svg className="queue-search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
          <circle cx="10.5" cy="10.5" r="7" />
          <line x1="21" y1="21" x2="15.5" y2="15.5" />
        </svg>
        <input
          ref={searchInputRef}
          type="search"
          className="queue-search-input"
          placeholder="Search songs or artists..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Search songs or artists"
          spellCheck="false"
          autoComplete="off"
        />
        {searchQuery && (
          <button
            type="button"
            className="queue-search-clear"
            onClick={() => {
              setSearchQuery('');
              searchInputRef.current?.focus();
            }}
            aria-label="Clear search"
            title="Clear"
          >
            ✕
          </button>
        )}
      </div>

      {/* Filter Tabs: All vs Favorites + Combined Animated Mode Toggle */}
      <div className="queue-tabs-wrap" role="tablist" aria-label="Playlist Filter Tabs">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'all'}
          className={`queue-tab-btn${activeTab === 'all' ? ' active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          All ({TRACKS.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'favorites'}
          className={`queue-tab-btn${activeTab === 'favorites' ? ' active' : ''}`}
          onClick={() => setActiveTab('favorites')}
        >
          ❤️ Favorites ({totalFavoritesCount})
        </button>

        {activeTab === 'favorites' && (
          <label
            className={`queue-fav-mode-control${isFavoritesMode ? ' on' : ''}${totalFavoritesCount === 0 ? ' disabled' : ''}`}
            title={
              totalFavoritesCount === 0
                ? 'Favorite songs to enable Favorites Mode'
                : isFavoritesMode
                ? 'Favorites mode is on'
                : 'Favorites mode is off'
            }
          >
            <span className="fav-mode-label">Fav mode</span>
            <input
              type="checkbox"
              className="fav-switch-input"
              role="switch"
              checked={isFavoritesMode}
              disabled={totalFavoritesCount === 0}
              onChange={handleToggleFavMode}
              aria-label={
                totalFavoritesCount === 0
                  ? 'Favorite songs to enable Favorites Mode'
                  : isFavoritesMode
                  ? 'Favorites mode is on'
                  : 'Favorites mode is off'
              }
            />
            <span className="fav-switch-track" aria-hidden="true">
              <span className="fav-switch-thumb" />
            </span>
          </label>
        )}
      </div>

      {/* Playlist List or Contextual Empty State */}
      {filteredTracks.length === 0 ? (
        <div className="queue-empty" role="status">
          {activeTab === 'favorites' && !isSearching ? (
            <>
              <span className="queue-empty-icon" aria-hidden="true">❤️</span>
              <p className="queue-empty-text">No favorite songs yet</p>
              <p className="queue-empty-sub">Tap the ❤️ button to save your favorite Garba tracks.</p>
            </>
          ) : (
            <>
              <span className="queue-empty-icon" aria-hidden="true">🔍</span>
              <p className="queue-empty-text">No songs found</p>
              <p className="queue-empty-sub">Try searching by Gujarati title, English transliteration, or artist</p>
            </>
          )}
        </div>
      ) : (
        <ul ref={listRef} className="queue-list" id="queueList" role="list">
          {filteredTracks.map(({ track: t, originalIndex }) => {
            const isActive = originalIndex === currentTrackIdx;
            return (
              <li
                key={t.id || originalIndex}
                ref={isActive ? activeItemRef : null}
                className={`queue-item${isActive ? ' active-track' : ''}`}
                onClick={() => onJump(originalIndex, activeTab === 'favorites' && isFavoritesMode)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onJump(originalIndex, activeTab === 'favorites' && isFavoritesMode);
                  }
                }}
                role="button"
                tabIndex={isOpen ? 0 : -1}
                aria-label={`Play song ${originalIndex + 1}: ${t.name} by ${t.artist}, duration ${t.dur}`}
                aria-current={isActive ? 'true' : undefined}
              >
                <div className="queue-item-left">
                  <span className="queue-item-num" aria-hidden="true">{originalIndex + 1}</span>
                  {isActive && (
                    <div className={`queue-mini-eq${isPlaying ? ' is-playing' : ''}`} aria-hidden="true">
                      <span />
                      <span />
                      <span />
                    </div>
                  )}
                </div>
                {t.coverUrl && (
                  <img
                    src={t.coverUrl}
                    alt=""
                    aria-hidden="true"
                    className="queue-item-thumb"
                    width="38"
                    height="38"
                    loading="lazy"
                    decoding="async"
                  />
                )}
                <div className="queue-item-info">
                  <p className="queue-item-name">{t.name}</p>
                  <p className="queue-item-artist">{t.artist}</p>
                </div>
                <span className="queue-item-dur" aria-label={`Duration ${t.dur}`}>{t.dur}</span>
              </li>
            );
          })}
        </ul>
      )}
    </aside>
    </>
  );
});

export default QueuePanel;

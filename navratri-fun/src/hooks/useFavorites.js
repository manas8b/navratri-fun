/* ============================================================
   useFavorites.js – Client-side Favorites Persistence Hook
   Stores array of numeric track IDs in localStorage safely.
   ============================================================ */

import { useState, useEffect, useCallback, useMemo } from 'react';

const STORAGE_KEY = 'navratri_favorites_v1';

const getStoredFavorites = () => {
  if (typeof window === 'undefined' || !window.localStorage) {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'number') : [];
  } catch (err) {
    console.warn('Could not read favorites from localStorage:', err);
    return [];
  }
};

export function useFavorites() {
  const [favoriteIds, setFavoriteIds] = useState(getStoredFavorites);

  // Sync to localStorage only when favoriteIds state changes
  useEffect(() => {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favoriteIds));
    } catch (err) {
      console.warn('Could not persist favorites to localStorage:', err);
    }
  }, [favoriteIds]);

  // Set lookup for fast O(1) membership checks
  const favSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const isFavorite = useCallback(
    (trackId) => {
      if (typeof trackId !== 'number') return false;
      return favSet.has(trackId);
    },
    [favSet]
  );

  const toggleFavorite = useCallback((trackId) => {
    if (typeof trackId !== 'number') return;
    setFavoriteIds((prev) => {
      if (prev.includes(trackId)) {
        return prev.filter((id) => id !== trackId);
      } else {
        return [...prev, trackId];
      }
    });
  }, []);

  return {
    favoriteIds,
    isFavorite,
    toggleFavorite,
  };
}

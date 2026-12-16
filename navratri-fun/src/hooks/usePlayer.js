/* ============================================================
   usePlayer.js – Main Music Player Orchestration Hook
   ============================================================ */

import { useState, useEffect, useRef, useCallback } from 'react';
import { TRACKS } from '../data/tracks';
import { fmt } from '../utils/formatTime';
import { preloadAdjacentArtwork } from '../utils/imagePreloader';
import { useClock } from './useClock';
import { useAudioEngine } from './useAudioEngine';
import { useKeyboardShortcuts } from './useKeyboardShortcuts';

/* ── Helper: Safe Random Track Index Selection ── */
const getRandomTrackIdx = () => {
  if (!Array.isArray(TRACKS) || TRACKS.length === 0) {
    return 0;
  }
  return Math.floor(Math.random() * TRACKS.length);
};

export function usePlayer({ favoriteIds = [], onOpenPass } = {}) {
  const [currentTrackIdx, setCurrentTrackIdx] = useState(getRandomTrackIdx);

  const [isShuffle, setIsShuffle] = useState(false);
  const [queueOpen, setQueueOpen] = useState(false);
  const [isFavoritesMode, setIsFavoritesMode] = useState(false);

  const isShuffleRef = useRef(isShuffle);
  useEffect(() => {
    isShuffleRef.current = isShuffle;
  }, [isShuffle]);

  const isFavoritesModeRef = useRef(isFavoritesMode);
  useEffect(() => {
    isFavoritesModeRef.current = isFavoritesMode;
  }, [isFavoritesMode]);

  const favoriteIdsRef = useRef(favoriteIds);
  useEffect(() => {
    favoriteIdsRef.current = favoriteIds;
  }, [favoriteIds]);

  // If all favorites are removed while in Favorites Mode, exit mode safely
  useEffect(() => {
    if (isFavoritesMode && (!favoriteIds || favoriteIds.length === 0)) {
      setIsFavoritesMode(false);
    }
  }, [isFavoritesMode, favoriteIds]);

  const track = (Array.isArray(TRACKS) && TRACKS.length > 0)
    ? (TRACKS[currentTrackIdx] || TRACKS[0])
    : null;

  // Preload adjacent track artwork (current, next, previous) for seamless switching
  useEffect(() => {
    if (!Array.isArray(TRACKS) || TRACKS.length === 0) return;
    const currentUrl = TRACKS[currentTrackIdx]?.coverUrl;
    const nextUrl = TRACKS[(currentTrackIdx + 1) % TRACKS.length]?.coverUrl;
    const prevUrl = TRACKS[(currentTrackIdx - 1 + TRACKS.length) % TRACKS.length]?.coverUrl;

    preloadAdjacentArtwork([currentUrl, nextUrl, prevUrl]);
  }, [currentTrackIdx]);

  const handleNextRef = useRef(null);
  const handleEndedCallback = useCallback(() => {
    if (handleNextRef.current) {
      handleNextRef.current();
    }
  }, []);

  /* ── Audio Engine ── */
  const {
    audioRef,
    analyserRef,
    isPlaying,
    isMuted,
    volume,
    isLoading,
    currentSec,
    setCurrentSec,
    setIsPlaying,
    togglePlay,
    seekTo,
    seekRelative,
    setDragging,
    toggleMute,
    setVolume,
  } = useAudioEngine({
    currentTrack: track,
    onEnded: handleEndedCallback,
  });

  /* ── Track Navigation ── */
  const handleNext = useCallback(() => {
    setCurrentTrackIdx(prev => {
      let nextIdx;
      const isFavMode = isFavoritesModeRef.current;
      const ids = favoriteIdsRef.current || [];
      const favIndices = TRACKS.map((t, i) => i).filter((i) => ids.includes(TRACKS[i].id));

      if (isFavMode && favIndices.length > 0) {
        if (isShuffleRef.current) {
          // Shuffle strictly among favorites
          if (favIndices.length === 1) {
            // Exactly 1 favorite -> exhausted upon finishing, resume normal playlist
            setIsFavoritesMode(false);
            nextIdx = (prev + 1) % TRACKS.length;
          } else {
            do {
              const randPos = Math.floor(Math.random() * favIndices.length);
              nextIdx = favIndices[randPos];
            } while (nextIdx === prev && favIndices.length > 1);
          }
        } else {
          // Sequential favorites in original playlist order
          const currentPos = favIndices.indexOf(prev);
          if (currentPos !== -1) {
            if (currentPos < favIndices.length - 1) {
              nextIdx = favIndices[currentPos + 1];
            } else {
              // Final favorite reached -> exhaust favorites, exit mode, resume normal playlist
              setIsFavoritesMode(false);
              nextIdx = (prev + 1) % TRACKS.length;
            }
          } else {
            // Current track is not in favorites (e.g. unfavorited during playback)
            const after = favIndices.filter(idx => idx > prev);
            if (after.length > 0) {
              nextIdx = after[0];
            } else {
              // No favorites ahead in playlist -> exit favorites mode and resume normal playlist
              setIsFavoritesMode(false);
              nextIdx = (prev + 1) % TRACKS.length;
            }
          }
        }
      } else {
        // Normal playlist mode
        if (isFavMode) {
          setIsFavoritesMode(false);
        }
        if (isShuffleRef.current) {
          do {
            nextIdx = Math.floor(Math.random() * TRACKS.length);
          } while (nextIdx === prev && TRACKS.length > 1);
        } else {
          nextIdx = (prev + 1) % TRACKS.length;
        }
      }
      return nextIdx;
    });
    setIsPlaying(true);
  }, [setIsPlaying]);

  useEffect(() => {
    handleNextRef.current = handleNext;
  }, [handleNext]);

  const nextTrack = useCallback(() => {
    handleNext();
  }, [handleNext]);

  const prevTrack = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      setCurrentSec(0);
      return;
    }

    const isFavMode = isFavoritesModeRef.current;
    const ids = favoriteIdsRef.current || [];
    const favIndices = TRACKS.map((t, i) => i).filter((i) => ids.includes(TRACKS[i].id));

    if (isFavMode && favIndices.length > 0) {
      setCurrentTrackIdx(prev => {
        const currentPos = favIndices.indexOf(prev);
        if (currentPos > 0) {
          return favIndices[currentPos - 1];
        } else if (currentPos === 0) {
          // At first favorite: rewind to 0:00 of first favorite, do not leave favorites mode
          if (audio) {
            audio.currentTime = 0;
            setCurrentSec(0);
          }
          return prev;
        } else {
          const before = favIndices.filter(idx => idx < prev);
          return before.length > 0 ? before[before.length - 1] : favIndices[0];
        }
      });
    } else {
      setCurrentTrackIdx(prev => (prev - 1 + TRACKS.length) % TRACKS.length);
    }
    setIsPlaying(true);
  }, [audioRef, setCurrentSec, setIsPlaying]);

  const toggleShuffle = useCallback(() => setIsShuffle(s => !s), []);
  const toggleQueue = useCallback(() => setQueueOpen(o => !o), []);

  const jumpToTrack = useCallback((idx, fromFavorites = false) => {
    if (fromFavorites) {
      setIsFavoritesMode(true);
    } else {
      setIsFavoritesMode(false);
    }
    setCurrentTrackIdx(idx);
    setIsPlaying(true);
  }, [setIsPlaying]);

  const startFavoritesMode = useCallback(() => {
    const ids = favoriteIdsRef.current || [];
    const favIndices = TRACKS.map((t, i) => i).filter((i) => ids.includes(TRACKS[i].id));
    if (favIndices.length === 0) return;
    setIsFavoritesMode(true);
    setCurrentTrackIdx(favIndices[0]);
    setIsPlaying(true);
  }, [setIsPlaying]);

  const exitFavoritesMode = useCallback(() => {
    setIsFavoritesMode(false);
  }, []);

  const seekBackward = useCallback(() => {
    seekRelative(-10);
  }, [seekRelative]);

  const seekForward = useCallback(() => {
    seekRelative(10);
  }, [seekRelative]);

  /* ── Live Wall Clock ── */
  const clockStr = useClock();

  /* ── Global Keyboard Shortcuts ── */
  useKeyboardShortcuts({
    togglePlay,
    nextTrack,
    prevTrack,
    toggleMute,
    toggleQueue,
    seekBackward,
    seekForward,
    onOpenPass,
  });


  /* ── Derived Progress & Timing Values ── */
  const effectiveDuration = (audioRef.current && audioRef.current.duration && !isNaN(audioRef.current.duration) && isFinite(audioRef.current.duration) && audioRef.current.duration > 0)
    ? audioRef.current.duration
    : (track?.durSec || 0);

  const pct = effectiveDuration > 0 ? (currentSec / effectiveDuration) * 100 : 0;
  const showHours = effectiveDuration >= 3600;
  const timeStr = fmt(currentSec, showHours);
  const durStr = fmt(effectiveDuration, showHours);

  return {
    /* state */
    track,
    currentTrackIdx,
    isPlaying,
    isShuffle,
    isMuted,
    isFavoritesMode,
    volume,
    isLoading,
    currentSec,
    pct,
    timeStr,
    durStr,
    clockStr,
    queueOpen,
    audioRef,
    analyserRef,
    /* actions */
    togglePlay,
    nextTrack,
    prevTrack,
    toggleShuffle,
    toggleMute,
    setVolume,
    seekTo,
    seekRelative,
    seekBackward,
    seekForward,
    setDragging,
    toggleQueue,
    jumpToTrack,
    startFavoritesMode,
    exitFavoritesMode,
  };
}

/* ============================================================
   useAudioEngine.js – Resilient HTML5 Audio Engine & Lifecycle
   Handles asynchronous play promises, rapid track changes,
   network/media errors, metadata sanitization, and safe cleanup.
   ============================================================ */

import { useState, useEffect, useRef, useCallback } from 'react';

const VOLUME_STORAGE_KEY = 'navratri_volume';

const loadPersistedVolume = () => {
  if (typeof window === 'undefined' || !window.localStorage) return 1.0;
  try {
    const raw = window.localStorage.getItem(VOLUME_STORAGE_KEY);
    if (raw !== null) {
      const parsed = parseFloat(raw);
      if (!isNaN(parsed) && isFinite(parsed) && parsed >= 0 && parsed <= 1) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Could not load volume from localStorage:', err);
  }
  return 1.0;
};

export function useAudioEngine({ currentTrack, onEnded }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolumeState] = useState(loadPersistedVolume);
  const [currentSec, setCurrentSec] = useState(0);
  const [trackDuration, setTrackDuration] = useState(() => currentTrack?.durSec || 0);
  const [isLoading, setIsLoading] = useState(false);

  const audioRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceRef = useRef(null);
  const isDragging = useRef(false);
  const isPlayingRef = useRef(false);
  const onEndedRef = useRef(onEnded);
  const loadIdRef = useRef(0);
  const playPromiseRef = useRef(null);
  const prevVolumeRef = useRef(loadPersistedVolume() || 1);

  // Initialize Web Audio Context & Analyser safely on demand
  const initWebAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      if (!audioCtxRef.current) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 128; // 64 frequency bins
          analyser.smoothingTimeConstant = 0.65;
          const source = ctx.createMediaElementSource(audio);
          source.connect(analyser);
          analyser.connect(ctx.destination);

          audioCtxRef.current = ctx;
          analyserRef.current = analyser;
          sourceRef.current = source;
        }
      }
      if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
    } catch (err) {
      console.warn('Web Audio initialization:', err);
    }
  }, []);

  // Keep refs up to date
  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    onEndedRef.current = onEnded;
  }, [onEnded]);

  /* ── Helper: Safe Play Execution ── */
  const safePlay = useCallback((audio, targetLoadId) => {
    if (!audio) return Promise.resolve();

    initWebAudio();
    setIsLoading(true);
    const promise = audio.play();
    playPromiseRef.current = promise;

    if (promise && typeof promise.then === 'function') {
      return promise
        .then(() => {
          // If a new track was loaded while this play promise was resolving, pause it
          if (targetLoadId !== undefined && targetLoadId !== loadIdRef.current) {
            audio.pause();
            return;
          }
          setIsPlaying(true);
          setIsLoading(false);
        })
        .catch(err => {
          // Ignore AbortError caused by rapid track changes / interruptions
          if (err.name === 'AbortError') {
            return;
          }
          if (err.name === 'NotAllowedError') {
            console.warn('Playback prevented by browser autoplay policy:', err.message);
          } else {
            console.warn('Audio playback error:', err);
          }
          if (targetLoadId === undefined || targetLoadId === loadIdRef.current) {
            setIsPlaying(false);
            setIsLoading(false);
          }
        });
    }

    return Promise.resolve();
  }, [initWebAudio]);

  /* ── Helper: Safe Pause Execution ── */
  const safePause = useCallback((audio) => {
    if (!audio) return;
    if (playPromiseRef.current) {
      playPromiseRef.current
        .then(() => {
          audio.pause();
          setIsPlaying(false);
          setIsLoading(false);
        })
        .catch(() => {
          audio.pause();
          setIsPlaying(false);
          setIsLoading(false);
        });
    } else {
      audio.pause();
      setIsPlaying(false);
      setIsLoading(false);
    }
  }, []);

  /* ── Initialize Audio Instance & Event Listeners ── */
  useEffect(() => {
    const audio = new Audio();
    audio.crossOrigin = 'anonymous';
    audio.preload = 'metadata';
    audio.volume = volume;
    audio.muted = isMuted;
    audioRef.current = audio;

    const handleLoadedMetadata = () => {
      if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration) && audio.duration > 0) {
        setTrackDuration(audio.duration);
      }
      setIsLoading(false);
    };

    const handleTimeUpdate = () => {
      if (isDragging.current) return;
      const cur = audio.currentTime;
      if (!isNaN(cur) && isFinite(cur)) {
        setCurrentSec(cur);
      }
    };

    const handleEnded = () => {
      setIsLoading(false);
      if (onEndedRef.current) {
        onEndedRef.current();
      }
    };

    const handlePlay = () => {
      setIsPlaying(true);
      setIsLoading(false);
    };

    const handlePause = () => {
      setIsPlaying(false);
      setIsLoading(false);
    };

    const handleWaiting = () => {
      setIsLoading(true);
    };

    const handlePlaying = () => {
      setIsLoading(false);
      setIsPlaying(true);
    };

    const handleError = () => {
      const mediaError = audio.error;
      let errorMsg = 'Unknown audio error';
      if (mediaError) {
        switch (mediaError.code) {
          case 1: errorMsg = 'Media playback aborted'; break;
          case 2: errorMsg = 'Network error during audio load'; break;
          case 3: errorMsg = 'Audio decoding error'; break;
          case 4: errorMsg = 'Audio format/source not supported or unavailable'; break;
          default: break;
        }
      }
      console.warn(`HTML5 Audio Warning: ${errorMsg} (${audio.src})`);
      setIsPlaying(false);
      setIsLoading(false);
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('playing', handlePlaying);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('playing', handlePlaying);
      audio.removeEventListener('error', handleError);
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      audioRef.current = null;

      // Safe Web Audio Context cleanup on unmount
      if (sourceRef.current) {
        try {
          sourceRef.current.disconnect();
        } catch {
          // Ignore
        }
        sourceRef.current = null;
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
        analyserRef.current = null;
      }
    };
  }, []);

  /* ── Load Track Source on Track Change with Race Condition Protection ── */
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    loadIdRef.current += 1;
    const currentLoadId = loadIdRef.current;

    setTrackDuration(currentTrack.durSec || 0);
    setCurrentSec(0);

    const wasPlaying = isPlayingRef.current;

    // Reset audio source
    try {
      audio.pause();
      audio.src = currentTrack.audioUrl;
      audio.currentTime = 0;
      audio.load();
    } catch (err) {
      console.warn('Error loading audio track:', err);
    }

    if (wasPlaying) {
      safePlay(audio, currentLoadId);
    }
  }, [currentTrack, safePlay]);

  /* ── Public Playback Controls ── */
  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    safePlay(audio, loadIdRef.current);
  }, [safePlay]);

  const pause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    safePause(audio);
  }, [safePause]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      play();
    } else {
      pause();
    }
  }, [play, pause]);

  const seekTo = useCallback((pct) => {
    const audio = audioRef.current;
    const total = (audio && audio.duration && !isNaN(audio.duration) && isFinite(audio.duration) && audio.duration > 0)
      ? audio.duration
      : (currentTrack?.durSec || 1);

    const validPct = Math.min(Math.max(pct, 0), 100);
    const sec = Math.min(Math.max((validPct / 100) * total, 0), total);
    setCurrentSec(sec);
    if (audio && !isNaN(sec) && isFinite(sec)) {
      try {
        audio.currentTime = sec;
      } catch (err) {
        console.warn('Audio seek error:', err);
      }
    }
  }, [currentTrack]);

  const seekRelative = useCallback((deltaSec) => {
    const audio = audioRef.current;
    if (!audio) return;
    const total = (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration))
      ? audio.duration
      : trackDuration;
    const cur = audio.currentTime || 0;
    const target = Math.min(Math.max(cur + deltaSec, 0), total);
    if (!isNaN(target) && isFinite(target)) {
      try {
        audio.currentTime = target;
        setCurrentSec(target);
      } catch (err) {
        console.warn('Audio relative seek error:', err);
      }
    }
  }, [trackDuration]);

  const setDragging = useCallback((v) => {
    isDragging.current = v;
  }, []);

  const setVolume = useCallback((val) => {
    const audio = audioRef.current;
    const clamped = Math.min(Math.max(Number(val) || 0, 0), 1);
    setVolumeState(clamped);

    if (clamped > 0) {
      prevVolumeRef.current = clamped;
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.setItem(VOLUME_STORAGE_KEY, clamped.toString());
        }
      } catch (err) {
        console.warn('Could not persist volume:', err);
      }
      setIsMuted(false);
      if (audio) {
        audio.muted = false;
        audio.volume = clamped;
      }
    } else {
      setIsMuted(true);
      if (audio) {
        audio.muted = true;
        audio.volume = 0;
      }
    }
  }, []);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!isMuted) {
      // Muting
      if (volume > 0) {
        prevVolumeRef.current = volume;
      }
      audio.muted = true;
      setIsMuted(true);
    } else {
      // Unmuting
      const restoreVol = prevVolumeRef.current > 0 ? prevVolumeRef.current : 0.8;
      audio.muted = false;
      audio.volume = restoreVol;
      setIsMuted(false);
      setVolumeState(restoreVol);
    }
  }, [isMuted, volume]);

  return {
    audioRef,
    analyserRef,
    isPlaying,
    isMuted,
    volume,
    isLoading,
    currentSec,
    setCurrentSec,
    trackDuration,
    setIsPlaying,
    play,
    pause,
    togglePlay,
    seekTo,
    seekRelative,
    setDragging,
    toggleMute,
    setVolume,
  };
}

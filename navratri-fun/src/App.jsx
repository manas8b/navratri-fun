/* ============================================================
   App.jsx – Root React component (React Layer)
   Wires usePlayer() hook to all child components via props.
   ============================================================ */
import { useState, useCallback } from 'react';
import { usePlayer } from './hooks/usePlayer';
import { usePlayingNow } from './hooks/usePlayingNow';
import { useFavorites } from './hooks/useFavorites';

import LightsCanvas from './components/LightsCanvas';
import Toast        from './components/Toast';
import Header       from './components/Header';
import Hero         from './components/Hero';
import Player       from './components/Player';
import ShortcutsBar from './components/ShortcutsBar';
import QueuePanel   from './components/QueuePanel';
import CreatorCard  from './components/CreatorCard';
import PassShareModal from './components/PassShareModal';
import PageLoader   from './components/PageLoader';
import CustomCursor from './components/CustomCursor';

export default function App() {
  const [isCreatorOpen, setIsCreatorOpen] = useState(false);
  const [isPassOpen, setIsPassOpen] = useState(false);
  const { favoriteIds, isFavorite, toggleFavorite } = useFavorites();

  const openPass = useCallback(() => setIsPassOpen(true), []);
  const closePass = useCallback(() => setIsPassOpen(false), []);
  const togglePass = useCallback(() => setIsPassOpen((prev) => !prev), []);

  const {
    track, currentTrackIdx,
    isPlaying, isShuffle, isMuted,
    isFavoritesMode,
    volume, setVolume,
    pct, timeStr, durStr,
    clockStr,
    queueOpen,
    audioRef,
    analyserRef,
    togglePlay, nextTrack, prevTrack, toggleShuffle, toggleMute,
    seekTo, seekRelative, seekBackward, seekForward, setDragging,
    toggleQueue,
    jumpToTrack,
    startFavoritesMode,
    exitFavoritesMode,
  } = usePlayer({ favoriteIds, onOpenPass: togglePass });

  const { playingCount } = usePlayingNow(isPlaying);

  const openCreator = useCallback(() => {
    if (queueOpen) {
      toggleQueue();
    }
    setIsCreatorOpen(true);
  }, [queueOpen, toggleQueue]);

  const closeCreator = useCallback(() => setIsCreatorOpen(false), []);

  const handleToggleQueue = useCallback(() => {
    if (isCreatorOpen) {
      setIsCreatorOpen(false);
    }
    toggleQueue();
  }, [isCreatorOpen, toggleQueue]);


  return (
    <>
      {/* Premium Custom Cursor */}
      <CustomCursor />

      {/* Premium Page Entrance Loader */}
      <PageLoader />

      {/* Background layer */}
      <div className="bg-layer" />

      {/* String lights + diya particles (canvas) with ambient audio reactivity */}
      <LightsCanvas analyserRef={analyserRef} isPlaying={isPlaying} />

      {/* Welcome toast */}
      <Toast />

      {/* Header: brand + clock + live playing status */}
      <Header
        clockStr={clockStr}
        playingCount={playingCount}
      />

      {/* Completely Independent Floating Creator Trigger Button (Desktop) */}
      <div className="desktop-creator-floating">
        <div className="creator-glow-wrapper">
          <div className="creator-trigger-glow" aria-hidden="true" />
          <button
            type="button"
            className="creator-trigger desktop-creator-trigger"
            onClick={openCreator}
            aria-label="Meet the Creator"
            title="Meet the Creator"
          >
            <img
              src="/creator-avatar-placeholder.svg"
              alt="Meet the Creator"
              className="creator-trigger-avatar"
              width="42"
              height="42"
            />
          </button>
        </div>
      </div>

      {/* Hero: big Navratri title */}
      <Hero />

      {/* Music player bar */}
      <Player
        track={track}
        isPlaying={isPlaying}
        isShuffle={isShuffle}
        isMuted={isMuted}
        isFavorite={isFavorite(track?.id)}
        pct={pct}
        timeStr={timeStr}
        durStr={durStr}
        audioRef={audioRef}
        analyserRef={analyserRef}
        onPlay={togglePlay}
        onPrev={prevTrack}
        onNext={nextTrack}
        onShuffle={toggleShuffle}
        onToggleMute={toggleMute}
        onToggleFavorite={() => toggleFavorite(track?.id)}
        onSeek={seekTo}
        onDragChange={setDragging}
        volume={volume}
        onVolumeChange={setVolume}
        onQueue={handleToggleQueue}
        isQueueOpen={queueOpen}
        onOpenCreator={openCreator}
        onOpenPass={togglePass}
      />

      {/* Keyboard hints & Quick Action Shortcuts */}
      <ShortcutsBar
        onPlay={togglePlay}
        onSeekBackward={seekBackward}
        onSeekForward={seekForward}
        onNext={nextTrack}
        onPrev={prevTrack}
        onToggleMute={toggleMute}
        onToggleQueue={handleToggleQueue}
        onOpenPass={togglePass}
        queueOpen={queueOpen}
      />

      {/* Queue / Playlist Panel */}
      <QueuePanel
        isOpen={queueOpen}
        currentTrackIdx={currentTrackIdx}
        isPlaying={isPlaying}
        favoriteIds={favoriteIds}
        isFavoritesMode={isFavoritesMode}
        onStartFavoritesMode={startFavoritesMode}
        onExitFavoritesMode={exitFavoritesMode}
        onClose={handleToggleQueue}
        onJump={jumpToTrack}
      />

      {/* Meet the Creator Modal / Bottom Sheet */}
      <CreatorCard
        isOpen={isCreatorOpen}
        onClose={closeCreator}
      />

      {/* Navratri Garba VIP Pass / Share Card Modal */}
      <PassShareModal
        isOpen={isPassOpen}
        onClose={closePass}
        track={track}
      />
    </>
  );
}


import React, { useState, useRef, useEffect } from 'react';
import { Music, Pause, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'framer-motion';
import { resolveMusicSelection } from '../lib/musicLibrary';

const MusicPlayer = ({ music = null, src = '', title = '' }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [hasError, setHasError] = useState(false);
  const audioRef = useRef(null);

  const resolved = src
    ? { url: src, title: title || 'Background Music', enabled: true }
    : resolveMusicSelection(music || {});
  const audioUrl = resolved.url || '';

  useEffect(() => {
    setHasError(false);
    setIsPlaying(false);
    if (!audioUrl) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeAttribute('src');
        audioRef.current = null;
      }
      return;
    }

    const audio = new Audio(audioUrl);
    audio.loop = true;
    audio.volume = 0.5;
    audio.preload = 'none';
    audio.muted = isMuted;
    audio.onerror = () => {
      setHasError(true);
      setIsPlaying(false);
    };
    audioRef.current = audio;

    return () => {
      audio.pause();
      audio.removeAttribute('src');
      audioRef.current = null;
    };
  }, [audioUrl]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  if (!audioUrl || hasError) return null;

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          setIsPlaying(false);
          setHasError(true);
        });
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50 flex items-center gap-2">
      <motion.button
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        onClick={togglePlay}
        aria-label={isPlaying ? 'Pause background music' : 'Play background music'}
        title={resolved.title || 'Background music'}
        className="p-3 bg-white/85 backdrop-blur-md rounded-full shadow-lg border border-white/50 text-deepRed"
      >
        {isPlaying ? <Pause size={20} /> : <Music size={20} />}
      </motion.button>
      {isPlaying && (
        <motion.button
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => setIsMuted((m) => !m)}
          aria-label={isMuted ? 'Unmute music' : 'Mute music'}
          className="p-2.5 bg-white/85 backdrop-blur-md rounded-full shadow-lg border border-white/50 text-charcoal"
        >
          {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </motion.button>
      )}
    </div>
  );
};

export default MusicPlayer;

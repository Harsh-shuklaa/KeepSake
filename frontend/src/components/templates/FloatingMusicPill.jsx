import React, { useEffect, useRef, useState } from 'react';
import { Music, Play, Pause, Volume2, VolumeX } from 'lucide-react';

/**
 * Lightweight, reusable floating soundtrack pill for occasion templates
 * that do not ship their own inline audio player.
 */
export default function FloatingMusicPill({
  musicUrl = '',
  label = 'Soundtrack',
  accentColor = '#D96C83',
  isPreview = false,
}) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    setPlaying(false);
    setError(false);
    const el = audioRef.current;
    if (!el) return;
    el.pause();
    if (musicUrl) {
      el.load();
    }
    return () => {
      el.pause();
    };
  }, [musicUrl]);

  if (!musicUrl) return null;

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el || error) return;
    if (playing) {
      el.pause();
      setPlaying(false);
    } else {
      el.play()
        .then(() => setPlaying(true))
        .catch(() => {
          setPlaying(false);
          setError(true);
        });
    }
  };

  return (
    <>
      <audio
        ref={audioRef}
        src={musicUrl}
        loop
        muted={muted}
        preload="none"
        onEnded={() => setPlaying(false)}
        onError={() => {
          setPlaying(false);
          setError(true);
        }}
      />
      <div
        className={`${
          isPreview ? 'sticky bottom-3 ml-auto mr-3 mb-3 w-fit' : 'fixed bottom-4 right-4'
        } z-40 inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/95 backdrop-blur-md border border-stone-200 shadow-lg text-stone-800`}
      >
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? 'Pause music' : 'Play music'}
          className="w-8 h-8 rounded-full flex items-center justify-center text-white shrink-0 transition hover:opacity-90"
          style={{ backgroundColor: accentColor }}
        >
          {playing ? <Pause size={14} /> : <Play size={14} />}
        </button>
        <span className="inline-flex items-center gap-1 text-xs font-medium max-w-[130px] truncate">
          <Music size={12} className="opacity-60 shrink-0" />
          {error ? 'Audio unavailable' : label}
        </span>
        {!error && (
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Unmute' : 'Mute'}
            className="p-1 text-stone-500 hover:text-stone-900"
          >
            {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
          </button>
        )}
      </div>
    </>
  );
}

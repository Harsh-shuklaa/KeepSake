import React, { useEffect, useRef, useState } from 'react';
import { Music, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { CONGRATS_COLORS, CONGRATS_FONTS } from './congratulationsShared';

const MusicPlayer = ({ musicUrl = '', trackTitle = 'Celebration Soundtrack', isPreview = false }) => {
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
      el.src = musicUrl;
      el.load();
    } else {
      el.removeAttribute('src');
    }
    return () => {
      el.pause();
    };
  }, [musicUrl]);

  if (!musicUrl) return null;

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
      setPlaying(false);
    } else {
      el.play()
        .then(() => {
          setPlaying(true);
          setError(false);
        })
        .catch(() => {
          setPlaying(false);
          setError(true);
        });
    }
  };

  return (
    <div
      className={`sticky top-3 z-30 max-w-md mx-auto px-4 ${isPreview ? '' : 'pointer-events-auto'}`}
      style={{ fontFamily: CONGRATS_FONTS.body }}
    >
      <audio
        ref={audioRef}
        src={musicUrl}
        loop
        muted={muted}
        onEnded={() => setPlaying(false)}
        onError={() => setError(true)}
      />
      <div
        className="rounded-full px-4 py-2 border shadow-xl flex items-center justify-between gap-3 backdrop-blur-md"
        style={{
          backgroundColor: 'rgba(14, 28, 49, 0.92)',
          borderColor: CONGRATS_COLORS.gold,
          color: CONGRATS_COLORS.pureWhite,
        }}
      >
        <button
          type="button"
          onClick={togglePlay}
          className="inline-flex items-center gap-2 text-xs font-bold text-white hover:text-[#FFEFCC]"
        >
          <span
            className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
            style={{ backgroundColor: CONGRATS_COLORS.gold, color: CONGRATS_COLORS.midnightDeep }}
          >
            {playing ? <Pause size={13} /> : <Play size={13} className="ml-0.5" />}
          </span>
          <span className="truncate max-w-[170px] sm:max-w-[220px]">
            {error ? 'Audio unavailable' : playing ? `Playing: ${trackTitle}` : `Play: ${trackTitle}`}
          </span>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          {playing && (
            <div className="flex items-end gap-0.5 h-3.5" aria-hidden="true">
              <span className="w-0.5 h-2 bg-[#D4AF37] animate-pulse" />
              <span className="w-0.5 h-3.5 bg-[#FFEFCC] animate-pulse" />
              <span className="w-0.5 h-2.5 bg-[#D4AF37] animate-pulse" />
            </div>
          )}
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Unmute music' : 'Mute music'}
            className="p-1 text-[#C5C6CD] hover:text-white"
          >
            {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
          </button>
          <Music size={13} className="text-[#D4AF37]" />
        </div>
      </div>
    </div>
  );
};

export default MusicPlayer;

import React, { useEffect, useRef, useState } from 'react';
import { Mic, Pause, Play } from 'lucide-react';
import { CONGRATS_COLORS, CONGRATS_FONTS } from './congratulationsShared';

const formatSec = (sec) => {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
};

const VoiceMessage = ({ voiceMessageUrl = '', voiceMessageTitle = '', senderName = 'Your Loved One' }) => {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [error, setError] = useState(false);

  useEffect(() => {
    setPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setError(false);
    const el = audioRef.current;
    if (!el) return;
    el.pause();
    if (voiceMessageUrl) {
      el.src = voiceMessageUrl;
      el.load();
    } else {
      el.removeAttribute('src');
    }
    return () => {
      el.pause();
    };
  }, [voiceMessageUrl]);

  const title = voiceMessageTitle || `Voice Note from ${senderName}`;
  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el || !voiceMessageUrl) return;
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
    <section
      className="py-8 px-5 sm:px-8 lg:px-16"
      style={{ backgroundColor: CONGRATS_COLORS.warmCream, fontFamily: CONGRATS_FONTS.body }}
    >
      <div className="max-w-4xl mx-auto">
        <div
          className="rounded-2xl p-5 sm:p-6 border shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          style={{
            backgroundColor: CONGRATS_COLORS.midnight,
            borderColor: CONGRATS_COLORS.gold,
            color: CONGRATS_COLORS.warmCream,
          }}
        >
          {voiceMessageUrl ? (
            <>
              <audio
                ref={audioRef}
                src={voiceMessageUrl}
                onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
                onEnded={() => {
                  setPlaying(false);
                  setCurrentTime(0);
                }}
                onError={() => setError(true)}
              />
              <div className="flex items-center gap-4 min-w-0">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={playing ? 'Pause voice message' : 'Play voice message'}
                  className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 transition-transform hover:scale-105"
                  style={{
                    backgroundColor: CONGRATS_COLORS.gold,
                    color: CONGRATS_COLORS.midnightDeep,
                  }}
                >
                  {playing ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}
                </button>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#D4AF37] block">
                    Personalized Voice Message
                  </span>
                  <span className="text-base font-bold text-white truncate block">{title}</span>
                  {error && (
                    <span className="text-xs text-rose-300">Unable to load audio file.</span>
                  )}
                </div>
              </div>

              <div className="flex-1 sm:max-w-xs flex items-center gap-3">
                <div className="flex-1 h-1.5 rounded-full bg-[#243147] overflow-hidden">
                  <div
                    className="h-full transition-all duration-150"
                    style={{ width: `${progressPct}%`, backgroundColor: CONGRATS_COLORS.gold }}
                  />
                </div>
                <span
                  className="text-xs text-[#FFEFCC] tabular-nums shrink-0"
                  style={{ fontFamily: CONGRATS_FONTS.mono }}
                >
                  {formatSec(currentTime)} / {formatSec(duration)}
                </span>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3.5 text-sm text-[#C5C6CD]">
              <div className="w-10 h-10 rounded-full bg-[#243147] border border-[#D4AF37]/50 flex items-center justify-center text-[#D4AF37] shrink-0">
                <Mic size={18} />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#D4AF37] block">
                  Voice Message Slot (Ultimate)
                </span>
                <p className="text-xs text-[#C5C6CD]">
                  Upload a personal audio recording in Step 7 of Create Studio to activate this voice player.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default VoiceMessage;

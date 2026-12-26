import React, { useRef, useState } from 'react';
import { Upload, Loader2, Mic, Video, Play, Pause, Volume2 } from 'lucide-react';
import { API_BASE, getStoredToken } from '../../../lib/apiClient';
import { useStudioEdit } from '../../studio/StudioEditContext';

async function uploadMediaToStorage(file, kind = 'voice') {
  const token = getStoredToken();
  let guestToken = null;
  if (!token) {
    const sessRes = await fetch(`${API_BASE}/api/storage/guest-session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    const sessData = await sessRes.json().catch(() => ({}));
    guestToken = sessData?.guestToken || null;
  }

  const headers = {
    'Content-Type': file.type || (kind === 'video' ? 'video/mp4' : 'audio/mpeg'),
    'x-file-name': file.name || (kind === 'video' ? 'video.mp4' : 'voice.mp3'),
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (guestToken) headers['x-guest-token'] = guestToken;

  const res = await fetch(`${API_BASE}/api/storage/upload-media`, {
    method: 'POST',
    headers,
    body: file,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || 'Media upload failed. Please try a smaller file.');
  }
  return data.url || data.publicUrl;
}

export const VoiceMessageCard = ({
  url = '',
  fieldKey = 'voiceUrl',
  title = 'My Voice Message',
  subtitle = 'Press play to hear a personal voice note.',
  accentColor = '#865141',
  surfaceColor = '#fff1eb',
  borderColor = '#d7c2bd',
  textColor = '#211a16',
  isPreview = false,
}) => {
  const studio = useStudioEdit();
  const audioRef = useRef(null);
  const inputRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState('');

  const canEdit = Boolean(studio?.isEditable && studio?.updateField);

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
      setPlaying(false);
    } else {
      el.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr('');
    if (file.size > 10 * 1024 * 1024) {
      setErr('Audio file must be under 10 MB.');
      return;
    }
    setUploading(true);
    try {
      const uploadedUrl = await uploadMediaToStorage(file, 'voice');
      studio?.updateField?.(fieldKey, uploadedUrl);
    } catch (uploadErr) {
      setErr(uploadErr.message || 'Could not upload audio.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div
      className="rounded-2xl p-6 sm:p-8 border space-y-4"
      style={{ backgroundColor: surfaceColor, borderColor, color: textColor }}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-white shrink-0"
            style={{ backgroundColor: accentColor }}
          >
            <Mic size={18} />
          </div>
          <div className="text-left">
            <h3 className="text-[20px] leading-[26px] font-medium" style={{ fontFamily: "'EB Garamond', Georgia, serif" }}>
              {title}
            </h3>
            <p className="text-[13px] opacity-75">{subtitle}</p>
          </div>
        </div>
        {canEdit && (
          <>
            <input ref={inputRef} type="file" accept="audio/*" onChange={handleUpload} className="hidden" />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium border bg-white/80 hover:bg-white transition shrink-0"
              style={{ borderColor, color: textColor }}
            >
              {uploading ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
              {url ? 'Replace' : 'Upload'}
            </button>
          </>
        )}
      </div>

      {url ? (
        <div className="flex items-center gap-3 bg-white/85 rounded-xl px-4 py-3 border" style={{ borderColor }}>
          <audio
            ref={audioRef}
            src={url}
            onEnded={() => setPlaying(false)}
            preload="metadata"
          />
          <button
            type="button"
            onClick={togglePlay}
            className="w-10 h-10 rounded-full flex items-center justify-center text-white shrink-0"
            style={{ backgroundColor: accentColor }}
            aria-label={playing ? 'Pause voice message' : 'Play voice message'}
          >
            {playing ? <Pause size={16} /> : <Play size={16} />}
          </button>
          <div className="flex-1 flex items-center gap-1">
            {[10, 18, 12, 24, 16, 20, 14, 26, 15, 22, 11, 18].map((h, i) => (
              <span
                key={i}
                className="flex-1 rounded-full transition-all"
                style={{
                  height: `${h}px`,
                  backgroundColor: playing ? accentColor : borderColor,
                  opacity: playing ? 0.9 : 0.65,
                }}
              />
            ))}
          </div>
          <Volume2 size={16} className="opacity-60 shrink-0" />
        </div>
      ) : (
        <div
          className="rounded-xl border border-dashed px-4 py-5 text-center text-[13px] opacity-75"
          style={{ borderColor }}
        >
          {canEdit
            ? 'Click Upload to add a voice note (MP3, WAV, M4A, WebM · max 10 MB).'
            : 'No voice message attached yet.'}
        </div>
      )}

      {err && <p className="text-[12px] text-red-700">{err}</p>}
    </div>
  );
};

export const VideoMessageCard = ({
  url = '',
  fieldKey = 'videoUrl',
  title = 'A Video Surprise',
  subtitle = 'Watch this special recorded birthday message.',
  accentColor = '#865141',
  surfaceColor = '#fff1eb',
  borderColor = '#d7c2bd',
  textColor = '#211a16',
  isPreview = false,
}) => {
  const studio = useStudioEdit();
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState('');

  const canEdit = Boolean(studio?.isEditable && studio?.updateField);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr('');
    if (file.size > 25 * 1024 * 1024) {
      setErr('Video file must be under 25 MB.');
      return;
    }
    setUploading(true);
    try {
      const uploadedUrl = await uploadMediaToStorage(file, 'video');
      studio?.updateField?.(fieldKey, uploadedUrl);
    } catch (uploadErr) {
      setErr(uploadErr.message || 'Could not upload video.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div
      className="rounded-2xl p-6 sm:p-8 border space-y-4"
      style={{ backgroundColor: surfaceColor, borderColor, color: textColor }}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-white shrink-0"
            style={{ backgroundColor: accentColor }}
          >
            <Video size={18} />
          </div>
          <div className="text-left">
            <h3 className="text-[20px] leading-[26px] font-medium" style={{ fontFamily: "'EB Garamond', Georgia, serif" }}>
              {title}
            </h3>
            <p className="text-[13px] opacity-75">{subtitle}</p>
          </div>
        </div>
        {canEdit && (
          <>
            <input ref={inputRef} type="file" accept="video/mp4,video/webm,video/quicktime" onChange={handleUpload} className="hidden" />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium border bg-white/80 hover:bg-white transition shrink-0"
              style={{ borderColor, color: textColor }}
            >
              {uploading ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
              {url ? 'Replace' : 'Upload'}
            </button>
          </>
        )}
      </div>

      {url ? (
        <div className="rounded-xl overflow-hidden bg-black border" style={{ borderColor }}>
          <video src={url} controls playsInline preload="metadata" className="w-full max-h-[420px] object-contain" />
        </div>
      ) : (
        <div
          className="rounded-xl border border-dashed px-4 py-10 text-center text-[13px] opacity-75"
          style={{ borderColor }}
        >
          {canEdit
            ? 'Click Upload to add a birthday video (MP4, WebM, MOV · max 25 MB).'
            : 'No video message attached yet.'}
        </div>
      )}

      {err && <p className="text-[12px] text-red-700">{err}</p>}
    </div>
  );
};

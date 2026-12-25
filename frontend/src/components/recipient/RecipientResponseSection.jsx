import React, { useState, useEffect, useRef } from 'react';
import {
  Heart,
  Send,
  Mic,
  Square,
  RotateCcw,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  MessageSquareHeart,
} from 'lucide-react';
import { API_BASE, apiRequest } from '../../lib/apiClient';

export const QUICK_REACTIONS = [
  'Loved it ❤️',
  'Thank you! 🥹',
  'Made me smile 😊',
  'Best surprise ever! 🎁',
  'I miss you too ❤️',
];

const SUPPORTED_RECORDER_MIMES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/ogg;codecs=opus',
  'audio/ogg',
  'audio/mp4',
  'audio/mpeg',
];

const detectSupportedRecorderMime = () => {
  if (typeof window === 'undefined' || typeof window.MediaRecorder === 'undefined') {
    return null;
  }
  if (typeof window.MediaRecorder.isTypeSupported !== 'function') {
    return '';
  }
  for (const mime of SUPPORTED_RECORDER_MIMES) {
    if (window.MediaRecorder.isTypeSupported(mime)) return mime;
  }
  return '';
};

const formatDuration = (sec) => {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
};

const RecipientResponseSection = ({
  slug,
  senderName = 'the sender',
  theme = null,
  unlockToken = '',
}) => {
  const palette = theme || {
    bg: '#FAF5F6',
    surface: '#FFFFFF',
    text: '#1C1917',
    muted: '#78716C',
    accent: '#C85A72',
    border: '#EAD8DC',
  };

  const [selectedReaction, setSelectedReaction] = useState('');
  const [message, setMessage] = useState('');
  const [maxMessageLength, setMaxMessageLength] = useState(1000);
  const [maxVoiceBytes, setMaxVoiceBytes] = useState(5 * 1024 * 1024);
  const [maxVoiceSec, setMaxVoiceSec] = useState(120);

  // Voice recording state
  const [recorderSupported, setRecorderSupported] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSec, setRecordingSec] = useState(0);
  const [micError, setMicError] = useState('');
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState('');
  const [audioMime, setAudioMime] = useState('');
  const [audioDuration, setAudioDuration] = useState(0);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploadingVoice, setIsUploadingVoice] = useState(false);
  const [uploadedVoiceMeta, setUploadedVoiceMeta] = useState(null);

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [savedInfo, setSavedInfo] = useState(null);

  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const startedAtRef = useRef(0);

  useEffect(() => {
    setRecorderSupported(detectSupportedRecorderMime() !== null && Boolean(navigator?.mediaDevices?.getUserMedia));
    apiRequest('/api/public/response-config')
      .then((cfg) => {
        if (cfg?.maxMessageLength) setMaxMessageLength(Number(cfg.maxMessageLength));
        if (cfg?.maxVoiceNoteBytes) setMaxVoiceBytes(Number(cfg.maxVoiceNoteBytes));
        if (cfg?.maxVoiceNoteSec) setMaxVoiceSec(Number(cfg.maxVoiceNoteSec));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const stopStreamTracks = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  const clearVoiceNote = () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioBlob(null);
    setAudioUrl('');
    setAudioMime('');
    setAudioDuration(0);
    setUploadedVoiceMeta(null);
    setUploadProgress(0);
    setMicError('');
  };

  const stopRecording = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const startRecording = async () => {
    setMicError('');
    setError('');
    clearVoiceNote();

    if (!recorderSupported || !navigator?.mediaDevices?.getUserMedia) {
      setRecorderSupported(false);
      setMicError('Voice recording is not supported on this browser. You can still send a reaction or text reply!');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = detectSupportedRecorderMime();
      const options = mimeType ? { mimeType } : undefined;
      const recorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];
      startedAtRef.current = Date.now();
      setRecordingSec(0);

      recorder.ondataavailable = (evt) => {
        if (evt.data && evt.data.size > 0) chunksRef.current.push(evt.data);
      };

      recorder.onstop = () => {
        stopStreamTracks();
        const elapsedSec = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
        const finalMime = (recorder.mimeType || mimeType || 'audio/webm').split(';')[0].trim().toLowerCase();
        const blob = new Blob(chunksRef.current, { type: finalMime });

        if (blob.size === 0) {
          setMicError('The recording was empty. Please try again.');
          return;
        }
        if (blob.size > maxVoiceBytes) {
          const maxMb = Math.round((maxVoiceBytes / (1024 * 1024)) * 10) / 10;
          setMicError(`This recording exceeds the ${maxMb}MB limit. Please record a shorter voice note.`);
          return;
        }

        const previewUrl = URL.createObjectURL(blob);
        setAudioBlob(blob);
        setAudioUrl(previewUrl);
        setAudioMime(finalMime);
        setAudioDuration(Math.min(maxVoiceSec, elapsedSec));
      };

      recorder.start(250);
      setIsRecording(true);

      timerRef.current = setInterval(() => {
        const secs = Math.floor((Date.now() - startedAtRef.current) / 1000);
        setRecordingSec(secs);
        if (secs >= maxVoiceSec) {
          stopRecording();
        }
      }, 250);
    } catch (err) {
      stopStreamTracks();
      setIsRecording(false);
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        setMicError('Microphone permission was denied. You can still send a reaction or text reply without a voice note.');
      } else if (err?.name === 'NotFoundError') {
        setMicError('No microphone was detected. You can still send a reaction or text reply.');
      } else {
        setMicError('Could not access the microphone. You can still send a reaction or text reply.');
      }
    }
  };

  const uploadVoiceNote = () =>
    new Promise((resolve, reject) => {
      if (!audioBlob) return resolve(null);
      if (uploadedVoiceMeta?.voiceStoragePath) return resolve(uploadedVoiceMeta);

      setIsUploadingVoice(true);
      setUploadProgress(0);

      const xhr = new XMLHttpRequest();
      xhr.open('POST', `${API_BASE}/api/public/surprises/${encodeURIComponent(slug)}/voice-note`, true);
      xhr.setRequestHeader('Content-Type', audioMime || 'audio/webm');
      if (unlockToken) xhr.setRequestHeader('x-unlock-token', unlockToken);

      if (xhr.upload) {
        xhr.upload.onprogress = (evt) => {
          if (evt.lengthComputable && evt.total > 0) {
            setUploadProgress(Math.min(99, Math.round((evt.loaded / evt.total) * 100)));
          }
        };
      }

      xhr.onload = () => {
        setIsUploadingVoice(false);
        let parsed = {};
        try {
          parsed = JSON.parse(xhr.responseText || '{}');
        } catch {
          parsed = {};
        }
        if (xhr.status >= 200 && xhr.status < 300 && parsed.voiceStoragePath) {
          setUploadProgress(100);
          const meta = {
            voiceStoragePath: parsed.voiceStoragePath,
            voiceMimeType: parsed.mimeType || audioMime,
            voiceSizeBytes: parsed.sizeBytes || audioBlob.size,
            voiceDurationSec: audioDuration,
          };
          setUploadedVoiceMeta(meta);
          resolve(meta);
        } else {
          reject(new Error(parsed.error || 'Voice note upload failed. Please try again.'));
        }
      };

      xhr.onerror = () => {
        setIsUploadingVoice(false);
        reject(new Error('Network error while uploading voice note. Your message has been kept so you can retry.'));
      };

      xhr.send(audioBlob);
    });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedMsg = message.trim();
    if (!selectedReaction && !trimmedMsg && !audioBlob) {
      setError('Choose a reaction, write a little message, or record a voice note first.');
      return;
    }
    if (trimmedMsg.length > maxMessageLength) {
      setError(`Please keep your message within ${maxMessageLength} characters.`);
      return;
    }
    if (isRecording) {
      setError('Please stop recording before sending your reply.');
      return;
    }

    setSubmitting(true);
    try {
      let voiceMeta = null;
      if (audioBlob) {
        voiceMeta = await uploadVoiceNote();
      }

      const headers = unlockToken ? { 'x-unlock-token': unlockToken } : {};
      const res = await apiRequest(`/api/public/surprises/${encodeURIComponent(slug)}/responses`, {
        method: 'POST',
        headers,
        body: {
          reaction: selectedReaction || null,
          message: trimmedMsg || null,
          ...(voiceMeta || {}),
        },
      });

      if (!res?.response?.id) {
        throw new Error('Could not confirm your response was saved. Please try again.');
      }

      setSavedInfo(res.response);
      setSelectedReaction('');
      setMessage('');
      clearVoiceNote();
    } catch (err) {
      // Preserve entered message and reaction on failure
      setError(err?.message || 'Could not send your response right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!slug) return null;

  const maxMbLabel = Math.round((maxVoiceBytes / (1024 * 1024)) * 10) / 10;

  return (
    <section
      aria-label="Send a reaction or reply"
      className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 pb-8"
    >
      <div
        className="rounded-3xl p-6 sm:p-8 border shadow-sm space-y-6"
        style={{ backgroundColor: palette.surface, borderColor: palette.border, color: palette.text }}
      >
        <div className="text-center space-y-2">
          <div
            className="w-11 h-11 rounded-2xl mx-auto flex items-center justify-center"
            style={{ backgroundColor: `${palette.accent}18`, color: palette.accent }}
          >
            <MessageSquareHeart size={20} />
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold">
            How did this make you feel?
          </h2>
          <p className="text-xs sm:text-sm opacity-75">
            Send a reaction or a little note back to {senderName}. No account needed.
          </p>
        </div>

        {savedInfo ? (
          <div
            className="rounded-2xl p-6 text-center space-y-3 border"
            style={{ backgroundColor: `${palette.accent}10`, borderColor: `${palette.accent}40` }}
          >
            <CheckCircle2 size={32} className="mx-auto text-emerald-600" />
            <h3 className="font-serif text-xl font-semibold">Your response was sent!</h3>
            <p className="text-xs sm:text-sm opacity-80">
              {savedInfo.reaction && <span className="font-semibold">“{savedInfo.reaction}”</span>}
              {savedInfo.reaction && (savedInfo.message || savedInfo.hasVoiceNote) ? ' · ' : ''}
              {savedInfo.hasVoiceNote ? 'Voice note delivered' : ''}
              {savedInfo.message ? 'Your message has been delivered privately.' : ''}
            </p>
            <button
              type="button"
              onClick={() => setSavedInfo(null)}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border text-xs font-semibold hover:opacity-80 transition"
              style={{ borderColor: palette.border }}
            >
              Send another note
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Quick Reactions */}
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider opacity-70 text-center">
                Quick Reaction
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {QUICK_REACTIONS.map((reaction) => {
                  const active = selectedReaction === reaction;
                  return (
                    <button
                      key={reaction}
                      type="button"
                      onClick={() => {
                        setSelectedReaction(active ? '' : reaction);
                        setError('');
                      }}
                      className="px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium border transition active:scale-95"
                      style={{
                        backgroundColor: active ? palette.accent : 'transparent',
                        color: active ? '#FFFFFF' : palette.text,
                        borderColor: active ? palette.accent : palette.border,
                      }}
                      aria-pressed={active}
                    >
                      {reaction}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Text Reply */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="recipient-reply-input" className="text-xs font-semibold opacity-80">
                  Optional Message
                </label>
                <span className={`text-[11px] ${message.length > maxMessageLength * 0.9 ? 'text-rose-600 font-semibold' : 'opacity-60'}`}>
                  {message.length}/{maxMessageLength}
                </span>
              </div>
              <textarea
                id="recipient-reply-input"
                rows={3}
                maxLength={maxMessageLength}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Send a little message back..."
                className="w-full px-4 py-3 rounded-2xl border text-sm outline-none resize-none bg-transparent focus:ring-2"
                style={{ borderColor: palette.border }}
              />
            </div>

            {/* Optional Voice Note Recorder */}
            <div
              className="rounded-2xl p-4 border space-y-3"
              style={{ borderColor: palette.border, backgroundColor: `${palette.bg}88` }}
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <Mic size={15} style={{ color: palette.accent }} />
                  <span className="text-xs font-semibold">Optional Voice Note</span>
                </div>
                <span className="text-[11px] opacity-60">
                  Max {formatDuration(maxVoiceSec)} · {maxMbLabel}MB
                </span>
              </div>

              {!audioUrl ? (
                <div className="flex items-center gap-3 flex-wrap">
                  {!isRecording ? (
                    <button
                      type="button"
                      onClick={startRecording}
                      disabled={!recorderSupported || submitting}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-semibold transition disabled:opacity-50"
                      style={{ borderColor: palette.accent, color: palette.accent }}
                    >
                      <Mic size={14} /> Start Recording
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stopRecording}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold animate-pulse"
                    >
                      <Square size={12} fill="currentColor" /> Stop Recording ({formatDuration(recordingSec)})
                    </button>
                  )}
                  {isRecording && (
                    <span className="text-[11px] opacity-75">
                      Recording… stops automatically at {formatDuration(maxVoiceSec)}
                    </span>
                  )}
                  {!recorderSupported && (
                    <span className="text-[11px] opacity-70">
                      Voice recording isn&apos;t supported in this browser — text replies still work!
                    </span>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5">
                  <audio src={audioUrl} controls className="w-full h-10" />
                  <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
                    <span className="opacity-70">
                      Recorded {formatDuration(audioDuration)} · {(audioBlob?.size / 1024).toFixed(0)} KB
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={startRecording}
                        disabled={submitting}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-medium hover:opacity-80 disabled:opacity-50"
                        style={{ borderColor: palette.border }}
                      >
                        <RotateCcw size={12} /> Re-record
                      </button>
                      <button
                        type="button"
                        onClick={clearVoiceNote}
                        disabled={submitting}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 text-xs font-medium hover:bg-rose-50 disabled:opacity-50"
                      >
                        <Trash2 size={12} /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {isUploadingVoice && (
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] opacity-75">
                    <span>Uploading voice note...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full overflow-hidden bg-black/10">
                    <div
                      className="h-full transition-all duration-150"
                      style={{ width: `${uploadProgress}%`, backgroundColor: palette.accent }}
                    />
                  </div>
                </div>
              )}

              {micError && (
                <p className="text-[11px] text-amber-700 flex items-start gap-1.5">
                  <AlertCircle size={13} className="shrink-0 mt-0.5" />
                  <span>{micError}</span>
                </p>
              )}
            </div>

            {/* Error Banner */}
            {error && (
              <div
                role="alert"
                className="rounded-xl px-3.5 py-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2"
              >
                <AlertCircle size={15} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || isRecording || (!selectedReaction && !message.trim() && !audioBlob)}
              className="w-full py-3.5 rounded-2xl text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm transition hover:opacity-95 disabled:opacity-50"
              style={{ backgroundColor: palette.accent }}
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  {isUploadingVoice ? 'Uploading voice note...' : 'Sending your reply...'}
                </>
              ) : (
                <>
                  <Send size={15} /> Send Reply to {senderName}
                </>
              )}
            </button>

            <p className="text-[11px] text-center opacity-55 flex items-center justify-center gap-1">
              <Heart size={11} /> Only {senderName} can view your reply.
            </p>
          </form>
        )}
      </div>
    </section>
  );
};

export default RecipientResponseSection;

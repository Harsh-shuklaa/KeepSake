import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Music,
  Play,
  Pause,
  Upload,
  Trash2,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Loader2,
  VolumeX,
} from 'lucide-react';
import {
  MUSIC_TRACKS,
  MUSIC_OCCASIONS,
  MAX_CUSTOM_AUDIO_BYTES,
  EMPTY_MUSIC_SELECTION,
  formatAudioDuration,
  getMoodsForTracks,
  getMusicStorageUrl,
  getTrackById,
  normalizeMusicSelection,
  validateCustomAudioFile,
} from '../../lib/musicLibrary';
import { uploadMusicAsset } from '../../lib/supabaseClient';
import { apiRequest, getStoredToken } from '../../lib/apiClient';
import { useAuth } from '../../context/AuthContext';

const getFileAudioDuration = (file) =>
  new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const probe = new Audio();
    probe.preload = 'metadata';
    const cleanup = () => {
      URL.revokeObjectURL(objectUrl);
      probe.src = '';
    };
    probe.onloadedmetadata = () => {
      const dur = Number.isFinite(probe.duration) ? Math.round(probe.duration) : 0;
      cleanup();
      resolve(dur);
    };
    probe.onerror = () => {
      cleanup();
      resolve(0);
    };
    probe.src = objectUrl;
  });

const MusicSelector = ({
  value = null,
  onChange,
  occasionSlug = 'all',
  supportsBuiltInMusic = true,
  supportsCustomMusic = true,
  maxBytes = MAX_CUSTOM_AUDIO_BYTES,
  surpriseId = null,
  compact = false,
}) => {
  const { user } = useAuth();
  const selection = useMemo(() => normalizeMusicSelection(value), [value]);

  const [catalogTracks, setCatalogTracks] = useState(MUSIC_TRACKS);
  const [loadingCatalog, setLoadingCatalog] = useState(false);
  const [occasionFilter, setOccasionFilter] = useState(
    occasionSlug && MUSIC_OCCASIONS.some((o) => o.id === occasionSlug) ? occasionSlug : 'all'
  );
  const [moodFilter, setMoodFilter] = useState('all');

  // Single active preview audio state (never auto-plays while browsing)
  const previewAudioRef = useRef(null);
  const [previewId, setPreviewId] = useState(null); // track.id or 'custom'
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [previewError, setPreviewError] = useState('');

  // Custom upload state
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');
  const [lastFailedFile, setLastFailedFile] = useState(null);
  const fileInputRef = useRef(null);

  // Sync occasion filter when parent occasion changes
  useEffect(() => {
    if (occasionSlug && MUSIC_OCCASIONS.some((o) => o.id === occasionSlug)) {
      setOccasionFilter(occasionSlug);
      setMoodFilter('all');
    }
  }, [occasionSlug]);

  // Load metadata from backend music library (no audio files downloaded on open)
  useEffect(() => {
    if (!supportsBuiltInMusic) return;
    let active = true;
    setLoadingCatalog(true);
    apiRequest('/api/music/tracks?includeInactive=true')
      .then((res) => {
        if (!active) return;
        if (Array.isArray(res?.tracks) && res.tracks.length > 0) {
          setCatalogTracks(res.tracks);
        }
      })
      .catch(() => {
        // Keep local centralized MUSIC_TRACKS metadata fallback
      })
      .finally(() => {
        if (active) setLoadingCatalog(false);
      });
    return () => {
      active = false;
    };
  }, [supportsBuiltInMusic]);

  // Stop any playing preview on unmount
  useEffect(() => {
    return () => {
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
        previewAudioRef.current.removeAttribute('src');
        previewAudioRef.current.load();
      }
    };
  }, []);

  const stopPreview = () => {
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
    }
    setPreviewPlaying(false);
    setPreviewId(null);
  };

  const togglePreview = (id, url, isAvailable = true) => {
    setPreviewError('');
    const audio = previewAudioRef.current;
    if (!audio) return;

    if (previewPlaying && previewId === id) {
      stopPreview();
      return;
    }

    if (!isAvailable || !url) {
      stopPreview();
      setPreviewError('This track is not yet available in Supabase Storage. Upload a licensed MP3 or use Custom MP3 Upload.');
      return;
    }

    // Stop previous track and switch cleanly
    audio.pause();
    audio.src = url;
    audio.load();
    setPreviewId(id);
    audio
      .play()
      .then(() => setPreviewPlaying(true))
      .catch(() => {
        setPreviewPlaying(false);
        setPreviewId(null);
        setPreviewError('Audio preview unavailable. The file may be missing, inaccessible, or blocked by your browser.');
      });
  };

  const filteredTracks = useMemo(() => {
    return catalogTracks.filter((t) => {
      if (occasionFilter !== 'all' && t.occasion !== occasionFilter) return false;
      if (moodFilter !== 'all' && t.mood !== moodFilter) return false;
      return true;
    });
  }, [catalogTracks, occasionFilter, moodFilter]);

  const availableMoods = useMemo(() => {
    const byOcc = occasionFilter === 'all'
      ? catalogTracks
      : catalogTracks.filter((t) => t.occasion === occasionFilter);
    return getMoodsForTracks(byOcc);
  }, [catalogTracks, occasionFilter]);

  const handleSelectTrack = (track) => {
    stopPreview();
    setPreviewError('');
    onChange?.({
      source: 'builtin',
      trackId: track.id,
      storagePath: track.storagePath,
      fileName: '',
      durationSec: track.durationSec || 0,
      enabled: true,
    });
  };

  const handleRemoveMusic = () => {
    stopPreview();
    setPreviewError('');
    setUploadError('');
    onChange?.({ ...EMPTY_MUSIC_SELECTION });
  };

  const performUpload = async (file) => {
    setUploadError('');
    setLastFailedFile(null);

    const validation = validateCustomAudioFile(file, maxBytes);
    if (!validation.valid) {
      setUploadError(validation.error);
      return;
    }

    stopPreview();
    setUploading(true);
    setUploadProgress(0);

    try {
      const durationSec = await getFileAudioDuration(file);
      const token = getStoredToken();
      const uploaded = await uploadMusicAsset(file, {
        ownerId: user?.id || null,
        accessToken: token || null,
        maxBytes,
        onProgress: (pct) => setUploadProgress(pct),
      });

      // Best-effort asset metadata registration (enforces backend rules & enables orphan cleanup)
      apiRequest('/api/storage/register-asset', {
        method: 'POST',
        auth: Boolean(token),
        body: {
          bucket: 'music-assets',
          objectPath: uploaded.objectPath,
          mimeType: uploaded.mimeType,
          sizeBytes: uploaded.sizeBytes,
          surpriseId: surpriseId || null,
        },
      }).catch(() => {});

      onChange?.({
        source: 'custom',
        trackId: '',
        storagePath: uploaded.objectPath,
        fileName: uploaded.fileName,
        durationSec,
        enabled: true,
      });
    } catch (err) {
      setUploadError(err?.message || 'Failed to upload custom MP3. Please retry.');
      setLastFailedFile(file);
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) performUpload(file);
    e.target.value = '';
  };

  const selectedTrack = selection.source === 'builtin'
    ? getTrackById(selection.trackId, catalogTracks)
    : null;
  const customPreviewUrl = selection.source === 'custom'
    ? getMusicStorageUrl(selection.storagePath)
    : '';

  const maxMb = Math.round((maxBytes / (1024 * 1024)) * 10) / 10;

  if (!supportsBuiltInMusic && !supportsCustomMusic) {
    return null;
  }

  return (
    <div className={compact ? 'space-y-3' : 'space-y-4'}>
      <audio
        ref={previewAudioRef}
        preload="none"
        onEnded={() => {
          setPreviewPlaying(false);
          setPreviewId(null);
        }}
        onError={() => {
          setPreviewPlaying(false);
          setPreviewId(null);
          setPreviewError('Could not load this audio file. It may be unavailable or deleted.');
        }}
      />

      {/* Current Selection Summary */}
      <div className="p-3.5 rounded-xl border border-borderWarm bg-canvas/60 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-white border border-borderWarm flex items-center justify-center shrink-0 text-roseAccent">
            {selection.enabled ? <Music size={16} /> : <VolumeX size={16} className="text-mutedInk" />}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-charcoal truncate">
              {!selection.enabled
                ? 'No Background Music Selected'
                : selection.source === 'custom'
                ? selection.fileName || 'Custom Uploaded MP3'
                : selectedTrack?.name || selection.trackId}
            </p>
            <p className="text-[11px] text-mutedInk truncate">
              {!selection.enabled
                ? 'Choose a track below or upload your own MP3'
                : selection.source === 'custom'
                ? `Custom MP3${selection.durationSec > 0 ? ` · ${formatAudioDuration(selection.durationSec)}` : ''}`
                : `${selectedTrack?.mood || 'Built-in'}${selectedTrack?.durationSec > 0 ? ` · ${formatAudioDuration(selectedTrack.durationSec)}` : ''}`}
            </p>
          </div>
        </div>
        {selection.enabled && (
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (selection.source === 'custom') {
                  togglePreview('custom', customPreviewUrl, Boolean(customPreviewUrl));
                } else if (selectedTrack) {
                  togglePreview(
                    selectedTrack.id,
                    getMusicStorageUrl(selectedTrack.storagePath),
                    Boolean(selectedTrack.isActive)
                  );
                }
              }}
              className="p-2 rounded-lg bg-white border border-borderWarm text-charcoal hover:bg-stone-50"
              aria-label={previewPlaying && (previewId === 'custom' || previewId === selectedTrack?.id) ? 'Pause selected music' : 'Preview selected music'}
            >
              {previewPlaying && (previewId === 'custom' || previewId === selectedTrack?.id) ? (
                <Pause size={13} />
              ) : (
                <Play size={13} />
              )}
            </button>
            <button
              type="button"
              onClick={handleRemoveMusic}
              className="p-2 rounded-lg bg-white border border-borderWarm text-mutedInk hover:text-rose-600 hover:border-rose-200"
              aria-label="Remove selected music"
            >
              <Trash2 size={13} />
            </button>
          </div>
        )}
      </div>

      {previewError && (
        <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] flex items-start gap-2">
          <AlertCircle size={14} className="shrink-0 mt-0.5" />
          <span>{previewError}</span>
        </div>
      )}

      {/* Custom MP3 Upload */}
      {supportsCustomMusic && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-charcoal">Upload Custom MP3</p>
            <span className="text-[10px] text-mutedInk">MP3 only · Max {maxMb}MB</span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".mp3,audio/mpeg"
            disabled={uploading}
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 min-w-[180px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-borderWarm bg-white hover:border-charcoal text-xs font-semibold text-charcoal transition disabled:opacity-60"
            >
              {uploading ? (
                <>
                  <Loader2 size={14} className="animate-spin text-roseAccent" />
                  <span>Uploading MP3... {uploadProgress}%</span>
                </>
              ) : selection.source === 'custom' ? (
                <>
                  <RefreshCw size={14} className="text-roseAccent" />
                  <span>Replace Custom MP3</span>
                </>
              ) : (
                <>
                  <Upload size={14} className="text-roseAccent" />
                  <span>Choose MP3 File</span>
                </>
              )}
            </button>

            {selection.source === 'custom' && !uploading && (
              <button
                type="button"
                onClick={handleRemoveMusic}
                className="px-3 py-2.5 rounded-xl border border-borderWarm bg-white text-xs font-semibold text-rose-600 hover:bg-rose-50"
              >
                Remove
              </button>
            )}
          </div>

          {uploading && (
            <div className="w-full h-1.5 rounded-full bg-stone-200 overflow-hidden">
              <div
                className="h-full bg-roseAccent transition-all duration-150"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          )}

          {uploadError && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5">
                <AlertCircle size={13} className="shrink-0" />
                {uploadError}
              </span>
              {lastFailedFile && (
                <button
                  type="button"
                  onClick={() => performUpload(lastFailedFile)}
                  className="px-2 py-1 rounded-md bg-white border border-rose-200 font-semibold hover:bg-rose-100 shrink-0"
                >
                  Retry
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Built-in Music Library */}
      {supportsBuiltInMusic && (
        <div className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-charcoal">Built-in Music Library</p>
            {loadingCatalog && <span className="text-[10px] text-mutedInk">Loading library...</span>}
          </div>

          {!loadingCatalog && catalogTracks.every((t) => !t.isActive) && (
            <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200/80 text-[11px] text-amber-900 leading-relaxed">
              <strong>Heads up:</strong> Our built-in licensed soundtrack library is being updated right now. Upload your own <strong>.mp3 file above</strong> to guarantee music plays in your published gift.
            </div>
          )}

          {/* Occasion Filter */}
          <div className="flex flex-wrap gap-1.5">
            {MUSIC_OCCASIONS.map((occ) => (
              <button
                key={occ.id}
                type="button"
                onClick={() => {
                  setOccasionFilter(occ.id);
                  setMoodFilter('all');
                }}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
                  occasionFilter === occ.id
                    ? 'bg-charcoal text-white border-charcoal'
                    : 'bg-white text-mutedInk border-borderWarm hover:border-charcoal hover:text-charcoal'
                }`}
              >
                {occ.label}
              </button>
            ))}
          </div>

          {/* Mood Filter */}
          {availableMoods.length > 1 && (
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setMoodFilter('all')}
                className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border ${
                  moodFilter === 'all'
                    ? 'border-roseAccent bg-roseSoft/50 text-charcoal'
                    : 'border-borderWarm bg-white text-mutedInk'
                }`}
              >
                All Moods
              </button>
              {availableMoods.map((mood) => (
                <button
                  key={mood}
                  type="button"
                  onClick={() => setMoodFilter(mood)}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border ${
                    moodFilter === mood
                      ? 'border-roseAccent bg-roseSoft/50 text-charcoal'
                      : 'border-borderWarm bg-white text-mutedInk'
                  }`}
                >
                  {mood}
                </button>
              ))}
            </div>
          )}

          {/* Track List */}
          <div className="space-y-1.5 max-h-64 overflow-y-auto pr-0.5">
            {filteredTracks.length === 0 ? (
              <p className="text-xs text-mutedInk py-3 text-center">
                No tracks match this filter.
              </p>
            ) : (
              filteredTracks.map((track) => {
                const isSelected = selection.source === 'builtin' && selection.trackId === track.id;
                const isThisPlaying = previewPlaying && previewId === track.id;
                const trackUrl = getMusicStorageUrl(track.storagePath);
                const durationText = track.durationSec > 0
                  ? formatAudioDuration(track.durationSec)
                  : track.isActive
                  ? 'Ready'
                  : 'Pending upload';

                return (
                  <div
                    key={track.id}
                    className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 transition ${
                      isSelected
                        ? 'border-charcoal bg-canvas'
                        : 'border-borderWarm bg-white hover:border-stone-300'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectTrack(track)}
                      className="flex-1 text-left min-w-0"
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold text-charcoal truncate">{track.name}</span>
                        {isSelected && <CheckCircle2 size={13} className="text-roseAccent shrink-0" />}
                      </div>
                      <p className="text-[10px] text-mutedInk truncate">
                        {track.mood} · {durationText}
                        {track.attribution ? ` · ${track.attribution}` : ''}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => togglePreview(track.id, trackUrl, Boolean(track.isActive))}
                      className={`p-2 rounded-lg border shrink-0 transition ${
                        track.isActive
                          ? 'bg-white border-borderWarm text-charcoal hover:bg-stone-50'
                          : 'bg-stone-50 border-stone-200 text-mutedInk'
                      }`}
                      aria-label={isThisPlaying ? `Pause ${track.name}` : `Preview ${track.name}`}
                      title={track.isActive ? 'Preview track' : 'Audio file pending upload to Supabase Storage'}
                    >
                      {isThisPlaying ? <Pause size={13} /> : <Play size={13} />}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MusicSelector;

const rawUrl = import.meta.env?.VITE_SUPABASE_URL?.trim() || '';
let SUPABASE_ORIGIN = '';
try {
  SUPABASE_ORIGIN = rawUrl ? new URL(rawUrl).origin : '';
} catch {
  SUPABASE_ORIGIN = rawUrl.replace(/\/$/, '');
}

export const MUSIC_BUCKET = 'music-assets';
export const MAX_CUSTOM_AUDIO_BYTES = 10 * 1024 * 1024; // 10 MB configurable limit
export const ALLOWED_AUDIO_MIME_TYPES = ['audio/mpeg', 'audio/mp3'];
export const ALLOWED_AUDIO_EXTENSIONS = ['.mp3'];

export const MUSIC_OCCASIONS = [
  { id: 'all', label: 'All Occasions' },
  { id: 'birthday', label: 'Birthday' },
  { id: 'anniversary', label: 'Anniversary' },
  { id: 'best-friend', label: 'Best Friend' },
  { id: 'valentines-day', label: "Valentine's Day" },
  { id: 'apology', label: 'Apology' },
];

/**
 * Centralized built-in music library metadata.
 * Mirrors backend/src/data/musicLibrary.js & public.music_tracks.
 *
 * Audio files MUST be hosted inside our own Supabase Storage bucket (`music-assets`)
 * using stable `storagePath` keys. Never use SoundHelix or external demo URLs.
 * Only original or properly licensed royalty-free tracks with documented
 * commercial-use permission should be uploaded and activated.
 */
export const MUSIC_TRACKS = [
  // Birthday
  {
    id: 'bday-happy-celebration',
    name: 'Happy Celebration',
    occasion: 'birthday',
    mood: 'Happy Celebration',
    storagePath: 'library/birthday/happy-celebration.mp3',
    durationSec: 0,
    durationLabel: 'Upload required',
    icon: 'party',
    license: 'Pending licensed audio asset upload',
    attribution: '',
    isActive: false,
  },
  {
    id: 'bday-fun-instrumental',
    name: 'Fun Instrumental',
    occasion: 'birthday',
    mood: 'Fun Instrumental',
    storagePath: 'library/birthday/fun-instrumental.mp3',
    durationSec: 0,
    durationLabel: 'Upload required',
    icon: 'sparkles',
    license: 'Pending licensed audio asset upload',
    attribution: '',
    isActive: false,
  },
  {
    id: 'bday-emotional-memories',
    name: 'Emotional Memories',
    occasion: 'birthday',
    mood: 'Emotional Memories',
    storagePath: 'library/birthday/emotional-memories.mp3',
    durationSec: 0,
    durationLabel: 'Upload required',
    icon: 'heart',
    license: 'Pending licensed audio asset upload',
    attribution: '',
    isActive: false,
  },

  // Anniversary
  {
    id: 'anniv-romantic-instrumental',
    name: 'Romantic Instrumental',
    occasion: 'anniversary',
    mood: 'Romantic Instrumental',
    storagePath: 'library/anniversary/romantic-instrumental.mp3',
    durationSec: 0,
    durationLabel: 'Upload required',
    icon: 'heart',
    license: 'Pending licensed audio asset upload',
    attribution: '',
    isActive: false,
  },
  {
    id: 'anniv-soft-piano',
    name: 'Soft Piano',
    occasion: 'anniversary',
    mood: 'Soft Piano',
    storagePath: 'library/anniversary/soft-piano.mp3',
    durationSec: 0,
    durationLabel: 'Upload required',
    icon: 'piano',
    license: 'Pending licensed audio asset upload',
    attribution: '',
    isActive: false,
  },
  {
    id: 'anniv-emotional-love',
    name: 'Emotional Love',
    occasion: 'anniversary',
    mood: 'Emotional Love',
    storagePath: 'library/anniversary/emotional-love.mp3',
    durationSec: 0,
    durationLabel: 'Upload required',
    icon: 'heart',
    license: 'Pending licensed audio asset upload',
    attribution: '',
    isActive: false,
  },

  // Best Friend
  {
    id: 'bff-happy',
    name: 'Happy Vibes',
    occasion: 'best-friend',
    mood: 'Happy',
    storagePath: 'library/best-friend/happy.mp3',
    durationSec: 0,
    durationLabel: 'Upload required',
    icon: 'smile',
    license: 'Pending licensed audio asset upload',
    attribution: '',
    isActive: false,
  },
  {
    id: 'bff-fun',
    name: 'Fun Times',
    occasion: 'best-friend',
    mood: 'Fun',
    storagePath: 'library/best-friend/fun.mp3',
    durationSec: 0,
    durationLabel: 'Upload required',
    icon: 'sparkles',
    license: 'Pending licensed audio asset upload',
    attribution: '',
    isActive: false,
  },
  {
    id: 'bff-nostalgic',
    name: 'Nostalgic Days',
    occasion: 'best-friend',
    mood: 'Nostalgic',
    storagePath: 'library/best-friend/nostalgic.mp3',
    durationSec: 0,
    durationLabel: 'Upload required',
    icon: 'clock',
    license: 'Pending licensed audio asset upload',
    attribution: '',
    isActive: false,
  },

  // Valentine's Day
  {
    id: 'val-romantic',
    name: 'Romantic Evening',
    occasion: 'valentines-day',
    mood: 'Romantic',
    storagePath: 'library/valentines-day/romantic.mp3',
    durationSec: 0,
    durationLabel: 'Upload required',
    icon: 'heart',
    license: 'Pending licensed audio asset upload',
    attribution: '',
    isActive: false,
  },
  {
    id: 'val-dreamy',
    name: 'Dreamy Atmosphere',
    occasion: 'valentines-day',
    mood: 'Dreamy',
    storagePath: 'library/valentines-day/dreamy.mp3',
    durationSec: 0,
    durationLabel: 'Upload required',
    icon: 'moon',
    license: 'Pending licensed audio asset upload',
    attribution: '',
    isActive: false,
  },
  {
    id: 'val-soft-piano',
    name: 'Soft Piano Love',
    occasion: 'valentines-day',
    mood: 'Soft Piano',
    storagePath: 'library/valentines-day/soft-piano.mp3',
    durationSec: 0,
    durationLabel: 'Upload required',
    icon: 'piano',
    license: 'Pending licensed audio asset upload',
    attribution: '',
    isActive: false,
  },

  // Apology
  {
    id: 'apol-emotional',
    name: 'Emotional Reflection',
    occasion: 'apology',
    mood: 'Emotional',
    storagePath: 'library/apology/emotional.mp3',
    durationSec: 0,
    durationLabel: 'Upload required',
    icon: 'feather',
    license: 'Pending licensed audio asset upload',
    attribution: '',
    isActive: false,
  },
  {
    id: 'apol-calm',
    name: 'Calm Horizon',
    occasion: 'apology',
    mood: 'Calm',
    storagePath: 'library/apology/calm.mp3',
    durationSec: 0,
    durationLabel: 'Upload required',
    icon: 'wind',
    license: 'Pending licensed audio asset upload',
    attribution: '',
    isActive: false,
  },
  {
    id: 'apol-gentle-piano',
    name: 'Gentle Piano',
    occasion: 'apology',
    mood: 'Gentle Piano',
    storagePath: 'library/apology/gentle-piano.mp3',
    durationSec: 0,
    durationLabel: 'Upload required',
    icon: 'piano',
    license: 'Pending licensed audio asset upload',
    attribution: '',
    isActive: false,
  },
];

export const EMPTY_MUSIC_SELECTION = {
  source: 'none', // 'none' | 'builtin' | 'custom'
  trackId: '',
  storagePath: '',
  fileName: '',
  durationSec: 0,
  enabled: false,
};

export function formatAudioDuration(seconds) {
  const sec = Number(seconds);
  if (!Number.isFinite(sec) || sec <= 0) return '';
  const mins = Math.floor(sec / 60);
  const rem = Math.floor(sec % 60);
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

export function isBlockedDemoUrl(url) {
  if (!url || typeof url !== 'string') return false;
  return /soundhelix\.com/i.test(url);
}

/**
 * Generates a public Supabase Storage URL from a stable storage path.
 * Never persists signed/temporary URLs.
 */
export function getMusicStorageUrl(storagePath) {
  if (!storagePath || typeof storagePath !== 'string') return '';
  const cleaned = storagePath.trim().replace(/^\/+/, '');
  if (!cleaned || cleaned.includes('..')) return '';
  if (/^https?:\/\//i.test(cleaned)) {
    return isBlockedDemoUrl(cleaned) ? '' : cleaned;
  }
  if (!SUPABASE_ORIGIN) return '';
  return `${SUPABASE_ORIGIN}/storage/v1/object/public/${MUSIC_BUCKET}/${cleaned}`;
}

export function getTrackById(trackId, tracks = MUSIC_TRACKS) {
  if (!trackId) return null;
  const list = Array.isArray(tracks) && tracks.length > 0 ? tracks : MUSIC_TRACKS;
  return list.find((t) => t.id === trackId) || MUSIC_TRACKS.find((t) => t.id === trackId) || null;
}

export function getTracksByOccasion(occasionSlug, tracks = MUSIC_TRACKS) {
  const list = Array.isArray(tracks) ? tracks : MUSIC_TRACKS;
  if (!occasionSlug || occasionSlug === 'all') return list;
  return list.filter((t) => t.occasion === occasionSlug);
}

export function getMoodsForTracks(tracks = MUSIC_TRACKS) {
  const set = new Set();
  for (const t of tracks) {
    if (t.mood) set.add(t.mood);
  }
  return Array.from(set);
}

/**
 * Validates a user-selected custom MP3 file by BOTH extension and MIME type, plus max size.
 */
export function validateCustomAudioFile(file, maxBytes = MAX_CUSTOM_AUDIO_BYTES) {
  if (!file) {
    return { valid: false, error: 'Please select an MP3 audio file.' };
  }
  const name = String(file.name || '').toLowerCase();
  const hasValidExt = ALLOWED_AUDIO_EXTENSIONS.some((ext) => name.endsWith(ext));
  const mime = String(file.type || '').toLowerCase();
  const hasValidMime = ALLOWED_AUDIO_MIME_TYPES.includes(mime);

  if (!hasValidExt || !hasValidMime) {
    return {
      valid: false,
      error: 'Only valid MP3 files (.mp3, audio/mpeg) are allowed.',
    };
  }
  if (!file.size || file.size <= 0) {
    return { valid: false, error: 'The selected audio file is empty.' };
  }
  if (file.size > maxBytes) {
    const mb = Math.round((maxBytes / (1024 * 1024)) * 10) / 10;
    return {
      valid: false,
      error: `Audio file must be ${mb}MB or smaller.`,
    };
  }
  return { valid: true, error: '' };
}

/**
 * Normalizes any legacy or new music selection shape into a canonical selection object.
 */
export function normalizeMusicSelection(input = {}) {
  if (!input) return { ...EMPTY_MUSIC_SELECTION };

  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed || isBlockedDemoUrl(trimmed)) return { ...EMPTY_MUSIC_SELECTION };
    const track = getTrackById(trimmed);
    if (track) {
      return {
        source: 'builtin',
        trackId: track.id,
        storagePath: track.storagePath,
        fileName: '',
        durationSec: track.durationSec || 0,
        enabled: true,
      };
    }
    if (!/^https?:\/\//i.test(trimmed)) {
      return {
        source: 'custom',
        trackId: '',
        storagePath: trimmed,
        fileName: trimmed.split('/').pop() || 'Custom Audio',
        durationSec: 0,
        enabled: true,
      };
    }
    return { ...EMPTY_MUSIC_SELECTION };
  }

  const source = input.musicSource || input.source || '';
  const trackId = input.musicTrackId || input.trackId || '';
  const storagePath = input.musicStoragePath || input.storagePath || '';
  const fileName = input.musicFileName || input.fileName || '';
  const durationSec = Number(input.musicDurationSec ?? input.durationSec ?? 0) || 0;
  const enabled = Boolean(input.musicEnabled ?? input.enabled ?? (source === 'builtin' || source === 'custom'));

  if (!enabled || source === 'none') {
    return { ...EMPTY_MUSIC_SELECTION };
  }

  if (source === 'custom' && storagePath && !isBlockedDemoUrl(storagePath)) {
    return {
      source: 'custom',
      trackId: '',
      storagePath,
      fileName: fileName || storagePath.split('/').pop() || 'Custom MP3',
      durationSec,
      enabled: true,
    };
  }

  if (source === 'builtin' || (!source && trackId)) {
    const track = getTrackById(trackId);
    if (track) {
      return {
        source: 'builtin',
        trackId: track.id,
        storagePath: track.storagePath,
        fileName: '',
        durationSec: track.durationSec || durationSec,
        enabled: true,
      };
    }
  }

  if (storagePath && !isBlockedDemoUrl(storagePath)) {
    return {
      source: 'custom',
      trackId: '',
      storagePath,
      fileName: fileName || storagePath.split('/').pop() || 'Custom MP3',
      durationSec,
      enabled: true,
    };
  }

  return { ...EMPTY_MUSIC_SELECTION };
}

/**
 * Resolves the playable audio details from a surprise config, props, or selection object.
 * Guarantees no SoundHelix or blocked demo URLs are ever returned.
 */
export function resolveMusicSelection(input = {}, catalogTracks = MUSIC_TRACKS) {
  const cfg = input?.config || input || {};
  const source = cfg.musicSource || input?.musicSource || input?.source || '';
  const trackId = cfg.musicTrackId || input?.musicTrackId || input?.trackId || '';
  const storagePath = cfg.musicStoragePath || input?.musicStoragePath || input?.storagePath || '';
  const fileName = cfg.musicFileName || input?.musicFileName || input?.fileName || '';
  const explicitUrl = input?.musicUrl || cfg.musicUrl || cfg.content?.musicUrl || cfg.templateContent?.musicUrl || '';
  const musicEnabled = cfg.musicEnabled ?? input?.musicEnabled ?? input?.enabled;

  // Explicitly disabled
  if (musicEnabled === false || source === 'none') {
    return {
      enabled: false,
      source: 'none',
      trackId: '',
      storagePath: '',
      url: '',
      title: '',
      durationLabel: '',
      attribution: '',
      isAvailable: false,
    };
  }

  // 1. Custom uploaded storage path (preferred stable reference)
  if (source === 'custom' && storagePath && !isBlockedDemoUrl(storagePath)) {
    const url = getMusicStorageUrl(storagePath);
    const dur = Number(cfg.musicDurationSec ?? input?.musicDurationSec ?? input?.durationSec ?? 0);
    return {
      enabled: Boolean(url),
      source: 'custom',
      trackId: '',
      storagePath,
      url,
      title: fileName || storagePath.split('/').pop() || 'Custom Track',
      durationLabel: formatAudioDuration(dur),
      attribution: '',
      isAvailable: Boolean(url),
    };
  }

  // 2. Built-in track from centralized library
  if ((source === 'builtin' || !source) && trackId) {
    const track = getTrackById(trackId, catalogTracks);
    if (track) {
      const url = track.storagePath ? getMusicStorageUrl(track.storagePath) : '';
      return {
        enabled: true,
        source: 'builtin',
        trackId: track.id,
        storagePath: track.storagePath,
        url,
        title: track.name,
        durationLabel: track.durationSec > 0 ? formatAudioDuration(track.durationSec) : track.durationLabel,
        attribution: track.attribution || '',
        isAvailable: Boolean(track.isActive && url),
      };
    }
  }

  // 3. Explicit safe URL (never SoundHelix)
  if (explicitUrl && typeof explicitUrl === 'string' && !isBlockedDemoUrl(explicitUrl)) {
    // If it's a relative storage path, resolve it via Supabase Storage
    if (!/^https?:\/\//i.test(explicitUrl)) {
      const resolvedTrack = getTrackById(explicitUrl, catalogTracks);
      if (resolvedTrack) {
        const url = getMusicStorageUrl(resolvedTrack.storagePath);
        return {
          enabled: true,
          source: 'builtin',
          trackId: resolvedTrack.id,
          storagePath: resolvedTrack.storagePath,
          url,
          title: resolvedTrack.name,
          durationLabel: resolvedTrack.durationSec > 0 ? formatAudioDuration(resolvedTrack.durationSec) : resolvedTrack.durationLabel,
          attribution: resolvedTrack.attribution || '',
          isAvailable: Boolean(resolvedTrack.isActive && url),
        };
      }
      const url = getMusicStorageUrl(explicitUrl);
      return {
        enabled: Boolean(url),
        source: 'custom',
        trackId: '',
        storagePath: explicitUrl,
        url,
        title: fileName || 'Custom Track',
        durationLabel: '',
        attribution: '',
        isAvailable: Boolean(url),
      };
    }

    return {
      enabled: true,
      source: 'custom',
      trackId: '',
      storagePath: '',
      url: explicitUrl,
      title: fileName || 'Background Music',
      durationLabel: '',
      attribution: '',
      isAvailable: true,
    };
  }

  return {
    enabled: false,
    source: 'none',
    trackId: '',
    storagePath: '',
    url: '',
    title: '',
    durationLabel: '',
    attribution: '',
    isAvailable: false,
  };
}

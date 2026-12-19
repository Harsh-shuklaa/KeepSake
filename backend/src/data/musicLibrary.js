export const MUSIC_BUCKET = 'music-assets';
export const MAX_CUSTOM_AUDIO_BYTES = 10 * 1024 * 1024; // 10 MB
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

export const MUSIC_MOODS = [
  'Happy Celebration',
  'Fun Instrumental',
  'Emotional Memories',
  'Romantic Instrumental',
  'Soft Piano',
  'Emotional Love',
  'Happy',
  'Fun',
  'Nostalgic',
  'Romantic',
  'Dreamy',
  'Emotional',
  'Calm',
  'Gentle Piano',
];

/**
 * Centralized built-in music catalog metadata.
 *
 * IMPORTANT:
 * - Audio files MUST be hosted inside our own Supabase Storage bucket (`music-assets`)
 *   at the stable `storagePath` defined below.
 * - Do NOT put external third-party URLs (like SoundHelix) or fake audio here.
 * - Only upload original compositions or properly licensed royalty-free tracks
 *   with documented commercial-use permission.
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
    sortOrder: 1,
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
    sortOrder: 2,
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
    sortOrder: 3,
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
    sortOrder: 4,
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
    sortOrder: 5,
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
    sortOrder: 6,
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
    sortOrder: 7,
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
    sortOrder: 8,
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
    sortOrder: 9,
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
    sortOrder: 10,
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
    sortOrder: 11,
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
    sortOrder: 12,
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
    sortOrder: 13,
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
    sortOrder: 14,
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
    sortOrder: 15,
  },
];

export const getMusicTrackById = (id) => MUSIC_TRACKS.find((t) => t.id === id) || null;

export const filterMusicTracks = ({ occasion = null, mood = null, includeInactive = false } = {}) => {
  return MUSIC_TRACKS.filter((t) => {
    if (!includeInactive && !t.isActive) return false;
    if (occasion && occasion !== 'all' && t.occasion !== occasion) return false;
    if (mood && mood !== 'all' && t.mood.toLowerCase() !== mood.toLowerCase()) return false;
    return true;
  });
};

export const isBlockedDemoAudioUrl = (url) => {
  if (!url || typeof url !== 'string') return false;
  return /soundhelix\.com/i.test(url);
};

export const isValidCustomAudioPath = (objectPath) => {
  if (!objectPath || typeof objectPath !== 'string') return false;
  const trimmed = objectPath.trim();
  if (trimmed.includes('..') || trimmed.startsWith('/') || /^https?:\/\//i.test(trimmed)) return false;
  return /^(custom\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9._-]+\.mp3|library\/[a-z0-9-]+\/[a-z0-9-]+\.mp3)$/i.test(trimmed);
};

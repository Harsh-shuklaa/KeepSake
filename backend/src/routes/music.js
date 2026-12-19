import {
  MUSIC_BUCKET,
  MAX_CUSTOM_AUDIO_BYTES,
  MUSIC_OCCASIONS,
  MUSIC_TRACKS,
  filterMusicTracks,
  getMusicTrackById,
} from '../data/musicLibrary.js';
import { supaRest } from '../lib/supabaseAdmin.js';

const mapDbTrack = (row) => ({
  id: row.id,
  name: row.name,
  occasion: row.occasion,
  mood: row.mood,
  storagePath: row.storage_path,
  durationSec: Number(row.duration_sec || 0),
  icon: row.icon || 'music',
  license: row.license_info || '',
  attribution: row.attribution || '',
  isActive: Boolean(row.is_active),
  sortOrder: Number(row.sort_order || 0),
});

export async function handleMusicRoutes(req, res, url, query, send) {
  if (req.method === 'GET' && url === '/api/music/tracks') {
    const occasion = query.get('occasion') || 'all';
    const mood = query.get('mood') || 'all';
    const includeInactive = query.get('includeInactive') === 'true';

    let tracks = null;
    try {
      const filters = [];
      if (!includeInactive) filters.push('is_active=eq.true');
      if (occasion && occasion !== 'all') filters.push(`occasion=eq.${encodeURIComponent(occasion)}`);
      if (mood && mood !== 'all') filters.push(`mood=eq.${encodeURIComponent(mood)}`);
      const qs = filters.length ? `?${filters.join('&')}&order=sort_order.asc&select=*` : '?order=sort_order.asc&select=*';
      const rows = await supaRest(`music_tracks${qs}`);
      if (Array.isArray(rows) && rows.length > 0) {
        tracks = rows.map(mapDbTrack);
      }
    } catch {
      // Fallback to centralized static catalog if migration 010 is not applied yet
    }

    if (!tracks) {
      tracks = filterMusicTracks({ occasion, mood, includeInactive });
    }

    return send(200, {
      bucket: MUSIC_BUCKET,
      maxCustomAudioBytes: MAX_CUSTOM_AUDIO_BYTES,
      occasions: MUSIC_OCCASIONS,
      tracks,
      catalogCount: MUSIC_TRACKS.length,
    });
  }

  if (req.method === 'GET' && /^\/api\/music\/tracks\/[^/]+$/.test(url)) {
    const id = decodeURIComponent(url.split('/').pop());
    try {
      const rows = await supaRest(`music_tracks?id=eq.${encodeURIComponent(id)}&select=*`);
      if (rows?.[0]) {
        return send(200, { track: mapDbTrack(rows[0]) });
      }
    } catch {
      // Fallback to static catalog
    }
    const track = getMusicTrackById(id);
    if (!track) {
      return send(404, { error: 'Track not found', code: 'NOT_FOUND' });
    }
    return send(200, { track });
  }

  return false;
}

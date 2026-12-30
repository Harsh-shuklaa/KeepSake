import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Heart } from 'lucide-react';
import { ORIGINAL_ART_PHOTOS } from '../../../lib/aestheticTemplates';

export const resolveBirthdayPhotos = (photos) => {
  if (Array.isArray(photos) && photos.length > 0) {
    const normalized = photos
      .map((p) => {
        if (typeof p === 'string') return { src: p, url: p, caption: '' };
        const src = p?.src || p?.url || '';
        return { ...p, src, url: src };
      })
      .filter((p) => Boolean(p?.src));
    if (normalized.length > 0) return normalized;
  }
  return ORIGINAL_ART_PHOTOS;
};

/**
 * Preserves the exact slot count (default 6) for Pinterest-style moodboard layouts.
 * Uploaded user photos fill slots in order; untouched slots keep sample art frames
 * so the asymmetric collage never collapses while customizing.
 * In published mode with at least one photo, only uploaded photos are shown if
 * `keepPlaceholders` is false.
 */
export const resolveBirthdayMoodboardSlots = (
  photos,
  minSlots = 6,
  keepPlaceholders = true,
  samplePhotos = null
) => {
  const pool =
    Array.isArray(samplePhotos) && samplePhotos.length > 0
      ? samplePhotos
      : ORIGINAL_ART_PHOTOS;

  const rawList = Array.isArray(photos) ? photos : [];

  const normalizeSlot = (p, idx) => {
    if (!p) return null;
    if (typeof p === 'string') {
      return p ? { src: p, url: p, caption: '', isSample: false, slotIndex: idx } : null;
    }
    const src = p?.src || p?.url || '';
    return src ? { ...p, src, url: src, isSample: false, slotIndex: idx } : null;
  };

  // Preserve exact sparse slot indices so uploading/replacing slot #N never shifts into slot #0
  const maxLen = Math.max(minSlots, rawList.length);
  const sparse = Array.from({ length: maxLen }, (_, idx) => normalizeSlot(rawList[idx], idx));
  const uploadedCount = sparse.filter(Boolean).length;

  if (uploadedCount === 0) {
    return Array.from({ length: minSlots }, (_, idx) => {
      const p = pool[idx % pool.length];
      return {
        ...p,
        id: `${p.id || 'sample'}-slot-${idx}`,
        url: p.src,
        isSample: true,
        slotIndex: idx,
      };
    });
  }

  if (!keepPlaceholders && uploadedCount >= minSlots) {
    return sparse.filter(Boolean);
  }

  const slotCount = keepPlaceholders ? Math.max(minSlots, rawList.length) : maxLen;
  const resolved = [];
  for (let i = 0; i < slotCount; i++) {
    const existing = sparse[i];
    if (existing) {
      resolved.push(existing);
    } else if (keepPlaceholders || i < minSlots) {
      const fallback = pool[i % pool.length];
      resolved.push({
        ...fallback,
        id: `${fallback.id || 'sample'}-slot-${i}`,
        url: fallback.src,
        caption: fallback.caption || `Add photo #${i + 1}`,
        isSample: true,
        slotIndex: i,
      });
    }
  }
  return resolved;
};

export const WashiTape = ({ className = '', colorClass = 'bg-rose-200/80' }) => (
  <div
    className={`h-4 w-16 ${colorClass} backdrop-blur-[1px] shadow-sm pointer-events-none select-none ${className}`}
    style={{ clipPath: 'polygon(4% 0%, 96% 2%, 100% 98%, 0% 95%)' }}
  />
);

export const DoodleStar = ({ className = '' }) => (
  <svg viewBox="0 0 32 32" className={`w-6 h-6 pointer-events-none ${className}`} fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M16 3 L18.8 12.2 L28 15 L18.8 17.8 L16 27 L13.2 17.8 L4 15 L13.2 12.2 Z" strokeLinejoin="round" />
  </svg>
);

export const StickerHeart = ({ className = '' }) => (
  <div className={`inline-flex items-center justify-center w-8 h-8 rounded-full bg-white shadow-md border border-rose-200 text-rose-500 pointer-events-none ${className}`}>
    <Heart size={14} className="fill-rose-400" />
  </div>
);

export const PhotoLightbox = ({ photos, activeIdx, onClose, onSelect }) => {
  if (activeIdx === null || !photos?.[activeIdx]) return null;
  const current = photos[activeIdx];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-white/10 text-white hover:bg-white/20"
          aria-label="Close photo"
        >
          <X size={20} />
        </button>

        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelect((activeIdx - 1 + photos.length) % photos.length);
              }}
              className="absolute left-4 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20"
              aria-label="Previous photo"
            >
              <ChevronLeft size={22} />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelect((activeIdx + 1) % photos.length);
              }}
              className="absolute right-4 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20"
              aria-label="Next photo"
            >
              <ChevronRight size={22} />
            </button>
          </>
        )}

        <div onClick={(e) => e.stopPropagation()} className="max-w-3xl w-full text-center space-y-3">
          <img
            src={current.src}
            alt={current.caption || 'Memory'}
            className="max-h-[76vh] mx-auto rounded-2xl object-contain shadow-2xl"
          />
          {current.caption && <p className="text-white/90 text-sm font-medium">{current.caption}</p>}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

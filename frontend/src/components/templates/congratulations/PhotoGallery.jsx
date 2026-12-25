import React, { useState } from 'react';
import { X, ChevronLeft, ChevronRight, Camera } from 'lucide-react';
import { CONGRATS_COLORS, CONGRATS_FONTS } from './congratulationsShared';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableImage } from '../../studio/StudioEditContext';

const PhotoGallery = ({ photos = [], memoryCaptions = [], maxPhotos = 2 }) => {
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const validPhotos = (Array.isArray(photos) ? photos : [])
    .filter((p) => p && (p.src || p.url))
    .slice(0, maxPhotos);

  if (validPhotos.length === 0) {
    return (
      <section
        className="py-14 sm:py-20 px-5 sm:px-8 lg:px-16 border-t"
        style={{
          backgroundColor: CONGRATS_COLORS.lightSurface,
          borderColor: CONGRATS_COLORS.outline,
          fontFamily: CONGRATS_FONTS.body,
        }}
      >
        <div className="max-w-7xl mx-auto text-center space-y-3">
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#735C00]">
            Captured Memories
          </span>
          <h2
            className="text-3xl sm:text-5xl font-semibold"
            style={{ fontFamily: CONGRATS_FONTS.display, color: CONGRATS_COLORS.midnight }}
          >
            Moments Worth Framing
          </h2>
          <div className="mt-6 rounded-2xl border border-dashed border-[#C5C6CD] bg-white/70 p-8 max-w-lg mx-auto flex flex-col items-center gap-2 text-[#44474D]">
            <Camera size={24} className="text-[#D4AF37]" />
            <p className="text-sm">
              Upload up to {maxPhotos} {maxPhotos === 1 ? 'photograph' : 'photographs'} in Create Studio to display your Polaroid gallery here.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const gridClass =
    maxPhotos <= 2
      ? 'grid-cols-1 sm:grid-cols-2 max-w-3xl mx-auto'
      : maxPhotos <= 6
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
      : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4';

  return (
    <section
      className="py-14 sm:py-20 px-5 sm:px-8 lg:px-16 border-t"
      style={{
        backgroundColor: CONGRATS_COLORS.lightSurface,
        borderColor: CONGRATS_COLORS.outline,
        fontFamily: CONGRATS_FONTS.body,
      }}
    >
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#735C00]">
            {maxPhotos <= 2 ? 'Captured Memories' : 'Scrapbook Gallery'}
          </span>
          <h2
            className="text-3xl sm:text-5xl font-semibold mt-1"
            style={{ fontFamily: CONGRATS_FONTS.display, color: CONGRATS_COLORS.midnight }}
          >
            {maxPhotos <= 2
              ? 'Two Moments Worth Framing'
              : maxPhotos <= 6
              ? 'Six Memories To Keep Forever'
              : 'The Complete Memory Scrapbook'}
          </h2>
        </div>

        <div className={`grid ${gridClass} gap-5 sm:gap-6`}>
          {validPhotos.map((photo, idx) => {
            const fallbackCap = memoryCaptions[idx] || {};
            const title = photo.caption || fallbackCap.title || `Memory #${idx + 1}`;
            const dateLabel = fallbackCap.date || '';

            return (
              <EditableImage key={photo.id || idx} index={idx} label={`Memory Photo #${idx + 1}`}>
                <figure
                  onClick={() => setLightboxIdx(idx)}
                  className="group bg-white p-3.5 pb-5 rounded-sm border border-[#C5C6CD] shadow-md cursor-pointer transition-transform duration-300 hover:-translate-y-1"
                >
                  <div className="w-full aspect-[4/3] overflow-hidden bg-[#152238] rounded-xs">
                    <CroppedPhoto
                      src={photo.src || photo.url}
                      crop={photo.crop}
                      alt={title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <figcaption className="mt-3 flex items-center justify-between gap-2">
                    <span
                      className="text-base sm:text-lg font-semibold truncate"
                      style={{ fontFamily: CONGRATS_FONTS.display, color: CONGRATS_COLORS.midnight }}
                    >
                      {title}
                    </span>
                    {dateLabel && (
                      <span
                        className="text-[10px] text-[#44474D] shrink-0"
                        style={{ fontFamily: CONGRATS_FONTS.mono }}
                      >
                        {dateLabel}
                      </span>
                    )}
                  </figcaption>
                </figure>
              </EditableImage>
            );
          })}
        </div>
      </div>

      {/* Lightbox */}
      {lightboxIdx !== null && validPhotos[lightboxIdx] && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label="Close photo"
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X size={20} />
          </button>

          {validPhotos.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((i) => (i - 1 + validPhotos.length) % validPhotos.length);
                }}
                aria-label="Previous photo"
                className="absolute left-3 sm:left-6 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <ChevronLeft size={22} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((i) => (i + 1) % validPhotos.length);
                }}
                aria-label="Next photo"
                className="absolute right-3 sm:right-6 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <ChevronRight size={22} />
              </button>
            </>
          )}

          <div
            className="max-w-3xl w-full bg-white p-3 sm:p-4 rounded-xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <CroppedPhoto
              photo={validPhotos[lightboxIdx]}
              alt={validPhotos[lightboxIdx].caption || 'Memory'}
              className="w-full max-h-[75vh] object-contain rounded-lg bg-[#0E1C31]"
            />
            {validPhotos[lightboxIdx].caption && (
              <p
                className="mt-3 text-center text-lg font-semibold"
                style={{ fontFamily: CONGRATS_FONTS.display, color: CONGRATS_COLORS.midnight }}
              >
                {validPhotos[lightboxIdx].caption}
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default PhotoGallery;

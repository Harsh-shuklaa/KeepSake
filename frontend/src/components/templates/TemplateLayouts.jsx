import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Heart, Film, Bookmark, ChevronRight, ChevronLeft, Eye } from 'lucide-react';
import { ORIGINAL_ART_PHOTOS } from '../../lib/aestheticTemplates';
import CroppedPhoto from '../studio/CroppedPhoto';
import { EditableImage } from '../studio/StudioEditContext';

const ROTATIONS = ['-rotate-2', 'rotate-2', '-rotate-1', 'rotate-3', '-rotate-3', 'rotate-1'];
const WASHI_COLORS = [
  'bg-rose-200/75',
  'bg-amber-200/75',
  'bg-emerald-200/70',
  'bg-violet-200/70',
];

const WashiTape = ({ className = '', colorClass = 'bg-rose-200/80' }) => (
  <div
    className={`h-4 w-16 ${colorClass} backdrop-blur-[1px] shadow-sm pointer-events-none select-none ${className}`}
    style={{ clipPath: 'polygon(4% 0%, 96% 2%, 100% 98%, 0% 95%)' }}
  />
);

const DoodleStar = ({ className = '' }) => (
  <svg viewBox="0 0 32 32" className={`w-6 h-6 pointer-events-none ${className}`} fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M16 3 L18.8 12.2 L28 15 L18.8 17.8 L16 27 L13.2 17.8 L4 15 L13.2 12.2 Z" strokeLinejoin="round" />
  </svg>
);

const StickerHeart = ({ className = '' }) => (
  <div className={`inline-flex items-center justify-center w-8 h-8 rounded-full bg-white shadow-md border border-rose-200 text-rose-500 pointer-events-none ${className}`}>
    <Heart size={14} className="fill-rose-400" />
  </div>
);

const resolvePhotos = (photos) => (Array.isArray(photos) && photos.length > 0 ? photos : ORIGINAL_ART_PHOTOS);

// 1. PINTEREST MOODBOARD
const PinterestMoodboardView = ({ photos, onPhotoClick, previewMode, arrangement = 'default' }) => {
  const items = resolvePhotos(photos);
  const containerClass =
    arrangement === 'compact'
      ? 'grid grid-cols-2 sm:grid-cols-3 gap-3.5'
      : arrangement === 'staggered'
      ? 'grid grid-cols-2 sm:grid-cols-3 gap-4 items-start'
      : 'columns-2 sm:columns-3 gap-3.5 space-y-3.5';

  return (
    <div className="paper-grid-bg rounded-2xl p-4 sm:p-7 relative overflow-hidden border border-stone-200/80">
      <DoodleStar className="absolute top-3 right-4 text-rose-400/70" />
      <StickerHeart className="absolute bottom-4 right-5 rotate-12" />
      <div className={containerClass}>
        {items.map((p, idx) => {
          const aspect =
            arrangement === 'compact'
              ? 'aspect-square'
              : idx % 3 === 0
              ? 'aspect-[3/4]'
              : idx % 3 === 1
              ? 'aspect-square'
              : 'aspect-[4/5]';
          const staggerOffset = arrangement === 'staggered' && idx % 2 === 1 ? 'sm:mt-6' : '';
          return (
            <div
              key={idx}
              onClick={(e) => {
                if (previewMode || !onPhotoClick) return;
                e.stopPropagation();
                onPhotoClick(idx);
              }}
              className={`break-inside-avoid relative group bg-white p-2 rounded-2xl shadow-sm border border-stone-200/70 cursor-pointer hover:shadow-md transition ${staggerOffset}`}
            >
              {idx % 2 === 0 && (
                <WashiTape
                  colorClass={WASHI_COLORS[idx % WASHI_COLORS.length]}
                  className="absolute -top-2 left-1/2 -translate-x-1/2 z-10 -rotate-2"
                />
              )}
              <EditableImage index={idx} label={`Photo #${idx + 1}`}>
                <div className={`${aspect} rounded-xl overflow-hidden bg-stone-100`}>
                  <CroppedPhoto src={p.src} alt={p.caption || ''} crop={p.crop} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                </div>
              </EditableImage>
              {p.caption && (
                <p className="mt-2 px-1 text-[11px] font-medium text-stone-600 leading-snug">{p.caption}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// 2. DIGITAL SCRAPBOOK
const DigitalScrapbookView = ({ photos, onPhotoClick, previewMode, arrangement = 'default' }) => {
  const items = resolvePhotos(photos);
  const gridClass =
    arrangement === 'strip'
      ? 'flex gap-5 overflow-x-auto pb-3 snap-x'
      : arrangement === 'spread'
      ? 'grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8'
      : 'grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6';

  return (
    <div className="scrapbook-paper-bg rounded-2xl p-5 sm:p-8 relative overflow-hidden border border-[#E5DAC7]">
      <DoodleStar className="absolute top-4 left-4 text-amber-700/50" />
      <StickerHeart className="absolute top-4 right-5 -rotate-12" />
      <div className={`${gridClass} relative z-10`}>
        {items.map((p, idx) => (
          <div
            key={idx}
            onClick={(e) => {
              if (previewMode || !onPhotoClick) return;
              e.stopPropagation();
              onPhotoClick(idx);
            }}
            className={`relative bg-white p-3 pb-6 shadow-md border border-stone-200 cursor-pointer transition hover:scale-[1.02] hover:z-20 ${
              arrangement === 'strip' ? 'min-w-[220px] sm:min-w-[250px] snap-center' : ''
            } ${arrangement === 'default' && idx % 2 === 1 ? 'sm:-ml-3 sm:mt-4' : ''} ${ROTATIONS[idx % ROTATIONS.length]}`}
          >
            <WashiTape
              colorClass={WASHI_COLORS[idx % WASHI_COLORS.length]}
              className="absolute -top-2.5 left-5 -rotate-6 z-10"
            />
            <WashiTape
              colorClass={WASHI_COLORS[(idx + 1) % WASHI_COLORS.length]}
              className="absolute -bottom-2 right-5 rotate-6 z-10"
            />
            <EditableImage index={idx} label={`Photo #${idx + 1}`}>
              <div className="aspect-[4/4] overflow-hidden bg-stone-100">
                <CroppedPhoto src={p.src} alt={p.caption || ''} crop={p.crop} className="w-full h-full object-cover" />
              </div>
            </EditableImage>
            {p.caption && (
              <p className="font-handwritten text-xl text-stone-700 text-center mt-3 leading-tight">
                {p.caption}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// 3. POLAROID MEMORIES
const PolaroidMemoriesView = ({ photos, onPhotoClick, previewMode, arrangement = 'default' }) => {
  const items = resolvePhotos(photos);
  const layoutClass =
    arrangement === 'strip'
      ? 'flex gap-4 overflow-x-auto pb-3 snap-x py-2'
      : arrangement === 'grid'
      ? 'grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5 py-2'
      : 'grid grid-cols-2 sm:grid-cols-3 gap-5 sm:gap-7 py-2';

  return (
    <div className={layoutClass}>
      {items.map((p, idx) => (
        <div
          key={idx}
          onClick={(e) => {
            if (previewMode || !onPhotoClick) return;
            e.stopPropagation();
            onPhotoClick(idx);
          }}
          className={`bg-white p-2.5 pb-7 rounded-sm shadow-[0_10px_25px_rgba(0,0,0,0.08)] border border-stone-200/80 cursor-pointer transition duration-300 hover:rotate-0 hover:scale-105 ${
            arrangement === 'strip' ? 'min-w-[180px] sm:min-w-[210px] snap-center' : ''
          } ${arrangement === 'grid' ? 'rotate-0' : ROTATIONS[idx % ROTATIONS.length]}`}
        >
          <EditableImage index={idx} label={`Photo #${idx + 1}`}>
            <div className="aspect-square overflow-hidden bg-stone-100">
              <CroppedPhoto src={p.src} alt={p.caption || ''} crop={p.crop} className="w-full h-full object-cover" />
            </div>
          </EditableImage>
          {p.caption ? (
            <p className="font-handwritten text-lg text-stone-700 text-center mt-2.5 truncate">{p.caption}</p>
          ) : (
            <div className="h-4" />
          )}
        </div>
      ))}
    </div>
  );
};

// 4. AESTHETIC PHOTO GALLERY
const AestheticPhotoGalleryView = ({ photos, onPhotoClick, previewMode, arrangement = 'default' }) => {
  const items = resolvePhotos(photos);
  if (arrangement === 'showcase') {
    return (
      <div className="space-y-6">
        {items.map((p, idx) => (
          <motion.div
            key={idx}
            initial={previewMode ? false : { opacity: 0, y: 16 }}
            whileInView={previewMode ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            onClick={(e) => {
              if (previewMode || !onPhotoClick) return;
              e.stopPropagation();
              onPhotoClick(idx);
            }}
            className="relative rounded-2xl overflow-hidden aspect-[16/10] bg-stone-100 cursor-pointer group"
          >
            <img src={p.src} alt={p.caption || ''} className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-700" />
            {p.caption && (
              <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-white/85 backdrop-blur-sm text-[11px] font-medium text-charcoal">
                {p.caption}
              </div>
            )}
          </motion.div>
        ))}
      </div>
    );
  }

  if (arrangement === 'grid') {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
        {items.map((p, idx) => (
          <motion.div
            key={idx}
            initial={previewMode ? false : { opacity: 0, scale: 0.97 }}
            whileInView={previewMode ? undefined : { opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35 }}
            onClick={(e) => {
              if (previewMode || !onPhotoClick) return;
              e.stopPropagation();
              onPhotoClick(idx);
            }}
            className="relative rounded-xl overflow-hidden aspect-[4/5] bg-stone-100 cursor-pointer group"
          >
            <CroppedPhoto src={p.src} alt={p.caption || ''} crop={p.crop} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
          </motion.div>
        ))}
      </div>
    );
  }

  const [hero, ...rest] = items;
  return (
    <div className="space-y-4">
      {hero && (
        <motion.div
          initial={previewMode ? false : { opacity: 0, y: 12 }}
          whileInView={previewMode ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          onClick={(e) => {
            if (previewMode || !onPhotoClick) return;
            e.stopPropagation();
            onPhotoClick(0);
          }}
          className="relative rounded-2xl overflow-hidden aspect-[16/10] bg-stone-100 cursor-pointer group"
        >
          <img src={hero.src} alt={hero.caption || ''} className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-700" />
          {hero.caption && (
            <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-white/85 backdrop-blur-sm text-[11px] font-medium text-charcoal">
              {hero.caption}
            </div>
          )}
        </motion.div>
      )}
      {rest.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {rest.map((p, idx) => (
            <div
              key={idx + 1}
              onClick={(e) => {
                if (previewMode || !onPhotoClick) return;
                e.stopPropagation();
                onPhotoClick(idx + 1);
              }}
              className="relative rounded-xl overflow-hidden aspect-[4/5] bg-stone-100 cursor-pointer group"
            >
              <CroppedPhoto src={p.src} alt={p.caption || ''} crop={p.crop} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// 5. MEMORY WALL
const MemoryWallView = ({ photos, onPhotoClick, previewMode, arrangement = 'default' }) => {
  const items = resolvePhotos(photos);
  const wallClass =
    arrangement === 'salon'
      ? 'grid grid-cols-2 sm:grid-cols-3 gap-4 items-center'
      : arrangement === 'pinned'
      ? 'grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-[#EFE7DA] border border-[#DFD2BE]'
      : 'grid grid-cols-2 sm:grid-cols-4 auto-rows-[130px] sm:auto-rows-[160px] gap-3';

  return (
    <div className={wallClass}>
      {items.map((p, idx) => {
        const span =
          arrangement !== 'default'
            ? idx % 3 === 0
              ? 'aspect-[4/5]'
              : 'aspect-square'
            : idx === 0
            ? 'col-span-2 row-span-2'
            : idx === 3
            ? 'col-span-2 row-span-1'
            : 'col-span-1 row-span-1';
        return (
          <div
            key={idx}
            onClick={(e) => {
              if (previewMode || !onPhotoClick) return;
              e.stopPropagation();
              onPhotoClick(idx);
            }}
            className={`${span} relative rounded-xl overflow-hidden border-2 border-white shadow-sm cursor-pointer group bg-stone-100 ${
              arrangement === 'pinned' ? ROTATIONS[idx % ROTATIONS.length] : ''
            }`}
          >
            <div className="absolute top-2 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-rose-400 shadow z-10 border border-white" />
            <img src={p.src} alt={p.caption || ''} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
            {p.caption && (
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-2.5 opacity-0 group-hover:opacity-100 transition">
                <p className="text-[11px] text-white font-medium truncate">{p.caption}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// 6. MINIMAL AESTHETIC
const MinimalAestheticView = ({ photos, onPhotoClick, previewMode, arrangement = 'default' }) => {
  const items = resolvePhotos(photos);
  const gridClass =
    arrangement === 'duo'
      ? 'grid grid-cols-1 sm:grid-cols-2 gap-8 py-4 max-w-3xl mx-auto'
      : 'space-y-10 py-4 max-w-2xl mx-auto';

  return (
    <div className={gridClass}>
      {items.map((p, idx) => (
        <div
          key={idx}
          onClick={(e) => {
            if (previewMode || !onPhotoClick) return;
            e.stopPropagation();
            onPhotoClick(idx);
          }}
          className={`space-y-2.5 cursor-pointer group ${arrangement === 'framed' ? 'bg-white p-4 sm:p-6 border border-stone-200/80 shadow-sm' : ''}`}
        >
          <div className="overflow-hidden bg-stone-100 border border-stone-200/80">
            <img src={p.src} alt={p.caption || ''} className="w-full max-h-[420px] object-cover group-hover:opacity-95 transition" />
          </div>
          <div className="flex items-center justify-between text-[11px] text-stone-500 tracking-wide">
            <span>{p.caption || ''}</span>
            <span className="font-mono">0{idx + 1}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

// 7. CINEMATIC EXPERIENCE
const CinematicExperienceView = ({ photos, onPhotoClick, previewMode, arrangement = 'default' }) => {
  const items = resolvePhotos(photos);
  return (
    <div className={arrangement === 'split' ? 'grid grid-cols-1 sm:grid-cols-2 gap-5' : 'space-y-8'}>
      {items.map((p, idx) => (
        <motion.div
          key={idx}
          initial={previewMode ? false : { opacity: 0, y: 24 }}
          whileInView={previewMode ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          onClick={(e) => {
            if (previewMode || !onPhotoClick) return;
            e.stopPropagation();
            onPhotoClick(idx);
          }}
          className="relative rounded-xl overflow-hidden bg-black border border-white/10 shadow-2xl cursor-pointer group"
        >
          {arrangement !== 'fullbleed' && <div className="h-3 bg-black w-full" />}
          <div className={`${arrangement === 'fullbleed' ? 'aspect-[4/3] sm:aspect-[16/10]' : 'aspect-[16/9]'} overflow-hidden relative`}>
            <img src={p.src} alt={p.caption || ''} className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition duration-700" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20" />
            {p.caption && (
              <p className="absolute bottom-4 left-5 right-5 font-serif text-base sm:text-xl text-[#FAF8F5] tracking-wide">
                {p.caption}
              </p>
            )}
          </div>
          {arrangement !== 'fullbleed' && <div className="h-3 bg-black w-full" />}
        </motion.div>
      ))}
    </div>
  );
};

// 8. DIGITAL JOURNAL
const DigitalJournalView = ({ photos, onPhotoClick, previewMode, arrangement = 'default' }) => {
  const items = resolvePhotos(photos);
  return (
    <div className="ruled-journal-bg rounded-2xl border border-[#E5D9C5] p-5 sm:p-8 relative overflow-hidden">
      <div className="absolute left-7 top-0 bottom-0 w-px bg-rose-300/60 hidden sm:block" />
      <div className="sm:pl-8 space-y-6">
        <div className="flex items-center justify-between border-b border-stone-300/60 pb-2">
          <span className="font-handwritten text-2xl text-stone-700">Memory Entry</span>
          <Bookmark size={16} className="text-amber-700" />
        </div>
        <div className={arrangement === 'timeline' ? 'space-y-5' : 'grid grid-cols-1 sm:grid-cols-2 gap-5'}>
          {items.map((p, idx) => (
            <div
              key={idx}
              onClick={(e) => {
                if (previewMode || !onPhotoClick) return;
                e.stopPropagation();
                onPhotoClick(idx);
              }}
              className={`bg-white/90 p-2.5 rounded-lg border border-stone-200 shadow-sm cursor-pointer ${
                arrangement === 'clippings' ? ROTATIONS[idx % ROTATIONS.length] : ''
              } ${arrangement === 'timeline' ? 'flex flex-col sm:flex-row gap-4 items-center' : ''}`}
            >
            <EditableImage index={idx} label={`Photo #${idx + 1}`}>
              <div className={`${arrangement === 'timeline' ? 'w-full sm:w-44 shrink-0' : ''} aspect-[4/3] overflow-hidden rounded`}>
                <CroppedPhoto src={p.src} alt={p.caption || ''} crop={p.crop} className="w-full h-full object-cover" />
              </div>
            </EditableImage>
              <div className={arrangement === 'timeline' ? 'flex-1 text-left' : ''}>
                {arrangement === 'timeline' && (
                  <p className="text-[10px] font-mono uppercase tracking-wider text-amber-800/70 mb-1">Entry 0{idx + 1}</p>
                )}
                {p.caption && (
                  <p className="font-handwritten text-lg text-stone-700 mt-2">{p.caption}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// 9. RETRO FILM
const RetroFilmView = ({ photos, onPhotoClick, previewMode, arrangement = 'default' }) => {
  const items = resolvePhotos(photos);
  const gridClass =
    arrangement === 'filmstrip'
      ? 'flex gap-4 overflow-x-auto pb-2 snap-x'
      : arrangement === 'single'
      ? 'space-y-5 max-w-lg mx-auto'
      : 'grid grid-cols-1 sm:grid-cols-2 gap-4';

  return (
    <div className="bg-[#181512] text-[#F5EFE6] rounded-2xl p-4 sm:p-6 border border-stone-800 space-y-4 relative overflow-hidden">
      <div className="absolute inset-0 film-grain-overlay z-10" />
      <div className="flex items-center justify-between text-[10px] font-retro-mono tracking-widest text-amber-400/90 px-1 relative z-20">
        <span className="inline-flex items-center gap-1.5"><Film size={12} /> KODAK PORTRA 400</span>
        <span>EXP {String(items.length).padStart(2, '0')}A</span>
      </div>
      <div className="h-4 film-sprockets opacity-80 relative z-20" />
      <div className={`${gridClass} relative z-20`}>
        {items.map((p, idx) => (
          <div
            key={idx}
            onClick={(e) => {
              if (previewMode || !onPhotoClick) return;
              e.stopPropagation();
              onPhotoClick(idx);
            }}
            className={`bg-[#231E1A] p-2.5 rounded border border-stone-700/70 cursor-pointer group ${
              arrangement === 'filmstrip' ? 'min-w-[220px] sm:min-w-[250px] snap-center' : ''
            }`}
          >
            <EditableImage index={idx} label={`Photo #${idx + 1}`}>
              <div className="relative aspect-[4/3] overflow-hidden">
                <CroppedPhoto
                  src={p.src}
                  alt={p.caption || ''}
                  crop={p.crop}
                  className="w-full h-full object-cover sepia-[0.22] contrast-[1.06] saturate-[0.9] group-hover:scale-105 transition duration-500"
                />
                <span className="absolute bottom-2 right-2 font-retro-mono text-[10px] tracking-wider text-amber-400 bg-black/50 px-1.5 py-0.5 rounded">
                  &apos;98  0{idx + 1}  18
                </span>
              </div>
            </EditableImage>
            {p.caption && (
              <p className="font-retro-mono text-[11px] text-stone-300 mt-2 truncate">{p.caption}</p>
            )}
          </div>
        ))}
      </div>
      <div className="h-4 film-sprockets opacity-80 relative z-20" />
    </div>
  );
};

// 10. COLLAGE GRID
const CollageGridView = ({ photos, onPhotoClick, previewMode, arrangement = 'default' }) => {
  const items = resolvePhotos(photos);
  const gridClass = arrangement === 'uniform' ? 'grid grid-cols-2 sm:grid-cols-3 gap-3' : 'grid grid-cols-6 gap-2.5';
  return (
    <div className={gridClass}>
      {items.map((p, idx) => {
        const colClass =
          arrangement === 'uniform'
            ? 'aspect-square'
            : arrangement === 'bento'
            ? idx === 0
              ? 'col-span-6 sm:col-span-4 aspect-[16/9]'
              : 'col-span-3 sm:col-span-2 aspect-square'
            : idx % 5 === 0
            ? 'col-span-4 aspect-[16/10]'
            : idx % 5 === 1
            ? 'col-span-2 aspect-[3/4]'
            : 'col-span-3 sm:col-span-2 aspect-square';
        return (
          <div
            key={idx}
            onClick={(e) => {
              if (previewMode || !onPhotoClick) return;
              e.stopPropagation();
              onPhotoClick(idx);
            }}
            className={`${colClass} relative rounded-lg overflow-hidden bg-stone-100 border border-stone-200/80 cursor-pointer group`}
          >
            <img src={p.src} alt={p.caption || ''} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
            {p.caption && (
              <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-white/90 text-[10px] font-semibold text-charcoal">
                {p.caption}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
};

// 11. ROMANTIC EDITORIAL
const RomanticEditorialView = ({ photos, onPhotoClick, previewMode, arrangement = 'default' }) => {
  const items = resolvePhotos(photos);
  return (
    <div className={arrangement === 'lookbook' ? 'space-y-6 max-w-lg mx-auto' : 'grid grid-cols-1 sm:grid-cols-12 gap-5 items-center'}>
      {items.map((p, idx) => {
        const isFirst = idx === 0;
        const archShape = arrangement === 'magazine' ? idx % 2 === 0 : isFirst;
        return (
          <div
            key={idx}
            onClick={(e) => {
              if (previewMode || !onPhotoClick) return;
              e.stopPropagation();
              onPhotoClick(idx);
            }}
            className={`${arrangement === 'lookbook' ? '' : isFirst ? 'sm:col-span-7' : 'sm:col-span-5'} cursor-pointer group`}
          >
            <EditableImage index={idx} label={`Photo #${idx + 1}`}>
              <div className={`${archShape ? 'rounded-t-full aspect-[4/5]' : 'rounded-2xl aspect-square'} overflow-hidden border border-rose-200/70 bg-white p-2 shadow-sm`}>
                <CroppedPhoto
                  src={p.src}
                  alt={p.caption || ''}
                  crop={p.crop}
                  className={`w-full h-full object-cover ${archShape ? 'rounded-t-full' : 'rounded-xl'} group-hover:scale-105 transition duration-500`}
                />
              </div>
            </EditableImage>
            {p.caption && (
              <p className="font-serif italic text-xs text-center text-stone-600 mt-2">{p.caption}</p>
            )}
          </div>
        );
      })}
    </div>
  );
};

// 12. INTERACTIVE VISUAL STORY
const InteractiveVisualStoryView = ({ photos, onPhotoClick, previewMode, arrangement = 'default' }) => {
  const items = resolvePhotos(photos);
  const [chapter, setChapter] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [revealedSet, setRevealedSet] = useState({});
  const current = items[chapter % items.length];

  if (arrangement === 'cards') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {items.map((p, idx) => {
          const isOpen = Boolean(revealedSet[idx]);
          return (
            <div
              key={idx}
              onClick={(e) => {
                e.stopPropagation();
                if (!isOpen) setRevealedSet((prev) => ({ ...prev, [idx]: true }));
                else if (!previewMode && onPhotoClick) onPhotoClick(idx);
              }}
              className="rounded-2xl overflow-hidden bg-white shadow-md border border-purple-200/70 cursor-pointer"
            >
              <EditableImage index={idx} label={`Chapter Photo #${idx + 1}`}>
                <div className="aspect-[4/3] overflow-hidden">
                  <CroppedPhoto src={p.src} alt={p.caption || ''} crop={p.crop} className="w-full h-full object-cover" />
                </div>
              </EditableImage>
              <div className="p-3 bg-white text-charcoal flex items-center justify-between gap-2">
                <p className="text-xs font-medium">
                  {isOpen ? (p.caption || 'A cherished memory together.') : `Chapter ${idx + 1} · Tap to reveal`}
                </p>
                <Sparkles size={14} className="text-lavenderAccent shrink-0" />
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto space-y-4">
      <div className="flex items-center justify-between text-xs font-medium opacity-75">
        <span>Chapter {chapter + 1} of {items.length}</span>
        <span className="inline-flex items-center gap-1"><Eye size={13} /> Tap photo to reveal</span>
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={chapter}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.25 }}
          onClick={(e) => {
            e.stopPropagation();
            if (!revealed) setRevealed(true);
            else if (!previewMode && onPhotoClick) onPhotoClick(chapter);
          }}
          className="relative rounded-2xl overflow-hidden bg-white shadow-lg border border-purple-200/70 cursor-pointer"
        >
          <EditableImage index={chapter % items.length} label={`Chapter Photo #${(chapter % items.length) + 1}`}>
            <div className="aspect-[4/5] overflow-hidden">
              <CroppedPhoto src={current.src} alt={current.caption || ''} crop={current.crop} className="w-full h-full object-cover" />
            </div>
          </EditableImage>
          <div className="p-4 bg-white text-charcoal flex items-center justify-between gap-3">
            <p className="text-sm font-medium">
              {revealed ? (current.caption || 'A cherished memory together.') : 'Tap to reveal memory caption...'}
            </p>
            <Sparkles size={16} className="text-lavenderAccent shrink-0" />
          </div>
        </motion.div>
      </AnimatePresence>
      <div className="flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setRevealed(false);
            setChapter((c) => (c - 1 + items.length) % items.length);
          }}
          className="p-2 rounded-full bg-white border border-borderWarm text-charcoal hover:bg-stone-100"
          aria-label="Previous chapter"
        >
          <ChevronLeft size={16} />
        </button>
        <div className="flex gap-1.5">
          {items.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all ${i === chapter ? 'w-5 bg-lavenderAccent' : 'w-1.5 bg-stone-300'}`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setRevealed(false);
            setChapter((c) => (c + 1) % items.length);
          }}
          className="p-2 rounded-full bg-white border border-borderWarm text-charcoal hover:bg-stone-100"
          aria-label="Next chapter"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
};

export const AestheticGalleryRenderer = ({
  layout = 'editorial-card',
  arrangement = 'default',
  photos = [],
  onPhotoClick = null,
  previewMode = false,
}) => {
  switch (layout) {
    case 'pinterest-moodboard':
      return <PinterestMoodboardView photos={photos} onPhotoClick={onPhotoClick} previewMode={previewMode} arrangement={arrangement} />;
    case 'digital-scrapbook':
      return <DigitalScrapbookView photos={photos} onPhotoClick={onPhotoClick} previewMode={previewMode} arrangement={arrangement} />;
    case 'polaroid-memories':
    case 'polaroid-grid':
      return <PolaroidMemoriesView photos={photos} onPhotoClick={onPhotoClick} previewMode={previewMode} arrangement={arrangement} />;
    case 'aesthetic-photo-gallery':
      return <AestheticPhotoGalleryView photos={photos} onPhotoClick={onPhotoClick} previewMode={previewMode} arrangement={arrangement} />;
    case 'memory-wall':
      return <MemoryWallView photos={photos} onPhotoClick={onPhotoClick} previewMode={previewMode} arrangement={arrangement} />;
    case 'minimal-aesthetic':
      return <MinimalAestheticView photos={photos} onPhotoClick={onPhotoClick} previewMode={previewMode} arrangement={arrangement} />;
    case 'cinematic-experience':
    case 'cinematic-editorial':
      return <CinematicExperienceView photos={photos} onPhotoClick={onPhotoClick} previewMode={previewMode} arrangement={arrangement} />;
    case 'digital-journal':
      return <DigitalJournalView photos={photos} onPhotoClick={onPhotoClick} previewMode={previewMode} arrangement={arrangement} />;
    case 'retro-film':
      return <RetroFilmView photos={photos} onPhotoClick={onPhotoClick} previewMode={previewMode} arrangement={arrangement} />;
    case 'collage-grid':
      return <CollageGridView photos={photos} onPhotoClick={onPhotoClick} previewMode={previewMode} arrangement={arrangement} />;
    case 'romantic-editorial':
      return <RomanticEditorialView photos={photos} onPhotoClick={onPhotoClick} previewMode={previewMode} arrangement={arrangement} />;
    case 'interactive-visual-story':
      return <InteractiveVisualStoryView photos={photos} onPhotoClick={onPhotoClick} previewMode={previewMode} arrangement={arrangement} />;
    default:
      return null;
  }
};

// Large visual card preview used in Marketplace (ExploreTemplates) so users see the actual layout before clicking
export const TemplateMarketplaceVisual = ({ layout, palette, title }) => {
  const photos = ORIGINAL_ART_PHOTOS;
  const bg = palette?.bg || '#FAF8F5';
  const accent = palette?.accent || '#D96C83';
  const isDark = layout === 'cinematic-experience' || layout === 'cinematic-editorial' || layout === 'retro-film' || bg === '#1C1917' || bg === '#141211';

  if (layout === 'pinterest-moodboard') {
    return (
      <div className="w-full h-full paper-grid-bg p-3 pt-10 grid grid-cols-3 gap-2 items-start overflow-hidden">
        <div className="bg-white p-1 rounded-lg shadow-sm rotate-[-2deg] mt-2">
          <img src={photos[0].src} alt="" className="w-full h-24 object-cover rounded" />
        </div>
        <div className="bg-white p-1 rounded-lg shadow-sm relative">
          <WashiTape className="absolute -top-2 left-1/2 -translate-x-1/2 scale-75" />
          <img src={photos[1].src} alt="" className="w-full h-32 object-cover rounded" />
        </div>
        <div className="bg-white p-1 rounded-lg shadow-sm rotate-[2deg] mt-4">
          <img src={photos[3].src} alt="" className="w-full h-24 object-cover rounded" />
        </div>
      </div>
    );
  }

  if (layout === 'digital-scrapbook') {
    return (
      <div className="w-full h-full bg-[#F7F1E5] p-3 pt-10 flex items-center justify-center gap-3 overflow-hidden relative">
        <div className="bg-white p-1.5 pb-4 shadow-md -rotate-6 w-28 relative">
          <WashiTape colorClass="bg-amber-200/80" className="absolute -top-2 left-3 scale-75" />
          <img src={photos[1].src} alt="" className="w-full h-24 object-cover" />
          <p className="font-handwritten text-xs text-center text-stone-700 mt-1">sweet day</p>
        </div>
        <div className="bg-white p-1.5 pb-4 shadow-md rotate-3 w-28 relative mt-3">
          <WashiTape colorClass="bg-rose-200/80" className="absolute -top-2 right-2 scale-75" />
          <img src={photos[3].src} alt="" className="w-full h-24 object-cover" />
          <p className="font-handwritten text-xs text-center text-stone-700 mt-1">forever</p>
        </div>
      </div>
    );
  }

  if (layout === 'polaroid-memories' || layout === 'polaroid-grid') {
    return (
      <div className="w-full h-full bg-[#F4F1EC] p-3 pt-10 flex items-center justify-center -space-x-3 overflow-hidden">
        {[0, 2, 5].map((pIdx, i) => (
          <div
            key={pIdx}
            className={`bg-white p-1.5 pb-5 shadow-md border border-stone-200 w-24 ${i === 0 ? '-rotate-6' : i === 1 ? 'rotate-2 z-10 scale-105' : 'rotate-6'}`}
          >
            <img src={photos[pIdx].src} alt="" className="w-full h-24 object-cover" />
          </div>
        ))}
      </div>
    );
  }

  if (layout === 'retro-film') {
    return (
      <div className="w-full h-full bg-[#181512] p-3 pt-10 flex flex-col justify-between overflow-hidden">
        <div className="h-3 film-sprockets opacity-75" />
        <div className="grid grid-cols-3 gap-2 my-auto">
          {[0, 2, 4].map((pIdx) => (
            <div key={pIdx} className="bg-[#26201B] p-1 border border-stone-700 relative">
              <img src={photos[pIdx].src} alt="" className="w-full h-24 object-cover sepia-[0.25]" />
              <span className="absolute bottom-1.5 right-1.5 font-retro-mono text-[8px] text-amber-400">98 04</span>
            </div>
          ))}
        </div>
        <div className="h-3 film-sprockets opacity-75" />
      </div>
    );
  }

  if (layout === 'memory-wall' || layout === 'collage-grid') {
    return (
      <div className="w-full h-full p-3 pt-10 grid grid-cols-4 grid-rows-2 gap-1.5 overflow-hidden" style={{ backgroundColor: bg }}>
        <div className="col-span-2 row-span-2 rounded-lg overflow-hidden">
          <img src={photos[0].src} alt="" className="w-full h-full object-cover" />
        </div>
        <div className="col-span-1 row-span-1 rounded-lg overflow-hidden">
          <img src={photos[1].src} alt="" className="w-full h-full object-cover" />
        </div>
        <div className="col-span-1 row-span-2 rounded-lg overflow-hidden">
          <img src={photos[3].src} alt="" className="w-full h-full object-cover" />
        </div>
        <div className="col-span-1 row-span-1 rounded-lg overflow-hidden">
          <img src={photos[5].src} alt="" className="w-full h-full object-cover" />
        </div>
      </div>
    );
  }

  if (layout === 'cinematic-experience' || layout === 'cinematic-editorial') {
    return (
      <div className="w-full h-full bg-[#141211] p-3 pt-10 flex flex-col justify-center overflow-hidden relative">
        <div className="rounded-lg overflow-hidden border border-white/15 relative h-36">
          <img src={photos[2].src} alt="" className="w-full h-full object-cover opacity-80" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 flex items-end p-3">
            <p className="font-serif text-sm text-[#FAF8F5]">{title}</p>
          </div>
        </div>
      </div>
    );
  }

  if (layout === 'digital-journal') {
    return (
      <div className="w-full h-full ruled-journal-bg p-4 pt-11 flex items-center gap-3 overflow-hidden">
        <div className="flex-1 space-y-1.5">
          <p className="font-handwritten text-base text-stone-700">Dear Diary...</p>
          <div className="h-1.5 w-4/5 bg-stone-300/60 rounded" />
          <div className="h-1.5 w-3/5 bg-stone-300/60 rounded" />
        </div>
        <div className="w-24 bg-white p-1 rounded shadow-sm rotate-2 border border-stone-200">
          <img src={photos[3].src} alt="" className="w-full h-24 object-cover rounded-sm" />
        </div>
      </div>
    );
  }

  if (layout === 'romantic-editorial') {
    return (
      <div className="w-full h-full bg-[#FAF3F4] p-4 pt-11 flex items-center justify-between gap-3 overflow-hidden">
        <div className="flex-1">
          <p className="text-[9px] uppercase tracking-widest text-roseAccent font-semibold">Editorial</p>
          <p className="font-serif text-base font-semibold text-charcoal leading-tight mt-1">{title}</p>
        </div>
        <div className="w-24 h-32 rounded-t-full overflow-hidden border-2 border-white shadow-sm shrink-0">
          <img src={photos[0].src} alt="" className="w-full h-full object-cover" />
        </div>
      </div>
    );
  }

  if (layout === 'aesthetic-photo-gallery' || layout === 'minimal-aesthetic') {
    return (
      <div className="w-full h-full p-4 pt-11 flex items-center gap-2.5 overflow-hidden" style={{ backgroundColor: bg }}>
        <div className="flex-1 h-32 rounded-lg overflow-hidden border border-stone-200/70">
          <img src={photos[0].src} alt="" className="w-full h-full object-cover" />
        </div>
        <div className="w-20 h-32 rounded-lg overflow-hidden border border-stone-200/70">
          <img src={photos[1].src} alt="" className="w-full h-full object-cover" />
        </div>
      </div>
    );
  }

  if (layout === 'interactive-visual-story') {
    return (
      <div className="w-full h-full bg-[#F3F0FA] p-3 pt-10 flex items-center justify-center overflow-hidden">
        <div className="w-36 bg-white rounded-xl shadow-md border border-purple-200 overflow-hidden">
          <img src={photos[5].src} alt="" className="w-full h-24 object-cover" />
          <div className="p-1.5 flex items-center justify-between text-[9px] font-semibold text-[#1E1B4B]">
            <span>Tap to reveal</span>
            <Sparkles size={10} className="text-lavenderAccent" />
          </div>
        </div>
      </div>
    );
  }

  // Fallback for legacy layouts (editorial-card, interactive-cake, etc.)
  return (
    <div className="w-full h-full p-5 pt-11 flex flex-col justify-center items-center text-center" style={{ backgroundColor: bg }}>
      <span className="text-[10px] font-mono uppercase tracking-widest opacity-60" style={{ color: isDark ? '#FAF8F5' : '#24211F' }}>
        {layout}
      </span>
      <p className="font-serif text-xl font-semibold mt-1" style={{ color: isDark ? '#FAF8F5' : '#24211F' }}>
        {title}
      </p>
      <div className="mt-2 h-1 w-10 rounded-full" style={{ backgroundColor: accent }} />
    </div>
  );
};

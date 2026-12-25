import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Heart,
  Sun,
  Leaf,
  Coffee,
  Music,
  BookOpen,
  PartyPopper,
  Moon,
  MessageCircle,
  Play,
  Pause,
  Gift,
  Feather,
  Bookmark,
  Pin,
  Camera,
} from 'lucide-react';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage, EditableSection } from '../../studio/StudioEditContext';

const CARD_ICONS = {
  heart: Heart,
  sun: Sun,
  leaf: Leaf,
  sparkles: Sparkles,
  coffee: Coffee,
  music: Music,
  book: BookOpen,
  party: PartyPopper,
  moon: Moon,
  message: MessageCircle,
};

const PHOTO_GRADIENTS = [
  'from-[#F4D8C8] via-[#EFE0D7] to-[#E3BEB6]',
  'from-[#F6F0E7] via-[#F4D8C8] to-[#D9B5AD]',
  'from-[#EFE0D7] via-[#FFF9F0] to-[#C5A46D]/30',
  'from-[#F4D8C8] via-[#FFF9F0] to-[#D9B5AD]',
];

function PhotoOrPlaceholder({ photo, alt, fallbackLabel, aspectClass = 'aspect-square', className = '' }) {
  const url = typeof photo === 'string' ? photo : photo?.url || photo?.src || '';
  if (url) {
    return (
      <div className={`w-full ${aspectClass} overflow-hidden rounded-sm bg-[#F6F0E7] ${className}`}>
        <CroppedPhoto src={url} alt={alt || 'Memory'} crop={photo?.crop} className="w-full h-full object-cover" />
      </div>
    );
  }

  return (
    <div
      className={`w-full ${aspectClass} rounded-sm bg-gradient-to-br ${PHOTO_GRADIENTS[0]} border border-[#E3BEB6]/60 flex flex-col items-center justify-center p-4 text-center ${className}`}
    >
      <div className="w-10 h-10 rounded-full bg-[#FFF9F0]/80 border border-[#C5A46D]/40 flex items-center justify-center text-[#8A7363] mb-2">
        <Camera size={18} />
      </div>
      <span className="font-handwritten text-lg text-[#5D493B]/80 leading-tight">
        {fallbackLabel || 'Add your favorite memory'}
      </span>
    </div>
  );
}

export function ThankYouHeader({
  editionLabel = 'Basic Edition · A Little Thank You',
  showMusicPlayer = false,
  musicTrack = 'Golden Hour Waltz',
  musicUrl = '',
}) {
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [playing, musicUrl]);

  return (
    <header
      className={`${
        showMusicPlayer ? 'sticky top-0 z-30' : ''
      } w-full border-b border-[#E3BEB6] bg-[#FFF9F0]/95 backdrop-blur-sm`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles size={18} className="text-[#C5A46D] shrink-0" />
          <span
            className="text-lg sm:text-xl font-semibold text-[#5D493B]"
            style={{ fontFamily: '"Cormorant Garamond", serif' }}
          >
            Keepsake
          </span>
          <span className="hidden sm:inline text-[11px] font-bold uppercase tracking-[0.12em] text-[#6F5A4B] ml-2 truncate">
            {editionLabel}
          </span>
        </div>

        {showMusicPlayer ? (
          <div className="flex items-center gap-2.5 bg-[#F6F0E7] border border-[#E3BEB6] rounded-full px-3.5 py-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Pause background music' : 'Play background music'}
              className="w-8 h-8 rounded-full bg-[#5D493B] text-[#FFF9F0] flex items-center justify-center transition-transform hover:scale-105"
            >
              {playing ? <Pause size={14} /> : <Play size={14} className="ml-0.5" />}
            </button>
            <div className="flex flex-col text-left">
              <span className="text-xs font-bold tracking-wide text-[#5D493B] leading-tight">
                {musicTrack || 'Golden Hour Waltz'}
              </span>
              <span className="text-[11px] text-[#6F5A4B] leading-tight">
                {playing ? 'Playing gently...' : 'Ambient Soundtrack'}
              </span>
            </div>
            <div className="flex items-end gap-0.5 h-3.5 px-1" aria-hidden="true">
              {[0.7, 1, 0.8].map((h, i) => (
                <motion.span
                  key={i}
                  animate={playing ? { scaleY: [0.35, 1, 0.45] } : { scaleY: 0.5 }}
                  transition={{ repeat: playing ? Infinity : 0, duration: 0.7 + i * 0.15 }}
                  className="w-0.5 h-full bg-[#C5A46D] rounded-full origin-bottom"
                  style={{ transform: `scaleY(${h})` }}
                />
              ))}
            </div>
            {musicUrl && <audio ref={audioRef} src={musicUrl} loop className="hidden" />}
          </div>
        ) : (
          <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#6F5A4B]">
            {editionLabel}
          </span>
        )}
      </div>
    </header>
  );
}

export function ThankYouHero({
  badgePrefix = 'For',
  recipientName = 'Clara Bennett',
  heroHeading = 'Some People Make Life More Beautiful.',
  heroSubtext = "And you're one of them. This little surprise is just to say thank you.",
  envelopeSubtext = 'A small note tucked inside for you...',
  onOpenNote,
}) {
  const [envelopeOpen, setEnvelopeOpen] = useState(false);

  const handleOpenSurprise = () => {
    setEnvelopeOpen(true);
    if (onOpenNote) {
      setTimeout(onOpenNote, 420);
    }
  };

  return (
    <section
      className="relative min-h-[82vh] flex items-center justify-center py-14 sm:py-20 px-4 sm:px-6 overflow-hidden"
      style={{
        backgroundImage: 'radial-gradient(rgba(93, 73, 59, 0.045) 1px, transparent 0)',
        backgroundSize: '24px 24px',
      }}
    >
      {/* Floating Botanical Petals */}
      <motion.svg
        animate={{ y: [0, -14, 0], rotate: [0, 8, 0] }}
        transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
        className="absolute top-12 left-8 sm:left-16 w-9 h-9 text-[#D9B5AD] pointer-events-none opacity-75"
        viewBox="0 0 40 40"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M20 4C26 10 32 18 26 28C22 34 14 34 12 26C10 18 14 10 20 4Z" opacity="0.65" />
      </motion.svg>
      <motion.svg
        animate={{ y: [0, -16, 0], rotate: [0, -8, 0] }}
        transition={{ repeat: Infinity, duration: 7.5, delay: 1, ease: 'easeInOut' }}
        className="absolute top-28 right-10 sm:right-24 w-8 h-8 text-[#C5A46D] pointer-events-none opacity-60"
        viewBox="0 0 40 40"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M20 6C28 12 30 22 22 30C16 34 10 28 12 20C14 12 16 8 20 6Z" opacity="0.5" />
      </motion.svg>
      <motion.svg
        animate={{ y: [0, -12, 0], rotate: [0, 6, 0] }}
        transition={{ repeat: Infinity, duration: 8.5, delay: 2, ease: 'easeInOut' }}
        className="absolute bottom-16 left-12 sm:left-28 w-11 h-11 text-[#D9B5AD] pointer-events-none opacity-65"
        viewBox="0 0 40 40"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M18 4C26 8 34 18 26 28C20 35 10 30 10 22C10 14 14 8 18 4Z" opacity="0.5" />
      </motion.svg>

      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Editorial Typography */}
        <div className="lg:col-span-7 flex flex-col items-start gap-5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F6F0E7] border border-[#E3BEB6]">
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#6F5A4B]">
              {badgePrefix}
            </span>
            <EditableText fieldKey="recipientName" label="Recipient Name" as="span" className="font-handwritten text-2xl text-[#5D493B] leading-none">
              {recipientName || 'You'}
            </EditableText>
          </div>

          <EditableText
            fieldKey="heroHeading"
            label="Hero Heading"
            as="h1"
            className="text-4xl sm:text-5xl lg:text-[56px] font-semibold text-[#5D493B] leading-[1.12] tracking-tight"
            style={{ fontFamily: '"Cormorant Garamond", serif' }}
          >
            {heroHeading}
          </EditableText>

          <EditableText fieldKey="heroSubtext" label="Hero Subtitle" as="p" multiline className="text-base sm:text-lg text-[#6F5A4B] max-w-xl leading-relaxed">
            {heroSubtext}
          </EditableText>

          <div className="pt-2">
            <button
              type="button"
              onClick={handleOpenSurprise}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#5D493B] text-[#FFF9F0] px-8 py-3.5 text-sm font-bold tracking-wide shadow-sm transition-transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <span>Open Your Little Surprise ♡</span>
            </button>
          </div>
        </div>

        {/* Right Interactive Illustrated Envelope */}
        <div className="lg:col-span-5 flex justify-center">
          <button
            type="button"
            onClick={() => setEnvelopeOpen((o) => !o)}
            aria-label="Open envelope"
            className="group relative w-full max-w-sm aspect-[4/3] focus:outline-none"
          >
            <div className="relative w-full h-full rounded-2xl bg-[#F4D8C8] border border-[#C5A46D] shadow-md flex items-end justify-center p-5 sm:p-6 overflow-visible">
              {/* Inner Peeking Letter */}
              <motion.div
                animate={envelopeOpen ? { y: -28, opacity: 1 } : { y: 0, opacity: 0.96 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="w-11/12 bg-[#F6F0E7] border border-[#E3BEB6] rounded-md p-4 text-left shadow-sm"
              >
                <p className="font-handwritten text-2xl text-[#5D493B]">
                  Dearest {recipientName || 'Friend'},
                </p>
                <p className="text-xs sm:text-sm text-[#6F5A4B] mt-0.5">
                  {envelopeSubtext}
                </p>
              </motion.div>

              {/* Envelope Flap SVG */}
              <motion.svg
                animate={envelopeOpen ? { rotateX: 180 } : { rotateX: 0 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: 'top center' }}
                className="absolute inset-x-0 top-0 w-full h-1/2 text-[#EFE0D7] drop-shadow-sm pointer-events-none"
                viewBox="0 0 400 160"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <polygon points="0,0 400,0 200,145" fill="currentColor" stroke="#C5A46D" strokeWidth="1.5" />
              </motion.svg>

              {/* Wax Seal */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-[#C5A46D] text-[#271900] border-2 border-[#FFF9F0] flex items-center justify-center shadow-sm transition-transform group-hover:scale-105">
                <Heart size={20} fill="currentColor" />
              </div>
            </div>
            <span className="block mt-3 text-[11px] font-bold uppercase tracking-[0.12em] text-[#6F5A4B]">
              {envelopeOpen ? 'Unsealed with love ♡' : 'Click envelope to unseal'}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}

export function ThankYouLetterSection({
  eyebrow = 'Written With Gratitude',
  heading = 'A Little Note For You',
  recipientName = 'Clara Bennett',
  senderName = 'Maya Lin',
  signOffLabel = 'With all my gratitude',
  letterBody = '',
  letters = null,
  letterPhoto = null,
  letterPhotoCaption = 'A little keepsake for your desk',
}) {
  const [activeTab, setActiveTab] = useState(0);
  const hasTabs = Array.isArray(letters) && letters.length > 0;
  const activeLetter = hasTabs ? letters[activeTab] || letters[0] : null;
  const textToRender = hasTabs ? activeLetter?.body || '' : letterBody;
  const paragraphs = String(textToRender || '')
    .split(/\n\s*\n/)
    .filter(Boolean);

  return (
    <section
      id="thankyou-personal-note"
      className="py-16 sm:py-20 px-4 sm:px-6 bg-[#F6F0E7] border-y border-[#E3BEB6]"
    >
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6F5A4B]">
            {eyebrow}
          </span>
          <EditableText
            fieldKey="letterHeading"
            label="Letter Heading"
            as="h2"
            className="text-3xl sm:text-4xl font-semibold text-[#5D493B] mt-1"
            style={{ fontFamily: '"Cormorant Garamond", serif' }}
          >
            {heading}
          </EditableText>
        </div>

        {hasTabs && (
          <div className="flex flex-wrap items-center justify-center gap-2.5 mb-8" role="tablist">
            {letters.map((item, idx) => {
              const active = idx === activeTab;
              return (
                <button
                  key={item.tabLabel || idx}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(idx)}
                  className={`px-5 py-2.5 rounded-full text-sm font-bold tracking-wide transition-colors ${
                    active
                      ? 'bg-[#5D493B] text-[#FFF9F0]'
                      : 'bg-[#FFF9F0] border border-[#E3BEB6] text-[#5D493B] hover:bg-[#F4D8C8]/40'
                  }`}
                >
                  {item.tabLabel}
                </button>
              );
            })}
          </div>
        )}

        <article
          className="bg-[#FFF9F0] border border-[#E3BEB6] rounded-2xl p-7 sm:p-11 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          style={{
            backgroundImage: 'radial-gradient(rgba(93, 73, 59, 0.04) 1px, transparent 0)',
            backgroundSize: '24px 24px',
          }}
        >
          <div className="lg:col-span-8 flex flex-col gap-4">
            <p className="font-handwritten text-3xl text-[#5D493B]">
              {hasTabs ? activeLetter?.greeting : `Dear ${recipientName || 'You'},`}
            </p>
            <EditableText fieldKey={hasTabs ? `letter${activeTab + 1}Body` : 'letterBody'} label="Letter Content" as="div" multiline className="font-handwritten text-2xl text-[#5D493B] flex flex-col gap-4 leading-snug">
              {paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </EditableText>
            <div className="pt-4 border-t border-[#E3BEB6] flex items-center justify-between">
              <div>
                <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6F5A4B]">
                  {signOffLabel}
                </span>
                <EditableText fieldKey="senderName" label="Your Name" as="span" className="font-handwritten text-3xl text-[#5D493B]">
                  {senderName || 'Someone Who Cares'}
                </EditableText>
              </div>
              <Feather size={24} className="text-[#C5A46D]" />
            </div>
          </div>

          <div className="lg:col-span-4">
            <EditableImage index={0} label="Letter Photo">
              <figure className="bg-[#F6F0E7] border border-[#E3BEB6] rounded-md p-3.5 shadow-sm rotate-1">
                <PhotoOrPlaceholder
                  photo={letterPhoto}
                  alt="Letter keepsake"
                  fallbackLabel={letterPhotoCaption}
                  className="mb-2.5"
                />
                <EditableText fieldKey="letterPhotoCaption" label="Letter Photo Caption" as="figcaption" className="font-handwritten text-xl text-[#6F5A4B] text-center">
                  {letterPhotoCaption}
                </EditableText>
              </figure>
            </EditableImage>
          </div>
        </article>
      </div>
    </section>
  );
}

export function GratitudeCardsSection({
  eyebrow = 'Click Any Card To Reveal',
  heading = "Things I'm Thankful For",
  subtitle = 'Small reminders of why your presence means so much.',
  cards = [],
  variant = 'basic', // 'basic' | 'premium' | 'ultimate'
}) {
  const [openedMap, setOpenedMap] = useState({});

  const toggleCard = (idx) => {
    setOpenedMap((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const getColSpan = (idx, total) => {
    if (variant === 'basic') {
      if (idx === 0) return 'md:col-span-7';
      if (idx === 1) return 'md:col-span-5';
      return 'md:col-span-12';
    }
    if (variant === 'premium') {
      if (idx === 0) return 'md:col-span-7';
      if (idx === 1) return 'md:col-span-5';
      if (idx === total - 1) return 'md:col-span-12';
      return 'md:col-span-4';
    }
    // ultimate (10 cards)
    if (idx === 0 || idx === 1) return 'md:col-span-6';
    if (idx >= 2 && idx <= 4) return 'md:col-span-4';
    if (idx >= 5 && idx <= 8) return 'md:col-span-3';
    return 'md:col-span-12';
  };

  const getSurfaceClass = (idx) => {
    const cycle = [
      'bg-[#F4D8C8] border-[#C5A46D]',
      'bg-[#F6F0E7] border-[#E3BEB6]',
      'bg-[#EFE0D7] border-[#E3BEB6]',
      'bg-[#F6F0E7] border-[#C5A46D]',
    ];
    return cycle[idx % cycle.length];
  };

  return (
    <section className="py-16 sm:py-20 px-4 sm:px-6 bg-[#FFF9F0]">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6F5A4B]">
              {eyebrow}
            </span>
            <h2
              className="text-3xl sm:text-4xl font-semibold text-[#5D493B] mt-1"
              style={{ fontFamily: '"Cormorant Garamond", serif' }}
            >
              {heading}
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#6F5A4B] max-w-sm">{subtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5 items-stretch">
          {cards.map((card, idx) => {
            const isOpened = Boolean(openedMap[idx]);
            const Icon = CARD_ICONS[card.icon] || Heart;
            const isLastBanner = idx === cards.length - 1 && (variant !== 'ultimate' || cards.length === 10);

            return (
              <div key={idx} className={getColSpan(idx, cards.length)}>
                <button
                  type="button"
                  onClick={() => toggleCard(idx)}
                  aria-expanded={isOpened}
                  className={`w-full h-full text-left border rounded-2xl p-6 sm:p-7 flex ${
                    isLastBanner ? 'flex-col md:flex-row md:items-center justify-between' : 'flex-col justify-between'
                  } gap-4 transition-transform hover:-translate-y-1 ${getSurfaceClass(idx)}`}
                >
                  {isLastBanner ? (
                    <>
                      <div className="flex items-start sm:items-center gap-4">
                        <Icon size={26} className="text-[#5D493B] shrink-0 mt-0.5 sm:mt-0" />
                        <div>
                          <h3
                            className="text-xl font-semibold text-[#5D493B]"
                            style={{ fontFamily: '"Cormorant Garamond", serif' }}
                          >
                            {card.title}
                          </h3>
                          <AnimatePresence>
                            {isOpened && (
                              <motion.p
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="font-handwritten text-2xl text-[#5D493B] mt-1.5"
                              >
                                {card.message}
                              </motion.p>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>
                      <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#6F5A4B] shrink-0">
                        {isOpened ? 'Opened ♡' : 'Tap to open'}
                      </span>
                    </>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-3">
                        <Icon size={24} className={idx % 2 === 0 ? 'text-[#5D493B]' : 'text-[#C5A46D]'} />
                        <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#6F5A4B]">
                          {isOpened ? 'Opened ♡' : 'Tap to open'}
                        </span>
                      </div>
                      <div>
                        <h3
                          className="text-xl font-semibold text-[#5D493B]"
                          style={{ fontFamily: '"Cormorant Garamond", serif' }}
                        >
                          {card.title}
                        </h3>
                        <AnimatePresence>
                          {isOpened && (
                            <motion.p
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="font-handwritten text-2xl text-[#5D493B] mt-2 leading-snug"
                            >
                              {card.message}
                            </motion.p>
                          )}
                        </AnimatePresence>
                      </div>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function PolaroidMemoriesSection({
  eyebrow = 'Captured Moments',
  heading = 'Our Little Memories',
  photos = [],
  captions = [],
  maxPhotos = 2,
  withTimelineFilter = false,
}) {
  const [seasonFilter, setSeasonFilter] = useState('all');

  const items = Array.from({ length: maxPhotos }).map((_, idx) => {
    const userPhoto = Array.isArray(photos) ? photos[idx] : null;
    const cap = captions[idx] || {};
    return {
      idx,
      photo: userPhoto,
      date: userPhoto?.date || cap.date || `Memory ${idx + 1}`,
      title: userPhoto?.caption || cap.title || `Cherished moment #${idx + 1}`,
      note: cap.note || '',
      season: cap.season || (idx < 4 ? 'autumn' : idx < 8 ? 'winter' : 'spring'),
    };
  });

  const visibleItems =
    withTimelineFilter && seasonFilter !== 'all'
      ? items.filter((item) => item.season === seasonFilter)
      : items;

  const gridClass =
    maxPhotos <= 2
      ? 'grid-cols-1 md:grid-cols-2 max-w-5xl mx-auto'
      : maxPhotos <= 6
      ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto'
      : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4 max-w-6xl mx-auto';

  return (
    <section className="py-16 sm:py-20 px-4 sm:px-6 bg-[#F6F0E7] border-y border-[#E3BEB6]">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6F5A4B]">
            {eyebrow}
          </span>
          <EditableText
            fieldKey="letterHeading"
            label="Letter Heading"
            as="h2"
            className="text-3xl sm:text-4xl font-semibold text-[#5D493B] mt-1"
            style={{ fontFamily: '"Cormorant Garamond", serif' }}
          >
            {heading}
          </EditableText>
        </div>

        {withTimelineFilter && (
          <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
            {[
              { id: 'all', label: `All ${maxPhotos}` },
              { id: 'autumn', label: 'Autumn 2025' },
              { id: 'winter', label: 'Winter 2025' },
              { id: 'spring', label: 'Spring 2026' },
            ].map((tab) => {
              const active = seasonFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSeasonFilter(tab.id)}
                  className={`px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-[0.1em] transition-colors ${
                    active
                      ? 'bg-[#5D493B] text-[#FFF9F0]'
                      : 'bg-[#FFF9F0] border border-[#E3BEB6] text-[#5D493B]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}

        <div className={`grid gap-6 sm:gap-8 items-start ${gridClass}`}>
          {visibleItems.map((item) => {
            const rotateClass = item.idx % 2 === 0 ? '-rotate-1' : 'rotate-1';
            const PinIcon = item.idx % 2 === 0 ? Pin : Bookmark;
            return (
              <article
                key={item.idx}
                className={`bg-[#FFF9F0] border border-[#E3BEB6] rounded-md p-4 sm:p-5 shadow-sm ${rotateClass} hover:rotate-0 transition-transform`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2 py-0.5 rounded bg-[#F4D8C8]/70 text-[11px] font-bold uppercase tracking-[0.08em] text-[#6F5A4B]">
                    {item.date}
                  </span>
                  <PinIcon size={15} className="text-[#C5A46D]" />
                </div>
                <EditableImage index={item.idx} label={`Memory Photo #${item.idx + 1}`}>
                  <PhotoOrPlaceholder
                    photo={item.photo}
                    alt={item.title}
                    fallbackLabel={item.title}
                    aspectClass={maxPhotos <= 2 ? 'aspect-[4/3]' : 'aspect-square'}
                    className="mb-3"
                  />
                </EditableImage>
                <h3 className="font-handwritten text-2xl text-[#5D493B] leading-snug">
                  {item.title}
                </h3>
                {item.note && (
                  <p className="text-xs sm:text-sm text-[#6F5A4B] mt-1">{item.note}</p>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function OneLastThingReveal({
  eyebrow = 'One Last Thing',
  heading = 'Before You Go...',
  buttonTitle = 'Tap to open your hidden note',
  buttonSubtitle = 'Sealed with champagne gold',
  hiddenMessage = '',
}) {
  const [revealed, setRevealed] = useState(false);

  return (
    <section className="py-16 sm:py-20 px-4 sm:px-6 bg-[#F6F0E7] border-y border-[#E3BEB6]">
      <div className="max-w-3xl mx-auto text-center">
        <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6F5A4B]">
          {eyebrow}
        </span>
        <h2
          className="text-3xl sm:text-4xl font-semibold text-[#5D493B] mt-1 mb-8"
          style={{ fontFamily: '"Cormorant Garamond", serif' }}
        >
          {heading}
        </h2>

        <button
          type="button"
          onClick={() => setRevealed((r) => !r)}
          aria-expanded={revealed}
          className="mx-auto bg-[#FFF9F0] border-2 border-[#C5A46D] rounded-2xl px-8 py-7 shadow-sm flex flex-col items-center gap-3 transition-transform hover:-translate-y-1"
        >
          <span className="w-16 h-16 rounded-full bg-[#F4D8C8] flex items-center justify-center text-[#5D493B]">
            <Gift size={28} />
          </span>
          <span
            className="text-xl font-semibold text-[#5D493B]"
            style={{ fontFamily: '"Cormorant Garamond", serif' }}
          >
            {buttonTitle}
          </span>
          <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#6F5A4B]">
            {revealed ? 'Opened ♡' : buttonSubtitle}
          </span>
        </button>

        <AnimatePresence>
          {revealed && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mt-8 bg-[#FFF9F0] border border-[#C5A46D] rounded-2xl p-7 shadow-sm text-center"
            >
              <EditableText fieldKey="hiddenMessage" label="Hidden Message" as="p" multiline className="font-handwritten text-3xl text-[#5D493B] leading-snug">
                {hiddenMessage}
              </EditableText>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

export function ThankYouClosingSection({
  closingPhoto = null,
  closingHeading = 'Thank You For Being You. ♡',
  closingMessage = 'Some feelings are difficult to express, but I hope this little surprise says enough.',
  recipientName = 'Clara Bennett',
  senderName = 'Maya Lin',
}) {
  return (
    <section
      className="py-16 sm:py-24 px-4 sm:px-6 bg-[#FFF9F0]"
      style={{
        backgroundImage: 'radial-gradient(rgba(93, 73, 59, 0.045) 1px, transparent 0)',
        backgroundSize: '24px 24px',
      }}
    >
      <div className="max-w-4xl mx-auto text-center flex flex-col items-center gap-6">
        <div className="w-full max-w-md rounded-2xl overflow-hidden border border-[#E3BEB6] bg-[#F6F0E7] p-4 shadow-sm">
          <PhotoOrPlaceholder
            photo={closingPhoto}
            alt="Keepsake closing moment"
            fallbackLabel="Warmest gratitude"
            aspectClass="aspect-[4/3]"
          />
        </div>

        <EditableText
          fieldKey="closingHeading"
          label="Closing Heading"
          as="h2"
          className="text-4xl sm:text-5xl font-semibold text-[#5D493B] mt-2"
          style={{ fontFamily: '"Cormorant Garamond", serif' }}
        >
          {closingHeading}
        </EditableText>

        <EditableText fieldKey="closingMessage" label="Closing Message" as="p" multiline className="text-base sm:text-lg text-[#6F5A4B] max-w-xl leading-relaxed">
          {closingMessage}
        </EditableText>

        <div className="pt-5 flex items-center gap-6 border-t border-[#E3BEB6]">
          <div className="text-left">
            <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6F5A4B]">
              For
            </span>
            <span className="font-handwritten text-2xl text-[#5D493B]">
              {recipientName || 'You'}
            </span>
          </div>
          <Heart size={18} className="text-[#C5A46D]" fill="currentColor" />
          <div className="text-right">
            <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6F5A4B]">
              From
            </span>
            <span className="font-handwritten text-2xl text-[#5D493B]">
              {senderName || 'Someone Grateful'}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

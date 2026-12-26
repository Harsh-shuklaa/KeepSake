import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, SkipBack, SkipForward, Heart } from 'lucide-react';
import { EditableText, EditableImage, useStudioEdit } from '../../studio/StudioEditContext';
import CroppedPhoto from '../../studio/CroppedPhoto';

const DEFAULT_HERO_PHOTO = '/valentine-stitch/love_letter_2.jpg';

const DEFAULT_CARTES = [
  { url: '/valentine-stitch/love_letter_1.jpg', caption: 'Croissants & café crème at dawn' },
  { url: '/valentine-stitch/world_1.jpg', caption: 'Two chairs on Rue des Martyrs' },
  { url: '/valentine-stitch/love_letter_3.jpg', caption: 'A postcard tucked in your coat' },
  { url: '/valentine-stitch/world_2.jpg', caption: 'Rainy afternoon along the Seine' },
  { url: '/valentine-stitch/love_letter_4.jpg', caption: 'Sunlit benches & quiet laughter' },
  { url: '/valentine-stitch/world_3.jpg', caption: 'Strawberries beside the fountain' },
  { url: '/valentine-stitch/love_letter_5.jpg', caption: 'Bookshops & pressed violets' },
  { url: '/valentine-stitch/world_4.jpg', caption: 'Warm lamps in our small studio' },
  { url: '/valentine-stitch/midnight_1.jpg', caption: 'A midnight toast in Montmartre' },
  { url: '/valentine-stitch/world_5.jpg', caption: 'Dusk turning pink over rooftops' },
  { url: '/valentine-stitch/love_letter_6.jpg', caption: 'Candlelight & whispered promises' },
  { url: '/valentine-stitch/world_6.jpg', caption: 'Fresh stems from the corner florist' },
];

const DEFAULT_SOUVENIRS = [
  { roman: 'Souvenir I', title: 'Café de Flore Morning', note: 'Shared one croissant and talked until the morning fog lifted.' },
  { roman: 'Souvenir II', title: 'Left Bank Bookshop', note: 'Found an old poetry paperback with a folded rose petal inside.' },
  { roman: 'Souvenir III', title: 'Rain On Pont Neuf', note: 'We lost our umbrella and decided walking slow was better anyway.' },
  { roman: 'Souvenir IV', title: 'Bakery Window Stops', note: 'You always pointed out every pastry like we had never eaten before.' },
  { roman: 'Souvenir V', title: 'Evening Jazz Record', note: 'Soft vinyl crackle, two warm mugs, and nowhere else to be.' },
];

const MIXTAPE_TRACKS = [
  { title: 'La Vie En Rose (Side A)', artist: 'Evening Vinyl · 03:24' },
  { title: 'Sunday In Montmartre', artist: 'Acoustic Tape · 02:58' },
  { title: 'Letters By The Seine', artist: 'Slow Waltz · 04:12' },
];

const getPhotoEntry = (photos, index) => {
  const raw = Array.isArray(photos) ? photos[index] : null;
  if (!raw) return null;
  if (typeof raw === 'string') return raw ? { url: raw, caption: '', crop: null } : null;
  const url = raw.url || raw.src || '';
  return url ? { url, caption: raw.caption || '', crop: raw.crop || null } : null;
};

const FONT_SERIF = { fontFamily: '"Cormorant Garamond", Georgia, serif' };
const FONT_SCRIPT = { fontFamily: '"Caveat", cursive' };
const FONT_BODY = { fontFamily: '"Varela Round", system-ui, sans-serif' };

const PostageStamp = ({ label = 'PARIS', price = '79₹' }) => (
  <div
    className="w-20 h-24 border-2 border-dashed p-1.5 flex flex-col items-center justify-between rounded-[2px] shrink-0 rotate-2"
    style={{ borderColor: '#7A2332', backgroundColor: '#FBE8EC' }}
    aria-hidden="true"
  >
    <span className="text-[10px] font-semibold tracking-[0.18em] uppercase" style={{ color: '#7A2332' }}>
      {label}
    </span>
    <Heart size={18} className="fill-[#7A2332]" style={{ color: '#7A2332' }} />
    <span className="text-[10px] font-semibold tracking-[0.14em]" style={{ color: '#6E4B45' }}>
      {price}
    </span>
  </div>
);

const TheParisianLoveStoryTemplate = ({ surprise = {}, isPreview = false }) => {
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackIdx, setTrackIdx] = useState(0);
  const audioRef = useRef(null);
  const { isEditable } = useStudioEdit();

  const cfg = surprise?.config || {};
  const tc = cfg.templateContent || {};
  const musicUrl = tc.musicUrl || cfg.musicUrl || '';

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !musicUrl) return;
    if (isPlaying) {
      audio.play().catch(() => setIsPlaying(false));
    } else {
      audio.pause();
    }
  }, [isPlaying, musicUrl, trackIdx]);
  const photos = Array.isArray(surprise?.photos) ? surprise.photos : [];
  const showDemoFallback = isPreview && !isEditable;

  const recipientName =
    tc.recipientName || surprise?.receiverName || (showDemoFallback ? 'Clara & Jules' : 'Recipient Name');
  const senderName =
    tc.senderName || surprise?.senderName || (showDemoFallback ? 'Toujours, Kabir' : 'Your Name');
  const openingTitle = tc.heading || surprise?.title || 'Bonjour, Mon Amour';
  const heroQuote =
    tc.heroQuote ||
    '“If I could mail you every quiet morning we shared, the postman would run out of ink.”';
  const heroSignoff = tc.heroSignoff || 'Sent with love from my heart to yours.';
  const galleryHeading = tc.galleryHeading || 'Douze Cartes Postales';
  const souvenirsHeading = tc.souvenirsHeading || 'Café Memory Cards';
  const letterSalutation = tc.letterSalutation || `Mon cher ${recipientName.split(' ')[0] || 'amour'},`;
  const letterContent =
    tc.letterContent ||
    'There is a softness to life with you that feels like an old French postcard tucked inside a favourite book. Thank you for turning simple coffee walks into souvenirs I want to keep forever.\n\nMay every season ahead taste like warm brioche and effortless laughter.';
  const closingMessage =
    tc.finalMessage ||
    '“No matter which city holds us next, every road leads quietly back to you.”';

  // Slot 0 = Postcard hero photo; slots 1..12 = 12 independent Carte photo slots
  const heroPhotoEntry = getPhotoEntry(photos, 0);
  const heroDisplayUrl = heroPhotoEntry?.url || (showDemoFallback ? DEFAULT_HERO_PHOTO : '');
  const currentTrack = MIXTAPE_TRACKS[trackIdx];

  return (
    <div
      className="min-h-screen w-full flex flex-col overflow-x-hidden antialiased parisian-paper-texture"
      style={{ color: '#2F1F21', ...FONT_BODY }}
    >
      {/* Top Airmail Stripe */}
      <div className="w-full h-2.5 parisian-airmail-stripe" />

      <header
        className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-4 sm:py-6 flex items-center justify-between border-b"
        style={{ borderColor: '#DCC4BE' }}
      >
        <span
          className="text-[12px] tracking-[0.2em] uppercase"
          style={{ ...FONT_SERIF, color: '#7A2332', fontWeight: 600 }}
        >
          Par Avion · Keepsake
        </span>
        <span
          className="px-3 py-1 rounded-full text-[11px] uppercase tracking-[0.14em]"
          style={{ backgroundColor: '#FBE4E9', color: '#7A2332' }}
        >
          {isEditable ? 'Editing Live' : 'Parisian Edition'}
        </span>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-16 flex flex-col gap-14 sm:gap-20">
        {/* 1. Bonjour-style Romantic Opening */}
        <section className="text-center flex flex-col items-center gap-4">
          <span
            className="text-[12px] uppercase tracking-[0.22em]"
            style={{ color: '#6E4B45' }}
          >
            Par Avion · 14 Février
          </span>
          <EditableText
            fieldKey="heading"
            label="Opening Heading"
            as="h1"
            className="text-[42px] sm:text-[72px] leading-[46px] sm:leading-[76px] font-semibold italic text-balance"
            style={{ ...FONT_SERIF, color: '#7A2332' }}
          >
            {openingTitle}
          </EditableText>
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <span className="text-[13px] uppercase tracking-[0.16em]" style={{ color: '#6E4B45' }}>
              To
            </span>
            <EditableText
              fieldKey="recipientName"
              label="Recipient Name"
              as="span"
              className="text-[30px] sm:text-[36px] leading-none border-b border-dashed px-2"
              style={{ ...FONT_SCRIPT, color: '#2F1F21', borderColor: '#7A2332' }}
            >
              {recipientName}
            </EditableText>
          </div>
        </section>

        {/* 2. Postcard-Inspired Hero Section */}
        <section
          className="rounded-[6px] border overflow-hidden shadow-[0_18px_45px_rgba(47,31,33,0.08)]"
          style={{ backgroundColor: '#FFFDF9', borderColor: '#D6BCB5' }}
        >
          <div className="w-full h-2 parisian-airmail-stripe" />
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 p-5 sm:p-8 items-center">
            <div className="md:col-span-6">
              <EditableImage
                index={0}
                label="Postcard Hero Photo"
                className="aspect-[4/3] w-full overflow-hidden rounded-[4px] border"
              >
                {heroDisplayUrl ? (
                  <CroppedPhoto
                    src={heroDisplayUrl}
                    crop={heroPhotoEntry?.crop}
                    alt={heroQuote}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div
                    className="w-full h-full flex flex-col items-center justify-center gap-2 border border-dashed p-5 text-center"
                    style={{ backgroundColor: '#FBE8EC', borderColor: '#C8A1A8' }}
                  >
                    <span className="material-symbols-outlined text-[30px]" style={{ color: '#7A2332' }}>
                      add_photo_alternate
                    </span>
                    <span className="text-[11px] uppercase tracking-[0.14em]" style={{ color: '#7A2332' }}>
                      Postcard Photo
                    </span>
                  </div>
                )}
              </EditableImage>
            </div>

            <div className="md:col-span-6 flex flex-col gap-4 md:border-l md:pl-8" style={{ borderColor: '#E5CFC9' }}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <span className="text-[11px] uppercase tracking-[0.2em]" style={{ color: '#6E4B45' }}>
                    Carte Postale
                  </span>
                  <span className="text-[28px] leading-none" style={{ ...FONT_SCRIPT, color: '#7A2332' }}>
                    Paris, Mon Amour
                  </span>
                </div>
                <PostageStamp />
              </div>

              <EditableText
                fieldKey="heroQuote"
                label="Postcard Quote"
                as="blockquote"
                multiline
                className="text-[20px] sm:text-[24px] leading-[28px] sm:leading-[32px] italic"
                style={{ ...FONT_SERIF, color: '#2F1F21' }}
              >
                {heroQuote}
              </EditableText>

              <EditableText
                fieldKey="heroSignoff"
                label="Postcard Sign-off"
                as="p"
                className="text-[14px]"
                style={{ color: '#6E4B45' }}
              >
                {heroSignoff}
              </EditableText>

              <EditableText
                fieldKey="senderName"
                label="Sender Signature"
                as="span"
                className="text-[28px] leading-none self-end"
                style={{ ...FONT_SCRIPT, color: '#7A2332' }}
              >
                {senderName}
              </EditableText>
            </div>
          </div>
        </section>

        {/* 3. Editorial 12-Photo Memory Collage (Carte 01–Carte 12: 4-col desktop, 2-col mobile) */}
        <section className="flex flex-col gap-6 sm:gap-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b pb-3 gap-2" style={{ borderColor: '#DCC4BE' }}>
            <div>
              <span className="text-[11px] uppercase tracking-[0.2em]" style={{ color: '#6E4B45' }}>
                Memory Collage
              </span>
              <EditableText
                fieldKey="galleryHeading"
                label="Gallery Heading"
                as="h2"
                className="text-[32px] sm:text-[42px] leading-tight italic font-semibold"
                style={{ ...FONT_SERIF, color: '#7A2332' }}
              >
                {galleryHeading}
              </EditableText>
            </div>
            <span className="text-[11px] uppercase tracking-[0.16em]" style={{ color: '#6E4B45' }}>
              Carte 01 — Carte 12
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 items-stretch">
            {DEFAULT_CARTES.map((fallback, idx) => {
              const slotIndex = idx + 1;
              const label = `Carte ${String(slotIndex).padStart(2, '0')}`;
              const captionKey = `caption${slotIndex}`;
              const userPhoto = getPhotoEntry(photos, slotIndex);
              const displayUrl = userPhoto?.url || (showDemoFallback ? fallback.url : '');
              if (!isEditable && !isPreview && !displayUrl) return null;
              const rawCaption = tc[captionKey] || userPhoto?.caption || (showDemoFallback ? fallback.caption : '');
              const captionText = rawCaption || (isEditable ? `Note for ${label}` : '');

              return (
                <article
                  key={`paris-carte-${slotIndex}`}
                  className={`p-2 sm:p-3 pb-4 rounded-[4px] border shadow-sm flex flex-col justify-between gap-2 ${
                    idx % 2 === 0 ? '-rotate-1' : 'rotate-1'
                  } hover:rotate-0 transition-transform duration-200`}
                  style={{ backgroundColor: '#FFFDF9', borderColor: '#DFC7C1' }}
                >
                  <EditableImage
                    index={slotIndex}
                    label={label}
                    className="aspect-square w-full overflow-hidden rounded-[2px]"
                  >
                    {displayUrl ? (
                      <CroppedPhoto
                        src={displayUrl}
                        crop={userPhoto?.crop}
                        alt={captionText || label}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div
                        className="w-full h-full flex flex-col items-center justify-center gap-1 border border-dashed p-2 text-center"
                        style={{ backgroundColor: '#FBE8EC', borderColor: '#C8A1A8' }}
                      >
                        <span className="material-symbols-outlined text-[22px]" style={{ color: '#7A2332' }}>
                          add_photo_alternate
                        </span>
                        <span className="text-[10px] uppercase tracking-[0.12em]" style={{ color: '#7A2332' }}>
                          {label}
                        </span>
                      </div>
                    )}
                  </EditableImage>
                  {(captionText || isEditable) && (
                    <div className="flex flex-col">
                      <EditableText
                        fieldKey={captionKey}
                        label={`${label} Caption`}
                        as="p"
                        className="text-[19px] sm:text-[21px] leading-[23px]"
                        style={{ ...FONT_SCRIPT, color: '#2F1F21' }}
                      >
                        {captionText}
                      </EditableText>
                      {isEditable && (
                        <span className="text-[10px] uppercase tracking-[0.14em]" style={{ color: '#6E4B45' }}>
                          {label}
                        </span>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* 4. Five Personalized Café Memory Cards (Souvenir I–V) */}
        <section className="flex flex-col gap-6">
          <div className="text-center">
            <span className="text-[11px] uppercase tracking-[0.2em]" style={{ color: '#6E4B45' }}>
              Cinq Souvenirs
            </span>
            <EditableText
              fieldKey="souvenirsHeading"
              label="Souvenirs Heading"
              as="h2"
              className="text-[32px] sm:text-[42px] italic font-semibold"
              style={{ ...FONT_SERIF, color: '#7A2332' }}
            >
              {souvenirsHeading}
            </EditableText>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {DEFAULT_SOUVENIRS.map((s, idx) => {
              const n = idx + 1;
              return (
                <article
                  key={`souvenir-${n}`}
                  className="p-5 rounded-[6px] border flex flex-col gap-2 shadow-sm"
                  style={{
                    backgroundColor: idx % 2 === 0 ? '#FFFDF9' : '#FBE8EC',
                    borderColor: '#DCC4BE',
                  }}
                >
                  <span className="text-[11px] uppercase tracking-[0.16em]" style={{ color: '#7A2332' }}>
                    {s.roman}
                  </span>
                  <EditableText
                    fieldKey={`souvenir${n}Title`}
                    label={`${s.roman} Title`}
                    as="h3"
                    className="text-[22px] leading-[26px] font-semibold italic"
                    style={{ ...FONT_SERIF, color: '#2F1F21' }}
                  >
                    {tc[`souvenir${n}Title`] || s.title}
                  </EditableText>
                  <EditableText
                    fieldKey={`souvenir${n}Note`}
                    label={`${s.roman} Note`}
                    as="p"
                    multiline
                    className="text-[13px] leading-[20px]"
                    style={{ color: '#5E4442' }}
                  >
                    {tc[`souvenir${n}Note`] || s.note}
                  </EditableText>
                </article>
              );
            })}
          </div>
        </section>

        {/* 5. Interactive French Envelope & Editable Love Letter */}
        <section
          className="rounded-[6px] border p-6 sm:p-10 flex flex-col items-center gap-5"
          style={{ backgroundColor: '#FBE8EC', borderColor: '#D6BCB5' }}
        >
          <span className="text-[11px] uppercase tracking-[0.2em]" style={{ color: '#7A2332' }}>
            Lettre D&apos;Amour
          </span>
          <div
            className={`relative w-full max-w-xl pt-8 sm:pt-10 pb-2 sm:pb-4 flex flex-col items-center ${
              envelopeOpen ? 'love-letter-envelope-open' : ''
            }`}
          >
            <div
              className="love-letter-envelope-card w-11/12 border p-4 sm:p-5 rounded-[4px] shadow-md z-10 text-center"
              style={{ backgroundColor: '#FFFDF9', borderColor: '#D6BCB5' }}
            >
              <p className="text-[24px] leading-tight" style={{ ...FONT_SCRIPT, color: '#7A2332' }}>
                {envelopeOpen ? 'Voici ma lettre…' : 'Par Avion · Tap to unseal'}
              </p>
            </div>
            <div
              className="relative w-full h-36 sm:h-44 border rounded-[4px] shadow-sm overflow-hidden -mt-8 z-20 flex flex-col items-center justify-end pb-4"
              style={{ backgroundColor: '#F3D8DF', borderColor: '#D6BCB5' }}
            >
              <div
                className="love-letter-envelope-flap absolute top-0 left-0 right-0 h-20 border-b"
                style={{
                  backgroundColor: '#EBC8D1',
                  borderColor: '#D6BCB5',
                  clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                }}
              />
              <button
                type="button"
                onClick={() => setEnvelopeOpen((prev) => !prev)}
                className="relative z-30 inline-flex items-center gap-2 px-7 py-3 rounded-full text-[12px] uppercase tracking-[0.16em] shadow-md transition hover:opacity-90"
                style={{ backgroundColor: '#7A2332', color: '#FFFDF9' }}
              >
                <span className="material-symbols-outlined text-[16px]">
                  {envelopeOpen ? 'drafts' : 'mail'}
                </span>
                <span>{envelopeOpen ? 'Fermer La Lettre' : 'Ouvrir L’Enveloppe'}</span>
              </button>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {(envelopeOpen || isEditable) && (
              <motion.article
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="w-full max-w-2xl p-6 sm:p-9 rounded-[4px] border shadow-sm flex flex-col gap-4"
                style={{ backgroundColor: '#FFFDF9', borderColor: '#D6BCB5' }}
              >
                <EditableText
                  fieldKey="letterSalutation"
                  label="Letter Salutation"
                  as="h3"
                  className="text-[32px] leading-none"
                  style={{ ...FONT_SCRIPT, color: '#7A2332' }}
                >
                  {letterSalutation}
                </EditableText>
                <EditableText
                  fieldKey="letterContent"
                  label="French Love Letter"
                  as="p"
                  multiline
                  className="text-[15px] leading-[26px] whitespace-pre-line"
                  style={{ color: '#3F2D30' }}
                >
                  {letterContent}
                </EditableText>
                <EditableText
                  fieldKey="senderName"
                  label="Letter Signature"
                  as="span"
                  className="text-[30px] leading-none self-end"
                  style={{ ...FONT_SCRIPT, color: '#7A2332' }}
                >
                  {senderName}
                </EditableText>
              </motion.article>
            )}
          </AnimatePresence>
        </section>

        {/* 6. Interactive Cassette-Inspired Music Player */}
        <section className="max-w-xl mx-auto w-full">
          {musicUrl && <audio ref={audioRef} src={musicUrl} loop preload="metadata" />}
          <div
            className="rounded-[12px] p-5 sm:p-6 border-2 shadow-lg flex flex-col gap-4"
            style={{ backgroundColor: '#2F1F21', borderColor: '#6E4B45', color: '#FBF5EE' }}
          >
            <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em]" style={{ color: '#F2C6CE' }}>
              <span>Mixtape · Side A</span>
              <span>{isPlaying ? (musicUrl ? 'Now Playing' : 'Spinning (Visual)') : musicUrl ? 'Paused' : 'No Track Selected'}</span>
            </div>

            {/* Cassette Window with Spinning Reels */}
            <div
              className="rounded-[8px] px-5 py-4 flex items-center justify-between gap-4 border"
              style={{ backgroundColor: '#FBF5EE', borderColor: '#D6BCB5', color: '#2F1F21' }}
            >
              <div
                className={`w-12 h-12 rounded-full border-4 flex items-center justify-center ${
                  isPlaying ? 'cassette-reel-spinning' : ''
                }`}
                style={{ borderColor: '#7A2332', backgroundColor: '#FBE8EC' }}
              >
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: '#2F1F21' }} />
              </div>

              <div className="flex-1 text-center min-w-0">
                <p
                  className="text-[18px] leading-tight italic font-semibold truncate"
                  style={{ ...FONT_SERIF, color: '#7A2332' }}
                >
                  {currentTrack.title}
                </p>
                <p className="text-[11px] truncate" style={{ color: '#6E4B45' }}>
                  {currentTrack.artist}
                </p>
              </div>

              <div
                className={`w-12 h-12 rounded-full border-4 flex items-center justify-center ${
                  isPlaying ? 'cassette-reel-spinning' : ''
                }`}
                style={{ borderColor: '#7A2332', backgroundColor: '#FBE8EC' }}
              >
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: '#2F1F21' }} />
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-4">
              <button
                type="button"
                aria-label="Previous track"
                onClick={() =>
                  setTrackIdx((i) => (i - 1 + MIXTAPE_TRACKS.length) % MIXTAPE_TRACKS.length)
                }
                className="w-10 h-10 rounded-full border flex items-center justify-center hover:bg-white/10 transition"
                style={{ borderColor: '#6E4B45' }}
              >
                <SkipBack size={16} />
              </button>
              <button
                type="button"
                aria-label={isPlaying ? 'Pause cassette' : 'Play cassette'}
                onClick={() => setIsPlaying((p) => !p)}
                className="w-12 h-12 rounded-full flex items-center justify-center shadow-md transition hover:scale-105"
                style={{ backgroundColor: '#F2C6CE', color: '#2F1F21' }}
              >
                {isPlaying ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
              </button>
              <button
                type="button"
                aria-label="Next track"
                onClick={() => setTrackIdx((i) => (i + 1) % MIXTAPE_TRACKS.length)}
                className="w-10 h-10 rounded-full border flex items-center justify-center hover:bg-white/10 transition"
                style={{ borderColor: '#6E4B45' }}
              >
                <SkipForward size={16} />
              </button>
            </div>
          </div>
        </section>

        {/* 7. Final Romantic Closing Postcard */}
        <section
          className="rounded-[6px] border overflow-hidden text-center shadow-md"
          style={{ backgroundColor: '#FFFDF9', borderColor: '#D6BCB5' }}
        >
          <div className="w-full h-2 parisian-airmail-stripe" />
          <div className="p-8 sm:p-12 flex flex-col items-center gap-4">
            <span className="text-[11px] uppercase tracking-[0.22em]" style={{ color: '#6E4B45' }}>
              Avec Amour · Closing Postcard
            </span>
            <EditableText
              fieldKey="finalMessage"
              label="Closing Postcard Message"
              as="h2"
              multiline
              className="text-[28px] sm:text-[42px] leading-[34px] sm:leading-[48px] italic font-semibold max-w-2xl"
              style={{ ...FONT_SERIF, color: '#7A2332' }}
            >
              {closingMessage}
            </EditableText>
            <EditableText
              fieldKey="senderName"
              label="Closing Signature"
              as="span"
              className="text-[34px] leading-none"
              style={{ ...FONT_SCRIPT, color: '#6E4B45' }}
            >
              {senderName}
            </EditableText>
          </div>
        </section>
      </main>

      <footer
        className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-5 border-t flex flex-col sm:flex-row items-center justify-between gap-2 text-center"
        style={{ borderColor: '#DCC4BE' }}
      >
        <span className="text-[11px] uppercase tracking-[0.18em]" style={{ color: '#7A2332' }}>
          Keepsake · The Parisian Love Story
        </span>
        <span className="text-[11px] uppercase tracking-[0.18em]" style={{ color: '#6E4B45' }}>
          French Vintage Editorial
        </span>
      </footer>
    </div>
  );
};

export default TheParisianLoveStoryTemplate;

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Sparkles, ArrowDown } from 'lucide-react';
import { EditableText, EditableImage, useStudioEdit } from '../../studio/StudioEditContext';
import CroppedPhoto from '../../studio/CroppedPhoto';

const DEFAULT_HERO_PHOTO = '/valentine-stitch/love_letter_6.jpg';

const DEFAULT_GALLERY_PHOTOS = [
  { url: '/valentine-stitch/love_letter_1.jpg', caption: 'Slow Sunday mornings over warm coffee' },
  { url: '/valentine-stitch/love_letter_2.jpg', caption: 'Golden hour walks hand in hand' },
  { url: '/valentine-stitch/love_letter_3.jpg', caption: 'Handwritten notes saved in linen drawers' },
  { url: '/valentine-stitch/love_letter_4.jpg', caption: 'Garden laughter that never fades' },
  { url: '/valentine-stitch/love_letter_5.jpg', caption: 'Quiet chapters & pressed roses' },
  { url: '/valentine-stitch/love_letter_6.jpg', caption: 'A candlelit toast just for two' },
  { url: '/valentine-stitch/world_1.jpg', caption: 'Our favourite sunlit café corner' },
  { url: '/valentine-stitch/world_2.jpg', caption: 'Chasing rain clouds down the coast' },
  { url: '/valentine-stitch/world_3.jpg', caption: 'Strawberries & laughter on the grass' },
  { url: '/valentine-stitch/world_4.jpg', caption: 'Warm fairy lights at home' },
  { url: '/valentine-stitch/world_5.jpg', caption: 'Pastel skies beside the quiet sea' },
  { url: '/valentine-stitch/world_6.jpg', caption: 'Wildflowers gathered on a Sunday' },
];

const DEFAULT_TIMELINE = [
  {
    date: 'Chapter I · First Glance',
    title: 'The Evening Time Slowed Down',
    desc: 'From the very first conversation, the noise of the room faded and everything felt effortlessly familiar.',
  },
  {
    date: 'Chapter II · First Date',
    title: 'Coffee That Turned Into Dusk',
    desc: 'Two cups became five hours of stories, shared glances, and realising neither of us wanted the night to end.',
  },
  {
    date: 'Chapter III · First Trip',
    title: 'Wrong Turns & Right Horizons',
    desc: 'Every detour became our favourite memory, proving home was simply wherever we happened to stand together.',
  },
  {
    date: 'Chapter IV · Quiet Rituals',
    title: 'The Magic In Ordinary Days',
    desc: 'Sunday breakfasts, saved handwritten notes, and the comfort of reaching for your hand without thinking.',
  },
  {
    date: 'Chapter V · Always',
    title: 'Choosing You Every Season',
    desc: 'Here is to every chapter still unwritten—and the quiet promise to keep loving you with grace and devotion.',
  },
];

const DEFAULT_REASONS = [
  { title: 'Your Gentle Grace', body: 'The soft poise you carry into every room makes even chaotic days feel serene.' },
  { title: 'The Way You Listen', body: 'You remember the smallest details long after I have forgotten I mentioned them.' },
  { title: 'Your Effortless Laughter', body: 'One real laugh from you can rescue an entire week in an instant.' },
  { title: 'Your Quiet Strength', body: 'Knowing you are in my corner gives me courage for every dream ahead.' },
  { title: 'Our Shared Silence', body: 'With you, even saying nothing at all feels like the richest conversation.' },
  { title: 'How Home Feels With You', body: 'No matter where the map leads us, your side will always be where I belong.' },
];

const getPhotoEntry = (photos, index) => {
  const raw = Array.isArray(photos) ? photos[index] : null;
  if (!raw) return null;
  if (typeof raw === 'string') return raw ? { url: raw, caption: '', crop: null } : null;
  const url = raw.url || raw.src || '';
  return url ? { url, caption: raw.caption || '', crop: raw.crop || null } : null;
};

const FONT_DISPLAY = { fontFamily: '"Playfair", "Playfair Display", Georgia, serif' };
const FONT_SCRIPT = { fontFamily: '"Great Vibes", cursive' };
const FONT_BODY = { fontFamily: '"Poppins", system-ui, sans-serif' };

const FloralCorner = ({ className = '' }) => (
  <svg
    viewBox="0 0 120 120"
    fill="none"
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
  >
    <path
      d="M12 108C12 68 38 30 98 14"
      stroke="#C5A46D"
      strokeWidth="1.2"
      strokeOpacity="0.65"
    />
    <path
      d="M28 84C18 72 20 52 34 46C38 62 36 74 28 84Z"
      fill="#EAD4D7"
      stroke="#C5A46D"
      strokeWidth="0.9"
    />
    <path
      d="M46 60C42 44 54 28 70 28C66 44 58 54 46 60Z"
      fill="#F3E5E7"
      stroke="#C5A46D"
      strokeWidth="0.9"
    />
    <circle cx="88" cy="20" r="8" fill="#E8C7CC" stroke="#9B4D5A" strokeWidth="0.8" />
    <circle cx="88" cy="20" r="3" fill="#C5A46D" />
    <circle cx="48" cy="44" r="5" fill="#F2E3E5" stroke="#C5A46D" strokeWidth="0.8" />
    <path
      d="M22 96C34 94 46 98 54 108"
      stroke="#C5A46D"
      strokeWidth="1"
      strokeOpacity="0.5"
    />
  </svg>
);

const TheRoyalRomanceTemplate = ({ surprise = {}, isPreview = false }) => {
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const { isEditable } = useStudioEdit();

  const cfg = surprise?.config || {};
  const tc = cfg.templateContent || {};
  const photos = Array.isArray(surprise?.photos) ? surprise.photos : [];
  const showDemoFallback = isPreview && !isEditable;

  const recipientName =
    tc.recipientName || surprise?.receiverName || (showDemoFallback ? 'Ananya Deshmukh' : 'Recipient Name');
  const senderName =
    tc.senderName || surprise?.senderName || (showDemoFallback ? 'Devraj' : 'Your Name');
  const openingTitle = tc.heading || surprise?.title || 'The Royal Romance';
  const openingSubtitle =
    tc.heroSubtitle || 'A private floral anthology crafted in ivory, dusty rose, and champagne gold.';
  const heroHeading = tc.heroHeading || 'For the Grace You Bring';
  const heroQuote =
    tc.heroQuote ||
    '“In a hurried world, loving you feels like stepping into a quiet conservatory bathed in morning light.”';
  const galleryHeading = tc.galleryHeading || 'Twelve Curated Keepsakes';
  const timelineHeading = tc.timelineHeading || 'Our Love Story';
  const reasonsHeading = tc.reasonsHeading || 'Six Reasons I Love You';
  const letterSalutation =
    tc.letterSalutation || `My dearest ${recipientName.split(' ')[0] || 'love'},`;
  const letterContent =
    tc.letterContent ||
    'Thank you for bringing elegance to the smallest moments and warmth to every season we have walked through together. Loving you has been the gentlest privilege of my life.\n\nNo matter how many years unfold ahead, my heart will always keep a quiet corner reserved only for you.';
  const surpriseHeading = tc.surpriseHeading || 'A Special Surprise For You';
  const finalSurprise =
    tc.finalSurprise ||
    '“Reserve Saturday evening at 7:30 PM — a candlelit rooftop dinner and a small velvet box are waiting for you.”';
  const closingTitle = tc.closingTitle || 'Forever & Always Yours';

  // Slot 0 = Hero editorial plate; slots 1..12 = 12 independent gallery plates
  const heroPhotoEntry = getPhotoEntry(photos, 0);
  const heroDisplayUrl = heroPhotoEntry?.url || (showDemoFallback ? DEFAULT_HERO_PHOTO : '');
  const rawHeroCaption = tc.heroCaption || heroPhotoEntry?.caption || (showDemoFallback ? 'Our timeless evening portrait' : '');
  const heroCaption = rawHeroCaption || (isEditable ? 'Add a caption for the hero portrait' : '');

  const scrollToHero = () => {
    const el = document.getElementById('royal-hero-plate');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div
      className="min-h-screen w-full flex flex-col overflow-x-hidden antialiased royal-paper-grain relative"
      style={{ color: '#2B1B1F', ...FONT_BODY }}
    >
      {/* Top Hairline Masthead */}
      <header
        className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-4 sm:py-6 flex items-center justify-between border-b"
        style={{ borderColor: 'rgba(197, 164, 109, 0.4)' }}
      >
        <span
          className="text-[11px] sm:text-[12px] font-medium uppercase tracking-[0.22em]"
          style={{ ...FONT_BODY, color: '#7A2234' }}
        >
          Keepsake · Royal Edition
        </span>
        <span
          className="px-3 py-1 rounded-full border text-[11px] uppercase tracking-[0.16em]"
          style={{
            borderColor: 'rgba(197, 164, 109, 0.55)',
            backgroundColor: '#F3E5E7',
            color: '#6E1E2E',
          }}
        >
          {isEditable ? 'Editing Live' : '₹79 Premium'}
        </span>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-20 flex flex-col gap-16 sm:gap-24">
        {/* 1. Luxury Opening Screen with Floral Corners */}
        <section
          className="relative border rounded-[4px] p-8 sm:p-16 text-center flex flex-col items-center gap-5 sm:gap-6 overflow-hidden shadow-[0_20px_60px_rgba(122,34,52,0.06)]"
          style={{
            backgroundColor: '#FDFBF8',
            borderColor: 'rgba(197, 164, 109, 0.55)',
          }}
        >
          <FloralCorner className="w-24 sm:w-32 h-24 sm:h-32 absolute top-0 left-0" />
          <FloralCorner className="w-24 sm:w-32 h-24 sm:h-32 absolute top-0 right-0 scale-x-[-1]" />
          <FloralCorner className="w-20 sm:w-28 h-20 sm:h-28 absolute bottom-0 left-0 scale-y-[-1]" />
          <FloralCorner className="w-20 sm:w-28 h-20 sm:h-28 absolute bottom-0 right-0 scale-[-1]" />

          <span
            className="text-[11px] sm:text-[12px] font-medium uppercase tracking-[0.24em] relative z-10"
            style={{ color: '#9E7B44' }}
          >
            Dedicated Anthology · 14 February
          </span>

          <EditableText
            fieldKey="heading"
            label="Opening Title"
            as="h1"
            className="text-[40px] sm:text-[72px] leading-[46px] sm:leading-[78px] font-semibold tracking-[-0.02em] relative z-10 text-balance"
            style={{ ...FONT_DISPLAY, color: '#2B1B1F' }}
          >
            {openingTitle}
          </EditableText>

          <div
            className="inline-flex flex-wrap items-center justify-center gap-2 px-5 py-2 rounded-full border relative z-10"
            style={{
              backgroundColor: '#F6E9EB',
              borderColor: 'rgba(197, 164, 109, 0.5)',
            }}
          >
            <span className="text-[11px] uppercase tracking-[0.18em]" style={{ color: '#7A2234' }}>
              Especially for
            </span>
            <EditableText
              fieldKey="recipientName"
              label="Recipient Name"
              as="span"
              className="text-[28px] sm:text-[32px] leading-none"
              style={{ ...FONT_SCRIPT, color: '#6E1E2E' }}
            >
              {recipientName}
            </EditableText>
          </div>

          <EditableText
            fieldKey="heroSubtitle"
            label="Opening Subtitle"
            as="p"
            multiline
            className="text-[14px] sm:text-[16px] leading-[24px] sm:leading-[28px] max-w-xl relative z-10 text-pretty"
            style={{ color: '#6B5257' }}
          >
            {openingSubtitle}
          </EditableText>

          <button
            type="button"
            onClick={scrollToHero}
            className="relative z-10 mt-2 inline-flex items-center gap-2 px-7 py-3 rounded-full text-[12px] font-medium uppercase tracking-[0.18em] transition hover:opacity-90 shadow-sm"
            style={{ backgroundColor: '#7A2234', color: '#FDFBF8' }}
          >
            <span>Open The Collection</span>
            <ArrowDown size={14} />
          </button>
        </section>

        {/* 2. Two-Column Editorial Hero Plate */}
        <section
          id="royal-hero-plate"
          className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center"
        >
          <div className="md:col-span-6 flex flex-col gap-5">
            <div className="inline-flex items-center gap-2">
              <span className="w-8 h-px" style={{ backgroundColor: '#C5A46D' }} />
              <span className="text-[11px] uppercase tracking-[0.2em]" style={{ color: '#7A2234' }}>
                Editorial Plate · 00
              </span>
            </div>

            <EditableText
              fieldKey="heroHeading"
              label="Hero Heading"
              as="h2"
              className="text-[32px] sm:text-[48px] leading-[38px] sm:leading-[54px] font-semibold text-balance"
              style={{ ...FONT_DISPLAY, color: '#2B1B1F' }}
            >
              {heroHeading}
            </EditableText>

            <EditableText
              fieldKey="heroQuote"
              label="Hero Dedication Quote"
              as="blockquote"
              multiline
              className="text-[15px] sm:text-[17px] leading-[26px] sm:leading-[30px] italic border-l-2 pl-4 sm:pl-6"
              style={{ color: '#5E464B', borderColor: '#C5A46D' }}
            >
              {heroQuote}
            </EditableText>

            <div className="pt-2 flex items-baseline gap-2 flex-wrap">
              <span className="text-[12px] uppercase tracking-[0.16em]" style={{ color: '#9E7B44' }}>
                Dedicated by
              </span>
              <EditableText
                fieldKey="senderName"
                label="Sender Name"
                as="span"
                className="text-[30px] leading-none"
                style={{ ...FONT_SCRIPT, color: '#7A2234' }}
              >
                {senderName}
              </EditableText>
            </div>
          </div>

          <div className="md:col-span-6">
            <div
              className="p-3 sm:p-4 border rounded-[4px] shadow-[0_16px_45px_rgba(43,27,31,0.08)]"
              style={{
                backgroundColor: '#FDFBF8',
                borderColor: 'rgba(197, 164, 109, 0.55)',
              }}
            >
              <EditableImage
                index={0}
                label="Hero Editorial Plate"
                className="aspect-[4/5] w-full overflow-hidden rounded-[2px]"
              >
                {heroDisplayUrl ? (
                  <CroppedPhoto
                    src={heroDisplayUrl}
                    crop={heroPhotoEntry?.crop}
                    alt={heroCaption}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div
                    className="w-full h-full flex flex-col items-center justify-center gap-2 border border-dashed p-6 text-center"
                    style={{ backgroundColor: '#F3E5E7', borderColor: '#C5A46D' }}
                  >
                    <span className="material-symbols-outlined text-[32px]" style={{ color: '#7A2234' }}>
                      add_photo_alternate
                    </span>
                    <span className="text-[12px] uppercase tracking-[0.16em] font-medium" style={{ color: '#6E1E2E' }}>
                      Hero Plate
                    </span>
                    <span className="text-[12px]" style={{ color: '#6B5257' }}>
                      {isEditable ? 'Tap to upload portrait photo' : 'Empty slot'}
                    </span>
                  </div>
                )}
              </EditableImage>
              <EditableText
                fieldKey="heroCaption"
                label="Hero Plate Caption"
                as="p"
                className="text-center text-[24px] pt-3"
                style={{ ...FONT_SCRIPT, color: '#6E1E2E' }}
              >
                {heroCaption}
              </EditableText>
            </div>
          </div>
        </section>

        {/* 3. 12-Photo Curated Gallery (Slot 01–Slot 12: 4-col desktop, 2-col mobile) */}
        <section className="flex flex-col gap-8 sm:gap-10">
          <div
            className="flex flex-col sm:flex-row sm:items-end justify-between border-b pb-4 gap-2"
            style={{ borderColor: 'rgba(197, 164, 109, 0.45)' }}
          >
            <div className="flex flex-col gap-1">
              <span className="text-[11px] uppercase tracking-[0.22em]" style={{ color: '#9E7B44' }}>
                Curated Gallery
              </span>
              <EditableText
                fieldKey="galleryHeading"
                label="Gallery Heading"
                as="h2"
                className="text-[30px] sm:text-[42px] leading-[36px] sm:leading-[48px] font-semibold"
                style={{ ...FONT_DISPLAY, color: '#2B1B1F' }}
              >
                {galleryHeading}
              </EditableText>
            </div>
            <span className="text-[11px] uppercase tracking-[0.18em]" style={{ color: '#7A2234' }}>
              Slot 01 — Slot 12 · Independent
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 items-stretch">
            {DEFAULT_GALLERY_PHOTOS.map((fallback, idx) => {
              const slotIndex = idx + 1;
              const userPhoto = getPhotoEntry(photos, slotIndex);
              const captionKey = `caption${slotIndex}`;
              const slotLabel = `Slot ${String(slotIndex).padStart(2, '0')}`;
              const displayUrl = userPhoto?.url || (showDemoFallback ? fallback.url : '');
              if (!isEditable && !isPreview && !displayUrl) return null;
              const rawCaption = tc[captionKey] || userPhoto?.caption || (showDemoFallback ? fallback.caption : '');
              const captionText = rawCaption || (isEditable ? `Caption for ${slotLabel}` : '');

              return (
                <article
                  key={`royal-slot-${slotIndex}`}
                  className="border p-2 sm:p-3 rounded-[4px] flex flex-col justify-between gap-2.5 sm:gap-3 shadow-sm"
                  style={{
                    backgroundColor: '#FDFBF8',
                    borderColor: 'rgba(197, 164, 109, 0.4)',
                  }}
                >
                  <EditableImage
                    index={slotIndex}
                    label={`Royal ${slotLabel}`}
                    className="aspect-[3/4] w-full overflow-hidden rounded-[2px]"
                  >
                    {displayUrl ? (
                      <CroppedPhoto
                        src={displayUrl}
                        crop={userPhoto?.crop}
                        alt={captionText || slotLabel}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div
                        className="w-full h-full flex flex-col items-center justify-center gap-1.5 border border-dashed p-3 text-center"
                        style={{ backgroundColor: '#F3E5E7', borderColor: '#C5A46D' }}
                      >
                        <span className="material-symbols-outlined text-[24px]" style={{ color: '#7A2234' }}>
                          add_photo_alternate
                        </span>
                        <span className="text-[10px] font-medium uppercase tracking-[0.14em]" style={{ color: '#6E1E2E' }}>
                          {slotLabel}
                        </span>
                      </div>
                    )}
                  </EditableImage>
                  {(captionText || isEditable) && (
                    <div className="flex flex-col gap-0.5">
                      {isEditable && (
                        <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: '#9E7B44' }}>
                          {slotLabel}
                        </span>
                      )}
                      <EditableText
                        fieldKey={captionKey}
                        label={`${slotLabel} Caption`}
                        as="p"
                        className="text-[12px] sm:text-[13px] leading-[18px]"
                        style={{ color: '#4B363B' }}
                      >
                        {captionText}
                      </EditableText>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* 4. "Our Love Story" — 5-Moment Vertical Editorial Timeline */}
        <section
          className="border rounded-[4px] p-6 sm:p-12 flex flex-col gap-8 sm:gap-10"
          style={{
            backgroundColor: '#F6ECEE',
            borderColor: 'rgba(197, 164, 109, 0.45)',
          }}
        >
          <div className="text-center flex flex-col items-center gap-2">
            <span className="text-[11px] uppercase tracking-[0.22em]" style={{ color: '#7A2234' }}>
              Five Chapters
            </span>
            <EditableText
              fieldKey="timelineHeading"
              label="Timeline Heading"
              as="h2"
              className="text-[30px] sm:text-[44px] leading-[36px] sm:leading-[50px] font-semibold"
              style={{ ...FONT_DISPLAY, color: '#2B1B1F' }}
            >
              {timelineHeading}
            </EditableText>
          </div>

          <div
            className="max-w-3xl mx-auto w-full flex flex-col gap-6 border-l pl-6 sm:pl-10"
            style={{ borderColor: '#C5A46D' }}
          >
            {DEFAULT_TIMELINE.map((item, idx) => {
              const n = idx + 1;
              return (
                <article
                  key={`royal-moment-${n}`}
                  className="relative border p-5 sm:p-6 rounded-[4px] flex flex-col gap-1.5 shadow-sm"
                  style={{
                    backgroundColor: '#FDFBF8',
                    borderColor: 'rgba(197, 164, 109, 0.4)',
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="w-3 h-3 rounded-full absolute -left-[30px] sm:-left-[46px] top-7 border-2"
                    style={{ backgroundColor: '#7A2234', borderColor: '#FDFBF8' }}
                  />
                  <EditableText
                    fieldKey={`moment${n}Date`}
                    label={`Moment ${n} Label`}
                    as="span"
                    className="text-[11px] font-medium uppercase tracking-[0.18em]"
                    style={{ color: '#9E7B44' }}
                  >
                    {tc[`moment${n}Date`] || item.date}
                  </EditableText>
                  <EditableText
                    fieldKey={`moment${n}Title`}
                    label={`Moment ${n} Title`}
                    as="h3"
                    className="text-[22px] sm:text-[26px] leading-[28px] sm:leading-[32px] font-semibold"
                    style={{ ...FONT_DISPLAY, color: '#2B1B1F' }}
                  >
                    {tc[`moment${n}Title`] || item.title}
                  </EditableText>
                  <EditableText
                    fieldKey={`moment${n}Desc`}
                    label={`Moment ${n} Story`}
                    as="p"
                    multiline
                    className="text-[14px] leading-[22px]"
                    style={{ color: '#5E464B' }}
                  >
                    {tc[`moment${n}Desc`] || item.desc}
                  </EditableText>
                </article>
              );
            })}
          </div>
        </section>

        {/* 5. Six Personalized Reasons Why I Love You (3-col desktop, stacked mobile) */}
        <section className="flex flex-col gap-8">
          <div className="text-center flex flex-col items-center gap-2">
            <span className="text-[11px] uppercase tracking-[0.22em]" style={{ color: '#9E7B44' }}>
              Devotion Notes
            </span>
            <EditableText
              fieldKey="reasonsHeading"
              label="Reasons Heading"
              as="h2"
              className="text-[30px] sm:text-[42px] leading-[36px] sm:leading-[48px] font-semibold"
              style={{ ...FONT_DISPLAY, color: '#2B1B1F' }}
            >
              {reasonsHeading}
            </EditableText>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            {DEFAULT_REASONS.map((reason, idx) => {
              const n = idx + 1;
              return (
                <article
                  key={`royal-reason-${n}`}
                  className="border p-6 rounded-[4px] flex flex-col gap-2.5 shadow-sm"
                  style={{
                    backgroundColor: '#FDFBF8',
                    borderColor: 'rgba(197, 164, 109, 0.45)',
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] uppercase tracking-[0.2em]" style={{ color: '#9E7B44' }}>
                      0{n}
                    </span>
                    <Heart size={14} style={{ color: '#7A2234' }} className="fill-[#EAD4D7]" />
                  </div>
                  <EditableText
                    fieldKey={`reason${n}Title`}
                    label={`Reason ${n} Title`}
                    as="h3"
                    className="text-[22px] leading-[28px] font-semibold"
                    style={{ ...FONT_DISPLAY, color: '#2B1B1F' }}
                  >
                    {tc[`reason${n}Title`] || reason.title}
                  </EditableText>
                  <EditableText
                    fieldKey={`reason${n}Body`}
                    label={`Reason ${n} Note`}
                    as="p"
                    multiline
                    className="text-[13.5px] leading-[22px]"
                    style={{ color: '#5E464B' }}
                  >
                    {tc[`reason${n}Body`] || reason.body}
                  </EditableText>
                </article>
              );
            })}
          </div>
        </section>

        {/* 6. Interactive Wax-Sealed Envelope & Editable Love Letter */}
        <section
          className="border rounded-[4px] p-6 sm:p-12 flex flex-col items-center gap-6"
          style={{
            backgroundColor: '#F6E9EB',
            borderColor: 'rgba(197, 164, 109, 0.5)',
          }}
        >
          <span className="text-[11px] uppercase tracking-[0.22em]" style={{ color: '#7A2234' }}>
            Private Correspondence
          </span>
          <h2
            className="text-[30px] sm:text-[42px] leading-[36px] sm:leading-[48px] font-semibold text-center"
            style={{ ...FONT_DISPLAY, color: '#2B1B1F' }}
          >
            Unseal Your Love Letter
          </h2>

          <div
            className={`relative w-full max-w-xl pt-8 sm:pt-10 pb-2 sm:pb-4 flex flex-col items-center ${
              envelopeOpen ? 'love-letter-envelope-open' : ''
            }`}
          >
            <div
              className="love-letter-envelope-card w-11/12 border p-4 sm:p-6 rounded-[4px] shadow-md z-10 text-center flex flex-col gap-1"
              style={{ backgroundColor: '#FDFBF8', borderColor: 'rgba(197, 164, 109, 0.6)' }}
            >
              <span className="text-[10px] uppercase tracking-[0.2em]" style={{ color: '#9E7B44' }}>
                Sealed For {recipientName.split(' ')[0] || 'You'}
              </span>
              <p className="text-[24px] sm:text-[28px] leading-tight" style={{ ...FONT_SCRIPT, color: '#7A2234' }}>
                {envelopeOpen ? 'Read my heart below' : 'Tap the wax seal to open'}
              </p>
            </div>
            <div
              className="relative w-full h-36 sm:h-48 border rounded-[4px] shadow-sm overflow-hidden -mt-8 sm:-mt-10 z-20 flex flex-col items-center justify-end pb-5"
              style={{ backgroundColor: '#EBD9DC', borderColor: 'rgba(197, 164, 109, 0.55)' }}
            >
              <div
                className="love-letter-envelope-flap absolute top-0 left-0 right-0 h-20 sm:h-24 border-b"
                style={{
                  backgroundColor: '#E2C9CE',
                  borderColor: 'rgba(197, 164, 109, 0.5)',
                  clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                }}
              />
              <button
                type="button"
                onClick={() => setEnvelopeOpen((prev) => !prev)}
                className="relative z-30 inline-flex items-center gap-2.5 px-7 py-3 rounded-full text-[12px] font-medium uppercase tracking-[0.18em] shadow-md transition hover:opacity-90"
                style={{ backgroundColor: '#7A2234', color: '#FDFBF8' }}
              >
                <span className="material-symbols-outlined text-[16px]">
                  {envelopeOpen ? 'drafts' : 'mark_email_unread'}
                </span>
                <span>{envelopeOpen ? 'Fold Letter Back' : 'Break Wax Seal & Read'}</span>
              </button>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {(envelopeOpen || isEditable) && (
              <motion.article
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-2xl border p-6 sm:p-10 rounded-[4px] shadow-md flex flex-col gap-5 relative"
                style={{
                  backgroundColor: '#FDFBF8',
                  borderColor: 'rgba(197, 164, 109, 0.6)',
                }}
              >
                <div
                  className="flex items-center justify-between border-b pb-3"
                  style={{ borderColor: 'rgba(197, 164, 109, 0.4)' }}
                >
                  <EditableText
                    fieldKey="letterSalutation"
                    label="Letter Salutation"
                    as="h3"
                    className="text-[28px] sm:text-[32px] leading-tight"
                    style={{ ...FONT_SCRIPT, color: '#7A2234' }}
                  >
                    {letterSalutation}
                  </EditableText>
                  <Sparkles size={16} style={{ color: '#C5A46D' }} />
                </div>

                <EditableText
                  fieldKey="letterContent"
                  label="Love Letter"
                  as="p"
                  multiline
                  className="text-[14px] sm:text-[15px] leading-[24px] sm:leading-[27px] whitespace-pre-line"
                  style={{ color: '#3F2D31' }}
                >
                  {letterContent}
                </EditableText>

                <div className="self-end flex flex-col items-end pt-2">
                  <span className="text-[12px] uppercase tracking-[0.16em]" style={{ color: '#9E7B44' }}>
                    With all my love,
                  </span>
                  <EditableText
                    fieldKey="senderName"
                    label="Letter Signature"
                    as="span"
                    className="text-[32px] leading-tight"
                    style={{ ...FONT_SCRIPT, color: '#7A2234' }}
                  >
                    {senderName}
                  </EditableText>
                </div>
              </motion.article>
            )}
          </AnimatePresence>
        </section>

        {/* 7. Special Surprise Message Block in Muted Burgundy */}
        <section
          className="rounded-[4px] p-8 sm:p-14 text-center flex flex-col items-center gap-4 shadow-lg relative overflow-hidden"
          style={{ backgroundColor: '#6E1E2E', color: '#FDFBF8' }}
        >
          <span
            className="text-[11px] uppercase tracking-[0.24em]"
            style={{ color: '#E8CFA4' }}
          >
            A Quiet Secret
          </span>
          <EditableText
            fieldKey="surpriseHeading"
            label="Surprise Heading"
            as="h2"
            className="text-[30px] sm:text-[42px] leading-[36px] sm:leading-[48px] font-semibold"
            style={{ ...FONT_DISPLAY, color: '#FDFBF8' }}
          >
            {surpriseHeading}
          </EditableText>
          <EditableText
            fieldKey="finalSurprise"
            label="Special Surprise Message"
            as="p"
            multiline
            className="text-[16px] sm:text-[19px] leading-[26px] sm:leading-[32px] italic max-w-2xl"
            style={{ ...FONT_DISPLAY, color: '#F6E4E7' }}
          >
            {finalSurprise}
          </EditableText>
        </section>

        {/* 8. Elegant Closing Section */}
        <section className="text-center flex flex-col items-center gap-3 py-4">
          <div className="w-16 h-px" style={{ backgroundColor: '#C5A46D' }} />
          <EditableText
            fieldKey="closingTitle"
            label="Closing Heading"
            as="h2"
            className="text-[36px] sm:text-[52px] leading-[42px] sm:leading-[58px]"
            style={{ ...FONT_SCRIPT, color: '#7A2234' }}
          >
            {closingTitle}
          </EditableText>
          <span className="text-[12px] uppercase tracking-[0.2em]" style={{ color: '#9E7B44' }}>
            {recipientName} &amp; {senderName}
          </span>
          <div className="w-16 h-px" style={{ backgroundColor: '#C5A46D' }} />
        </section>
      </main>

      <footer
        className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-5 border-t flex flex-col sm:flex-row items-center justify-between gap-2 text-center"
        style={{ borderColor: 'rgba(197, 164, 109, 0.4)' }}
      >
        <span className="text-[11px] uppercase tracking-[0.18em]" style={{ color: '#7A2234' }}>
          Keepsake · The Royal Romance
        </span>
        <span className="text-[11px] uppercase tracking-[0.18em]" style={{ color: '#9E7B44' }}>
          Luxury Floral Editorial
        </span>
      </footer>
    </div>
  );
};

export default TheRoyalRomanceTemplate;

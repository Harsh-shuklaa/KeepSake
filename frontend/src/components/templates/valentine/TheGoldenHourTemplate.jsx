import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Sparkles, Compass } from 'lucide-react';
import { EditableText, EditableImage, useStudioEdit } from '../../studio/StudioEditContext';
import CroppedPhoto from '../../studio/CroppedPhoto';

const DEFAULT_HERO_PHOTO = '/valentine-stitch/world_5.jpg';

const DEFAULT_FRAMES = [
  { url: '/valentine-stitch/world_1.jpg', tc: '00:01:12:04', caption: 'Late afternoon iced coffees' },
  { url: '/valentine-stitch/world_2.jpg', tc: '00:02:45:18', caption: 'Highway horizon after the rain' },
  { url: '/valentine-stitch/love_letter_2.jpg', tc: '00:04:09:22', caption: 'Warm sun caught in your hair' },
  { url: '/valentine-stitch/world_3.jpg', tc: '00:06:31:09', caption: 'Picnic shadows lengthening fast' },
  { url: '/valentine-stitch/love_letter_1.jpg', tc: '00:08:17:15', caption: 'First light across the table' },
  { url: '/valentine-stitch/world_4.jpg', tc: '00:10:04:02', caption: 'Amber bulbs strung at midnight' },
  { url: '/valentine-stitch/love_letter_4.jpg', tc: '00:12:52:11', caption: 'Caught laughing mid-sentence' },
  { url: '/valentine-stitch/world_5.jpg', tc: '00:14:28:19', caption: 'Salt water & burnt orange sky' },
  { url: '/valentine-stitch/midnight_4.jpg', tc: '00:16:03:07', caption: 'Streetlights glowing after dusk' },
  { url: '/valentine-stitch/love_letter_3.jpg', tc: '00:18:40:20', caption: 'Postmarks from our weekend away' },
  { url: '/valentine-stitch/world_6.jpg', tc: '00:21:11:03', caption: 'Wildflowers held toward the sun' },
  { url: '/valentine-stitch/midnight_1.jpg', tc: '00:23:55:14', caption: 'Golden fizz at closing hour' },
  { url: '/valentine-stitch/love_letter_5.jpg', tc: '00:25:19:08', caption: 'Paperbacks on a quiet Sunday' },
  { url: '/valentine-stitch/midnight_5.jpg', tc: '00:27:42:16', caption: 'Steady hands as night rolled in' },
  { url: '/valentine-stitch/love_letter_6.jpg', tc: '00:29:59:24', caption: 'Last glow before the credits' },
];

const DEFAULT_ACTS = [
  { act: 'ACT I', tc: '00:00', title: 'The Opening Scene', desc: 'A chance moment that quietly shifted the lighting on everything that followed.' },
  { act: 'ACT II', tc: '05:14', title: 'First Long Drive', desc: 'Windows down, warm wind, and a playlist that stretched well past sunset.' },
  { act: 'ACT III', tc: '12:40', title: 'The Turning Point', desc: 'When we stopped counting days and started planning seasons together.' },
  { act: 'ACT IV', tc: '21:08', title: 'Golden Evenings', desc: 'Simple dinners, shared hoodies, and turning ordinary Tuesdays cinematic.' },
  { act: 'ACT V', tc: '29:59', title: 'To Be Continued', desc: 'Because my favourite frame with you is always the one we have not shot yet.' },
];

const DEFAULT_FAVOURITES = [
  { num: '01', title: 'Your Golden Laugh', body: 'The one that turns any quiet room instantly warm.' },
  { num: '02', title: 'Sunset Detours', body: 'How you never mind taking the longer scenic way home.' },
  { num: '03', title: 'Our Soundtrack', body: 'Every car ride feels like a movie with you on auxiliary.' },
  { num: '04', title: 'Steady Kindness', body: 'The warmth you show strangers when nobody is watching.' },
  { num: '05', title: 'Morning Coffee', body: 'Quiet rituals before the rest of the world wakes up.' },
  { num: '06', title: 'Us Together', body: 'Easy, honest, and better than any script we could write.' },
];

const DEFAULT_FUTURE = [
  { tag: 'REEL 02', title: 'Coastal Autumn Drive', desc: 'One week, zero alarm clocks, and a roll of 35mm film.' },
  { tag: 'REEL 03', title: 'Our Sunlit Kitchen', desc: 'Slow Sunday pancakes with golden hour spilling through the blinds.' },
  { tag: 'REEL 04', title: 'A Hundred More Sunsets', desc: 'Chasing every warm horizon side by side.' },
];

const getPhotoEntry = (photos, index) => {
  const raw = Array.isArray(photos) ? photos[index] : null;
  if (!raw) return null;
  if (typeof raw === 'string') return raw ? { url: raw, caption: '', crop: null } : null;
  const url = raw.url || raw.src || '';
  return url ? { url, caption: raw.caption || '', crop: raw.crop || null } : null;
};

const FONT_DISPLAY = { fontFamily: '"Playfair", "Playfair Display", Georgia, serif' };
const FONT_BODY = { fontFamily: '"Afacad Flux", system-ui, sans-serif' };
const FONT_MONO = { fontFamily: '"Source Code Pro", ui-monospace, monospace' };

const TheGoldenHourTemplate = ({ surprise = {}, isPreview = false }) => {
  const [letterOpen, setLetterOpen] = useState(false);
  const [surpriseOpen, setSurpriseOpen] = useState(false);
  const { isEditable } = useStudioEdit();

  const cfg = surprise?.config || {};
  const tc = cfg.templateContent || {};
  const photos = Array.isArray(surprise?.photos) ? surprise.photos : [];
  const showDemoFallback = isPreview && !isEditable;

  const coupleNames =
    tc.coupleNames ||
    (tc.senderName && tc.recipientName
      ? `${tc.senderName} & ${tc.recipientName}`
      : surprise?.senderName && surprise?.receiverName
      ? `${surprise.senderName} & ${surprise.receiverName}`
      : showDemoFallback
      ? 'Aarav & Mira'
      : 'Your Names');
  const heading = tc.heading || surprise?.title || 'The Golden Hour';
  const heroOverlayLine =
    tc.heroQuote || '“Everything turns amber the moment you walk into the frame.”';
  const galleryHeading = tc.galleryHeading || 'Contact Sheet · 15 Frames';
  const timelineHeading = tc.timelineHeading || 'Five Acts In Warm Light';
  const favouritesHeading = tc.favouritesHeading || 'Six Favourite Things About You';
  const letterContent =
    tc.letterContent ||
    'If I could bottle a single hour and keep it forever, it would be the quiet stretch just before sunset with you beside me—unhurried, warm, and endlessly bright.\n\nThank you for being my favourite view in every season.';
  const senderName =
    tc.senderName || surprise?.senderName || (showDemoFallback ? 'Always, Aarav' : 'Always yours');
  const finalSurprise =
    tc.finalSurprise ||
    '“Pack a light jacket — sunset picnic at our cliffside spot this Sunday at 5:15 PM.”';

  // Slot 0 = Widescreen 16:9 hero; slots 1..15 = 15 independent contact-sheet frames
  const heroEntry = getPhotoEntry(photos, 0);
  const heroDisplayUrl = heroEntry?.url || (showDemoFallback ? DEFAULT_HERO_PHOTO : '');

  return (
    <div
      className="min-h-screen w-full flex flex-col overflow-x-hidden antialiased golden-hour-glow"
      style={{ backgroundColor: '#FBF4EA', color: '#2B1D16', ...FONT_BODY }}
    >
      {/* Top Film Strip Bar */}
      <div className="w-full h-3.5 bg-[#2B1D16] golden-film-perforations opacity-90" />

      <header
        className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-4 sm:py-6 flex items-center justify-between border-b"
        style={{ borderColor: '#E1CCB6' }}
      >
        <span
          className="text-[11px] sm:text-[12px] uppercase tracking-[0.18em]"
          style={{ ...FONT_MONO, color: '#B84A1E' }}
        >
          REEL 01 · 35MM FILM EDITION
        </span>
        <span
          className="px-3 py-1 rounded-full text-[11px] uppercase tracking-[0.14em]"
          style={{ ...FONT_MONO, backgroundColor: '#F6DFC9', color: '#8E3513' }}
        >
          {isEditable ? 'EDITING' : 'KODAK GOLD'}
        </span>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-16 flex flex-col gap-16 sm:gap-24">
        {/* 1. Cinematic Opening with Personalized Couple Names */}
        <section className="text-center flex flex-col items-center gap-4">
          <div className="inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.2em]" style={{ ...FONT_MONO, color: '#B84A1E' }}>
            <Sun size={14} />
            <span>Starring</span>
          </div>
          <EditableText
            fieldKey="coupleNames"
            label="Couple Names"
            as="p"
            className="text-[18px] sm:text-[22px] tracking-[0.06em] font-medium"
            style={{ color: '#6E4C3B' }}
          >
            {coupleNames}
          </EditableText>
          <EditableText
            fieldKey="heading"
            label="Main Cinematic Title"
            as="h1"
            className="text-[44px] sm:text-[78px] leading-[48px] sm:leading-[82px] font-bold tracking-[-0.02em] text-balance"
            style={{ ...FONT_DISPLAY, color: '#2B1D16' }}
          >
            {heading}
          </EditableText>
        </section>

        {/* 2. Widescreen 16:9 Romantic Hero with Dark Bottom Gradient Scrim */}
        <section
          className="relative rounded-[6px] overflow-hidden border shadow-[0_24px_60px_rgba(43,29,22,0.16)]"
          style={{ borderColor: '#D6B99F', backgroundColor: '#2B1D16' }}
        >
          <EditableImage
            index={0}
            label="Widescreen Hero Frame"
            className="aspect-[16/9] w-full overflow-hidden relative"
          >
            {heroDisplayUrl ? (
              <CroppedPhoto
                src={heroDisplayUrl}
                crop={heroEntry?.crop}
                alt={heroOverlayLine}
                className="w-full h-full object-cover"
              />
            ) : (
              <div
                className="w-full h-full flex flex-col items-center justify-center gap-2 p-6 text-center"
                style={{ backgroundColor: '#3C281E', color: '#F6DFC9' }}
              >
                <span className="material-symbols-outlined text-[34px]">add_photo_alternate</span>
                <span className="text-[12px] uppercase tracking-[0.18em]" style={FONT_MONO}>
                  HERO FRAME · 16:9
                </span>
              </div>
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1F140E]/90 via-[#1F140E]/25 to-transparent"
            />
          </EditableImage>
          <div className="p-4 sm:px-8 sm:py-5 bg-[#2B1D16] flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
            <EditableText
              fieldKey="heroQuote"
              label="Hero Caption Quote"
              as="p"
              className="text-[16px] sm:text-[20px] italic"
              style={{ ...FONT_DISPLAY, color: '#FBF4EA' }}
            >
              {heroOverlayLine}
            </EditableText>
            <span
              className="text-[11px] uppercase tracking-[0.18em] shrink-0"
              style={{ ...FONT_MONO, color: '#F2B880' }}
            >
              FRAME 00 · 00:00:00:00
            </span>
          </div>
        </section>

        {/* 3. 15-Photo Contact-Sheet Gallery (FRAME 01–FRAME 15: 3-col desktop, 2-col mobile) */}
        <section className="flex flex-col gap-6 sm:gap-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b pb-3 gap-2" style={{ borderColor: '#E1CCB6' }}>
            <div>
              <span className="text-[11px] uppercase tracking-[0.18em]" style={{ ...FONT_MONO, color: '#B84A1E' }}>
                35mm Roll · 15 Exposures
              </span>
              <EditableText
                fieldKey="galleryHeading"
                label="Gallery Heading"
                as="h2"
                className="text-[30px] sm:text-[42px] font-semibold leading-tight"
                style={{ ...FONT_DISPLAY, color: '#2B1D16' }}
              >
                {galleryHeading}
              </EditableText>
            </div>
            <span className="text-[11px] uppercase tracking-[0.16em]" style={{ ...FONT_MONO, color: '#6E4C3B' }}>
              FRAME 01 — FRAME 15
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5 items-stretch">
            {DEFAULT_FRAMES.map((fallback, idx) => {
              const slotIndex = idx + 1;
              const frameTag = `FRAME ${String(slotIndex).padStart(2, '0')}`;
              const captionKey = `caption${slotIndex}`;
              const userPhoto = getPhotoEntry(photos, slotIndex);
              const displayUrl = userPhoto?.url || (showDemoFallback ? fallback.url : '');
              if (!isEditable && !isPreview && !displayUrl) return null;
              const rawCaption = tc[captionKey] || userPhoto?.caption || (showDemoFallback ? fallback.caption : '');
              const captionText = rawCaption || (isEditable ? `Caption for ${frameTag}` : '');

              return (
                <article
                  key={`golden-frame-${slotIndex}`}
                  className="rounded-[4px] border overflow-hidden flex flex-col justify-between shadow-sm"
                  style={{ backgroundColor: '#FFF9F2', borderColor: '#DEC6B0' }}
                >
                  <div className="p-2 pb-0">
                    <div className="flex items-center justify-between text-[10px] mb-1.5" style={{ ...FONT_MONO, color: '#B84A1E' }}>
                      <span>{frameTag}</span>
                      <span>{fallback.tc}</span>
                    </div>
                    <EditableImage
                      index={slotIndex}
                      label={frameTag}
                      className="aspect-[4/3] w-full overflow-hidden rounded-[2px]"
                    >
                      {displayUrl ? (
                        <CroppedPhoto
                          src={displayUrl}
                          crop={userPhoto?.crop}
                          alt={captionText || frameTag}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div
                          className="w-full h-full flex flex-col items-center justify-center gap-1 border border-dashed p-3 text-center"
                          style={{ backgroundColor: '#F6E5D4', borderColor: '#D4A882' }}
                        >
                          <span className="material-symbols-outlined text-[22px]" style={{ color: '#B84A1E' }}>
                            add_photo_alternate
                          </span>
                          <span className="text-[10px]" style={{ ...FONT_MONO, color: '#8E3513' }}>
                            {frameTag}
                          </span>
                        </div>
                      )}
                    </EditableImage>
                  </div>
                  {(captionText || isEditable) && (
                    <div className="p-2.5 sm:p-3">
                      <EditableText
                        fieldKey={captionKey}
                        label={`${frameTag} Caption`}
                        as="p"
                        className="text-[13px] sm:text-[14px] leading-[19px]"
                        style={{ color: '#473127' }}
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

        {/* 4. 5-Act Relationship Timeline (ACT I–ACT V) */}
        <section
          className="rounded-[6px] border p-6 sm:p-10 flex flex-col gap-6 sm:gap-8"
          style={{ backgroundColor: '#F7E7D6', borderColor: '#DFC3A8' }}
        >
          <div>
            <span className="text-[11px] uppercase tracking-[0.2em]" style={{ ...FONT_MONO, color: '#B84A1E' }}>
              Sequence Log
            </span>
            <EditableText
              fieldKey="timelineHeading"
              label="Timeline Heading"
              as="h2"
              className="text-[30px] sm:text-[42px] font-semibold"
              style={{ ...FONT_DISPLAY, color: '#2B1D16' }}
            >
              {timelineHeading}
            </EditableText>
          </div>

          <div className="flex flex-col divide-y" style={{ borderColor: '#DFC3A8' }}>
            {DEFAULT_ACTS.map((item, idx) => {
              const n = idx + 1;
              return (
                <article
                  key={`golden-act-${n}`}
                  className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 py-5 items-baseline"
                >
                  <div className="md:col-span-3 flex items-center gap-3">
                    <span className="text-[12px] font-semibold tracking-[0.16em]" style={{ ...FONT_MONO, color: '#B84A1E' }}>
                      {item.act}
                    </span>
                    <span className="text-[11px]" style={{ ...FONT_MONO, color: '#7B5A48' }}>
                      {item.tc}
                    </span>
                  </div>
                  <EditableText
                    fieldKey={`act${n}Title`}
                    label={`${item.act} Title`}
                    as="h3"
                    className="md:col-span-4 text-[22px] sm:text-[24px] font-semibold"
                    style={{ ...FONT_DISPLAY, color: '#2B1D16' }}
                  >
                    {tc[`act${n}Title`] || item.title}
                  </EditableText>
                  <EditableText
                    fieldKey={`act${n}Desc`}
                    label={`${item.act} Story`}
                    as="p"
                    multiline
                    className="md:col-span-5 text-[14.5px] leading-[22px]"
                    style={{ color: '#5A3E31' }}
                  >
                    {tc[`act${n}Desc`] || item.desc}
                  </EditableText>
                </article>
              );
            })}
          </div>
        </section>

        {/* 5. Six Favourite Things About You (3-col grid) */}
        <section className="flex flex-col gap-6 sm:gap-8">
          <div className="text-center">
            <span className="text-[11px] uppercase tracking-[0.2em]" style={{ ...FONT_MONO, color: '#B84A1E' }}>
              Director&apos;s Notes
            </span>
            <EditableText
              fieldKey="favouritesHeading"
              label="Favourites Heading"
              as="h2"
              className="text-[30px] sm:text-[42px] font-semibold"
              style={{ ...FONT_DISPLAY, color: '#2B1D16' }}
            >
              {favouritesHeading}
            </EditableText>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {DEFAULT_FAVOURITES.map((fav, idx) => {
              const n = idx + 1;
              return (
                <article
                  key={`fav-${n}`}
                  className="p-6 rounded-[4px] border flex flex-col gap-2"
                  style={{ backgroundColor: '#FFF9F2', borderColor: '#DEC6B0' }}
                >
                  <span className="text-[11px] tracking-[0.18em]" style={{ ...FONT_MONO, color: '#B84A1E' }}>
                    NOTE {fav.num}
                  </span>
                  <EditableText
                    fieldKey={`fav${n}Title`}
                    label={`Favourite ${n} Title`}
                    as="h3"
                    className="text-[22px] font-semibold"
                    style={{ ...FONT_DISPLAY, color: '#2B1D16' }}
                  >
                    {tc[`fav${n}Title`] || fav.title}
                  </EditableText>
                  <EditableText
                    fieldKey={`fav${n}Body`}
                    label={`Favourite ${n} Note`}
                    as="p"
                    multiline
                    className="text-[14px] leading-[22px]"
                    style={{ color: '#5A3E31' }}
                  >
                    {tc[`fav${n}Body`] || fav.body}
                  </EditableText>
                </article>
              );
            })}
          </div>
        </section>

        {/* 6. Interactive "Letter in Sunset Ink" + "Future Together" 3-Milestone Reel List */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          <div
            className="lg:col-span-7 p-6 sm:p-9 rounded-[6px] border flex flex-col gap-4"
            style={{ backgroundColor: '#FFF9F2', borderColor: '#DEC6B0' }}
          >
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span className="text-[11px] uppercase tracking-[0.18em]" style={{ ...FONT_MONO, color: '#B84A1E' }}>
                Letter In Sunset Ink
              </span>
              <button
                type="button"
                onClick={() => setLetterOpen((p) => !p)}
                className="px-4 py-1.5 rounded-full text-[11px] uppercase tracking-[0.14em] transition"
                style={{ ...FONT_MONO, backgroundColor: '#B84A1E', color: '#FBF4EA' }}
              >
                {letterOpen ? 'Fold Note' : 'Open Letter'}
              </button>
            </div>

            <AnimatePresence initial={false}>
              {(letterOpen || isEditable) && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="flex flex-col gap-4 pt-2 border-t"
                  style={{ borderColor: '#E5D1BD' }}
                >
                  <EditableText
                    fieldKey="letterContent"
                    label="Sunset Ink Letter"
                    as="p"
                    multiline
                    className="text-[16px] leading-[28px] whitespace-pre-line"
                    style={{ color: '#3C281E' }}
                  >
                    {letterContent}
                  </EditableText>
                  <EditableText
                    fieldKey="senderName"
                    label="Letter Signature"
                    as="span"
                    className="text-[20px] italic font-semibold self-end"
                    style={{ ...FONT_DISPLAY, color: '#B84A1E' }}
                  >
                    {senderName}
                  </EditableText>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div
            className="lg:col-span-5 p-6 sm:p-8 rounded-[6px] border flex flex-col gap-4"
            style={{ backgroundColor: '#2B1D16', borderColor: '#563B2D', color: '#FBF4EA' }}
          >
            <div className="flex items-center gap-2" style={{ color: '#F2B880' }}>
              <Compass size={16} />
              <span className="text-[11px] uppercase tracking-[0.2em]" style={FONT_MONO}>
                Future Together
              </span>
            </div>
            <div className="flex flex-col gap-4">
              {DEFAULT_FUTURE.map((item, idx) => {
                const n = idx + 1;
                return (
                  <div
                    key={`future-${n}`}
                    className="pb-3 border-b last:border-b-0 flex flex-col gap-1"
                    style={{ borderColor: 'rgba(242, 184, 128, 0.25)' }}
                  >
                    <span className="text-[10px] tracking-[0.18em]" style={{ ...FONT_MONO, color: '#F2B880' }}>
                      {item.tag}
                    </span>
                    <EditableText
                      fieldKey={`future${n}Title`}
                      label={`Future Milestone ${n} Title`}
                      as="h3"
                      className="text-[19px] font-semibold"
                      style={{ ...FONT_DISPLAY, color: '#FBF4EA' }}
                    >
                      {tc[`future${n}Title`] || item.title}
                    </EditableText>
                    <EditableText
                      fieldKey={`future${n}Desc`}
                      label={`Future Milestone ${n} Note`}
                      as="p"
                      className="text-[13.5px] leading-[20px]"
                      style={{ color: '#E3CDB9' }}
                    >
                      {tc[`future${n}Desc`] || item.desc}
                    </EditableText>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 7. Post-Credits Final Surprise Reveal & Closing Screen */}
        <section
          className="rounded-[6px] p-8 sm:p-14 text-center flex flex-col items-center gap-5 shadow-xl"
          style={{ backgroundColor: '#2B1D16', color: '#FBF4EA' }}
        >
          <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.22em]" style={{ ...FONT_MONO, color: '#F2B880' }}>
            <Sparkles size={13} /> Post-Credits Scene
          </span>
          <h2 className="text-[32px] sm:text-[46px] font-semibold" style={FONT_DISPLAY}>
            One Last Frame
          </h2>
          <button
            type="button"
            onClick={() => setSurpriseOpen((p) => !p)}
            className="px-7 py-3 rounded-full text-[12px] uppercase tracking-[0.18em] shadow-md transition hover:opacity-90"
            style={{ ...FONT_MONO, backgroundColor: '#D9642B', color: '#FBF4EA' }}
          >
            {surpriseOpen ? 'Hide Surprise' : 'Reveal Final Surprise'}
          </button>

          <AnimatePresence initial={false}>
            {(surpriseOpen || isEditable) && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="max-w-xl pt-2 flex flex-col gap-2"
              >
                <EditableText
                  fieldKey="finalSurprise"
                  label="Post-Credits Surprise Message"
                  as="p"
                  multiline
                  className="text-[19px] sm:text-[24px] italic leading-[30px]"
                  style={{ ...FONT_DISPLAY, color: '#F2B880' }}
                >
                  {finalSurprise}
                </EditableText>
                <span className="text-[11px] uppercase tracking-[0.2em]" style={{ ...FONT_MONO, color: '#D7BCA5' }}>
                  HAPPY VALENTINE&apos;S DAY · END OF REEL
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>

      <footer
        className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-5 border-t flex flex-col sm:flex-row items-center justify-between gap-2 text-center"
        style={{ borderColor: '#E1CCB6' }}
      >
        <span className="text-[11px] uppercase tracking-[0.18em]" style={{ ...FONT_MONO, color: '#B84A1E' }}>
          KEEPSAKE · THE GOLDEN HOUR
        </span>
        <span className="text-[11px] uppercase tracking-[0.18em]" style={{ ...FONT_MONO, color: '#6E4C3B' }}>
          35MM SUNSET EDITORIAL
        </span>
      </footer>
      <div className="w-full h-3.5 bg-[#2B1D16] golden-film-perforations opacity-90" />
    </div>
  );
};

export default TheGoldenHourTemplate;

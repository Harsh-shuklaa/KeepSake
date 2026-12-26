import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, ImagePlus, Infinity as InfinityIcon, Sparkles } from 'lucide-react';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage, useStudioEdit } from '../../studio/StudioEditContext';

const FONT_SERIF = { fontFamily: "'Cormorant Garamond', Georgia, serif" };
const FONT_SCRIPT = { fontFamily: "'Great Vibes', 'Dancing Script', cursive" };
const FONT_SANS = { fontFamily: "'Varela Round', system-ui, sans-serif" };

const HEART_CLIP =
  'polygon(50% 93%, 15% 63%, 4% 38%, 10% 17%, 26% 7%, 42% 13%, 50% 26%, 58% 13%, 74% 7%, 90% 17%, 96% 38%, 85% 63%)';

const getPhotoSlot = (photos, index) => {
  const raw = Array.isArray(photos) ? photos[index] : null;
  if (!raw) return null;
  if (typeof raw === 'string') return { url: raw, caption: '', crop: null };
  const url = raw.url || raw.src || '';
  return url ? { url, caption: raw.caption || '', crop: raw.crop || null } : null;
};

const EmptySlotFrame = ({ label, isEditable, compact = false }) => (
  <div
    className="w-full h-full flex flex-col items-center justify-center text-center p-4"
    style={{
      background:
        'radial-gradient(circle at 50% 35%, rgba(228,194,133,0.22) 0%, rgba(92,22,40,0.08) 65%, rgba(92,22,40,0.14) 100%)',
    }}
  >
    <div
      className={`${compact ? 'w-10 h-10' : 'w-12 h-12'} rounded-full flex items-center justify-center mb-2.5`}
      style={{
        backgroundColor: 'rgba(92,22,40,0.08)',
        border: '1px solid rgba(201,169,110,0.55)',
      }}
    >
      {isEditable ? (
        <ImagePlus size={compact ? 16 : 20} style={{ color: '#5C1628' }} />
      ) : (
        <Heart size={compact ? 16 : 20} style={{ color: '#5C1628' }} />
      )}
    </div>
    <span
      className="text-[11px] uppercase tracking-[0.2em] font-semibold"
      style={{ ...FONT_SANS, color: '#5C1628' }}
    >
      {label}
    </span>
    {isEditable && (
      <span className="text-[10px] mt-1" style={{ ...FONT_SANS, color: '#544245' }}>
        Click to upload photo
      </span>
    )}
  </div>
);

const TheEternalLoveStoryTemplate = ({ content = {} }) => {
  const { isEditable } = useStudioEdit();
  const [sealBroken, setSealBroken] = useState(false);

  const partner1 = content.partner1Name || content.senderName || 'Aarav';
  const partner2 = content.partner2Name || content.recipientName || 'Meera';
  const anniversaryDate = content.anniversaryDate || '24 November 2026';
  const eyebrow = content.eyebrow || 'An Anniversary Keepsake';
  const headline = content.heading || 'The Eternal Love Story';
  const heroSubtitle =
    content.introText ||
    'Every chapter written with you feels like ivory stationery, warm candlelight, and a promise that grows richer with every passing year.';

  const memoryHeading = content.memoryHeading || 'Our Memories';
  const memorySubheading =
    content.memorySubheading || 'Three quiet frames we will always keep close to heart.';

  const mem1Caption = content.mem1Caption || 'The golden evening we laughed until the stars came out';
  const mem2Caption = content.mem2Caption || 'Walking hand in hand through our favorite city';
  const mem3Caption = content.mem3Caption || 'Celebrating another year of choosing each other';

  const letterSalutation = content.letterSalutation || `My Dearest ${partner2},`;
  const letterP1 =
    content.letterParagraph1 ||
    content.message ||
    'From the very first day our paths crossed, you turned ordinary mornings into something worth celebrating. Loving you has been the gentlest, most certain truth of my life.';
  const letterP2 =
    content.letterParagraph2 ||
    'Thank you for the patience you bring to my restless days, for your unforgettable laugh, and for making every year with you feel like our finest chapter yet.';
  const letterClosing = content.letterClosing || 'Forever & Always Yours,';

  const foreverHeadline = content.foreverHeadline || 'You & Me, Always Forever';
  const foreverNote =
    content.foreverNote || 'One story. Endless chapters. Two hearts bound in gold.';

  const photos = Array.isArray(content.photos) ? content.photos : [];
  const heroPhoto = getPhotoSlot(photos, 0);
  const memorySlots = [
    { index: 1, key: 'mem1Caption', caption: mem1Caption, label: 'Memory Frame 01', aspect: 'aspect-[3/4]', tilt: 'md:-rotate-2' },
    { index: 2, key: 'mem2Caption', caption: mem2Caption, label: 'Memory Frame 02', aspect: 'aspect-[4/5]', tilt: 'md:translate-y-8' },
    { index: 3, key: 'mem3Caption', caption: mem3Caption, label: 'Memory Frame 03', aspect: 'aspect-[4/3]', tilt: 'md:rotate-2' },
  ];

  const petals = [
    { left: '8%', delay: 0, dur: 11, size: 10 },
    { left: '22%', delay: 2.5, dur: 13, size: 8 },
    { left: '41%', delay: 1.2, dur: 12, size: 12 },
    { left: '67%', delay: 3.4, dur: 14, size: 9 },
    { left: '84%', delay: 0.8, dur: 11.5, size: 11 },
    { left: '92%', delay: 4.1, dur: 13.5, size: 7 },
  ];

  return (
    <div
      className="relative min-h-screen w-full overflow-x-hidden antialiased"
      style={{
        backgroundColor: '#FDF9F2',
        color: '#1C1C18',
        ...FONT_SERIF,
      }}
    >
      {/* Subtle ivory vignette & floating rose petals */}
      <div
        className="pointer-events-none fixed inset-0 z-0 opacity-40"
        style={{
          background:
            'radial-gradient(ellipse at top, rgba(228,194,133,0.22) 0%, transparent 55%), radial-gradient(ellipse at bottom, rgba(92,22,40,0.09) 0%, transparent 60%)',
        }}
      />

      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden motion-reduce:hidden">
        {petals.map((p, i) => (
          <motion.span
            key={i}
            initial={{ y: -24, opacity: 0, rotate: 0 }}
            animate={{ y: '105vh', opacity: [0, 0.55, 0.4, 0], rotate: 220 }}
            transition={{
              repeat: Infinity,
              duration: p.dur,
              delay: p.delay,
              ease: 'linear',
            }}
            className="absolute top-0 rounded-full"
            style={{
              left: p.left,
              width: p.size,
              height: p.size * 1.45,
              background:
                i % 2 === 0
                  ? 'linear-gradient(135deg, rgba(92,22,40,0.32), rgba(147,0,10,0.18))'
                  : 'linear-gradient(135deg, rgba(228,194,133,0.5), rgba(201,169,110,0.22))',
              borderRadius: '70% 30% 70% 30%',
            }}
          />
        ))}
      </div>

      {/* Header Crest */}
      <header className="relative z-10 max-w-5xl mx-auto px-5 sm:px-8 pt-8 pb-4 flex items-center justify-between border-b border-[#E6E2DB]">
        <EditableText
          fieldKey="eyebrow"
          label="Top Eyebrow"
          as="span"
          className="text-[11px] uppercase tracking-[0.26em] font-semibold"
          style={{ ...FONT_SANS, color: '#5C1628' }}
        >
          {eyebrow}
        </EditableText>
        <EditableText
          fieldKey="anniversaryDate"
          label="Anniversary Date"
          as="span"
          className="text-[11px] uppercase tracking-[0.22em]"
          style={{ ...FONT_SANS, color: '#544245' }}
        >
          {anniversaryDate}
        </EditableText>
      </header>

      {/* Hero with Double-Gold Heart-Shaped Couple Photo Frame */}
      <section className="relative z-10 max-w-5xl mx-auto px-5 sm:px-8 pt-12 sm:pt-16 pb-16 sm:pb-24 text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="space-y-5"
        >
          <p
            className="text-lg sm:text-2xl tracking-[0.28em] uppercase font-medium"
            style={{ ...FONT_SERIF, color: '#C9A96E' }}
          >
            <EditableText fieldKey="partner1Name" label="Partner 1 Name" as="span">
              {partner1}
            </EditableText>
            <span className="mx-3" style={{ ...FONT_SCRIPT, color: '#5C1628', textTransform: 'none', fontSize: '1.35em' }}>
              &amp;
            </span>
            <EditableText fieldKey="partner2Name" label="Partner 2 Name" as="span">
              {partner2}
            </EditableText>
          </p>

          <EditableText
            fieldKey="heading"
            label="Main Headline"
            as="h1"
            className="text-4xl sm:text-6xl md:text-7xl font-medium tracking-tight leading-[1.08]"
            style={{ ...FONT_SERIF, color: '#5C1628' }}
          >
            {headline}
          </EditableText>

          <div className="flex items-center justify-center gap-3 py-1">
            <span className="w-12 sm:w-20 h-px bg-[#C9A96E]" />
            <Sparkles size={14} style={{ color: '#C9A96E' }} />
            <span className="w-12 sm:w-20 h-px bg-[#C9A96E]" />
          </div>

          <EditableText
            fieldKey="introText"
            label="Hero Subtitle"
            as="p"
            multiline
            className="max-w-xl mx-auto text-base sm:text-lg italic leading-relaxed"
            style={{ color: '#544245' }}
          >
            {heroSubtitle}
          </EditableText>
        </motion.div>

        {/* Double-Gold Heart-Shaped Couple Portrait Frame */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.85, delay: 0.15 }}
          className="mt-10 sm:mt-14 mx-auto max-w-[340px] sm:max-w-[400px]"
        >
          <div className="relative p-2.5 sm:p-3" style={{ filter: 'drop-shadow(0 24px 40px rgba(92,22,40,0.16))' }}>
            {/* Outer gold heart halo */}
            <div
              className="p-[3px]"
              style={{
                clipPath: HEART_CLIP,
                background: 'linear-gradient(135deg, #E4C285 0%, #C9A96E 50%, #9E7B3B 100%)',
              }}
            >
              {/* Ivory separator */}
              <div className="p-[6px]" style={{ clipPath: HEART_CLIP, backgroundColor: '#FDF9F2' }}>
                {/* Inner gold trim */}
                <div
                  className="p-[2px]"
                  style={{
                    clipPath: HEART_CLIP,
                    background: 'linear-gradient(135deg, #C9A96E 0%, #5C1628 100%)',
                  }}
                >
                  <EditableImage index={0} label="Couple Hero Portrait">
                    <div
                      className="w-full aspect-square overflow-hidden"
                      style={{ clipPath: HEART_CLIP, backgroundColor: '#F3ECE0' }}
                    >
                      {heroPhoto ? (
                        <CroppedPhoto
                          src={heroPhoto.url}
                          alt={heroPhoto.caption || `${partner1} and ${partner2}`}
                          crop={heroPhoto.crop}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <EmptySlotFrame label="Couple Portrait" isEditable={isEditable} />
                      )}
                    </div>
                  </EditableImage>
                </div>
              </div>
            </div>
          </div>
          <p
            className="mt-4 text-xs uppercase tracking-[0.24em]"
            style={{ ...FONT_SANS, color: '#8A6F3E' }}
          >
            Celebrated · {anniversaryDate}
          </p>
        </motion.div>
      </section>

      {/* Asymmetrical 3-Frame Our Memories Gallery */}
      <section className="relative z-10 max-w-5xl mx-auto px-5 sm:px-8 py-14 sm:py-20 border-t border-[#E6E2DB]">
        <div className="text-center space-y-3 mb-12 sm:mb-16">
          <p
            className="text-[11px] uppercase tracking-[0.28em] font-semibold"
            style={{ ...FONT_SANS, color: '#C9A96E' }}
          >
            Chapter I
          </p>
          <EditableText
            fieldKey="memoryHeading"
            label="Gallery Heading"
            as="h2"
            className="text-3xl sm:text-5xl font-medium"
            style={{ ...FONT_SERIF, color: '#5C1628' }}
          >
            {memoryHeading}
          </EditableText>
          <EditableText
            fieldKey="memorySubheading"
            label="Gallery Subheading"
            as="p"
            className="text-sm sm:text-base italic max-w-md mx-auto"
            style={{ color: '#544245' }}
          >
            {memorySubheading}
          </EditableText>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-7 items-start pb-6 md:pb-10">
          {memorySlots.map((slot) => {
            const p = getPhotoSlot(photos, slot.index);
            return (
              <figure
                key={slot.index}
                className={`bg-white p-3.5 sm:p-4 border border-[#E6E2DB] shadow-[0_18px_40px_rgba(28,28,24,0.08)] transition-transform duration-300 hover:-translate-y-1 ${slot.tilt}`}
              >
                <div className="p-[2px] border border-[#E4C285]/70">
                  <EditableImage index={slot.index} label={slot.label}>
                    <div className={`${slot.aspect} w-full overflow-hidden bg-[#F5EFE4]`}>
                      {p ? (
                        <CroppedPhoto
                          src={p.url}
                          alt={p.caption || slot.label}
                          crop={p.crop}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <EmptySlotFrame label={slot.label} isEditable={isEditable} compact />
                      )}
                    </div>
                  </EditableImage>
                </div>
                <EditableText
                  fieldKey={slot.key}
                  label={`${slot.label} Caption`}
                  as="figcaption"
                  className="pt-4 pb-1 px-1 text-center text-sm italic leading-snug"
                  style={{ color: '#544245' }}
                >
                  {p?.caption || slot.caption}
                </EditableText>
              </figure>
            );
          })}
        </div>
      </section>

      {/* Textured Ivory Stationery Love Letter with Burgundy Wax Seal */}
      <section className="relative z-10 max-w-3xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <div
          className="relative bg-[#FFFFFF] border border-[#E6E2DB] p-7 sm:p-14 shadow-[0_28px_60px_rgba(92,22,40,0.09)]"
          style={{
            backgroundImage:
              'linear-gradient(180deg, rgba(253,249,242,0.92) 0%, rgba(255,255,255,0.98) 100%)',
          }}
        >
          {/* Corner brass ticks */}
          <span className="absolute top-3 left-3 w-5 h-5 border-t border-l border-[#C9A96E]" />
          <span className="absolute top-3 right-3 w-5 h-5 border-t border-r border-[#C9A96E]" />
          <span className="absolute bottom-3 left-3 w-5 h-5 border-b border-l border-[#C9A96E]" />
          <span className="absolute bottom-3 right-3 w-5 h-5 border-b border-r border-[#C9A96E]" />

          <div className="text-center mb-8">
            <button
              type="button"
              onClick={() => setSealBroken((v) => !v)}
              title="Tap the burgundy wax seal"
              className="mx-auto w-16 h-16 rounded-full flex items-center justify-center shadow-[0_10px_24px_rgba(92,22,40,0.35)] transition-transform duration-300 hover:scale-105 cursor-pointer"
              style={{
                background: 'radial-gradient(circle at 35% 30%, #8A2438 0%, #5C1628 65%, #3A0B17 100%)',
                border: '2px solid rgba(228,194,133,0.45)',
              }}
            >
              <Heart
                size={22}
                style={{ color: '#E4C285' }}
                className={sealBroken ? 'fill-[#E4C285]' : ''}
              />
            </button>
            <p
              className="mt-3 text-[10px] uppercase tracking-[0.28em]"
              style={{ ...FONT_SANS, color: '#8A6F3E' }}
            >
              {sealBroken ? 'Unsealed with love' : 'Sealed for You · Tap Seal'}
            </p>
          </div>

          <div className="space-y-6 text-left">
            <EditableText
              fieldKey="letterSalutation"
              label="Letter Salutation"
              as="p"
              className="text-3xl sm:text-4xl"
              style={{ ...FONT_SCRIPT, color: '#5C1628' }}
            >
              {letterSalutation}
            </EditableText>

            <EditableText
              fieldKey="letterParagraph1"
              label="Love Letter Paragraph 1"
              as="p"
              multiline
              className="text-base sm:text-xl leading-[1.85]"
              style={{ color: '#31302C' }}
            >
              {letterP1}
            </EditableText>

            <EditableText
              fieldKey="letterParagraph2"
              label="Love Letter Paragraph 2"
              as="p"
              multiline
              className="text-base sm:text-xl leading-[1.85]"
              style={{ color: '#31302C' }}
            >
              {letterP2}
            </EditableText>

            <div className="pt-6 text-right space-y-1">
              <EditableText
                fieldKey="letterClosing"
                label="Letter Closing"
                as="p"
                className="text-sm italic"
                style={{ color: '#544245' }}
              >
                {letterClosing}
              </EditableText>
              <p className="text-3xl sm:text-4xl" style={{ ...FONT_SCRIPT, color: '#5C1628' }}>
                {partner1}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* You & Me, Always Forever Footer */}
      <footer
        className="relative z-10 w-full py-16 sm:py-24 px-5 sm:px-8 text-center"
        style={{ backgroundColor: '#5C1628', color: '#FDF9F2' }}
      >
        <div className="max-w-3xl mx-auto space-y-5">
          <div className="mx-auto w-16 h-16 rounded-full border border-[#E4C285]/60 flex items-center justify-center">
            <InfinityIcon size={30} style={{ color: '#E4C285' }} />
          </div>

          <EditableText
            fieldKey="foreverHeadline"
            label="Closing Headline"
            as="h2"
            className="text-3xl sm:text-5xl font-medium"
            style={{ ...FONT_SERIF, color: '#FDF9F2' }}
          >
            {foreverHeadline}
          </EditableText>

          <EditableText
            fieldKey="foreverNote"
            label="Closing Note"
            as="p"
            className="text-sm sm:text-base italic tracking-wide"
            style={{ color: '#E4C285' }}
          >
            {foreverNote}
          </EditableText>

          <div className="pt-4">
            <span className="inline-block w-14 h-px bg-[#E4C285]/50 mb-4" />
            <p
              className="text-[11px] uppercase tracking-[0.28em]"
              style={{ ...FONT_SANS, color: 'rgba(253,249,242,0.72)' }}
            >
              {partner1} &amp; {partner2} · {anniversaryDate}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default TheEternalLoveStoryTemplate;

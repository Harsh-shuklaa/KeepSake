import React from 'react';
import { motion } from 'framer-motion';
import { Flower2, ImagePlus, Leaf } from 'lucide-react';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage, useStudioEdit } from '../../studio/StudioEditContext';

const FONT_SERIF = { fontFamily: "'Playfair Display', Georgia, serif" };
const FONT_SCRIPT = { fontFamily: "'Dancing Script', cursive" };
const FONT_SANS = { fontFamily: "'DM Sans', system-ui, sans-serif" };

const getPhotoSlot = (photos, index) => {
  const raw = Array.isArray(photos) ? photos[index] : null;
  if (!raw) return null;
  if (typeof raw === 'string') return { url: raw, caption: '', crop: null };
  const url = raw.url || raw.src || '';
  return url ? { url, caption: raw.caption || '', crop: raw.crop || null } : null;
};

const BotanicalPlaceholder = ({ label, isEditable, compact = false }) => (
  <div
    className="w-full h-full flex flex-col items-center justify-center text-center p-4"
    style={{
      background:
        'linear-gradient(180deg, rgba(234,236,227,0.95) 0%, rgba(213,216,204,0.8) 100%)',
    }}
  >
    <div
      className={`${compact ? 'w-10 h-10' : 'w-12 h-12'} rounded-full flex items-center justify-center mb-2.5`}
      style={{
        backgroundColor: 'rgba(36,59,46,0.08)',
        border: '1px solid rgba(184,146,90,0.55)',
      }}
    >
      {isEditable ? (
        <ImagePlus size={compact ? 16 : 20} style={{ color: '#243B2E' }} />
      ) : (
        <Leaf size={compact ? 16 : 20} style={{ color: '#4A5D52' }} />
      )}
    </div>
    <span
      className="text-[11px] uppercase tracking-[0.18em] font-medium"
      style={{ ...FONT_SANS, color: '#243B2E' }}
    >
      {label}
    </span>
    {isEditable && (
      <span className="text-[10px] mt-1" style={{ ...FONT_SANS, color: '#4A5D52' }}>
        Click to upload photo
      </span>
    )}
  </div>
);

const PressedBotanicalsTemplate = ({ content = {} }) => {
  const { isEditable } = useStudioEdit();

  const partner1 = content.partner1Name || content.senderName || 'Kabir';
  const partner2 = content.partner2Name || content.recipientName || 'Isha';
  const anniversaryDate = content.anniversaryDate || '12 October 2026';
  const eyebrow = content.eyebrow || 'Sunlit Heirloom Scrapbook';
  const headline = content.heading || 'Pressed Botanicals';
  const introText =
    content.introText ||
    'Like wildflowers pressed between linen pages, our quietest days have become my favorite keepsakes.';

  const cards = [
    { index: 1, key: 'mem1Caption', caption: content.mem1Caption || 'Sunday mornings with warm chai & sunlight', label: 'Specimen 01', tilt: 'md:-rotate-2' },
    { index: 2, key: 'mem2Caption', caption: content.mem2Caption || 'Long walks beneath blossoming trees', label: 'Specimen 02', tilt: 'md:rotate-1 md:translate-y-4' },
    { index: 3, key: 'mem3Caption', caption: content.mem3Caption || 'Saving every small joy in our scrapbook', label: 'Specimen 03', tilt: 'md:rotate-2' },
  ];

  const journalHeading = content.journalHeading || 'Notes From My Botanical Journal';
  const letterP1 =
    content.letterParagraph1 ||
    content.message ||
    'Loving you feels like opening the window after the first monsoon rain — calm, grounded, and unmistakably home.';
  const letterP2 =
    content.letterParagraph2 ||
    'Thank you for tending to our little life with such kindness, humor, and grace. May we keep growing side by side through every season ahead.';
  const footerLine = content.footerLine || 'Rooted in love, blooming every year.';

  const photos = Array.isArray(content.photos) ? content.photos : [];
  const heroPhoto = getPhotoSlot(photos, 0);

  return (
    <div
      className="relative min-h-screen w-full overflow-x-hidden antialiased"
      style={{
        backgroundColor: '#F7F5EE',
        color: '#243B2E',
        ...FONT_SANS,
      }}
    >
      {/* Top Herbarium Masthead */}
      <header className="max-w-5xl mx-auto px-5 sm:px-8 pt-8 pb-4 flex items-center justify-between border-b border-[#D5D8CC]">
        <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] font-medium" style={{ color: '#4A5D52' }}>
          <Leaf size={13} style={{ color: '#9E4A47' }} />
          <EditableText fieldKey="eyebrow" label="Top Eyebrow" as="span">
            {eyebrow}
          </EditableText>
        </span>
        <EditableText
          fieldKey="anniversaryDate"
          label="Anniversary Date"
          as="span"
          className="text-[11px] uppercase tracking-[0.2em]"
          style={{ color: '#4A5D52' }}
        >
          {anniversaryDate}
        </EditableText>
      </header>

      {/* Hero with Cathedral-Arch Portrait Frame */}
      <section className="max-w-5xl mx-auto px-5 sm:px-8 pt-12 sm:pt-16 pb-16 sm:pb-24 grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="md:col-span-6 space-y-5 text-center md:text-left"
        >
          <p className="text-2xl sm:text-3xl" style={{ ...FONT_SCRIPT, color: '#9E4A47' }}>
            <EditableText fieldKey="partner1Name" label="Partner 1 Name" as="span">
              {partner1}
            </EditableText>
            <span className="mx-2 text-[#B8925A]">&amp;</span>
            <EditableText fieldKey="partner2Name" label="Partner 2 Name" as="span">
              {partner2}
            </EditableText>
          </p>

          <EditableText
            fieldKey="heading"
            label="Headline"
            as="h1"
            className="text-4xl sm:text-5xl md:text-6xl font-medium leading-[1.08] tracking-tight"
            style={{ ...FONT_SERIF, color: '#243B2E' }}
          >
            {headline}
          </EditableText>

          <div className="flex items-center justify-center md:justify-start gap-2">
            <span className="w-10 h-px bg-[#B8925A]" />
            <Flower2 size={14} style={{ color: '#9E4A47' }} />
            <span className="w-10 h-px bg-[#B8925A]" />
          </div>

          <EditableText
            fieldKey="introText"
            label="Hero Subtitle"
            as="p"
            multiline
            className="text-sm sm:text-base leading-relaxed max-w-md mx-auto md:mx-0"
            style={{ color: '#4A5D52' }}
          >
            {introText}
          </EditableText>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="md:col-span-6 flex justify-center"
        >
          <div
            className="p-2.5 sm:p-3 border border-[#B8925A] bg-white shadow-[0_22px_50px_rgba(36,59,46,0.12)] w-full max-w-[330px]"
            style={{ borderRadius: '9999px 9999px 18px 18px' }}
          >
            <EditableImage index={0} label="Arch Couple Portrait">
              <div
                className="aspect-[3/4] w-full overflow-hidden bg-[#EAECE3]"
                style={{ borderRadius: '9999px 9999px 12px 12px' }}
              >
                {heroPhoto ? (
                  <CroppedPhoto
                    src={heroPhoto.url}
                    alt={heroPhoto.caption || `${partner1} and ${partner2}`}
                    crop={heroPhoto.crop}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <BotanicalPlaceholder label="Cathedral Portrait" isEditable={isEditable} />
                )}
              </div>
            </EditableImage>
          </div>
        </motion.div>
      </section>

      {/* 3 Tilted Scrapbook Photo Cards */}
      <section className="max-w-5xl mx-auto px-5 sm:px-8 py-14 sm:py-20 border-t border-[#D5D8CC]">
        <div className="text-center space-y-2 mb-12">
          <p className="text-[11px] uppercase tracking-[0.26em] font-medium" style={{ color: '#9E4A47' }}>
            Pressed Memories
          </p>
          <h2 className="text-3xl sm:text-4xl font-medium" style={{ ...FONT_SERIF, color: '#243B2E' }}>
            Collected Seasons
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start pb-6">
          {cards.map((c) => {
            const p = getPhotoSlot(photos, c.index);
            return (
              <figure
                key={c.index}
                className={`relative bg-white p-3.5 border border-[#D5D8CC] shadow-[0_14px_30px_rgba(36,59,46,0.09)] transition-transform duration-300 hover:-translate-y-1 ${c.tilt}`}
              >
                {/* Botanical tape tab */}
                <span
                  className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-4 opacity-70"
                  style={{ backgroundColor: '#EAECE3', border: '1px solid #D5D8CC' }}
                />
                <EditableImage index={c.index} label={c.label}>
                  <div className="aspect-[4/5] w-full overflow-hidden bg-[#EAECE3]">
                    {p ? (
                      <CroppedPhoto
                        src={p.url}
                        alt={p.caption || c.label}
                        crop={p.crop}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <BotanicalPlaceholder label={c.label} isEditable={isEditable} compact />
                    )}
                  </div>
                </EditableImage>
                <EditableText
                  fieldKey={c.key}
                  label={`${c.label} Caption`}
                  as="figcaption"
                  className="pt-3.5 pb-1 text-center text-xl leading-snug"
                  style={{ ...FONT_SCRIPT, color: '#243B2E' }}
                >
                  {p?.caption || c.caption}
                </EditableText>
              </figure>
            );
          })}
        </div>
      </section>

      {/* Lined Botanical Journal Love Letter */}
      <section className="max-w-3xl mx-auto px-5 sm:px-8 py-14 sm:py-22">
        <div
          className="rounded-2xl border border-[#D5D8CC] bg-[#FFFFFF] p-7 sm:p-12 shadow-[0_18px_40px_rgba(36,59,46,0.08)]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(to bottom, transparent 0px, transparent 35px, #EAECE3 36px)',
          }}
        >
          <EditableText
            fieldKey="journalHeading"
            label="Journal Heading"
            as="h2"
            className="text-2xl sm:text-3xl font-medium mb-6 pb-2 border-b border-[#B8925A]/50"
            style={{ ...FONT_SERIF, color: '#9E4A47' }}
          >
            {journalHeading}
          </EditableText>

          <div className="space-y-6">
            <EditableText
              fieldKey="letterParagraph1"
              label="Journal Entry 1"
              as="p"
              multiline
              className="text-base sm:text-lg leading-[36px]"
              style={{ color: '#243B2E' }}
            >
              {letterP1}
            </EditableText>
            <EditableText
              fieldKey="letterParagraph2"
              label="Journal Entry 2"
              as="p"
              multiline
              className="text-base sm:text-lg leading-[36px]"
              style={{ color: '#4A5D52' }}
            >
              {letterP2}
            </EditableText>
            <p className="pt-4 text-right text-3xl sm:text-4xl" style={{ ...FONT_SCRIPT, color: '#9E4A47' }}>
              With love, {partner1}
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-5 text-center border-t border-[#D5D8CC] bg-[#EAECE3]/70 mt-8">
        <Flower2 size={20} className="mx-auto mb-2" style={{ color: '#9E4A47' }} />
        <EditableText
          fieldKey="footerLine"
          label="Footer Line"
          as="p"
          className="text-2xl"
          style={{ ...FONT_SCRIPT, color: '#243B2E' }}
        >
          {footerLine}
        </EditableText>
        <p className="mt-2 text-[11px] uppercase tracking-[0.22em]" style={{ color: '#4A5D52' }}>
          {partner1} &amp; {partner2} · {anniversaryDate}
        </p>
      </footer>
    </div>
  );
};

export default PressedBotanicalsTemplate;

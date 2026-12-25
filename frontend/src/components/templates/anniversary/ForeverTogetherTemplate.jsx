import React from 'react';
import { motion } from 'framer-motion';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage, EditableSection } from '../../studio/StudioEditContext';

const SAMPLE_PHOTOS = [
  { url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80', caption: 'In quiet elegance' },
  { url: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1000&q=80', caption: 'Always beside you' },
];

const ForeverTogetherTemplate = ({ content = {} }) => {
  const partner1 = content.partner1Name || content.senderName || 'Vikram';
  const partner2 = content.partner2Name || content.recipientName || 'Nisha';
  const duration = content.relationshipDuration || '4 Years Together';
  const dateStr = content.anniversaryDate || '';
  const heading = content.heading || 'Forever, Simply.';
  const message =
    content.message ||
    'Quietly, steadily, and endlessly — loving you has been the simplest and finest decision of my life.';
  const highlights =
    Array.isArray(content.highlights) && content.highlights.length > 0
      ? content.highlights
      : [
          '1,460 days of choosing each other',
          '12 cities explored hand in hand',
          '1 timeless promise kept every morning',
        ];
  const photos =
    Array.isArray(content.photos) && content.photos.length > 0 ? content.photos : SAMPLE_PHOTOS;

  return (
    <div
      className="min-h-full py-16 sm:py-24 px-6 sm:px-12"
      style={{ backgroundColor: '#FDFBF7', color: '#211C19', fontFamily: "'Lora', Georgia, serif" }}
    >
      <div className="max-w-4xl mx-auto space-y-20">
        {/* Minimal Luxury Masthead */}
        <motion.header
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9 }}
          className="text-center space-y-6"
        >
          <p className="text-[11px] font-sans uppercase tracking-[0.38em] text-[#B39155]">
            <EditableText fieldKey="partner1Name" label="Your Name" as="span">{partner1}</EditableText> &nbsp;—&nbsp; <EditableText fieldKey="partner2Name" label="Partner Name" as="span">{partner2}</EditableText>
          </p>
          <EditableText
            fieldKey="heading"
            label="Headline"
            as="h1"
            className="text-5xl sm:text-7xl font-normal tracking-tight text-[#211C19]"
            style={{ fontFamily: "'DM Serif Display', 'Cormorant Garamond', Georgia, serif" }}
          >
            {heading}
          </EditableText>
          <div className="w-16 h-px bg-[#C5A367] mx-auto" />
          <p className="text-xs font-sans uppercase tracking-[0.28em] text-[#8B7B6E]">
            <EditableText fieldKey="relationshipDuration" label="Duration" as="span">{duration}</EditableText>
            {dateStr ? ` · ${dateStr}` : ''}
          </p>
        </motion.header>

        {/* Oversized Editorial Photograph */}
        {photos[0] && (
          <EditableImage index={0} label="Lead Photograph">
            <figure className="space-y-4">
              <div className="aspect-[16/9] overflow-hidden border border-[#EFE7DA]">
                <CroppedPhoto
                  src={photos[0].url || photos[0].src}
                  alt={photos[0].caption || `${partner1} and ${partner2}`}
                  crop={photos[0].crop}
                  className="w-full h-full object-cover"
                />
              </div>
              {photos[0].caption && (
                <figcaption className="text-center text-xs font-sans uppercase tracking-[0.22em] text-[#8B7B6E]">
                  {photos[0].caption}
                </figcaption>
              )}
            </figure>
          </EditableImage>
        )}

        {/* Relationship Highlights */}
        <EditableSection fieldKey="highlights" label="Relationship Highlights">
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-8 border-y border-[#E9DFCE] py-12 text-center">
            {highlights.map((item, idx) => (
              <div key={idx} className="space-y-2">
                <span className="text-[10px] font-sans uppercase tracking-[0.3em] text-[#C5A367]">
                  0{idx + 1}
                </span>
                <p className="text-sm sm:text-base text-[#3A312C] leading-relaxed">{item}</p>
              </div>
            ))}
          </section>
        </EditableSection>

        {/* Secondary Photos */}
        {photos.length > 1 && (
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {photos.slice(1).map((p, i) => (
              <EditableImage key={p.id || i} index={i + 1} label={`Photo #${i + 2}`}>
                <div className="aspect-[4/3] overflow-hidden border border-[#EFE7DA]">
                  <CroppedPhoto
                    src={p.url || p.src}
                    alt={p.caption || 'Memory'}
                    crop={p.crop}
                    className="w-full h-full object-cover"
                  />
                </div>
              </EditableImage>
            ))}
          </section>
        )}

        {/* Personal Closing */}
        <footer className="max-w-2xl mx-auto text-center space-y-6 pt-4">
          <EditableText fieldKey="message" label="Closing Message" as="p" multiline className="text-xl sm:text-2xl leading-relaxed text-[#211C19] italic">
            “{message}”
          </EditableText>
          <div className="w-10 h-px bg-[#C5A367] mx-auto" />
          <p className="text-xs font-sans uppercase tracking-[0.3em] text-[#B39155]">
            Yours Always, {partner1}
          </p>
        </footer>
      </div>
    </div>
  );
};

export default ForeverTogetherTemplate;

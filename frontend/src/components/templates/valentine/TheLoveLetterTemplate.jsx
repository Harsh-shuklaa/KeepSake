import React, { useState } from 'react';
import { EditableText, EditableImage, useStudioEdit } from '../../studio/StudioEditContext';
import CroppedPhoto from '../../studio/CroppedPhoto';
import FloatingMusicPill from '../FloatingMusicPill';

const DEFAULT_PHOTOS = [
  { url: '/valentine-stitch/love_letter_1.jpg', caption: 'Slow Sunday coffee & warm croissants' },
  { url: '/valentine-stitch/love_letter_2.jpg', caption: 'Golden hour walks with nowhere to rush' },
  { url: '/valentine-stitch/love_letter_3.jpg', caption: 'The first note you left on my desk' },
  { url: '/valentine-stitch/love_letter_4.jpg', caption: 'Unfiltered laughter at the botanical gardens' },
  { url: '/valentine-stitch/love_letter_5.jpg', caption: 'Shared bookshelves & quiet afternoons' },
  { url: '/valentine-stitch/love_letter_6.jpg', caption: 'Celebrating our anniversary by candlelight' },
];

const getPhotoEntry = (photos, index) => {
  const raw = Array.isArray(photos) ? photos[index] : null;
  if (!raw) return null;
  if (typeof raw === 'string') return { url: raw, caption: '', crop: null };
  const url = raw.url || raw.src || '';
  return url ? { url, caption: raw.caption || '', crop: raw.crop || null } : null;
};

const FONT_DISPLAY = { fontFamily: '"Cormorant Infant", Georgia, serif' };
const FONT_SCRIPT = { fontFamily: '"Caveat", cursive' };
const FONT_BODY = { fontFamily: '"Merriweather Sans", system-ui, sans-serif' };

const TheLoveLetterTemplate = ({ surprise = {}, isPreview = false }) => {
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const { isEditable } = useStudioEdit();

  const cfg = surprise?.config || {};
  const tc = cfg.templateContent || {};
  const photos = Array.isArray(surprise?.photos) ? surprise.photos : [];
  const musicUrl = tc.musicUrl || cfg.musicUrl || '';

  const showDemoFallback = isPreview && !isEditable;

  const mastheadLeft = tc.mastheadLeft || 'Keepsake · No. 01';
  const mastheadDate = tc.mastheadDate || '14 February';
  const eyebrow = tc.eyebrow || 'Personal Dispatch';
  const heading = tc.heading || surprise?.title || 'A Letter For You';
  const recipientName = tc.recipientName || surprise?.receiverName || (showDemoFallback ? 'Aarav Sharma' : 'Recipient Name');
  const senderName = tc.senderName || surprise?.senderName || (showDemoFallback ? 'Meera' : 'Your Name');
  const heroIntro =
    tc.heroIntro ||
    'Some feelings deserve cotton paper, a quiet afternoon, and words kept safe from the rush of ordinary days. Unseal the envelope below when you are ready.';

  const envelopeLabel = tc.envelopeLabel || 'A Quiet Note';
  const envelopeQuote =
    tc.envelopeQuote ||
    '“You are the calmest part of my loudest days, and my favourite story to tell.”';

  const letterDateLine = tc.letterDateLine || '14 February 2026 · Mumbai';
  const letterBadge = tc.letterBadge || 'Private & Personal';
  const letterSalutation = tc.letterSalutation || `My dearest ${recipientName.split(' ')[0] || 'love'},`;
  const letterParagraph1 =
    tc.letterContent ||
    'I still remember how effortlessly our first conversation stretched past midnight, as if we had been waiting years to finish the same sentence. Since then, even the smallest errands—picking up morning coffee, walking home in unexpected rain—have turned into my favourite rituals.';
  const letterParagraph2 =
    tc.letterContent2 !== undefined
      ? tc.letterContent2
      : 'Thank you for the patience you bring to my restless days, for remembering how I take my tea, and for making ordinary weeks feel like a place I never want to hurry past.';
  const letterClosing = tc.letterClosing || 'With all my heart,';

  const galleryHeading = tc.galleryHeading || 'Moments Pressed Between Pages';
  const postscriptHeading =
    tc.finalMessage ||
    '“No matter how many chapters we write next, my favourite place will always be right beside you.”';
  const postscriptSignoff = tc.postscriptSignoff || 'Happy Valentine’s Day, my love';

  return (
    <div
      className="min-h-screen w-full flex flex-col overflow-x-hidden antialiased love-letter-paper-grain"
      style={{
        backgroundColor: '#FDF9F3',
        color: '#1C1C18',
        ...FONT_BODY,
      }}
    >
      {/* Editorial Masthead */}
      <header
        className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex items-center justify-between border-b"
        style={{ borderColor: '#DCC0C0' }}
      >
        <div className="flex items-center gap-2">
          <span
            className="material-symbols-outlined text-[16px]"
            style={{ color: '#7C242C' }}
            aria-hidden="true"
          >
            auto_stories
          </span>
          <EditableText
            fieldKey="mastheadLeft"
            label="Masthead Label"
            as="span"
            className="text-[12px] font-semibold uppercase tracking-widest"
            style={{ ...FONT_BODY, color: '#1C1C18', letterSpacing: '0.8px' }}
          >
            {mastheadLeft}
          </EditableText>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <EditableText
            fieldKey="mastheadDate"
            label="Date Label"
            as="span"
            className="hidden sm:inline text-[12px] font-semibold uppercase"
            style={{ ...FONT_BODY, color: '#564242', letterSpacing: '0.8px' }}
          >
            {mastheadDate}
          </EditableText>
          <span
            className="px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-[12px] font-semibold uppercase"
            style={{
              ...FONT_BODY,
              backgroundColor: '#FFDADB',
              color: '#4E2327',
              letterSpacing: '0.8px',
            }}
          >
            {isEditable ? 'Editing Live' : isPreview ? 'Editable Template' : 'For You'}
          </span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-20 flex flex-col gap-12 sm:gap-20">
        {/* 1. Opening Screen: "A Letter For You" + Personalized Recipient Name */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-center">
          <div className="md:col-span-7 flex flex-col gap-4 sm:gap-6">
            <div className="flex items-center justify-between md:justify-start gap-2">
              <div className="inline-flex items-center gap-2">
                <span className="hidden sm:inline-block w-8 h-px" style={{ backgroundColor: '#7C242C' }} />
                <EditableText
                  fieldKey="eyebrow"
                  label="Opening Label"
                  as="span"
                  className="text-[12px] font-semibold uppercase"
                  style={{ ...FONT_BODY, color: '#7C242C', letterSpacing: '0.8px' }}
                >
                  {eyebrow}
                </EditableText>
              </div>
              {/* Compact Mobile Postal Stamp */}
              <div
                className="md:hidden w-12 h-14 border border-dashed flex flex-col items-center justify-center rounded-[2px]"
                style={{ borderColor: '#7C242C', backgroundColor: 'rgba(255, 218, 219, 0.4)' }}
              >
                <span
                  className="material-symbols-outlined text-[16px]"
                  style={{ color: '#7C242C' }}
                  aria-hidden="true"
                >
                  favorite
                </span>
              </div>
            </div>

            <EditableText
              fieldKey="heading"
              label="Main Heading"
              as="h1"
              className="text-[34px] leading-[40px] sm:text-[64px] sm:leading-[70px] font-semibold tracking-[-0.5px] sm:tracking-[-1px] text-balance"
              style={{ ...FONT_DISPLAY, color: '#1C1C18' }}
            >
              {heading}
            </EditableText>

            <div className="flex items-baseline gap-2.5 sm:gap-4 flex-wrap">
              <span
                className="italic text-[22px] sm:text-[28px] leading-[34px] font-medium"
                style={{ ...FONT_DISPLAY, color: '#564242' }}
              >
                Addressed to
              </span>
              <EditableText
                fieldKey="recipientName"
                label="Recipient Name"
                as="span"
                className="text-[28px] sm:text-[32px] leading-[36px] sm:leading-[38px] font-semibold px-2 pb-1 border-b border-dashed"
                style={{ ...FONT_SCRIPT, color: '#7C242C', borderColor: '#7C242C' }}
              >
                {recipientName}
              </EditableText>
              {isEditable && (
                <span
                  className="text-[11px] font-semibold uppercase"
                  style={{ ...FONT_BODY, color: '#564242', letterSpacing: '0.8px' }}
                >
                  (Tap name to edit)
                </span>
              )}
            </div>

            <EditableText
              fieldKey="heroIntro"
              label="Opening Message"
              as="p"
              multiline
              className="text-[14px] sm:text-[16px] leading-[22px] sm:leading-[26px] max-w-prose text-pretty"
              style={{ ...FONT_BODY, color: '#564242' }}
            >
              {heroIntro}
            </EditableText>
          </div>

          {/* Desktop Postal Stamp & Wax Seal Editorial Detail */}
          <div className="hidden md:flex md:col-span-5 justify-end">
            <div
              className="border p-6 rounded-[2px] shadow-sm w-full max-w-sm flex flex-col gap-4 relative"
              style={{ backgroundColor: '#FFFFFF', borderColor: '#DCC0C0' }}
            >
              <div className="flex items-start justify-between">
                <div className="flex flex-col gap-1">
                  <span
                    className="text-[12px] font-semibold uppercase"
                    style={{ ...FONT_BODY, color: '#564242', letterSpacing: '0.8px' }}
                  >
                    Air Mail · Special Post
                  </span>
                  <span
                    className="text-[22px] leading-[28px] font-medium"
                    style={{ ...FONT_SCRIPT, color: '#1C1C18' }}
                  >
                    From my desk to yours
                  </span>
                </div>
                <div
                  className="w-20 h-24 border-2 border-dashed p-1 flex flex-col items-center justify-between rounded-[2px]"
                  style={{ borderColor: '#7C242C', backgroundColor: 'rgba(255, 218, 219, 0.4)' }}
                >
                  <span
                    className="text-[11px] font-semibold uppercase"
                    style={{ ...FONT_BODY, color: '#7C242C', letterSpacing: '0.8px' }}
                  >
                    FEB 14
                  </span>
                  <span
                    className="material-symbols-outlined text-[26px]"
                    style={{ color: '#7C242C' }}
                    aria-hidden="true"
                  >
                    favorite
                  </span>
                  <span
                    className="text-[11px] font-semibold uppercase"
                    style={{ ...FONT_BODY, color: '#7C242C', letterSpacing: '0.8px' }}
                  >
                    49₹
                  </span>
                </div>
              </div>
              <div
                className="border-t pt-4 flex items-center justify-between"
                style={{ borderColor: '#DCC0C0' }}
              >
                <span
                  className="text-[14px] leading-[22px]"
                  style={{ ...FONT_BODY, color: '#564242' }}
                >
                  Postmark: Forever Yours
                </span>
                <span
                  className="w-10 h-10 rounded-full flex items-center justify-center shadow-sm"
                  style={{ backgroundColor: '#7C242C', color: '#FFFFFF' }}
                >
                  <span
                    className="material-symbols-outlined text-[16px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                    aria-hidden="true"
                  >
                    verified
                  </span>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Animated Envelope Section */}
        <section
          className="border rounded-[6px] p-6 sm:p-10 flex flex-col items-center gap-4 sm:gap-6"
          style={{ backgroundColor: '#F7F3ED', borderColor: '#DCC0C0' }}
        >
          <div className="text-center flex flex-col gap-1">
            <span
              className="text-[12px] font-semibold uppercase"
              style={{ ...FONT_BODY, color: '#7C242C', letterSpacing: '0.8px' }}
            >
              {envelopeOpen ? 'Unsealed For You' : 'Interactive Reveal'}
            </span>
            <h2
              className="text-[28px] sm:text-[40px] leading-[34px] sm:leading-[46px] font-semibold tracking-[-0.25px] sm:tracking-[-0.5px]"
              style={{ ...FONT_DISPLAY, color: '#1C1C18' }}
            >
              Open Your Envelope
            </h2>
          </div>

          <div
            className={`relative w-full max-w-xl pt-8 sm:pt-10 pb-2 sm:pb-4 flex flex-col items-center ${
              envelopeOpen ? 'love-letter-envelope-open' : ''
            }`}
          >
            {/* Inner Revealed Message Card */}
            <div
              className="love-letter-envelope-card w-11/12 border p-4 sm:p-6 rounded-[2px] shadow-md opacity-90 z-10 text-center flex flex-col gap-2"
              style={{ backgroundColor: '#FFFFFF', borderColor: '#DCC0C0' }}
            >
              <EditableText
                fieldKey="envelopeLabel"
                label="Envelope Card Label"
                as="span"
                className="text-[12px] font-semibold uppercase"
                style={{ ...FONT_BODY, color: '#845054', letterSpacing: '0.8px' }}
              >
                {envelopeLabel}
              </EditableText>
              <EditableText
                fieldKey="envelopeQuote"
                label="Envelope Note"
                as="p"
                multiline
                className="text-[22px] sm:text-[32px] leading-[28px] sm:leading-[38px] font-semibold"
                style={{ ...FONT_SCRIPT, color: '#1C1C18' }}
              >
                {envelopeQuote}
              </EditableText>
            </div>

            {/* Envelope Body */}
            <div
              className="relative w-full h-40 sm:h-56 border rounded-[2px] shadow-sm overflow-hidden -mt-8 sm:-mt-12 z-20 flex flex-col items-center justify-end pb-4 sm:pb-6"
              style={{ backgroundColor: '#F1EDE7', borderColor: '#DCC0C0' }}
            >
              {/* Top Flap */}
              <div
                className="love-letter-envelope-flap absolute top-0 left-0 right-0 h-20 sm:h-28 border-b flex items-end justify-center pb-2"
                style={{
                  backgroundColor: '#EBE8E2',
                  borderColor: '#DCC0C0',
                  clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                }}
              />
              {/* Wax Seal Button */}
              <button
                type="button"
                onClick={() => setEnvelopeOpen((prev) => !prev)}
                className="relative z-30 inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full text-[12px] font-semibold uppercase tracking-widest transition-colors duration-200 shadow-md"
                style={{
                  ...FONT_BODY,
                  backgroundColor: '#7C242C',
                  color: '#FFFFFF',
                  letterSpacing: '0.8px',
                }}
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  mail
                </span>
                <span>{envelopeOpen ? 'Seal Envelope' : 'Unseal Envelope'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* 3. Beautiful Letter Section with Editable Text */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 items-start">
          <div className="md:col-span-4 flex flex-col gap-3 sm:gap-4 md:sticky md:top-8">
            <span
              className="text-[12px] font-semibold uppercase"
              style={{ ...FONT_BODY, color: '#7C242C', letterSpacing: '0.8px' }}
            >
              Chapter I · The Letter
            </span>
            <h2
              className="text-[28px] sm:text-[40px] leading-[34px] sm:leading-[46px] font-semibold tracking-[-0.25px] sm:tracking-[-0.5px] text-balance"
              style={{ ...FONT_DISPLAY, color: '#1C1C18' }}
            >
              Words Kept On Paper
            </h2>
            <p
              className="text-[14px] leading-[22px] text-pretty"
              style={{ ...FONT_BODY, color: '#564242' }}
            >
              Every line on the stationery sheet is editable. Write your own memory, promise, or inside joke.
            </p>
            <div className="inline-flex items-center gap-2 pt-1">
              <span
                className="material-symbols-outlined text-[16px]"
                style={{ color: '#7C242C' }}
                aria-hidden="true"
              >
                edit_note
              </span>
              <span
                className="text-[12px] font-semibold uppercase"
                style={{ ...FONT_BODY, color: '#7C242C', letterSpacing: '0.8px' }}
              >
                {isEditable ? 'Click any line to edit' : 'Handwritten Edition'}
              </span>
            </div>
          </div>

          <article
            className="md:col-span-8 border p-6 sm:p-10 rounded-[2px] shadow-sm flex flex-col gap-5 sm:gap-6"
            style={{ backgroundColor: '#FFFFFF', borderColor: '#DCC0C0' }}
          >
            <div
              className="flex items-center justify-between border-b pb-3 sm:pb-4 gap-2"
              style={{ borderColor: '#DCC0C0' }}
            >
              <EditableText
                fieldKey="letterDateLine"
                label="Letter Date & Place"
                as="span"
                className="text-[12px] font-semibold uppercase"
                style={{ ...FONT_BODY, color: '#564242', letterSpacing: '0.8px' }}
              >
                {letterDateLine}
              </EditableText>
              <EditableText
                fieldKey="letterBadge"
                label="Letter Stamp"
                as="span"
                className="text-[20px] sm:text-[22px] leading-[26px] font-medium"
                style={{ ...FONT_SCRIPT, color: '#7C242C' }}
              >
                {letterBadge}
              </EditableText>
            </div>

            <EditableText
              fieldKey="letterSalutation"
              label="Letter Salutation"
              as="h3"
              className="italic text-[24px] sm:text-[28px] leading-[30px] sm:leading-[34px] font-medium"
              style={{ ...FONT_DISPLAY, color: '#1C1C18' }}
            >
              {letterSalutation}
            </EditableText>

            <div
              className="flex flex-col gap-4 border-l-2 pl-4 sm:pl-6"
              style={{ borderColor: '#FFDADB' }}
            >
              <EditableText
                fieldKey="letterContent"
                label="Love Letter (Paragraph 1)"
                as="p"
                multiline
                className="text-[14px] sm:text-[16px] leading-[22px] sm:leading-[26px] text-pretty whitespace-pre-line"
                style={{ ...FONT_BODY, color: '#1C1C18' }}
              >
                {letterParagraph1}
              </EditableText>
              {(letterParagraph2 || isEditable) && (
                <EditableText
                  fieldKey="letterContent2"
                  label="Love Letter (Paragraph 2)"
                  as="p"
                  multiline
                  className="text-[14px] sm:text-[16px] leading-[22px] sm:leading-[26px] text-pretty whitespace-pre-line"
                  style={{ ...FONT_BODY, color: '#1C1C18' }}
                >
                  {letterParagraph2 || 'Add a second paragraph to your letter...'}
                </EditableText>
              )}
            </div>

            <div className="pt-2 sm:pt-4 flex flex-col items-end gap-1">
              <EditableText
                fieldKey="letterClosing"
                label="Letter Closing"
                as="span"
                className="text-[14px] leading-[22px]"
                style={{ ...FONT_BODY, color: '#564242' }}
              >
                {letterClosing}
              </EditableText>
              <EditableText
                fieldKey="senderName"
                label="Your Name (Signature)"
                as="span"
                className="text-[28px] sm:text-[32px] leading-[34px] sm:leading-[38px] font-semibold"
                style={{ ...FONT_SCRIPT, color: '#7C242C' }}
              >
                {senderName}
              </EditableText>
            </div>
          </article>
        </section>

        {/* 4. Photo Gallery (6 Independent Photo Slots with Captions) */}
        <section className="flex flex-col gap-6 sm:gap-10">
          <div
            className="flex flex-col sm:flex-row sm:items-end justify-between border-b pb-3 sm:pb-4 gap-2"
            style={{ borderColor: '#DCC0C0' }}
          >
            <div className="flex flex-col gap-1">
              <span
                className="text-[12px] font-semibold uppercase"
                style={{ ...FONT_BODY, color: '#7C242C', letterSpacing: '0.8px' }}
              >
                Chapter II · Six Photographs
              </span>
              <EditableText
                fieldKey="galleryHeading"
                label="Gallery Heading"
                as="h2"
                className="text-[28px] sm:text-[40px] leading-[34px] sm:leading-[46px] font-semibold tracking-[-0.25px] sm:tracking-[-0.5px]"
                style={{ ...FONT_DISPLAY, color: '#1C1C18' }}
              >
                {galleryHeading}
              </EditableText>
            </div>
            <span
              className="text-[12px] font-semibold uppercase"
              style={{ ...FONT_BODY, color: '#564242', letterSpacing: '0.8px' }}
            >
              6 Independent Photo Slots
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {DEFAULT_PHOTOS.map((fallback, idx) => {
              const userPhoto = getPhotoEntry(photos, idx);
              const captionKey = `caption${idx + 1}`;
              const displayUrl = userPhoto?.url || (showDemoFallback ? fallback.url : '');
              if (!isEditable && !isPreview && !displayUrl) return null;
              const rawCaption = tc[captionKey] || userPhoto?.caption || (showDemoFallback ? fallback.caption : '');
              const captionText = rawCaption || (isEditable ? `Add a caption for photo ${idx + 1}` : '');

              return (
                <article
                  key={`love-letter-slot-${idx}`}
                  className="border p-4 rounded-[2px] shadow-sm flex flex-col justify-between gap-4 h-full"
                  style={{ backgroundColor: '#FFFFFF', borderColor: '#DCC0C0' }}
                >
                  <EditableImage
                    index={idx}
                    label={`Letter Photo ${idx + 1}`}
                    className="aspect-[4/3] sm:aspect-[3/4] overflow-hidden rounded-[2px]"
                  >
                    {displayUrl ? (
                      <CroppedPhoto
                        src={displayUrl}
                        crop={userPhoto?.crop}
                        alt={captionText || `Memory ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div
                        className="w-full h-full flex flex-col items-center justify-center gap-2 border border-dashed p-4 text-center"
                        style={{ backgroundColor: '#F1EDE7', borderColor: '#DCC0C0' }}
                      >
                        <span
                          className="material-symbols-outlined text-[28px]"
                          style={{ color: '#845054' }}
                          aria-hidden="true"
                        >
                          add_photo_alternate
                        </span>
                        <span
                          className="text-[12px] font-semibold uppercase"
                          style={{ ...FONT_BODY, color: '#564242', letterSpacing: '0.8px' }}
                        >
                          Photo Slot 0{idx + 1}
                        </span>
                        <span
                          className="text-[11px]"
                          style={{ ...FONT_BODY, color: '#897271' }}
                        >
                          {isEditable ? 'Tap to upload photo' : 'Empty slot'}
                        </span>
                      </div>
                    )}
                  </EditableImage>

                  {(captionText || isEditable) && (
                    <div className="flex flex-col gap-1">
                      <EditableText
                        fieldKey={captionKey}
                        label={`Photo ${idx + 1} Caption`}
                        as="p"
                        className="text-[20px] sm:text-[22px] leading-[26px] sm:leading-[28px] font-medium"
                        style={{ ...FONT_SCRIPT, color: '#1C1C18' }}
                      >
                        {captionText}
                      </EditableText>
                      {isEditable && (
                        <span
                          className="text-[11px] font-semibold uppercase"
                          style={{ ...FONT_BODY, color: '#564242', letterSpacing: '0.8px' }}
                        >
                          Photo Slot 0{idx + 1} · Editable Caption
                        </span>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* 5. Final Romantic Message & Closing Design */}
        <section
          className="border rounded-[2px] p-6 sm:p-10 text-center flex flex-col items-center gap-4 sm:gap-6"
          style={{ backgroundColor: '#F1EDE7', borderColor: '#DCC0C0' }}
        >
          <div
            className="w-12 h-12 sm:w-16 sm:h-16 rounded-full flex items-center justify-center shadow-sm"
            style={{ backgroundColor: '#7C242C', color: '#FFFFFF' }}
          >
            <span
              className="material-symbols-outlined text-[22px] sm:text-[28px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
              aria-hidden="true"
            >
              favorite
            </span>
          </div>
          <span
            className="text-[12px] font-semibold uppercase"
            style={{ ...FONT_BODY, color: '#7C242C', letterSpacing: '0.8px' }}
          >
            Postscript
          </span>
          <EditableText
            fieldKey="finalMessage"
            label="Postscript Closing Message"
            as="h2"
            multiline
            className="italic text-[26px] sm:text-[40px] leading-[34px] sm:leading-[46px] font-semibold max-w-2xl text-balance"
            style={{ ...FONT_DISPLAY, color: '#1C1C18' }}
          >
            {postscriptHeading}
          </EditableText>
          <EditableText
            fieldKey="postscriptSignoff"
            label="Final Signoff"
            as="span"
            className="text-[28px] sm:text-[32px] leading-[36px] sm:leading-[38px] font-semibold"
            style={{ ...FONT_SCRIPT, color: '#7C242C' }}
          >
            {postscriptSignoff}
          </EditableText>
        </section>
      </main>

      <footer
        className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-6 border-t flex flex-col sm:flex-row items-center justify-between gap-2 text-center"
        style={{ borderColor: '#DCC0C0' }}
      >
        <span
          className="text-[12px] font-semibold uppercase"
          style={{ ...FONT_BODY, color: '#564242', letterSpacing: '0.8px' }}
        >
          Keepsake · The Love Letter Edition
        </span>
        <span
          className="text-[12px] font-semibold uppercase"
          style={{ ...FONT_BODY, color: '#564242', letterSpacing: '0.8px' }}
        >
          Delivered With Love
        </span>
      </footer>

      {musicUrl && <FloatingMusicPill musicUrl={musicUrl} isPreview={isPreview} />}
    </div>
  );
};

export default TheLoveLetterTemplate;

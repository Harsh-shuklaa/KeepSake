import React, { useState } from 'react';
import { EditableText, EditableImage, useStudioEdit } from '../../studio/StudioEditContext';
import CroppedPhoto from '../../studio/CroppedPhoto';
import FloatingMusicPill from '../FloatingMusicPill';

const DEFAULT_HERO_IMAGE = '/valentine-stitch/midnight_hero.jpg';

const DEFAULT_ARCHIVE_PHOTOS = [
  { url: '/valentine-stitch/midnight_1.jpg', caption: 'A quiet toast when the city fell asleep' },
  { url: '/valentine-stitch/midnight_2.jpg', caption: 'Slow dancing without checking the clock' },
  { url: '/valentine-stitch/midnight_3.jpg', caption: 'Velvet roses on dark marble' },
  { url: '/valentine-stitch/midnight_4.jpg', caption: 'Rain-slicked avenues under warm lamps' },
  { url: '/valentine-stitch/midnight_5.jpg', caption: 'Your hand in mine, always steady' },
  { url: '/valentine-stitch/midnight_6.jpg', caption: 'City lights blurring behind us' },
];

const getPhotoEntry = (photos, index) => {
  const raw = Array.isArray(photos) ? photos[index] : null;
  if (!raw) return null;
  if (typeof raw === 'string') return { url: raw, caption: '', crop: null };
  const url = raw.url || raw.src || '';
  return url ? { url, caption: raw.caption || '', crop: raw.crop || null } : null;
};

const FONT_DISPLAY = { fontFamily: '"Playfair Display", Georgia, serif' };
const FONT_BODY = { fontFamily: '"Raleway", system-ui, sans-serif' };
const FONT_MONO = { fontFamily: '"Spline Sans Mono", ui-monospace, monospace' };

const MidnightRomanceTemplate = ({ surprise = {}, isPreview = false }) => {
  const [revealOpen, setRevealOpen] = useState(false);
  const { isEditable } = useStudioEdit();

  const cfg = surprise?.config || {};
  const tc = cfg.templateContent || {};
  const photos = Array.isArray(surprise?.photos) ? surprise.photos : [];
  const musicUrl = tc.musicUrl || cfg.musicUrl || '';

  const showDemoFallback = isPreview && !isEditable;

  const eyebrow = tc.eyebrow || 'Dedicated Edition · 14 February';
  const heading = tc.heading || surprise?.title || 'You Are My Favourite Story';
  const recipientName = tc.recipientName || surprise?.receiverName || (showDemoFallback ? 'Rhea Kapoor' : 'Recipient Name');
  const heroQuote = tc.heroQuote || '“In a world of fleeting hours, midnight with you feels timeless.”';
  const galleryHeading = tc.galleryHeading || 'Six Frames After Dusk';
  const loveMessage =
    tc.message ||
    '“You didn’t just become part of my life—you became the quiet light that makes every chapter worth keeping.”';

  const letterSalutation = tc.letterSalutation || `Dearest ${recipientName.split(' ')[0] || 'love'},`;
  const letterParagraph1 =
    tc.letterContent ||
    'There is a rare kind of grace in the way you move through the world—never loud, yet impossible to forget. Being loved by you has taught me that true luxury isn’t grand gestures; it is feeling completely understood in a crowded room.';
  const letterParagraph2 =
    tc.letterContent2 !== undefined
      ? tc.letterContent2
      : 'Here is to every midnight conversation, every shared silence, and all the years still waiting for us.';
  const senderName = tc.senderName || surprise?.senderName || (showDemoFallback ? 'Always yours, Dev' : 'Always yours');

  const surpriseHeading = tc.surpriseHeading || 'One Last Promise';
  const finalSurprise =
    tc.finalSurprise || '“Meet me at 9 PM tonight—our table by the window is waiting.”';

  // Slot 0 = hero widescreen frame; slots 1..6 = 6 independent cinematic archive cards
  const heroEntry = getPhotoEntry(photos, 0);
  const heroDisplayUrl = heroEntry?.url || (showDemoFallback ? DEFAULT_HERO_IMAGE : '');

  return (
    <div
      className="min-h-screen w-full flex flex-col relative overflow-x-hidden antialiased"
      style={{
        backgroundColor: '#181214',
        color: '#EDDFE2',
        ...FONT_BODY,
      }}
    >
      {/* Subtle Ambient Champagne Glow */}
      <div
        aria-hidden="true"
        className="midnight-champagne-glow pointer-events-none fixed -top-24 sm:-top-32 left-1/2 w-[380px] sm:w-[720px] h-[380px] sm:h-[720px] rounded-full z-0"
      />

      {/* Editorial Masthead */}
      <header
        className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex items-center justify-between border-b"
        style={{ borderColor: '#514345' }}
      >
        <span
          className="text-[11px] sm:text-[12px] uppercase"
          style={{ ...FONT_MONO, color: '#DDC399', letterSpacing: '1.4px' }}
        >
          KEEPSAKE · ISSUE 03
        </span>
        <div className="flex items-center gap-3 sm:gap-4">
          <span
            className="hidden sm:inline text-[12px] uppercase"
            style={{ ...FONT_MONO, color: '#D6C2C4', letterSpacing: '1.4px' }}
          >
            MIDNIGHT ROMANCE
          </span>
          <span
            className="px-2.5 sm:px-3 py-1 rounded-full border text-[11px] sm:text-[12px] uppercase"
            style={{
              ...FONT_MONO,
              borderColor: '#514345',
              color: '#DDC399',
              letterSpacing: '1.4px',
            }}
          >
            {isEditable ? 'Editing' : isPreview ? 'Editable' : 'Private'}
          </span>
        </div>
      </header>

      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-24 flex flex-col gap-12 sm:gap-24">
        {/* 1. Dramatic Opening Screen */}
        <section className="flex flex-col items-center text-center gap-4 sm:gap-6 py-2 sm:py-6">
          <EditableText
            fieldKey="eyebrow"
            label="Issue Date Line"
            as="span"
            className="text-[12px] uppercase tracking-widest"
            style={{ ...FONT_MONO, color: '#DDC399', letterSpacing: '1.4px' }}
          >
            {eyebrow}
          </EditableText>

          <EditableText
            fieldKey="heading"
            label="Main Heading"
            as="h1"
            className="text-[34px] leading-[40px] sm:text-[68px] sm:leading-[74px] font-semibold tracking-[-0.5px] sm:tracking-[-1.2px] max-w-4xl text-balance"
            style={{ ...FONT_DISPLAY, color: '#EDDFE2' }}
          >
            {heading}
          </EditableText>

          <div className="flex items-center gap-3 sm:gap-4 flex-wrap justify-center">
            <span className="hidden sm:inline-block w-10 h-px" style={{ backgroundColor: '#DDC399' }} />
            <span
              className="text-[13px] sm:text-[14px] uppercase tracking-widest"
              style={{ ...FONT_BODY, color: '#D6C2C4', letterSpacing: '0.2px' }}
            >
              For
            </span>
            <EditableText
              fieldKey="recipientName"
              label="Recipient Name"
              as="span"
              className="italic text-[24px] sm:text-[26px] leading-[32px] font-medium px-2 border-b border-dashed"
              style={{ ...FONT_DISPLAY, color: '#FAB4C1', borderColor: '#DDC399' }}
            >
              {recipientName}
            </EditableText>
            <span className="hidden sm:inline-block w-10 h-px" style={{ backgroundColor: '#DDC399' }} />
          </div>
        </section>

        {/* 2. Large Romantic Hero Section (Photo Slot 00) */}
        <section
          className="relative rounded-[4px] overflow-hidden border"
          style={{ borderColor: '#514345', backgroundColor: '#211A1C' }}
        >
          <EditableImage
            index={0}
            label="Hero Photograph"
            className="aspect-[4/3] sm:aspect-[16/9] w-full overflow-hidden"
          >
            {heroDisplayUrl ? (
              <CroppedPhoto
                src={heroDisplayUrl}
                crop={heroEntry?.crop}
                alt={heroQuote}
                className="w-full h-full object-cover"
              />
            ) : (
              <div
                className="w-full h-full flex flex-col items-center justify-center gap-2 border-b border-dashed p-6 text-center"
                style={{ backgroundColor: '#251E20', borderColor: '#514345' }}
              >
                <span
                  className="material-symbols-outlined text-[34px]"
                  style={{ color: '#DDC399' }}
                  aria-hidden="true"
                >
                  add_photo_alternate
                </span>
                <span
                  className="text-[12px] uppercase"
                  style={{ ...FONT_MONO, color: '#DDC399', letterSpacing: '1.4px' }}
                >
                  PLATE 00 · HERO PHOTO
                </span>
                <span className="text-[12px]" style={{ ...FONT_BODY, color: '#D6C2C4' }}>
                  {isEditable ? 'Tap to upload widescreen hero photo' : 'No hero photo added'}
                </span>
              </div>
            )}
          </EditableImage>
          <div
            className="p-4 sm:p-6 border-t flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left"
            style={{ backgroundColor: 'rgba(19, 13, 15, 0.9)', borderColor: '#514345' }}
          >
            <EditableText
              fieldKey="heroQuote"
              label="Hero Caption Quote"
              as="p"
              className="text-[14px] sm:text-[16px] leading-[22px] sm:leading-[28px] italic"
              style={{ ...FONT_BODY, color: '#EDDFE2', letterSpacing: '0.2px' }}
            >
              {heroQuote}
            </EditableText>
            <span
              className="text-[11px] sm:text-[12px] uppercase shrink-0"
              style={{ ...FONT_MONO, color: '#DDC399', letterSpacing: '1.4px' }}
            >
              PLATE 00 · HERO
            </span>
          </div>
        </section>

        {/* 3. Cinematic Gallery (6 Individual Photo Slots: indices 1..6) */}
        <section className="flex flex-col gap-6 sm:gap-10">
          <div
            className="flex flex-col sm:flex-row sm:items-end justify-between border-b pb-3 sm:pb-4 gap-2"
            style={{ borderColor: '#514345' }}
          >
            <div className="flex flex-col gap-1">
              <span
                className="text-[12px] uppercase"
                style={{ ...FONT_MONO, color: '#DDC399', letterSpacing: '1.4px' }}
              >
                Cinematic Archive
              </span>
              <EditableText
                fieldKey="galleryHeading"
                label="Gallery Heading"
                as="h2"
                className="text-[28px] sm:text-[42px] leading-[34px] sm:leading-[48px] font-medium tracking-[-0.25px] sm:tracking-[-0.5px]"
                style={{ ...FONT_DISPLAY, color: '#EDDFE2' }}
              >
                {galleryHeading}
              </EditableText>
            </div>
            <span
              className="text-[12px] uppercase"
              style={{ ...FONT_MONO, color: '#D6C2C4', letterSpacing: '1.4px' }}
            >
              01 — 06 INDEPENDENT SLOTS
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {DEFAULT_ARCHIVE_PHOTOS.map((fallback, idx) => {
              const photoSlotIndex = idx + 1;
              const userPhoto = getPhotoEntry(photos, photoSlotIndex);
              const captionKey = `caption${photoSlotIndex}`;
              const displayUrl = userPhoto?.url || (showDemoFallback ? fallback.url : '');
              if (!isEditable && !isPreview && !displayUrl) return null;
              const rawCaption = tc[captionKey] || userPhoto?.caption || (showDemoFallback ? fallback.caption : '');
              const captionText = rawCaption || (isEditable ? `Add caption for frame 0${photoSlotIndex}` : '');

              return (
                <article
                  key={`midnight-slot-${photoSlotIndex}`}
                  className="border p-4 rounded-[2px] flex flex-col justify-between gap-4 h-full"
                  style={{ backgroundColor: '#211A1C', borderColor: '#514345' }}
                >
                  <EditableImage
                    index={photoSlotIndex}
                    label={`Archive Photo 0${photoSlotIndex}`}
                    className="aspect-[4/3] sm:aspect-[3/4] overflow-hidden"
                  >
                    {displayUrl ? (
                      <CroppedPhoto
                        src={displayUrl}
                        crop={userPhoto?.crop}
                        alt={captionText || `Frame 0${photoSlotIndex}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div
                        className="w-full h-full flex flex-col items-center justify-center gap-2 border border-dashed p-4 text-center"
                        style={{ backgroundColor: '#251E20', borderColor: '#514345' }}
                      >
                        <span
                          className="material-symbols-outlined text-[28px]"
                          style={{ color: '#DDC399' }}
                          aria-hidden="true"
                        >
                          add_photo_alternate
                        </span>
                        <span
                          className="text-[11px] uppercase"
                          style={{ ...FONT_MONO, color: '#DDC399', letterSpacing: '1.4px' }}
                        >
                          NO. 0{photoSlotIndex}
                        </span>
                        <span className="text-[11px]" style={{ ...FONT_BODY, color: '#D6C2C4' }}>
                          {isEditable ? 'Tap to add photo' : 'Empty frame'}
                        </span>
                      </div>
                    )}
                  </EditableImage>

                  {(captionText || isEditable) && (
                    <div className="flex flex-col gap-1">
                      <span
                        className="text-[11px] sm:text-[12px] uppercase"
                        style={{ ...FONT_MONO, color: '#DDC399', letterSpacing: '1.4px' }}
                      >
                        NO. 0{photoSlotIndex}{isEditable ? ' · EDITABLE' : ''}
                      </span>
                      <EditableText
                        fieldKey={captionKey}
                        label={`Frame 0${photoSlotIndex} Caption`}
                        as="p"
                        className="text-[14px] leading-[22px]"
                        style={{ ...FONT_BODY, color: '#EDDFE2', letterSpacing: '0.2px' }}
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

        {/* 4. Personalized Love Message */}
        <section
          className="border-y py-8 sm:py-12 text-center flex flex-col items-center gap-3 sm:gap-4"
          style={{ borderColor: '#514345' }}
        >
          <span
            className="text-[12px] uppercase"
            style={{ ...FONT_MONO, color: '#DDC399', letterSpacing: '1.4px' }}
          >
            Personalized Love Message
          </span>
          <EditableText
            fieldKey="message"
            label="Love Message Quote"
            as="blockquote"
            multiline
            className="italic text-[26px] leading-[34px] sm:text-[42px] sm:leading-[48px] font-medium max-w-3xl text-balance"
            style={{ ...FONT_DISPLAY, color: '#FAB4C1' }}
          >
            {loveMessage}
          </EditableText>
        </section>

        {/* 5. Romantic Letter Section */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 items-start">
          <div className="hidden md:flex md:col-span-4 flex-col gap-4">
            <span
              className="text-[12px] uppercase"
              style={{ ...FONT_MONO, color: '#DDC399', letterSpacing: '1.4px' }}
            >
              The Midnight Letter
            </span>
            <h2
              className="text-[42px] leading-[48px] font-medium tracking-[-0.5px]"
              style={{ ...FONT_DISPLAY, color: '#EDDFE2' }}
            >
              Written After Hours
            </h2>
            <p
              className="text-[14px] leading-[22px]"
              style={{ ...FONT_BODY, color: '#D6C2C4', letterSpacing: '0.2px' }}
            >
              Editable editorial letter block designed for heartfelt, unhurried words.
            </p>
          </div>

          <article
            className="md:col-span-8 border p-6 sm:p-12 rounded-[2px] flex flex-col gap-4 sm:gap-6"
            style={{
              backgroundColor: 'rgba(89, 25, 41, 0.4)',
              borderColor: '#514345',
            }}
          >
            <span
              className="md:hidden text-[12px] uppercase"
              style={{ ...FONT_MONO, color: '#DDC399', letterSpacing: '1.4px' }}
            >
              The Midnight Letter
            </span>
            <EditableText
              fieldKey="letterSalutation"
              label="Letter Salutation"
              as="h3"
              className="italic text-[24px] sm:text-[26px] leading-[32px] font-medium"
              style={{ ...FONT_DISPLAY, color: '#DDC399' }}
            >
              {letterSalutation}
            </EditableText>

            <div className="flex flex-col gap-4">
              <EditableText
                fieldKey="letterContent"
                label="Midnight Letter (Paragraph 1)"
                as="p"
                multiline
                className="text-[14px] sm:text-[16px] leading-[22px] sm:leading-[28px] text-pretty whitespace-pre-line"
                style={{ ...FONT_BODY, color: '#EDDFE2', letterSpacing: '0.2px' }}
              >
                {letterParagraph1}
              </EditableText>
              {(letterParagraph2 || isEditable) && (
                <EditableText
                  fieldKey="letterContent2"
                  label="Midnight Letter (Paragraph 2)"
                  as="p"
                  multiline
                  className="text-[14px] sm:text-[16px] leading-[22px] sm:leading-[28px] text-pretty whitespace-pre-line"
                  style={{ ...FONT_BODY, color: '#EDDFE2', letterSpacing: '0.2px' }}
                >
                  {letterParagraph2 || 'Add a second paragraph...'}
                </EditableText>
              )}
            </div>

            <EditableText
              fieldKey="senderName"
              label="Letter Signature"
              as="span"
              className="italic text-[24px] sm:text-[26px] leading-[32px] font-medium self-end"
              style={{ ...FONT_DISPLAY, color: '#FAB4C1' }}
            >
              {senderName}
            </EditableText>
          </article>
        </section>

        {/* 6. Final Surprise Message with Closing Animation */}
        <section
          className="border rounded-[4px] p-6 sm:p-12 text-center flex flex-col items-center gap-4 sm:gap-6 relative overflow-hidden"
          style={{ backgroundColor: '#211A1C', borderColor: '#514345' }}
        >
          <span
            className="text-[12px] uppercase"
            style={{ ...FONT_MONO, color: '#DDC399', letterSpacing: '1.4px' }}
          >
            Final Surprise
          </span>
          <EditableText
            fieldKey="surpriseHeading"
            label="Surprise Heading"
            as="h2"
            className="text-[28px] sm:text-[42px] leading-[34px] sm:leading-[48px] font-medium"
            style={{ ...FONT_DISPLAY, color: '#EDDFE2' }}
          >
            {surpriseHeading}
          </EditableText>
          <button
            type="button"
            onClick={() => setRevealOpen((prev) => !prev)}
            className="inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-full text-[12px] font-semibold uppercase tracking-widest transition-colors duration-200"
            style={{
              ...FONT_BODY,
              backgroundColor: revealOpen ? '#FAB4C1' : '#DDC399',
              color: revealOpen ? '#4F222D' : '#3E2E10',
              letterSpacing: '1.6px',
            }}
          >
            <span>{revealOpen ? 'Hide Closing Note' : 'Reveal Closing Note'}</span>
          </button>

          {(revealOpen || isEditable) && (
            <div
              className="pt-3 sm:pt-4 max-w-xl flex flex-col gap-2 transition-all duration-700"
              style={{ opacity: revealOpen || isEditable ? 1 : 0 }}
            >
              <EditableText
                fieldKey="finalSurprise"
                label="Final Surprise Message"
                as="p"
                multiline
                className="italic text-[22px] sm:text-[26px] leading-[30px] sm:leading-[32px] font-medium"
                style={{ ...FONT_DISPLAY, color: '#FAB4C1' }}
              >
                {finalSurprise}
              </EditableText>
              <span
                className="text-[12px] uppercase"
                style={{ ...FONT_MONO, color: '#DDC399', letterSpacing: '1.4px' }}
              >
                {isEditable && !revealOpen
                  ? 'HIDDEN UNTIL REVEALED · HAPPY VALENTINE’S DAY'
                  : 'HAPPY VALENTINE’S DAY'}
              </span>
            </div>
          )}
        </section>
      </main>

      <footer
        className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-6 border-t flex flex-col sm:flex-row items-center justify-between gap-2 text-center"
        style={{ borderColor: '#514345' }}
      >
        <span
          className="text-[12px] uppercase"
          style={{ ...FONT_MONO, color: '#D6C2C4', letterSpacing: '1.4px' }}
        >
          KEEPSAKE · MIDNIGHT ROMANCE
        </span>
        <span
          className="text-[12px] uppercase"
          style={{ ...FONT_MONO, color: '#DDC399', letterSpacing: '1.4px' }}
        >
          VALENTINE’S EDITION
        </span>
      </footer>

      {musicUrl && <FloatingMusicPill musicUrl={musicUrl} isPreview={isPreview} />}
    </div>
  );
};

export default MidnightRomanceTemplate;

import React from 'react';
import { EditableText, EditableImage, useStudioEdit } from '../../studio/StudioEditContext';
import CroppedPhoto from '../../studio/CroppedPhoto';
import FloatingMusicPill from '../FloatingMusicPill';

const DEFAULT_HERO_PHOTO = '/valentine-stitch/world_hero.jpg';

const DEFAULT_POLAROIDS = [
  {
    url: '/valentine-stitch/world_1.jpg',
    caption: 'Two iced coffees that lasted three hours',
    date: '12 OCT 2023',
    tilt: '-rotate-1',
    tapeBg: '#F8DCE0',
    tapeTilt: 'rotate-2',
  },
  {
    url: '/valentine-stitch/world_2.jpg',
    caption: 'Missed the exit, found the best view',
    date: '08 APR 2024',
    tilt: 'rotate-1',
    tapeBg: '#FFDAD7',
    tapeTilt: '-rotate-1',
  },
  {
    url: '/valentine-stitch/world_3.jpg',
    caption: 'Strawberries & 35mm film in the park',
    date: '22 JUN 2024',
    tilt: '-rotate-2',
    tapeBg: '#F8DCE0',
    tapeTilt: 'rotate-1',
  },
  {
    url: '/valentine-stitch/world_4.jpg',
    caption: 'Fairy lights on our first living room floor',
    date: '19 NOV 2024',
    tilt: 'rotate-2',
    tapeBg: '#FFDAD7',
    tapeTilt: '-rotate-2',
  },
  {
    url: '/valentine-stitch/world_5.jpg',
    caption: 'Pastel skies & salt water on our shoes',
    date: '14 FEB 2025',
    tilt: '-rotate-1',
    tapeBg: '#F8DCE0',
    tapeTilt: 'rotate-2',
  },
  {
    url: '/valentine-stitch/world_6.jpg',
    caption: 'Wildflowers picked on a quiet Sunday',
    date: '03 JAN 2026',
    tilt: 'rotate-1',
    tapeBg: '#FFDAD7',
    tapeTilt: '-rotate-1',
  },
];

const DEFAULT_MILESTONES = [
  {
    date: 'Moment 01 · Oct 2023',
    title: 'First Iced Coffee',
    desc: 'Two hours turned into five before either of us noticed the café stacking chairs around us.',
  },
  {
    date: 'Moment 02 · Apr 2024',
    title: 'The Coastal Road Trip',
    desc: 'Wrong turns, shared playlists, and laughing through an unexpected monsoon downpour.',
  },
  {
    date: 'Moment 03 · Nov 2024',
    title: 'Our First Quiet Home',
    desc: 'Cardboard boxes, warm fairy lights, and finally having a doorstep that belonged to us.',
  },
];

const getPhotoEntry = (photos, index) => {
  const raw = Array.isArray(photos) ? photos[index] : null;
  if (!raw) return null;
  if (typeof raw === 'string') return { url: raw, caption: '', crop: null };
  const url = raw.url || raw.src || '';
  return url ? { url, caption: raw.caption || '', crop: raw.crop || null } : null;
};

const FONT_DISPLAY = { fontFamily: '"Playfair", "Playfair Display", Georgia, serif' };
const FONT_SCRIPT = { fontFamily: '"Caveat", cursive' };
const FONT_BODY = { fontFamily: '"Poppins", system-ui, sans-serif' };

const OurLittleWorldTemplate = ({ surprise = {}, isPreview = false }) => {
  const { isEditable } = useStudioEdit();

  const cfg = surprise?.config || {};
  const tc = cfg.templateContent || {};
  const photos = Array.isArray(surprise?.photos) ? surprise.photos : [];
  const musicUrl = tc.musicUrl || cfg.musicUrl || '';

  const showDemoFallback = isPreview && !isEditable;

  const heading = tc.heading || surprise?.title || 'Our Little World';
  const coupleNames =
    tc.coupleNames ||
    (tc.recipientName && tc.senderName
      ? `${tc.senderName} & ${tc.recipientName}`
      : surprise?.receiverName && surprise?.senderName
      ? `${surprise.senderName} & ${surprise.receiverName}`
      : showDemoFallback
      ? 'Maya & Kabir'
      : 'Your Names Here');
  const heroIntro =
    tc.heroIntro ||
    'A quiet collection of Polaroids, date stamps, and small milestones that turned two separate routines into one shared home.';
  const heroPolaroidCaption = tc.heroPolaroidCaption || 'Just the two of us';
  const heroPolaroidDate = tc.heroPolaroidDate || 'FEB 14 · 2026';

  const galleryHeading = tc.galleryHeading || 'Snapshots From Our Days';
  const timelineHeading = tc.timelineHeading || 'How Our Story Unfolded';
  const marginNoteHeading = tc.marginNoteHeading || 'A Note Tucked Inside';
  const personalMessage =
    tc.message ||
    '“Thank you for turning every mundane Tuesday into a memory I want to frame. No matter where we go next, you’ll always be my favourite little world.”';
  const closingTitle = tc.closingTitle || 'My Favourite Person';
  const senderName = tc.senderName || surprise?.senderName || (showDemoFallback ? 'Forever yours, Maya' : 'Forever yours');

  // Slot 6 (index 6) is dedicated to the hero Polaroid cutout so slots 0..5 stay completely independent!
  const heroPhotoEntry = getPhotoEntry(photos, 6);
  const heroDisplayUrl = heroPhotoEntry?.url || (showDemoFallback ? DEFAULT_HERO_PHOTO : '');

  return (
    <div
      className="min-h-screen w-full flex flex-col overflow-x-hidden antialiased our-world-scrapbook-grid"
      style={{
        backgroundColor: '#FDF9F4',
        color: '#1C1C19',
        ...FONT_BODY,
      }}
    >
      {/* Scrapbook Header */}
      <header
        className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex items-center justify-between border-b"
        style={{ borderColor: '#D4C3BD' }}
      >
        <div className="flex items-center gap-2">
          <span
            className="material-symbols-outlined text-[16px]"
            style={{ color: '#A03E3C' }}
            aria-hidden="true"
          >
            photo_album
          </span>
          <span
            className="text-[12px] font-semibold uppercase"
            style={{ ...FONT_BODY, color: '#1C1C19', letterSpacing: '0.6px' }}
          >
            Keepsake · No. 02
          </span>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <span
            className="hidden sm:inline text-[20px] leading-[26px] font-medium"
            style={{ ...FONT_SCRIPT, color: '#432A1E' }}
          >
            Memory Scrapbook
          </span>
          <span
            className="px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-[12px] font-semibold uppercase"
            style={{
              ...FONT_BODY,
              backgroundColor: '#F8DCE0',
              color: '#3D2C2F',
              letterSpacing: '0.6px',
            }}
          >
            {isEditable ? 'Editing Live' : isPreview ? 'Editable Template' : 'Scrapbook'}
          </span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-[72px] flex flex-col gap-12 sm:gap-[72px]">
        {/* 1. Opening Screen: "Our Little World" + Personalized Names */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-center">
          <div className="md:col-span-7 flex flex-col gap-4 sm:gap-6 items-center md:items-start text-center md:text-left">
            <span
              className="px-3 py-1 rounded-full text-[12px] font-semibold uppercase"
              style={{
                ...FONT_BODY,
                backgroundColor: '#FFDAD7',
                color: '#620F13',
                letterSpacing: '0.6px',
              }}
            >
              Scrapbook Vol. I
            </span>

            <EditableText
              fieldKey="heading"
              label="Main Heading"
              as="h1"
              className="text-[36px] leading-[42px] sm:text-[60px] sm:leading-[66px] font-bold tracking-[-0.4px] sm:tracking-[-0.8px] text-balance"
              style={{ ...FONT_DISPLAY, color: '#1C1C19' }}
            >
              {heading}
            </EditableText>

            <div className="flex items-center justify-center md:justify-start gap-3 flex-wrap">
              <EditableText
                fieldKey="coupleNames"
                label="Couple Names"
                as="span"
                className="text-[28px] sm:text-[30px] leading-[36px] font-semibold px-2 border-b-2 border-dashed"
                style={{ ...FONT_SCRIPT, color: '#A03E3C', borderColor: '#A03E3C' }}
              >
                {coupleNames}
              </EditableText>
              {isEditable && (
                <span
                  className="text-[11px] font-semibold uppercase"
                  style={{ ...FONT_BODY, color: '#504440', letterSpacing: '0.6px' }}
                >
                  (Tap to edit names)
                </span>
              )}
            </div>

            <EditableText
              fieldKey="heroIntro"
              label="Intro Description"
              as="p"
              multiline
              className="text-[14px] sm:text-[16px] leading-[22px] sm:leading-[26px] max-w-prose text-pretty"
              style={{ ...FONT_BODY, color: '#504440' }}
            >
              {heroIntro}
            </EditableText>
          </div>

          {/* Paper Cutout Hero Polaroid Detail */}
          <div className="md:col-span-5 flex justify-center md:justify-end">
            <div
              className="relative p-4 pb-8 rounded-[2px] shadow-md border rotate-2 max-w-xs w-full"
              style={{ backgroundColor: '#FFFFFF', borderColor: '#D4C3BD' }}
            >
              <div
                className="w-24 h-6 mx-auto -mt-6 mb-4 -rotate-2 rounded-[2px]"
                style={{ backgroundColor: 'rgba(248, 220, 224, 0.9)' }}
              />
              <EditableImage
                index={6}
                label="Cover Polaroid"
                className="aspect-square overflow-hidden mb-4"
              >
                {heroDisplayUrl ? (
                  <CroppedPhoto
                    src={heroDisplayUrl}
                    crop={heroPhotoEntry?.crop}
                    alt={heroPolaroidCaption}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div
                    className="w-full h-full flex flex-col items-center justify-center gap-1.5 border border-dashed p-4 text-center"
                    style={{ backgroundColor: '#F1EDE8', borderColor: '#D4C3BD' }}
                  >
                    <span
                      className="material-symbols-outlined text-[28px]"
                      style={{ color: '#A03E3C' }}
                      aria-hidden="true"
                    >
                      add_photo_alternate
                    </span>
                    <span className="text-[11px] font-semibold uppercase" style={{ color: '#504440' }}>
                      Cover Photo
                    </span>
                  </div>
                )}
              </EditableImage>
              <EditableText
                fieldKey="heroPolaroidCaption"
                label="Cover Polaroid Caption"
                as="p"
                className="text-[20px] leading-[26px] font-medium text-center"
                style={{ ...FONT_SCRIPT, color: '#1C1C19' }}
              >
                {heroPolaroidCaption}
              </EditableText>
              <EditableText
                fieldKey="heroPolaroidDate"
                label="Cover Date Stamp"
                as="p"
                className="text-[12px] font-semibold text-center uppercase mt-1"
                style={{ ...FONT_BODY, color: '#A03E3C', letterSpacing: '0.6px' }}
              >
                {heroPolaroidDate}
              </EditableText>
            </div>
          </div>
        </section>

        {/* 2. Polaroid Photo Collage (6 Independent Photo Slots with Captions & Tape) */}
        <section className="flex flex-col gap-8 sm:gap-10">
          <div
            className="flex flex-col sm:flex-row sm:items-end justify-between border-b pb-3 sm:pb-4 gap-2 text-center sm:text-left"
            style={{ borderColor: '#D4C3BD' }}
          >
            <div className="flex flex-col gap-1">
              <span
                className="text-[12px] font-semibold uppercase"
                style={{ ...FONT_BODY, color: '#A03E3C', letterSpacing: '0.6px' }}
              >
                Six Polaroid Frames
              </span>
              <EditableText
                fieldKey="galleryHeading"
                label="Gallery Heading"
                as="h2"
                className="text-[28px] sm:text-[38px] leading-[34px] sm:leading-[44px] font-semibold tracking-[-0.2px] sm:tracking-[-0.4px]"
                style={{ ...FONT_DISPLAY, color: '#1C1C19' }}
              >
                {galleryHeading}
              </EditableText>
            </div>
            <span
              className="text-[12px] font-semibold uppercase"
              style={{ ...FONT_BODY, color: '#504440', letterSpacing: '0.6px' }}
            >
              Each Frame Independent
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 items-stretch justify-items-center">
            {DEFAULT_POLAROIDS.map((slot, idx) => {
              const userPhoto = getPhotoEntry(photos, idx);
              const captionKey = `caption${idx + 1}`;
              const dateKey = `photoDate${idx + 1}`;
              const displayUrl = userPhoto?.url || (showDemoFallback ? slot.url : '');
              if (!isEditable && !isPreview && !displayUrl) return null;
              const rawCaption = tc[captionKey] || userPhoto?.caption || (showDemoFallback ? slot.caption : '');
              const captionText = rawCaption || (isEditable ? `Memory caption ${idx + 1}` : '');
              const dateText = tc[dateKey] || slot.date;

              return (
                <article
                  key={`world-polaroid-${idx}`}
                  className={`p-4 pb-6 rounded-[2px] shadow-md border ${slot.tilt} hover:rotate-0 transition-transform duration-200 flex flex-col justify-between h-full w-full max-w-xs sm:max-w-none`}
                  style={{ backgroundColor: '#FFFFFF', borderColor: '#D4C3BD' }}
                >
                  <div>
                    <div
                      className={`w-16 sm:w-20 h-4 sm:h-5 mx-auto -mt-5 sm:-mt-6 mb-3 sm:mb-2 ${slot.tapeTilt} rounded-[2px]`}
                      style={{ backgroundColor: slot.tapeBg }}
                    />
                    <EditableImage
                      index={idx}
                      label={`Polaroid ${idx + 1}`}
                      className="aspect-square overflow-hidden mb-4"
                    >
                      {displayUrl ? (
                        <CroppedPhoto
                          src={displayUrl}
                          crop={userPhoto?.crop}
                          alt={captionText || `Polaroid ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div
                          className="w-full h-full flex flex-col items-center justify-center gap-2 border border-dashed p-4 text-center"
                          style={{ backgroundColor: '#F1EDE8', borderColor: '#D4C3BD' }}
                        >
                          <span
                            className="material-symbols-outlined text-[28px]"
                            style={{ color: '#A03E3C' }}
                            aria-hidden="true"
                          >
                            add_photo_alternate
                          </span>
                          <span
                            className="text-[12px] font-semibold uppercase"
                            style={{ ...FONT_BODY, color: '#504440' }}
                          >
                            Polaroid Slot 0{idx + 1}
                          </span>
                          <span className="text-[11px]" style={{ color: '#82746F' }}>
                            {isEditable ? 'Tap to add photo' : 'Empty frame'}
                          </span>
                        </div>
                      )}
                    </EditableImage>
                  </div>

                  <div className="flex flex-col gap-1">
                    {(captionText || isEditable) && (
                      <EditableText
                        fieldKey={captionKey}
                        label={`Polaroid ${idx + 1} Caption`}
                        as="p"
                        className="text-[20px] leading-[26px] font-medium"
                        style={{ ...FONT_SCRIPT, color: '#1C1C19' }}
                      >
                        {captionText}
                      </EditableText>
                    )}
                    <div className="flex items-center justify-between gap-2">
                      <EditableText
                        fieldKey={dateKey}
                        label={`Polaroid ${idx + 1} Date`}
                        as="span"
                        className="text-[12px] font-semibold uppercase"
                        style={{ ...FONT_BODY, color: '#A03E3C', letterSpacing: '0.6px' }}
                      >
                        {dateText}
                      </EditableText>
                      {isEditable && (
                        <span
                          className="text-[11px] font-semibold"
                          style={{ ...FONT_BODY, color: '#504440' }}
                        >
                          Slot 0{idx + 1}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 3. Relationship Timeline with 3 Important Moments */}
        <section
          className="border rounded-[6px] p-6 sm:p-10 flex flex-col gap-6 sm:gap-10"
          style={{ backgroundColor: '#F7F3EE', borderColor: '#D4C3BD' }}
        >
          <div className="flex flex-col gap-1">
            <span
              className="text-[12px] font-semibold uppercase"
              style={{ ...FONT_BODY, color: '#A03E3C', letterSpacing: '0.6px' }}
            >
              Three Milestones
            </span>
            <EditableText
              fieldKey="timelineHeading"
              label="Timeline Heading"
              as="h2"
              className="text-[28px] sm:text-[38px] leading-[34px] sm:leading-[44px] font-semibold tracking-[-0.2px] sm:tracking-[-0.4px]"
              style={{ ...FONT_DISPLAY, color: '#1C1C19' }}
            >
              {timelineHeading}
            </EditableText>
          </div>

          <div
            className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 items-stretch border-l-2 md:border-l-0 pl-4 md:pl-0"
            style={{ borderColor: '#A03E3C' }}
          >
            {DEFAULT_MILESTONES.map((m, idx) => {
              const dateKey = `milestone${idx + 1}Date`;
              const titleKey = `milestone${idx + 1}Title`;
              const descKey = `milestone${idx + 1}Desc`;

              return (
                <article
                  key={`milestone-${idx}`}
                  className="border p-5 sm:p-6 rounded-[6px] flex flex-col gap-2 h-full"
                  style={{ backgroundColor: '#FFFFFF', borderColor: '#D4C3BD' }}
                >
                  <EditableText
                    fieldKey={dateKey}
                    label={`Milestone ${idx + 1} Date`}
                    as="span"
                    className="text-[12px] font-semibold uppercase"
                    style={{ ...FONT_BODY, color: '#A03E3C', letterSpacing: '0.6px' }}
                  >
                    {tc[dateKey] || m.date}
                  </EditableText>
                  <EditableText
                    fieldKey={titleKey}
                    label={`Milestone ${idx + 1} Title`}
                    as="h3"
                    className="text-[22px] sm:text-[24px] leading-[28px] sm:leading-[30px] font-semibold"
                    style={{ ...FONT_DISPLAY, color: '#1C1C19' }}
                  >
                    {tc[titleKey] || m.title}
                  </EditableText>
                  <EditableText
                    fieldKey={descKey}
                    label={`Milestone ${idx + 1} Story`}
                    as="p"
                    multiline
                    className="text-[14px] leading-[22px] text-pretty"
                    style={{ ...FONT_BODY, color: '#504440' }}
                  >
                    {tc[descKey] || m.desc}
                  </EditableText>
                </article>
              );
            })}
          </div>
        </section>

        {/* 4. Personalized Message Section */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 items-center">
          <div className="md:col-span-5 flex flex-col gap-3">
            <span
              className="text-[12px] font-semibold uppercase"
              style={{ ...FONT_BODY, color: '#A03E3C', letterSpacing: '0.6px' }}
            >
              Handwritten Margin Note
            </span>
            <EditableText
              fieldKey="marginNoteHeading"
              label="Note Section Heading"
              as="h2"
              className="text-[28px] sm:text-[38px] leading-[34px] sm:leading-[44px] font-semibold text-balance"
              style={{ ...FONT_DISPLAY, color: '#1C1C19' }}
            >
              {marginNoteHeading}
            </EditableText>
            <p
              className="text-[14px] leading-[22px] text-pretty"
              style={{ ...FONT_BODY, color: '#504440' }}
            >
              {isEditable
                ? 'Click anywhere inside the paper cutout to personalize your own message.'
                : 'A small note tucked right into our scrapbook.'}
            </p>
          </div>
          <div className="md:col-span-7">
            <div
              className="border p-6 sm:p-10 rounded-[6px] shadow-sm relative"
              style={{ backgroundColor: '#FFFFFF', borderColor: '#D4C3BD' }}
            >
              <div
                className="w-24 h-6 mx-auto -mt-10 sm:-mt-12 mb-5 sm:mb-6 -rotate-1 rounded-[2px]"
                style={{ backgroundColor: 'rgba(248, 220, 224, 0.9)' }}
              />
              <EditableText
                fieldKey="message"
                label="Personalized Scrapbook Note"
                as="p"
                multiline
                className="text-[24px] sm:text-[30px] leading-[34px] sm:leading-[44px] font-semibold"
                style={{ ...FONT_SCRIPT, color: '#1C1C19' }}
              >
                {personalMessage}
              </EditableText>
            </div>
          </div>
        </section>

        {/* 5. Final "My Favourite Person" Closing Screen */}
        <section
          className="rounded-[6px] p-8 sm:p-10 text-center flex flex-col items-center gap-3 sm:gap-4 border"
          style={{
            backgroundColor: '#F8DCE0',
            color: '#3D2C2F',
            borderColor: '#D4C3BD',
          }}
        >
          <span
            className="text-[12px] font-semibold uppercase"
            style={{ ...FONT_BODY, color: '#A03E3C', letterSpacing: '0.6px' }}
          >
            Closing Stamp · Always
          </span>
          <EditableText
            fieldKey="closingTitle"
            label="Closing Heading"
            as="h2"
            className="text-[32px] sm:text-[60px] leading-[38px] sm:leading-[66px] font-bold tracking-[-0.4px] sm:tracking-[-0.8px] text-balance"
            style={{ ...FONT_DISPLAY, color: '#3D2C2F' }}
          >
            {closingTitle}
          </EditableText>
          <EditableText
            fieldKey="senderName"
            label="Closing Signature"
            as="span"
            className="text-[28px] sm:text-[30px] leading-[36px] font-semibold"
            style={{ ...FONT_SCRIPT, color: '#A03E3C' }}
          >
            {senderName}
          </EditableText>
        </section>
      </main>

      <footer
        className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-6 border-t flex flex-col sm:flex-row items-center justify-between gap-2 text-center"
        style={{ borderColor: '#D4C3BD' }}
      >
        <span
          className="text-[12px] font-semibold uppercase"
          style={{ ...FONT_BODY, color: '#504440', letterSpacing: '0.6px' }}
        >
          Keepsake · Our Little World
        </span>
        <span
          className="text-[12px] font-semibold uppercase"
          style={{ ...FONT_BODY, color: '#504440', letterSpacing: '0.6px' }}
        >
          Scrapbook Collection
        </span>
      </footer>

      {musicUrl && <FloatingMusicPill musicUrl={musicUrl} isPreview={isPreview} />}
    </div>
  );
};

export default OurLittleWorldTemplate;

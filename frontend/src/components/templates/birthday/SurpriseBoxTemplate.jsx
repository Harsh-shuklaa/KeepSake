import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Gift,
  Heart,
  Sparkles,
  Coffee,
  Flower2,
  Mail,
  Music,
  Play,
  Pause,
  PartyPopper,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage } from '../../studio/StudioEditContext';
import { resolveBirthdayMoodboardSlots, PhotoLightbox } from './birthdayShared';
import { STITCH_BIRTHDAY_PHOTOS } from '../../../lib/stitchBirthdayPhotos';

const PARISIAN_FRAMES = [
  { type: 'polaroid', caption: 'Morning espresso in the sun' },
  { type: 'arch', caption: 'Blush petals & satin bows' },
  { type: 'taped', caption: 'Our sweetest laughter' },
  { type: 'stamp', caption: 'Postcard from a dream day' },
  { type: 'scallop', caption: 'Golden hour strolls' },
  { type: 'polaroid', caption: 'Cake, candles & wishes' },
  { type: 'taped', caption: 'Inside jokes we keep' },
  { type: 'arch', caption: 'Forever my favorite' },
];

const REMIND_CARDS = [
  {
    icon: Sparkles,
    title: 'Pearl Necklace',
    body: 'Classic, timeless, and effortlessly luminous—just like your presence.',
  },
  {
    icon: Coffee,
    title: 'Café au Lait',
    body: 'Warm mornings, slow conversations, and cozy corners by the window.',
  },
  {
    icon: Gift,
    title: 'Silk Ribbon',
    body: 'The way you wrap even the smallest everyday moments with care.',
  },
  {
    icon: Flower2,
    title: 'Pressed Rose',
    body: 'Delicate memories tucked safely between the pages of a book.',
  },
  {
    icon: Heart,
    title: 'Vintage Mirror',
    body: 'Always reflecting kindness, warmth, and quiet beauty back to everyone.',
  },
  {
    icon: Sparkles,
    title: 'Rose Macaron',
    body: 'Sweet, bright, and impossible not to smile about.',
  },
];

const PLAYLIST_TRACKS = [
  { num: '01', title: 'La Vie En Rose', mood: 'Soft Paris Morning', dur: '3:24' },
  { num: '02', title: 'Golden Hour Waltz', mood: 'Candlelight Reverie', dur: '2:58' },
  { num: '03', title: 'Vanilla & Peonies', mood: 'Sunday Café', dur: '3:41' },
];

const CoquetteBow = ({ className = '' }) => (
  <svg
    aria-hidden="true"
    fill="none"
    height="52"
    viewBox="0 0 88 56"
    width="82"
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M44 26C35 10 14 4 8 16C2 28 24 34 44 26Z"
      fill="#ffdbd1"
      stroke="#c98a78"
      strokeWidth="1.5"
    />
    <path
      d="M44 26C53 10 74 4 80 16C86 28 64 34 44 26Z"
      fill="#ffdbd1"
      stroke="#c98a78"
      strokeWidth="1.5"
    />
    <path
      d="M44 27L30 52L39 47L44 27Z"
      fill="#fbb6a2"
      stroke="#c98a78"
      strokeWidth="1.5"
    />
    <path
      d="M44 27L58 52L49 47L44 27Z"
      fill="#fbb6a2"
      stroke="#c98a78"
      strokeWidth="1.5"
    />
    <circle cx="44" cy="26" fill="#c98a78" r="5" />
  </svg>
);

const SurpriseBoxTemplate = ({ content = {}, isPreview = false }) => {
  const [opened, setOpened] = useState(isPreview);
  const [activeTrack, setActiveTrack] = useState(null);
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const senderName = content.senderName || 'Rohan';
  const recipientName = content.recipientName || 'Meera';
  const giftBoxMessage =
    content.giftBoxMessage ||
    'A little Parisian birthday letter wrapped with satin ribbons and favorite wishes. Tap to unwrap!';
  const hiddenMessage =
    content.hiddenMessage ||
    'Bonjour, Birthday Girl! You deserve every ounce of warmth, softness, and magic coming your way this year.';
  const personalNote =
    content.personalNote ||
    'Thank you for bringing so much elegance and joy into every room you walk into. May your year ahead feel like a slow morning in Paris—warm coffee, blooming flowers, and endless reasons to smile.';
  const finalGreeting =
    content.finalGreeting || 'A Million Little Wishes For You.';

  const photos = resolveBirthdayMoodboardSlots(
    content.photos,
    8,
    isPreview,
    STITCH_BIRTHDAY_PHOTOS['birthday-surprise-box']
  );

  const fireConfetti = (count = 105) => {
    try {
      confetti({
        particleCount: count,
        spread: 85,
        origin: { y: 0.56 },
        colors: ['#fbb6a2', '#c98a78', '#ffdbd1', '#865141', '#faebe4'],
      });
    } catch {
      // Ignore in non-DOM test environments
    }
  };

  const handleOpen = () => {
    setOpened(true);
    fireConfetti(120);
  };

  return (
    <div
      className="min-h-full w-full text-[#211a16] relative overflow-hidden antialiased selection:bg-[#ffdbd1] selection:text-[#351005]"
      style={{
        backgroundColor: '#fff8f6',
        fontFamily: "'DM Sans', system-ui, sans-serif",
      }}
    >
      <main className="max-w-5xl mx-auto px-5 sm:px-8 py-8 sm:py-12 pb-20 space-y-16 sm:space-y-22">
        {/* SECTION 1: BONJOUR, BIRTHDAY GIRL! (Interactive Unwrap Opening) */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
          className="relative rounded-2xl overflow-hidden border border-[#d7c2bd]/50 px-6 sm:px-12 py-14 sm:py-20 text-center"
          style={{
            background:
              'linear-gradient(to bottom, rgba(255,219,209,0.5), rgba(255,241,235,0.7), #fff8f6)',
          }}
        >
          {/* Floating subtle hearts */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            {['10%', '26%', '74%', '88%'].map((left, idx) => (
              <motion.div
                key={idx}
                className="absolute top-10 text-[#c98a78]/45"
                style={{ left }}
                animate={{ y: [0, -16, 0], rotate: [-6, 6, -6] }}
                transition={{
                  duration: 4.5 + idx * 0.6,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              >
                <Heart size={14 + (idx % 2) * 4} className="fill-[#fbb6a2]/70" />
              </motion.div>
            ))}
          </div>

          <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center">
            <CoquetteBow className="mb-4" />
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/85 border border-[#d7c2bd]/60 text-[#865141] text-[11px] font-medium uppercase tracking-[0.14em] mb-5">
              The Parisian Love Letter
            </span>
            <h1
              className="text-[38px] leading-[44px] sm:text-[56px] sm:leading-[64px] tracking-[-0.02em] font-normal text-[#211a16] mb-4"
              style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
            >
              Bonjour,{' '}
              <EditableText
                fieldKey="recipientName"
                label="Recipient Name"
                as="span"
                className="italic text-[#865141]"
              >
                {recipientName}
              </EditableText>
              !
            </h1>
            <EditableText
              fieldKey="giftBoxMessage"
              label="Opening Message"
              as="p"
              className="text-[16px] leading-[26px] sm:text-[18px] sm:leading-[28px] text-[#524440] max-w-lg mx-auto mb-8"
            >
              {giftBoxMessage}
            </EditableText>

            {!opened ? (
              <button
                type="button"
                onClick={handleOpen}
                className="inline-flex items-center gap-2 rounded-full bg-[#c98a78] text-[#502518] px-8 py-3.5 text-[15px] font-medium shadow-md hover:bg-[#865141] hover:text-white transition"
              >
                <Gift size={18} />
                Open Your Birthday Letter
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[12px] font-medium uppercase tracking-[0.12em] text-[#865141]">
                <Sparkles size={14} /> Unwrapped with love by {senderName}
              </span>
            )}
          </div>
        </motion.section>

        <AnimatePresence>
          {opened && (
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-16 sm:space-y-22"
            >
              {/* SECTION 2: A SPECIAL DAY */}
              <section className="relative bg-[#fff1eb] border border-[#d7c2bd]/60 rounded-2xl p-8 sm:p-12 text-center max-w-3xl mx-auto">
                <CoquetteBow className="hidden sm:block absolute -top-5 -right-5 rotate-12 scale-75" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#865141]">
                  Édition Spéciale
                </span>
                <h2
                  className="text-[32px] leading-[38px] sm:text-[42px] sm:leading-[50px] font-normal text-[#211a16] mt-2 mb-4"
                  style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                >
                  A Special Day
                </h2>
                <EditableText
                  fieldKey="hiddenMessage"
                  label="Hidden Reveal Message"
                  as="p"
                  multiline
                  className="text-[17px] sm:text-[19px] leading-[29px] text-[#524440] max-w-xl mx-auto"
                >
                  {hiddenMessage}
                </EditableText>
              </section>

              {/* SECTION 3: OUR LITTLE MOMENTS (8-Slot Mixed Parisian Magazine Collage) */}
              <section className="space-y-10">
                <div className="text-center">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#865141]">
                    Magazine Collage
                  </span>
                  <h2
                    className="text-[32px] leading-[38px] sm:text-[42px] sm:leading-[50px] font-normal text-[#211a16] mt-2"
                    style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                  >
                    Our Little Moments
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {photos.slice(0, 8).map((photo, idx) => {
                    const frame = PARISIAN_FRAMES[idx % PARISIAN_FRAMES.length];
                    const captionText =
                      photo.caption || (photo.isSample ? frame.caption : `Moment ${idx + 1}`);

                    const wrapperClass =
                      frame.type === 'stamp'
                        ? 'bg-white p-3 border-2 border-dashed border-[#c98a78]/60 rounded-sm'
                        : frame.type === 'scallop'
                        ? 'bg-[#fff1eb] p-3 pb-5 border border-[#c98a78]/50 rounded-2xl'
                        : frame.type === 'arch'
                        ? 'bg-[#fff1eb] p-3 pb-5 border border-[#d7c2bd]/60 rounded-2xl'
                        : 'bg-white p-3 pb-6 border border-[#d7c2bd]/70 rounded-[3px] shadow-sm';

                    const mediaClass =
                      frame.type === 'arch'
                        ? 'aspect-[3/4] rounded-t-full rounded-b-md'
                        : 'aspect-[4/5] rounded-sm';

                    return (
                      <motion.figure
                        key={photo.id || idx}
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.12 }}
                        transition={{ delay: Math.min(idx * 0.04, 0.25) }}
                        onClick={() => !isPreview && setLightboxIdx(idx)}
                        className={`relative group ${wrapperClass} ${
                          isPreview ? '' : 'cursor-pointer'
                        }`}
                      >
                        {frame.type === 'taped' && (
                          <div
                            aria-hidden="true"
                            className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-5 bg-[#fbb6a2]/50 -rotate-2 rounded-[2px] z-10"
                          />
                        )}
                        <EditableImage
                          photoIndex={idx}
                          photo={photo}
                          className="block w-full"
                          label={`Moment ${idx + 1}`}
                        >
                          <div
                            className={`relative ${mediaClass} overflow-hidden bg-[#faebe4]`}
                          >
                            <CroppedPhoto
                              src={photo.src}
                              crop={photo.crop}
                              alt={captionText}
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          </div>
                        </EditableImage>
                        <figcaption
                          className="mt-3 text-center text-[17px] leading-[22px] italic text-[#211a16]"
                          style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                        >
                          {captionText}
                        </figcaption>
                      </motion.figure>
                    );
                  })}
                </div>
              </section>

              {/* SECTION 4: THINGS THAT REMIND ME OF YOU */}
              <section className="space-y-8">
                <div className="text-center">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#865141]">
                    Little Symbols
                  </span>
                  <h2
                    className="text-[32px] leading-[38px] sm:text-[42px] sm:leading-[50px] font-normal text-[#211a16] mt-2"
                    style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                  >
                    Things That Remind Me of You
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {REMIND_CARDS.map((card, idx) => {
                    const Icon = card.icon;
                    return (
                      <div
                        key={idx}
                        className="bg-white border border-[#d7c2bd]/60 rounded-2xl p-6 space-y-2"
                      >
                        <div className="w-9 h-9 rounded-full bg-[#ffdbd1]/60 text-[#865141] flex items-center justify-center">
                          <Icon size={17} />
                        </div>
                        <h3
                          className="text-[22px] leading-[28px] text-[#211a16] pt-1"
                          style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                        >
                          {card.title}
                        </h3>
                        <p className="text-[14px] leading-[22px] text-[#524440]">
                          {card.body}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* SECTION 5: A LITTLE LOVE LETTER */}
              <section className="max-w-3xl mx-auto">
                <div className="bg-white border border-[#d7c2bd]/70 rounded-2xl p-8 sm:p-14 space-y-6 shadow-[0_10px_30px_rgba(33,26,22,0.04)]">
                  <div className="flex items-center justify-between border-b border-[#d7c2bd]/50 pb-4">
                    <h2
                      className="text-[28px] sm:text-[34px] leading-[40px] font-normal text-[#211a16]"
                      style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                    >
                      A Little Love Letter
                    </h2>
                    <Mail size={20} className="text-[#c98a78]" />
                  </div>
                  <p
                    className="text-[22px] italic text-[#211a16]"
                    style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                  >
                    Ma chère {recipientName},
                  </p>
                  <EditableText
                    fieldKey="personalNote"
                    label="Personal Note"
                    as="p"
                    multiline
                    className="text-[16px] sm:text-[18px] leading-[30px] text-[#524440]"
                  >
                    {personalNote}
                  </EditableText>
                  <p
                    className="text-[22px] italic text-[#865141] pt-2 text-right"
                    style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                  >
                    With all my love, {senderName}
                  </p>
                </div>
              </section>

              {/* SECTION 6: YOUR BIRTHDAY PLAYLIST */}
              <section className="max-w-2xl mx-auto bg-[#fff1eb] border border-[#d7c2bd]/60 rounded-2xl p-6 sm:p-8 space-y-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#c98a78]/25 text-[#865141] flex items-center justify-center">
                    <Music size={18} />
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#865141]">
                      Soundtrack
                    </span>
                    <h2
                      className="text-[26px] leading-[32px] text-[#211a16]"
                      style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                    >
                      Your Birthday Playlist
                    </h2>
                  </div>
                </div>

                <div className="divide-y divide-[#d7c2bd]/50">
                  {PLAYLIST_TRACKS.map((track) => {
                    const isPlaying = activeTrack === track.num;
                    return (
                      <button
                        key={track.num}
                        type="button"
                        onClick={() =>
                          setActiveTrack(isPlaying ? null : track.num)
                        }
                        className="w-full py-3.5 flex items-center justify-between text-left hover:bg-white/50 px-2 rounded-lg transition"
                      >
                        <div className="flex items-center gap-3.5">
                          <span className="w-8 h-8 rounded-full bg-white border border-[#d7c2bd] flex items-center justify-center text-[#865141]">
                            {isPlaying ? <Pause size={13} /> : <Play size={13} />}
                          </span>
                          <div>
                            <p className="text-[15px] font-medium text-[#211a16]">
                              {track.title}
                            </p>
                            <p className="text-[12px] text-[#6a5b54]">
                              {track.mood}
                            </p>
                          </div>
                        </div>
                        <span className="text-[12px] text-[#6a5b54]">
                          {track.dur}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* SECTION 7: A MILLION LITTLE WISHES */}
              <section
                className="text-center py-14 sm:py-18 px-6 rounded-2xl border border-[#d7c2bd]/50 space-y-5"
                style={{
                  background:
                    'linear-gradient(to top, rgba(255,219,209,0.48), rgba(255,241,235,0.5), #fff8f6)',
                }}
              >
                <Heart size={30} className="text-[#865141] fill-[#fbb6a2] mx-auto" />
                <EditableText
                  fieldKey="finalGreeting"
                  label="Final Greeting"
                  as="h2"
                  className="text-[34px] leading-[40px] sm:text-[48px] sm:leading-[54px] font-normal text-[#211a16]"
                  style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                >
                  {finalGreeting}
                </EditableText>
                <p className="text-[15px] text-[#524440]">
                  Crafted with love on Keepsake &bull; Parisian Edition
                </p>
                <button
                  type="button"
                  onClick={() => fireConfetti(140)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#c98a78] text-[#502518] px-7 py-3 text-[14px] font-medium hover:bg-[#865141] hover:text-white transition"
                >
                  <PartyPopper size={16} />
                  Send Confetti
                </button>
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {!isPreview && lightboxIdx !== null && (
        <PhotoLightbox
          photos={photos}
          activeIdx={lightboxIdx}
          onClose={() => setLightboxIdx(null)}
          onSelect={setLightboxIdx}
        />
      )}
    </div>
  );
};

export default SurpriseBoxTemplate;

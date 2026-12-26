import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flower2, Sparkles, Heart, Mail, Sun, Star, Leaf } from 'lucide-react';
import confetti from 'canvas-confetti';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage } from '../../studio/StudioEditContext';
import { resolveBirthdayMoodboardSlots, PhotoLightbox } from './birthdayShared';
import { STITCH_BIRTHDAY_PHOTOS } from '../../../lib/stitchBirthdayPhotos';
import { VoiceMessageCard, VideoMessageCard } from './SignatureMediaBlock';

const SECRET_FLOWERS = [
  { name: 'Blush Peony', note: 'You make ordinary days feel like the first warm morning of spring.' },
  { name: 'Wild Lavender', note: 'Thank you for always bringing peace into every chaotic moment.' },
  { name: 'Morning Daisy', note: 'Your smile is honestly one of the purest joys in my life.' },
  { name: 'Sweet Jasmine', note: 'Every memory we share lingers gently long after the day ends.' },
  { name: 'Golden Marigold', note: 'May this year shine as brightly as the kindness you give.' },
];

const MAGICAL_CARDS = [
  { bg: '#eef6f1', icon: Leaf, title: 'Calm Presence', body: 'Being around you feels like stepping into a quiet garden.' },
  { bg: '#fceef2', icon: Flower2, title: 'Kind Spirit', body: 'You notice the small things everyone else rushes past.' },
  { bg: '#f2effa', icon: Sparkles, title: 'Dreamy Imagination', body: 'You see wonder and beauty where others only see routine.' },
  { bg: '#fff9e6', icon: Sun, title: 'Warmth', body: 'Your laughter feels like afternoon sunlight on bare shoulders.' },
  { bg: '#fceef2', icon: Heart, title: 'Deep Loyalty', body: 'You love with honesty, patience, and an open heart.' },
  { bg: '#eef6f1', icon: Star, title: 'Quiet Magic', body: 'There is genuinely no one else in the world like you.' },
];

const FIREFLIES = [
  { left: '12%', top: '20%', delay: 0 },
  { left: '28%', top: '65%', delay: 0.9 },
  { left: '46%', top: '30%', delay: 1.5 },
  { left: '65%', top: '70%', delay: 0.4 },
  { left: '82%', top: '26%', delay: 1.2 },
  { left: '90%', top: '58%', delay: 2.0 },
];

const TheEnchantedGardenTemplate = ({ content = {}, isPreview = false }) => {
  const [wishBloomed, setWishBloomed] = useState(false);
  const [openSecrets, setOpenSecrets] = useState({});
  const [letterOpen, setLetterOpen] = useState(isPreview);
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const senderName = content.senderName || 'Aarav';
  const recipientName = content.recipientName || 'Meera';
  const heading = content.heading || `Welcome to Your Enchanted Garden`;
  const message =
    content.message ||
    'Under soft lavender skies and warm fireflies, every bloom in this garden holds a wish just for you. Thank you for filling every season with kindness, laughter, and magic.\n\nHappy Birthday—may every dream you plant this year blossom beautifully.';
  const finalGreeting = content.finalGreeting || 'May Your Magic Never Fade.';

  const photos = resolveBirthdayMoodboardSlots(
    content.photos,
    12,
    isPreview,
    STITCH_BIRTHDAY_PHOTOS['birthday-enchanted-garden']
  );

  const leftBotanicalPhoto = STITCH_BIRTHDAY_PHOTOS['birthday-enchanted-garden'][0]?.src || photos[0]?.src;
  const rightBotanicalPhoto = STITCH_BIRTHDAY_PHOTOS['birthday-enchanted-garden'][1]?.src || photos[1]?.src;

  const letterParagraphs = message
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const fireGardenConfetti = () => {
    try {
      confetti({
        particleCount: 110,
        spread: 85,
        origin: { y: 0.6 },
        colors: ['#2f685f', '#98d2c7', '#fbb6a2', '#d8c8eb', '#fff8f6'],
      });
    } catch {
      // ignore
    }
  };

  const toggleSecret = (idx) => {
    setOpenSecrets((prev) => ({ ...prev, [idx]: !prev[idx] }));
    fireGardenConfetti();
  };

  return (
    <div
      className="min-h-full w-full text-[#211a16] antialiased selection:bg-[#b4eee3]"
      style={{
        backgroundColor: '#f9f7f2',
        fontFamily: "'DM Sans', system-ui, sans-serif",
      }}
    >
      {/* 1. MAGICAL GARDEN INTRODUCTION — 3-Column Botanical Arch Layout */}
      <section className="relative overflow-hidden py-14 md:py-24 px-5 sm:px-8 bg-gradient-to-b from-[#eef6f1] via-[#f9f4fb] to-[#fceef2]">
        {/* Mobile soft backdrop botanical photo */}
        {leftBotanicalPhoto && (
          <div className="lg:hidden absolute inset-0 pointer-events-none">
            <img
              src={leftBotanicalPhoto}
              alt=""
              className="w-full h-full object-cover opacity-20"
            />
          </div>
        )}

        {/* Animated Fireflies */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {FIREFLIES.map((f, i) => (
            <motion.div
              key={i}
              className="absolute w-2.5 h-2.5 rounded-full bg-[#e5d283] shadow-[0_0_12px_rgba(229,210,131,0.9)]"
              style={{ left: f.left, top: f.top }}
              animate={{ y: [0, -18, 0], x: [0, i % 2 ? 12 : -12, 0], opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 4.5 + i * 0.4, delay: f.delay, repeat: Infinity }}
            />
          ))}
        </div>

        <div className="max-w-7xl mx-auto grid grid-cols-12 gap-6 items-center relative z-10">
          {/* Left Botanical Arch Frame (Desktop) */}
          <div className="col-span-12 lg:col-span-3 hidden lg:flex flex-col gap-5 items-center">
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
              className="w-56 h-72 rounded-t-full rounded-b-2xl overflow-hidden bg-[#fff1eb] p-2 shadow-[0_14px_35px_rgba(47,104,95,0.12)] border border-[#98d2c7]/50"
            >
              <img
                src={leftBotanicalPhoto}
                alt="Botanical garden illustration"
                className="w-full h-full object-cover rounded-t-full rounded-b-xl"
              />
            </motion.div>
            <span className="px-4 py-1.5 rounded-full bg-[#ebddfa] text-[#2c2142] text-[12px] font-medium">
              Keepsake &bull; ₹99 Edition
            </span>
          </div>

          {/* Center Hero Invitation */}
          <div className="col-span-12 lg:col-span-6 text-center flex flex-col items-center justify-center py-10 px-6 sm:px-10 rounded-2xl bg-white/85 backdrop-blur-sm shadow-[0_18px_50px_rgba(47,104,95,0.1)] border border-[#98d2c7]/45">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#f0dcd2] text-[#51443d] text-[12px] font-medium mb-6">
              <Flower2 size={14} className="text-[#2f685f]" />
              <span>A Fairytale Keepsake</span>
            </div>
            <p
              className="text-[22px] text-[#2f685f] italic mb-1"
              style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
            >
              For dearest
            </p>
            <h1
              className="text-[48px] leading-[54px] sm:text-[68px] sm:leading-[74px] font-normal text-[#211a16] mb-3 tracking-tight"
              style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
            >
              <EditableText fieldKey="recipientName" label="Recipient Name" as="span">
                {recipientName}
              </EditableText>
            </h1>
            <EditableText
              fieldKey="heading"
              label="Garden Headline"
              as="p"
              className="text-[22px] sm:text-[26px] text-[#524440] mb-5"
              style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
            >
              {heading}
            </EditableText>
            <p className="text-[15px] sm:text-[17px] leading-[26px] text-[#524440] max-w-md mb-8">
              Step softly through the ivy gate into a sunlit garden woven from shared laughter, pressed wildflowers, and wishes made just for you.
            </p>
            <a
              href="#garden-celebration"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#2f685f] text-white text-[14px] font-medium shadow-md hover:bg-[#234f48] transition"
            >
              <span>Enter The Garden</span>
              <span>&darr;</span>
            </a>
          </div>

          {/* Right Botanical Arch Frame (Desktop) */}
          <div className="col-span-12 lg:col-span-3 hidden lg:flex flex-col gap-5 items-center">
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 5.5, delay: 1.4, repeat: Infinity, ease: 'easeInOut' }}
              className="w-56 h-72 rounded-t-full rounded-b-2xl overflow-hidden bg-[#fff1eb] p-2 shadow-[0_14px_35px_rgba(47,104,95,0.12)] border border-[#98d2c7]/50"
            >
              <img
                src={rightBotanicalPhoto}
                alt="Garden archway roses"
                className="w-full h-full object-cover rounded-t-full rounded-b-xl"
              />
            </motion.div>
            <span className="px-4 py-1.5 rounded-full bg-[#fbdae0] text-[#49212a] text-[12px] font-medium">
              Sunlit Conservatory
            </span>
          </div>
        </div>
      </section>

      <main className="max-w-5xl mx-auto px-5 sm:px-8 py-16 sm:py-24 space-y-20 sm:space-y-28">
        {/* 2. BLOOMING BIRTHDAY CELEBRATION */}
        <section id="garden-celebration" className="text-center max-w-2xl mx-auto space-y-4">
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2f685f]">
            In Full Bloom
          </span>
          <h2
            className="text-[34px] leading-[40px] sm:text-[48px] sm:leading-[54px] font-normal text-[#211a16]"
            style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
          >
            Happy Birthday, {recipientName}
          </h2>
          <p className="text-[16px] leading-[26px] text-[#524440]">
            Planted with love and favorite memories by{' '}
            <EditableText fieldKey="senderName" label="Sender Name" as="span" className="font-medium text-[#2f685f]">
              {senderName}
            </EditableText>
            .
          </p>
        </section>

        {/* 3. MAGICAL MEMORY GALLERY (12 Organic Frames) */}
        <section className="space-y-10">
          <div className="text-center">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2f685f]">
              12 Garden Frames
            </span>
            <h2
              className="text-[32px] leading-[38px] sm:text-[44px] sm:leading-[50px] font-normal text-[#211a16] mt-2"
              style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
            >
              Our Favourite Memories
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {photos.slice(0, 12).map((photo, idx) => {
              const caption = photo.caption || (photo.isSample ? `Bloom #${idx + 1}` : '');
              const shapeClass = idx % 3 === 0 ? 'rounded-t-full rounded-b-xl' : 'rounded-2xl';
              return (
                <motion.figure
                  key={photo.id || idx}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  onClick={() => !isPreview && setLightboxIdx(idx)}
                  className={`group bg-white p-3 border border-[#98d2c7]/50 ${shapeClass} shadow-sm ${
                    isPreview ? '' : 'cursor-pointer'
                  }`}
                >
                  <EditableImage photoIndex={idx} photo={photo} className="block w-full" label={`Photo ${idx + 1}`}>
                    <div className={`aspect-[3/4] overflow-hidden bg-[#eef6f1] ${shapeClass}`}>
                      <CroppedPhoto
                        src={photo.src}
                        crop={photo.crop}
                        alt={caption || `Garden memory ${idx + 1}`}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  </EditableImage>
                  <figcaption
                    className="mt-2.5 text-center text-[15px] italic text-[#2f685f] truncate"
                    style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                  >
                    {caption || `Memory ${idx + 1}`}
                  </figcaption>
                </motion.figure>
              );
            })}
          </div>
        </section>

        {/* 4. YOU ARE MAGICAL (6 Pastel Cards) */}
        <section className="space-y-8">
          <div className="text-center">
            <h2
              className="text-[32px] leading-[38px] sm:text-[44px] sm:leading-[50px] font-normal text-[#211a16]"
              style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
            >
              You Are Magical
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {MAGICAL_CARDS.map((card, idx) => {
              const Icon = card.icon;
              return (
                <div
                  key={idx}
                  className="rounded-2xl p-6 border border-[#2f685f]/15 space-y-2"
                  style={{ backgroundColor: card.bg }}
                >
                  <Icon size={20} className="text-[#2f685f]" />
                  <h3 className="text-[22px] text-[#211a16]" style={{ fontFamily: "'EB Garamond', Georgia, serif" }}>
                    {card.title}
                  </h3>
                  <p className="text-[14px] leading-[22px] text-[#524440]">{card.body}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 5. MAKE A WISH (Interactive Blooming Flower) */}
        <section className="text-center bg-gradient-to-b from-[#fceef2] to-[#f2effa] border border-[#d8c8eb]/60 rounded-2xl p-10 sm:p-14 space-y-6">
          <h2
            className="text-[32px] sm:text-[42px] leading-[46px] font-normal text-[#211a16]"
            style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
          >
            Make A Wish
          </h2>
          <motion.button
            type="button"
            onClick={() => {
              setWishBloomed(true);
              fireGardenConfetti();
            }}
            animate={wishBloomed ? { scale: [1, 1.25, 1.1], rotate: [0, 15, 0] } : { scale: [1, 1.05, 1] }}
            transition={wishBloomed ? { duration: 0.6 } : { duration: 2.5, repeat: Infinity }}
            className="mx-auto w-24 h-24 rounded-full bg-white border-2 border-[#c98a78]/60 shadow-lg flex items-center justify-center text-[#865141]"
          >
            <Flower2 size={44} className={wishBloomed ? 'text-[#2f685f]' : 'text-[#c98a78]'} />
          </motion.button>
          <p className="text-[15px] text-[#524440]">
            {wishBloomed
              ? `Your birthday wish has bloomed into the night sky, ${recipientName}!`
              : 'Tap the flower to bloom and make your birthday wish.'}
          </p>
        </section>

        {/* 6. FIVE SECRET MESSAGES */}
        <section className="space-y-8">
          <div className="text-center">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2f685f]">
              Tap Each Bloom
            </span>
            <h2
              className="text-[32px] leading-[38px] sm:text-[44px] sm:leading-[50px] font-normal text-[#211a16] mt-1"
              style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
            >
              Five Secret Messages
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {SECRET_FLOWERS.map((item, idx) => {
              const isOpen = Boolean(openSecrets[idx]);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => toggleSecret(idx)}
                  className="bg-white border border-[#98d2c7]/60 rounded-2xl p-5 text-center space-y-2 hover:border-[#2f685f] transition"
                >
                  <Flower2 size={22} className="mx-auto text-[#2f685f]" />
                  <p className="text-[15px] font-medium text-[#211a16]" style={{ fontFamily: "'EB Garamond', Georgia, serif" }}>
                    {item.name}
                  </p>
                  <AnimatePresence>
                    {isOpen ? (
                      <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-[12px] leading-[18px] text-[#524440]"
                      >
                        {item.note}
                      </motion.p>
                    ) : (
                      <p className="text-[11px] uppercase tracking-[0.1em] text-[#2f685f]/75">
                        Tap to reveal
                      </p>
                    )}
                  </AnimatePresence>
                </button>
              );
            })}
          </div>
        </section>

        {/* 7. VOICE & VIDEO MESSAGES */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <VoiceMessageCard
            url={content.voiceUrl || ''}
            fieldKey="voiceUrl"
            title="Voice Message"
            subtitle="Hear a warm birthday wish."
            accentColor="#2f685f"
            surfaceColor="#eef6f1"
            borderColor="#98d2c7"
            textColor="#211a16"
            isPreview={isPreview}
          />
          <VideoMessageCard
            url={content.videoUrl || ''}
            fieldKey="videoUrl"
            title="Video Message"
            subtitle="Watch this special recorded note."
            accentColor="#2f685f"
            surfaceColor="#eef6f1"
            borderColor="#98d2c7"
            textColor="#211a16"
            isPreview={isPreview}
          />
        </section>

        {/* 8. MAGICAL LETTER */}
        <section className="max-w-3xl mx-auto bg-white border border-[#98d2c7]/60 rounded-2xl p-8 sm:p-14 text-center space-y-6">
          <Mail size={24} className="text-[#2f685f] mx-auto" />
          <h2
            className="text-[32px] sm:text-[42px] leading-[46px] font-normal text-[#211a16]"
            style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
          >
            A Letter From My Heart
          </h2>
          {!letterOpen ? (
            <button
              type="button"
              onClick={() => {
                setLetterOpen(true);
                fireGardenConfetti();
              }}
              className="rounded-full bg-[#2f685f] text-white px-7 py-3 text-[14px] font-medium hover:bg-[#234f48] transition"
            >
              Open Enchanted Envelope
            </button>
          ) : (
            <div className="text-left space-y-4 pt-4 border-t border-[#98d2c7]/40">
              <p className="text-[22px] italic text-[#211a16]" style={{ fontFamily: "'EB Garamond', Georgia, serif" }}>
                Dearest {recipientName},
              </p>
              <EditableText
                fieldKey="message"
                label="Birthday Letter"
                as="div"
                multiline
                className="text-[16px] sm:text-[18px] leading-[30px] text-[#524440] space-y-4"
              >
                {letterParagraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </EditableText>
              <p className="text-[22px] italic text-[#2f685f] text-right pt-2" style={{ fontFamily: "'EB Garamond', Georgia, serif" }}>
                Forever cheering for you, {senderName}
              </p>
            </div>
          )}
        </section>

        {/* 9. FINAL MAGICAL NIGHT GARDEN */}
        <section className="relative rounded-2xl overflow-hidden bg-[#1e2d28] text-[#fdeee7] px-6 py-20 text-center space-y-5">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {FIREFLIES.map((f, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 rounded-full bg-[#f5e484] shadow-[0_0_14px_rgba(245,228,132,0.95)]"
                style={{ left: f.left, top: f.top }}
                animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1.3, 0.8] }}
                transition={{ duration: 3.5 + i * 0.4, delay: f.delay, repeat: Infinity }}
              />
            ))}
          </div>
          <div className="relative z-10 max-w-xl mx-auto space-y-4">
            <Sparkles size={26} className="text-[#b4eee3] mx-auto" />
            <EditableText
              fieldKey="finalGreeting"
              label="Final Line"
              as="h2"
              className="text-[36px] leading-[42px] sm:text-[54px] sm:leading-[60px] font-normal text-[#fdeee7]"
              style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
            >
              {finalGreeting}
            </EditableText>
            <p className="text-[14px] text-[#b4eee3]/85">
              Happy Birthday, {recipientName} &bull; Crafted on Keepsake
            </p>
          </div>
        </section>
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

export default TheEnchantedGardenTemplate;

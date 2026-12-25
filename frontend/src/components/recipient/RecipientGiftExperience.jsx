import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Mail, Music, X } from 'lucide-react';
import confetti from 'canvas-confetti';
import { KeepsakeLogoMark } from '../Navbar';
import { apiRequest } from '../../lib/apiClient';
import { resolveMusicSelection } from '../../lib/musicLibrary';
import CroppedPhoto from '../studio/CroppedPhoto';

const WaxSealIcon = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
    <circle cx="14" cy="14" r="11" fill="#DFAE9F" stroke="#25221F" strokeWidth="1.2" />
    <path
      d="M14 18.2C14 18.2 9.5 15.2 9.5 12.4C9.5 11.1 10.5 10.1 11.8 10.1C12.7 10.1 13.5 10.6 14 11.4C14.5 10.6 15.3 10.1 16.2 10.1C17.5 10.1 18.5 11.1 18.5 12.4C18.5 15.2 14 18.2 14 18.2Z"
      fill="#25221F"
    />
  </svg>
);

const formatDisplayDate = (rawDate) => {
  if (!rawDate) return '';
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return String(rawDate);
  return parsed.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
};

const RecipientGiftExperience = ({
  surprise = null,
  senderName = '',
  receiverName = '',
  sections = [],
  photos = [],
  musicUrl = '',
  isPreview = false,
  isDemo = false,
  disableAudio = false,
  unlockToken = '',
}) => {
  const cfg = surprise?.config || {};
  const resolvedSender = senderName || surprise?.senderName || cfg.senderName || 'Someone Special';
  const resolvedReceiver = receiverName || surprise?.receiverName || cfg.receiverName || 'You';
  const shareSlug = surprise?.slug || surprise?.id || '';

  // Extract section content gracefully
  const heroSection = sections.find((s) => s.type === 'hero');
  const letterSection = sections.find(
    (s) => s.type === 'letter' || s.type === 'personal_message'
  );
  const giftRevealSection = sections.find((s) => s.type === 'gift_reveal');
  const reasonsSection = sections.find((s) => s.type === 'reasons');
  const timelineSection = sections.find((s) => s.type === 'timeline');
  const finalSection = sections.find((s) => s.type === 'final_message');
  const musicSection = sections.find((s) => s.type === 'music');

  const displayTitle =
    heroSection?.title || surprise?.title || `A Keepsake for ${resolvedReceiver}`;
  const displaySubtitle =
    heroSection?.subtitle ||
    `A quiet little corner of the internet made just for you—filled with our favorite memories and a special note from ${resolvedSender}.`;

  const displayDate = formatDisplayDate(cfg.occasionDate || surprise?.createdAt);
  const shortDate = displayDate ? displayDate.toUpperCase() : '';

  // Wax seal reveal content
  const sealTitle = giftRevealSection?.heading || 'Secret Birthday Toast';
  const sealMessage =
    giftRevealSection?.giftText ||
    finalSection?.content ||
    `Here is to every moment ahead—more laughter, warmer mornings, and memories worth keeping forever.`;

  // Letter content
  const letterBody =
    letterSection?.content ||
    finalSection?.content ||
    `Thank you for filling every ordinary day with warmth, honesty, and effortless laughter.\n\nYou have this rare gift of making everyone around you feel deeply heard. I hope you save a little bit of that same gentleness for yourself—and never stop chasing the quiet things that make your eyes light up.`;

  const letterParagraphs = String(letterBody)
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  // Open-when mini envelopes derived from reasons or timeline items
  const envelopes = (() => {
    if (Array.isArray(reasonsSection?.items) && reasonsSection.items.length > 0) {
      return reasonsSection.items.slice(0, 6).map((item, idx) => {
        if (typeof item === 'string') {
          return {
            title: `Envelope #${idx + 1}`,
            note: item,
          };
        }
        return {
          title: item?.title || `Envelope #${idx + 1}`,
          note: item?.note || item?.text || '',
        };
      });
    }
    if (Array.isArray(timelineSection?.items) && timelineSection.items.length > 0) {
      return timelineSection.items.slice(0, 3).map((item, idx) => ({
        title: item?.date || `Chapter ${idx + 1}`,
        note: item?.text || '',
      }));
    }
    return [
      {
        title: 'Open when you miss home',
        note: 'Put the kettle on, play our favorite playlist, and call me—no matter the hour.',
      },
      {
        title: 'Open when you doubt yourself',
        note: 'Remember how far you have come and how effortlessly you light up every room.',
      },
      {
        title: 'Open on a rainy Sunday',
        note: 'Your favorite treat and a cozy catch-up are on me whenever you say the word.',
      },
    ];
  })();

  // Clean photos list
  const cleanPhotos = (Array.isArray(photos) ? photos : [])
    .map((p) => ({
      ...p,
      src: p?.src || p?.url || '',
      url: p?.url || p?.src || '',
    }))
    .filter((p) => p.src);

  // Interactive states
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [openNotes, setOpenNotes] = useState({});
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(null);

  // Reply state (wired to real backend API when live)
  const [replyText, setReplyText] = useState('');
  const [replySending, setReplySending] = useState(false);
  const [replySent, setReplySent] = useState(false);
  const [replyError, setReplyError] = useState('');

  // Music state
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const resolvedMusic = resolveMusicSelection({
    ...cfg,
    musicUrl: musicUrl || cfg.musicUrl || musicSection?.audioUrl || '',
    musicSource: cfg.musicSource,
    musicTrackId: cfg.musicTrackId,
    musicStoragePath: cfg.musicStoragePath,
    musicFileName: cfg.musicFileName || musicSection?.trackTitle || '',
    musicEnabled: cfg.musicEnabled,
  });
  const musicSrc =
    !disableAudio && resolvedMusic.enabled && resolvedMusic.url ? resolvedMusic.url : null;
  const musicLabel = resolvedMusic.title || musicSection?.trackTitle || 'Acoustic Melody';

  useEffect(() => {
    const audioEl = audioRef.current;
    return () => {
      if (audioEl) {
        audioEl.pause();
        audioEl.removeAttribute('src');
        audioEl.load();
      }
    };
  }, []);

  const handleToggleMusic = () => {
    if (!musicSrc || !audioRef.current) {
      setIsPlaying((prev) => !prev);
      return;
    }
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const handleToggleEnvelope = () => {
    const next = !envelopeOpen;
    setEnvelopeOpen(next);
    if (next) {
      confetti({ particleCount: 70, spread: 65, origin: { y: 0.55 } });
    }
  };

  const handleToggleNote = (idx) => {
    setOpenNotes((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    const trimmed = replyText.trim();
    if (!trimmed) return;
    setReplyError('');
    setReplySending(true);
    try {
      if (!isPreview && !isDemo && shareSlug) {
        const headers = unlockToken ? { 'x-unlock-token': unlockToken } : {};
        await apiRequest(`/api/public/surprises/${encodeURIComponent(shareSlug)}/responses`, {
          method: 'POST',
          headers,
          body: { message: trimmed },
        });
      }
      setReplySent(true);
      setReplyText('');
    } catch (err) {
      setReplyError(err?.message || 'Could not send your note right now. Please try again.');
    } finally {
      setReplySending(false);
    }
  };

  // Italicize the receiver's name inside the display title if present
  const renderDisplayTitle = () => {
    if (
      resolvedReceiver &&
      resolvedReceiver !== 'You' &&
      displayTitle.toLowerCase().includes(resolvedReceiver.toLowerCase())
    ) {
      const idx = displayTitle.toLowerCase().indexOf(resolvedReceiver.toLowerCase());
      const before = displayTitle.slice(0, idx);
      const match = displayTitle.slice(idx, idx + resolvedReceiver.length);
      const after = displayTitle.slice(idx + resolvedReceiver.length);
      return (
        <>
          {before}
          <em className="italic font-normal">{match}</em>
          {after}
        </>
      );
    }
    return displayTitle;
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col bg-canvas text-charcoal font-sans antialiased selection:bg-stitchAccent/30">
      {musicSrc && (
        <audio
          ref={audioRef}
          src={musicSrc}
          loop
          preload="none"
          onEnded={() => setIsPlaying(false)}
        />
      )}

      {/* Minimal Ambient Top Bar */}
      <header className="sticky top-0 z-50 bg-canvas/95 backdrop-blur-sm border-b border-borderWarm">
        <div className="max-w-[1160px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 md:gap-2">
            <span className="md:hidden inline-flex">
              <KeepsakeLogoMark size={22} />
            </span>
            <span className="hidden md:inline-flex">
              <KeepsakeLogoMark size={24} />
            </span>
            <span className="text-[13px] font-medium text-mutedInk">
              <span className="md:hidden">For {resolvedReceiver}</span>
              <span className="hidden md:inline">A Keepsake for {resolvedReceiver}</span>
            </span>
          </div>

          <button
            type="button"
            onClick={handleToggleMusic}
            aria-pressed={isPlaying}
            className="inline-flex items-center gap-1.5 md:gap-2 rounded-full bg-white border border-borderWarm px-3 md:px-4 py-1 md:py-1.5 text-[12px] font-semibold text-charcoal hover:border-[#CCC5C0] transition-colors duration-150"
          >
            <span
              className={`w-1.5 h-1.5 md:w-2 md:h-2 rounded-full ${
                isPlaying ? 'bg-stitchAccent animate-pulse' : 'bg-[#CCC5C0]'
              }`}
            />
            <span className="md:hidden">{isPlaying ? 'Melody On' : 'Melody Off'}</span>
            <span className="hidden md:inline">
              {musicLabel}: {isPlaying ? 'Playing' : 'Paused'}
            </span>
            <Music size={14} className="text-mutedInk" aria-hidden="true" />
          </button>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero & Wax-Sealed Envelope Reveal */}
        <section className="max-w-[1160px] mx-auto px-5 md:px-8 pt-8 md:pt-12 pb-6 md:pb-8 flex flex-col items-center text-center gap-4 md:gap-6">
          <span
            role="status"
            className="inline-flex items-center rounded-full bg-stitchSecondary text-charcoal px-3.5 md:px-4 py-1 md:py-1.5 text-[12px] font-semibold uppercase tracking-[0.8px]"
          >
            FOR {resolvedReceiver.toUpperCase()}
            {shortDate ? ` • ${shortDate}` : ''}
          </span>

          <h1 className="font-serif text-[36px] leading-[42px] tracking-[-0.5px] md:text-[60px] md:leading-[68px] md:tracking-[-0.8px] font-medium text-charcoal text-balance max-w-3xl">
            {renderDisplayTitle()}
          </h1>

          <p className="text-[16px] leading-[24px] md:text-[18px] md:leading-[28px] text-mutedInk max-w-prose text-pretty">
            {displaySubtitle}
          </p>

          {/* Interactive Wax-Sealed Envelope */}
          <div className="w-full max-w-xl pt-1 md:pt-2">
            <button
              type="button"
              onClick={handleToggleEnvelope}
              aria-expanded={envelopeOpen}
              className="w-full rounded-2xl bg-white border border-borderWarm p-4 md:p-6 shadow-sm hover:border-[#CCC5C0] transition-colors duration-150 flex items-center justify-between gap-4 text-left"
            >
              <div className="flex items-center gap-2 md:gap-4">
                <div className="w-11 h-11 md:w-14 md:h-14 rounded-full bg-stitchAccentSoft border border-stitchAccent flex items-center justify-center shrink-0">
                  <span className="md:hidden inline-flex">
                    <WaxSealIcon size={22} />
                  </span>
                  <span className="hidden md:inline-flex">
                    <WaxSealIcon size={28} />
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-serif text-[20px] leading-[28px] font-medium text-charcoal">
                    {sealTitle}
                  </span>
                  <span className="text-[14px] leading-[20px] text-mutedInk">
                    {envelopeOpen
                      ? 'Wax seal opened • Tap to hide'
                      : 'Tap the wax seal to break it open'}
                  </span>
                </div>
              </div>
              <span className="inline-flex items-center rounded-full bg-stitchAccent text-charcoal px-3.5 md:px-4 py-1.5 md:py-2 text-[12px] md:text-[13px] font-medium shrink-0">
                {envelopeOpen ? 'Opened' : 'Unseal'}
              </span>
            </button>

            <AnimatePresence>
              {envelopeOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="mt-3 md:mt-4 rounded-2xl bg-surfaceLow border border-borderWarm p-4 md:p-6 text-left"
                >
                  <p className="font-serif italic text-[18px] leading-[28px] md:text-[20px] md:leading-[30px] text-charcoal text-pretty">
                    &ldquo;{sealMessage}&rdquo;
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* Polaroid Memory Scrapbook Grid */}
        {cleanPhotos.length > 0 && (
          <section className="max-w-[1160px] mx-auto px-5 md:px-8 py-6 md:py-8">
            <div className="flex items-end justify-between pb-4 md:pb-6">
              <div className="flex flex-col gap-1">
                <span className="hidden md:inline text-[12px] font-semibold uppercase tracking-[0.8px] text-mutedInk">
                  OUR FAVORITE FRAMES
                </span>
                <h2 className="font-serif text-[28px] leading-[34px] md:text-[36px] md:leading-[44px] font-medium text-charcoal">
                  Moments Worth Keeping
                </h2>
              </div>
              <span className="text-[12px] md:text-[14px] font-semibold md:font-normal text-mutedInk tabular-nums">
                {cleanPhotos.length} {cleanPhotos.length === 1 ? 'Polaroid' : 'Polaroids'}
              </span>
            </div>

            {/* Mobile Polaroid Stack */}
            <div className="flex flex-col gap-4 md:hidden">
              <figure
                onClick={() => setSelectedPhotoIdx(0)}
                className="bg-white p-3 pb-4 rounded-lg border border-borderWarm shadow-sm cursor-pointer"
              >
                <div className="h-56 overflow-hidden rounded-sm bg-surfaceLow">
                  <CroppedPhoto
                    src={cleanPhotos[0].src}
                    alt={cleanPhotos[0].caption || 'Memory'}
                    crop={cleanPhotos[0].crop}
                    className="w-full h-full object-cover"
                  />
                </div>
                {cleanPhotos[0].caption && (
                  <figcaption className="pt-2 flex items-center justify-between gap-2">
                    <span className="font-serif italic text-[16px] text-charcoal truncate">
                      {cleanPhotos[0].caption}
                    </span>
                    {cleanPhotos[0].date && (
                      <span className="text-[12px] font-semibold text-mutedInk tabular-nums shrink-0">
                        {cleanPhotos[0].date}
                      </span>
                    )}
                  </figcaption>
                )}
              </figure>

              {cleanPhotos.length > 1 && (
                <div className="grid grid-cols-2 gap-2.5">
                  {cleanPhotos.slice(1).map((p, idx) => (
                    <figure
                      key={p.id || idx + 1}
                      onClick={() => setSelectedPhotoIdx(idx + 1)}
                      className="bg-white p-2.5 pb-3.5 rounded-lg border border-borderWarm shadow-sm cursor-pointer"
                    >
                      <div className="h-32 overflow-hidden rounded-sm bg-surfaceLow">
                        <CroppedPhoto
                          src={p.src}
                          alt={p.caption || 'Memory'}
                          crop={p.crop}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {p.caption && (
                        <figcaption className="pt-1 font-serif italic text-[14px] text-charcoal truncate">
                          {p.caption}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              )}
            </div>

            {/* Desktop Asymmetric Polaroid Grid */}
            <div className="hidden md:grid grid-cols-12 gap-8 items-start">
              {/* Polaroid 1 (Large) */}
              <figure
                onClick={() => setSelectedPhotoIdx(0)}
                className={`${
                  cleanPhotos.length === 1 ? 'col-span-6 col-start-4' : 'col-span-5'
                } bg-white p-4 pb-6 rounded-lg border border-borderWarm shadow-sm -rotate-1 hover:rotate-0 transition-transform duration-300 cursor-pointer`}
              >
                <div className="h-80 overflow-hidden rounded-sm bg-surfaceLow">
                  <CroppedPhoto
                    src={cleanPhotos[0].src}
                    alt={cleanPhotos[0].caption || 'Memory'}
                    crop={cleanPhotos[0].crop}
                    className="w-full h-full object-cover"
                  />
                </div>
                <figcaption className="pt-4 flex items-center justify-between gap-2">
                  <span className="font-serif italic text-[18px] text-charcoal truncate">
                    {cleanPhotos[0].caption || 'A favorite frame'}
                  </span>
                  {cleanPhotos[0].date && (
                    <span className="text-[12px] font-semibold text-mutedInk tabular-nums shrink-0">
                      {cleanPhotos[0].date}
                    </span>
                  )}
                </figcaption>
              </figure>

              {/* Polaroids 2 & 3 Stack */}
              {cleanPhotos.length > 1 && (
                <div className="col-span-4 flex flex-col gap-8 pt-6">
                  {cleanPhotos.slice(1, 3).map((p, idx) => (
                    <figure
                      key={p.id || idx + 1}
                      onClick={() => setSelectedPhotoIdx(idx + 1)}
                      className={`bg-white p-3.5 pb-5 rounded-lg border border-borderWarm shadow-sm ${
                        idx === 0 ? 'rotate-1' : '-rotate-1'
                      } hover:rotate-0 transition-transform duration-300 cursor-pointer`}
                    >
                      <div className={`${idx === 0 ? 'h-52' : 'h-44'} overflow-hidden rounded-sm bg-surfaceLow`}>
                        <CroppedPhoto
                          src={p.src}
                          alt={p.caption || 'Memory'}
                          crop={p.crop}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <figcaption className="pt-2 flex items-center justify-between gap-2">
                        <span className="font-serif italic text-[16px] text-charcoal truncate">
                          {p.caption || 'Saved moment'}
                        </span>
                        {p.date && (
                          <span className="text-[12px] font-semibold text-mutedInk tabular-nums shrink-0">
                            {p.date}
                          </span>
                        )}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              )}

              {/* Polaroid 4 */}
              {cleanPhotos[3] && (
                <figure
                  onClick={() => setSelectedPhotoIdx(3)}
                  className="col-span-3 bg-white p-3.5 pb-5 rounded-lg border border-borderWarm shadow-sm rotate-2 hover:rotate-0 transition-transform duration-300 mt-8 cursor-pointer"
                >
                  <div className="h-64 overflow-hidden rounded-sm bg-surfaceLow">
                    <CroppedPhoto
                      src={cleanPhotos[3].src}
                      alt={cleanPhotos[3].caption || 'Memory'}
                      crop={cleanPhotos[3].crop}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <figcaption className="pt-2 flex items-center justify-between gap-2">
                    <span className="font-serif italic text-[16px] text-charcoal truncate">
                      {cleanPhotos[3].caption || 'Today'}
                    </span>
                    {cleanPhotos[3].date && (
                      <span className="text-[12px] font-semibold text-mutedInk tabular-nums shrink-0">
                        {cleanPhotos[3].date}
                      </span>
                    )}
                  </figcaption>
                </figure>
              )}
            </div>

            {/* Extra Polaroids if > 4 */}
            {cleanPhotos.length > 4 && (
              <div className="hidden md:grid grid-cols-3 gap-6 mt-8">
                {cleanPhotos.slice(4).map((p, idx) => (
                  <figure
                    key={p.id || idx + 4}
                    onClick={() => setSelectedPhotoIdx(idx + 4)}
                    className="bg-white p-3.5 pb-5 rounded-lg border border-borderWarm shadow-sm cursor-pointer hover:-translate-y-0.5 transition-transform"
                  >
                    <div className="h-52 overflow-hidden rounded-sm bg-surfaceLow">
                      <CroppedPhoto
                        src={p.src}
                        alt={p.caption || 'Memory'}
                        crop={p.crop}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    {p.caption && (
                      <figcaption className="pt-2 font-serif italic text-[16px] text-charcoal truncate">
                        {p.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            )}
          </section>
        )}

        {/* The Heartfelt Letter */}
        <section className="max-w-[820px] mx-auto px-5 md:px-8 py-6 md:py-12">
          <article className="rounded-2xl bg-white border border-borderWarm p-5 md:p-12 shadow-sm flex flex-col gap-4 md:gap-6">
            <div className="flex items-center justify-between border-b border-borderWarm pb-2 md:pb-4">
              <span className="text-[12px] font-semibold uppercase tracking-[0.8px] text-mutedInk">
                {letterSection?.heading || 'A LETTER FOR YOU'}
              </span>
              <span className="md:hidden rounded-full bg-stitchGold text-charcoal px-2.5 py-0.5 text-[12px] font-semibold uppercase tracking-[0.8px]">
                Keepsake
              </span>
              {displayDate && (
                <span className="hidden md:inline text-[12px] font-semibold text-mutedInk">
                  {displayDate}
                </span>
              )}
            </div>

            <h2 className="font-serif text-[24px] leading-[32px] md:text-[36px] md:leading-[44px] font-medium text-charcoal">
              Dear {resolvedReceiver},
            </h2>

            <div className="flex flex-col gap-4 text-[16px] leading-[26px] md:text-[18px] md:leading-[30px] text-charcoal text-pretty">
              {letterParagraphs.map((para, idx) => (
                <p key={idx} className="whitespace-pre-line">
                  {para}
                </p>
              ))}
            </div>

            <div className="pt-2 md:pt-4 flex items-center justify-between border-t border-borderWarm">
              <p className="font-serif italic text-[20px] leading-[28px] font-medium text-charcoal">
                With all my love, {resolvedSender}
              </p>
              <span className="hidden md:inline-flex rounded-full bg-stitchGold text-charcoal px-3.5 py-1 text-[12px] font-semibold uppercase tracking-[0.8px]">
                Keepsake
              </span>
            </div>
          </article>
        </section>

        {/* Open-When Mini Envelopes */}
        {envelopes.length > 0 && (
          <section className="max-w-[1160px] mx-auto px-5 md:px-8 py-6 md:py-8">
            <div className="flex flex-col md:items-center md:text-center gap-1 pb-4 md:pb-8">
              <span className="hidden md:inline text-[12px] font-semibold uppercase tracking-[0.8px] text-mutedInk">
                LITTLE SURPRISES
              </span>
              <h2 className="font-serif text-[28px] leading-[34px] md:text-[36px] md:leading-[44px] font-medium text-charcoal">
                {reasonsSection?.heading || `${envelopes.length === 3 ? 'Three' : envelopes.length} Envelopes for Later`}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 md:gap-6 items-stretch">
              {envelopes.map((env, idx) => {
                const isOpen = Boolean(openNotes[idx]);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleToggleNote(idx)}
                    aria-expanded={isOpen}
                    className={`h-full text-left rounded-2xl bg-white border border-borderWarm p-4 md:p-6 flex flex-col justify-between gap-2 md:gap-4 hover:border-[#CCC5C0] transition-colors duration-150 ${
                      idx === 2 ? 'hidden md:flex' : 'flex'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="md:hidden font-serif text-[20px] leading-[28px] font-medium text-charcoal">
                        {env.title}
                      </span>
                      <Mail size={20} className="text-charcoal md:w-6 md:h-6 shrink-0" aria-hidden="true" />
                      <span className="hidden md:inline text-[12px] font-semibold text-mutedInk">
                        {isOpen ? 'Opened' : 'Tap to open'}
                      </span>
                    </div>

                    <h3 className="hidden md:block font-serif text-[20px] leading-[28px] font-medium text-charcoal">
                      {env.title}
                    </h3>

                    {isOpen && (
                      <p className="text-[14px] leading-[20px] text-mutedInk text-pretty">
                        {env.note}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Leave a Thank You Note */}
        <section className="max-w-[720px] mx-auto px-5 md:px-8 py-6 md:py-12">
          <form
            onSubmit={handleSendReply}
            className="rounded-2xl bg-surfaceLow border border-borderWarm p-5 md:p-8 flex flex-col gap-3 md:gap-4 text-center"
          >
            <h2 className="font-serif text-[24px] leading-[32px] font-medium text-charcoal">
              Send a little note back to {resolvedSender}
            </h2>
            <p className="hidden md:block text-[14px] text-mutedInk">
              Your reply goes straight to {resolvedSender}&apos;s Keepsake inbox.
            </p>
            <textarea
              rows={3}
              value={replyText}
              onChange={(e) => {
                setReplyText(e.target.value);
                if (replyError) setReplyError('');
              }}
              placeholder="Write a quick thank-you or birthday thought..."
              className="rounded-xl border border-[#CCC5C0] bg-white px-3.5 py-2.5 md:px-4 md:py-3 text-[16px] text-charcoal placeholder:text-mutedInk/60 focus:outline-none focus:border-charcoal focus:ring-0"
            />

            {replyError && (
              <p className="text-[13px] text-red-700 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">
                {replyError}
              </p>
            )}

            <div className="flex items-center justify-center pt-1">
              <button
                type="submit"
                disabled={replySending || !replyText.trim()}
                className="w-full md:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-stitchAccent text-charcoal px-7 py-3 text-[15px] font-medium transition-transform duration-150 hover:-translate-y-0.5 disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {replySending ? 'Sending...' : `Send Note to ${resolvedSender}`}
              </button>
            </div>

            {replySent && (
              <p className="text-[14px] text-charcoal font-medium">
                Your note was sent to {resolvedSender}.
              </p>
            )}
          </form>
        </section>
      </main>

      {/* Subtle Keepsake Footer */}
      <footer className="border-t border-borderWarm bg-canvas px-5 py-6">
        <div className="max-w-[1160px] mx-auto md:px-3 flex flex-col md:flex-row items-center justify-between gap-2 text-center">
          <span className="text-[14px] text-mutedInk">
            Made with Keepsake
            {shareSlug ? (
              <span className="hidden md:inline"> • keepsake.gift/{shareSlug}</span>
            ) : null}
          </span>
          <Link
            to="/create"
            className="inline-flex items-center gap-1 text-[13px] font-medium text-charcoal hover:text-mutedInk transition-colors duration-150"
          >
            <span>Create a gift for someone</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </footer>

      {/* Photo Lightbox */}
      <AnimatePresence>
        {selectedPhotoIdx !== null && cleanPhotos[selectedPhotoIdx] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-4"
            onClick={() => setSelectedPhotoIdx(null)}
          >
            <button
              type="button"
              onClick={() => setSelectedPhotoIdx(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/10 text-white hover:bg-white/20"
              aria-label="Close"
            >
              <X size={20} />
            </button>
            {cleanPhotos.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedPhotoIdx(
                    (selectedPhotoIdx - 1 + cleanPhotos.length) % cleanPhotos.length
                  );
                }}
                className="absolute left-4 p-2 rounded-full bg-white/10 text-white hover:bg-white/20"
                aria-label="Previous"
              >
                <ChevronLeft size={22} />
              </button>
            )}
            <div
              className="max-w-2xl w-full text-center space-y-3"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={cleanPhotos[selectedPhotoIdx].src}
                alt={cleanPhotos[selectedPhotoIdx].caption || 'Photo'}
                className="max-h-[75vh] mx-auto rounded-xl object-contain"
              />
              {cleanPhotos[selectedPhotoIdx].caption && (
                <p className="font-serif italic text-base text-white/90">
                  {cleanPhotos[selectedPhotoIdx].caption}
                </p>
              )}
            </div>
            {cleanPhotos.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedPhotoIdx((selectedPhotoIdx + 1) % cleanPhotos.length);
                }}
                className="absolute right-4 p-2 rounded-full bg-white/10 text-white hover:bg-white/20"
                aria-label="Next"
              >
                <ChevronRight size={22} />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default RecipientGiftExperience;

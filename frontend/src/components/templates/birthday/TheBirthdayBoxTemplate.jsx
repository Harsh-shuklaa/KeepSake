import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Gift,
  Heart,
  Mail,
  Sparkles,
  CheckCircle2,
  PartyPopper,
  Coffee,
  Star,
  Smile,
  Flower2,
  Sun,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage, useStudioEdit } from '../../studio/StudioEditContext';
import { resolveBirthdayMoodboardSlots, PhotoLightbox } from './birthdayShared';
import { STITCH_BIRTHDAY_PHOTOS } from '../../../lib/stitchBirthdayPhotos';
import { VoiceMessageCard, VideoMessageCard } from './SignatureMediaBlock';

const DEFAULT_ENVELOPES = [
  {
    label: 'Open When You Smile',
    note: 'I hope you never lose that effortless glow that turns ordinary mornings into my favorite part of the day.',
  },
  {
    label: 'Open When You Miss Me',
    note: 'Close your eyes and think of our loudest laugh together—I am always cheering for you, no matter the distance.',
  },
  {
    label: 'Open On Your Next Adventure',
    note: 'Here is to bold new chapters, unplanned detours, and every dream you have worked so hard to chase.',
  },
];

const DEFAULT_QUIZ = [
  {
    q: 'What is my absolute favorite thing to do with you?',
    options: ['Late-night talks', 'Coffee dates', 'Spontaneous drives', 'All of the above'],
    answer: 3,
  },
  {
    q: 'What reminds me of you instantly?',
    options: ['Golden hour skies', 'Warm pastries', 'Our playlist', 'Everything cozy'],
    answer: 3,
  },
  {
    q: 'Which birthday vibe suits you best?',
    options: ['Quiet candlelight', 'Sparkling confetti', 'Flowers & letters', 'All three together'],
    answer: 3,
  },
  {
    q: 'What do I wish for you most this year?',
    options: ['Endless joy', 'Good health', 'Big adventures', 'Every single one'],
    answer: 3,
  },
  {
    q: 'How lucky am I to have you in my life?',
    options: ['Very lucky', 'Extremely lucky', 'Beyond lucky', 'Impossibly lucky'],
    answer: 3,
  },
];

const SPECIAL_CARDS = [
  { icon: Heart, title: 'Your Soft Heart', body: 'You care deeply, listen patiently, and make everyone feel truly safe around you.' },
  { icon: Smile, title: 'Your Laugh', body: 'It is contagious, bright, and has saved more rough days than you will ever know.' },
  { icon: Coffee, title: 'Little Rituals', body: 'From morning chats to shared playlists, you make small moments unforgettable.' },
  { icon: Star, title: 'Your Ambition', body: 'Watching you chase your goals with grace and determination inspires me daily.' },
  { icon: Flower2, title: 'Your Warmth', body: 'Every room feels calmer, gentler, and brighter the moment you walk in.' },
  { icon: Sun, title: 'Your Energy', body: 'Thank you for being pure sunshine in human form, today and always.' },
];

const TheBirthdayBoxTemplate = ({ content = {}, isPreview = false }) => {
  const studio = useStudioEdit();
  const canEditQuiz = Boolean(studio?.isEditable && studio?.updateField);

  const [boxOpened, setBoxOpened] = useState(isPreview);
  const [openEnvelopes, setOpenEnvelopes] = useState({});
  const [editingQuiz, setEditingQuiz] = useState(false);
  const [quizIdx, setQuizIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [quizDone, setQuizDone] = useState(false);
  const [score, setScore] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const quizQuestions =
    Array.isArray(content.quizQuestions) && content.quizQuestions.length > 0
      ? content.quizQuestions.map((item, idx) => ({
          q: item?.q || DEFAULT_QUIZ[idx % DEFAULT_QUIZ.length].q,
          options:
            Array.isArray(item?.options) && item.options.length === 4
              ? item.options
              : [...DEFAULT_QUIZ[idx % DEFAULT_QUIZ.length].options],
          answer:
            Number.isInteger(item?.answer) && item.answer >= 0 && item.answer < 4
              ? item.answer
              : 0,
        }))
      : DEFAULT_QUIZ;

  const updateQuizQuestion = (qIdx, patch) => {
    const next = quizQuestions.map((item, idx) =>
      idx === qIdx ? { ...item, ...patch } : item
    );
    studio?.updateField?.('quizQuestions', next);
  };

  const updateQuizOption = (qIdx, optIdx, val) => {
    const next = quizQuestions.map((item, idx) => {
      if (idx !== qIdx) return item;
      const opts = [...item.options];
      opts[optIdx] = val;
      return { ...item, options: opts };
    });
    studio?.updateField?.('quizQuestions', next);
  };

  const resetQuizPlay = () => {
    setQuizIdx(0);
    setSelectedOpt(null);
    setQuizDone(false);
    setScore(0);
  };

  const senderName = content.senderName || 'Rohan';
  const recipientName = content.recipientName || 'Ananya';
  const heading = content.heading || 'Something Special Is Waiting For You';
  const message =
    content.message ||
    'Happy Birthday! I wanted to wrap every favorite memory, secret note, and wish into one keepsake box you can open whenever you want a reminder of how loved you are.\n\nMay this new year bring you soft mornings, bold dreams, and endless reasons to smile.';
  const finalGreeting = content.finalGreeting || 'Happy Birthday, Forever Cherished.';

  const photos = resolveBirthdayMoodboardSlots(
    content.photos,
    15,
    isPreview,
    STITCH_BIRTHDAY_PHOTOS['birthday-box']
  );

  const previewBoxPhoto = STITCH_BIRTHDAY_PHOTOS['birthday-box'][0]?.src || photos[0]?.src;
  const chapterOnePhoto = STITCH_BIRTHDAY_PHOTOS['birthday-box'][1]?.src || photos[1]?.src;

  const fireConfetti = (count = 120) => {
    try {
      confetti({
        particleCount: count,
        spread: 90,
        origin: { y: 0.56 },
        colors: ['#865141', '#c98a78', '#fbb6a2', '#ffdbd1', '#2f685f'],
      });
    } catch {
      // ignore in non-DOM tests
    }
  };

  const handleOpenBox = () => {
    setBoxOpened(true);
    fireConfetti(140);
  };

  const toggleEnvelope = (idx) => {
    setOpenEnvelopes((prev) => ({ ...prev, [idx]: !prev[idx] }));
    fireConfetti(28);
  };

  const handleQuizChoice = (optIdx) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(optIdx);
    const current = quizQuestions[quizIdx] || quizQuestions[0];
    if (optIdx === current.answer) {
      setScore((s) => s + 1);
      fireConfetti(35);
    }
  };

  const nextQuestion = () => {
    if (quizIdx + 1 >= quizQuestions.length) {
      setQuizDone(true);
      fireConfetti(120);
    } else {
      setQuizIdx((i) => i + 1);
      setSelectedOpt(null);
    }
  };

  const letterParagraphs = message
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div
      className="min-h-full w-full text-[#211a16] antialiased selection:bg-[#ffdbd1] selection:text-[#351005]"
      style={{
        backgroundColor: '#fff8f6',
        fontFamily: "'DM Sans', system-ui, sans-serif",
      }}
    >
      <main className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-16 pb-24 space-y-16 sm:space-y-24">
        {/* 1. THE GIFT BOX OPENING — Exact Stitch 12-Col Stage */}
        <section>
          <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#f0dcd2] text-[#6e6058] text-[12px] font-medium mb-4">
              <Sparkles size={14} className="text-[#865141]" />
              <span>For {recipientName}</span>
            </div>
            <EditableText
              fieldKey="heading"
              label="Opening Headline"
              as="h1"
              className="text-[36px] leading-[42px] sm:text-[54px] sm:leading-[62px] tracking-[-0.02em] font-normal text-[#865141] mb-4"
              style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
            >
              {heading}
            </EditableText>
            <p className="text-[16px] sm:text-[18px] leading-[26px] text-[#524440]">
              Untie the silk ribbon to reveal your personalized birthday keepsake, handwritten notes, and cherished memories.
            </p>
          </div>

          <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
            {/* Main Interactive 3D Gift Box Stage */}
            <div className="lg:col-span-8 bg-[#fff1eb] rounded-2xl p-8 sm:p-12 border border-[#98d2c7]/55 shadow-[0_14px_40px_rgba(33,26,22,0.06)] relative overflow-hidden flex flex-col items-center justify-center min-h-[420px]">
              {/* 3D Gift Box Visual */}
              <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex flex-col items-center justify-center">
                {/* Lid with Silk Bow */}
                <motion.div
                  animate={boxOpened ? { y: -38, rotate: -10, opacity: 0.9 } : { y: 0, rotate: 0, opacity: 1 }}
                  transition={{ duration: 0.65, ease: 'easeOut' }}
                  className="w-60 sm:w-64 h-16 bg-[#c98a78] rounded-t-lg border-b-4 border-[#98d2c7] relative z-20 shadow-md flex items-center justify-center"
                >
                  <div className="absolute -top-6 flex items-center justify-center">
                    <div className="w-11 h-7 rounded-full border-4 border-[#f0dcd2] bg-[#f2dfd5] -rotate-12 shadow-sm" />
                    <div className="w-5 h-5 rounded-full bg-[#98d2c7] z-10 -mx-1.5 border border-[#6ca49a]/40" />
                    <div className="w-11 h-7 rounded-full border-4 border-[#f0dcd2] bg-[#f2dfd5] rotate-12 shadow-sm" />
                  </div>
                  <div className="w-9 h-full bg-[#f0dcd2]/90 border-x border-[#98d2c7]/50" />
                </motion.div>

                {/* Box Body */}
                <div className="w-56 sm:w-60 h-40 sm:h-44 bg-white rounded-b-lg border border-[#d7c2bd]/50 relative z-10 shadow-lg flex items-center justify-center overflow-hidden">
                  <div className="w-9 h-full bg-[#f0dcd2]/80 border-x border-[#98d2c7]/40" />
                  <div className="absolute inset-x-0 h-9 bg-[#f0dcd2]/60 border-y border-[#98d2c7]/40" />
                  <div
                    className="relative z-10 px-5 py-1.5 rounded-full bg-white/95 border border-[#98d2c7] text-[#865141] text-[22px] italic shadow-sm"
                    style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                  >
                    {recipientName}
                  </div>
                </div>
              </div>

              <div className="mt-6">
                {!boxOpened ? (
                  <button
                    type="button"
                    onClick={handleOpenBox}
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#c98a78] text-white text-[14px] font-medium hover:bg-[#865141] transition shadow-md"
                  >
                    <Gift size={18} />
                    <span>Open Your Gift</span>
                  </button>
                ) : (
                  <p className="inline-flex items-center gap-2 text-[13px] font-medium uppercase tracking-[0.14em] text-[#865141]">
                    <PartyPopper size={16} />
                    Unwrapped for {recipientName} by {senderName}
                  </p>
                )}
              </div>
            </div>

            {/* Opened Preview Card with Stitch Photo */}
            <div className="lg:col-span-4 bg-[#faebe4] rounded-2xl p-6 border border-[#d7c2bd]/50 flex flex-col justify-between gap-4 shadow-sm">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6a5b54]">
                    OPENED PREVIEW
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#b4eee3] text-[#00201c] text-[11px] font-medium">
                    Live State
                  </span>
                </div>
                <h2
                  className="text-[24px] leading-[30px] text-[#865141] mb-2"
                  style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                >
                  Ribbons &amp; Confetti
                </h2>
                <p className="text-[14px] leading-[22px] text-[#524440]">
                  When {recipientName} taps the box, the lid lifts with a cascade of blush silk ribbons and confetti.
                </p>
              </div>
              <div className="relative rounded-xl overflow-hidden h-48 border border-[#98d2c7]/50">
                <img
                  src={previewBoxPhoto}
                  alt="Opened luxury birthday gift box"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Gold Divider */}
        <div className="max-w-5xl mx-auto flex items-center gap-4">
          <div className="h-px flex-1 bg-[#98d2c7]/60" />
          <Heart size={18} className="text-[#6ca49a] fill-[#6ca49a]" />
          <div className="h-px flex-1 bg-[#98d2c7]/60" />
        </div>

        <AnimatePresence>
          {boxOpened && (
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-16 sm:space-y-24"
            >
              {/* 2. A SPECIAL BIRTHDAY — Exact Stitch Chapter One Card */}
              <section className="bg-[#fff1eb] rounded-2xl p-8 sm:p-14 border border-[#d7c2bd]/50 shadow-sm">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                  <div className="lg:col-span-7 space-y-5">
                    <span className="inline-block px-3.5 py-1 rounded-full bg-[#ffdbd1] text-[#351005] text-[12px] font-medium uppercase tracking-[0.08em]">
                      CHAPTER ONE
                    </span>
                    <h2
                      className="text-[36px] leading-[42px] sm:text-[54px] sm:leading-[60px] font-normal text-[#865141]"
                      style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                    >
                      Happy Birthday,{' '}
                      <EditableText fieldKey="recipientName" label="Recipient Name" as="span" className="italic">
                        {recipientName}
                      </EditableText>
                    </h2>
                    <p className="text-[16px] sm:text-[18px] leading-[28px] text-[#524440]">
                      Today celebrates the warmth, laughter, and quiet magic you bring into every room. This keepsake by{' '}
                      <EditableText fieldKey="senderName" label="Sender Name" as="span" className="font-medium text-[#211a16]">
                        {senderName}
                      </EditableText>{' '}
                      holds fifteen favorite snapshots, three sealed envelopes, a quiz, a voice note, and a video recorded just for you.
                    </p>
                    <div className="flex flex-wrap gap-2.5 pt-1">
                      <span className="px-4 py-1.5 rounded-full bg-[#f0dcd2] text-[#6e6058] text-[12px] font-medium">15 Polaroids</span>
                      <span className="px-4 py-1.5 rounded-full bg-[#f0dcd2] text-[#6e6058] text-[12px] font-medium">3 Secret Envelopes</span>
                      <span className="px-4 py-1.5 rounded-full bg-[#b4eee3] text-[#00201c] text-[12px] font-medium">Voice &amp; Video</span>
                    </div>
                  </div>
                  <div className="lg:col-span-5">
                    <div className="bg-white p-3.5 pb-8 rounded-xl shadow-lg sm:rotate-2 border border-[#d7c2bd]/40">
                      <img
                        src={chapterOnePhoto}
                        alt="Luxury birthday cake celebration"
                        className="w-full h-64 sm:h-72 object-cover rounded-lg"
                      />
                      <p
                        className="text-[20px] italic text-[#865141] text-center mt-4"
                        style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                      >
                        Here&apos;s to another year of light
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* 3. OUR MEMORY SCRAPBOOK (15-Photo Polaroid Grid) */}
              <section className="space-y-8">
                <div className="text-center">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6a5b54]">
                    15 Polaroid Slots
                  </span>
                  <h2
                    className="text-[32px] leading-[38px] sm:text-[42px] sm:leading-[48px] font-normal text-[#865141] mt-1"
                    style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                  >
                    Our Memory Scrapbook
                  </h2>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
                  {photos.slice(0, 15).map((photo, idx) => {
                    const caption = photo.caption || (photo.isSample ? `Memory #${idx + 1}` : '');
                    const tilt = idx % 3 === 0 ? '-rotate-1' : idx % 3 === 1 ? 'rotate-1' : '';
                    return (
                      <motion.figure
                        key={photo.id || idx}
                        initial={{ opacity: 0, y: 12 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.1 }}
                        onClick={() => !isPreview && setLightboxIdx(idx)}
                        className={`bg-white p-2 pb-4 border border-[#d7c2bd]/70 rounded-[3px] shadow-sm transition hover:rotate-0 hover:z-10 ${tilt} ${
                          isPreview ? '' : 'cursor-pointer'
                        }`}
                      >
                        <EditableImage photoIndex={idx} photo={photo} className="block w-full" label={`Photo ${idx + 1}`}>
                          <div className="aspect-[4/5] overflow-hidden bg-[#faebe4]">
                            <CroppedPhoto
                              src={photo.src}
                              crop={photo.crop}
                              alt={caption || `Memory ${idx + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </EditableImage>
                        <figcaption
                          className="mt-2 text-center text-[14px] italic text-[#524440] truncate"
                          style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                        >
                          {caption || `#${idx + 1}`}
                        </figcaption>
                      </motion.figure>
                    );
                  })}
                </div>
              </section>

              {/* 4. THREE SECRET ENVELOPES */}
              <section className="space-y-8">
                <div className="text-center">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6a5b54]">
                    Tap To Unseal
                  </span>
                  <h2
                    className="text-[32px] leading-[38px] sm:text-[42px] sm:leading-[48px] font-normal text-[#865141] mt-1"
                    style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                  >
                    Three Secret Envelopes
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {DEFAULT_ENVELOPES.map((env, idx) => {
                    const isOpen = Boolean(openEnvelopes[idx]);
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => toggleEnvelope(idx)}
                        className="text-left rounded-2xl border border-[#d7c2bd]/70 bg-[#fff1eb] p-6 transition hover:border-[#865141] space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.1em] text-[#865141]">
                            <Mail size={16} /> Envelope 0{idx + 1}
                          </span>
                          <span className="text-[11px] text-[#6a5b54]">
                            {isOpen ? 'Opened' : 'Tap'}
                          </span>
                        </div>
                        <h3
                          className="text-[22px] leading-[28px] text-[#211a16]"
                          style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                        >
                          {env.label}
                        </h3>
                        <AnimatePresence>
                          {isOpen && (
                            <motion.p
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="text-[14px] leading-[22px] text-[#524440] pt-2 border-t border-[#d7c2bd]/50"
                            >
                              {env.note}
                            </motion.p>
                          )}
                        </AnimatePresence>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 5. HOW WELL DO YOU KNOW ME? (Customizable 5-Question Quiz) */}
              <section className="max-w-2xl mx-auto bg-white border border-[#d7c2bd]/70 rounded-2xl p-6 sm:p-10 space-y-6 shadow-sm">
                <div className="text-center space-y-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6a5b54]">
                    Mini Game &bull; {quizQuestions.length} Questions
                  </span>
                  <h2
                    className="text-[30px] sm:text-[38px] leading-[42px] font-normal text-[#865141]"
                    style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                  >
                    How Well Do You Know Me?
                  </h2>
                  {canEditQuiz && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingQuiz((v) => !v);
                        resetQuizPlay();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#c98a78] bg-[#fff1eb] text-[#865141] px-4 py-1.5 text-[12px] font-medium hover:bg-[#ffdbd1] transition"
                    >
                      {editingQuiz ? 'Done Editing Quiz' : 'Customize Questions'}
                    </button>
                  )}
                </div>

                {editingQuiz && canEditQuiz ? (
                  <div className="space-y-5">
                    {quizQuestions.map((item, qIdx) => (
                      <div
                        key={qIdx}
                        className="rounded-xl border border-[#d7c2bd]/70 bg-[#fff8f6] p-4 space-y-3"
                      >
                        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#865141]">
                          Question {qIdx + 1}
                        </p>
                        <input
                          type="text"
                          value={item.q}
                          onChange={(e) => updateQuizQuestion(qIdx, { q: e.target.value })}
                          placeholder="Write your question..."
                          className="w-full rounded-lg border border-[#d7c2bd] bg-white px-3 py-2 text-[14px] text-[#211a16] focus:outline-none focus:border-[#865141]"
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {item.options.map((opt, optIdx) => {
                            const isAns = item.answer === optIdx;
                            return (
                              <div key={optIdx} className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => updateQuizQuestion(qIdx, { answer: optIdx })}
                                  title="Mark as correct answer"
                                  className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 text-[11px] font-bold transition ${
                                    isAns
                                      ? 'bg-[#2f685f] border-[#2f685f] text-white'
                                      : 'bg-white border-[#d7c2bd] text-[#6a5b54] hover:border-[#2f685f]'
                                  }`}
                                >
                                  {isAns ? '✓' : optIdx + 1}
                                </button>
                                <input
                                  type="text"
                                  value={opt}
                                  onChange={(e) => updateQuizOption(qIdx, optIdx, e.target.value)}
                                  placeholder={`Option ${optIdx + 1}`}
                                  className="flex-1 rounded-lg border border-[#d7c2bd] bg-white px-2.5 py-1.5 text-[13px] text-[#211a16] focus:outline-none focus:border-[#865141]"
                                />
                              </div>
                            );
                          })}
                        </div>
                        <p className="text-[11px] text-[#6a5b54]">
                          Click a number circle to mark the correct answer.
                        </p>
                      </div>
                    ))}
                  </div>
                ) : !quizDone ? (
                  <div className="space-y-4">
                    <p className="text-[12px] font-medium text-[#6a5b54] text-center">
                      Question {quizIdx + 1} of {quizQuestions.length}
                    </p>
                    <p
                      className="text-[22px] leading-[28px] text-center text-[#211a16]"
                      style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                    >
                      {quizQuestions[quizIdx]?.q}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      {(quizQuestions[quizIdx]?.options || []).map((opt, optIdx) => {
                        const isPicked = selectedOpt === optIdx;
                        const isCorrect =
                          selectedOpt !== null && optIdx === quizQuestions[quizIdx]?.answer;
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() => handleQuizChoice(optIdx)}
                            className={`px-4 py-3 rounded-xl border text-[14px] font-medium transition text-left ${
                              isCorrect
                                ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                                : isPicked
                                ? 'bg-[#ffdbd1]/60 border-[#865141] text-[#351005]'
                                : 'bg-[#fff8f6] border-[#d7c2bd] text-[#211a16] hover:border-[#865141]'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {selectedOpt !== null && (
                      <div className="text-center pt-2">
                        <button
                          type="button"
                          onClick={nextQuestion}
                          className="rounded-full bg-[#865141] text-white px-6 py-2.5 text-[14px] font-medium hover:bg-[#6a3a2c] transition"
                        >
                          {quizIdx + 1 >= quizQuestions.length ? 'See Result' : 'Next Question'}
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center space-y-3 py-4">
                    <CheckCircle2 size={34} className="text-[#2f685f] mx-auto" />
                    <p
                      className="text-[26px] text-[#211a16]"
                      style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                    >
                      You scored {score} / {quizQuestions.length}!
                    </p>
                    <p className="text-[14px] text-[#524440]">
                      You really know my heart inside out, {recipientName}.
                    </p>
                    <button
                      type="button"
                      onClick={resetQuizPlay}
                      className="text-[12px] font-semibold text-[#865141] underline underline-offset-4"
                    >
                      Play again
                    </button>
                  </div>
                )}
              </section>

              {/* 6. WHY YOU ARE SPECIAL */}
              <section className="space-y-8">
                <div className="text-center">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6a5b54]">
                    Six Keepsake Cards
                  </span>
                  <h2
                    className="text-[32px] leading-[38px] sm:text-[42px] sm:leading-[48px] font-normal text-[#865141] mt-1"
                    style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                  >
                    Why You Are Special
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {SPECIAL_CARDS.map((c, idx) => {
                    const Icon = c.icon;
                    return (
                      <div key={idx} className="bg-[#fff1eb] border border-[#d7c2bd]/60 rounded-2xl p-6 space-y-2">
                        <Icon size={20} className="text-[#865141]" />
                        <h3 className="text-[22px] text-[#211a16]" style={{ fontFamily: "'EB Garamond', Georgia, serif" }}>
                          {c.title}
                        </h3>
                        <p className="text-[14px] leading-[22px] text-[#524440]">{c.body}</p>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* 7 & 8. VOICE & VIDEO MESSAGES */}
              <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <VoiceMessageCard
                  url={content.voiceUrl || ''}
                  fieldKey="voiceUrl"
                  title="My Voice Message"
                  subtitle="A little audio note recorded just for you."
                  accentColor="#865141"
                  surfaceColor="#fff1eb"
                  borderColor="#d7c2bd"
                  textColor="#211a16"
                  isPreview={isPreview}
                />
                <VideoMessageCard
                  url={content.videoUrl || ''}
                  fieldKey="videoUrl"
                  title="A Video Surprise"
                  subtitle="Play this special birthday video message."
                  accentColor="#865141"
                  surfaceColor="#fff1eb"
                  borderColor="#d7c2bd"
                  textColor="#211a16"
                  isPreview={isPreview}
                />
              </section>

              {/* 9. FINAL BIRTHDAY LETTER & REVEAL */}
              <section className="max-w-3xl mx-auto bg-white border border-[#d7c2bd]/70 rounded-2xl p-8 sm:p-14 space-y-6 text-center shadow-sm">
                <Heart size={28} className="text-[#865141] fill-[#fbb6a2] mx-auto" />
                <h2
                  className="text-[32px] sm:text-[44px] leading-[48px] font-normal text-[#865141]"
                  style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                >
                  A Birthday Letter For You
                </h2>
                <EditableText
                  fieldKey="message"
                  label="Birthday Letter"
                  as="div"
                  multiline
                  className="text-[16px] sm:text-[18px] leading-[30px] text-[#524440] space-y-4 text-left"
                >
                  {letterParagraphs.map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
                </EditableText>
                <div className="pt-4 border-t border-[#d7c2bd]/40 space-y-4">
                  <EditableText
                    fieldKey="finalGreeting"
                    label="Final Greeting"
                    as="p"
                    className="text-[28px] italic text-[#865141]"
                    style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                  >
                    {finalGreeting}
                  </EditableText>
                  <button
                    type="button"
                    onClick={() => fireConfetti(150)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#865141] text-white px-7 py-3 text-[14px] font-medium hover:bg-[#6a3a2c] transition"
                  >
                    <PartyPopper size={16} />
                    Celebrate Again
                  </button>
                </div>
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

export default TheBirthdayBoxTemplate;

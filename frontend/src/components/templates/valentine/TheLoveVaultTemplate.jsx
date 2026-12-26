import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Unlock, KeyRound, MailOpen, Mail, Sparkles, CheckCircle2, Gift } from 'lucide-react';
import { EditableText, EditableImage, useStudioEdit } from '../../studio/StudioEditContext';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { VoiceMessageCard, VideoMessageCard } from '../birthday/SignatureMediaBlock';

const DEFAULT_VAULT_PHOTOS = [
  { url: '/valentine-stitch/midnight_hero.jpg', caption: 'The night the city belonged to us' },
  { url: '/valentine-stitch/midnight_1.jpg', caption: 'A champagne toast after midnight' },
  { url: '/valentine-stitch/midnight_2.jpg', caption: 'Slow dancing in dim amber light' },
  { url: '/valentine-stitch/midnight_3.jpg', caption: 'Deep crimson roses saved forever' },
  { url: '/valentine-stitch/midnight_4.jpg', caption: 'Warm streetlamps in the rain' },
  { url: '/valentine-stitch/midnight_5.jpg', caption: 'Your hand always steady in mine' },
  { url: '/valentine-stitch/midnight_6.jpg', caption: 'City lights fading behind us' },
  { url: '/valentine-stitch/love_letter_6.jpg', caption: 'Candlelight & whispered secrets' },
  { url: '/valentine-stitch/love_letter_3.jpg', caption: 'A folded note kept locked away' },
  { url: '/valentine-stitch/love_letter_2.jpg', caption: 'Golden hour shadows together' },
  { url: '/valentine-stitch/world_4.jpg', caption: 'Fairy lights inside our home' },
  { url: '/valentine-stitch/world_5.jpg', caption: 'Quiet tides at dusk' },
  { url: '/valentine-stitch/love_letter_1.jpg', caption: 'Morning rituals after late talks' },
  { url: '/valentine-stitch/love_letter_4.jpg', caption: 'Unfiltered laughter caught on film' },
  { url: '/valentine-stitch/love_letter_5.jpg', caption: 'Pages bookmarked for us' },
];

const DEFAULT_ENVELOPES = [
  { label: 'Secret Note I', title: 'Open When You Doubt Yourself', body: 'Look at yourself through my eyes for one second—you are braver, kinder, and more extraordinary than you know.' },
  { label: 'Secret Note II', title: 'Open On A Quiet Night', body: 'No matter how far apart we are tonight, my favourite place in the world will always be beside you.' },
  { label: 'Secret Note III', title: 'Open For A Promise', body: 'I promise to keep choosing you in the small moments, the hard seasons, and every loud celebration ahead.' },
];

const DEFAULT_QUIZ = [
  { q: 'Where did we share our longest late-night conversation?', options: ['A quiet café', 'On the balcony', 'Over a phone call', 'All of these'], answer: 3 },
  { q: 'What is my absolute favourite sound?', options: ['Rain on glass', 'Your laugh', 'Our playlist', 'Morning waves'], answer: 1 },
  { q: 'What makes an ordinary day feel like gold?', options: ['Long drives', 'Coffee together', 'Your random texts', 'All of the above'], answer: 3 },
  { q: 'Which detail about you won my heart first?', options: ['Your kindness', 'Your smile', 'How you listen', 'Everything at once'], answer: 3 },
  { q: 'How long am I planning to keep loving you?', options: ['This year', 'Forever', 'Every lifetime', 'Both B & C'], answer: 3 },
];

const getPhotoEntry = (photos, index) => {
  const raw = Array.isArray(photos) ? photos[index] : null;
  if (!raw) return null;
  if (typeof raw === 'string') return raw ? { url: raw, caption: '', crop: null } : null;
  const url = raw.url || raw.src || '';
  return url ? { url, caption: raw.caption || '', crop: raw.crop || null } : null;
};

const FONT_DISPLAY = { fontFamily: '"Cormorant Garamond", Georgia, serif' };
const FONT_BODY = { fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif' };
const FONT_MONO = { fontFamily: '"JetBrains Mono", ui-monospace, monospace' };

const TheLoveVaultTemplate = ({ surprise = {}, isPreview = false }) => {
  const studio = useStudioEdit();
  const isEditable = Boolean(studio?.isEditable);
  const canEditQuiz = Boolean(isEditable && studio?.updateField);
  const showDemoFallback = isPreview && !isEditable;

  const [vaultOpen, setVaultOpen] = useState(isEditable);
  const [openEnv, setOpenEnv] = useState({});
  const [editingQuiz, setEditingQuiz] = useState(false);
  const [quizIdx, setQuizIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [score, setScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);
  const [treasureOpen, setTreasureOpen] = useState(false);

  const cfg = surprise?.config || {};
  const tc = cfg.templateContent || {};
  const photos = Array.isArray(surprise?.photos) ? surprise.photos : [];

  const recipientName = tc.recipientName || surprise?.receiverName || (showDemoFallback ? 'Rhea Kapoor' : 'Recipient Name');
  const senderName = tc.senderName || surprise?.senderName || (showDemoFallback ? 'Dev' : 'Your Name');
  const heading = tc.heading || surprise?.title || 'The Love Vault';
  const entrySubtitle = tc.entrySubtitle || 'A private dark-burgundy archive sealed with gold, holding every memory I treasure most.';
  const letterSalutation = tc.letterSalutation || `Dearest ${recipientName.split(' ')[0] || 'love'},`;
  const letterContent =
    tc.letterContent ||
    'Every vault protects what cannot be replaced. Inside these pages are the moments, laughs, and promises that mean more to me than anything else in the world.\n\nThank you for being my safest secret and my brightest truth.';
  const finalTreasure =
    tc.finalSurprise || '“A weekend getaway just for the two of us is already booked — pack for Friday evening.”';

  const quizQuestions =
    Array.isArray(tc.quizQuestions) && tc.quizQuestions.length > 0
      ? tc.quizQuestions.map((item, idx) => ({
          q: item?.q || DEFAULT_QUIZ[idx % DEFAULT_QUIZ.length].q,
          options: Array.isArray(item?.options) && item.options.length === 4 ? item.options : [...DEFAULT_QUIZ[idx % DEFAULT_QUIZ.length].options],
          answer: Number.isInteger(item?.answer) && item.answer >= 0 && item.answer < 4 ? item.answer : 0,
        }))
      : DEFAULT_QUIZ;

  const updateQuizQuestion = (idx, patch) => {
    const next = quizQuestions.map((q, i) => (i === idx ? { ...q, ...patch } : q));
    studio?.updateField?.('quizQuestions', next);
  };

  const updateQuizOption = (qIdx, optIdx, val) => {
    const next = quizQuestions.map((q, i) => {
      if (i !== qIdx) return q;
      const opts = [...q.options];
      opts[optIdx] = val;
      return { ...q, options: opts };
    });
    studio?.updateField?.('quizQuestions', next);
  };

  const currentQ = quizQuestions[quizIdx];

  const handleAnswer = (optIdx) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(optIdx);
    if (optIdx === currentQ.answer) setScore((s) => s + 1);
    setTimeout(() => {
      if (quizIdx + 1 < quizQuestions.length) {
        setQuizIdx((i) => i + 1);
        setSelectedOpt(null);
      } else {
        setQuizDone(true);
      }
    }, 650);
  };

  return (
    <div
      className="min-h-screen w-full flex flex-col overflow-x-hidden antialiased"
      style={{ backgroundColor: '#151214', color: '#E8E0E3', ...FONT_BODY }}
    >
      {/* Masthead */}
      <header
        className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-4 sm:py-6 flex items-center justify-between border-b"
        style={{ borderColor: 'rgba(231, 193, 133, 0.28)' }}
      >
        <span className="text-[11px] uppercase tracking-[0.22em]" style={{ ...FONT_MONO, color: '#E7C185' }}>
          KEEPSAKE · VAULT 099
        </span>
        <span
          className="px-3 py-1 rounded-full border text-[11px] uppercase tracking-[0.14em]"
          style={{ ...FONT_MONO, borderColor: 'rgba(231, 193, 133, 0.4)', color: '#FFB2BB', backgroundColor: 'rgba(94, 18, 36, 0.45)' }}
        >
          {isEditable ? 'EDITING LIVE' : 'SIGNATURE · ₹99'}
        </span>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-16 flex flex-col gap-16 sm:gap-24">
        {/* 1 & 2. Secret Entry + Interactive Vault Door Opening */}
        <section
          className="rounded-[10px] border p-7 sm:p-14 text-center flex flex-col items-center gap-6 relative overflow-hidden"
          style={{
            background: 'radial-gradient(circle at top, rgba(94,18,36,0.55) 0%, #100D0F 72%)',
            borderColor: 'rgba(231, 193, 133, 0.4)',
          }}
        >
          <span className="text-[11px] uppercase tracking-[0.24em]" style={{ ...FONT_MONO, color: '#E7C185' }}>
            Private Vault · Reserved For
          </span>
          <EditableText
            fieldKey="recipientName"
            label="Recipient Name"
            as="p"
            className="text-[24px] sm:text-[32px] italic font-medium"
            style={{ ...FONT_DISPLAY, color: '#FFB2BB' }}
          >
            {recipientName}
          </EditableText>
          <EditableText
            fieldKey="heading"
            label="Vault Heading"
            as="h1"
            className="text-[42px] sm:text-[72px] leading-[46px] sm:leading-[76px] font-semibold tracking-[-0.01em]"
            style={{ ...FONT_DISPLAY, color: '#E8E0E3' }}
          >
            {heading}
          </EditableText>
          <EditableText
            fieldKey="entrySubtitle"
            label="Opening Subtitle"
            as="p"
            multiline
            className="text-[14px] sm:text-[16px] max-w-xl opacity-85"
            style={{ color: '#E8E0E3' }}
          >
            {entrySubtitle}
          </EditableText>

          {/* Animated Vault Wheel Door */}
          <div className="pt-2 flex flex-col items-center gap-4">
            <motion.button
              type="button"
              onClick={() => setVaultOpen((v) => !v)}
              whileTap={{ scale: 0.96 }}
              className="w-28 h-28 sm:w-32 sm:h-32 rounded-full border-4 flex flex-col items-center justify-center gap-1 shadow-[0_0_45px_rgba(231,193,133,0.22)] transition"
              style={{
                borderColor: '#E7C185',
                backgroundColor: vaultOpen ? '#5E1224' : '#1B1518',
                color: '#E7C185',
              }}
            >
              <motion.div
                animate={{ rotate: vaultOpen ? 180 : 0 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              >
                {vaultOpen ? <Unlock size={28} /> : <Lock size={28} />}
              </motion.div>
              <span className="text-[10px] uppercase tracking-[0.18em]" style={FONT_MONO}>
                {vaultOpen ? 'Unlocked' : 'Unlock'}
              </span>
            </motion.button>
            <p className="text-[12px]" style={{ ...FONT_MONO, color: '#E7C185' }}>
              {vaultOpen ? 'Vault unlocked — explore every chamber below' : 'Tap the golden seal to open your vault'}
            </p>
          </div>
        </section>

        <AnimatePresence initial={false}>
          {(vaultOpen || isEditable) && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col gap-16 sm:gap-24"
            >
              {/* 3. 15-Photo Our Memories Archive */}
              <section className="flex flex-col gap-6 sm:gap-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b pb-3 gap-2" style={{ borderColor: 'rgba(231, 193, 133, 0.28)' }}>
                  <div>
                    <span className="text-[11px] uppercase tracking-[0.2em]" style={{ ...FONT_MONO, color: '#E7C185' }}>
                      Chamber I · Our Memories
                    </span>
                    <h2 className="text-[32px] sm:text-[44px] font-semibold" style={FONT_DISPLAY}>
                      Fifteen Kept Moments
                    </h2>
                  </div>
                  <span className="text-[11px] uppercase tracking-[0.16em]" style={{ ...FONT_MONO, color: '#FFB2BB' }}>
                    VAULT 01 — VAULT 15
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 items-stretch">
                  {DEFAULT_VAULT_PHOTOS.map((fallback, idx) => {
                    const userPhoto = getPhotoEntry(photos, idx);
                    const slotLabel = `VAULT ${String(idx + 1).padStart(2, '0')}`;
                    const captionKey = `caption${idx + 1}`;
                    const displayUrl = userPhoto?.url || (showDemoFallback ? fallback.url : '');
                    if (!isEditable && !isPreview && !displayUrl) return null;
                    const rawCaption = tc[captionKey] || userPhoto?.caption || (showDemoFallback ? fallback.caption : '');
                    const captionText = rawCaption || (isEditable ? `Caption for ${slotLabel}` : '');

                    return (
                      <article
                        key={`vault-slot-${idx}`}
                        className="rounded-[6px] border p-2 flex flex-col justify-between gap-2"
                        style={{ backgroundColor: '#100D0F', borderColor: 'rgba(231, 193, 133, 0.25)' }}
                      >
                        <EditableImage
                          index={idx}
                          label={slotLabel}
                          className="aspect-[3/4] w-full overflow-hidden rounded-[3px]"
                        >
                          {displayUrl ? (
                            <CroppedPhoto src={displayUrl} crop={userPhoto?.crop} alt={captionText || slotLabel} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center gap-1 border border-dashed p-2 text-center" style={{ backgroundColor: '#1B1518', borderColor: 'rgba(231,193,133,0.35)' }}>
                              <span className="material-symbols-outlined text-[22px]" style={{ color: '#E7C185' }}>add_photo_alternate</span>
                              <span className="text-[9px] uppercase" style={{ ...FONT_MONO, color: '#E7C185' }}>{slotLabel}</span>
                            </div>
                          )}
                        </EditableImage>
                        {(captionText || isEditable) && (
                          <EditableText
                            fieldKey={captionKey}
                            label={`${slotLabel} Caption`}
                            as="p"
                            className="text-[11.5px] leading-[16px] px-0.5"
                            style={{ color: '#D8CDD0' }}
                          >
                            {captionText}
                          </EditableText>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>

              {/* 4. Three Clickable Secret Envelopes */}
              <section className="flex flex-col gap-6">
                <div className="text-center">
                  <span className="text-[11px] uppercase tracking-[0.22em]" style={{ ...FONT_MONO, color: '#E7C185' }}>
                    Chamber II · Sealed Letters
                  </span>
                  <h2 className="text-[32px] sm:text-[44px] font-semibold" style={FONT_DISPLAY}>
                    Three Secret Envelopes
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {DEFAULT_ENVELOPES.map((env, idx) => {
                    const n = idx + 1;
                    const isOpen = Boolean(openEnv[idx]) || isEditable;
                    return (
                      <article
                        key={`vault-env-${n}`}
                        className="rounded-[8px] border p-6 flex flex-col gap-4"
                        style={{
                          backgroundColor: isOpen ? '#24141A' : '#100D0F',
                          borderColor: isOpen ? '#E7C185' : 'rgba(231,193,133,0.3)',
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] uppercase tracking-[0.18em]" style={{ ...FONT_MONO, color: '#E7C185' }}>
                            {env.label}
                          </span>
                          <button
                            type="button"
                            onClick={() => setOpenEnv((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                            className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.12em] px-2.5 py-1 rounded-full border"
                            style={{ ...FONT_MONO, borderColor: '#E7C185', color: '#E7C185' }}
                          >
                            {isOpen ? <MailOpen size={12} /> : <Mail size={12} />}
                            {isOpen ? 'Close' : 'Open'}
                          </button>
                        </div>

                        <EditableText
                          fieldKey={`env${n}Title`}
                          label={`Envelope ${n} Title`}
                          as="h3"
                          className="text-[22px] font-semibold"
                          style={{ ...FONT_DISPLAY, color: '#FFB2BB' }}
                        >
                          {tc[`env${n}Title`] || env.title}
                        </EditableText>

                        {isOpen ? (
                          <EditableText
                            fieldKey={`env${n}Body`}
                            label={`Envelope ${n} Secret Message`}
                            as="p"
                            multiline
                            className="text-[14px] leading-[22px]"
                            style={{ color: '#E8E0E3' }}
                          >
                            {tc[`env${n}Body`] || env.body}
                          </EditableText>
                        ) : (
                          <p className="text-[12px] italic opacity-60">Tap “Open” to break the seal.</p>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>

              {/* 5. Personalized 5-Question Love Quiz */}
              <section
                className="rounded-[10px] border p-6 sm:p-10 flex flex-col gap-6"
                style={{ backgroundColor: '#100D0F', borderColor: 'rgba(231, 193, 133, 0.35)' }}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] uppercase tracking-[0.2em]" style={{ ...FONT_MONO, color: '#E7C185' }}>
                      Chamber III · Trivia
                    </span>
                    <h2 className="text-[30px] sm:text-[40px] font-semibold" style={FONT_DISPLAY}>
                      How Well Do You Know Us?
                    </h2>
                  </div>
                  {canEditQuiz && (
                    <button
                      type="button"
                      onClick={() => setEditingQuiz((e) => !e)}
                      className="px-4 py-1.5 rounded-full text-[11px] uppercase tracking-[0.14em] border"
                      style={{ ...FONT_MONO, borderColor: '#E7C185', color: '#E7C185' }}
                    >
                      {editingQuiz ? 'Preview Quiz' : 'Edit Questions'}
                    </button>
                  )}
                </div>

                {editingQuiz && canEditQuiz ? (
                  <div className="space-y-4">
                    {quizQuestions.map((item, qIdx) => (
                      <div key={qIdx} className="p-4 rounded-lg border space-y-2" style={{ borderColor: 'rgba(231,193,133,0.25)', backgroundColor: '#191417' }}>
                        <input
                          type="text"
                          value={item.q}
                          onChange={(e) => updateQuizQuestion(qIdx, { q: e.target.value })}
                          className="w-full px-3 py-2 rounded bg-[#100D0F] border border-[#E7C185]/30 text-sm text-[#E8E0E3]"
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {item.options.map((opt, optIdx) => (
                            <div key={optIdx} className="flex items-center gap-2">
                              <input
                                type="radio"
                                name={`vault-ans-${qIdx}`}
                                checked={item.answer === optIdx}
                                onChange={() => updateQuizQuestion(qIdx, { answer: optIdx })}
                              />
                              <input
                                type="text"
                                value={opt}
                                onChange={(e) => updateQuizOption(qIdx, optIdx, e.target.value)}
                                className="flex-1 px-2.5 py-1.5 rounded bg-[#100D0F] border border-[#E7C185]/25 text-xs text-[#E8E0E3]"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : quizDone ? (
                  <div className="text-center py-6 space-y-3">
                    <CheckCircle2 size={36} className="mx-auto" style={{ color: '#E7C185' }} />
                    <p className="text-[28px] font-semibold" style={FONT_DISPLAY}>
                      You scored {score} / {quizQuestions.length}
                    </p>
                    <button
                      type="button"
                      onClick={() => { setQuizIdx(0); setSelectedOpt(null); setScore(0); setQuizDone(false); }}
                      className="px-5 py-2 rounded-full text-[11px] uppercase tracking-[0.16em]"
                      style={{ ...FONT_MONO, backgroundColor: '#E7C185', color: '#151214' }}
                    >
                      Play Again
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-[11px] uppercase tracking-[0.18em]" style={{ ...FONT_MONO, color: '#FFB2BB' }}>
                      Question {quizIdx + 1} of {quizQuestions.length}
                    </p>
                    <p className="text-[22px] sm:text-[26px]" style={FONT_DISPLAY}>
                      {currentQ.q}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {currentQ.options.map((opt, optIdx) => {
                        const isPicked = selectedOpt === optIdx;
                        const isCorrect = optIdx === currentQ.answer;
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() => handleAnswer(optIdx)}
                            className="p-3.5 rounded-lg border text-left text-[14px] transition"
                            style={{
                              borderColor: isPicked ? (isCorrect ? '#E7C185' : '#FFB2BB') : 'rgba(231,193,133,0.28)',
                              backgroundColor: isPicked ? (isCorrect ? 'rgba(231,193,133,0.2)' : 'rgba(94,18,36,0.55)') : '#191417',
                              color: '#E8E0E3',
                            }}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </section>

              {/* 6 & 7. Voice Message & Video Message Players (₹99 Signature) */}
              <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <VoiceMessageCard
                  url={tc.voiceUrl || ''}
                  fieldKey="voiceUrl"
                  title="A Voice From The Vault"
                  subtitle="Record or upload a personal voice message (up to 10 MB)."
                  accentColor="#5E1224"
                  surfaceColor="#100D0F"
                  borderColor="rgba(231, 193, 133, 0.35)"
                  textColor="#E8E0E3"
                  isPreview={isPreview}
                />
                <VideoMessageCard
                  url={tc.videoUrl || ''}
                  fieldKey="videoUrl"
                  title="Cinematic Video Message"
                  subtitle="Upload a private video dedication (up to 30 MB)."
                  accentColor="#5E1224"
                  surfaceColor="#100D0F"
                  borderColor="rgba(231, 193, 133, 0.35)"
                  textColor="#E8E0E3"
                  isPreview={isPreview}
                />
              </section>

              {/* 8. Editable Love Letter */}
              <section
                className="rounded-[10px] border p-6 sm:p-12 max-w-3xl mx-auto w-full flex flex-col gap-5"
                style={{ backgroundColor: '#1E1418', borderColor: 'rgba(231, 193, 133, 0.45)' }}
              >
                <span className="text-[11px] uppercase tracking-[0.2em]" style={{ ...FONT_MONO, color: '#E7C185' }}>
                  Chamber IV · The Letter
                </span>
                <EditableText
                  fieldKey="letterSalutation"
                  label="Letter Salutation"
                  as="h2"
                  className="text-[30px] sm:text-[38px] italic"
                  style={{ ...FONT_DISPLAY, color: '#FFB2BB' }}
                >
                  {letterSalutation}
                </EditableText>
                <EditableText
                  fieldKey="letterContent"
                  label="Love Letter"
                  as="p"
                  multiline
                  className="text-[15px] leading-[28px] whitespace-pre-line"
                  style={{ color: '#E8E0E3' }}
                >
                  {letterContent}
                </EditableText>
                <EditableText
                  fieldKey="senderName"
                  label="Signature"
                  as="span"
                  className="text-[26px] italic self-end"
                  style={{ ...FONT_DISPLAY, color: '#E7C185' }}
                >
                  — Always yours, {senderName}
                </EditableText>
              </section>

              {/* 9. Final Treasure Reveal */}
              <section
                className="rounded-[10px] border p-8 sm:p-14 text-center flex flex-col items-center gap-5"
                style={{
                  background: 'linear-gradient(135deg, #5E1224 0%, #151214 100%)',
                  borderColor: '#E7C185',
                }}
              >
                <KeyRound size={26} style={{ color: '#E7C185' }} />
                <h2 className="text-[34px] sm:text-[48px] font-semibold" style={FONT_DISPLAY}>
                  The Final Treasure
                </h2>
                <button
                  type="button"
                  onClick={() => setTreasureOpen((t) => !t)}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-[12px] uppercase tracking-[0.18em] font-medium shadow-lg"
                  style={{ ...FONT_MONO, backgroundColor: '#E7C185', color: '#151214' }}
                >
                  <Gift size={15} />
                  {treasureOpen ? 'Hide Treasure' : 'Reveal Treasure'}
                </button>
                {(treasureOpen || isEditable) && (
                  <div className="max-w-xl pt-2 flex flex-col gap-2">
                    <EditableText
                      fieldKey="finalSurprise"
                      label="Final Treasure Message"
                      as="p"
                      multiline
                      className="text-[20px] sm:text-[26px] italic"
                      style={{ ...FONT_DISPLAY, color: '#FFB2BB' }}
                    >
                      {finalTreasure}
                    </EditableText>
                    <span className="inline-flex items-center justify-center gap-1.5 text-[11px] uppercase tracking-[0.2em]" style={{ ...FONT_MONO, color: '#E7C185' }}>
                      <Sparkles size={12} /> HAPPY VALENTINE&apos;S DAY
                    </span>
                  </div>
                )}
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer
        className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-5 border-t flex flex-col sm:flex-row items-center justify-between gap-2 text-center"
        style={{ borderColor: 'rgba(231, 193, 133, 0.25)' }}
      >
        <span className="text-[11px] uppercase tracking-[0.18em]" style={{ ...FONT_MONO, color: '#E7C185' }}>
          KEEPSAKE · THE LOVE VAULT
        </span>
        <span className="text-[11px] uppercase tracking-[0.18em]" style={{ ...FONT_MONO, color: '#FFB2BB' }}>
          SIGNATURE EDITION
        </span>
      </footer>
    </div>
  );
};

export default TheLoveVaultTemplate;

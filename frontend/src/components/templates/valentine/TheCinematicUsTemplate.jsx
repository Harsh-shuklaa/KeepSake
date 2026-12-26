import React, { useState } from 'react';
import { Film, CheckCircle2, Clapperboard, Sparkles } from 'lucide-react';
import { EditableText, EditableImage, useStudioEdit } from '../../studio/StudioEditContext';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { VoiceMessageCard, VideoMessageCard } from '../birthday/SignatureMediaBlock';

const DEFAULT_REEL_PHOTOS = [
  { url: '/valentine-stitch/midnight_hero.jpg', caption: 'Opening shot · candlelight' },
  { url: '/valentine-stitch/midnight_1.jpg', caption: 'Scene 02 · Midnight toast' },
  { url: '/valentine-stitch/midnight_2.jpg', caption: 'Scene 03 · Slow dance' },
  { url: '/valentine-stitch/midnight_3.jpg', caption: 'Scene 04 · Velvet roses' },
  { url: '/valentine-stitch/midnight_4.jpg', caption: 'Scene 05 · Rainy avenue' },
  { url: '/valentine-stitch/midnight_5.jpg', caption: 'Scene 06 · Intertwined' },
  { url: '/valentine-stitch/midnight_6.jpg', caption: 'Scene 07 · Rooftop bokeh' },
  { url: '/valentine-stitch/world_1.jpg', caption: 'Scene 08 · Iced coffees' },
  { url: '/valentine-stitch/world_2.jpg', caption: 'Scene 09 · Coastal drive' },
  { url: '/valentine-stitch/world_3.jpg', caption: 'Scene 10 · Park picnic' },
  { url: '/valentine-stitch/world_4.jpg', caption: 'Scene 11 · Fairy lights' },
  { url: '/valentine-stitch/world_5.jpg', caption: 'Scene 12 · Dusk shoreline' },
  { url: '/valentine-stitch/love_letter_1.jpg', caption: 'Scene 13 · Sunday morning' },
  { url: '/valentine-stitch/love_letter_4.jpg', caption: 'Scene 14 · Real laughter' },
  { url: '/valentine-stitch/love_letter_6.jpg', caption: 'Scene 15 · Final dinner' },
];

const DEFAULT_SCENES = [
  { scene: 'SCENE 01', title: 'The Meet-Cute', desc: 'A chance moment that felt like the opening shot of something unforgettable.' },
  { scene: 'SCENE 02', title: 'First Conversation', desc: 'Dialogue that flowed without a single rehearsal.' },
  { scene: 'SCENE 03', title: 'The Road Montage', desc: 'Windows down, late sunsets, and our favourite soundtrack on repeat.' },
  { scene: 'SCENE 04', title: 'Plot Twist: Home', desc: 'Realising the best destination was simply right next to you.' },
  { scene: 'SCENE 05', title: 'The Sequel Ahead', desc: 'Every chapter still waiting to be filmed together.' },
];

const DEFAULT_QUIZ = [
  { q: 'What genre would our movie be?', options: ['Rom-Com', 'Indie Drama', 'Epic Adventure', 'All three mixed'], answer: 3 },
  { q: 'Best soundtrack moment together?', options: ['Rainy drive', 'Kitchen dancing', 'Late-night rooftop', 'Every ride'], answer: 3 },
  { q: 'Who always forgets the movie ending first?', options: ['Me', 'You', 'Both of us', 'Neither'], answer: 0 },
  { q: 'Our ideal date-night plot?', options: ['Candlelit dinner', 'Couch & popcorn', 'Sunset walk', 'Surprise me'], answer: 0 },
  { q: 'Rating for our love story?', options: ['8/10', '9/10', '10/10', 'Off the charts'], answer: 3 },
];

const getPhotoEntry = (photos, index) => {
  const raw = Array.isArray(photos) ? photos[index] : null;
  if (!raw) return null;
  if (typeof raw === 'string') return raw ? { url: raw, caption: '', crop: null } : null;
  const url = raw.url || raw.src || '';
  return url ? { url, caption: raw.caption || '', crop: raw.crop || null } : null;
};

const FONT_DISPLAY = { fontFamily: '"Cinzel", Georgia, serif' };
const FONT_BODY = { fontFamily: '"DM Sans", system-ui, sans-serif' };
const FONT_MONO = { fontFamily: '"Space Mono", ui-monospace, monospace' };

const TheCinematicUsTemplate = ({ surprise = {}, isPreview = false }) => {
  const studio = useStudioEdit();
  const isEditable = Boolean(studio?.isEditable);
  const canEditQuiz = Boolean(isEditable && studio?.updateField);
  const showDemoFallback = isPreview && !isEditable;

  const [editingQuiz, setEditingQuiz] = useState(false);
  const [quizIdx, setQuizIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [score, setScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);
  const [creditsOpen, setCreditsOpen] = useState(false);

  const cfg = surprise?.config || {};
  const tc = cfg.templateContent || {};
  const photos = Array.isArray(surprise?.photos) ? surprise.photos : [];

  const recipientName = tc.recipientName || surprise?.receiverName || (showDemoFallback ? 'Mira & Kabir' : 'Recipient Name');
  const senderName = tc.senderName || surprise?.senderName || (showDemoFallback ? 'Kabir' : 'Your Name');
  const heading = tc.heading || surprise?.title || 'The Cinematic Us';
  const letterContent =
    tc.letterContent ||
    'If they ever turned our story into a film, I hope they kept the unscripted parts—the quiet drives, the missed jokes, the look across a crowded room.\n\nThank you for starring beside me in every scene.';
  const finalScene =
    tc.finalSurprise || '“Coming next: a private dinner premiere this Valentine’s night at 8 PM.”';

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
      style={{ backgroundColor: '#161214', color: '#EAE0E3', ...FONT_BODY }}
    >
      {/* Top Cinema Slate Stripe */}
      <div className="w-full h-3 cinema-slate-stripe" />

      <header
        className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-4 sm:py-6 flex items-center justify-between border-b"
        style={{ borderColor: 'rgba(225, 194, 147, 0.28)' }}
      >
        <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em]" style={{ ...FONT_MONO, color: '#E1C293' }}>
          <Clapperboard size={14} /> A KEEPSAKE ORIGINAL
        </span>
        <span className="px-3 py-1 rounded border text-[10px] uppercase tracking-[0.16em]" style={{ ...FONT_MONO, borderColor: '#E1C293', color: '#FFB3B5' }}>
          {isEditable ? 'EDITING' : 'PREMIERE · ₹99'}
        </span>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-16 flex flex-col gap-16 sm:gap-24">
        {/* 1. Film-Slate Opening & Opening Credits */}
        <section
          className="rounded-[6px] border overflow-hidden shadow-2xl"
          style={{ backgroundColor: '#110D0F', borderColor: 'rgba(225, 194, 147, 0.4)' }}
        >
          <div className="w-full h-4 cinema-slate-stripe" />
          <div className="p-8 sm:p-16 text-center flex flex-col items-center gap-5">
            <span className="text-[11px] uppercase tracking-[0.26em]" style={{ ...FONT_MONO, color: '#E1C293' }}>
              NOW SHOWING · 14 FEBRUARY
            </span>
            <EditableText
              fieldKey="heading"
              label="Film Title"
              as="h1"
              className="text-[36px] sm:text-[66px] leading-[42px] sm:leading-[72px] font-semibold tracking-[0.06em] uppercase"
              style={{ ...FONT_DISPLAY, color: '#EAE0E3' }}
            >
              {heading}
            </EditableText>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 w-full max-w-lg border-t" style={{ borderColor: 'rgba(225,194,147,0.25)' }}>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] uppercase tracking-[0.2em]" style={{ ...FONT_MONO, color: '#E1C293' }}>
                  Starring
                </span>
                <EditableText
                  fieldKey="recipientName"
                  label="Starring (Recipient Name)"
                  as="p"
                  className="text-[18px] tracking-[0.04em]"
                  style={{ ...FONT_DISPLAY, color: '#FFB3B5' }}
                >
                  {recipientName}
                </EditableText>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] uppercase tracking-[0.2em]" style={{ ...FONT_MONO, color: '#E1C293' }}>
                  Directed By
                </span>
                <EditableText
                  fieldKey="senderName"
                  label="Directed By (Sender)"
                  as="p"
                  className="text-[18px] tracking-[0.04em]"
                  style={{ ...FONT_DISPLAY, color: '#EAE0E3' }}
                >
                  {senderName}
                </EditableText>
              </div>
            </div>
          </div>
        </section>

        {/* 2. 5-Scene Movie Timeline */}
        <section className="flex flex-col gap-6">
          <div className="border-b pb-3" style={{ borderColor: 'rgba(225, 194, 147, 0.28)' }}>
            <span className="text-[11px] uppercase tracking-[0.2em]" style={{ ...FONT_MONO, color: '#E1C293' }}>
              Storyboard
            </span>
            <h2 className="text-[28px] sm:text-[40px] tracking-[0.04em]" style={FONT_DISPLAY}>
              Five Favourite Scenes
            </h2>
          </div>

          <div className="flex flex-col divide-y" style={{ borderColor: 'rgba(225,194,147,0.2)' }}>
            {DEFAULT_SCENES.map((item, idx) => {
              const n = idx + 1;
              return (
                <article key={`cine-scene-${n}`} className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 py-5 items-baseline">
                  <span className="md:col-span-2 text-[11px] uppercase tracking-[0.18em]" style={{ ...FONT_MONO, color: '#E1C293' }}>
                    {item.scene}
                  </span>
                  <EditableText
                    fieldKey={`scene${n}Title`}
                    label={`${item.scene} Title`}
                    as="h3"
                    className="md:col-span-4 text-[20px] sm:text-[22px] tracking-[0.03em]"
                    style={{ ...FONT_DISPLAY, color: '#FFB3B5' }}
                  >
                    {tc[`scene${n}Title`] || item.title}
                  </EditableText>
                  <EditableText
                    fieldKey={`scene${n}Desc`}
                    label={`${item.scene} Description`}
                    as="p"
                    multiline
                    className="md:col-span-6 text-[14px] leading-[22px] opacity-85"
                    style={{ color: '#EAE0E3' }}
                  >
                    {tc[`scene${n}Desc`] || item.desc}
                  </EditableText>
                </article>
              );
            })}
          </div>
        </section>

        {/* 3. 15-Frame Memory Reel Gallery */}
        <section className="flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b pb-3 gap-2" style={{ borderColor: 'rgba(225, 194, 147, 0.28)' }}>
            <div>
              <span className="text-[11px] uppercase tracking-[0.2em]" style={{ ...FONT_MONO, color: '#E1C293' }}>
                35mm Reel
              </span>
              <h2 className="text-[28px] sm:text-[40px] tracking-[0.04em]" style={FONT_DISPLAY}>
                Memory Reel Gallery
              </h2>
            </div>
            <span className="text-[11px] uppercase tracking-[0.14em]" style={{ ...FONT_MONO, color: '#FFB3B5' }}>
              FRAME 01 — FRAME 15
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
            {DEFAULT_REEL_PHOTOS.map((fallback, idx) => {
              const userPhoto = getPhotoEntry(photos, idx);
              const label = `FRAME ${String(idx + 1).padStart(2, '0')}`;
              const captionKey = `caption${idx + 1}`;
              const displayUrl = userPhoto?.url || (showDemoFallback ? fallback.url : '');
              if (!isEditable && !isPreview && !displayUrl) return null;
              const rawCaption = tc[captionKey] || userPhoto?.caption || (showDemoFallback ? fallback.caption : '');
              const captionText = rawCaption || (isEditable ? `Caption for ${label}` : '');

              return (
                <article
                  key={`cine-frame-${idx}`}
                  className="rounded-[4px] border p-2 flex flex-col gap-2"
                  style={{ backgroundColor: '#110D0F', borderColor: 'rgba(225, 194, 147, 0.25)' }}
                >
                  <div className="flex items-center justify-between text-[10px]" style={{ ...FONT_MONO, color: '#E1C293' }}>
                    <span>{label}</span>
                    <Film size={11} />
                  </div>
                  <EditableImage
                    index={idx}
                    label={label}
                    className="aspect-[16/10] w-full overflow-hidden rounded-[2px]"
                  >
                    {displayUrl ? (
                      <CroppedPhoto src={displayUrl} crop={userPhoto?.crop} alt={captionText || label} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-1 border border-dashed p-2 text-center" style={{ backgroundColor: '#1B1518', borderColor: 'rgba(225,194,147,0.35)' }}>
                        <span className="material-symbols-outlined text-[22px]" style={{ color: '#E1C293' }}>add_photo_alternate</span>
                        <span className="text-[9px]" style={{ ...FONT_MONO, color: '#E1C293' }}>{label}</span>
                      </div>
                    )}
                  </EditableImage>
                  {(captionText || isEditable) && (
                    <EditableText
                      fieldKey={captionKey}
                      label={`${label} Caption`}
                      as="p"
                      className="text-[12px] leading-[17px]"
                      style={{ color: '#D6C8CC' }}
                    >
                      {captionText}
                    </EditableText>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* 4. 5-Question Couple Trivia Quiz */}
        <section className="rounded-[8px] border p-6 sm:p-10 flex flex-col gap-5" style={{ backgroundColor: '#110D0F', borderColor: 'rgba(225, 194, 147, 0.35)' }}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[11px] uppercase tracking-[0.2em]" style={{ ...FONT_MONO, color: '#E1C293' }}>
                Intermission
              </span>
              <h2 className="text-[26px] sm:text-[36px] tracking-[0.04em]" style={FONT_DISPLAY}>
                Couple Trivia Quiz
              </h2>
            </div>
            {canEditQuiz && (
              <button
                type="button"
                onClick={() => setEditingQuiz((e) => !e)}
                className="px-4 py-1.5 rounded border text-[11px] uppercase tracking-[0.14em]"
                style={{ ...FONT_MONO, borderColor: '#E1C293', color: '#E1C293' }}
              >
                {editingQuiz ? 'Preview Quiz' : 'Edit Questions'}
              </button>
            )}
          </div>

          {editingQuiz && canEditQuiz ? (
            <div className="space-y-4">
              {quizQuestions.map((item, qIdx) => (
                <div key={qIdx} className="p-4 rounded border space-y-2" style={{ borderColor: 'rgba(225,194,147,0.25)', backgroundColor: '#191416' }}>
                  <input
                    type="text"
                    value={item.q}
                    onChange={(e) => updateQuizQuestion(qIdx, { q: e.target.value })}
                    className="w-full px-3 py-2 rounded bg-[#110D0F] border border-[#E1C293]/30 text-sm text-[#EAE0E3]"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {item.options.map((opt, optIdx) => (
                      <div key={optIdx} className="flex items-center gap-2">
                        <input type="radio" name={`cine-ans-${qIdx}`} checked={item.answer === optIdx} onChange={() => updateQuizQuestion(qIdx, { answer: optIdx })} />
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) => updateQuizOption(qIdx, optIdx, e.target.value)}
                          className="flex-1 px-2.5 py-1.5 rounded bg-[#110D0F] border border-[#E1C293]/25 text-xs text-[#EAE0E3]"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : quizDone ? (
            <div className="text-center py-6 space-y-3">
              <CheckCircle2 size={34} className="mx-auto" style={{ color: '#E1C293' }} />
              <p className="text-[26px]" style={FONT_DISPLAY}>Score: {score} / {quizQuestions.length}</p>
              <button
                type="button"
                onClick={() => { setQuizIdx(0); setSelectedOpt(null); setScore(0); setQuizDone(false); }}
                className="px-5 py-2 rounded text-[11px] uppercase tracking-[0.14em]"
                style={{ ...FONT_MONO, backgroundColor: '#E1C293', color: '#110D0F' }}
              >
                Replay Trivia
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-[11px] uppercase tracking-[0.18em]" style={{ ...FONT_MONO, color: '#FFB3B5' }}>
                Question {quizIdx + 1} / {quizQuestions.length}
              </p>
              <p className="text-[20px] sm:text-[24px]" style={FONT_DISPLAY}>{currentQ.q}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentQ.options.map((opt, optIdx) => {
                  const isPicked = selectedOpt === optIdx;
                  const isCorrect = optIdx === currentQ.answer;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => handleAnswer(optIdx)}
                      className="p-3.5 rounded border text-left text-[14px] transition"
                      style={{
                        borderColor: isPicked ? (isCorrect ? '#E1C293' : '#FFB3B5') : 'rgba(225,194,147,0.28)',
                        backgroundColor: isPicked ? (isCorrect ? 'rgba(225,194,147,0.2)' : 'rgba(107,17,32,0.55)') : '#191416',
                        color: '#EAE0E3',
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

        {/* 5 & 6. Soundtrack Voice Player + 16:9 Premiere Video Player */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <VoiceMessageCard
            url={tc.voiceUrl || ''}
            fieldKey="voiceUrl"
            title="Director's Voice Soundtrack"
            subtitle="Upload a personal voice note (up to 10 MB)."
            accentColor="#6B1120"
            surfaceColor="#110D0F"
            borderColor="rgba(225, 194, 147, 0.35)"
            textColor="#EAE0E3"
            isPreview={isPreview}
          />
          <VideoMessageCard
            url={tc.videoUrl || ''}
            fieldKey="videoUrl"
            title="16:9 Premiere Video"
            subtitle="Upload a cinematic video message (up to 30 MB)."
            accentColor="#6B1120"
            surfaceColor="#110D0F"
            borderColor="rgba(225, 194, 147, 0.35)"
            textColor="#EAE0E3"
            isPreview={isPreview}
          />
        </section>

        {/* 7. Director's Love Letter */}
        <section
          className="rounded-[6px] border p-6 sm:p-12 max-w-3xl mx-auto w-full flex flex-col gap-5"
          style={{ backgroundColor: '#221317', borderColor: 'rgba(225, 194, 147, 0.4)' }}
        >
          <span className="text-[11px] uppercase tracking-[0.2em]" style={{ ...FONT_MONO, color: '#E1C293' }}>
            Director&apos;s Note
          </span>
          <EditableText
            fieldKey="letterContent"
            label="Director's Love Letter"
            as="p"
            multiline
            className="text-[15.5px] leading-[28px] whitespace-pre-line"
            style={{ color: '#EAE0E3' }}
          >
            {letterContent}
          </EditableText>
          <EditableText
            fieldKey="senderName"
            label="Director Signature"
            as="span"
            className="text-[18px] tracking-[0.06em] self-end"
            style={{ ...FONT_DISPLAY, color: '#E1C293' }}
          >
            — {senderName}
          </EditableText>
        </section>

        {/* 8. Closing Credits Finale Reveal */}
        <section
          className="rounded-[6px] border p-8 sm:p-14 text-center flex flex-col items-center gap-5"
          style={{ backgroundColor: '#110D0F', borderColor: '#E1C293' }}
        >
          <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.22em]" style={{ ...FONT_MONO, color: '#E1C293' }}>
            <Sparkles size={13} /> Closing Credits
          </span>
          <h2 className="text-[30px] sm:text-[46px] tracking-[0.08em] uppercase" style={FONT_DISPLAY}>
            The Final Scene
          </h2>
          <button
            type="button"
            onClick={() => setCreditsOpen((c) => !c)}
            className="px-7 py-3 rounded text-[11px] uppercase tracking-[0.18em] font-semibold"
            style={{ ...FONT_MONO, backgroundColor: '#6B1120', color: '#EAE0E3', border: '1px solid #E1C293' }}
          >
            {creditsOpen ? 'Hide Post-Credits' : 'Roll Final Credits'}
          </button>
          {(creditsOpen || isEditable) && (
            <div className="max-w-xl pt-2 flex flex-col gap-2">
              <EditableText
                fieldKey="finalSurprise"
                label="Final Cinematic Surprise"
                as="p"
                multiline
                className="text-[20px] sm:text-[24px]"
                style={{ ...FONT_DISPLAY, color: '#FFB3B5' }}
              >
                {finalScene}
              </EditableText>
              <span className="text-[11px] uppercase tracking-[0.22em]" style={{ ...FONT_MONO, color: '#E1C293' }}>
                TO BE CONTINUED…
              </span>
            </div>
          )}
        </section>
      </main>

      <footer className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-5 border-t flex flex-col sm:flex-row items-center justify-between gap-2 text-center" style={{ borderColor: 'rgba(225, 194, 147, 0.25)' }}>
        <span className="text-[11px] uppercase tracking-[0.18em]" style={{ ...FONT_MONO, color: '#E1C293' }}>
          KEEPSAKE · THE CINEMATIC US
        </span>
        <span className="text-[11px] uppercase tracking-[0.18em]" style={{ ...FONT_MONO, color: '#FFB3B5' }}>
          SIGNATURE · ₹99
        </span>
      </footer>
      <div className="w-full h-3 cinema-slate-stripe" />
    </div>
  );
};

export default TheCinematicUsTemplate;

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Sparkles, RotateCcw, CheckCircle2, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';
import { resolveBirthdayPhotos, PhotoLightbox } from '../birthday/birthdayShared';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage, EditableSection } from '../../studio/StudioEditContext';

const DEFAULT_QUESTIONS = [
  {
    question: 'What is our undisputed go-to midnight craving?',
    options: ['Spicy ramen', 'Cold coffee & fries', 'Ice cream tub', 'Street momos'],
    correctIndex: 1,
  },
  {
    question: 'Who is more likely to say "let’s just go for 10 minutes" and stay 3 hours?',
    options: ['Definitely you', 'Definitely me', 'Both of us equally', 'Neither, we leave early'],
    correctIndex: 2,
  },
  {
    question: 'What is our #1 rule as best friends?',
    options: ['Never text back fast', 'No bad decisions alone', 'Always split dessert', 'Ignore all alarms'],
    correctIndex: 1,
  },
];

const FriendshipQuizTemplate = ({ content = {}, isPreview = false }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [finished, setFinished] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const senderName = content.senderName || 'Sam';
  const recipientName = content.recipientName || 'Aisha';
  const heading = content.heading || 'How Well Do You Know Our Friendship?';
  const message = content.message || 'Prove you actually remember our chaotic history to unlock your surprise!';
  const questions =
    Array.isArray(content.questions) && content.questions.length > 0
      ? content.questions
      : DEFAULT_QUESTIONS;
  const resultHigh =
    content.resultHigh || 'Certified Soulmate Bestie! You know me better than I know myself.';
  const resultLow =
    content.resultLow || 'Suspicious score... we clearly need a catch-up coffee ASAP!';
  const closingMessage =
    content.closingMessage || 'No matter what you scored, you’re stuck with me for life. Love you!';
  const photos = resolveBirthdayPhotos(content.photos);

  const safeIdx = Math.min(currentIdx, questions.length - 1);
  const currentQ = questions[safeIdx];

  const score = questions.reduce((acc, q, idx) => {
    return acc + (Number(answers[idx]) === Number(q.correctIndex) ? 1 : 0);
  }, 0);

  const handleSelectOption = (oIdx) => {
    const nextAnswers = { ...answers, [safeIdx]: oIdx };
    setAnswers(nextAnswers);

    if (safeIdx + 1 < questions.length) {
      setTimeout(() => setCurrentIdx(safeIdx + 1), 220);
    } else {
      setTimeout(() => {
        setFinished(true);
        try {
          confetti({ particleCount: 90, spread: 75, origin: { y: 0.6 } });
        } catch {
          // Safe fallback
        }
      }, 220);
    }
  };

  const resetQuiz = () => {
    setAnswers({});
    setCurrentIdx(0);
    setFinished(false);
  };

  const passedHigh = questions.length > 0 && score / questions.length >= 0.65;

  return (
    <div className="min-h-full w-full bg-[#FFF7ED] text-[#1F1A17] relative overflow-hidden">
      <div className="max-w-3xl mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-8">
        <header className="text-center space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-[#EA580C] text-white text-xs font-bold uppercase tracking-wider">
            <Sparkles size={13} /> Interactive Bestie Quiz
          </span>
          <EditableText fieldKey="heading" label="Quiz Headline" as="h1" className="font-serif text-3xl sm:text-5xl font-bold leading-tight">{heading}</EditableText>
          <EditableText fieldKey="message" label="Intro Message" as="p" multiline className="text-sm sm:text-base text-stone-600 max-w-xl mx-auto">{message}</EditableText>
        </header>

        <AnimatePresence mode="wait">
          {!finished ? (
            <motion.div
              key={`q-${safeIdx}`}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              className="bg-white rounded-3xl p-6 sm:p-9 border-2 border-[#1F1A17] shadow-[6px_6px_0px_#EA580C] space-y-6"
            >
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#EA580C]">
                <span>
                  Question {safeIdx + 1} of {questions.length}
                </span>
                <span>For {recipientName}</span>
              </div>

              <div className="w-full h-2 rounded-full bg-orange-100 overflow-hidden">
                <div
                  className="h-full bg-[#EA580C] transition-all duration-300"
                  style={{ width: `${((safeIdx + 1) / questions.length) * 100}%` }}
                />
              </div>

              <EditableSection fieldKey="questions" label="Quiz Questions">
                <h2 className="font-serif text-xl sm:text-2xl font-bold">
                  {currentQ?.question || 'Question'}
                </h2>
              </EditableSection>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(currentQ?.options || []).map((opt, oIdx) => {
                  const chosen = answers[safeIdx] === oIdx;
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => handleSelectOption(oIdx)}
                      className={`p-4 rounded-2xl border-2 text-left text-sm font-semibold transition flex items-center justify-between gap-2 ${
                        chosen
                          ? 'bg-[#EA580C] text-white border-[#1F1A17]'
                          : 'bg-[#FFF7ED] text-[#1F1A17] border-[#1F1A17] hover:bg-[#FED7AA]'
                      }`}
                    >
                      <span>{opt || `Option ${oIdx + 1}`}</span>
                      <ArrowRight size={15} className="shrink-0 opacity-70" />
                    </button>
                  );
                })}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="quiz-result"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-8"
            >
              <div className="bg-white rounded-3xl p-7 sm:p-10 border-2 border-[#1F1A17] shadow-[6px_6px_0px_#EA580C] text-center space-y-5">
                <div className="w-14 h-14 rounded-2xl bg-[#FED7AA] border-2 border-[#1F1A17] flex items-center justify-center mx-auto">
                  <Trophy size={26} className="text-[#EA580C]" />
                </div>

                <div>
                  <p className="text-xs font-extrabold uppercase tracking-widest text-[#EA580C]">
                    Final Score
                  </p>
                  <p className="font-serif text-4xl sm:text-5xl font-bold mt-1">
                    {score} / {questions.length}
                  </p>
                </div>

                <p className="font-serif text-xl sm:text-2xl font-semibold text-[#1F1A17]">
                  {passedHigh ? resultHigh : resultLow}
                </p>

                <div className="p-5 rounded-2xl bg-[#FFF7ED] border border-orange-200 space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C] flex items-center justify-center gap-1.5">
                    <CheckCircle2 size={14} /> Unlocked Surprise Note
                  </p>
                  <EditableText fieldKey="closingMessage" label="Closing Note" as="p" multiline className="text-sm sm:text-base text-stone-700 leading-relaxed whitespace-pre-line">
                    {closingMessage}
                  </EditableText>
                  <p className="font-handwritten text-2xl text-[#EA580C]">— <EditableText fieldKey="senderName" label="Your Name" as="span">{senderName}</EditableText></p>
                </div>

                <button
                  type="button"
                  onClick={resetQuiz}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border-2 border-[#1F1A17] text-xs font-bold hover:bg-stone-50 transition"
                >
                  <RotateCcw size={13} /> Play Again
                </button>
              </div>

              {photos.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {photos.map((photo, idx) => (
                    <EditableImage key={idx} index={idx} label={`Memory Photo #${idx + 1}`}>
                      <div
                        onClick={() => !isPreview && setLightboxIdx(idx)}
                        className={`bg-white p-2 rounded-2xl border-2 border-[#1F1A17] shadow-sm ${
                          isPreview ? '' : 'cursor-pointer'
                        }`}
                      >
                        <div className="aspect-square rounded-xl overflow-hidden bg-stone-100">
                          <CroppedPhoto src={photo.src} alt={photo.caption || ''} crop={photo.crop} className="w-full h-full object-cover" />
                        </div>
                        {photo.caption && (
                          <p className="mt-1.5 text-[11px] font-medium text-center text-stone-600">{photo.caption}</p>
                        )}
                      </div>
                    </EditableImage>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {!isPreview && (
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

export default FriendshipQuizTemplate;

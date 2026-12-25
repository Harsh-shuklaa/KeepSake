import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, Clock, Mail, MailOpen, Mic } from 'lucide-react';
import {
  ScrapbookIntroStage,
  HandwrittenLetterCard,
  OpenWhenCollection,
  PolaroidScrapbookGrid,
  HiddenSurpriseCard,
  ScrapbookClosingCard,
} from './openWhenShared';
import { EditableText, EditableSection } from '../../studio/StudioEditContext';

const WAVEFORM_BARS = [24, 48, 34, 62, 42, 75, 50, 82, 46, 68, 38, 72, 54, 40, 60, 32, 52, 28];

function VoiceNotePlayer({ label, duration = '01:24', audioUrl = '' }) {
  const [playing, setPlaying] = useState(false);

  return (
    <section className="bg-[#FFFDF9] rounded-[2rem] border border-[#E7DFD3] p-6 sm:p-8 shadow-sm space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#8478B8] font-semibold">
          <Mic size={14} />
          <span>Voice Message</span>
        </div>
        <span className="text-xs font-medium text-[#665963]">{duration}</span>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="w-12 h-12 rounded-full bg-[#8478B8] text-white flex items-center justify-center shrink-0 shadow-md hover:opacity-95 transition"
          aria-label={playing ? 'Pause voice message' : 'Play voice message'}
        >
          {playing ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
        </button>

        <div className="flex-1 space-y-2">
          <p className="font-serif text-base sm:text-lg font-semibold text-[#2A2128]">
            {label}
          </p>
          <div className="flex items-center gap-1 h-8" aria-hidden="true">
            {WAVEFORM_BARS.map((height, idx) => (
              <motion.span
                key={idx}
                animate={playing ? { scaleY: [0.55, 1.15, 0.7] } : { scaleY: 1 }}
                transition={{
                  repeat: playing ? Infinity : 0,
                  duration: 0.7,
                  delay: idx * 0.05,
                }}
                className="flex-1 rounded-full bg-[#8478B8]/70 origin-center"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
          {audioUrl && playing && (
            <audio src={audioUrl} autoPlay loop className="hidden" />
          )}
        </div>
      </div>
    </section>
  );
}

export default function ForeverWithYouTemplate({ content = {}, isPreview = false }) {
  const {
    senderName = 'Kabir',
    recipientName = 'Tara',
    introHeading = 'When the world feels a little too heavy...',
    introSubtext = 'I made a little corner of happiness just for you.',
    letterHeading = 'A Little Reminder For You',
    letterContent = '',
    voiceLabel = `A Voice Note From ${senderName} — Listen whenever you miss me`,
    voiceDuration = '01:24',
    musicUrl = '',
    openWhenLetters = [],
    timeline = [],
    photos = [],
    surprisePrompt = "Psst... There's One More Thing For You.",
    surpriseMessage = '',
    finalEnvelopePrompt = 'One Last Sealed Envelope For You',
    finalEnvelopeMessage = 'I choose you on your sunny days and on your stormy days—forever with you.',
    closingHeading = "Remember, You're Never Alone.",
    closingMessage = 'Take all the time you need. My heart is always home for you.',
  } = content;

  const [unsealed, setUnsealed] = useState(Boolean(isPreview));
  const [finalOpened, setFinalOpened] = useState(false);

  const safeTimeline = Array.isArray(timeline) ? timeline : [];

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#2A2128] py-10 px-4 sm:px-6 font-sans">
      <div className="max-w-4xl mx-auto space-y-10">
        {!unsealed ? (
          <ScrapbookIntroStage
            recipientName={recipientName}
            introHeading={introHeading}
            introSubtext={introSubtext}
            onUnseal={() => setUnsealed(true)}
            accentColor="#8478B8"
          />
        ) : (
          <>
            <HandwrittenLetterCard
              heading={letterHeading}
              content={letterContent}
              senderName={senderName}
              recipientName={recipientName}
            />

            <VoiceNotePlayer
              label={voiceLabel}
              duration={voiceDuration}
              audioUrl={musicUrl}
            />

            <OpenWhenCollection letters={openWhenLetters} maxItems={10} />

            {safeTimeline.length > 0 && (
              <EditableSection fieldKey="timeline" label="Emotional Memory Timeline">
                <section className="bg-[#FFFDF9] rounded-[2rem] border border-[#E7DFD3] p-7 sm:p-10 space-y-5 shadow-sm">
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2A2128] flex items-center gap-2">
                  <Clock size={20} className="text-[#C6A464]" />
                  <span>Our Memory Timeline</span>
                </h2>
                <div className="space-y-5 border-l-2 border-[#EAD9B7] pl-5">
                  {safeTimeline.map((entry, idx) => (
                    <div key={idx} className="relative space-y-1">
                      <span className="absolute -left-[27px] top-1.5 w-3 h-3 rounded-full bg-[#C6A464] ring-4 ring-[#FFFDF9]" />
                      {entry?.date && (
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#9A7A3E]">
                          {entry.date}
                        </p>
                      )}
                      <h3 className="font-serif text-lg font-semibold text-[#2A2128]">
                        {entry?.title}
                      </h3>
                      {entry?.description && (
                        <p className="text-sm text-[#574C54] leading-relaxed">
                          {entry.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
                </section>
              </EditableSection>
            )}

            <PolaroidScrapbookGrid
              photos={photos}
              maxPhotos={10}
              title="Forever With You — Polaroid Vault"
            />

            <HiddenSurpriseCard prompt={surprisePrompt} message={surpriseMessage} />

            {/* Interactive Final Envelope */}
            <section className="bg-gradient-to-b from-[#FAF6EE] to-[#FFFDF9] rounded-[2rem] border border-[#EAD9B7] p-8 text-center space-y-4 shadow-sm">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#F4EAD2] text-[#9A7A3E] flex items-center justify-center">
                {finalOpened ? <MailOpen size={22} /> : <Mail size={22} />}
              </div>
              <EditableText fieldKey="finalEnvelopePrompt" label="Final Envelope Title" as="h3" className="font-serif text-2xl font-semibold text-[#2A2128]">
                {finalEnvelopePrompt}
              </EditableText>
              {!finalOpened ? (
                <button
                  type="button"
                  onClick={() => setFinalOpened(true)}
                  className="px-7 py-3 rounded-full bg-[#C6A464] text-white text-xs font-bold uppercase tracking-wider shadow-sm hover:opacity-95 transition"
                >
                  Open Final Envelope
                </button>
              ) : (
                <motion.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="max-w-xl mx-auto text-base sm:text-lg font-serif italic text-[#3B3037] bg-white rounded-2xl p-6 border border-[#EAD9B7]"
                >
                  {finalEnvelopeMessage}
                </motion.p>
              )}
            </section>

            <ScrapbookClosingCard
              heading={closingHeading}
              message={closingMessage}
              senderName={senderName}
            />
          </>
        )}
      </div>
    </div>
  );
}

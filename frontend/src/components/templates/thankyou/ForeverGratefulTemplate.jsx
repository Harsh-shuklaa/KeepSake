import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, Sparkles } from 'lucide-react';
import {
  ThankYouHeader,
  ThankYouHero,
  ThankYouLetterSection,
  GratitudeCardsSection,
  PolaroidMemoriesSection,
  OneLastThingReveal,
  ThankYouClosingSection,
} from './thankYouShared';

const WAVEFORM_HEIGHTS = [16, 28, 40, 24, 36, 20, 44, 32, 16, 36, 24, 40, 20, 28, 16];

function VoiceMessageBanner({ title, duration = '01:24 / 02:18', audioUrl = '' }) {
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [playing, audioUrl]);

  return (
    <section className="py-10 px-4 sm:px-6 bg-[#FFF9F0] border-t border-[#E3BEB6]">
      <div className="max-w-4xl mx-auto bg-[#F6F0E7] border border-[#C5A46D] rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause personal voice message' : 'Play personal voice message'}
            className="w-14 h-14 rounded-full bg-[#5D493B] text-[#FFF9F0] flex items-center justify-center shrink-0 transition-transform hover:scale-105"
          >
            {playing ? <Pause size={22} /> : <Play size={22} className="ml-0.5" />}
          </button>
          <div className="text-left">
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#6F5A4B]">
              Personal Voice Note
            </span>
            <h2
              className="text-xl sm:text-2xl font-semibold text-[#5D493B]"
              style={{ fontFamily: '"Cormorant Garamond", serif' }}
            >
              {title}
            </h2>
          </div>
        </div>

        <div className="flex-1 w-full flex items-center justify-center gap-1.5 h-12 px-2" aria-hidden="true">
          {WAVEFORM_HEIGHTS.map((h, idx) => (
            <motion.span
              key={idx}
              animate={playing ? { scaleY: [0.45, 1.25, 0.6] } : { scaleY: 1 }}
              transition={{ repeat: playing ? Infinity : 0, duration: 0.7, delay: idx * 0.05 }}
              className={`w-1 rounded-full origin-center ${
                idx % 3 === 0 ? 'bg-[#C5A46D]' : idx % 3 === 1 ? 'bg-[#5D493B]' : 'bg-[#D9B5AD]'
              }`}
              style={{ height: `${h}px` }}
            />
          ))}
        </div>

        <div className="text-right shrink-0">
          <span className="text-sm font-medium tabular-nums text-[#5D493B]">{duration}</span>
        </div>

        {audioUrl && <audio ref={audioRef} src={audioUrl} loop className="hidden" />}
      </div>
    </section>
  );
}

export default function ForeverGratefulTemplate({ content = {} }) {
  const noteRef = useRef(null);

  const {
    senderName = 'Maya Lin',
    recipientName = 'Clara Bennett',
    musicTrack = 'Golden Hour Waltz',
    musicUrl = '',
    voiceTitle = `A Recorded Message From ${senderName}`,
    voiceDuration = '01:24 / 02:18',
    heroHeading = 'Some People Make Life More Beautiful.',
    heroSubtext = "And you're one of them. This little surprise is just to say thank you.",
    letterHeading = 'A Little Note For You',
    letter1Body = '',
    letter2Body = '',
    letter3Body = '',
    letterPhotoCaption = 'Kept on my desk with gratitude',
    gratitudeCards = [],
    photos = [],
    memoryCaptions = [],
    appreciationQuote = '"In a hurried world, you have a rare gift for making people feel genuinely seen, heard, and cared for."',
    appreciationSubtext = 'Whether it is a quiet check-in or a big milestone, your presence is something I never take for granted.',
    hiddenMessage = '"Surprise! Two tickets to the botanical conservatory & afternoon tea this Sunday—our little tradition continues. ♡"',
    closingHeading = 'Thank You For Being You. ♡',
    closingMessage = 'Some feelings are difficult to express, but I hope this little surprise says enough.',
  } = content;

  const scrollToNote = () => {
    noteRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const tabbedLetters = [
    {
      tabLabel: 'I. For Always',
      greeting: `Dear ${recipientName || 'You'},`,
      body: letter1Body,
    },
    {
      tabLabel: 'II. For Hard Days',
      greeting: 'For the heavy days,',
      body: letter2Body || letter1Body,
    },
    {
      tabLabel: "III. For What's Ahead",
      greeting: 'For all the chapters ahead,',
      body: letter3Body || letter1Body,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF9F0] text-[#5D493B] antialiased selection:bg-[#F4D8C8] selection:text-[#5D493B]">
      <ThankYouHeader
        editionLabel="Ultimate · Forever Grateful"
        showMusicPlayer
        musicTrack={musicTrack}
        musicUrl={musicUrl}
      />

      <main className="flex-1">
        <ThankYouHero
          badgePrefix="Forever Grateful · For"
          recipientName={recipientName}
          heroHeading={heroHeading}
          heroSubtext={heroSubtext}
          envelopeSubtext="Letters, voice note & 12 memories inside..."
          onOpenNote={scrollToNote}
        />

        <VoiceMessageBanner title={voiceTitle} duration={voiceDuration} audioUrl={musicUrl} />

        <div ref={noteRef}>
          <ThankYouLetterSection
            eyebrow="Three Sealed Letters"
            heading={letterHeading}
            recipientName={recipientName}
            senderName={senderName}
            signOffLabel="With all my love"
            letters={tabbedLetters}
            letterPhoto={photos[0]}
            letterPhotoCaption={letterPhotoCaption}
          />
        </div>

        <GratitudeCardsSection
          eyebrow="Ten Interactive Notes"
          heading="Things I'm Thankful For"
          subtitle="Click any card to unfold its personal note."
          cards={gratitudeCards.slice(0, 10)}
          variant="ultimate"
        />

        <PolaroidMemoriesSection
          eyebrow="Memory Timeline & 12 Scrapbook Frames"
          heading="Our Little Memories"
          photos={photos}
          captions={memoryCaptions}
          maxPhotos={12}
          withTimelineFilter
        />

        <section className="py-16 sm:py-20 px-4 sm:px-6 bg-[#FFF9F0]">
          <div className="max-w-4xl mx-auto bg-[#F4D8C8] border border-[#C5A46D] rounded-2xl p-8 sm:p-12 text-center flex flex-col items-center gap-4">
            <Sparkles size={32} className="text-[#5D493B]" />
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6F5A4B]">
              Why You Matter So Much
            </span>
            <blockquote
              className="text-2xl sm:text-3xl font-medium text-[#5D493B] leading-snug"
              style={{ fontFamily: '"Cormorant Garamond", serif' }}
            >
              {appreciationQuote}
            </blockquote>
            <p className="text-sm sm:text-base text-[#6F5A4B] max-w-xl leading-relaxed">
              {appreciationSubtext}
            </p>
          </div>
        </section>

        <OneLastThingReveal
          eyebrow="Special Gift Reveal"
          heading="Before You Go..."
          buttonTitle="Unwrap Your Final Surprise"
          buttonSubtitle="Click to reveal"
          hiddenMessage={hiddenMessage}
        />

        <ThankYouClosingSection
          closingPhoto={photos[11] || photos[0]}
          closingHeading={closingHeading}
          closingMessage={closingMessage}
          recipientName={recipientName}
          senderName={senderName}
        />
      </main>
    </div>
  );
}

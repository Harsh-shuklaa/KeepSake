import React, { useRef } from 'react';
import { Coffee, MessageCircle, BookOpen } from 'lucide-react';
import {
  ThankYouHeader,
  ThankYouHero,
  ThankYouLetterSection,
  GratitudeCardsSection,
  PolaroidMemoriesSection,
  OneLastThingReveal,
  ThankYouClosingSection,
} from './thankYouShared';

const LITTLE_THING_ICONS = {
  coffee: Coffee,
  message: MessageCircle,
  book: BookOpen,
};

export default function YouMadeMyDayTemplate({ content = {} }) {
  const noteRef = useRef(null);

  const {
    senderName = 'Maya Lin',
    recipientName = 'Clara Bennett',
    musicTrack = 'Golden Hour Waltz',
    musicUrl = '',
    heroHeading = 'Some People Make Life More Beautiful.',
    heroSubtext = "And you're one of them. This little surprise is just to say thank you.",
    letterHeading = 'A Little Note For You',
    letterBody = '',
    letterPhotoCaption = 'Pressed petals & warm ink',
    gratitudeCards = [],
    photos = [],
    memoryCaptions = [],
    littleThings = [],
    hiddenMessage = '"P.S. Coffee & pastry this Saturday morning is officially on me—just say when. ♡"',
    closingHeading = 'Thank You For Being You. ♡',
    closingMessage = 'Some feelings are difficult to express, but I hope this little surprise says enough.',
  } = content;

  const scrollToNote = () => {
    noteRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF9F0] text-[#5D493B] antialiased selection:bg-[#F4D8C8] selection:text-[#5D493B]">
      <ThankYouHeader
        editionLabel="Premium · You Made My Day"
        showMusicPlayer
        musicTrack={musicTrack}
        musicUrl={musicUrl}
      />

      <main className="flex-1">
        <ThankYouHero
          badgePrefix="A Keepsake For"
          recipientName={recipientName}
          heroHeading={heroHeading}
          heroSubtext={heroSubtext}
          envelopeSubtext="Six memories & a hidden note inside..."
          onOpenNote={scrollToNote}
        />

        <div ref={noteRef}>
          <ThankYouLetterSection
            eyebrow="From The Heart"
            heading={letterHeading}
            recipientName={recipientName}
            senderName={senderName}
            signOffLabel="Forever grateful"
            letterBody={letterBody}
            letterPhoto={photos[0]}
            letterPhotoCaption={letterPhotoCaption}
          />
        </div>

        <GratitudeCardsSection
          eyebrow="Six Interactive Notes"
          heading="Things I'm Thankful For"
          subtitle="Tap any card below to unfold the story behind it."
          cards={gratitudeCards.slice(0, 6)}
          variant="premium"
        />

        <PolaroidMemoriesSection
          eyebrow="Scrapbook Gallery"
          heading="Our Little Memories"
          photos={photos}
          captions={memoryCaptions}
          maxPhotos={6}
        />

        {Array.isArray(littleThings) && littleThings.length > 0 && (
          <section className="py-16 sm:py-20 px-4 sm:px-6 bg-[#FFF9F0]">
            <div className="max-w-5xl mx-auto">
              <div className="text-center mb-10">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6F5A4B]">
                  Small Moments
                </span>
                <h2
                  className="text-3xl sm:text-4xl font-semibold text-[#5D493B] mt-1"
                  style={{ fontFamily: '"Cormorant Garamond", serif' }}
                >
                  Little Things That Matter
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {littleThings.map((item, idx) => {
                  const Icon = LITTLE_THING_ICONS[item.icon] || Coffee;
                  const isHighlighted = idx === 1;
                  return (
                    <div
                      key={idx}
                      className={`border border-[#E3BEB6] rounded-2xl p-6 flex flex-col gap-3 ${
                        isHighlighted ? 'bg-[#F4D8C8]' : 'bg-[#F6F0E7]'
                      }`}
                    >
                      <Icon
                        size={26}
                        className={isHighlighted ? 'text-[#5D493B]' : 'text-[#C5A46D]'}
                      />
                      <h3
                        className="text-xl font-semibold text-[#5D493B]"
                        style={{ fontFamily: '"Cormorant Garamond", serif' }}
                      >
                        {item.title}
                      </h3>
                      <p className={`text-sm leading-relaxed ${isHighlighted ? 'text-[#5D493B]' : 'text-[#6F5A4B]'}`}>
                        {item.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        <OneLastThingReveal
          eyebrow="One Last Thing"
          heading="Before You Go..."
          buttonTitle="Tap to open your hidden note"
          buttonSubtitle="Sealed with champagne gold"
          hiddenMessage={hiddenMessage}
        />

        <ThankYouClosingSection
          closingPhoto={photos[5] || photos[0]}
          closingHeading={closingHeading}
          closingMessage={closingMessage}
          recipientName={recipientName}
          senderName={senderName}
        />
      </main>
    </div>
  );
}

import React, { useRef } from 'react';
import {
  ThankYouHeader,
  ThankYouHero,
  ThankYouLetterSection,
  GratitudeCardsSection,
  PolaroidMemoriesSection,
  ThankYouClosingSection,
} from './thankYouShared';

export default function ALittleThankYouTemplate({ content = {} }) {
  const noteRef = useRef(null);

  const {
    senderName = 'Maya Lin',
    recipientName = 'Clara Bennett',
    heroHeading = 'Some People Make Life More Beautiful.',
    heroSubtext = "And you're one of them. This little surprise is just to say thank you.",
    letterHeading = 'A Little Note For You',
    letterBody = '',
    letterPhotoCaption = 'A little keepsake for your desk',
    gratitudeCards = [],
    photos = [],
    memoryCaptions = [],
    closingHeading = 'Thank You For Being You. ♡',
    closingMessage = 'Some feelings are difficult to express, but I hope this little surprise says enough.',
  } = content;

  const scrollToNote = () => {
    noteRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF9F0] text-[#5D493B] antialiased selection:bg-[#F4D8C8] selection:text-[#5D493B]">
      <ThankYouHeader editionLabel="Basic Edition · A Little Thank You" />

      <main className="flex-1">
        <ThankYouHero
          badgePrefix="For"
          recipientName={recipientName}
          heroHeading={heroHeading}
          heroSubtext={heroSubtext}
          envelopeSubtext="A small note tucked inside for you..."
          onOpenNote={scrollToNote}
        />

        <div ref={noteRef}>
          <ThankYouLetterSection
            eyebrow="Written With Gratitude"
            heading={letterHeading}
            recipientName={recipientName}
            senderName={senderName}
            signOffLabel="With all my gratitude"
            letterBody={letterBody}
            letterPhoto={photos[0]}
            letterPhotoCaption={letterPhotoCaption}
          />
        </div>

        <GratitudeCardsSection
          eyebrow="Click Any Card To Reveal"
          heading="Things I'm Thankful For"
          subtitle="Three small reminders of why your presence means so much."
          cards={gratitudeCards.slice(0, 3)}
          variant="basic"
        />

        <PolaroidMemoriesSection
          eyebrow="Captured Moments"
          heading="Our Little Memories"
          photos={photos}
          captions={memoryCaptions}
          maxPhotos={2}
        />

        <ThankYouClosingSection
          closingPhoto={photos[1] || photos[0]}
          closingHeading={closingHeading}
          closingMessage={closingMessage}
          recipientName={recipientName}
          senderName={senderName}
        />
      </main>
    </div>
  );
}

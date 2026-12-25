import React, { useState } from 'react';
import {
  ScrapbookIntroStage,
  HandwrittenLetterCard,
  OpenWhenCollection,
  PolaroidScrapbookGrid,
  HiddenSurpriseCard,
  ScrapbookClosingCard,
} from './openWhenShared';

export default function WarmHugsTemplate({ content = {}, isPreview = false }) {
  const {
    senderName = 'Kabir',
    recipientName = 'Meera',
    introHeading = 'When the world feels a little too heavy...',
    introSubtext = 'I made a little corner of happiness just for you.',
    letterHeading = 'A Little Reminder For You',
    letterContent = '',
    openWhenLetters = [],
    photos = [],
    surprisePrompt = "Psst... There's One More Thing For You.",
    surpriseMessage = '',
    closingHeading = "Remember, You're Never Alone.",
    closingMessage = 'Today is just one page, not the whole story.',
  } = content;

  const [unsealed, setUnsealed] = useState(Boolean(isPreview));

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#252129] py-10 px-4 sm:px-6 font-sans">
      <div className="max-w-4xl mx-auto space-y-10">
        {!unsealed ? (
          <ScrapbookIntroStage
            recipientName={recipientName}
            introHeading={introHeading}
            introSubtext={introSubtext}
            onUnseal={() => setUnsealed(true)}
            accentColor="#6B5B95"
          />
        ) : (
          <>
            <HandwrittenLetterCard
              heading={letterHeading}
              content={letterContent}
              senderName={senderName}
              recipientName={recipientName}
            />
            <OpenWhenCollection letters={openWhenLetters} maxItems={6} />
            <PolaroidScrapbookGrid
              photos={photos}
              maxPhotos={5}
              title="Our Polaroid Scrapbook"
            />
            <HiddenSurpriseCard prompt={surprisePrompt} message={surpriseMessage} />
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

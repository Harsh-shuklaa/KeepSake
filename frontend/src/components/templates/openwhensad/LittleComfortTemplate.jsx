import React, { useState } from 'react';
import {
  ScrapbookIntroStage,
  HandwrittenLetterCard,
  OpenWhenCollection,
  PolaroidScrapbookGrid,
  ScrapbookClosingCard,
} from './openWhenShared';

export default function LittleComfortTemplate({ content = {}, isPreview = false }) {
  const {
    senderName = 'Kabir',
    recipientName = 'Aarohi',
    introHeading = 'When the world feels a little too heavy...',
    introSubtext = 'I made a little corner of happiness just for you.',
    letterHeading = 'A Little Reminder For You',
    letterContent = '',
    openWhenLetters = [],
    photos = [],
    closingHeading = "Remember, You're Never Alone.",
    closingMessage = 'No matter how heavy today feels, I am always in your corner.',
  } = content;

  const [unsealed, setUnsealed] = useState(Boolean(isPreview));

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
            <OpenWhenCollection letters={openWhenLetters} maxItems={3} />
            <PolaroidScrapbookGrid
              photos={photos}
              maxPhotos={2}
              title="Little Reminders of Brighter Days"
            />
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

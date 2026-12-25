import React, { useRef } from 'react';
import { CONGRATULATIONS_TEMPLATE_MAP } from '../../../lib/congratulationsTemplates';
import { resolveCongratulationsTier } from './congratulationsShared';
import HeroSection from './HeroSection';
import LetterSection from './LetterSection';
import AchievementSection from './AchievementSection';
import CelebrationCards from './CelebrationCards';
import PhotoGallery from './PhotoGallery';
import AchievementTimeline from './AchievementTimeline';
import MusicPlayer from './MusicPlayer';
import VoiceMessage from './VoiceMessage';
import FamilyWishes from './FamilyWishes';
import SurpriseReveal from './SurpriseReveal';
import FinalCelebration from './FinalCelebration';

export const CongratulationsTemplateRenderer = ({
  templateSlug,
  content = {},
  isPreview = false,
  planId = null,
}) => {
  const topRef = useRef(null);
  const defaults = CONGRATULATIONS_TEMPLATE_MAP[templateSlug]?.layout_configuration?.demo || {};
  const merged = {
    ...defaults,
    ...content,
  };

  const tier = resolveCongratulationsTier(templateSlug, merged, planId);
  const photos = Array.isArray(merged.photos)
    ? merged.photos.filter((p) => p && (p.src || p.url))
    : [];

  const heroPhoto = photos[0] || null;
  const letterPhoto = photos[1] || photos[0] || null;
  const spotlightPhoto = photos[2] || photos[0] || null;

  const scrollToLetter = () => {
    const el = document.getElementById('congrats-letter-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToTop = () => {
    if (topRef.current) {
      topRef.current.scrollIntoView({ behavior: 'smooth' });
    } else if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div ref={topRef} className="w-full overflow-x-hidden bg-[#FAF5ED]">
      {/* Sticky Music Player (Premium & Ultimate only) */}
      {tier.allowMusic && merged.musicUrl && !isPreview && (
        <MusicPlayer
          musicUrl={merged.musicUrl}
          trackTitle={merged.musicTrack || merged.musicFileName || 'Celebration Soundtrack'}
          isPreview={isPreview}
        />
      )}
      {tier.allowMusic && merged.musicUrl && isPreview && (
        <div className="bg-[#152238] pt-3">
          <MusicPlayer
            musicUrl={merged.musicUrl}
            trackTitle={merged.musicTrack || merged.musicFileName || 'Celebration Soundtrack'}
            isPreview={isPreview}
          />
        </div>
      )}

      {/* 1. Opening Celebration Hero */}
      <HeroSection
        content={merged}
        tier={tier}
        heroPhoto={heroPhoto}
        isPreview={isPreview}
        onCelebrateClick={scrollToLetter}
      />

      {/* 2. Personalized Congratulations Letter */}
      <LetterSection content={merged} featuredPhoto={letterPhoto} />

      {/* 3. Voice Message (Ultimate only) */}
      {tier.allowVoiceMessage && (
        <VoiceMessage
          voiceMessageUrl={merged.voiceMessageUrl}
          voiceMessageTitle={merged.voiceMessageTitle}
          senderName={merged.senderName}
        />
      )}

      {/* 4. Achievement Spotlight */}
      <AchievementSection content={merged} spotlightPhoto={spotlightPhoto} />

      {/* 5. Interactive Celebration Cards (3 / 6 / 10) */}
      <CelebrationCards
        cards={merged.celebrationCards}
        maxCards={tier.maxCards}
        senderName={merged.senderName}
      />

      {/* 6. Friends & Family Wishes (Ultimate only) */}
      {tier.allowFamilyWishes && <FamilyWishes wishes={merged.familyWishes} />}

      {/* 7. Achievement Timeline (Premium up to 6, Ultimate up to 10) */}
      {tier.allowTimeline && (
        <AchievementTimeline timeline={merged.timeline} maxItems={tier.maxTimeline} />
      )}

      {/* 8. Photo Gallery (2 / 6 / 12) */}
      <PhotoGallery
        photos={photos}
        memoryCaptions={merged.memoryCaptions}
        maxPhotos={tier.maxPhotos}
      />

      {/* 9. Hidden Surprise / Special Reveal (Premium & Ultimate) */}
      {tier.allowSurprise && (
        <SurpriseReveal
          surpriseTitle={merged.surpriseTitle}
          surpriseMessage={merged.surpriseMessage}
          isUltimate={tier.key === 'ultimate'}
        />
      )}

      {/* 10. Closing Celebration */}
      <FinalCelebration content={merged} tier={tier} onReplay={scrollToTop} />
    </div>
  );
};

export const CongratulationsTemplateThumbnail = ({ templateSlug, previewImageUrl = null }) => {
  if (previewImageUrl) {
    return (
      <img
        src={previewImageUrl}
        alt={CONGRATULATIONS_TEMPLATE_MAP[templateSlug]?.name || 'Congratulations template preview'}
        className="w-full h-full object-cover"
      />
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#152238] select-none pointer-events-none">
      <div
        className="origin-top-left"
        style={{
          width: '250%',
          height: '250%',
          transform: 'scale(0.4)',
        }}
      >
        <CongratulationsTemplateRenderer templateSlug={templateSlug} isPreview={true} />
      </div>
    </div>
  );
};

export default CongratulationsTemplateRenderer;

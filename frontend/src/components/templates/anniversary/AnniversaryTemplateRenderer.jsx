import React from 'react';
import OurLoveStoryTemplate from './OurLoveStoryTemplate';
import MemoriesTimelineTemplate from './MemoriesTimelineTemplate';
import LoveScrapbookTemplate from './LoveScrapbookTemplate';
import ForeverTogetherTemplate from './ForeverTogetherTemplate';
import OurJourneyTemplate from './OurJourneyTemplate';
import OurBeautifulBeginningTemplate from './OurBeautifulBeginningTemplate';
import AJourneyOfTogethernessTemplate from './AJourneyOfTogethernessTemplate';
import ForeverOurFavouriteCoupleTemplate from './ForeverOurFavouriteCoupleTemplate';
import TheEternalLoveStoryTemplate from './TheEternalLoveStoryTemplate';
import StarlitVowsTemplate from './StarlitVowsTemplate';
import PressedBotanicalsTemplate from './PressedBotanicalsTemplate';
import OurLoveFilmTemplate from './OurLoveFilmTemplate';
import OurLoveStoryExperience from './ourlovestory/OurLoveStoryExperience';
import { ANNIVERSARY_TEMPLATE_MAP } from '../../../lib/anniversaryTemplates';

const COMPONENT_MAP = {
  'our-love-story': OurLoveStoryTemplate,
  'memories-timeline': MemoriesTimelineTemplate,
  'love-scrapbook': LoveScrapbookTemplate,
  'forever-together': ForeverTogetherTemplate,
  'our-journey': OurJourneyTemplate,
  'our-beautiful-beginning': OurBeautifulBeginningTemplate,
  'a-journey-of-togetherness': AJourneyOfTogethernessTemplate,
  'forever-our-favourite-couple': ForeverOurFavouriteCoupleTemplate,
  'the-eternal-love-story': TheEternalLoveStoryTemplate,
  'starlit-vows': StarlitVowsTemplate,
  'pressed-botanicals': PressedBotanicalsTemplate,
  'our-love-film': OurLoveFilmTemplate,
  'anniversary-our-love-story-149': OurLoveStoryExperience,
};

export const AnniversaryTemplateRenderer = ({ templateSlug, content = {}, isPreview = false }) => {
  const Component = COMPONENT_MAP[templateSlug] || OurLoveStoryTemplate;
  const defaults = ANNIVERSARY_TEMPLATE_MAP[templateSlug]?.layout_configuration?.demo || {};
  const mergedContent = {
    ...defaults,
    ...content,
  };

  return <Component content={mergedContent} isPreview={isPreview} />;
};

export const AnniversaryTemplateThumbnail = ({ templateSlug, previewImageUrl = null }) => {
  if (previewImageUrl) {
    return (
      <img
        src={previewImageUrl}
        alt={ANNIVERSARY_TEMPLATE_MAP[templateSlug]?.name || 'Anniversary template preview'}
        className="w-full h-full object-cover"
      />
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#FBF7F0] select-none pointer-events-none">
      <div
        className="origin-top-left"
        style={{
          width: '250%',
          height: '250%',
          transform: 'scale(0.4)',
        }}
      >
        <AnniversaryTemplateRenderer templateSlug={templateSlug} isPreview={true} />
      </div>
    </div>
  );
};

export default AnniversaryTemplateRenderer;

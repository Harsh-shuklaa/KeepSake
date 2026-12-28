import React from 'react';
import BirthdayMoodboardTemplate from './BirthdayMoodboardTemplate';
import MemoryScrapbookTemplate from './MemoryScrapbookTemplate';
import SurpriseBoxTemplate from './SurpriseBoxTemplate';
import BirthdayMemoriesTemplate from './BirthdayMemoriesTemplate';
import BirthdayCelebrationTemplate from './BirthdayCelebrationTemplate';
import TheBirthdayBoxTemplate from './TheBirthdayBoxTemplate';
import TheDreamGalleryTemplate from './TheDreamGalleryTemplate';
import TheEnchantedGardenTemplate from './TheEnchantedGardenTemplate';
import NocturnalBirthdayExperience from './nocturnal/NocturnalBirthdayExperience';
import { BIRTHDAY_TEMPLATE_MAP } from '../../../lib/birthdayTemplates';

const COMPONENT_MAP = {
  'birthday-moodboard': BirthdayMoodboardTemplate,
  'birthday-scrapbook': MemoryScrapbookTemplate,
  'birthday-surprise-box': SurpriseBoxTemplate,
  'birthday-memories': BirthdayMemoriesTemplate,
  'birthday-celebration': BirthdayCelebrationTemplate,
  'birthday-box': TheBirthdayBoxTemplate,
  'birthday-dream-gallery': TheDreamGalleryTemplate,
  'birthday-enchanted-garden': TheEnchantedGardenTemplate,
  'birthday-nocturnal-luxury': NocturnalBirthdayExperience,
};

export const BirthdayTemplateRenderer = ({ templateSlug, content = {}, isPreview = false }) => {
  const Component = COMPONENT_MAP[templateSlug] || BirthdayMoodboardTemplate;
  const defaults = BIRTHDAY_TEMPLATE_MAP[templateSlug]?.layout_configuration?.demo || {};
  const mergedContent = {
    ...defaults,
    ...content,
  };

  return <Component content={mergedContent} isPreview={isPreview} />;
};

export const BirthdayTemplateThumbnail = ({ templateSlug, previewImageUrl = null }) => {
  if (previewImageUrl) {
    return (
      <img
        src={previewImageUrl}
        alt={BIRTHDAY_TEMPLATE_MAP[templateSlug]?.name || 'Birthday template preview'}
        className="w-full h-full object-cover"
      />
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-stone-100 select-none pointer-events-none">
      <div
        className="origin-top-left"
        style={{
          width: '250%',
          height: '250%',
          transform: 'scale(0.4)',
        }}
      >
        <BirthdayTemplateRenderer templateSlug={templateSlug} isPreview={true} />
      </div>
    </div>
  );
};

export default BirthdayTemplateRenderer;

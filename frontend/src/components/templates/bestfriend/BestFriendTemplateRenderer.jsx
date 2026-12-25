import React from 'react';
import OurCrazyMemoriesTemplate from './OurCrazyMemoriesTemplate';
import BestieScrapbookTemplate from './BestieScrapbookTemplate';
import FriendshipQuizTemplate from './FriendshipQuizTemplate';
import TheUnbreakableDuoTemplate from './TheUnbreakableDuoTemplate';
import OpenWhenTemplate from './OpenWhenTemplate';
import { BEST_FRIEND_TEMPLATE_MAP } from '../../../lib/bestFriendTemplates';

const COMPONENT_MAP = {
  'best-friend-crazy-memories': OurCrazyMemoriesTemplate,
  'best-friend-scrapbook': BestieScrapbookTemplate,
  'best-friend-quiz': FriendshipQuizTemplate,
  'best-friend-unbreakable-duo': TheUnbreakableDuoTemplate,
  'best-friend-open-when': OpenWhenTemplate,
};

export const BestFriendTemplateRenderer = ({ templateSlug, content = {}, isPreview = false }) => {
  const Component = COMPONENT_MAP[templateSlug] || OurCrazyMemoriesTemplate;
  const defaults = BEST_FRIEND_TEMPLATE_MAP[templateSlug]?.layout_configuration?.demo || {};
  const mergedContent = {
    ...defaults,
    ...content,
  };

  return <Component content={mergedContent} isPreview={isPreview} />;
};

export const BestFriendTemplateThumbnail = ({ templateSlug, previewImageUrl = null }) => {
  if (previewImageUrl) {
    return (
      <img
        src={previewImageUrl}
        alt={BEST_FRIEND_TEMPLATE_MAP[templateSlug]?.name || 'Best Friend template preview'}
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
        <BestFriendTemplateRenderer templateSlug={templateSlug} isPreview={true} />
      </div>
    </div>
  );
};

export default BestFriendTemplateRenderer;

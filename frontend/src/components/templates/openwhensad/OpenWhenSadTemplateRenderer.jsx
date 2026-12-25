import React from 'react';
import LittleComfortTemplate from './LittleComfortTemplate';
import WarmHugsTemplate from './WarmHugsTemplate';
import ForeverWithYouTemplate from './ForeverWithYouTemplate';
import { OPEN_WHEN_SAD_TEMPLATE_MAP } from '../../../lib/openWhenSadTemplates';

const COMPONENT_MAP = {
  'open-when-little-comfort': LittleComfortTemplate,
  'open-when-warm-hugs': WarmHugsTemplate,
  'open-when-forever-with-you': ForeverWithYouTemplate,
};

export const OpenWhenSadTemplateRenderer = ({ templateSlug, content = {}, isPreview = false }) => {
  const Component = COMPONENT_MAP[templateSlug] || LittleComfortTemplate;
  const defaults = OPEN_WHEN_SAD_TEMPLATE_MAP[templateSlug]?.layout_configuration?.demo || {};
  const mergedContent = {
    ...defaults,
    ...content,
  };

  return <Component content={mergedContent} isPreview={isPreview} />;
};

export const OpenWhenSadTemplateThumbnail = ({ templateSlug, previewImageUrl = null }) => {
  if (previewImageUrl) {
    return (
      <img
        src={previewImageUrl}
        alt={OPEN_WHEN_SAD_TEMPLATE_MAP[templateSlug]?.name || 'Open When Sad template preview'}
        className="w-full h-full object-cover"
      />
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#FAF6F0] select-none pointer-events-none">
      <div
        className="origin-top-left"
        style={{
          width: '250%',
          height: '250%',
          transform: 'scale(0.4)',
        }}
      >
        <OpenWhenSadTemplateRenderer templateSlug={templateSlug} isPreview={true} />
      </div>
    </div>
  );
};

export default OpenWhenSadTemplateRenderer;

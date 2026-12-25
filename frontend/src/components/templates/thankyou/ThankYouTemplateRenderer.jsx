import React from 'react';
import ALittleThankYouTemplate from './ALittleThankYouTemplate';
import YouMadeMyDayTemplate from './YouMadeMyDayTemplate';
import ForeverGratefulTemplate from './ForeverGratefulTemplate';
import { THANK_YOU_TEMPLATE_MAP } from '../../../lib/thankYouTemplates';

const COMPONENT_MAP = {
  'thank-you-a-little-thank-you': ALittleThankYouTemplate,
  'thank-you-you-made-my-day': YouMadeMyDayTemplate,
  'thank-you-forever-grateful': ForeverGratefulTemplate,
};

export const ThankYouTemplateRenderer = ({ templateSlug, content = {}, isPreview = false }) => {
  const Component = COMPONENT_MAP[templateSlug] || ALittleThankYouTemplate;
  const defaults = THANK_YOU_TEMPLATE_MAP[templateSlug]?.layout_configuration?.demo || {};
  const mergedContent = {
    ...defaults,
    ...content,
  };

  return <Component content={mergedContent} isPreview={isPreview} />;
};

export const ThankYouTemplateThumbnail = ({ templateSlug, previewImageUrl = null }) => {
  if (previewImageUrl) {
    return (
      <img
        src={previewImageUrl}
        alt={THANK_YOU_TEMPLATE_MAP[templateSlug]?.name || 'Thank You template preview'}
        className="w-full h-full object-cover"
      />
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#FFF9F0] select-none pointer-events-none">
      <div
        className="origin-top-left"
        style={{
          width: '250%',
          height: '250%',
          transform: 'scale(0.4)',
        }}
      >
        <ThankYouTemplateRenderer templateSlug={templateSlug} isPreview={true} />
      </div>
    </div>
  );
};

export default ThankYouTemplateRenderer;

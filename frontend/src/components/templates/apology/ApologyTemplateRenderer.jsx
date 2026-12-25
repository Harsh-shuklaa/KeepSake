import React from 'react';
import QuietNoteTemplate from './QuietNoteTemplate';
import PeaceOfferingTemplate from './PeaceOfferingTemplate';
import HeartfeltResetTemplate from './HeartfeltResetTemplate';
import { APOLOGY_TEMPLATE_MAP } from '../../../lib/apologyTemplates';
import FloatingMusicPill from '../FloatingMusicPill';

const COMPONENT_MAP = {
  'apology-quiet-note': QuietNoteTemplate,
  'apology-peace-offering': PeaceOfferingTemplate,
  'apology-heartfelt-reset': HeartfeltResetTemplate,
};

export const ApologyTemplateRenderer = ({ templateSlug, content = {}, isPreview = false }) => {
  const Component = COMPONENT_MAP[templateSlug] || QuietNoteTemplate;
  const defaults = APOLOGY_TEMPLATE_MAP[templateSlug]?.layout_configuration?.demo || {};
  const mergedContent = {
    ...defaults,
    ...content,
  };

  return (
    <>
      <Component content={mergedContent} isPreview={isPreview} />
      <FloatingMusicPill
        musicUrl={mergedContent.musicUrl}
        label={mergedContent.musicFileName || 'Soft Melody'}
        accentColor="#6E7C8E"
        isPreview={isPreview}
      />
    </>
  );
};

export const ApologyTemplateThumbnail = ({ templateSlug, previewImageUrl = null }) => {
  if (previewImageUrl) {
    return (
      <img
        src={previewImageUrl}
        alt={APOLOGY_TEMPLATE_MAP[templateSlug]?.name || 'Apology template preview'}
        className="w-full h-full object-cover"
      />
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-100 select-none pointer-events-none">
      <div
        className="origin-top-left"
        style={{
          width: '250%',
          height: '250%',
          transform: 'scale(0.4)',
        }}
      >
        <ApologyTemplateRenderer templateSlug={templateSlug} isPreview={true} />
      </div>
    </div>
  );
};

export default ApologyTemplateRenderer;

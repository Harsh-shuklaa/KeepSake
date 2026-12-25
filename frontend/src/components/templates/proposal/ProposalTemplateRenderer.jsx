import React from 'react';
import TheQuestionNoteTemplate from './TheQuestionNoteTemplate';
import OurStoryToForeverTemplate from './OurStoryToForeverTemplate';
import TheBigQuestionTemplate from './TheBigQuestionTemplate';
import { PROPOSAL_TEMPLATE_MAP } from '../../../lib/proposalTemplates';
import FloatingMusicPill from '../FloatingMusicPill';

const COMPONENT_MAP = {
  'proposal-the-question-note': TheQuestionNoteTemplate,
  'proposal-our-story-to-forever': OurStoryToForeverTemplate,
  'proposal-the-big-question': TheBigQuestionTemplate,
};

export const ProposalTemplateRenderer = ({ templateSlug, content = {}, isPreview = false }) => {
  const Component = COMPONENT_MAP[templateSlug] || TheQuestionNoteTemplate;
  const defaults = PROPOSAL_TEMPLATE_MAP[templateSlug]?.layout_configuration?.demo || {};
  const mergedContent = {
    ...defaults,
    ...content,
  };

  return (
    <>
      <Component content={mergedContent} isPreview={isPreview} />
      <FloatingMusicPill
        musicUrl={mergedContent.musicUrl}
        label={mergedContent.musicFileName || 'Our Song'}
        accentColor="#B58E3E"
        isPreview={isPreview}
      />
    </>
  );
};

export const ProposalTemplateThumbnail = ({ templateSlug, previewImageUrl = null }) => {
  if (previewImageUrl) {
    return (
      <img
        src={previewImageUrl}
        alt={PROPOSAL_TEMPLATE_MAP[templateSlug]?.name || 'Proposal template preview'}
        className="w-full h-full object-cover"
      />
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-stone-900 select-none pointer-events-none">
      <div
        className="origin-top-left"
        style={{
          width: '250%',
          height: '250%',
          transform: 'scale(0.4)',
        }}
      >
        <ProposalTemplateRenderer templateSlug={templateSlug} isPreview={true} />
      </div>
    </div>
  );
};

export default ProposalTemplateRenderer;

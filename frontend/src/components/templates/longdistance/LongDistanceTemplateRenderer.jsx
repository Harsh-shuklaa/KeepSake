import React from 'react';
import MilesApartTemplate from './MilesApartTemplate';
import CountdownToUsTemplate from './CountdownToUsTemplate';
import AcrossTimezonesTemplate from './AcrossTimezonesTemplate';
import { LONG_DISTANCE_TEMPLATE_MAP } from '../../../lib/longDistanceTemplates';
import FloatingMusicPill from '../FloatingMusicPill';

const COMPONENT_MAP = {
  'long-distance-miles-apart': MilesApartTemplate,
  'long-distance-countdown-to-us': CountdownToUsTemplate,
  'long-distance-across-timezones': AcrossTimezonesTemplate,
};

export const LongDistanceTemplateRenderer = ({ templateSlug, content = {}, isPreview = false }) => {
  const Component = COMPONENT_MAP[templateSlug] || MilesApartTemplate;
  const defaults = LONG_DISTANCE_TEMPLATE_MAP[templateSlug]?.layout_configuration?.demo || {};
  const mergedContent = {
    ...defaults,
    ...content,
  };

  return (
    <>
      <Component content={mergedContent} isPreview={isPreview} />
      <FloatingMusicPill
        musicUrl={mergedContent.musicUrl}
        label={mergedContent.musicFileName || 'Across The Miles'}
        accentColor="#4F5D8A"
        isPreview={isPreview}
      />
    </>
  );
};

export const LongDistanceTemplateThumbnail = ({ templateSlug, previewImageUrl = null }) => {
  if (previewImageUrl) {
    return (
      <img
        src={previewImageUrl}
        alt={LONG_DISTANCE_TEMPLATE_MAP[templateSlug]?.name || 'Long Distance template preview'}
        className="w-full h-full object-cover"
      />
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-900 select-none pointer-events-none">
      <div
        className="origin-top-left"
        style={{
          width: '250%',
          height: '250%',
          transform: 'scale(0.4)',
        }}
      >
        <LongDistanceTemplateRenderer templateSlug={templateSlug} isPreview={true} />
      </div>
    </div>
  );
};

export default LongDistanceTemplateRenderer;

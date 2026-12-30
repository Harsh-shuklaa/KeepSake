import React, { Suspense, lazy } from 'react';
import { resolveTemplate } from './templateRegistry';
import { AestheticGalleryRenderer } from '../components/templates/TemplateLayouts';
import { resolveMusicSelection } from '../lib/musicLibrary';
import { StudioEditProvider, EditableText } from '../components/studio/StudioEditContext';

const BirthdayTemplateRenderer = lazy(() =>
  import('../components/templates/birthday/BirthdayTemplateRenderer').then((m) => ({
    default: m.BirthdayTemplateRenderer,
  }))
);
const AnniversaryTemplateRenderer = lazy(() =>
  import('../components/templates/anniversary/AnniversaryTemplateRenderer').then((m) => ({
    default: m.AnniversaryTemplateRenderer,
  }))
);
const BestFriendTemplateRenderer = lazy(() =>
  import('../components/templates/bestfriend/BestFriendTemplateRenderer').then((m) => ({
    default: m.BestFriendTemplateRenderer,
  }))
);
const ValentineTemplateRenderer = lazy(() =>
  import('../components/templates/valentine/ValentineTemplateRenderer').then((m) => ({
    default: m.ValentineTemplateRenderer,
  }))
);
const ApologyTemplateRenderer = lazy(() =>
  import('../components/templates/apology/ApologyTemplateRenderer').then((m) => ({
    default: m.ApologyTemplateRenderer,
  }))
);
const ProposalTemplateRenderer = lazy(() =>
  import('../components/templates/proposal/ProposalTemplateRenderer').then((m) => ({
    default: m.ProposalTemplateRenderer,
  }))
);
const LongDistanceTemplateRenderer = lazy(() =>
  import('../components/templates/longdistance/LongDistanceTemplateRenderer').then((m) => ({
    default: m.LongDistanceTemplateRenderer,
  }))
);
const OpenWhenSadTemplateRenderer = lazy(() =>
  import('../components/templates/openwhensad/OpenWhenSadTemplateRenderer').then((m) => ({
    default: m.OpenWhenSadTemplateRenderer,
  }))
);
const ThankYouTemplateRenderer = lazy(() =>
  import('../components/templates/thankyou/ThankYouTemplateRenderer').then((m) => ({
    default: m.ThankYouTemplateRenderer,
  }))
);
const CongratulationsTemplateRenderer = lazy(() =>
  import('../components/templates/congratulations').then((m) => ({
    default: m.CongratulationsTemplateRenderer,
  }))
);

const TemplateChunkFallback = () => (
  <div className="w-full min-h-[240px] flex items-center justify-center bg-canvas/60 p-6">
    <div className="flex flex-col items-center gap-3">
      <div className="w-8 h-8 rounded-full border-2 border-borderWarm border-t-roseAccent animate-spin" />
      <span className="text-xs text-mutedInk">Loading template…</span>
    </div>
  </div>
);

export const RENDER_MODES = {
  HOMEPAGE_DEMO: 'homepage-demo',
  MARKETPLACE_PREVIEW: 'marketplace-preview',
  FULL_PREVIEW: 'full-preview',
  LIVE_PREVIEW: 'live-preview',
  PUBLISHED: 'published',
};

class TemplateErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Failed to render template' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 rounded-2xl bg-rose-50 border border-rose-200 text-center space-y-2">
          <p className="font-serif text-lg font-semibold text-rose-900">Template Render Error</p>
          <p className="text-xs text-rose-700">{this.state.message}</p>
        </div>
      );
    }
    return this.props.children;
  }
}

const normalizeUserContent = (resolved, userData = {}, mode) => {
  const isDemoMode =
    mode === RENDER_MODES.HOMEPAGE_DEMO ||
    mode === RENDER_MODES.MARKETPLACE_PREVIEW ||
    mode === RENDER_MODES.FULL_PREVIEW;

  const rawContent = userData?.content || userData?.templateContent || userData || {};
  const photos = Array.isArray(userData?.photos)
    ? userData.photos
    : Array.isArray(rawContent?.photos)
    ? rawContent.photos
    : [];

  const baseDefaults = isDemoMode ? resolved?.defaultContent || {} : {};

  return {
    ...baseDefaults,
    ...rawContent,
    senderName:
      rawContent.senderName ||
      userData?.senderName ||
      (isDemoMode ? baseDefaults.senderName : ''),
    recipientName:
      rawContent.recipientName ||
      userData?.receiverName ||
      userData?.recipientName ||
      (isDemoMode ? baseDefaults.recipientName : ''),
    partner1Name:
      rawContent.partner1Name ||
      userData?.senderName ||
      (isDemoMode ? baseDefaults.partner1Name : ''),
    partner2Name:
      rawContent.partner2Name ||
      userData?.receiverName ||
      (isDemoMode ? baseDefaults.partner2Name : ''),
    heading:
      rawContent.heading ||
      userData?.title ||
      (isDemoMode ? baseDefaults.heading : ''),
    photos,
    musicUrl: (() => {
      const resolvedAudio = resolveMusicSelection({
        ...(userData?.config || {}),
        musicUrl: rawContent.musicUrl || userData?.musicUrl || userData?.config?.musicUrl || '',
        musicTrackId: rawContent.musicTrackId || userData?.config?.musicTrackId || '',
        musicStoragePath: rawContent.musicStoragePath || userData?.config?.musicStoragePath || '',
        musicSource: rawContent.musicSource || userData?.config?.musicSource || '',
        musicFileName: rawContent.musicFileName || userData?.config?.musicFileName || '',
        musicEnabled: userData?.config?.musicEnabled,
      });
      return resolvedAudio.enabled ? resolvedAudio.url : '';
    })(),
    arrangement: userData?.layoutArrangement || rawContent.arrangement || 'default',
  };
};

const CoreTemplateComponent = ({ resolved, mergedContent, userData, mode }) => {
  const isPreview = mode !== RENDER_MODES.PUBLISHED;

  switch (resolved.componentKey) {
    case 'birthday':
      return (
        <BirthdayTemplateRenderer
          templateSlug={resolved.slug}
          content={mergedContent}
          isPreview={isPreview}
        />
      );

    case 'anniversary':
      return (
        <AnniversaryTemplateRenderer
          templateSlug={resolved.slug}
          content={mergedContent}
          isPreview={isPreview}
        />
      );

    case 'best-friend':
      return (
        <BestFriendTemplateRenderer
          templateSlug={resolved.slug}
          content={mergedContent}
          isPreview={isPreview}
        />
      );

    case 'apology':
      return (
        <ApologyTemplateRenderer
          templateSlug={resolved.slug}
          content={mergedContent}
          isPreview={isPreview}
        />
      );

    case 'proposal':
      return (
        <ProposalTemplateRenderer
          templateSlug={resolved.slug}
          content={mergedContent}
          isPreview={isPreview}
        />
      );

    case 'long-distance':
      return (
        <LongDistanceTemplateRenderer
          templateSlug={resolved.slug}
          content={mergedContent}
          isPreview={isPreview}
        />
      );

    case 'open-when-sad':
      return (
        <OpenWhenSadTemplateRenderer
          templateSlug={resolved.slug}
          content={mergedContent}
          isPreview={isPreview}
        />
      );

    case 'thank-you':
      return (
        <ThankYouTemplateRenderer
          templateSlug={resolved.slug}
          content={mergedContent}
          isPreview={isPreview}
        />
      );

    case 'congratulations':
      return (
        <CongratulationsTemplateRenderer
          templateSlug={resolved.slug}
          content={mergedContent}
          isPreview={isPreview}
          planId={userData?.planId || userData?.config?.planId || null}
        />
      );

    case 'valentine': {
      const surprisePayload = {
        id: userData?.id || 'preview',
        senderName: mergedContent.senderName,
        receiverName: mergedContent.recipientName,
        title: mergedContent.heading,
        photos: mergedContent.photos,
        config: {
          ...(userData?.config || {}),
          templateSlug: resolved.slug,
          templateContent: mergedContent,
          musicUrl: mergedContent.musicUrl,
        },
      };
      return (
        <ValentineTemplateRenderer
          templateSlug={resolved.slug}
          surprise={surprisePayload}
          isPreview={isPreview}
        />
      );
    }

    case 'aesthetic':
    default: {
      const palette = resolved.stylingConfiguration?.palette || { bg: '#FAF8F5', text: '#24211F', accent: '#D96C83' };
      return (
        <div
          className="min-h-full p-5 sm:p-10 space-y-8"
          style={{ backgroundColor: palette.bg, color: palette.text }}
        >
          {mergedContent.heading && (
            <div className="text-center space-y-2">
              <EditableText fieldKey="heading" label="Heading" as="h1" className="font-serif text-3xl sm:text-5xl font-semibold">
                {mergedContent.heading}
              </EditableText>
              {mergedContent.message && (
                <EditableText fieldKey="message" label="Message" as="p" multiline className="text-sm sm:text-base opacity-80 max-w-xl mx-auto">
                  {mergedContent.message}
                </EditableText>
              )}
            </div>
          )}
          <AestheticGalleryRenderer
            layout={resolved.componentId || resolved.slug}
            photos={mergedContent.photos}
            arrangement={mergedContent.arrangement}
            previewMode={isPreview}
          />
        </div>
      );
    }
  }
};

const DECORATION_MOTIFS = {
  hearts: ['♥', '♡', '♥', '♡'],
  stars: ['✦', '★', '✧', '✦'],
  flowers: ['✿', '❀', '❁', '✿'],
  balloons: ['🎈', '✨', '🎈', '🎉'],
  sparkles: ['✨', '⋆', '✧', '✨'],
};

const DecorationOverlay = ({ decorations }) => {
  if (!decorations?.enabled) return null;
  const motifKey = decorations.type || 'hearts';
  const glyphs = DECORATION_MOTIFS[motifKey] || DECORATION_MOTIFS.hearts;
  const opacity = Number.isFinite(Number(decorations.opacity))
    ? Math.min(1, Math.max(0.15, Number(decorations.opacity)))
    : 0.55;
  const position = decorations.position || 'corners';

  const spots =
    position === 'top'
      ? [
          'top-4 left-8 text-2xl -rotate-12',
          'top-6 left-1/4 text-lg rotate-6',
          'top-5 right-1/4 text-xl -rotate-6',
          'top-4 right-8 text-2xl rotate-12',
        ]
      : position === 'scatter'
      ? [
          'top-10 left-6 text-2xl -rotate-12',
          'top-1/3 right-8 text-xl rotate-12',
          'bottom-1/3 left-10 text-lg rotate-6',
          'bottom-10 right-10 text-2xl -rotate-6',
        ]
      : [
          'top-4 left-5 text-2xl -rotate-12',
          'top-4 right-5 text-2xl rotate-12',
          'bottom-4 left-5 text-2xl rotate-6',
          'bottom-4 right-5 text-2xl -rotate-6',
        ];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden select-none"
      style={{ opacity }}
    >
      {spots.map((cls, i) => (
        <span
          key={i}
          className={`absolute ${cls} text-[#D96C83] drop-shadow-sm`}
        >
          {glyphs[i % glyphs.length]}
        </span>
      ))}
    </div>
  );
};

const getCustomBackgroundStyle = (bg) => {
  if (!bg || (!bg.color && !bg.gradient && !bg.imageUrl)) return null;
  if (bg.imageUrl) {
    return {
      backgroundImage: `linear-gradient(rgba(255,255,255,0.22), rgba(255,255,255,0.22)), url(${bg.imageUrl})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    };
  }
  if (bg.gradient) {
    return { backgroundImage: bg.gradient };
  }
  if (bg.color) {
    return { backgroundColor: bg.color };
  }
  return null;
};

const TemplateSurfaceWrapper = ({ mergedContent, children }) => {
  const customBgStyle = getCustomBackgroundStyle(mergedContent?._background);
  const decorations = mergedContent?._decorations;

  if (!customBgStyle && !decorations?.enabled) {
    return children;
  }

  return (
    <div className="relative overflow-hidden" style={customBgStyle || undefined}>
      {customBgStyle && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 opacity-100"
          style={customBgStyle}
        />
      )}
      <div className="relative z-10">{children}</div>
      <DecorationOverlay decorations={decorations} />
    </div>
  );
};

/**
 * UniversalTemplateRenderer
 * Single reusable rendering engine across all 5 modes:
 * 1. homepage-demo
 * 2. marketplace-preview
 * 3. full-preview
 * 4. live-preview
 * 5. published
 */
const UniversalTemplateRenderer = ({
  templateId,
  templateConfig = null,
  userData = {},
  mode = RENDER_MODES.FULL_PREVIEW,
  studioEdit = null,
}) => {
  const resolved = resolveTemplate(templateId, templateConfig);

  if (!resolved) {
    return (
      <div className="p-8 rounded-2xl bg-canvas border border-borderWarm text-center space-y-2">
        <p className="font-serif text-xl font-semibold text-charcoal">Template Not Found</p>
        <p className="text-xs text-mutedInk">
          No registered template matches “{String(templateId || 'unknown')}”.
        </p>
      </div>
    );
  }

  const mergedContent = normalizeUserContent(resolved, userData, mode);

  // Compact scaled viewport for Marketplace cards & Homepage Mini Demo
  if (mode === RENDER_MODES.MARKETPLACE_PREVIEW) {
    return (
      <TemplateErrorBoundary>
        <div className="relative w-full h-full overflow-hidden select-none pointer-events-none bg-white">
          <div
            className="origin-top-left"
            style={{
              width: '200%',
              height: '200%',
              transform: 'scale(0.5)',
            }}
          >
            <Suspense fallback={<TemplateChunkFallback />}>
              <CoreTemplateComponent
                resolved={resolved}
                mergedContent={mergedContent}
                userData={userData}
                mode={mode}
              />
            </Suspense>
          </div>
        </div>
      </TemplateErrorBoundary>
    );
  }

  if (mode === RENDER_MODES.HOMEPAGE_DEMO) {
    return (
      <TemplateErrorBoundary>
        <div className="relative w-full h-[360px] overflow-hidden rounded-2xl border border-borderWarm bg-white">
          <div className="h-full overflow-y-auto">
            <Suspense fallback={<TemplateChunkFallback />}>
              <CoreTemplateComponent
                resolved={resolved}
                mergedContent={mergedContent}
                userData={userData}
                mode={mode}
              />
            </Suspense>
          </div>
        </div>
      </TemplateErrorBoundary>
    );
  }

  // Full Preview, Live Preview, and Published Website render full-scale original component
  return (
    <TemplateErrorBoundary>
      <StudioEditProvider
        isEditable={Boolean(studioEdit?.isEditable)}
        selectedElement={studioEdit?.selectedElement || null}
        onSelectElement={studioEdit?.onSelectElement}
        onClearSelection={studioEdit?.onClearSelection}
        updateField={studioEdit?.updateField || null}
        updateTextStyle={studioEdit?.updateTextStyle || null}
        stylesMap={mergedContent?._styles || {}}
        animationsMap={mergedContent?._animations || {}}
      >
        <TemplateSurfaceWrapper mergedContent={mergedContent}>
          <Suspense fallback={<TemplateChunkFallback />}>
            <CoreTemplateComponent
              resolved={resolved}
              mergedContent={mergedContent}
              userData={userData}
              mode={mode}
            />
          </Suspense>
        </TemplateSurfaceWrapper>
      </StudioEditProvider>
    </TemplateErrorBoundary>
  );
};

export default UniversalTemplateRenderer;

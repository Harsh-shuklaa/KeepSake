import { Link } from 'react-router-dom';
import { Camera, Music, Clock, Eye, Sparkles } from 'lucide-react';
import { formatInr, getTemplatePlanAvailability, isTemplateAvailable } from '../../lib/pricing';
import { isTemplateReadyForCustomize } from '../../engine/templateRegistry';

const getCardClasses = (cardStyle) => {
  const base = 'overflow-hidden flex flex-col transition-all duration-300';
  switch (cardStyle) {
    case 'playful-polaroid':
      return `${base} rounded-3xl border-2 hover:-translate-y-1 shadow-sm`;
    case 'bento-sticker':
      return `${base} rounded-[1.75rem] border-2 hover:-rotate-1 shadow-sm`;
    case 'editorial-framed':
      return `${base} rounded-2xl border hover:shadow-md`;
    case 'champagne-bordered':
      return `${base} rounded-2xl border hover:shadow-md`;
    case 'minimal-paper':
      return `${base} rounded-xl border`;
    case 'glass-starlight':
    case 'horizon-card':
      return `${base} rounded-3xl border backdrop-blur-md hover:-translate-y-1`;
    case 'obsidian-gold':
      return `${base} rounded-2xl border hover:shadow-xl`;
    case 'heirloom-frame':
      return `${base} rounded-3xl border p-1.5`;
    case 'pastel-pill':
      return `${base} rounded-[2rem] border hover:-translate-y-1`;
    default:
      return `${base} rounded-2xl border`;
  }
};

const OccasionTemplateCard = ({ template, occasionSlug, design, featured = false }) => {
  const layoutCfg = template.layout_configuration || {};
  const palette = layoutCfg.palette || { bg: design.backgroundColor, accent: design.primaryColor };
  const demo = layoutCfg.demo || { title: template.name, subtitle: template.description };
  const opts = template.customization_options || {};
  const availability = getTemplatePlanAvailability(template);
  const thumb = template.thumbnail_url || template.preview_image_url;
  const isTplDark = palette.bg === '#1C1917' || palette.bg === '#0F172A' || palette.bg === '#140C0F' || palette.bg === '#111827' || palette.bg === '#1E1B4B';

  const maxPhotos = opts.maxPhotos ?? 40;
  const allowMusic = opts.allowMusic ?? true;
  const allowTimeline = opts.allowTimeline ?? true;
  const isReady = isTemplateAvailable(template) && isTemplateReadyForCustomize(template);

  return (
    <article
      className={`${getCardClasses(design.cardStyle, featured)} ${
        featured ? 'md:col-span-1' : ''
      }`}
      style={{
        backgroundColor: design.surfaceColor,
        borderColor: availability.minPlanId === 'ultimate' ? design.primaryColor : design.borderColor,
      }}
    >
      {/* Thumbnail or Live Styled Mini-Preview */}
      <div
        className={`relative overflow-hidden ${featured ? 'h-52' : 'h-44'} ${
          design.cardStyle === 'heirloom-frame' ? 'rounded-2xl' : ''
        }`}
        style={{ backgroundColor: palette.bg || design.backgroundColor }}
      >
        {thumb ? (
          <img
            src={thumb}
            alt={template.name}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div
            className="w-full h-full p-5 flex flex-col items-center justify-center text-center relative"
            style={{ color: isTplDark ? '#FAF8F5' : '#24211F' }}
          >
            <div
              className="w-10 h-1 rounded-full mb-3 opacity-70"
              style={{ backgroundColor: palette.accent || design.primaryColor }}
            />
            <p
              className="text-xl font-semibold line-clamp-1"
              style={{ fontFamily: design.headingFontCss }}
            >
              {demo.title || template.name}
            </p>
            <p className="text-[11px] opacity-75 mt-1 line-clamp-2 max-w-[220px]">
              {demo.subtitle || template.description}
            </p>
          </div>
        )}

        {/* Global Pricing Pill */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          {!isReady ? (
            <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-stone-900/85 text-white">
              Coming Soon
            </span>
          ) : template.is_featured ? (
            <span
              className="px-2 py-1 rounded-full text-[10px] font-semibold"
              style={{ backgroundColor: design.accentColor, color: '#1F1712' }}
            >
              Featured
            </span>
          ) : null}
        </div>

        {/* Starting Price Pill */}
        <div
          className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-bold shadow-sm"
          style={{
            backgroundColor: !isReady
              ? 'rgba(28,25,23,0.9)'
              : design.isDark
              ? 'rgba(15,23,42,0.88)'
              : 'rgba(255,255,255,0.92)',
            color: !isReady ? '#FFFFFF' : design.textColor,
          }}
        >
          {isReady ? availability.badgeLabel : 'Coming Soon'}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <h3
            className="text-xl font-semibold leading-snug"
            style={{ fontFamily: design.headingFontCss, color: design.textColor }}
          >
            {template.name}
          </h3>
          <p className="text-xs leading-relaxed line-clamp-2" style={{ color: design.mutedColor }}>
            {template.description}
          </p>

          {/* Available Global Plans */}
          <p className="text-[11px] font-medium pt-0.5" style={{ color: design.mutedColor }}>
            {availability.availabilityLabel}
          </p>
          <div className="flex flex-wrap gap-1">
            {availability.plans.map((plan) => (
              <span
                key={plan.id}
                className="px-2 py-0.5 rounded-full text-[10px] font-medium border"
                style={{
                  borderColor: plan.is_recommended ? design.primaryColor : design.borderColor,
                  color: design.textColor,
                  backgroundColor: plan.is_recommended
                    ? (design.isDark ? 'rgba(255,255,255,0.1)' : `${design.primaryColor}14`)
                    : 'transparent',
                }}
              >
                {plan.name} {formatInr(plan.price_paise)}
              </span>
            ))}
          </div>

          {/* Customization Capabilities */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px]"
              style={{
                backgroundColor: design.isDark ? 'rgba(255,255,255,0.06)' : `${design.primaryColor}12`,
                color: design.mutedColor,
              }}
            >
              <Camera size={11} /> {maxPhotos} photos
            </span>
            {allowMusic && (
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px]"
                style={{
                  backgroundColor: design.isDark ? 'rgba(255,255,255,0.06)' : `${design.primaryColor}12`,
                  color: design.mutedColor,
                }}
              >
                <Music size={11} /> Music
              </span>
            )}
            {allowTimeline && (
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px]"
                style={{
                  backgroundColor: design.isDark ? 'rgba(255,255,255,0.06)' : `${design.primaryColor}12`,
                  color: design.mutedColor,
                }}
              >
                <Clock size={11} /> Timeline
              </span>
            )}
          </div>
        </div>

        {/* CTAs */}
        <div className="flex gap-2 pt-1">
          {isReady ? (
            <>
              <Link
                to={`/templates/${template.slug}/demo`}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-semibold transition"
                style={{
                  borderColor: design.borderColor,
                  color: design.textColor,
                  backgroundColor: design.isDark ? 'rgba(255,255,255,0.04)' : 'transparent',
                }}
              >
                <Eye size={13} /> Preview
              </Link>
              <Link
                to={`/create?occasion=${occasionSlug}&template=${template.slug || template.id}`}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold transition"
                style={{
                  backgroundColor: design.primaryColor,
                  color: design.isDark ? '#0F172A' : '#FFFFFF',
                }}
              >
                <Sparkles size={13} /> Customize
              </Link>
            </>
          ) : (
            <span
              aria-disabled="true"
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold border opacity-60 cursor-not-allowed select-none"
              style={{
                borderColor: design.borderColor,
                color: design.mutedColor,
              }}
            >
              Coming Soon
            </span>
          )}
        </div>
      </div>
    </article>
  );
};

export default OccasionTemplateCard;

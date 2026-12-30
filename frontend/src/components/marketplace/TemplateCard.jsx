import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Eye, Wand2, Sparkles, Clock, Check, Camera, Music, Crown } from 'lucide-react';
import UniversalTemplateRenderer from '../../engine/UniversalTemplateRenderer';
import { validateTemplateDefinition } from '../../engine/templateRegistry';
import {
  GLOBAL_PLANS,
  getPlanById,
  getTemplatePlanAvailability,
  isTemplateAvailable,
} from '../../lib/pricing';

const TIER_BADGES = {
  basic: 'bg-stone-100 text-charcoal',
  mini: 'bg-stone-100 text-charcoal',
  classic: 'bg-roseSoft text-roseAccent',
  premium: 'bg-lavenderSoft text-lavenderAccent',
  ultimate: 'bg-charcoal text-[#D4AF37]',
  luxury: 'bg-charcoal text-[#D4AF37]',
};

const TIER_DISPLAY_LABELS = {
  basic: 'Basic · ₹49',
  premium: 'Premium · ₹79',
  ultimate: 'Ultimate · ₹99',
};

const TemplateCard = ({
  template,
  occasionName = '',
  isFavorite = false,
  onToggleFavorite = null,
}) => {
  const [imgError, setImgError] = useState(false);
  const validation = validateTemplateDefinition(template);
  const isAvailable = isTemplateAvailable(template) && validation.valid;
  const availability = getTemplatePlanAvailability(template.raw || template);
  const tier = availability.minPlanId;
  const priceInr = availability.startingPriceInr;
  const isSignature = priceInr > 99;
  const tierPricePill = isSignature ? `Signature · ₹${priceInr}` : (TIER_DISPLAY_LABELS[tier] || `₹${priceInr}`);
  const occSlug = template.occasionSlug && template.occasionSlug !== 'general' ? template.occasionSlug : '';
  const rawTpl = template.raw || template;
  const custOpts = rawTpl.customization_options || {};
  const planObj = getPlanById(GLOBAL_PLANS, tier);
  const maxPhotos = custOpts.maxPhotos ?? planObj?.max_photos ?? 6;
  const allowMusic = custOpts.allowMusic ?? planObj?.allow_music ?? false;
  const allowTimeline = custOpts.allowTimeline ?? planObj?.allow_timeline ?? false;
  const featureBullets = Array.isArray(template.supportedFeatures) && template.supportedFeatures.length > 0
    ? template.supportedFeatures
    : Array.isArray(rawTpl.includedFeatures)
    ? rawTpl.includedFeatures
    : [];

  return (
    <div className={`overflow-hidden flex flex-col transition-all duration-200 group bg-white rounded-2xl border shadow-[0_2px_12px_rgba(37,34,31,0.04)] ${
      !isAvailable
        ? 'border-borderWarm/80 opacity-90'
        : isSignature
        ? 'border-[#C6A46D] ring-1 ring-[#C6A46D]/30 hover:border-[#9E7B42] hover:shadow-[0_12px_32px_rgba(37,34,31,0.08)] hover:-translate-y-0.5'
        : 'border-borderWarm hover:border-charcoal hover:shadow-[0_12px_32px_rgba(37,34,31,0.08)] hover:-translate-y-0.5'
    }`}>
      {/* Actual Template Visual Preview */}
      <div className="h-60 relative overflow-hidden bg-canvas">
        {template.thumbnail && !imgError ? (
          <img
            src={template.thumbnail}
            alt={template.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-500"
          />
        ) : (
          <div className="absolute inset-0">
            <UniversalTemplateRenderer
              templateId={template.slug}
              templateConfig={template.raw || template}
              mode="marketplace-preview"
            />
          </div>
        )}

        <div className="relative z-10 p-3.5 flex items-center justify-between gap-2">
          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm ${
            isSignature
              ? 'bg-charcoal/95 text-[#F2CA50] border border-[#C6A46D]/50'
              : TIER_BADGES[tier] || TIER_BADGES.classic
          }`}>
            {isSignature && <Crown size={10} aria-hidden="true" />}
            {isSignature ? 'Signature' : (template.category || tier)}
          </span>

          <div className="flex items-center gap-1.5">
            {isAvailable && onToggleFavorite && (
              <button
                type="button"
                onClick={onToggleFavorite}
                aria-pressed={isFavorite}
                className="p-1.5 rounded-full bg-white/95 border border-borderWarm hover:scale-105 transition shadow-sm"
                aria-label={isFavorite ? `Remove ${template.name} from favorites` : `Save ${template.name} to favorites`}
              >
                <Heart size={13} className={isFavorite ? 'fill-roseAccent text-roseAccent' : 'text-charcoal'} />
              </button>
            )}
            {isAvailable ? (
              <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border shadow-sm ${
                isSignature
                  ? 'bg-gradient-to-r from-[#25221F] to-[#3A3027] text-[#F2CA50] border-[#C6A46D]'
                  : tier === 'ultimate'
                  ? 'bg-charcoal text-[#D4AF37] border-charcoal'
                  : tier === 'premium'
                  ? 'bg-lavenderSoft text-lavenderAccent border-lavenderAccent/30'
                  : 'bg-white/95 border-borderWarm text-charcoal'
              }`}>
                {tierPricePill}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-stone-900/90 text-white border border-stone-800 shadow-sm">
                <Clock size={11} aria-hidden="true" /> Coming Soon
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-roseAccent">
              {occasionName || (occSlug ? occSlug.replace(/-/g, ' ') : 'All Occasions')}
            </p>
            {template.isFeatured && (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700">
                <Sparkles size={11} /> Featured
              </span>
            )}
          </div>

          <h3 className="font-serif text-xl font-semibold text-charcoal mt-1">{template.name}</h3>
          <p className="text-[11px] font-medium text-mutedInk mt-0.5">
            {isAvailable ? availability.availabilityLabel : 'Coming Soon'}
          </p>
          <p className="text-xs text-mutedInk mt-1.5 line-clamp-2 leading-relaxed">{template.description}</p>

          {/* Key Tier Capabilities */}
          <div className="flex flex-wrap gap-1.5 mt-3">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-canvas text-charcoal border border-borderWarm">
              <Camera size={10} /> {maxPhotos} photos
            </span>
            {allowMusic && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-lavenderSoft/70 text-lavenderAccent border border-lavenderAccent/20">
                <Music size={10} /> Music
              </span>
            )}
            {allowTimeline && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                <Clock size={10} /> Timeline
              </span>
            )}
          </div>

          {/* What's Included in this Tier */}
          {featureBullets.length > 0 && (
            <ul className="mt-3 pt-2.5 border-t border-borderWarm/70 space-y-1">
              {featureBullets.slice(0, 3).map((feat, idx) => (
                <li key={idx} className="flex items-start gap-1.5 text-[11px] text-charcoal/85 leading-snug">
                  <Check size={12} className="text-emerald-600 shrink-0 mt-0.5" />
                  <span className="line-clamp-1">{feat}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Actions */}
        {isAvailable ? (
          <div className="flex gap-2.5">
            <Link
              to={`/templates/${template.slug}/demo`}
              className="flex-1 py-2.5 text-center rounded-xl border border-borderWarm text-xs font-semibold text-charcoal hover:border-charcoal transition inline-flex items-center justify-center gap-1.5"
            >
              <Eye size={13} /> Preview
            </Link>
            <Link
              to={`/create?template=${template.slug}&tier=${tier}${occSlug ? `&occasion=${occSlug}` : ''}`}
              className="flex-1 py-2.5 text-center rounded-xl bg-charcoal text-white text-xs font-semibold hover:bg-roseAccent transition inline-flex items-center justify-center gap-1.5"
            >
              <Wand2 size={13} /> Customize
            </Link>
          </div>
        ) : (
          <div
            aria-disabled="true"
            className="py-2.5 px-3 rounded-xl bg-stone-100 text-mutedInk text-xs font-semibold text-center inline-flex items-center justify-center gap-1.5 cursor-not-allowed select-none"
          >
            <Clock size={13} /> Coming Soon
          </div>
        )}
      </div>
    </div>
  );
};

export default TemplateCard;

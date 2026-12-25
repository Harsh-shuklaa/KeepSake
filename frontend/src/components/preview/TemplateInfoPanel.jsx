import { Link } from 'react-router-dom';
import {
  Check,
  Sparkles,
  Layers,
  Music,
  PlayCircle,
  Camera,
  SlidersHorizontal,
} from 'lucide-react';
import { getTemplatePlanAvailability } from '../../lib/pricing';

const formatLabel = (raw) =>
  String(raw || '')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

const TemplateInfoPanel = ({
  template,
  occasionName = '',
  sections = [],
  features = [],
  styleTags = [],
  supportsAnimation = true,
  supportsMusic = false,
  customizeUrl = '/create',
}) => {
  const availability = getTemplatePlanAvailability(template?.raw || template);
  const custOpts = template?.raw?.customization_options || template?.customization_options || {};
  const maxPhotos = Number(custOpts.maxPhotos) || 0;
  const editableFieldsCount = Array.isArray(custOpts.fields) ? custOpts.fields.length : 0;

  const specs = [
    sections.length > 1
      ? { icon: Layers, label: 'Pages / Sections', value: `${sections.length}` }
      : null,
    maxPhotos > 0
      ? { icon: Camera, label: 'Photo Capacity', value: `Up to ${maxPhotos}` }
      : null,
    supportsAnimation
      ? { icon: PlayCircle, label: 'Animations', value: 'Included' }
      : null,
    supportsMusic
      ? { icon: Music, label: 'Music', value: 'Supported' }
      : null,
    editableFieldsCount > 0
      ? { icon: SlidersHorizontal, label: 'Editable Options', value: `${editableFieldsCount} fields` }
      : null,
  ].filter(Boolean);

  return (
    <aside className="bg-white border border-borderWarm rounded-3xl p-6 sm:p-7 shadow-[0_12px_40px_-24px_rgba(37,34,31,0.14)] space-y-6 lg:sticky lg:top-24">
      {/* Occasion & Price Header */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-semibold tracking-wide uppercase bg-canvas border border-borderWarm text-mutedInk">
            {occasionName || 'Digital Keepsake'}
          </span>
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold tracking-wide ${
              availability.minPlanId === 'ultimate'
                ? 'bg-charcoal text-[#D4AF37]'
                : availability.minPlanId === 'premium'
                ? 'bg-lavenderSoft text-lavenderAccent'
                : 'bg-roseSoft text-roseAccent'
            }`}
          >
            {availability.minPlanId === 'basic'
              ? 'All 3 Plans'
              : availability.minPlanId === 'premium'
              ? 'Premium+'
              : 'Ultimate'}
          </span>
        </div>

        <h1 className="font-serif text-3xl sm:text-[34px] font-semibold text-charcoal leading-tight tracking-tight">
          {template.name}
        </h1>

        <p className="text-sm text-mutedInk leading-relaxed">{template.description}</p>

        {styleTags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {styleTags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-canvas text-charcoal/85 border border-borderWarm/80"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Price Block */}
      <div className="p-4 rounded-2xl bg-canvas/80 border border-borderWarm/80 flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-mutedInk">
            Template Price
          </p>
          <p className="text-2xl font-bold text-charcoal tracking-tight mt-0.5">
            ₹{availability.startingPriceInr}
            <span className="text-xs font-medium text-mutedInk ml-1.5">
              {availability.minPlanId === 'basic' ? 'starting' : 'onwards'}
            </span>
          </p>
        </div>
        <p className="text-[11px] text-mutedInk text-right max-w-[150px] leading-snug">
          {availability.availabilityLabel}
        </p>
      </div>

      {/* Primary Customize CTA */}
      <div className="space-y-2">
        <Link
          to={customizeUrl}
          className="w-full py-3.5 px-5 rounded-2xl bg-charcoal text-white text-sm font-semibold hover:bg-roseAccent transition-colors shadow-sm flex items-center justify-center gap-2"
        >
          <Sparkles size={16} />
          Customize This Template
        </Link>
        <p className="text-[11px] text-center text-mutedInk">
          Personalize names, photos & message before choosing a plan.
        </p>
      </div>

      {/* Capabilities Snapshot (only shows applicable items) */}
      {specs.length > 0 && (
        <div className="pt-5 border-t border-borderWarm/80">
          <h2 className="text-[11px] font-semibold uppercase tracking-widest text-mutedInk mb-3">
            Template Details
          </h2>
          <div className="grid grid-cols-2 gap-2.5">
            {specs.map(({ icon: Icon, label, value }) => (
              <div
                key={label}
                className="p-2.5 rounded-xl bg-canvas/60 border border-borderWarm/60 flex items-start gap-2"
              >
                <Icon size={14} className="text-roseAccent shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-[10px] text-mutedInk leading-tight">{label}</p>
                  <p className="text-xs font-semibold text-charcoal mt-0.5 truncate">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Customization Options / Included Features */}
      {features.length > 0 && (
        <div className="pt-5 border-t border-borderWarm/80">
          <h2 className="text-[11px] font-semibold uppercase tracking-widest text-mutedInk mb-3">
            Customization & Included Features
          </h2>
          <ul className="space-y-2">
            {features.slice(0, 6).map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-xs sm:text-[13px] text-charcoal/90 leading-snug">
                <Check size={14} className="text-roseAccent shrink-0 mt-0.5" />
                <span>{formatLabel(item)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  );
};

export default TemplateInfoPanel;

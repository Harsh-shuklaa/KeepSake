import { ArrowRight, Edit3, Music, CalendarHeart, User, Sparkles } from 'lucide-react';
import SurpriseRenderer from '../SurpriseRenderer';
import { formatInr } from '../../lib/pricing';

export default function PreviewStep({
  surprise,
  giftTitle,
  receiverName,
  senderName,
  occasionLabel,
  templateName,
  templatePricePaise = 4900,
  editUrl,
  onContinue,
}) {
  const hasMusic = Boolean(
    surprise?.config?.musicEnabled &&
      (surprise?.config?.musicTrackId || surprise?.config?.musicStoragePath || surprise?.config?.musicUrl)
  );
  const photoCount = Array.isArray(surprise?.photos) ? surprise.photos.filter(Boolean).length : 0;

  return (
    <section className="flex flex-col gap-5 sm:gap-6">
      {/* Compact Heading Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-stitchSecondary px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-charcoal">
            <Sparkles size={12} aria-hidden="true" />
            Final Gift Preview
          </span>
          <h1 className="font-serif text-2xl sm:text-4xl font-medium text-charcoal mt-2">
            {giftTitle}
          </h1>
          <p className="text-sm text-mutedInk mt-1">
            Review the exact experience your recipient will open before proceeding to payment.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-mutedInk">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-charcoal text-white px-3.5 py-1.5 font-semibold tabular-nums">
            {formatInr(templatePricePaise)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-borderWarm px-3 py-1.5 text-charcoal">
            <CalendarHeart size={13} className="text-roseAccent" aria-hidden="true" />
            {occasionLabel || 'Digital Gift'}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-borderWarm px-3 py-1.5 text-charcoal">
            <User size={13} className="text-mutedInk" aria-hidden="true" />
            To {receiverName}
          </span>
          {hasMusic && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-lavenderSoft border border-lavenderAccent/20 px-3 py-1.5 text-lavenderAccent font-medium">
              <Music size={12} aria-hidden="true" />
              Music Added
            </span>
          )}
        </div>
      </div>

      {/* Focused Live Template Preview Frame */}
      <div className="rounded-3xl bg-white border border-borderWarm shadow-[0_10px_34px_rgba(37,34,31,0.06)] overflow-hidden flex flex-col">
        <div className="px-4 sm:px-5 py-2.5 bg-surfaceLow border-b border-borderWarm flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-stitchAccent" />
            <span className="w-2.5 h-2.5 rounded-full bg-stitchGold" />
            <span className="w-2.5 h-2.5 rounded-full bg-borderWarm" />
          </div>
          <span className="text-[11px] font-medium text-mutedInk truncate">
            {templateName ? `${templateName} · ` : ''}Live Preview ({photoCount}{' '}
            {photoCount === 1 ? 'photo' : 'photos'})
          </span>
          <span className="text-[11px] text-mutedInk hidden sm:inline">
            From {senderName || 'You'}
          </span>
        </div>

        <div className="max-h-[54vh] min-h-[340px] overflow-y-auto bg-canvas">
          {surprise ? (
            <SurpriseRenderer
              surprise={surprise}
              isPreview={true}
              previewMode={true}
              showIntroGate={false}
            />
          ) : (
            <div className="h-[340px] flex items-center justify-center p-6 text-center text-sm text-mutedInk">
              No gift draft loaded. Return to the editor to create your gift.
            </div>
          )}
        </div>
      </div>

      {/* Focused Step Footer */}
      <div className="sticky bottom-0 z-20 -mx-5 px-5 py-3.5 bg-canvas/95 backdrop-blur-md border-t border-borderWarm sm:static sm:mx-0 sm:px-0 sm:py-0 sm:bg-transparent sm:border-0 pb-safe flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-4">
        <a
          href={editUrl}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-charcoal bg-white text-charcoal px-6 py-3 text-sm font-medium hover:bg-stitchSecondary transition"
        >
          <Edit3 size={15} aria-hidden="true" />
          <span>Edit Gift</span>
        </a>

        <button
          type="button"
          onClick={onContinue}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-stitchAccent text-charcoal px-8 py-3.5 text-[15px] font-semibold shadow-sm hover:-translate-y-0.5 transition-transform"
        >
          <span>Continue to Payment ({formatInr(templatePricePaise)})</span>
          <ArrowRight size={17} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

import { ArrowLeft, ArrowRight, Check, Sparkles, Lock } from 'lucide-react';
import { formatInr } from '../../lib/pricing';

export default function PlanStep({
  plans = [],
  availablePlanIds = ['basic', 'premium', 'ultimate'],
  selectedPlanId,
  specialPricePaise = 0,
  onSelectPlan,
  onBack,
  onContinue,
}) {
  const activePlan = plans.find((p) => p.id === selectedPlanId) || plans[0];

  return (
    <section className="flex flex-col gap-6 sm:gap-8">
      <div className="text-center max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-stitchSecondary px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-charcoal">
          <Sparkles size={12} aria-hidden="true" />
          Step 02 · Choose Your Plan
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-charcoal mt-2.5">
          Pick the Right Keepsake Plan
        </h1>
        <p className="text-sm sm:text-base text-mutedInk mt-1.5">
          One-time payment per gift. No subscriptions or hidden fees.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 items-stretch">
        {plans.map((plan) => {
          const isAvailable = availablePlanIds.includes(plan.id);
          const isSelected = selectedPlanId === plan.id;
          const isRecommended = Boolean(plan.is_recommended || plan.id === 'premium');
          const effectivePaise = Math.max(Number(plan.price_paise || 0), Number(specialPricePaise || 0));
          const validityDays = Number(plan.validity_days || 180);
          const validityLabel = validityDays >= 365 ? '1 full year' : `${validityDays} days`;

          return (
            <button
              key={plan.id}
              type="button"
              disabled={!isAvailable}
              onClick={() => isAvailable && onSelectPlan(plan.id)}
              aria-pressed={isSelected}
              className={`relative text-left h-full rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-5 transition-all duration-150 ${
                !isAvailable
                  ? 'bg-surfaceLow/60 border border-borderWarm opacity-60 cursor-not-allowed'
                  : isSelected
                  ? 'bg-white border-2 border-charcoal shadow-[0_12px_32px_rgba(37,34,31,0.09)] -translate-y-0.5'
                  : isRecommended
                  ? 'bg-white border-2 border-stitchGold/80 hover:border-charcoal hover:-translate-y-0.5'
                  : 'bg-white border border-borderWarm hover:border-charcoal hover:-translate-y-0.5'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-mutedInk">
                    {plan.name}
                  </span>
                  {!isAvailable ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-white border border-borderWarm px-2.5 py-0.5 text-[10px] font-semibold text-mutedInk">
                      <Lock size={10} aria-hidden="true" /> Unavailable
                    </span>
                  ) : isSelected ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-charcoal text-white px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                      <Check size={11} aria-hidden="true" /> Selected
                    </span>
                  ) : isRecommended ? (
                    <span className="rounded-full bg-stitchGold text-charcoal px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                      Recommended
                    </span>
                  ) : null}
                </div>

                <div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-serif text-4xl font-medium text-charcoal tabular-nums">
                      {formatInr(effectivePaise)}
                    </span>
                    <span className="text-xs text-mutedInk">one-time</span>
                  </div>
                  <p className="text-xs text-mutedInk mt-1.5 leading-relaxed">
                    {plan.tagline}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5 text-[11px] font-medium text-charcoal">
                  <span className="rounded-full bg-surfaceLow px-2.5 py-1 border border-borderWarm/70">
                    {plan.max_edits} edits
                  </span>
                  <span className="rounded-full bg-surfaceLow px-2.5 py-1 border border-borderWarm/70">
                    {validityLabel}
                  </span>
                  <span className="rounded-full bg-surfaceLow px-2.5 py-1 border border-borderWarm/70">
                    Up to {plan.max_photos} photos
                  </span>
                </div>

                <ul className="space-y-2 pt-3 border-t border-borderWarm">
                  {(plan.features || []).slice(0, 4).map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-charcoal/90 leading-snug">
                      <Check size={14} className="text-charcoal shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </button>
          );
        })}
      </div>

      {/* Focused Step Footer */}
      <div className="sticky bottom-0 z-20 -mx-5 px-5 py-3.5 bg-canvas/95 backdrop-blur-md border-t border-borderWarm sm:static sm:mx-0 sm:px-0 sm:py-0 sm:bg-transparent sm:border-0 pb-safe flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-charcoal bg-white text-charcoal px-6 py-3 text-sm font-medium hover:bg-stitchSecondary transition"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to Preview</span>
        </button>

        <button
          type="button"
          disabled={!activePlan}
          onClick={onContinue}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-stitchAccent text-charcoal px-8 py-3.5 text-[15px] font-semibold shadow-sm hover:-translate-y-0.5 transition-transform disabled:opacity-60"
        >
          <span>
            Continue with {activePlan?.name || 'Plan'}
          </span>
          <ArrowRight size={17} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

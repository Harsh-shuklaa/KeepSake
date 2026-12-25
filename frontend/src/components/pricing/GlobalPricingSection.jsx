import React from 'react';
import { Check, Minus, Sparkles, Crown, Heart } from 'lucide-react';
import { GLOBAL_PLANS, PLAN_COMPARISON_ROWS, formatInr, getPlanById } from '../../lib/pricing';

const PLAN_ICONS = {
  basic: Heart,
  premium: Sparkles,
  ultimate: Crown,
};

export function PlanBadgesInline({ className = '' }) {
  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${className}`}>
      {GLOBAL_PLANS.map((plan) => (
        <span
          key={plan.id}
          className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${
            plan.is_recommended
              ? 'bg-blush/20 text-rose-700 border-blush/50'
              : 'bg-cream text-mutedInk border-charcoal/10'
          }`}
        >
          {plan.name} {formatInr(plan.price_paise)}
        </span>
      ))}
    </div>
  );
}

export function GlobalPricingCards({
  plans = GLOBAL_PLANS,
  selectedPlanId = null,
  onSelectPlan = null,
  showComparison = false,
  compact = false,
}) {
  const activePlans = plans.length > 0 ? plans : GLOBAL_PLANS;

  const renderCell = (spec, plan) => {
    const val = typeof spec === 'function' ? spec(plan) : spec;
    if (val === true) return <Check size={15} className="text-emerald-600 mx-auto" />;
    if (val === false) return <Minus size={14} className="text-charcoal/25 mx-auto" />;
    return <span className="text-xs text-charcoal font-medium">{val}</span>;
  };

  return (
    <div className="space-y-8">
      <div className={`grid gap-5 ${activePlans.length === 1 ? 'md:grid-cols-1 max-w-md mx-auto' : activePlans.length === 2 ? 'md:grid-cols-2 max-w-3xl mx-auto' : 'md:grid-cols-3'}`}>
        {activePlans.map((plan) => {
          const Icon = PLAN_ICONS[plan.id] || Sparkles;
          const isSelected = selectedPlanId === plan.id;
          const isRecommended = Boolean(plan.is_recommended);
          return (
            <div
              key={plan.id}
              onClick={() => onSelectPlan && onSelectPlan(plan.id)}
              role={onSelectPlan ? 'button' : undefined}
              tabIndex={onSelectPlan ? 0 : undefined}
              onKeyDown={(e) => {
                if (onSelectPlan && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  onSelectPlan(plan.id);
                }
              }}
              className={`relative rounded-[26px] border p-6 flex flex-col justify-between transition-all ${
                onSelectPlan ? 'cursor-pointer' : ''
              } ${
                isSelected
                  ? 'bg-white border-blush shadow-xl ring-2 ring-blush/50 -translate-y-0.5'
                  : isRecommended
                  ? 'bg-white border-blush/60 shadow-lg'
                  : 'bg-white/95 border-charcoal/10 hover:border-blush/40 hover:shadow-md'
              }`}
            >
              {isRecommended && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-charcoal text-warmWhite text-[10px] font-semibold uppercase tracking-[0.14em] whitespace-nowrap shadow-sm">
                  Recommended
                </span>
              )}

              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-9 h-9 rounded-2xl flex items-center justify-center ${
                    isRecommended ? 'bg-blush/25 text-rose-700' : 'bg-cream text-charcoal/75'
                  }`}>
                    <Icon size={17} />
                  </div>
                  {isSelected && (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold uppercase tracking-wider">
                      Selected
                    </span>
                  )}
                </div>

                <h3 className="font-serif text-2xl text-charcoal">{plan.name}</h3>
                {plan.tagline && !compact && (
                  <p className="text-xs text-mutedInk mt-1 leading-relaxed">{plan.tagline}</p>
                )}

                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="font-serif text-4xl text-charcoal">{formatInr(plan.price_paise)}</span>
                  <span className="text-xs text-mutedInk">one-time</span>
                </div>

                <ul className="mt-5 space-y-2.5 text-xs text-mutedInk">
                  {(plan.features || []).map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2 leading-snug">
                      <Check size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {onSelectPlan && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectPlan(plan.id);
                  }}
                  className={`mt-6 w-full py-2.5 rounded-full text-xs font-semibold transition ${
                    isSelected
                      ? 'bg-charcoal text-warmWhite shadow-sm'
                      : isRecommended
                      ? 'bg-blush/90 text-charcoal hover:bg-blush'
                      : 'border border-charcoal/15 text-charcoal hover:bg-cream'
                  }`}
                >
                  {isSelected ? `Selected — ${formatInr(plan.price_paise)}` : `Select ${plan.name}`}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {showComparison && activePlans.length >= 2 && (
        <div className="rounded-[26px] border border-charcoal/10 bg-white overflow-hidden">
          <div className="px-6 py-4 bg-cream/60 border-b border-charcoal/8">
            <h4 className="font-serif text-xl text-charcoal">Compare Plans</h4>
            <p className="text-xs text-mutedInk">One transparent pricing structure across every occasion and template.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-charcoal/8 text-xs uppercase tracking-[0.12em] text-mutedInk">
                  <th className="py-3.5 px-5 font-medium">Feature</th>
                  {activePlans.map((plan) => (
                    <th key={plan.id} className="py-3.5 px-4 text-center font-semibold text-charcoal">
                      <div>{plan.name}</div>
                      <div className="text-[11px] font-normal text-mutedInk mt-0.5">{formatInr(plan.price_paise)}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal/6 text-xs">
                {PLAN_COMPARISON_ROWS.map((row) => (
                  <tr key={row.label} className="hover:bg-cream/30 transition">
                    <td className="py-3 px-5 text-charcoal">{row.label}</td>
                    {activePlans.map((plan) => (
                      <td key={plan.id} className="py-3 px-4 text-center">
                        {renderCell(row[plan.id], getPlanById(activePlans, plan.id))}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

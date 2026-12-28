import { Check } from 'lucide-react';

const CHECKOUT_STEPS = [
  { id: 1, key: 'preview', num: '01', label: 'Preview' },
  { id: 2, key: 'plan', num: '02', label: 'Plan' },
  { id: 3, key: 'coupon', num: '03', label: 'Coupon' },
  { id: 4, key: 'payment', num: '04', label: 'Payment' },
  { id: 5, key: 'success', num: '05', label: 'Success' },
];

export default function CheckoutStepper({
  currentStep = 1,
  maxUnlockedStep = 1,
  isPublished = false,
  onStepSelect = null,
}) {
  return (
    <nav aria-label="Checkout steps" className="w-full">
      <ol className="flex items-center justify-between gap-1 sm:gap-2 max-w-2xl mx-auto">
        {CHECKOUT_STEPS.map((step, idx) => {
          const isCurrent = currentStep === step.id;
          const isCompleted = isPublished ? step.id < 5 : step.id < currentStep;
          const canNavigate =
            !isPublished &&
            step.id < 5 &&
            step.id <= maxUnlockedStep &&
            typeof onStepSelect === 'function' &&
            step.id !== currentStep;

          return (
            <li key={step.key} className="flex items-center flex-1 last:flex-none min-w-0">
              <button
                type="button"
                disabled={!canNavigate}
                aria-current={isCurrent ? 'step' : undefined}
                onClick={() => canNavigate && onStepSelect(step.id)}
                className={`group inline-flex items-center gap-1.5 sm:gap-2 rounded-full transition whitespace-nowrap shrink-0 ${
                  canNavigate ? 'cursor-pointer hover:opacity-85' : 'cursor-default'
                }`}
              >
                <span
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full inline-flex items-center justify-center text-[11px] font-semibold transition-all ${
                    isCurrent
                      ? 'bg-charcoal text-white ring-4 ring-stitchAccent/30'
                      : isCompleted
                      ? 'bg-stitchAccent text-charcoal'
                      : 'bg-surfaceLow border border-borderWarm text-mutedInk'
                  }`}
                >
                  {isCompleted ? (
                    <Check size={14} strokeWidth={2.5} aria-hidden="true" />
                  ) : (
                    <span>{step.num}</span>
                  )}
                </span>
                <span
                  className={`hidden sm:inline text-xs font-medium transition-colors ${
                    isCurrent
                      ? 'text-charcoal font-semibold'
                      : isCompleted
                      ? 'text-charcoal'
                      : 'text-mutedInk'
                  }`}
                >
                  {step.label}
                </span>
              </button>

              {idx < CHECKOUT_STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`h-px flex-1 mx-1.5 sm:mx-3 transition-colors ${
                    step.id < currentStep || isPublished ? 'bg-stitchAccent' : 'bg-borderWarm'
                  }`}
                />
              )}
            </li>
          );
        })}
      </ol>

      {/* Compact mobile label for active step */}
      <p className="sm:hidden text-center text-[11px] font-semibold uppercase tracking-[0.08em] text-mutedInk mt-2.5">
        Step {String(currentStep).padStart(2, '0')} of 05 ·{' '}
        <span className="text-charcoal">
          {CHECKOUT_STEPS.find((s) => s.id === currentStep)?.label}
        </span>
      </p>
    </nav>
  );
}

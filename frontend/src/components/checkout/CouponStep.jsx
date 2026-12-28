import { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, Tag, X } from 'lucide-react';
import { formatInr } from '../../lib/pricing';
import OrderSummary from './OrderSummary';

export default function CouponStep({
  giftTitle,
  receiverName,
  occasionLabel,
  coverImage,
  plan,
  grossAmountPaise,
  discountPaise,
  finalAmountPaise,
  appliedCoupon,
  isSignaturePrice,
  validating,
  couponError,
  onApplyCoupon,
  onRemoveCoupon,
  onBack,
  onContinue,
}) {
  const [inputCode, setInputCode] = useState(appliedCoupon?.code || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = inputCode.trim();
    if (!cleaned) return;
    onApplyCoupon(cleaned);
  };

  return (
    <section className="flex flex-col gap-6 sm:gap-8">
      <div className="text-center max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-stitchSecondary px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-charcoal">
          <Tag size={12} aria-hidden="true" />
          Step 03 · Coupon &amp; Review
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-charcoal mt-2.5">
          Review Your Order
        </h1>
        <p className="text-sm sm:text-base text-mutedInk mt-1.5">
          Apply a promo code if you have one, then confirm your exact payable total.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-7 items-start">
        {/* Left: Coupon Input */}
        <div className="md:col-span-6 rounded-3xl bg-white border border-borderWarm p-6 sm:p-7 space-y-5 shadow-sm">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-medium text-charcoal">
              Have a Coupon Code?
            </h2>
            <p className="text-xs sm:text-sm text-mutedInk mt-1">
              Discounts are validated securely by our server before payment.
            </p>
          </div>

          {appliedCoupon ? (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <CheckCircle2 size={18} className="text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-emerald-900 truncate">
                    {appliedCoupon.code} applied!
                  </p>
                  <p className="text-xs text-emerald-800">
                    You saved {formatInr(discountPaise)} on your {plan?.name} Keepsake.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setInputCode('');
                  onRemoveCoupon();
                }}
                aria-label="Remove coupon"
                className="p-1.5 rounded-full bg-white border border-emerald-200 text-emerald-800 hover:bg-emerald-100 shrink-0"
              >
                <X size={14} aria-hidden="true" />
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={inputCode}
                  onChange={(e) => setInputCode(e.target.value.toUpperCase())}
                  placeholder="Enter coupon code"
                  aria-label="Coupon code"
                  autoComplete="off"
                  className="flex-1 rounded-xl border border-[#CCC5C0] bg-canvas px-4 py-3 text-sm uppercase tracking-wider text-charcoal placeholder:normal-case placeholder:tracking-normal placeholder:text-mutedInk/60 focus:outline-none focus:border-charcoal"
                />
                <button
                  type="submit"
                  disabled={validating || !inputCode.trim()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-charcoal text-white px-5 py-3 text-sm font-semibold hover:opacity-90 transition disabled:opacity-50 shrink-0"
                >
                  {validating && <Loader2 size={14} className="animate-spin" aria-hidden="true" />}
                  <span>Apply</span>
                </button>
              </div>

              {couponError && (
                <p
                  role="alert"
                  className="text-xs text-rose-700 bg-rose-50 border border-rose-200 px-3.5 py-2.5 rounded-xl"
                >
                  {couponError}
                </p>
              )}
            </form>
          )}

          <p className="text-xs text-mutedInk leading-relaxed pt-2 border-t border-borderWarm">
            No coupon? No problem — you can continue straight to secure checkout with your{' '}
            <strong className="text-charcoal">{plan?.name}</strong> plan.
          </p>
        </div>

        {/* Right: Clear Financial Breakdown */}
        <div className="md:col-span-6">
          <OrderSummary
            giftTitle={giftTitle}
            receiverName={receiverName}
            occasionLabel={occasionLabel}
            coverImage={coverImage}
            plan={plan}
            grossAmountPaise={grossAmountPaise}
            discountPaise={discountPaise}
            finalAmountPaise={finalAmountPaise}
            appliedCoupon={appliedCoupon}
            isSignaturePrice={isSignaturePrice}
          />
        </div>
      </div>

      {/* Focused Step Footer */}
      <div className="sticky bottom-0 z-20 -mx-5 px-5 py-3.5 bg-canvas/95 backdrop-blur-md border-t border-borderWarm sm:static sm:mx-0 sm:px-0 sm:py-0 sm:bg-transparent sm:border-0 pb-safe flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-charcoal bg-white text-charcoal px-6 py-3 text-sm font-medium hover:bg-stitchSecondary transition"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Change Plan</span>
        </button>

        <button
          type="button"
          onClick={onContinue}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-stitchAccent text-charcoal px-8 py-3.5 text-[15px] font-semibold shadow-sm hover:-translate-y-0.5 transition-transform"
        >
          <span>
            {finalAmountPaise === 0
              ? 'Continue to Publish (FREE)'
              : `Continue to Payment (${formatInr(finalAmountPaise)})`}
          </span>
          <ArrowRight size={17} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

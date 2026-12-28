import { ArrowLeft, Loader2, Lock, RefreshCw, ShieldCheck, Sparkles } from 'lucide-react';
import { formatInr } from '../../lib/pricing';
import OrderSummary from './OrderSummary';

export default function PaymentStep({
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
  processing,
  alreadyPaid,
  payError,
  onPay,
  onPublishOnly,
  onBack,
}) {
  const isFree = finalAmountPaise === 0;

  return (
    <section className="flex flex-col gap-6 sm:gap-8">
      <div className="text-center max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-stitchSecondary px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-charcoal">
          <Lock size={12} aria-hidden="true" />
          Step 04 · Secure Payment
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-charcoal mt-2.5">
          {alreadyPaid ? 'Ready to Publish' : 'Complete Your Payment'}
        </h1>
        <p className="text-sm sm:text-base text-mutedInk mt-1.5">
          {alreadyPaid
            ? 'Your payment is already verified. Publish your Keepsake to get your shareable link.'
            : 'Powered by Razorpay. We never store your card or UPI details.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-7 items-start">
        {/* Left: Compact Order Summary */}
        <div className="md:col-span-5">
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

        {/* Right: Payment Action Card */}
        <div className="md:col-span-7 rounded-3xl bg-white border border-borderWarm p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-borderWarm">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-mutedInk">
                {alreadyPaid ? 'Verified Payment' : 'Amount Due Now'}
              </p>
              <p className="font-serif text-4xl font-medium text-charcoal tabular-nums mt-0.5">
                {alreadyPaid || isFree ? 'FREE' : formatInr(finalAmountPaise)}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surfaceLow border border-borderWarm px-3 py-1.5 text-xs font-semibold text-charcoal">
              <ShieldCheck size={14} className="text-emerald-700" aria-hidden="true" />
              256-bit SSL
            </span>
          </div>

          <div className="rounded-2xl bg-surfaceLow border border-borderWarm p-4 flex items-start gap-3">
            <ShieldCheck size={19} className="text-charcoal shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-xs sm:text-sm text-mutedInk leading-relaxed">
              <p className="font-semibold text-charcoal">
                {alreadyPaid
                  ? 'No extra charge required'
                  : isFree
                  ? '100% covered by your applied coupon'
                  : 'Pay safely with UPI, Cards, Wallets, or NetBanking'}
              </p>
              <p className="mt-1">
                {alreadyPaid
                  ? 'Payment was previously verified by our server. Click below to publish your gift link immediately.'
                  : 'Your gift is marked paid and published only after server-side signature verification succeeds.'}
              </p>
            </div>
          </div>

          {payError && (
            <div
              role="alert"
              className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs sm:text-sm text-rose-800 flex items-start justify-between gap-3"
            >
              <span>{payError}</span>
              <RefreshCw size={15} className="shrink-0 mt-0.5 text-rose-600" aria-hidden="true" />
            </div>
          )}

          <button
            type="button"
            disabled={processing}
            onClick={alreadyPaid ? onPublishOnly : onPay}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-charcoal text-white px-8 py-4 text-[15px] font-semibold shadow-sm hover:opacity-95 hover:-translate-y-0.5 transition-all disabled:opacity-60 disabled:hover:translate-y-0"
          >
            {processing ? (
              <Loader2 size={18} className="animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles size={17} className="text-stitchGold" aria-hidden="true" />
            )}
            <span>
              {processing
                ? 'Verifying & publishing...'
                : alreadyPaid
                ? 'Publish My Keepsake'
                : isFree
                ? 'Unlock & Publish Gift'
                : `Pay ${formatInr(finalAmountPaise)} Securely`}
            </span>
          </button>

          {!alreadyPaid && !isFree && (
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] font-medium text-mutedInk">
              <span>UPI</span>
              <span aria-hidden="true">·</span>
              <span>Credit / Debit Cards</span>
              <span aria-hidden="true">·</span>
              <span>NetBanking</span>
              <span aria-hidden="true">·</span>
              <span>Razorpay Verified</span>
            </div>
          )}
        </div>
      </div>

      {/* Focused Step Footer */}
      <div className="flex items-center justify-start">
        <button
          type="button"
          disabled={processing}
          onClick={onBack}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-borderWarm bg-white text-charcoal px-5 py-2.5 text-sm font-medium hover:border-charcoal transition disabled:opacity-50"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to Coupon &amp; Review</span>
        </button>
      </div>
    </section>
  );
}

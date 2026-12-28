import { Tag } from 'lucide-react';
import { formatInr } from '../../lib/pricing';

export default function OrderSummary({
  giftTitle,
  receiverName,
  occasionLabel,
  coverImage,
  plan,
  grossAmountPaise,
  discountPaise = 0,
  finalAmountPaise,
  appliedCoupon = null,
  isSignaturePrice = false,
  compact = false,
}) {
  const validityDays = Number(plan?.validity_days || 180);
  const validityLabel = validityDays >= 365 ? '1 full year' : `${validityDays} days`;

  return (
    <div
      className={`rounded-2xl bg-surfaceLow/80 border border-borderWarm ${
        compact ? 'p-4 space-y-3' : 'p-6 sm:p-7 space-y-5'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-serif text-lg sm:text-xl font-medium text-charcoal">
          Order Summary
        </h3>
        {isSignaturePrice && (
          <span className="rounded-full bg-charcoal text-[#F2CA50] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
            Signature Edition
          </span>
        )}
      </div>

      <div className="flex items-center gap-3.5 pb-4 border-b border-borderWarm">
        {coverImage && (
          <img
            src={coverImage}
            alt={giftTitle}
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover border border-borderWarm shrink-0 bg-white"
          />
        )}
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk truncate">
            {occasionLabel || 'Digital Keepsake'}
          </p>
          <p className="font-serif text-base sm:text-lg font-medium text-charcoal truncate">
            {giftTitle}
          </p>
          <p className="text-xs text-mutedInk truncate">
            For {receiverName} · {plan?.name || 'Plan'} ({validityLabel})
          </p>
        </div>
      </div>

      <dl className="space-y-2.5 text-sm">
        <div className="flex items-center justify-between gap-2 text-mutedInk">
          <dt>
            {plan?.name || 'Selected'} Plan
            {isSignaturePrice ? ' (Signature Template)' : ''}
          </dt>
          <dd className="tabular-nums font-medium text-charcoal">
            {formatInr(grossAmountPaise)}
          </dd>
        </div>

        {discountPaise > 0 && (
          <div className="flex items-center justify-between gap-2 text-emerald-700">
            <dt className="inline-flex items-center gap-1.5">
              <Tag size={13} aria-hidden="true" />
              <span>Coupon ({appliedCoupon?.code})</span>
            </dt>
            <dd className="tabular-nums font-semibold">
              −{formatInr(discountPaise)}
            </dd>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 text-mutedInk">
          <dt>Hosting &amp; Taxes</dt>
          <dd>Included</dd>
        </div>

        <div className="pt-3 border-t border-borderWarm flex items-baseline justify-between gap-2">
          <dt className="font-serif text-lg font-medium text-charcoal">
            Total Payable
          </dt>
          <dd className="font-serif text-3xl font-medium text-charcoal tabular-nums">
            {finalAmountPaise === 0 ? 'FREE' : formatInr(finalAmountPaise)}
          </dd>
        </div>
      </dl>
    </div>
  );
}

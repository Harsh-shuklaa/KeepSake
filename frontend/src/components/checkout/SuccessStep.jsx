import { Check, CheckCircle2, Copy, ExternalLink, Loader2, RefreshCw, Share2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function SuccessStep({
  giftTitle,
  receiverName,
  fullShareUrl,
  shortShareUrl,
  publishedSlug,
  transactionId = '',
  publishPending = false,
  publishError = '',
  retryingPublish = false,
  copied = false,
  onCopyLink,
  onWhatsAppShare,
  onRetryPublish,
}) {
  if (publishPending) {
    return (
      <section className="max-w-xl mx-auto text-center py-8 space-y-5">
        <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-800 inline-flex items-center justify-center mx-auto">
          <Loader2 size={28} className="animate-spin" aria-hidden="true" />
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-charcoal">
          Payment Verified — Finishing Publish
        </h1>
        <p className="text-sm sm:text-base text-mutedInk leading-relaxed">
          Your payment succeeded safely{transactionId ? ` (Ref: ${transactionId})` : ''}, but publishing your link is taking a moment longer than usual. Please retry below — you will not be charged again.
        </p>
        {publishError && (
          <p role="alert" className="text-xs text-rose-700 bg-rose-50 border border-rose-200 px-4 py-2.5 rounded-xl">
            {publishError}
          </p>
        )}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            disabled={retryingPublish}
            onClick={onRetryPublish}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-charcoal text-white px-7 py-3 text-sm font-semibold hover:opacity-90 disabled:opacity-60"
          >
            <RefreshCw size={15} className={retryingPublish ? 'animate-spin' : ''} aria-hidden="true" />
            <span>{retryingPublish ? 'Publishing...' : 'Retry Publishing'}</span>
          </button>
          <Link
            to="/my-gifts"
            className="inline-flex items-center justify-center rounded-full border border-borderWarm bg-white px-6 py-3 text-sm font-medium text-charcoal hover:border-charcoal"
          >
            Go to My Gifts
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-2xl mx-auto text-center space-y-6 py-2 sm:py-4">
      <div className="inline-flex items-center gap-2 rounded-full bg-stitchGold text-charcoal px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] shadow-sm">
        <CheckCircle2 size={15} aria-hidden="true" />
        <span>Payment Confirmed · Gift Is Live</span>
      </div>

      <div className="space-y-2">
        <h1 className="font-serif text-3xl sm:text-5xl font-medium text-charcoal text-balance">
          {receiverName}&apos;s Gift is Ready to <em className="italic font-normal">Share</em>
        </h1>
        <p className="text-sm sm:text-base text-mutedInk max-w-lg mx-auto">
          <strong className="text-charcoal">{giftTitle}</strong> is live and ready. Send the link below via WhatsApp or copy it to share anywhere.
        </p>
        {transactionId && (
          <p className="text-[11px] font-mono text-mutedInk">
            Payment Ref: {transactionId}
          </p>
        )}
      </div>

      <div className="rounded-3xl bg-white border border-borderWarm p-5 sm:p-8 shadow-sm text-left space-y-5">
        <div className="space-y-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-mutedInk">
            Unique Shareable Link
          </span>
          <div className="flex items-center justify-between gap-2 rounded-xl bg-canvas border border-borderWarm px-3.5 py-3">
            <span className="text-sm sm:text-base text-charcoal truncate font-medium">
              <span className="sm:hidden">{shortShareUrl}</span>
              <span className="hidden sm:inline">{fullShareUrl}</span>
            </span>
            <button
              type="button"
              onClick={onCopyLink}
              className="inline-flex items-center gap-1.5 rounded-full bg-charcoal text-white px-4 py-1.5 text-xs font-semibold shrink-0 hover:opacity-90 transition"
            >
              {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
              <span>{copied ? 'Copied!' : 'Copy'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onWhatsAppShare}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-stitchAccent text-charcoal px-6 py-3.5 text-sm font-semibold hover:-translate-y-0.5 transition-transform"
          >
            <Share2 size={16} aria-hidden="true" />
            <span>Share on WhatsApp</span>
          </button>
          <Link
            to={`/s/${publishedSlug}`}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-charcoal bg-white px-6 py-3.5 text-sm font-semibold text-charcoal hover:bg-stitchSecondary transition"
          >
            <ExternalLink size={16} aria-hidden="true" />
            <span>Open Live Gift</span>
          </Link>
        </div>
      </div>

      <Link
        to="/my-gifts"
        className="inline-flex items-center justify-center text-sm font-medium text-mutedInk hover:text-charcoal transition underline underline-offset-4"
      >
        Go to My Gifts →
      </Link>
    </section>
  );
}

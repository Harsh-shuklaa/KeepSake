import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Lock,
  Share2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { KeepsakeLogoMark } from '../components/Navbar';
import { apiRequest } from '../lib/apiClient';
import { getPlanById, GLOBAL_PLANS, normalizePlanId } from '../lib/pricing';
import { getStitchOccasionImage } from '../lib/stitchOccasionImages';

const loadRazorpay = () =>
  new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(false);
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const CheckoutPublishPage = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const surpriseId = id || searchParams.get('id') || '';

  const [surprise, setSurprise] = useState(null);
  const [loading, setLoading] = useState(Boolean(surpriseId));
  const [loadError, setLoadError] = useState('');

  const [view, setView] = useState(
    searchParams.get('published') === '1' ? 'published' : 'checkout'
  ); // 'checkout' | 'published'
  const [processing, setProcessing] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [payError, setPayError] = useState('');
  const [publishedSlug, setPublishedSlug] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!surpriseId) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setLoadError('');
    apiRequest(`/api/surprises/${encodeURIComponent(surpriseId)}`, { auth: true })
      .then((res) => {
        if (!active) return;
        const data = res?.surprise || res;
        setSurprise(data);
        if (data?.status === 'published' && data?.slug) {
          setPublishedSlug(data.slug);
          setView('published');
        }
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err?.message || 'Could not load your gift details.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [surpriseId]);

  const planId = normalizePlanId(surprise?.plan_id || searchParams.get('plan') || 'premium');
  const plan = getPlanById(GLOBAL_PLANS, planId) || {
    name: 'Premium',
    price_inr: 79,
    validity_days: 180,
  };
  const priceInr = Number(plan?.price_inr ?? 79);
  const validityDays = Number(plan?.validity_days || 180);
  const validityLabel = validityDays >= 365 ? '1 full year' : `${validityDays} days`;
  const receiverName = surprise?.receiver_name || surprise?.receiverName || 'your special person';
  const giftTitle =
    surprise?.title || `Twenty-Six Candles for ${receiverName}`;
  const activeSlug =
    publishedSlug ||
    surprise?.slug ||
    (surpriseId ? `gift-${surpriseId.slice(0, 6)}` : 'maya-26');
  const originHost =
    typeof window !== 'undefined' ? window.location.host : 'keepsake.gift';
  const originUrl =
    typeof window !== 'undefined' ? window.location.origin : 'https://keepsake.gift';
  const fullShareUrl = `${originUrl}/s/${activeSlug}`;
  const shortShareUrl = `${originHost}/s/${activeSlug}`;
  const coverImage = getStitchOccasionImage(
    surprise?.config?.occasion || 'birthday'
  );

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(fullShareUrl);
    } catch {
      // ignore clipboard errors
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleWhatsAppShare = () => {
    const text = `I made a Keepsake gift just for you! Open it here: ${fullShareUrl}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const handlePayAndPublish = async () => {
    setPayError('');
    if (!surpriseId) {
      setPayError('No gift draft selected. Please create or open a draft before checking out.');
      return;
    }

    setProcessing(true);
    try {
      const orderRes = await apiRequest('/api/create-order', {
        method: 'POST',
        auth: true,
        body: {
          surpriseId,
          planId,
          ...(couponCode.trim() ? { couponCode: couponCode.trim() } : {}),
        },
      });

      if (orderRes?.freeUnlocked || orderRes?.alreadyPaid || orderRes?.skipPayment) {
        const pubRes = await apiRequest(
          `/api/surprises/${encodeURIComponent(surpriseId)}/publish`,
          { method: 'POST', auth: true }
        );
        setPublishedSlug(pubRes?.publicSlug || pubRes?.slug || pubRes?.surprise?.slug || activeSlug);
        setView('published');
        return;
      }

      const loaded = await loadRazorpay();
      if (!loaded || !window.Razorpay) {
        throw new Error('Could not load Razorpay checkout. Please try again.');
      }

      await new Promise((resolve, reject) => {
        const rzp = new window.Razorpay({
          key: orderRes.keyId,
          amount: orderRes.amount,
          currency: orderRes.currency || 'INR',
          name: 'Keepsake',
          description: `${plan.name} Keepsake — ${giftTitle}`,
          order_id: orderRes.orderId,
          theme: { color: '#25221F' },
          handler: async (response) => {
            try {
              const verifyRes = await apiRequest('/api/verify-payment', {
                method: 'POST',
                auth: true,
                body: {
                  surpriseId,
                  planId,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                },
              });
              let slug = verifyRes?.slug || verifyRes?.surprise?.slug;
              if (!slug || verifyRes?.status !== 'published') {
                const pubRes = await apiRequest(
                  `/api/surprises/${encodeURIComponent(surpriseId)}/publish`,
                  { method: 'POST', auth: true }
                );
                slug = pubRes?.publicSlug || pubRes?.slug || pubRes?.surprise?.slug || activeSlug;
              }
              setPublishedSlug(slug);
              setView('published');
              resolve();
            } catch (err) {
              reject(err);
            }
          },
          modal: {
            ondismiss: () => resolve(),
          },
        });
        rzp.open();
      });
    } catch (err) {
      setPayError(err?.message || 'Payment could not be completed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-canvas flex flex-col items-center justify-center p-6 gap-3">
        <Loader2 size={28} className="animate-spin text-charcoal" />
        <p className="font-serif text-xl text-charcoal">Loading your Keepsake...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col bg-canvas text-charcoal font-sans antialiased selection:bg-stitchAccent/30">
      {/* Focused Task Flow Header */}
      <header className="sticky top-0 z-50 bg-canvas/95 backdrop-blur-sm border-b border-borderWarm">
        <div className="max-w-[1160px] mx-auto px-5 md:px-8 h-16 md:h-20 flex items-center justify-between gap-4">
          {/* Mobile Header Left */}
          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => navigate(surpriseId ? `/create?edit=${surpriseId}` : '/create')}
              aria-label="Back to Editor"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-borderWarm bg-white text-charcoal"
            >
              <ArrowLeft size={16} aria-hidden="true" />
            </button>
            <span className="font-serif text-[15px] font-medium text-charcoal">Checkout</span>
          </div>

          {/* Desktop Header Left */}
          <Link
            to="/"
            className="hidden md:flex items-center gap-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-charcoal rounded-sm"
          >
            <KeepsakeLogoMark size={28} />
            <span className="font-serif text-[24px] leading-[32px] font-medium text-charcoal tracking-tight">
              Keepsake
            </span>
          </Link>

          <div className="flex items-center gap-4">
            {!surpriseId && (
              <button
                type="button"
                onClick={() => setView((v) => (v === 'checkout' ? 'published' : 'checkout'))}
                className="rounded-full bg-white border border-borderWarm px-3.5 md:px-4 py-1.5 text-[12px] font-semibold text-mutedInk hover:text-charcoal transition-colors duration-150"
              >
                <span className="md:hidden">
                  {view === 'checkout' ? 'Published View' : 'Checkout View'}
                </span>
                <span className="hidden md:inline">
                  {view === 'checkout' ? 'Preview Published State' : 'Back to Checkout View'}
                </span>
              </button>
            )}

            <Link
              to={surpriseId ? `/create?edit=${surpriseId}` : '/create'}
              className="hidden md:inline-flex items-center gap-1.5 text-[13px] font-medium text-mutedInk hover:text-charcoal transition-colors duration-150"
            >
              <ArrowLeft size={15} aria-hidden="true" />
              <span>Back to Editor</span>
            </Link>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1 max-w-[1160px] w-full mx-auto px-5 md:px-8 py-6 md:py-12">
        {loadError && (
          <div className="mb-6 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {loadError}
          </div>
        )}

        {view === 'checkout' ? (
          /* VIEW 1: CHECKOUT */
          <section className="flex flex-col md:grid md:grid-cols-12 gap-6 md:gap-12 items-start">
            {/* Mobile Title Block */}
            <div className="flex flex-col gap-1 md:hidden">
              <span
                role="status"
                className="self-start inline-flex items-center rounded-full bg-stitchSecondary text-charcoal px-3.5 py-1 text-[12px] font-semibold uppercase tracking-[0.8px]"
              >
                FINAL STEP
              </span>
              <h1 className="font-serif text-[32px] leading-[38px] tracking-[-0.4px] font-medium text-charcoal text-balance mt-1">
                Publish {receiverName}&apos;s <em className="italic font-normal">Keepsake</em>
              </h1>
            </div>

            {/* Mobile Compact Order Summary */}
            <div className="w-full md:hidden rounded-2xl bg-surfaceLow border border-borderWarm p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={coverImage}
                  alt={giftTitle}
                  className="w-14 h-14 rounded-lg object-cover border border-borderWarm shrink-0"
                />
                <div className="flex flex-col min-w-0">
                  <span className="font-serif text-[18px] leading-[24px] font-medium text-charcoal truncate">
                    {giftTitle}
                  </span>
                  <span className="text-[14px] text-mutedInk">
                    {plan.name} Plan • {validityLabel}
                  </span>
                </div>
              </div>
              <span className="font-serif text-[24px] font-medium text-charcoal tabular-nums shrink-0">
                ₹{priceInr}
              </span>
            </div>

            {/* Left: Payment Details (7 cols on desktop) */}
            <div className="w-full md:col-span-7 flex flex-col gap-8">
              <div className="hidden md:flex flex-col items-start gap-2">
                <span
                  role="status"
                  className="inline-flex items-center rounded-full bg-stitchSecondary text-charcoal px-4 py-1.5 text-[12px] font-semibold uppercase tracking-[0.8px]"
                >
                  FINAL STEP • PUBLISH GIFT
                </span>
                <h1 className="font-serif text-[48px] leading-[56px] tracking-[-0.6px] font-medium text-charcoal text-balance">
                  Publish {receiverName}&apos;s <em className="italic font-normal">Keepsake</em>
                </h1>
                <p className="text-[16px] leading-[24px] text-mutedInk text-pretty">
                  One-time payment. Your shareable gift website goes live immediately after confirmation.
                </p>
              </div>

              {/* Secure Razorpay Checkout Card */}
              <div className="rounded-2xl bg-white border border-borderWarm p-4 md:p-8 flex flex-col gap-4 md:gap-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-[20px] md:text-[24px] font-medium text-charcoal">
                    Secure Checkout
                  </h2>
                  <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-mutedInk">
                    <Lock size={14} className="hidden md:inline-block" aria-hidden="true" />
                    <span>Powered by Razorpay</span>
                  </span>
                </div>

                <div className="rounded-xl bg-surfaceLow border border-borderWarm p-4 md:p-5 flex items-start gap-3">
                  <ShieldCheck size={20} className="text-charcoal shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="text-[14px] leading-[22px] text-mutedInk">
                    <p className="font-medium text-charcoal">
                      Pay safely using UPI, Cards, Wallets, or NetBanking
                    </p>
                    <p className="mt-1">
                      When you click Pay below, Razorpay&apos;s encrypted checkout opens directly. We never collect or store your card or UPI details on Keepsake.
                    </p>
                  </div>
                </div>

                {!surpriseId && (
                  <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-[13px] text-amber-900">
                    No gift draft was found in this link.{' '}
                    <Link to="/create" className="font-semibold underline underline-offset-2">
                      Create or open a gift draft
                    </Link>{' '}
                    to complete checkout.
                  </div>
                )}

                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-mutedInk">
                    Promo / Coupon Code (Optional)
                  </span>
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="Enter coupon code"
                    autoComplete="off"
                    className="rounded-xl border border-[#CCC5C0] bg-canvas px-4 py-2.5 text-[14px] text-charcoal placeholder:text-mutedInk/60 focus:outline-none focus:border-charcoal"
                  />
                </label>

                {payError && (
                  <p className="text-[13px] text-red-700 bg-red-50 border border-red-200 px-3.5 py-2.5 rounded-lg">
                    {payError}
                  </p>
                )}

                <button
                  type="button"
                  disabled={processing || !surpriseId}
                  onClick={handlePayAndPublish}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-stitchAccent text-charcoal px-6 md:px-8 py-3.5 md:py-4 text-[15px] font-medium transition-transform duration-150 hover:-translate-y-0.5 disabled:opacity-60 disabled:hover:translate-y-0"
                >
                  {processing ? (
                    <Loader2 size={18} className="animate-spin" aria-hidden="true" />
                  ) : (
                    <Sparkles size={18} className="hidden md:inline-block" aria-hidden="true" />
                  )}
                  <span>
                    {processing
                      ? 'Opening secure checkout...'
                      : `Pay ₹${priceInr} & Publish`}
                  </span>
                </button>
              </div>
            </div>

            {/* Right: Desktop Order Summary (5 cols) */}
            <aside className="hidden md:block md:col-span-5">
              <div className="rounded-2xl bg-surfaceLow border border-borderWarm p-8 flex flex-col gap-6">
                <h2 className="font-serif text-[24px] font-medium text-charcoal">
                  Gift Summary
                </h2>

                <div className="flex items-center gap-4 pb-6 border-b border-borderWarm">
                  <img
                    src={coverImage}
                    alt={giftTitle}
                    className="w-20 h-20 rounded-lg object-cover border border-borderWarm shrink-0"
                  />
                  <div className="flex flex-col gap-1 min-w-0">
                    <span className="rounded-full bg-stitchGold text-charcoal px-2.5 py-0.5 text-[12px] font-semibold uppercase tracking-[0.8px] self-start">
                      {plan.name} Plan
                    </span>
                    <h3 className="font-serif text-[20px] leading-[28px] font-medium text-charcoal truncate">
                      {giftTitle}
                    </h3>
                    <span className="text-[14px] text-mutedInk truncate">
                      {shortShareUrl}
                    </span>
                  </div>
                </div>

                <ul className="flex flex-col gap-2.5 text-[14px] text-mutedInk">
                  <li className="flex items-center gap-2">
                    <Check size={16} className="text-charcoal shrink-0" aria-hidden="true" />
                    <span>Live shareable website for {validityLabel}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check size={16} className="text-charcoal shrink-0" aria-hidden="true" />
                    <span>Memory polaroids &amp; background melody</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check size={16} className="text-charcoal shrink-0" aria-hidden="true" />
                    <span>Wax-sealed envelope reveal &amp; thank-you replies</span>
                  </li>
                </ul>

                <div className="pt-4 border-t border-borderWarm flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-[14px] text-mutedInk">
                    <span>{plan.name} Keepsake</span>
                    <span className="tabular-nums">₹{priceInr}.00</span>
                  </div>
                  <div className="flex items-center justify-between text-[14px] text-mutedInk">
                    <span>Taxes &amp; Hosting</span>
                    <span>Included</span>
                  </div>
                  <div className="pt-2 flex items-center justify-between">
                    <span className="font-serif text-[20px] font-medium text-charcoal">Total</span>
                    <span className="font-serif text-[36px] leading-[44px] font-medium text-charcoal tabular-nums">
                      ₹{priceInr}
                    </span>
                  </div>
                </div>
              </div>
            </aside>
          </section>
        ) : (
          /* VIEW 2: PUBLISHED CONFIRMATION */
          <section className="max-w-[760px] mx-auto flex flex-col items-center text-center gap-4 md:gap-8 py-2 md:py-4">
            <span
              role="status"
              className="inline-flex items-center gap-1.5 md:gap-2 rounded-full bg-stitchGold text-charcoal px-3.5 md:px-4 py-1 md:py-1.5 text-[12px] font-semibold uppercase tracking-[0.8px]"
            >
              <CheckCircle2 size={15} aria-hidden="true" />
              <span>YOUR KEEPSAKE IS LIVE</span>
            </span>

            <h1 className="font-serif text-[32px] leading-[38px] md:text-[48px] md:leading-[56px] tracking-[-0.5px] font-medium text-charcoal text-balance">
              <span className="md:hidden">
                {receiverName}&apos;s Gift is <em className="italic font-normal">Live</em>
              </span>
              <span className="hidden md:inline">
                {receiverName}&apos;s Gift is Ready to <em className="italic font-normal">Share</em>
              </span>
            </h1>

            <p className="hidden md:block text-[18px] leading-[28px] text-mutedInk max-w-prose text-pretty">
              Copy the link below to send via WhatsApp or text, or save the QR code to print inside a physical card.
            </p>

            {/* Share Card with Link */}
            <div className="w-full rounded-2xl bg-white border border-borderWarm p-5 md:p-8 shadow-sm flex flex-col gap-4 text-left">
              <span className="text-[12px] font-semibold uppercase tracking-[0.8px] text-mutedInk">
                UNIQUE SHAREABLE LINK
              </span>

              <div className="flex items-center justify-between gap-2 rounded-lg bg-canvas border border-borderWarm px-3.5 md:px-4 py-2.5 md:py-3">
                <span className="text-[14px] md:text-[16px] text-charcoal truncate">
                  <span className="md:hidden">{shortShareUrl}</span>
                  <span className="hidden md:inline">{fullShareUrl}</span>
                </span>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="rounded-full bg-charcoal text-white px-3 md:px-4 py-1 md:py-1.5 text-[12px] font-semibold shrink-0 hover:opacity-90 transition"
                >
                  {copied ? 'Copied!' : (
                    <>
                      <span className="md:hidden">Copy</span>
                      <span className="hidden md:inline">Copy Link</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleWhatsAppShare}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-stitchAccent text-charcoal px-6 md:px-5 py-3 md:py-2.5 text-[13px] font-medium hover:-translate-y-0.5 transition-transform"
                >
                  <Share2 size={15} aria-hidden="true" />
                  <span>Share via WhatsApp</span>
                </button>
                <Link
                  to={`/s/${activeSlug}`}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#CCC5C0] bg-white px-5 py-2.5 text-[13px] font-medium text-charcoal hover:bg-surfaceLow transition"
                >
                  <ExternalLink size={15} aria-hidden="true" />
                  <span>Open Live Gift</span>
                </Link>
              </div>
            </div>

            <Link
              to="/my-gifts"
              className="text-[13px] md:text-[15px] font-medium text-mutedInk hover:text-charcoal transition-colors duration-150"
            >
              Return to My Gifts →
            </Link>
          </section>
        )}
      </main>
    </div>
  );
};

export default CheckoutPublishPage;

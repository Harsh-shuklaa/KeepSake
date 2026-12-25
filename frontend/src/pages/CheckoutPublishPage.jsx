import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  QrCode,
  Share2,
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

const POPULAR_BANKS = [
  'HDFC Bank',
  'ICICI Bank',
  'State Bank of India',
  'Axis Bank',
];

const QRCodeGraphic = ({ size = 108, label = 'QR code for your Keepsake' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 108 108"
    fill="none"
    aria-label={label}
  >
    <rect width="108" height="108" fill="#FFFFFF" />
    <rect x="8" y="8" width="28" height="28" rx="3" stroke="#25221F" strokeWidth="4" />
    <rect x="16" y="16" width="12" height="12" fill="#25221F" />
    <rect x="72" y="8" width="28" height="28" rx="3" stroke="#25221F" strokeWidth="4" />
    <rect x="80" y="16" width="12" height="12" fill="#25221F" />
    <rect x="8" y="72" width="28" height="28" rx="3" stroke="#25221F" strokeWidth="4" />
    <rect x="16" y="80" width="12" height="12" fill="#25221F" />
    <rect x="46" y="12" width="8" height="8" fill="#25221F" />
    <rect x="58" y="20" width="8" height="8" fill="#25221F" />
    <rect x="46" y="34" width="16" height="8" fill="#DFAE9F" />
    <rect x="12" y="46" width="16" height="8" fill="#25221F" />
    <rect x="38" y="48" width="12" height="12" fill="#25221F" />
    <rect x="58" y="48" width="12" height="12" fill="#25221F" />
    <rect x="78" y="46" width="18" height="8" fill="#25221F" />
    <rect x="48" y="68" width="10" height="10" fill="#25221F" />
    <rect x="68" y="68" width="14" height="14" fill="#25221F" />
    <rect x="88" y="76" width="12" height="12" fill="#DFAE9F" />
    <rect x="46" y="88" width="16" height="10" fill="#25221F" />
    <rect x="72" y="90" width="24" height="8" fill="#25221F" />
  </svg>
);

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
  const [payMethod, setPayMethod] = useState('upi'); // 'upi' | 'card' | 'netbanking'
  const [upiId, setUpiId] = useState('');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [processing, setProcessing] = useState(false);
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
    durationLabel: '1 Year',
  };
  const priceInr = Number(plan?.price_inr ?? 79);
  const receiverName = surprise?.receiver_name || surprise?.receiverName || 'Maya';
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
      setView('published');
      return;
    }

    setProcessing(true);
    try {
      const orderRes = await apiRequest('/api/payments/create-order', {
        method: 'POST',
        auth: true,
        body: { surpriseId, planId },
      });

      if (orderRes?.alreadyPaid || orderRes?.skipPayment) {
        const pubRes = await apiRequest(
          `/api/surprises/${encodeURIComponent(surpriseId)}/publish`,
          { method: 'POST', auth: true }
        );
        setPublishedSlug(pubRes?.slug || pubRes?.surprise?.slug || activeSlug);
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
              const verifyRes = await apiRequest('/api/payments/verify', {
                method: 'POST',
                auth: true,
                body: {
                  surpriseId,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                },
              });
              let slug = verifyRes?.slug || verifyRes?.surprise?.slug;
              if (!slug) {
                const pubRes = await apiRequest(
                  `/api/surprises/${encodeURIComponent(surpriseId)}/publish`,
                  { method: 'POST', auth: true }
                );
                slug = pubRes?.slug || pubRes?.surprise?.slug || activeSlug;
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
                    {plan.name} Plan • 1 Year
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

              {/* Payment Method Card */}
              <div className="rounded-2xl bg-white border border-borderWarm p-4 md:p-8 flex flex-col gap-4 md:gap-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-[20px] md:text-[24px] font-medium text-charcoal">
                    Payment Method
                  </h2>
                  <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-mutedInk">
                    <Lock size={14} className="hidden md:inline-block" aria-hidden="true" />
                    <span className="md:hidden">Encrypted</span>
                    <span className="hidden md:inline">256-bit Encrypted</span>
                  </span>
                </div>

                {/* Method Tabs */}
                <div className="grid grid-cols-3 gap-1.5 md:gap-2" role="tablist">
                  {[
                    { id: 'upi', label: 'UPI / QR', mobileLabel: 'UPI / QR', icon: QrCode },
                    { id: 'card', label: 'Card', mobileLabel: 'Card', icon: CreditCard },
                    { id: 'netbanking', label: 'NetBanking', mobileLabel: 'Bank', icon: Building2 },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const active = payMethod === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setPayMethod(tab.id)}
                        className={`rounded-lg px-2 md:px-4 py-2 md:py-3 text-[12px] md:text-[13px] font-medium flex items-center justify-center gap-1.5 md:gap-2 transition-colors ${
                          active
                            ? 'border-2 border-charcoal bg-canvas text-charcoal'
                            : 'border border-borderWarm bg-white text-mutedInk hover:text-charcoal'
                        }`}
                      >
                        <Icon size={16} className="hidden md:inline-block" aria-hidden="true" />
                        <span className="md:hidden">{tab.mobileLabel}</span>
                        <span className="hidden md:inline">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* UPI Panel */}
                {payMethod === 'upi' && (
                  <div className="flex flex-col gap-2 md:gap-3">
                    <label className="flex flex-col gap-1">
                      <span className="text-[13px] font-medium text-charcoal">
                        <span className="md:hidden">UPI ID</span>
                        <span className="hidden md:inline">Enter your UPI ID</span>
                      </span>
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="you@okicici"
                        className="rounded-xl border border-[#CCC5C0] bg-canvas px-3.5 py-2.5 md:px-4 md:py-3 text-[16px] text-charcoal placeholder:text-mutedInk/60 focus:outline-none focus:border-charcoal focus:ring-0"
                      />
                    </label>
                    <p className="hidden md:block text-[14px] text-mutedInk">
                      Works with Google Pay, PhonePe, Paytm, and BHIM UPI.
                    </p>
                  </div>
                )}

                {/* Card Panel */}
                {payMethod === 'card' && (
                  <div className="flex flex-col gap-3">
                    <label className="flex flex-col gap-1">
                      <span className="text-[13px] font-medium text-charcoal">Card Number</span>
                      <input
                        type="text"
                        placeholder="4532 •••• •••• 8910"
                        className="rounded-xl border border-[#CCC5C0] bg-canvas px-3.5 py-2.5 md:px-4 md:py-3 text-[16px] text-charcoal tabular-nums placeholder:text-mutedInk/60 focus:outline-none focus:border-charcoal focus:ring-0"
                      />
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <label className="flex flex-col gap-1">
                        <span className="text-[13px] font-medium text-charcoal">Expiry</span>
                        <input
                          type="text"
                          placeholder="08 / 29"
                          className="rounded-xl border border-[#CCC5C0] bg-canvas px-3.5 py-2.5 md:px-4 md:py-3 text-[16px] text-charcoal tabular-nums placeholder:text-mutedInk/60 focus:outline-none focus:border-charcoal focus:ring-0"
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-[13px] font-medium text-charcoal">CVV</span>
                        <input
                          type="password"
                          placeholder="•••"
                          className="rounded-xl border border-[#CCC5C0] bg-canvas px-3.5 py-2.5 md:px-4 md:py-3 text-[16px] text-charcoal tabular-nums placeholder:text-mutedInk/60 focus:outline-none focus:border-charcoal focus:ring-0"
                        />
                      </label>
                    </div>
                  </div>
                )}

                {/* NetBanking Panel */}
                {payMethod === 'netbanking' && (
                  <div className="flex flex-col gap-2">
                    <span className="text-[13px] font-medium text-charcoal">
                      Select Popular Bank
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {POPULAR_BANKS.map((bank) => (
                        <button
                          key={bank}
                          type="button"
                          onClick={() => setSelectedBank(bank)}
                          className={`rounded-xl px-4 py-2.5 text-left text-[13px] font-medium transition-colors ${
                            selectedBank === bank
                              ? 'border border-charcoal bg-canvas text-charcoal'
                              : 'border border-borderWarm bg-white text-mutedInk hover:text-charcoal'
                          }`}
                        >
                          {bank}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {payError && (
                  <p className="text-[13px] text-red-700 bg-red-50 border border-red-200 px-3.5 py-2.5 rounded-lg">
                    {payError}
                  </p>
                )}

                <button
                  type="button"
                  disabled={processing}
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
                    <span>Live shareable website for 1 full year</span>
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

            {/* Share Card with Link + QR */}
            <div className="w-full rounded-2xl bg-white border border-borderWarm p-5 md:p-8 shadow-sm flex flex-col md:grid md:grid-cols-12 gap-4 md:gap-8 items-center text-left">
              {/* Mobile QR on top */}
              <div className="md:hidden p-2.5 rounded-lg bg-canvas border border-borderWarm">
                <QRCodeGraphic size={96} label={`QR code for ${shortShareUrl}`} />
              </div>

              <div className="w-full md:col-span-8 flex flex-col gap-3 md:gap-4">
                <span className="hidden md:inline text-[12px] font-semibold uppercase tracking-[0.8px] text-mutedInk">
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
                    className="hidden md:inline-flex items-center justify-center gap-2 rounded-full border border-[#CCC5C0] bg-white px-5 py-2.5 text-[13px] font-medium text-charcoal hover:bg-surfaceLow transition"
                  >
                    <span>Open Live Gift</span>
                  </Link>
                </div>
              </div>

              {/* Desktop QR Code Right Column */}
              <div className="hidden md:flex md:col-span-4 flex-col items-center gap-2 border-l border-borderWarm pl-6">
                <div className="p-3 rounded-lg bg-canvas border border-borderWarm">
                  <QRCodeGraphic size={108} label={`QR code for ${shortShareUrl}`} />
                </div>
                <span className="text-[12px] font-semibold text-mutedInk">
                  Scan to open gift
                </span>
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

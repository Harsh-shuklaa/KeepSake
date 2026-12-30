import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { KeepsakeLogoMark } from '../components/Navbar';
import CheckoutStepper from '../components/checkout/CheckoutStepper';
import PreviewStep from '../components/checkout/PreviewStep';
import CouponStep from '../components/checkout/CouponStep';
import PaymentStep from '../components/checkout/PaymentStep';
import SuccessStep from '../components/checkout/SuccessStep';
import { apiRequest } from '../lib/apiClient';
import { useFeedback } from '../context/FeedbackContext';
import { usePlans } from '../context/PlansContext';
import { PageLoader } from '../components/ui/KeepsakeLoader';
import {
  getTemplateActualPricePaise,
  normalizePlanId,
} from '../lib/pricing';
import { resolveTemplate } from '../engine/templateRegistry';
import { OCCASION_MAP } from '../engine/occasionRegistry';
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

const getCheckoutStorageKey = (id) => `keepsake_checkout_state_${id || 'default'}`;

const readSavedState = (surpriseId) => {
  if (!surpriseId || typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(getCheckoutStorageKey(surpriseId));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const clearSavedState = (surpriseId) => {
  if (!surpriseId || typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(getCheckoutStorageKey(surpriseId));
  } catch {
    // ignore storage errors
  }
};

const CheckoutPublishPage = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const surpriseId = id || searchParams.get('id') || '';

  const [surprise, setSurprise] = useState(null);
  const [dbTemplate, setDbTemplate] = useState(null);
  const [loading, setLoading] = useState(Boolean(surpriseId));
  const [loadError, setLoadError] = useState('');
  const { toast, showLoader, hideLoader } = useFeedback();
  const { plans } = usePlans();

  // Streamlined 4-step state: 1 Preview | 2 Coupon & Review | 3 Payment | 4 Success
  const [step, setStep] = useState(1);
  const [maxUnlockedStep, setMaxUnlockedStep] = useState(1);

  // Coupon state
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [couponError, setCouponError] = useState('');

  // Payment & publishing state
  const [processing, setProcessing] = useState(false);
  const [alreadyPaid, setAlreadyPaid] = useState(false);
  const [transactionId, setTransactionId] = useState('');
  const [payError, setPayError] = useState('');
  const [publishPending, setPublishPending] = useState(false);
  const [publishError, setPublishError] = useState('');
  const [retryingPublish, setRetryingPublish] = useState(false);
  const [publishedSlug, setPublishedSlug] = useState('');
  const [copied, setCopied] = useState(false);

  const hydratedRef = useRef(false);
  const inFlightPaymentRef = useRef(false);

  const paramPlan = searchParams.get('plan') || '';

  // Load surprise + authoritative template DB price + payment status (plans come from cached PlansContext)
  useEffect(() => {
    let active = true;
    document.title = 'Checkout & Publish — Keepsake';

    if (!surpriseId) {
      setLoading(false);
      return () => {
        active = false;
      };
    }

    setLoading(true);
    setLoadError('');

    Promise.all([
      apiRequest(`/api/surprises/${encodeURIComponent(surpriseId)}`, { auth: true }),
      apiRequest(`/api/surprises/${encodeURIComponent(surpriseId)}/payment-status`, {
        auth: true,
      }).catch(() => null),
    ])
      .then(async ([surpRes, payRes]) => {
        if (!active) return;
        const data = surpRes?.surprise || surpRes;
        setSurprise(data);

        const tplSlug = data?.config?.templateSlug;
        if (tplSlug) {
          const tplRes = await apiRequest(`/api/templates/${encodeURIComponent(tplSlug)}`).catch(() => null);
          if (active && tplRes?.template) {
            setDbTemplate(tplRes.template);
          }
        }

        const isPublished =
          data?.status === 'published' || payRes?.status === 'published';
        const isPaid = Boolean(data?.is_paid || payRes?.isPaid);
        const existingSlug = payRes?.slug || data?.slug || '';

        if (payRes?.transactionId || data?.razorpay_payment_id) {
          setTransactionId(payRes?.transactionId || data?.razorpay_payment_id || '');
        }
        if (existingSlug) {
          setPublishedSlug(existingSlug);
        }

        if (isPublished && existingSlug) {
          setAlreadyPaid(true);
          setPublishPending(false);
          setStep(4);
          setMaxUnlockedStep(4);
          clearSavedState(surpriseId);
          hydratedRef.current = true;
          return;
        }

        const saved = readSavedState(surpriseId);

        if (isPaid) {
          setAlreadyPaid(true);
          setStep(3);
          setMaxUnlockedStep(3);
        } else {
          if (saved?.appliedCoupon?.code) {
            setAppliedCoupon(saved.appliedCoupon);
          }
          const restoredStep = Math.min(3, Math.max(1, Number(saved?.step) || 1));
          const restoredMax = Math.min(
            3,
            Math.max(restoredStep, Number(saved?.maxUnlockedStep) || restoredStep)
          );
          setStep(restoredStep);
          setMaxUnlockedStep(restoredMax);
        }

        hydratedRef.current = true;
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

  // Persist step & coupon across refreshes safely (never stores payment secrets)
  useEffect(() => {
    if (!hydratedRef.current || !surpriseId || step === 4) return;
    try {
      window.sessionStorage.setItem(
        getCheckoutStorageKey(surpriseId),
        JSON.stringify({
          step,
          maxUnlockedStep,
          appliedCoupon,
        })
      );
    } catch {
      // ignore storage errors
    }
  }, [surpriseId, step, maxUnlockedStep, appliedCoupon]);

  const resolvedTpl = useMemo(() => {
    const slug = surprise?.config?.templateSlug;
    return slug ? resolveTemplate(slug, dbTemplate) : null;
  }, [surprise?.config?.templateSlug, dbTemplate]);

  const grossAmountPaise = useMemo(() => {
    if (dbTemplate && Number(dbTemplate.price_paise) > 0) {
      return Number(dbTemplate.price_paise);
    }
    if (resolvedTpl) {
      return getTemplateActualPricePaise(resolvedTpl.raw || resolvedTpl, plans);
    }
    return 4900;
  }, [dbTemplate, resolvedTpl, plans]);

  const derivedPlanId = useMemo(() => {
    if (grossAmountPaise >= 9900) return 'ultimate';
    if (grossAmountPaise >= 7900) return 'premium';
    return normalizePlanId(dbTemplate?.tier || resolvedTpl?.raw?.tier || surprise?.plan_id || 'basic');
  }, [grossAmountPaise, dbTemplate, resolvedTpl, surprise?.plan_id]);

  const discountPaise =
    appliedCoupon
      ? Math.min(Number(appliedCoupon.discountPaise || 0), grossAmountPaise)
      : 0;
  const finalAmountPaise = Math.max(0, grossAmountPaise - discountPaise);

  const occasionSlug = surprise?.config?.occasion || 'birthday';
  const occasionLabel =
    OCCASION_MAP[occasionSlug]?.name ||
    occasionSlug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  const receiverName =
    surprise?.receiver_name || surprise?.receiverName || 'your special person';
  const senderName = surprise?.sender_name || surprise?.senderName || 'You';
  const giftTitle = surprise?.title || `Keepsake for ${receiverName}`;
  const coverImage = resolvedTpl?.thumbnail || getStitchOccasionImage(occasionSlug);
  const activeSlug =
    publishedSlug ||
    surprise?.slug ||
    (surpriseId ? `gift-${surpriseId.slice(0, 6)}` : '');
  const originHost =
    typeof window !== 'undefined' ? window.location.host : 'keepsake.gift';
  const originUrl =
    typeof window !== 'undefined' ? window.location.origin : 'https://keepsake.gift';
  const fullShareUrl = `${originUrl}/s/${activeSlug}`;
  const shortShareUrl = `${originHost}/s/${activeSlug}`;
  const editUrl = surpriseId ? `/create?edit=${encodeURIComponent(surpriseId)}` : '/create';

  const goToStep = useCallback((nextStep) => {
    setPayError('');
    setStep(nextStep);
    setMaxUnlockedStep((prev) => Math.max(prev, Math.min(3, nextStep)));
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleApplyCoupon = async (code) => {
    setCouponError('');
    setValidatingCoupon(true);
    try {
      const res = await apiRequest('/api/coupons/validate', {
        method: 'POST',
        auth: true,
        body: {
          code,
          planId: derivedPlanId,
          templateId: dbTemplate?.id || surprise?.template_id || null,
          templateSlug: surprise?.config?.templateSlug || null,
        },
      });
      if (!res?.valid) {
        const msg = 'This coupon code is not valid.';
        setCouponError(msg);
        toast.error(msg, { title: 'Coupon not applied' });
        return;
      }
      setAppliedCoupon(res);
      toast.success(
        res.lifetimeFree
          ? 'Founder coupon applied — your keepsake is unlocked free!'
          : `Coupon ${res.code} applied!`,
        { title: 'Discount applied' }
      );
    } catch (err) {
      setAppliedCoupon(null);
      const msg = err?.message || 'Invalid or expired coupon code.';
      setCouponError(msg);
      toast.error(msg, { title: 'Coupon error' });
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponError('');
  };

  const publishVerifiedGift = async () => {
    const pubRes = await apiRequest(
      `/api/surprises/${encodeURIComponent(surpriseId)}/publish`,
      { method: 'POST', auth: true }
    );
    const slug =
      pubRes?.publicSlug ||
      pubRes?.slug ||
      pubRes?.surprise?.slug ||
      activeSlug;
    setPublishedSlug(slug);
    setPublishPending(false);
    setPublishError('');
    setStep(4);
    setMaxUnlockedStep(4);
    clearSavedState(surpriseId);
  };

  const handlePublishOnly = async () => {
    if (inFlightPaymentRef.current) return;
    inFlightPaymentRef.current = true;
    setProcessing(true);
    setPayError('');
    try {
      await publishVerifiedGift();
    } catch (err) {
      setPublishPending(true);
      setPublishError(err?.message || 'Could not publish right now. Please retry.');
      setStep(4);
      setMaxUnlockedStep(4);
    } finally {
      setProcessing(false);
      inFlightPaymentRef.current = false;
    }
  };

  const handleRetryPublish = async () => {
    setRetryingPublish(true);
    setPublishError('');
    try {
      await publishVerifiedGift();
    } catch (err) {
      setPublishError(err?.message || 'Publishing is still delayed. Please try again shortly.');
    } finally {
      setRetryingPublish(false);
    }
  };

  const handlePayAndPublish = async () => {
    if (inFlightPaymentRef.current) return;
    setPayError('');
    if (!surpriseId) {
      setPayError('No gift draft selected. Please create or open a draft before checking out.');
      return;
    }

    inFlightPaymentRef.current = true;
    setProcessing(true);
    showLoader('Preparing checkout…', 'Securing your order with Keepsake.');
    try {
      const orderRes = await apiRequest('/api/create-order', {
        method: 'POST',
        auth: true,
        body: {
          surpriseId,
          planId: derivedPlanId,
          ...(appliedCoupon?.code ? { couponCode: appliedCoupon.code } : {}),
        },
      });

      if (orderRes?.freeUnlocked || orderRes?.alreadyPaid || orderRes?.skipPayment) {
        setAlreadyPaid(true);
        if (orderRes?.transactionId || orderRes?.orderId) {
          setTransactionId(orderRes.transactionId || orderRes.orderId);
        }
        showLoader('Publishing your keepsake…', 'Almost ready to share.');
        try {
          await publishVerifiedGift();
          toast.success('Your keepsake is live and ready to share!');
        } catch (pubErr) {
          setPublishPending(true);
          setPublishError(pubErr?.message || 'Could not complete publishing right now.');
          toast.error(pubErr?.message || 'Could not complete publishing right now.');
          setStep(4);
          setMaxUnlockedStep(4);
        } finally {
          hideLoader();
        }
        return;
      }

      hideLoader();
      const loaded = await loadRazorpay();
      if (!loaded || !window.Razorpay) {
        throw new Error('Could not load Razorpay checkout. Please check your connection and try again.');
      }

      await new Promise((resolve) => {
        const rzp = new window.Razorpay({
          key: orderRes.keyId,
          amount: orderRes.amount,
          currency: orderRes.currency || 'INR',
          name: 'Keepsake',
          description: `${resolvedTpl?.name || 'Keepsake'} — ${giftTitle}`,
          order_id: orderRes.orderId,
          theme: { color: '#25221F' },
          handler: async (response) => {
            try {
              showLoader('Verifying payment…', 'Confirming securely with Razorpay.');
              const verifyRes = await apiRequest('/api/verify-payment', {
                method: 'POST',
                auth: true,
                body: {
                  surpriseId,
                  planId: derivedPlanId,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                },
              });
              setAlreadyPaid(true);
              setTransactionId(
                verifyRes?.transactionId || response.razorpay_payment_id || ''
              );

              if (verifyRes?.status === 'published' && verifyRes?.slug) {
                setPublishedSlug(verifyRes.slug);
                setPublishPending(false);
                setStep(4);
                setMaxUnlockedStep(4);
                clearSavedState(surpriseId);
                toast.success('Payment verified! Your keepsake is live.');
              } else {
                showLoader('Publishing your keepsake…', 'Almost ready to share.');
                try {
                  await publishVerifiedGift();
                  toast.success('Payment verified! Your keepsake is live.');
                } catch (pubErr) {
                  setPublishPending(true);
                  setPublishError(
                    pubErr?.message || 'Payment verified, but publishing is delayed. Please retry.'
                  );
                  toast.warning('Payment verified, publishing is delayed. Please retry.');
                  setStep(4);
                  setMaxUnlockedStep(4);
                }
              }
            } catch (verifyErr) {
              const msg =
                verifyErr?.message ||
                'Payment verification could not complete. If money was deducted, please refresh — we will verify automatically.';
              setPayError(msg);
              toast.error(msg, { title: 'Verification issue' });
            } finally {
              hideLoader();
              resolve();
            }
          },
          modal: {
            ondismiss: () => {
              setPayError(
                'Payment was cancelled before completion. You have not been charged — retry whenever you are ready.'
              );
              resolve();
            },
          },
        });

        if (typeof rzp.on === 'function') {
          rzp.on('payment.failed', (resp) => {
            const desc = resp?.error?.description || 'Your payment could not be completed.';
            setPayError(`${desc} You have not been charged — please retry or try another method.`);
            resolve();
          });
        }
        rzp.open();
      });
    } catch (err) {
      const msg = err?.message || 'Payment could not be started. Please try again.';
      setPayError(msg);
      toast.error(msg, { title: 'Checkout error' });
    } finally {
      hideLoader();
      setProcessing(false);
      inFlightPaymentRef.current = false;
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(fullShareUrl);
    } catch {
      // ignore clipboard errors
    }
    setCopied(true);
    toast.success('Share link copied!');
    setTimeout(() => setCopied(false), 1800);
  };

  const handleWhatsAppShare = () => {
    const text = `I made a Keepsake gift just for you! Open it here: ${fullShareUrl}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  if (loading) {
    return <PageLoader message="Preparing your checkout…" />;
  }

  return (
    <div className="min-h-screen w-full flex flex-col bg-canvas text-charcoal font-sans antialiased selection:bg-stitchAccent/30">
      {/* Focused Task Header */}
      <header className="sticky top-0 z-50 bg-canvas/95 backdrop-blur-md border-b border-borderWarm">
        <div className="max-w-[1160px] mx-auto px-5 md:px-8 h-16 md:h-[72px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate(surpriseId ? `/create?edit=${surpriseId}` : '/create')}
              aria-label="Back to Editor"
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-borderWarm bg-white text-charcoal"
            >
              <ArrowLeft size={16} aria-hidden="true" />
            </button>
            <Link
              to="/"
              className="hidden md:flex items-center gap-2 rounded-sm"
            >
              <KeepsakeLogoMark size={26} />
              <span className="font-serif text-2xl font-medium text-charcoal tracking-tight">
                Keepsake
              </span>
            </Link>
            <span className="md:hidden font-serif text-lg font-medium text-charcoal">
              Checkout
            </span>
          </div>

          <Link
            to={editUrl}
            className="hidden md:inline-flex items-center gap-1.5 text-[13px] font-medium text-mutedInk hover:text-charcoal transition-colors"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Back to Editor</span>
          </Link>
        </div>
      </header>

      {/* Main Viewport-Focused Step Area */}
      <main id="top" className="flex-1 max-w-[1160px] w-full mx-auto px-5 md:px-8 py-5 md:py-8 flex flex-col gap-6 md:gap-8">
        <CheckoutStepper
          currentStep={step}
          maxUnlockedStep={maxUnlockedStep}
          isPublished={step === 4 && !publishPending}
          onStepSelect={(target) => {
            if (!processing) goToStep(target);
          }}
        />

        {loadError && (
          <div role="alert" className="rounded-2xl bg-rose-50 border border-rose-200 px-5 py-4 text-sm text-rose-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span>{loadError}</span>
            <Link
              to="/my-gifts"
              className="rounded-full bg-white border border-rose-200 px-4 py-1.5 text-xs font-semibold text-charcoal self-start sm:self-auto"
            >
              Go to My Gifts
            </Link>
          </div>
        )}

        {!surpriseId && !loadError ? (
          <div className="editorial-card p-10 text-center max-w-lg mx-auto my-8 space-y-4">
            <h1 className="font-serif text-3xl font-medium text-charcoal">No gift selected</h1>
            <p className="text-sm text-mutedInk">
              Create or open a gift draft from My Gifts to start checkout.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                to="/create"
                className="rounded-full bg-stitchAccent text-charcoal px-6 py-2.5 text-sm font-semibold"
              >
                Create a Gift
              </Link>
              <Link
                to="/my-gifts"
                className="rounded-full border border-charcoal bg-white text-charcoal px-6 py-2.5 text-sm font-medium"
              >
                My Gifts
              </Link>
            </div>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="flex-1 flex flex-col justify-start"
            >
              {step === 1 && (
                <PreviewStep
                  surprise={surprise}
                  giftTitle={giftTitle}
                  receiverName={receiverName}
                  senderName={senderName}
                  occasionLabel={occasionLabel}
                  templateName={resolvedTpl?.name || ''}
                  templatePricePaise={grossAmountPaise}
                  editUrl={editUrl}
                  onContinue={() => goToStep(2)}
                />
              )}

              {step === 2 && (
                <CouponStep
                  giftTitle={giftTitle}
                  receiverName={receiverName}
                  occasionLabel={occasionLabel}
                  templateName={resolvedTpl?.name || ''}
                  coverImage={coverImage}
                  grossAmountPaise={grossAmountPaise}
                  discountPaise={discountPaise}
                  finalAmountPaise={finalAmountPaise}
                  appliedCoupon={appliedCoupon}
                  validating={validatingCoupon}
                  couponError={couponError}
                  onApplyCoupon={handleApplyCoupon}
                  onRemoveCoupon={handleRemoveCoupon}
                  onBack={() => goToStep(1)}
                  onContinue={() => goToStep(3)}
                />
              )}

              {step === 3 && (
                <PaymentStep
                  giftTitle={giftTitle}
                  receiverName={receiverName}
                  occasionLabel={occasionLabel}
                  templateName={resolvedTpl?.name || ''}
                  coverImage={coverImage}
                  grossAmountPaise={grossAmountPaise}
                  discountPaise={discountPaise}
                  finalAmountPaise={finalAmountPaise}
                  appliedCoupon={appliedCoupon}
                  processing={processing}
                  alreadyPaid={alreadyPaid}
                  payError={payError}
                  onPay={handlePayAndPublish}
                  onPublishOnly={handlePublishOnly}
                  onBack={() => goToStep(2)}
                />
              )}

              {step === 4 && (
                <SuccessStep
                  giftTitle={giftTitle}
                  receiverName={receiverName}
                  fullShareUrl={fullShareUrl}
                  shortShareUrl={shortShareUrl}
                  publishedSlug={activeSlug}
                  transactionId={transactionId}
                  publishPending={publishPending}
                  publishError={publishError}
                  retryingPublish={retryingPublish}
                  copied={copied}
                  onCopyLink={handleCopyLink}
                  onWhatsAppShare={handleWhatsAppShare}
                  onRetryPublish={handleRetryPublish}
                />
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </main>
    </div>
  );
};

export default CheckoutPublishPage;

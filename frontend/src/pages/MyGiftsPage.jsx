import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Eye, Copy, Check, LockOpen, Gift, RefreshCw, Lock, Trash2, CopyPlus } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { useFeedback } from '../context/FeedbackContext';
import { apiRequest } from '../lib/apiClient';
import {
  getEditUsageInfo,
  getEngagementInfo,
  getExpiryInfo,
  getSurpriseTemplateMeta,
} from '../lib/dashboardMetrics';
import { getPlanById, getTemplateActualPricePaise, GLOBAL_PLANS, normalizePlanId } from '../lib/pricing';
import { resolveTemplate } from '../engine/templateRegistry';
import { getStitchOccasionImage } from '../lib/stitchOccasionImages';

const PLAN_BADGE_STYLES = {
  premium: 'bg-stitchGold text-charcoal',
  ultimate: 'bg-stitchSecondary text-charcoal',
  basic: 'bg-white/95 text-charcoal',
};

const MyGiftsPage = () => {
  const { user, loading: authLoading } = useAuth();
  const { toast, confirm } = useFeedback();
  const navigate = useNavigate();

  const [surprises, setSurprises] = useState([]);
  const [quickStartOccasions, setQuickStartOccasions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all'); // 'all' | 'published' | 'draft'
  const [copiedId, setCopiedId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [actionBusyId, setActionBusyId] = useState(null);
  const [actionToast, setActionToast] = useState('');
  const [nowMs, setNowMs] = useState(() => Date.now());

  const notify = (msg) => {
    setActionToast(msg);
    toast.success(msg);
    setTimeout(() => setActionToast((prev) => (prev === msg ? '' : prev)), 2500);
  };

  const handleDuplicate = async (surpriseId) => {
    setActionBusyId(surpriseId);
    try {
      const res = await apiRequest(`/api/surprises/${encodeURIComponent(surpriseId)}/duplicate`, {
        method: 'POST',
        auth: true,
      });
      const created = res?.surprise || res;
      if (created?.id) {
        setSurprises((prev) => [created, ...prev]);
      } else {
        await fetchGifts();
      }
      notify('Gift duplicated as a new draft.');
    } catch (err) {
      notify(err?.message || 'Could not duplicate gift.');
    } finally {
      setActionBusyId(null);
    }
  };

  const handleDeleteGift = async (surpriseObj) => {
    const isLive = surpriseObj?.status === 'published' || Boolean(surpriseObj?.is_paid);
    const ok = await confirm({
      title: isLive ? 'Delete this purchased gift?' : 'Delete this draft?',
      message: isLive
        ? 'This live keepsake and its shared link will stop working permanently. This action cannot be undone.'
        : 'This draft and its saved customizations will be permanently deleted.',
      confirmText: isLive ? 'Yes, delete gift' : 'Delete draft',
      cancelText: 'Keep it',
      variant: 'danger',
    });
    if (!ok) return;
    const surpriseId = surpriseObj.id;
    setActionBusyId(surpriseId);
    try {
      await apiRequest(`/api/surprises/${encodeURIComponent(surpriseId)}`, {
        method: 'DELETE',
        auth: true,
      });
      setSurprises((prev) => prev.filter((item) => item.id !== surpriseId));
      setConfirmDeleteId(null);
      notify(isLive ? 'Gift deleted.' : 'Draft deleted.');
    } catch (err) {
      toast.error(err?.message || 'Could not delete gift.');
    } finally {
      setActionBusyId(null);
    }
  };

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest('/api/occasions/featured')
      .then((res) => {
        if (!active) return;
        const rows = Array.isArray(res?.occasions) ? res.occasions : [];
        setQuickStartOccasions(
          rows.slice(0, 3).map((o) => ({
            slug: o.slug,
            title: o.name,
            subtitle: o.short_description || 'From ₹49 • Explore templates',
            image: o.thumbnail_url || getStitchOccasionImage(o.slug),
          }))
        );
      })
      .catch(() => {
        if (active) setQuickStartOccasions([]);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth?redirect=/my-gifts', { replace: true });
    }
  }, [authLoading, user, navigate]);

  const userId = user?.id || null;

  const fetchGifts = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setError('');
    try {
      const dash = await apiRequest('/api/dashboard', { auth: true });
      setSurprises(Array.isArray(dash?.surprises) ? dash.surprises : []);
    } catch (err) {
      setError(err?.message || 'Unable to load your gifts right now. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (userId) {
      fetchGifts();
    }
  }, [userId, fetchGifts]);

  const handleCopyLink = async (surpriseId, fullUrl) => {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedId(surpriseId);
      toast.success('Share link copied!');
      setTimeout(() => {
        setCopiedId((prev) => (prev === surpriseId ? null : prev));
      }, 1500);
    } catch {
      // Fallback ignored if clipboard permission denied
    }
  };

  const publishedGifts = surprises.filter((s) => s.status === 'published');
  const draftGifts = surprises.filter((s) => s.status !== 'published');
  const publishedCount = publishedGifts.length;
  const draftCount = draftGifts.length;
  const totalOpens = surprises.reduce(
    (sum, s) => sum + getEngagementInfo(s, nowMs).viewCount,
    0
  );

  const filteredGifts = surprises.filter((s) => {
    if (filter === 'published') return s.status === 'published';
    if (filter === 'draft') return s.status !== 'published';
    return true;
  });

  if (authLoading || (!user && !error)) {
    return (
      <div className="min-h-screen bg-canvas flex flex-col">
        <Navbar />
        <main className="flex-1 max-w-[1320px] w-full mx-auto px-5 sm:px-8 py-12">
          <div className="h-10 w-48 bg-surfaceLow rounded-full animate-pulse mb-4" />
          <div className="h-12 w-96 max-w-full bg-surfaceLow rounded-xl animate-pulse mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-[380px] rounded-2xl bg-white border border-borderWarm animate-pulse"
              />
            ))}
          </div>
        </main>
        {actionToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom,0px))] left-1/2 -translate-x-1/2 z-50 rounded-full bg-charcoal text-white px-5 py-2.5 text-[13px] font-medium shadow-lg max-w-[calc(100vw-2rem)] text-center"
        >
          {actionToast}
        </div>
      )}

      <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col bg-canvas text-charcoal font-sans antialiased selection:bg-stitchAccent/30">
      <Navbar />

      <main id="top" className="flex-1">
        {/* Page Header & Summary */}
        <section className="max-w-[1320px] mx-auto px-5 sm:px-8 pt-8 md:pt-12 pb-6 md:pb-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 md:pb-8 border-b border-borderWarm">
            <div className="flex flex-col items-start gap-2.5 max-w-2xl">
              <span
                className="inline-flex items-center rounded-full bg-stitchSecondary text-charcoal px-3.5 md:px-4 py-1 md:py-1.5 text-[12px] font-semibold uppercase tracking-[0.8px]"
              >
                MY GIFTS
              </span>
              <h1 className="font-serif text-[32px] leading-[38px] tracking-[-0.4px] md:text-[48px] md:leading-[56px] md:tracking-[-0.6px] font-medium text-charcoal text-balance">
                Your Keepsakes &amp; <em className="italic font-normal">Surprises</em>
              </h1>
              <p className="text-[16px] leading-[24px] md:text-[18px] md:leading-[28px] text-mutedInk text-pretty">
                Manage your published gift websites, finish drafts, and share links with the people who matter most.
              </p>
            </div>

            <Link
              to="/create"
              className="hidden md:inline-flex items-center justify-center gap-2 rounded-full bg-stitchAccent text-charcoal px-7 py-3.5 text-[15px] font-medium transition-transform duration-150 hover:-translate-y-0.5 shrink-0"
            >
              <Plus size={18} aria-hidden="true" />
              Create a New Gift
            </Link>
          </div>

          {/* Mobile Compact Summary Row */}
          <div className="grid grid-cols-2 gap-2.5 pt-4 md:hidden">
            <div className="rounded-lg bg-white border border-borderWarm p-3">
              <span className="font-serif text-[28px] leading-[34px] font-medium text-charcoal tabular-nums block">
                {publishedCount}
              </span>
              <p className="text-[14px] text-mutedInk">Live Gifts</p>
            </div>
            <div className="rounded-lg bg-white border border-borderWarm p-3">
              <span className="font-serif text-[28px] leading-[34px] font-medium text-charcoal tabular-nums block">
                {totalOpens}
              </span>
              <p className="text-[14px] text-mutedInk">Total Opens</p>
            </div>
          </div>

          {/* Summary Metrics + Filter Tabs */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-4 md:pt-6">
            <div className="flex items-center gap-2 flex-wrap" role="tablist" aria-label="Filter your gifts">
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'all'}
                onClick={() => setFilter('all')}
                className={`rounded-full px-4 md:px-5 py-1.5 md:py-2 text-[12px] md:text-[13px] font-medium transition-colors duration-150 ${
                  filter === 'all'
                    ? 'bg-charcoal text-white'
                    : 'bg-white border border-borderWarm text-mutedInk hover:text-charcoal'
                }`}
              >
                <span className="md:hidden">All ({surprises.length})</span>
                <span className="hidden md:inline">All Gifts ({surprises.length})</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'published'}
                onClick={() => setFilter('published')}
                className={`rounded-full px-4 md:px-5 py-1.5 md:py-2 text-[12px] md:text-[13px] font-medium transition-colors duration-150 ${
                  filter === 'published'
                    ? 'bg-charcoal text-white'
                    : 'bg-white border border-borderWarm text-mutedInk hover:text-charcoal'
                }`}
              >
                Published ({publishedCount})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'draft'}
                onClick={() => setFilter('draft')}
                className={`rounded-full px-4 md:px-5 py-1.5 md:py-2 text-[12px] md:text-[13px] font-medium transition-colors duration-150 ${
                  filter === 'draft'
                    ? 'bg-charcoal text-white'
                    : 'bg-white border border-borderWarm text-mutedInk hover:text-charcoal'
                }`}
              >
                Drafts ({draftCount})
              </button>
            </div>

            <div className="hidden md:flex items-center gap-6 text-mutedInk">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-stitchAccent" />
                <span className="text-[14px] tabular-nums">
                  {publishedCount} Live {publishedCount === 1 ? 'Link' : 'Links'}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Eye size={16} className="text-mutedInk" aria-hidden="true" />
                <span className="text-[14px] tabular-nums">
                  {totalOpens} Total {totalOpens === 1 ? 'Open' : 'Opens'}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Gifts Grid */}
        <section className="max-w-[1320px] mx-auto px-5 sm:px-8 pb-16 md:pb-24">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-[380px] rounded-2xl bg-white border border-borderWarm animate-pulse"
                />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl bg-white border border-borderWarm p-8 md:p-12 text-center max-w-xl mx-auto">
              <p className="font-serif text-xl text-charcoal mb-2">Something went wrong</p>
              <p className="text-sm text-mutedInk mb-6">{error}</p>
              <button
                type="button"
                onClick={fetchGifts}
                className="inline-flex items-center gap-2 rounded-full bg-charcoal text-white px-6 py-2.5 text-sm font-medium hover:opacity-90 transition"
              >
                <RefreshCw size={15} /> Try Again
              </button>
            </div>
          ) : surprises.length === 0 ? (
            <div className="rounded-2xl bg-white border border-borderWarm p-8 md:p-12 text-center max-w-xl mx-auto">
              <div className="w-14 h-14 rounded-full bg-stitchAccentSoft text-charcoal flex items-center justify-center mx-auto mb-4">
                <Gift size={26} />
              </div>
              <h2 className="font-serif text-2xl font-medium text-charcoal mb-2">
                You haven&apos;t created any keepsakes yet
              </h2>
              <p className="text-sm md:text-base text-mutedInk mb-6">
                Pick an occasion, add your favorite memories, and craft a personalized gift website in minutes.
              </p>
              <Link
                to="/create"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-stitchAccent text-charcoal px-7 py-3 text-[15px] font-medium transition-transform duration-150 hover:-translate-y-0.5"
              >
                <Plus size={18} /> Create Your First Gift
              </Link>
            </div>
          ) : filteredGifts.length === 0 ? (
            <div className="rounded-2xl bg-white border border-borderWarm p-8 md:p-12 text-center max-w-xl mx-auto">
              <h2 className="font-serif text-xl font-medium text-charcoal mb-2">
                {filter === 'published' ? 'No published gifts yet' : 'No drafts in progress'}
              </h2>
              <p className="text-sm text-mutedInk mb-6">
                {filter === 'published'
                  ? 'Publish one of your drafts to get a shareable link.'
                  : 'All of your gifts are currently published.'}
              </p>
              <button
                type="button"
                onClick={() => setFilter('all')}
                className="inline-flex items-center justify-center rounded-full border border-charcoal px-6 py-2.5 text-sm font-medium text-charcoal hover:bg-stitchSecondary transition"
              >
                View All Gifts
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8 items-stretch">
              {filteredGifts.map((s) => {
                const isPublished = s.status === 'published';
                const engagement = getEngagementInfo(s, nowMs);
                const expiry = getExpiryInfo(s.expires_at, nowMs);
                const editUsage = getEditUsageInfo(s);
                const tplMeta = getSurpriseTemplateMeta(s);
                const planId = normalizePlanId(s.plan_id || 'basic');
                const plan = getPlanById(GLOBAL_PLANS, planId);
                const tplSlug = s.config?.templateSlug;
                const resolvedGiftTpl = tplSlug ? resolveTemplate(tplSlug) : null;
                const actualPricePaise =
                  Number(s.amount_paise) > 0
                    ? Number(s.amount_paise)
                    : resolvedGiftTpl
                    ? getTemplateActualPricePaise(resolvedGiftTpl.raw || resolvedGiftTpl, GLOBAL_PLANS)
                    : Number(plan?.price_paise || 4900);
                const planName = `₹${Math.round(actualPricePaise / 100)}`;
                const planPriceInr = Math.round(actualPricePaise / 100);
                const planBadgeClass = PLAN_BADGE_STYLES[planId] || PLAN_BADGE_STYLES.basic;
                const coverImage =
                  tplMeta.thumbnail || getStitchOccasionImage(tplMeta.occasionSlug);
                const giftTitle =
                  s.title ||
                  (s.receiver_name ? `Surprise for ${s.receiver_name}` : 'Untitled Keepsake');
                const shareSlug = s.slug || s.id;
                const sharePath = `/s/${shareSlug}`;
                const fullShareUrl =
                  typeof window !== 'undefined'
                    ? `${window.location.origin}${sharePath}`
                    : sharePath;
                const displayShareUrl =
                  typeof window !== 'undefined'
                    ? `${window.location.host}${sharePath}`
                    : sharePath;
                const previewPath = `${sharePath}?preview=1`;

                return (
                  <article
                    key={s.id}
                    data-status={isPublished ? 'published' : 'draft'}
                    className="h-full rounded-2xl bg-white border border-borderWarm overflow-hidden flex flex-col justify-between shadow-sm"
                  >
                    <div>
                      <div className="relative h-40 md:h-52 overflow-hidden bg-surfaceLow">
                        <img
                          src={coverImage}
                          alt={giftTitle}
                          className="w-full h-full object-cover"
                        />
                        {isPublished ? (
                          <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 text-charcoal px-2.5 md:px-3 py-0.5 md:py-1 text-[12px] font-semibold tracking-[0.8px]">
                            <span
                              className={`w-1.5 h-1.5 md:w-2 md:h-2 rounded-full ${
                                expiry.isExpired ? 'bg-roseAccent' : 'bg-stitchAccent'
                              }`}
                            />
                            {expiry.isExpired ? 'Expired' : 'Live'}
                          </span>
                        ) : (
                          <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-stitchSecondary text-charcoal px-2.5 md:px-3 py-0.5 md:py-1 text-[12px] font-semibold tracking-[0.8px]">
                            Draft
                          </span>
                        )}

                        <span
                          className={`hidden md:inline-flex absolute top-3 right-3 rounded-full px-3 py-1 text-[12px] font-semibold uppercase tracking-[0.8px] ${planBadgeClass}`}
                        >
                          {planName}
                        </span>
                      </div>

                      <div className="p-4 md:p-6 flex flex-col gap-2">
                        <span className="text-[12px] font-semibold uppercase tracking-[0.8px] text-mutedInk">
                          {s.template_name ? `${s.template_name} • ` : ''}
                          {tplMeta.occasionLabel} •{' '}
                          {typeof s.paid_amount_paise === 'number'
                            ? s.paid_amount_paise === 0
                              ? 'Paid (Coupon)'
                              : `Paid ₹${Math.round(s.paid_amount_paise / 100)}`
                            : `₹${planPriceInr}`}
                        </span>
                        <h2 className="font-serif text-[20px] leading-[28px] md:text-[24px] md:leading-[32px] font-medium text-charcoal">
                          {giftTitle}
                        </h2>
                        <p className="text-[13px] leading-[19px] text-mutedInk tabular-nums">
                          {isPublished
                            ? `${engagement.viewCount} ${
                                engagement.viewCount === 1 ? 'open' : 'opens'
                              } • ${
                                engagement.lastOpenedLabel
                                  ? `Last viewed ${engagement.lastOpenedLabel}`
                                  : expiry.isExpired
                                  ? 'Expired'
                                  : 'Waiting for first open'
                              }`
                            : `${
                                s.receiver_name ? `For ${s.receiver_name}` : 'Draft in progress'
                              } • Ready to preview`}
                        </p>
                        {(s.purchased_at || s.updated_at) && (
                          <p className="text-[11px] text-mutedInk/85 tabular-nums">
                            {s.purchased_at
                              ? `Purchased ${new Date(s.purchased_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`
                              : ''}
                            {s.purchased_at && s.updated_at ? ' • ' : ''}
                            {s.updated_at
                              ? `Edited ${new Date(s.updated_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`
                              : ''}
                          </p>
                        )}

                        {/* Shareable Link Row */}
                        {isPublished ? (
                          <div className="mt-1 rounded-lg bg-canvas border border-borderWarm px-3 md:px-3.5 py-2 md:py-2.5 flex items-center justify-between gap-2">
                            <span className="text-[12px] font-semibold text-charcoal truncate">
                              {displayShareUrl}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyLink(s.id, fullShareUrl)}
                              className="inline-flex items-center gap-1 text-[12px] font-semibold text-charcoal hover:text-mutedInk shrink-0"
                            >
                              {copiedId === s.id ? (
                                <>
                                  <Check size={14} aria-hidden="true" />
                                  <span>Copied!</span>
                                </>
                              ) : (
                                <>
                                  <Copy size={14} aria-hidden="true" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                        ) : (
                          <div className="mt-1 hidden md:flex rounded-lg bg-surfaceLow border border-borderWarm px-3.5 py-2.5 items-center justify-between gap-2">
                            <span className="text-[14px] text-mutedInk">
                              Link generated on publish
                            </span>
                            <LockOpen size={15} className="text-mutedInk shrink-0" aria-hidden="true" />
                          </div>
                        )}
                      </div>
                    </div>

                    <footer className="px-4 pb-4 md:px-6 md:pb-6 pt-2 md:pt-3 md:border-t md:border-borderWarm space-y-2.5">
                      {confirmDeleteId === s.id ? (
                        <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 flex items-center justify-between gap-2 text-xs">
                          <span className="font-medium text-rose-900">Delete this draft?</span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              disabled={actionBusyId === s.id}
                              onClick={() => handleDeleteDraft(s.id)}
                              className="rounded-full bg-rose-600 text-white px-3 py-1 font-semibold hover:bg-rose-700 disabled:opacity-60"
                            >
                              {actionBusyId === s.id ? 'Deleting…' : 'Delete'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-full bg-white border border-rose-200 text-charcoal px-2.5 py-1 font-medium hover:bg-rose-100"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <Link
                            to={previewPath}
                            className="flex-1 text-center rounded-full border border-charcoal py-2 md:py-2.5 px-4 text-[13px] font-medium text-charcoal transition-colors duration-150 hover:bg-stitchSecondary"
                          >
                            {isPublished ? 'View Gift' : 'Preview'}
                          </Link>

                          {isPublished ? (
                            editUsage.limitReached ? (
                              <button
                                type="button"
                                disabled
                                title={`Edit limit (${editUsage.maxEdits}/${editUsage.maxEdits}) reached`}
                                className="flex-1 inline-flex items-center justify-center gap-1 rounded-full bg-surfaceLow border border-borderWarm py-2 md:py-2.5 px-4 text-[13px] font-medium text-mutedInk cursor-not-allowed"
                              >
                                <Lock size={12} aria-hidden="true" />
                                <span>Edit Limit</span>
                              </button>
                            ) : (
                              <Link
                                to={`/create?edit=${s.id}`}
                                className="flex-1 text-center rounded-full bg-charcoal py-2 md:py-2.5 px-4 text-[13px] font-medium text-white transition-opacity duration-150 hover:opacity-90"
                              >
                                Edit Gift
                              </Link>
                            )
                          ) : (
                            <Link
                              to={`/create?edit=${s.id}`}
                              className="flex-1 text-center rounded-full bg-stitchAccent py-2 md:py-2.5 px-4 text-[13px] font-medium text-charcoal transition-transform duration-150 hover:-translate-y-0.5"
                            >
                              <span className="md:hidden">Continue</span>
                              <span className="hidden md:inline">Continue Editing</span>
                            </Link>
                          )}

                          {isPublished && (s.template_slug || s.config?.templateSlug) ? (
                            <Link
                              to={`/create?template=${encodeURIComponent(s.template_slug || s.config?.templateSlug)}${s.occasion ? `&occasion=${encodeURIComponent(s.occasion)}` : ''}`}
                              title="Create another independent gift with this template (requires separate purchase)"
                              aria-label={`Create another gift with ${s.template_name || 'this template'}`}
                              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-borderWarm bg-white text-mutedInk hover:text-charcoal hover:border-charcoal transition shrink-0"
                            >
                              <CopyPlus size={15} aria-hidden="true" />
                            </Link>
                          ) : (
                            <button
                              type="button"
                              disabled={actionBusyId === s.id}
                              onClick={() => handleDuplicate(s.id)}
                              title="Duplicate as new draft"
                              aria-label={`Duplicate ${giftTitle}`}
                              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-borderWarm bg-white text-mutedInk hover:text-charcoal hover:border-charcoal transition shrink-0 disabled:opacity-50"
                            >
                              <CopyPlus size={15} aria-hidden="true" />
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={actionBusyId === s.id}
                            onClick={() => handleDeleteGift(s)}
                            title={isPublished ? 'Delete gift' : 'Delete draft'}
                            aria-label={`Delete ${giftTitle}`}
                            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-borderWarm bg-white text-mutedInk hover:text-rose-600 hover:border-rose-300 transition shrink-0 disabled:opacity-50"
                          >
                            <Trash2 size={15} aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </footer>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Quick Start Another Gift */}
        <section id="create-new" className="bg-surfaceLow py-16 md:py-24 border-t border-borderWarm">
          <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 md:mb-8">
              <div>
                <h2 className="font-serif text-[28px] leading-[34px] md:text-[36px] md:leading-[44px] font-medium text-charcoal">
                  Start Another Surprise
                </h2>
                <p className="hidden md:block text-[16px] text-mutedInk mt-1">
                  Pick a popular occasion to begin a fresh Keepsake in minutes.
                </p>
              </div>
              <Link
                to="/occasions"
                className="hidden md:inline-block text-[15px] font-medium text-charcoal underline underline-offset-4 hover:text-mutedInk transition"
              >
                Browse all occasions
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-6">
              {quickStartOccasions.map((item, idx) => (
                <Link
                  key={item.slug}
                  to={`/create?occasion=${item.slug}`}
                  className={`rounded-xl bg-white border border-borderWarm p-3.5 md:p-6 items-center gap-4 transition-colors duration-150 hover:bg-stitchSecondary/40 ${
                    idx === 2 ? 'hidden md:flex' : 'flex'
                  }`}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-12 h-12 md:w-16 md:h-16 rounded-lg object-cover shrink-0"
                  />
                  <div>
                    <h3 className="font-serif text-[20px] leading-[28px] font-medium text-charcoal">
                      {item.title}
                    </h3>
                    <p className="text-[14px] text-mutedInk">{item.subtitle}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      {actionToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom,0px))] left-1/2 -translate-x-1/2 z-50 rounded-full bg-charcoal text-white px-5 py-2.5 text-[13px] font-medium shadow-lg max-w-[calc(100vw-2rem)] text-center"
        >
          {actionToast}
        </div>
      )}

      <Footer />
    </div>
  );
};

export default MyGiftsPage;

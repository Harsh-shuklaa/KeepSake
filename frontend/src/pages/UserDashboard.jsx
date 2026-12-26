import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, FileEdit, LogOut, Mail, Plus } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/apiClient';
import { getEngagementInfo, getSurpriseTemplateMeta } from '../lib/dashboardMetrics';
import { getPlanById, GLOBAL_PLANS, normalizePlanId } from '../lib/pricing';
import { getStitchOccasionImage } from '../lib/stitchOccasionImages';

const UPCOMING_MOMENTS = [
  { title: 'Diwali Gratitude', subtitle: 'Festival Keepsake', occasion: 'diwali' },
  { title: 'New Year Reflection', subtitle: 'Year in Review', occasion: 'new-year' },
  { title: 'Best Friend Note', subtitle: 'Just Because', occasion: 'best-friend' },
];

const formatRelativeTime = (isoDate) => {
  if (!isoDate) return '';
  const ts = new Date(isoDate).getTime();
  if (Number.isNaN(ts)) return '';
  const diffMin = Math.floor((Date.now() - ts) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  return `${diffDays}d ago`;
};

const UserDashboard = () => {
  const { user, loading: authLoading, logout } = useAuth();
  const navigate = useNavigate();

  const [surprises, setSurprises] = useState([]);
  const [responses, setResponses] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(null);
  const [toast, setToast] = useState('');
  const [nowMs, setNowMs] = useState(() => Date.now());

  const [prefs, setPrefs] = useState({
    midnightAutoSend: true,
    secretLock: true,
    liveOpenAlerts: true,
  });

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? '' : prev));
    }, 2400);
  };

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth?redirect=/dashboard', { replace: true });
    }
  }, [authLoading, user, navigate]);

  const loadDashboard = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [dash, resp] = await Promise.all([
        apiRequest('/api/dashboard', { auth: true }).catch(() => ({
          surprises: [],
          unreadResponsesCount: 0,
        })),
        apiRequest('/api/responses', { auth: true }).catch(() => ({
          responses: [],
          unreadCount: 0,
        })),
      ]);
      setSurprises(Array.isArray(dash?.surprises) ? dash.surprises : []);
      setResponses(Array.isArray(resp?.responses) ? resp.responses : []);
      setUnreadCount(
        typeof resp?.unreadCount === 'number'
          ? resp.unreadCount
          : Number(dash?.unreadResponsesCount || 0)
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleCopyLink = async (id, url) => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // ignore clipboard errors
    }
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 1500);
  };

  const handleMarkAsRead = async (responseId) => {
    try {
      await apiRequest(`/api/responses/${encodeURIComponent(responseId)}/read`, {
        method: 'PATCH',
        auth: true,
      });
      setResponses((prev) =>
        prev.map((r) => (r.id === responseId ? { ...r, is_read: true, isRead: true } : r))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch {
      showToast('Could not mark note as read.');
    }
  };

  const handleSignOut = () => {
    logout();
    navigate('/');
  };

  const rawDisplayName =
    user?.profile?.full_name || user?.fullName || user?.email?.split('@')[0] || 'Creator';
  const firstName = rawDisplayName.trim().split(/\s+/)[0] || 'Creator';
  const liveGifts = surprises.filter((s) => s.status === 'published');
  const draftGifts = surprises.filter((s) => s.status !== 'published');
  const totalOpens = surprises.reduce(
    (sum, s) => sum + getEngagementInfo(s, nowMs).viewCount,
    0
  );
  const recentGifts = surprises.slice(0, 3);
  const latestReplies = responses.slice(0, 2);

  if (authLoading || (!user && loading)) {
    return (
      <div className="min-h-screen bg-canvas flex flex-col">
        <Navbar />
        <main className="flex-1 max-w-[1320px] w-full mx-auto px-5 md:px-8 py-12 space-y-8">
          <div className="h-12 w-72 bg-surfaceLow rounded-xl animate-pulse" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-32 rounded-2xl bg-white border border-borderWarm animate-pulse"
              />
            ))}
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col bg-canvas text-charcoal font-sans antialiased selection:bg-stitchAccent/30">
      <Navbar />

      <main id="top" className="flex-1 max-w-[1320px] w-full mx-auto px-5 md:px-8 py-6 md:py-12 flex flex-col gap-8 md:gap-12">
        {/* Dashboard Greeting Header */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-8 md:pb-6 md:border-b md:border-borderWarm">
          <div className="flex flex-col items-start gap-1.5 md:gap-2">
            <span
              role="status"
              className="inline-flex items-center rounded-full bg-stitchSecondary text-charcoal px-3.5 md:px-4 py-1 md:py-1.5 text-[12px] font-semibold uppercase tracking-[0.8px]"
            >
              <span className="md:hidden">DASHBOARD</span>
              <span className="hidden md:inline">CREATOR DASHBOARD</span>
            </span>
            <h1 className="font-serif text-[32px] leading-[38px] tracking-[-0.4px] md:text-[48px] md:leading-[56px] md:tracking-[-0.6px] font-medium text-charcoal text-balance">
              Welcome back, <em className="italic font-normal">{firstName}</em>
            </h1>
            <p className="text-[16px] leading-[24px] md:text-[18px] md:leading-[28px] text-mutedInk text-pretty">
              <span className="md:hidden">
                Track live gift opens, read thank-you notes, and finish drafts.
              </span>
              <span className="hidden md:inline">
                Track live gift opens, read thank-you replies, and prepare for upcoming celebrations.
              </span>
            </p>
          </div>

          <div className="hidden md:flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-borderWarm bg-white text-mutedInk hover:text-charcoal px-4 py-3 text-[13px] font-medium transition-colors"
            >
              <LogOut size={15} aria-hidden="true" />
              <span>Sign Out</span>
            </button>
            <Link
              to="/create"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-stitchAccent text-charcoal px-7 py-3.5 text-[15px] font-medium transition-transform duration-150 hover:-translate-y-0.5"
            >
              <Plus size={18} aria-hidden="true" />
              <span>Create a New Gift</span>
            </Link>
          </div>
        </section>

        {/* Glanceable Top Metrics (2x2 on mobile, 4 cols on desktop) */}
        <section aria-label="Gift overview metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 lg:gap-6 items-stretch">
          <div className="h-full rounded-2xl bg-white border border-borderWarm p-4 lg:p-6 flex flex-col justify-between gap-1.5 lg:gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold uppercase tracking-[0.8px] text-mutedInk">
                <span className="lg:hidden">LIVE GIFTS</span>
                <span className="hidden lg:inline">LIVE KEEPSAKES</span>
              </span>
              <span className="hidden lg:block w-2.5 h-2.5 rounded-full bg-stitchAccent" />
            </div>
            <span className="font-serif text-[28px] leading-[34px] lg:text-[48px] lg:leading-[56px] font-medium text-charcoal tabular-nums">
              {liveGifts.length}
            </span>
            <span className="hidden lg:block text-[14px] text-mutedInk">
              {liveGifts.length === 1 ? '1 link active' : `${liveGifts.length} links active`}
            </span>
          </div>

          <div className="h-full rounded-2xl bg-white border border-borderWarm p-4 lg:p-6 flex flex-col justify-between gap-1.5 lg:gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold uppercase tracking-[0.8px] text-mutedInk">
                TOTAL OPENS
              </span>
              <Eye size={18} className="hidden lg:block text-mutedInk" aria-hidden="true" />
            </div>
            <span className="font-serif text-[28px] leading-[34px] lg:text-[48px] lg:leading-[56px] font-medium text-charcoal tabular-nums">
              {totalOpens}
            </span>
            <span className="hidden lg:block text-[14px] text-mutedInk tabular-nums">
              Across all published gifts
            </span>
          </div>

          <div className="h-full rounded-2xl bg-white border border-borderWarm p-4 lg:p-6 flex flex-col justify-between gap-1.5 lg:gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold uppercase tracking-[0.8px] text-mutedInk">
                <span className="lg:hidden">REPLIES</span>
                <span className="hidden lg:inline">THANK-YOU NOTES</span>
              </span>
              <Mail size={18} className="hidden lg:block text-mutedInk" aria-hidden="true" />
            </div>
            <span className="font-serif text-[28px] leading-[34px] lg:text-[48px] lg:leading-[56px] font-medium text-charcoal tabular-nums">
              {responses.length}
            </span>
            <span className="hidden lg:block text-[14px] text-mutedInk">
              {unreadCount > 0 ? `${unreadCount} unread note${unreadCount === 1 ? '' : 's'}` : 'All caught up'}
            </span>
          </div>

          <div className="h-full rounded-2xl bg-white border border-borderWarm p-4 lg:p-6 flex flex-col justify-between gap-1.5 lg:gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold uppercase tracking-[0.8px] text-mutedInk">
                DRAFTS
              </span>
              <FileEdit size={18} className="hidden lg:block text-mutedInk" aria-hidden="true" />
            </div>
            <span className="font-serif text-[28px] leading-[34px] lg:text-[48px] lg:leading-[56px] font-medium text-charcoal tabular-nums">
              {draftGifts.length}
            </span>
            <span className="hidden lg:block text-[14px] text-mutedInk truncate">
              {draftGifts[0]?.title || 'Ready for a new gift'}
            </span>
          </div>
        </section>

        {/* Main Split Workspace */}
        <section className="flex flex-col lg:grid lg:grid-cols-12 gap-8 items-start">
          {/* Left Column (8 cols on desktop) */}
          <div className="w-full lg:col-span-8 flex flex-col gap-6 lg:gap-8">
            {/* Your Keepsakes */}
            <div className="rounded-2xl bg-white border border-borderWarm p-4 lg:p-8 flex flex-col gap-4 lg:gap-6">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-[20px] lg:text-[24px] font-medium text-charcoal">
                  Your Keepsakes
                </h2>
                <Link
                  to="/my-gifts"
                  className="text-[12px] lg:text-[13px] font-medium text-mutedInk hover:text-charcoal transition-colors"
                >
                  View all ({surprises.length}) →
                </Link>
              </div>

              {loading ? (
                <div className="space-y-3">
                  {[1, 2].map((n) => (
                    <div key={n} className="h-16 rounded-xl bg-surfaceLow animate-pulse" />
                  ))}
                </div>
              ) : recentGifts.length === 0 ? (
                <div className="rounded-xl bg-surfaceLow border border-borderWarm p-6 text-center space-y-3">
                  <p className="font-serif text-lg text-charcoal">No Keepsakes yet</p>
                  <p className="text-sm text-mutedInk">
                    Create your first personalized gift website in minutes.
                  </p>
                  <Link
                    to="/create"
                    className="inline-flex items-center justify-center rounded-full bg-stitchAccent text-charcoal px-6 py-2.5 text-[14px] font-medium"
                  >
                    Create a Gift
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col divide-y divide-borderWarm">
                  {recentGifts.map((s) => {
                    const isPublished = s.status === 'published';
                    const tplMeta = getSurpriseTemplateMeta(s);
                    const engagement = getEngagementInfo(s, nowMs);
                    const planId = normalizePlanId(s.plan_id || 'basic');
                    const plan = getPlanById(GLOBAL_PLANS, planId);
                    const cover =
                      tplMeta.thumbnail || getStitchOccasionImage(tplMeta.occasionSlug);
                    const sharePath = `/s/${s.slug || s.id}`;
                    const fullUrl =
                      typeof window !== 'undefined'
                        ? `${window.location.origin}${sharePath}`
                        : sharePath;
                    const giftTitle =
                      s.title ||
                      (s.receiver_name ? `For ${s.receiver_name}` : 'Untitled Keepsake');

                    return (
                      <div
                        key={s.id}
                        className="py-3 lg:py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-3 lg:gap-4"
                      >
                        <div className="flex items-center gap-3 lg:gap-4 min-w-0">
                          <img
                            src={cover}
                            alt={giftTitle}
                            className="w-12 h-12 lg:w-16 lg:h-16 rounded-lg object-cover border border-borderWarm shrink-0"
                          />
                          <div className="flex flex-col gap-0.5 lg:gap-1 min-w-0">
                            <div className="flex items-center gap-2 min-w-0">
                              <h3 className="font-serif text-[16px] lg:text-[20px] leading-[22px] lg:leading-[28px] font-medium text-charcoal truncate">
                                {giftTitle}
                              </h3>
                              {isPublished ? (
                                <span className="hidden lg:inline-flex items-center gap-1 rounded-full bg-surfaceLow px-2.5 py-0.5 text-[12px] font-semibold text-charcoal shrink-0">
                                  <span className="w-1.5 h-1.5 rounded-full bg-stitchAccent" />
                                  Live
                                </span>
                              ) : (
                                <span className="hidden lg:inline-flex rounded-full bg-stitchSecondary px-2.5 py-0.5 text-[12px] font-semibold text-charcoal shrink-0">
                                  Draft
                                </span>
                              )}
                            </div>
                            <span className="text-[13px] lg:text-[14px] text-mutedInk tabular-nums truncate">
                              {isPublished
                                ? `${engagement.viewCount} opens • ${plan?.name || 'Live'} (₹${plan?.price_inr ?? 49})`
                                : `Draft • ${s.receiver_name ? `For ${s.receiver_name}` : 'In progress'}`}
                            </span>
                          </div>
                        </div>

                        {isPublished ? (
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleCopyLink(s.id, fullUrl)}
                              className="hidden lg:inline-flex rounded-full border border-borderWarm bg-canvas px-4 py-1.5 text-[12px] font-semibold text-charcoal hover:border-[#CCC5C0]"
                            >
                              {copiedId === s.id ? 'Copied!' : 'Copy Link'}
                            </button>
                            <Link
                              to={`${sharePath}?preview=1`}
                              className="rounded-full bg-charcoal text-white px-3.5 lg:px-4 py-1.5 text-[12px] font-semibold hover:opacity-90"
                            >
                              Open
                            </Link>
                          </div>
                        ) : (
                          <Link
                            to={`/create?edit=${s.id}`}
                            className="rounded-full bg-stitchAccent text-charcoal px-3.5 lg:px-5 py-1.5 lg:py-2 text-[12px] font-semibold shrink-0 hover:-translate-y-0.5 transition-transform"
                          >
                            <span className="lg:hidden">Resume</span>
                            <span className="hidden lg:inline">Resume Editing</span>
                          </Link>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Recipient Replies Inbox */}
            <div className="rounded-2xl bg-white border border-borderWarm p-4 lg:p-8 flex flex-col gap-4 lg:gap-6">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-[20px] lg:text-[24px] font-medium text-charcoal">
                  <span className="lg:hidden">Thank-You Replies</span>
                  <span className="hidden lg:inline">Recipient Replies</span>
                </h2>
                <span className="rounded-full bg-stitchAccentSoft text-charcoal px-2.5 lg:px-3 py-0.5 lg:py-1 text-[12px] font-semibold">
                  {unreadCount} {unreadCount === 1 ? 'Unread' : 'Unread'}
                </span>
              </div>

              {latestReplies.length === 0 ? (
                <div className="rounded-xl bg-surfaceLow border border-borderWarm p-5 text-center">
                  <p className="text-sm text-mutedInk">
                    When recipients react or send a thank-you note, their replies will appear here.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 lg:gap-4 items-stretch">
                  {latestReplies.map((resp) => {
                    const isRead = Boolean(resp.is_read ?? resp.isRead);
                    return (
                      <article
                        key={resp.id}
                        className={`h-full rounded-xl border border-borderWarm p-4 lg:p-6 flex flex-col justify-between gap-3 ${
                          isRead ? 'bg-canvas' : 'bg-surfaceLow'
                        }`}
                      >
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-serif text-[16px] lg:text-[20px] font-medium text-charcoal truncate">
                              From {resp.receiver_name || resp.sender_label || 'Recipient'}
                            </span>
                            <span className="text-[12px] font-semibold text-mutedInk shrink-0">
                              {formatRelativeTime(resp.created_at || resp.createdAt)}
                            </span>
                          </div>
                          {resp.reaction && (
                            <span className="text-xs font-semibold text-charcoal">
                              {resp.reaction}
                            </span>
                          )}
                          {resp.message && (
                            <p className="text-[14px] leading-[20px] text-charcoal/90 text-pretty">
                              &ldquo;{resp.message}&rdquo;
                            </p>
                          )}
                        </div>

                        {isRead ? (
                          <span className="text-[12px] font-semibold text-mutedInk">Read</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleMarkAsRead(resp.id)}
                            className="self-start text-[12px] font-semibold text-mutedInk hover:text-charcoal underline underline-offset-4"
                          >
                            Mark as read
                          </button>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Collaborative Group Keepsakes */}
            <div className="rounded-2xl bg-white border border-borderWarm p-4 lg:p-8 flex flex-col gap-3 lg:gap-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                  <h2 className="font-serif text-[20px] lg:text-[24px] font-medium text-charcoal">
                    Group Keepsakes
                  </h2>
                  <span className="hidden lg:inline text-[14px] text-mutedInk">
                    Invite friends &amp; family to add their own photos and wishes
                  </span>
                </div>
                <span className="rounded-full bg-stitchSecondary text-charcoal px-2.5 lg:px-3 py-0.5 lg:py-1 text-[12px] font-semibold tabular-nums shrink-0">
                  4 / 8 Joined
                </span>
              </div>

              <div className="rounded-xl bg-surfaceLow border border-borderWarm p-4 lg:p-6 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 lg:gap-4 min-w-0">
                  <img
                    src={getStitchOccasionImage('anniversary')}
                    alt="Group Keepsake"
                    className="w-12 h-12 lg:w-14 lg:h-14 rounded-lg object-cover border border-borderWarm shrink-0"
                  />
                  <div className="flex flex-col gap-1 min-w-0">
                    <span className="font-serif text-[16px] lg:text-[20px] font-medium text-charcoal truncate">
                      Family Celebration Scrapbook
                    </span>
                    <div className="flex items-center gap-1">
                      <span className="hidden lg:inline-flex items-center justify-center w-6 h-6 rounded-full bg-charcoal text-white text-[11px] font-semibold">
                        AK
                      </span>
                      <span className="hidden lg:inline-flex items-center justify-center w-6 h-6 rounded-full bg-stitchAccent text-charcoal text-[11px] font-semibold">
                        MR
                      </span>
                      <span className="hidden lg:inline-flex items-center justify-center w-6 h-6 rounded-full bg-stitchSecondary text-charcoal text-[11px] font-semibold">
                        SK
                      </span>
                      <span className="text-[13px] lg:text-[14px] text-mutedInk lg:pl-1">
                        Collaborative invites coming soon
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => showToast('Group Keepsake invites are coming soon!')}
                  className="rounded-full bg-charcoal text-white px-3.5 lg:px-4 py-1.5 lg:py-2 text-[12px] font-semibold shrink-0 hover:opacity-90"
                >
                  <span className="lg:hidden">Invite</span>
                  <span className="hidden lg:inline">Copy Invite Link</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column (4 cols on desktop) */}
          <aside className="w-full lg:col-span-4 flex flex-col gap-6 lg:gap-8">
            {/* Upcoming Moments */}
            <div className="rounded-2xl bg-surfaceLow border border-borderWarm p-4 lg:p-8 flex flex-col gap-3 lg:gap-4">
              <h2 className="font-serif text-[20px] lg:text-[24px] font-medium text-charcoal">
                Upcoming Moments
              </h2>

              <div className="flex flex-col gap-2">
                {UPCOMING_MOMENTS.map((item, idx) => (
                  <div
                    key={item.occasion}
                    className={`rounded-xl bg-white border border-borderWarm p-3.5 lg:p-4 items-center justify-between gap-2 ${
                      idx === 2 ? 'hidden lg:flex' : 'flex'
                    }`}
                  >
                    <div className="flex flex-col">
                      <span className="font-serif text-[16px] lg:text-[18px] font-medium text-charcoal">
                        {item.title}
                      </span>
                      <span className="text-[13px] text-mutedInk">{item.subtitle}</span>
                    </div>
                    <Link
                      to={`/create?occasion=${item.occasion}`}
                      className="rounded-full bg-stitchAccent text-charcoal px-3.5 py-1 text-[12px] font-semibold shrink-0"
                    >
                      Start
                    </Link>
                  </div>
                ))}
              </div>
            </div>

            {/* Delivery & Privacy Controls */}
            <div className="rounded-2xl bg-white border border-borderWarm p-4 lg:p-8 flex flex-col gap-3 lg:gap-4">
              <h2 className="font-serif text-[20px] lg:text-[24px] font-medium text-charcoal">
                Delivery &amp; Privacy
              </h2>

              <div className="flex flex-col gap-2">
                <label className="flex items-center justify-between py-2 border-b border-borderWarm cursor-pointer">
                  <div className="flex flex-col pr-3">
                    <span className="text-[13px] font-medium text-charcoal">
                      Midnight Auto-Send
                    </span>
                    <span className="text-[13px] text-mutedInk">
                      Schedule gift reveal at 12:00 AM
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs.midnightAutoSend}
                    onChange={(e) =>
                      setPrefs((p) => ({ ...p, midnightAutoSend: e.target.checked }))
                    }
                    className="w-5 h-5 rounded border-[#CCC5C0] text-charcoal focus:ring-0"
                  />
                </label>

                <label className="flex items-center justify-between py-2 border-b border-borderWarm cursor-pointer">
                  <div className="flex flex-col pr-3">
                    <span className="text-[13px] font-medium text-charcoal">
                      Secret Question Lock
                    </span>
                    <span className="text-[13px] text-mutedInk">
                      Require passcode before opening
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs.secretLock}
                    onChange={(e) =>
                      setPrefs((p) => ({ ...p, secretLock: e.target.checked }))
                    }
                    className="w-5 h-5 rounded border-[#CCC5C0] text-charcoal focus:ring-0"
                  />
                </label>

                <label className="flex items-center justify-between pt-1 cursor-pointer">
                  <div className="flex flex-col pr-3">
                    <span className="text-[13px] font-medium text-charcoal">
                      Live Open Alerts
                    </span>
                    <span className="text-[13px] text-mutedInk">
                      Instant ping when opened
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs.liveOpenAlerts}
                    onChange={(e) =>
                      setPrefs((p) => ({ ...p, liveOpenAlerts: e.target.checked }))
                    }
                    className="w-5 h-5 rounded border-[#CCC5C0] text-charcoal focus:ring-0"
                  />
                </label>
              </div>
            </div>

            {/* Quick Start (Desktop) */}
            <div className="hidden lg:flex rounded-2xl bg-white border border-borderWarm p-8 flex-col gap-4">
              <h2 className="font-serif text-[24px] font-medium text-charcoal">
                Quick Start
              </h2>
              <p className="text-[14px] text-mutedInk">
                Pick a ready-made layout and personalize it in minutes.
              </p>
              <div className="flex flex-col gap-2">
                <Link
                  to="/create?occasion=open-when-sad"
                  className="rounded-xl border border-borderWarm p-3 flex items-center gap-3 hover:border-[#CCC5C0] transition-colors"
                >
                  <img
                    src="/images/stitch/auth-envelopes.jpg"
                    alt="Wax-Sealed Letters"
                    className="w-12 h-12 rounded-md object-cover shrink-0"
                  />
                  <div className="flex flex-col">
                    <span className="text-[13px] font-medium text-charcoal">
                      Wax-Sealed Letters
                    </span>
                    <span className="text-[13px] text-mutedInk">From ₹49</span>
                  </div>
                </Link>
                <Link
                  to="/create?occasion=birthday"
                  className="rounded-xl border border-borderWarm p-3 flex items-center gap-3 hover:border-[#CCC5C0] transition-colors"
                >
                  <img
                    src={getStitchOccasionImage('birthday')}
                    alt="Candlelight Editorial"
                    className="w-12 h-12 rounded-md object-cover shrink-0"
                  />
                  <div className="flex flex-col">
                    <span className="text-[13px] font-medium text-charcoal">
                      Candlelight Editorial
                    </span>
                    <span className="text-[13px] text-mutedInk">From ₹79</span>
                  </div>
                </Link>
              </div>
            </div>
          </aside>
        </section>

        {/* Mobile Sign Out */}
        <div className="flex md:hidden justify-center pb-2">
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 rounded-full border border-borderWarm bg-white px-5 py-2 text-[13px] font-medium text-mutedInk"
          >
            <LogOut size={14} aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </main>

      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 rounded-full bg-charcoal text-white px-5 py-2.5 text-[13px] font-medium shadow-lg">
          {toast}
        </div>
      )}

      <Footer />
    </div>
  );
};

export default UserDashboard;

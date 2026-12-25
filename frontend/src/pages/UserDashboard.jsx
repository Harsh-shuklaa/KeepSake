import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Gift,
  PlusCircle,
  Receipt,
  Heart,
  Settings,
  HelpCircle,
  LogOut,
  Search,
  ExternalLink,
  Copy,
  Check,
  MessageSquareHeart,
  CheckCheck,
  Mic,
  Eye,
  Clock,
  PencilLine,
  Lock,
  Sparkles,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/apiClient';
import {
  getEditUsageInfo,
  getEngagementInfo,
  getExpiryInfo,
  getSurpriseTemplateMeta,
} from '../lib/dashboardMetrics';

const UserDashboard = () => {
  const { user, loading: authLoading, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview'); // overview | surprises | responses | orders | favorites | settings | support
  const [surprises, setSurprises] = useState([]);
  const [responses, setResponses] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [wishlists, setWishlists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [copiedId, setCopiedId] = useState(null);
  const [toastMessage, setToastMessage] = useState('');
  const [nowMs, setNowMs] = useState(() => Date.now());

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? '' : prev));
    }, 3000);
  };

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [saveMsg, setSaveMsg] = useState('');
  const [tickets, setTickets] = useState([]);
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMsg, setTicketMsg] = useState('');
  const [ticketStatus, setTicketStatus] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [authLoading, user, navigate]);

  useEffect(() => {
    if (!user) return;
    setFullName(user.profile?.full_name || '');
    setPhone(user.profile?.phone || '');
    Promise.all([
      apiRequest('/api/dashboard', { auth: true }).catch(() => ({ surprises: [], orders: [], payments: [], unreadResponsesCount: 0 })),
      apiRequest('/api/responses', { auth: true }).catch(() => ({ responses: [], unreadCount: 0 })),
      apiRequest('/api/wishlists', { auth: true }).catch(() => ({ wishlists: [] })),
      apiRequest('/api/support/tickets', { auth: true }).catch(() => ({ tickets: [] })),
    ]).then(([dash, resp, wish, tkt]) => {
      setSurprises(dash.surprises || []);
      setOrders(dash.orders || []);
      setPayments(dash.payments || []);
      setResponses(resp.responses || []);
      setUnreadCount(
        typeof resp.unreadCount === 'number'
          ? resp.unreadCount
          : Number(dash.unreadResponsesCount || 0)
      );
      setWishlists(wish.wishlists || []);
      setTickets(tkt.tickets || []);
      setLoading(false);
    });
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaveMsg('');
    await apiRequest('/api/profile', {
      method: 'PATCH',
      auth: true,
      body: { fullName, phone },
    });
    await refreshUser();
    setSaveMsg('Profile updated!');
  };

  const togglePublish = async (s) => {
    const endpoint = s.status === 'published' ? `/api/surprises/${s.id}/unpublish` : `/api/surprises/${s.id}/publish`;
    try {
      const res = await apiRequest(endpoint, { method: 'POST', auth: true });
      setSurprises((prev) => prev.map((item) => (item.id === s.id ? { ...item, status: res.surprise.status } : item)));
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredSurprises = surprises.filter((s) => {
    const engagement = getEngagementInfo(s, nowMs);
    const expiry = getExpiryInfo(s.expires_at, nowMs);

    if (statusFilter === 'published' && s.status !== 'published') return false;
    if (statusFilter === 'draft' && s.status !== 'draft') return false;
    if (statusFilter === 'unpublished' && s.status !== 'unpublished') return false;
    if (statusFilter === 'opened' && !(s.status === 'published' && engagement.isOpened)) return false;
    if (statusFilter === 'not_opened' && !(s.status === 'published' && !engagement.isOpened)) return false;
    if (statusFilter === 'expired' && !expiry.isExpired) return false;

    if (search.trim()) {
      const q = search.toLowerCase();
      const meta = getSurpriseTemplateMeta(s);
      return (
        s.title?.toLowerCase().includes(q) ||
        s.receiver_name?.toLowerCase().includes(q) ||
        meta.occasionLabel?.toLowerCase().includes(q) ||
        meta.templateName?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const duplicateSurprise = async (id) => {
    try {
      const res = await apiRequest(`/api/surprises/${id}/duplicate`, { method: 'POST', auth: true });
      if (res?.surprise) {
        const source = surprises.find((item) => item.id === id);
        const maxEdits = source?.max_edits ?? 3;
        setSurprises((prev) => [
          {
            ...res.surprise,
            receiver_name: res.surprise.receiverName,
            sender_name: res.surprise.senderName,
            created_at: res.surprise.createdAt,
            plan_id: res.surprise.planId || source?.plan_id || 'basic',
            edit_count: 0,
            max_edits: maxEdits,
            remaining_edits: maxEdits,
            view_count: 0,
            first_opened_at: null,
            last_opened_at: null,
            is_opened: false,
            expires_at: null,
            is_expired: false,
            occasion: res.surprise.config?.occasion || source?.occasion || null,
            template_slug: res.surprise.config?.templateSlug || source?.template_slug || null,
          },
          ...prev,
        ]);
      }
    } catch (err) {
      alert(err.message || 'Could not duplicate surprise');
    }
  };

  const deleteSurprise = async (id) => {
    if (!window.confirm('Delete this surprise permanently?')) return;
    try {
      await apiRequest(`/api/surprises/${id}`, { method: 'DELETE', auth: true });
      setSurprises((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      alert(err.message || 'Could not delete surprise');
    }
  };

  const toggleResponseRead = async (responseItem) => {
    const nextRead = !responseItem.isRead;
    try {
      await apiRequest(`/api/responses/${encodeURIComponent(responseItem.id)}/read`, {
        method: 'PATCH',
        auth: true,
        body: { isRead: nextRead },
      });
      setResponses((prev) => {
        const updated = prev.map((r) => (r.id === responseItem.id ? { ...r, isRead: nextRead } : r));
        setUnreadCount(updated.filter((r) => !r.isRead).length);
        return updated;
      });
    } catch (err) {
      alert(err.message || 'Could not update response status');
    }
  };

  const markAllResponsesRead = async () => {
    try {
      await apiRequest('/api/responses/mark-all-read', { method: 'POST', auth: true });
      setResponses((prev) => prev.map((r) => ({ ...r, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      alert(err.message || 'Could not mark responses as read');
    }
  };

  const publishedCount = surprises.filter((s) => s.status === 'published').length;
  const draftCount = surprises.filter((s) => s.status === 'draft').length;
  const expiredCount = surprises.filter((s) => getExpiryInfo(s.expires_at, nowMs).isExpired).length;
  const openedCount = surprises.filter((s) => s.status === 'published' && getEngagementInfo(s, nowMs).isOpened).length;
  const totalViewsCount = surprises.reduce((sum, s) => sum + getEngagementInfo(s, nowMs).viewCount, 0);

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <Navbar />
      <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar */}
        <aside className="lg:col-span-3 space-y-2">
          <div className="saas-card p-3 space-y-1">
            {[
              { id: 'overview', label: 'Overview', icon: LayoutDashboard },
              { id: 'surprises', label: 'My Surprises', icon: Gift },
              { id: 'responses', label: 'Received Responses', icon: MessageSquareHeart, badge: unreadCount },
              { id: 'orders', label: 'Orders', icon: Receipt },
              { id: 'favorites', label: 'Favorites', icon: Heart },
              { id: 'settings', label: 'Account Settings', icon: Settings },
              { id: 'support', label: 'Help & Support', icon: HelpCircle },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-medium flex items-center justify-between gap-2 transition ${
                  tab === item.id ? 'bg-charcoal text-white' : 'text-charcoal hover:bg-canvas'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <item.icon size={16} /> {item.label}
                </span>
                {item.badge > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      tab === item.id ? 'bg-roseAccent text-white' : 'bg-roseSoft text-roseAccent'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            ))}

            <Link
              to="/create"
              className="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold text-roseAccent hover:bg-roseSoft/50 flex items-center gap-2.5 transition"
            >
              <PlusCircle size={16} /> Create New
            </Link>

            <button
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm font-medium text-mutedInk hover:text-red-600 flex items-center gap-2.5 transition"
            >
              <LogOut size={16} /> Sign Out
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="lg:col-span-9 space-y-6">
          {tab === 'overview' && (
            <div className="space-y-6">
              <h1 className="font-serif text-3xl font-semibold text-charcoal">
                Welcome, {user?.profile?.full_name || user?.email}
              </h1>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {[
                  { label: 'Total', val: surprises.length },
                  { label: 'Published', val: publishedCount },
                  { label: 'Opened', val: openedCount },
                  { label: 'Total Views', val: totalViewsCount },
                  { label: 'Unread Replies', val: unreadCount },
                  { label: 'Drafts', val: draftCount },
                ].map((stat) => (
                  <div key={stat.label} className="saas-card p-4">
                    <p className="text-xs text-mutedInk">{stat.label}</p>
                    <p className="text-2xl font-bold text-charcoal mt-1">{stat.val}</p>
                  </div>
                ))}
              </div>

              <div className="saas-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-serif text-xl font-semibold text-charcoal">Recent Surprises</h2>
                  <Link to="/create" className="text-xs font-semibold text-roseAccent underline">
                    + Create New
                  </Link>
                </div>
                {loading ? (
                  <div className="h-24 bg-stone-100 rounded-xl animate-pulse" />
                ) : surprises.length === 0 ? (
                  <div className="text-center py-8 space-y-3">
                    <p className="text-sm text-mutedInk">You haven’t created any surprises yet.</p>
                    <Link to="/create" className="inline-block px-5 py-2.5 rounded-xl bg-charcoal text-white text-xs font-semibold">
                      Create Your First Surprise
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {surprises.slice(0, 4).map((s) => {
                      const engagement = getEngagementInfo(s, nowMs);
                      const expiry = getExpiryInfo(s.expires_at, nowMs);
                      return (
                        <div key={s.id} className="p-4 rounded-xl border border-borderWarm flex flex-wrap items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="font-semibold text-sm text-charcoal truncate">{s.title || `For ${s.receiver_name}`}</p>
                            <p className="text-xs text-mutedInk mt-0.5">
                              To: {s.receiver_name} • {s.status}
                              {s.status === 'published' && (
                                <> • {engagement.isOpened ? `Opened ❤️ (${engagement.viewCount})` : 'Not opened yet'}</>
                              )}
                              {expiry.isExpired && (
                                <span className="text-rose-600 font-semibold"> • Expired</span>
                              )}
                            </p>
                          </div>
                          <Link
                            to={`/s/${s.slug || s.id}?preview=1`}
                            className="text-xs font-semibold text-roseAccent underline shrink-0"
                          >
                            Preview
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'surprises' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row gap-3 justify-between">
                <div className="relative flex-1">
                  <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-mutedInk" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search your surprises..."
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-borderWarm bg-white text-sm"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  aria-label="Filter surprises"
                  className="px-3.5 py-2.5 rounded-xl border border-borderWarm bg-white text-sm"
                >
                  <option value="all">All ({surprises.length})</option>
                  <option value="published">Published ({publishedCount})</option>
                  <option value="draft">Drafts ({draftCount})</option>
                  <option value="opened">Opened ({openedCount})</option>
                  <option value="not_opened">Not Opened ({Math.max(0, publishedCount - openedCount)})</option>
                  <option value="expired">Expired ({expiredCount})</option>
                  <option value="unpublished">Unpublished</option>
                </select>
              </div>

              {filteredSurprises.length === 0 ? (
                <div className="saas-card p-10 text-center space-y-3">
                  <p className="text-sm text-mutedInk">No surprises match your filter.</p>
                  <Link to="/create" className="inline-block px-5 py-2.5 rounded-xl bg-charcoal text-white text-xs font-semibold">
                    Create New Surprise
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredSurprises.map((s) => {
                    const canonicalSlug = s.slug || s.id;
                    const publicUrl = `${window.location.origin}/s/${canonicalSlug}`;
                    const previewPath = `/s/${canonicalSlug}?preview=1`;
                    const shareText = `Someone made a surprise for you ❤️ Open it here: ${publicUrl}`;
                    const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

                    const engagement = getEngagementInfo(s, nowMs);
                    const expiry = getExpiryInfo(s.expires_at, nowMs);
                    const editUsage = getEditUsageInfo(s);
                    const tplMeta = getSurpriseTemplateMeta(s);
                    const isPublished = s.status === 'published';

                    const expiryToneClasses =
                      expiry.tone === 'red'
                        ? 'bg-rose-50 border-rose-200 text-rose-700'
                        : expiry.tone === 'orange'
                        ? 'bg-amber-50 border-amber-200 text-amber-800'
                        : expiry.tone === 'green'
                        ? 'bg-emerald-50/70 border-emerald-200/80 text-emerald-800'
                        : 'bg-canvas border-borderWarm text-mutedInk';

                    const editBarColor = editUsage.limitReached
                      ? 'bg-rose-500'
                      : editUsage.percentUsed >= 75
                      ? 'bg-amber-500'
                      : 'bg-charcoal';

                    return (
                      <div key={s.id} className="saas-card p-4 sm:p-5 flex flex-col gap-4">
                        {/* Header: Thumbnail + Title + Status */}
                        <div className="flex items-start gap-3.5">
                          <div
                            className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border border-borderWarm shrink-0 flex items-center justify-center"
                            style={{ backgroundColor: tplMeta.palette?.bg || '#FAF3F0' }}
                          >
                            {tplMeta.thumbnail ? (
                              <img
                                src={tplMeta.thumbnail}
                                alt={tplMeta.templateName || s.title || 'Surprise template'}
                                className="w-full h-full object-cover"
                                loading="lazy"
                              />
                            ) : (
                              <Sparkles
                                size={22}
                                style={{ color: tplMeta.palette?.accent || '#D96C83' }}
                                aria-hidden="true"
                              />
                            )}
                          </div>

                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="font-serif text-lg font-semibold text-charcoal leading-snug line-clamp-1">
                                {s.title || `For ${s.receiver_name}`}
                              </h3>
                              <div className="flex items-center gap-1 shrink-0">
                                {expiry.isExpired && (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700">
                                    Expired
                                  </span>
                                )}
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize ${
                                    isPublished
                                      ? 'bg-emerald-50 text-emerald-700'
                                      : 'bg-stone-100 text-mutedInk'
                                  }`}
                                >
                                  {s.status}
                                </span>
                              </div>
                            </div>
                            <p className="text-xs text-mutedInk truncate">
                              {tplMeta.occasionLabel}
                              {tplMeta.templateName ? ` · ${tplMeta.templateName}` : ''}
                            </p>
                            <p className="text-[11px] text-mutedInk">
                              For <span className="font-medium text-charcoal">{s.receiver_name}</span> •{' '}
                              {isPublished
                                ? `Published ${new Date(s.updated_at || s.created_at).toLocaleDateString()}`
                                : `Created ${new Date(s.created_at).toLocaleDateString()}`}
                            </p>
                          </div>
                        </div>

                        {/* Recipient Engagement (Published Surprises) */}
                        {isPublished && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <div
                              className={`rounded-xl border p-3 space-y-1 ${
                                engagement.isOpened
                                  ? 'bg-roseSoft/30 border-roseAccent/30'
                                  : 'bg-canvas border-borderWarm'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-semibold text-mutedInk inline-flex items-center gap-1">
                                  <Eye size={12} /> Status
                                </span>
                                <span
                                  className={`text-xs font-bold ${
                                    engagement.isOpened ? 'text-roseAccent' : 'text-charcoal'
                                  }`}
                                >
                                  {engagement.isOpened ? 'Opened ❤️' : 'Not Opened Yet'}
                                </span>
                              </div>
                              <p className="text-xs text-charcoal font-medium">
                                Total Views: <span className="font-bold">{engagement.viewCount}</span>
                              </p>
                              <p className="text-[11px] text-mutedInk">
                                {engagement.lastOpenedLabel
                                  ? `Last Opened: ${engagement.lastOpenedLabel}`
                                  : 'Waiting for recipient to open'}
                              </p>
                            </div>

                            {/* Validity & Expiry Countdown */}
                            <div className={`rounded-xl border p-3 space-y-1 ${expiryToneClasses}`}>
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-semibold opacity-80 inline-flex items-center gap-1">
                                  <Clock size={12} /> Validity
                                </span>
                                {expiry.badgeLabel && (
                                  <span className="text-[10px] font-bold uppercase tracking-wide">
                                    {expiry.badgeLabel}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs font-bold">{expiry.label}</p>
                              {expiry.exactDate && (
                                <p className="text-[11px] opacity-85">
                                  {expiry.isExpired ? 'Expired on ' : 'Expires on '}
                                  {expiry.exactDate}
                                </p>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Edit Usage & Remaining Limits */}
                        <div className="rounded-xl border border-borderWarm bg-white/80 p-3 space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-charcoal inline-flex items-center gap-1">
                              <PencilLine size={12} className="text-mutedInk" />
                              {editUsage.summaryLabel}
                              <span className="text-[10px] font-medium text-mutedInk ml-1">
                                ({editUsage.planName})
                              </span>
                            </span>
                            <span
                              className={`font-semibold ${
                                editUsage.limitReached
                                  ? 'text-rose-600'
                                  : editUsage.percentUsed >= 75
                                  ? 'text-amber-700'
                                  : 'text-emerald-700'
                              }`}
                            >
                              {editUsage.remainingLabel}
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-stone-100 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${editBarColor}`}
                              style={{ width: `${editUsage.percentUsed}%` }}
                            />
                          </div>
                          {editUsage.limitReached && (
                            <p className="text-[11px] text-rose-600 flex items-center gap-1">
                              <Lock size={11} className="shrink-0" />
                              You have used all {editUsage.maxEdits} edits included in your {editUsage.planName} plan.
                            </p>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex flex-wrap gap-2 text-xs pt-1 mt-auto">
                          {isPublished && (
                            <Link
                              to={previewPath}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1.5 rounded-lg border border-borderWarm font-medium inline-flex items-center gap-1 hover:border-charcoal"
                              title="Open live website preview (does not count as a recipient view)"
                            >
                              View Website <ExternalLink size={12} />
                            </Link>
                          )}

                          {editUsage.limitReached ? (
                            <button
                              type="button"
                              disabled
                              title={`Edit limit (${editUsage.maxEdits}) reached for your ${editUsage.planName} plan`}
                              className="px-3 py-1.5 rounded-lg border border-borderWarm bg-stone-100 text-mutedInk font-medium cursor-not-allowed inline-flex items-center gap-1"
                            >
                              <Lock size={11} /> Edit
                            </button>
                          ) : (
                            <Link
                              to={`/create?edit=${s.id}`}
                              className="px-3 py-1.5 rounded-lg border border-borderWarm font-medium hover:border-charcoal"
                            >
                              Edit
                            </Link>
                          )}

                          <button
                            onClick={() => duplicateSurprise(s.id)}
                            className="px-3 py-1.5 rounded-lg border border-borderWarm font-medium hover:border-charcoal"
                          >
                            Duplicate
                          </button>

                          {isPublished && (
                            <>
                              <button
                                onClick={async () => {
                                  try {
                                    await navigator.clipboard.writeText(publicUrl);
                                    setCopiedId(s.id);
                                    showToast('Website link copied to clipboard!');
                                    setTimeout(() => setCopiedId(null), 1500);
                                  } catch {
                                    showToast('Could not copy link.');
                                  }
                                }}
                                className="px-3 py-1.5 rounded-lg border border-borderWarm font-medium inline-flex items-center gap-1 hover:border-charcoal"
                              >
                                {copiedId === s.id ? <Check size={12} /> : <Copy size={12} />} Copy Link
                              </button>
                              <a
                                href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-medium hover:bg-emerald-700"
                              >
                                WhatsApp
                              </a>
                              {canNativeShare && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    navigator.share({
                                      title: s.receiver_name ? `A surprise for ${s.receiver_name}` : 'A special surprise for you',
                                      text: 'Someone made a surprise for you ❤️ Open it here:',
                                      url: publicUrl,
                                    }).catch(() => {});
                                  }}
                                  className="px-3 py-1.5 rounded-lg border border-borderWarm font-medium hover:border-charcoal"
                                >
                                  Share
                                </button>
                              )}
                            </>
                          )}

                          {s.is_paid && (
                            <button
                              onClick={() => togglePublish(s)}
                              className="px-3 py-1.5 rounded-lg bg-charcoal text-white font-medium"
                            >
                              {isPublished ? 'Unpublish' : 'Publish'}
                            </button>
                          )}

                          <button
                            onClick={() => deleteSurprise(s.id)}
                            className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 font-medium hover:bg-rose-50"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === 'responses' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-charcoal">Received Responses</h2>
                  <p className="text-xs text-mutedInk mt-0.5">
                    Private reactions, messages, and voice notes from your recipients.
                  </p>
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllResponsesRead}
                    className="px-3.5 py-2 rounded-xl border border-borderWarm bg-white text-xs font-semibold inline-flex items-center gap-1.5 hover:border-charcoal"
                  >
                    <CheckCheck size={14} /> Mark all read ({unreadCount})
                  </button>
                )}
              </div>

              {loading ? (
                <div className="saas-card p-8 h-32 animate-pulse bg-stone-100" />
              ) : responses.length === 0 ? (
                <div className="saas-card p-10 text-center space-y-2">
                  <MessageSquareHeart size={28} className="mx-auto text-roseAccent opacity-70" />
                  <p className="font-serif text-lg text-charcoal">No responses yet</p>
                  <p className="text-xs text-mutedInk">
                    When someone reacts, replies, or sends a voice note on your published surprise, it will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {responses.map((r) => (
                    <div
                      key={r.id}
                      className={`saas-card p-5 space-y-3 border transition ${
                        !r.isRead ? 'border-roseAccent/50 bg-roseSoft/20' : 'border-borderWarm'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            {!r.isRead && (
                              <span
                                className="w-2.5 h-2.5 rounded-full bg-roseAccent shrink-0"
                                title="Unread"
                                aria-label="Unread"
                              />
                            )}
                            <h3 className="font-serif text-lg font-semibold text-charcoal">
                              {r.surpriseTitle}
                            </h3>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-canvas border border-borderWarm text-mutedInk">
                              {String(r.occasion || 'surprise').replace(/-/g, ' ')}
                            </span>
                          </div>
                          <p className="text-xs text-mutedInk">
                            From {r.receiverName || 'Recipient'} · {new Date(r.createdAt).toLocaleString()}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleResponseRead(r)}
                          className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition ${
                            !r.isRead
                              ? 'bg-roseAccent text-white border-roseAccent'
                              : 'bg-white text-mutedInk border-borderWarm hover:border-charcoal'
                          }`}
                        >
                          {r.isRead ? 'Read · Mark Unread' : 'Unread · Mark Read'}
                        </button>
                      </div>

                      {r.reaction && (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-roseSoft text-roseAccent text-xs font-semibold">
                          {r.reaction}
                        </div>
                      )}

                      {r.message && (
                        <p className="text-sm text-charcoal leading-relaxed whitespace-pre-line bg-white/80 rounded-xl p-3.5 border border-borderWarm/70">
                          {r.message}
                        </p>
                      )}

                      {r.hasVoiceNote && (
                        <div className="rounded-xl p-3 bg-canvas border border-borderWarm space-y-2">
                          <p className="text-xs font-semibold text-charcoal flex items-center gap-1.5">
                            <Mic size={13} className="text-roseAccent" /> Voice Note
                            {r.voiceDurationSec ? (
                              <span className="text-mutedInk font-normal">
                                ({Math.round(r.voiceDurationSec)}s)
                              </span>
                            ) : null}
                          </p>
                          {r.voicePlaybackUrl ? (
                            <audio src={r.voicePlaybackUrl} controls className="w-full h-10" />
                          ) : (
                            <p className="text-xs text-mutedInk">
                              Voice note audio is currently unavailable for playback.
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'orders' && (
            <div className="space-y-6">
              <div className="saas-card p-6 space-y-4">
                <h2 className="font-serif text-xl font-semibold text-charcoal">Order History</h2>
                {orders.length === 0 ? (
                  <p className="text-sm text-mutedInk">No orders yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-borderWarm text-xs text-mutedInk">
                          <th className="py-2">Order ID</th>
                          <th className="py-2">Plan</th>
                          <th className="py-2">Amount</th>
                          <th className="py-2">Status</th>
                          <th className="py-2">Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map((o) => (
                          <tr key={o.id} className="border-b border-borderWarm/60">
                            <td className="py-3 font-mono text-xs">{o.razorpay_order_id || o.id.slice(0, 8)}</td>
                            <td className="py-3 capitalize font-medium">{o.plan_id}</td>
                            <td className="py-3">₹{(o.final_amount_paise || 0) / 100}</td>
                            <td className="py-3 capitalize">{o.status}</td>
                            <td className="py-3 text-xs text-mutedInk">{new Date(o.created_at).toLocaleDateString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {payments.length > 0 && (
                <div className="saas-card p-6 space-y-4">
                  <h2 className="font-serif text-xl font-semibold text-charcoal">Payment Receipts</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-borderWarm text-xs text-mutedInk">
                          <th className="py-2">Payment ID</th>
                          <th className="py-2">Amount</th>
                          <th className="py-2">Status</th>
                          <th className="py-2">Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {payments.map((p) => (
                          <tr key={p.id} className="border-b border-borderWarm/60">
                            <td className="py-3 font-mono text-xs">{p.razorpay_payment_id}</td>
                            <td className="py-3">₹{(p.amount_paise || 0) / 100}</td>
                            <td className="py-3 capitalize">{p.status}</td>
                            <td className="py-3 text-xs text-mutedInk">{new Date(p.created_at).toLocaleDateString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'favorites' && (
            <div className="saas-card p-6 space-y-4">
              <h2 className="font-serif text-xl font-semibold text-charcoal">Saved Favorites</h2>
              {wishlists.length === 0 ? (
                <p className="text-sm text-mutedInk">
                  No favorites saved yet. <Link to="/explore" className="text-roseAccent underline">Explore templates</Link>.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {wishlists.map((w) => {
                    const tpl = w.templates;
                    return (
                      <div key={w.id} className="p-4 rounded-xl border border-borderWarm flex flex-col justify-between gap-3">
                        <div>
                          <p className="font-serif text-lg font-semibold text-charcoal">{tpl?.name || 'Saved Template'}</p>
                          {tpl?.description && <p className="text-xs text-mutedInk mt-1 line-clamp-2">{tpl.description}</p>}
                        </div>
                        <div className="flex gap-2 text-xs">
                          {tpl?.slug && (
                            <Link
                              to={`/create?template=${tpl.slug}&tier=${tpl.tier || 'mini'}`}
                              className="px-3 py-1.5 rounded-lg bg-charcoal text-white font-semibold"
                            >
                              Use Template
                            </Link>
                          )}
                          <button
                            onClick={async () => {
                              await apiRequest(`/api/wishlists/${w.template_id}`, { method: 'DELETE', auth: true }).catch(() => {});
                              setWishlists((prev) => prev.filter((item) => item.id !== w.id));
                            }}
                            className="px-3 py-1.5 rounded-lg border border-borderWarm text-mutedInk hover:text-red-600"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === 'settings' && (
            <form onSubmit={handleSaveProfile} className="saas-card p-6 space-y-4 max-w-lg">
              <h2 className="font-serif text-xl font-semibold text-charcoal">Account Settings</h2>
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">Full Name</label>
                <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-borderWarm text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">Phone</label>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-borderWarm text-sm" />
              </div>
              {saveMsg && <p className="text-xs text-emerald-700">{saveMsg}</p>}
              <button type="submit" className="px-5 py-2.5 rounded-xl bg-charcoal text-white text-sm font-semibold">
                Save Changes
              </button>
            </form>
          )}

          {tab === 'support' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setTicketStatus('');
                  try {
                    const res = await apiRequest('/api/support/tickets', {
                      method: 'POST',
                      auth: true,
                      body: { subject: ticketSubject, message: ticketMsg },
                    });
                    if (res?.ticket) setTickets((prev) => [res.ticket, ...prev]);
                    setTicketSubject('');
                    setTicketMsg('');
                    setTicketStatus('Support ticket submitted! Our team will respond shortly.');
                  } catch (err) {
                    setTicketStatus(err.message || 'Failed to submit ticket');
                  }
                }}
                className="saas-card p-6 space-y-4 max-w-lg"
              >
                <h2 className="font-serif text-xl font-semibold text-charcoal">Help & Support</h2>
                <input
                  required
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  placeholder="Subject (e.g. Payment or Custom Slug help)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-borderWarm text-sm"
                />
                <textarea
                  required
                  rows={3}
                  value={ticketMsg}
                  onChange={(e) => setTicketMsg(e.target.value)}
                  placeholder="Describe your question or issue..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-borderWarm text-sm"
                />
                {ticketStatus && <p className="text-xs text-roseAccent">{ticketStatus}</p>}
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-charcoal text-white text-sm font-semibold">
                  Submit Ticket
                </button>
              </form>

              {tickets.length > 0 && (
                <div className="saas-card p-6 space-y-3">
                  <h3 className="font-serif text-lg font-semibold text-charcoal">Your Support Tickets</h3>
                  {tickets.map((t) => (
                    <div key={t.id} className="p-3.5 rounded-xl border border-borderWarm flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-charcoal">{t.subject}</p>
                        <p className="text-xs text-mutedInk mt-0.5">{t.message}</p>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-stone-100 capitalize">
                        {t.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-charcoal text-white text-xs font-semibold shadow-lg flex items-center gap-2"
        >
          <Check size={15} className="text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;

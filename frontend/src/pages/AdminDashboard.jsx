import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Layers,
  Tag,
  CreditCard,
  Users,
  Gift,
  Search,
  Trash2,
  Edit3,
  ArrowUp,
  ArrowDown,
  Upload,
  Star,
  Plus,
  Database,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  X,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { useFeedback } from '../context/FeedbackContext';
import { API_BASE, apiRequest, getStoredToken } from '../lib/apiClient';

const uploadAdminAsset = async (bucket, file) => {
  const token = getStoredToken();
  if (!token) throw new Error('Admin authentication required.');
  const res = await fetch(`${API_BASE}/api/admin/storage/upload`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': file.type || 'image/jpeg',
      'x-bucket': bucket,
      'x-file-name': file.name || 'asset.jpg',
    },
    body: file,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.url) {
    throw new Error(data.error || 'Admin asset upload failed.');
  }
  return data.url;
};
import { validateTemplateDefinition } from '../engine/templateRegistry';
import {
  FONT_OPTIONS,
  HERO_LAYOUT_OPTIONS,
  CARD_STYLE_OPTIONS,
  ANIMATION_STYLE_OPTIONS,
  CTA_STYLE_OPTIONS,
  DEFAULT_SECTION_ORDER,
  DEFAULT_ENABLED_SECTIONS,
} from '../lib/occasionDesigns';

const CATEGORIES = [
  'Love & Relationships',
  'Celebrations',
  'Emotional Experiences',
  'Friendship & Family',
  'Festivals & Special Days',
];

const ICONS = ['heart', 'sparkles', 'cake', 'gem', 'moon', 'sun', 'smile', 'gift', 'users', 'award', 'feather', 'mail'];

const EMPTY_OCCASION = {
  id: null,
  name: '',
  slug: '',
  short_description: '',
  description: '',
  category: 'Love & Relationships',
  icon: 'heart',
  theme_color: '#D96C83',
  primary_color: '#D96C83',
  secondary_color: '#F4C2C2',
  accent_color: '#D96C83',
  background_color: '#F9EDF0',
  heading_font: 'Playfair Display',
  body_font: 'Manrope',
  hero_layout: 'split-editorial',
  card_style: 'editorial-framed',
  animation_style: 'smooth-silk',
  cta_style: 'velvet-burgundy',
  design_config: {
    tagline: '',
    section_order: DEFAULT_SECTION_ORDER,
    enabled_sections: DEFAULT_ENABLED_SECTIONS,
  },
  thumbnail_url: '',
  banner_url: '',
  display_order: 0,
  is_featured: false,
  is_active: true,
};

const ADMIN_FIELD_OPTIONS = [
  { key: 'senderName', label: 'Sender Name', type: 'text', required: true },
  { key: 'recipientName', label: 'Recipient Name', type: 'text', required: true },
  { key: 'heading', label: 'Main Heading', type: 'text', required: true },
  { key: 'birthdayDate', label: 'Birthday Date', type: 'date', required: false },
  { key: 'photos', label: 'Photographs & Captions', type: 'photos', required: false, allowCaptions: true },
  { key: 'message', label: 'Personal Message', type: 'textarea', required: true },
  { key: 'memories', label: 'Special Memories', type: 'list', required: false },
  { key: 'notes', label: 'Personal Notes', type: 'textarea', required: false },
  { key: 'finalMessage', label: 'Final Message', type: 'textarea', required: false },
  { key: 'giftBoxMessage', label: 'Gift Box Message', type: 'text', required: false },
  { key: 'hiddenMessage', label: 'Hidden Message', type: 'textarea', required: false },
  { key: 'personalNote', label: 'Personal Note', type: 'textarea', required: false },
  { key: 'finalGreeting', label: 'Final Greeting', type: 'text', required: false },
  { key: 'musicUrl', label: 'Background Music', type: 'music', required: false },
  { key: 'closingMessage', label: 'Closing Message', type: 'textarea', required: false },
  { key: 'birthdayWish', label: 'Birthday Wish', type: 'text', required: false },
  { key: 'stickers', label: 'Moodboard Stickers', type: 'stickers', required: false },
  { key: 'highlights', label: 'Friendship Highlights', type: 'list', required: false },
  { key: 'timeline', label: 'Friendship Timeline', type: 'timeline', required: false },
  { key: 'questions', label: 'Quiz Questions', type: 'quiz', required: false },
  { key: 'resultHigh', label: 'Quiz High Score Message', type: 'text', required: false },
  { key: 'resultLow', label: 'Quiz Low Score Message', type: 'text', required: false },
  { key: 'storySections', label: 'Story Sections', type: 'story-sections', required: false },
  { key: 'letters', label: 'Open When Letters', type: 'open-when-letters', required: false },
];

const AdminDashboard = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('occasions'); // analytics | occasions | templates | plans | orders | coupons
  const [analytics, setAnalytics] = useState(null);
  const [occasions, setOccasions] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [plans, setPlans] = useState([]);
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [users, setUsers] = useState([]);
  const [surprisesList, setSurprisesList] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [supportTickets, setSupportTickets] = useState([]);
  const [dbHealth, setDbHealth] = useState(null);
  const [showDiagnostics, setShowDiagnostics] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loadingTab, setLoadingTab] = useState(false);
  const [showOccAdvanced, setShowOccAdvanced] = useState(false);
  const loadedTabsRef = useState(() => new Set())[0];
  const { confirm, toast } = useFeedback();

  // Occasion Filters & Pagination
  const [occSearch, setOccSearch] = useState('');
  const [occCatFilter, setOccCatFilter] = useState('all');
  const [occStatusFilter, setOccStatusFilter] = useState('all');
  const [occPage, setOccPage] = useState(0);
  const PAGE_SIZE = 12;

  // Occasion Editor Form
  const [occForm, setOccForm] = useState(EMPTY_OCCASION);
  const [assignOccId, setAssignOccId] = useState(null);
  const [assignTplId, setAssignTplId] = useState('');
  const [assignedLinks, setAssignedLinks] = useState([]);
  const [uploadingImg, setUploadingImg] = useState(false);

  // Other Create Forms
  const EMPTY_TEMPLATE = {
    id: null,
    name: '',
    slug: '',
    occasion_id: '',
    description: '',
    thumbnail_url: '',
    preview_url: '',
    tier: 'mini',
    price_paise: 4900,
    theme: 'minimal',
    is_featured: false,
    is_published: true,
    is_active: true,
  };
  const [tplForm, setTplForm] = useState(EMPTY_TEMPLATE);
  const [couponCode, setCouponCode] = useState('');
  const [couponVal, setCouponVal] = useState(20);

  useEffect(() => {
    if (!authLoading && (!user || !user.isAdmin)) {
      navigate('/');
    }
  }, [authLoading, user, navigate]);

  const loadDbHealth = async () => {
    const health = await apiRequest('/api/admin/db-health', { auth: true }).catch((err) => ({
      status: 'critical',
      state: 'DATABASE_UNAVAILABLE',
      schemaVersion: 'unknown',
      expectedSchemaVersion: '023',
      pendingMigrations: [],
      missingTables: [],
      missingColumns: [],
      missingTemplates: [],
      missingRelationships: [],
      invalidMappings: [],
      warnings: [err?.message || 'Unable to load database diagnostics'],
    }));
    setDbHealth(health || null);
  };

  // Lazy per-tab loader: avoids firing all 12 admin API requests on initial mount or after every edit
  const loadTab = async (targetTab, { force = false } = {}) => {
    if (!force && loadedTabsRef.has(targetTab)) return;
    setError('');
    setLoadingTab(true);
    try {
      if (targetTab === 'analytics') {
        const [ana] = await Promise.all([
          apiRequest('/api/admin/analytics', { auth: true }),
          loadDbHealth(),
        ]);
        setAnalytics(ana.analytics);
      } else if (targetTab === 'occasions') {
        const [occ, tpl] = await Promise.all([
          apiRequest('/api/admin/occasions?limit=200', { auth: true }),
          loadedTabsRef.has('templates')
            ? Promise.resolve(null)
            : apiRequest('/api/admin/templates', { auth: true }),
        ]);
        setOccasions(occ.occasions || []);
        if (tpl) {
          setTemplates(tpl.templates || []);
          loadedTabsRef.add('templates');
        }
      } else if (targetTab === 'templates') {
        const [tpl, occ] = await Promise.all([
          apiRequest('/api/admin/templates', { auth: true }),
          loadedTabsRef.has('occasions')
            ? Promise.resolve(null)
            : apiRequest('/api/admin/occasions?limit=200', { auth: true }),
        ]);
        setTemplates(tpl.templates || []);
        if (occ) {
          setOccasions(occ.occasions || []);
          loadedTabsRef.add('occasions');
        }
      } else if (targetTab === 'plans') {
        const pln = await apiRequest('/api/admin/plans', { auth: true });
        setPlans(pln.plans || []);
      } else if (targetTab === 'coupons') {
        const cpn = await apiRequest('/api/admin/coupons', { auth: true });
        setCoupons(cpn.coupons || []);
      } else if (targetTab === 'orders') {
        const ord = await apiRequest('/api/admin/orders', { auth: true });
        setOrders(ord.orders || []);
      } else if (targetTab === 'payments') {
        const pay = await apiRequest('/api/admin/payments', { auth: true }).catch(() => ({ payments: [] }));
        setPayments(pay.payments || []);
      } else if (targetTab === 'users') {
        const usr = await apiRequest('/api/admin/users?limit=200', { auth: true }).catch(() => ({ users: [] }));
        setUsers(usr.users || []);
      } else if (targetTab === 'surprises') {
        const srp = await apiRequest('/api/admin/surprises', { auth: true }).catch(() => ({ surprises: [] }));
        setSurprisesList(srp.surprises || []);
      } else if (targetTab === 'reviews') {
        const rev = await apiRequest('/api/admin/reviews', { auth: true }).catch(() => ({ reviews: [] }));
        setReviews(rev.reviews || []);
      } else if (targetTab === 'support') {
        const tkt = await apiRequest('/api/admin/support', { auth: true }).catch(() => ({ tickets: [] }));
        setSupportTickets(tkt.tickets || []);
      }
      loadedTabsRef.add(targetTab);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingTab(false);
    }
  };

  // Backwards-compatible helper called by existing mutations: refreshes only the active tab
  const loadAll = async () => {
    await loadTab(tab, { force: true });
  };

  const adminUserId = user?.id || null;
  const isAdminUser = Boolean(user?.isAdmin);

  useEffect(() => {
    if (adminUserId && isAdminUser) {
      loadTab(tab);
    }
  }, [adminUserId, isAdminUser, tab]);

  const handleSaveOccasion = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    try {
      if (occForm.id) {
        await apiRequest(`/api/admin/occasions/${occForm.id}`, {
          method: 'PUT',
          auth: true,
          body: occForm,
        });
        setSuccessMsg('Occasion updated.');
        toast.success('Occasion updated!');
      } else {
        await apiRequest('/api/admin/occasions', {
          method: 'POST',
          auth: true,
          body: occForm,
        });
        setSuccessMsg('Occasion created.');
        toast.success('Occasion created!');
      }
      setOccForm(EMPTY_OCCASION);
      setShowOccAdvanced(false);
      await loadAll();
    } catch (err) {
      setError(err.message);
      toast.error(err.message || 'Could not save occasion.');
    }
  };

  const handleImageUpload = async (field, file) => {
    if (!file) return;
    setUploadingImg(true);
    setError('');
    try {
      const url = await uploadAdminAsset('occasion-assets', file);
      setOccForm((prev) => ({ ...prev, [field]: url }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadingImg(false);
    }
  };

  const handleToggleStatus = async (occ) => {
    await apiRequest(`/api/admin/occasions/${occ.id}/status`, {
      method: 'PATCH',
      auth: true,
      body: { isActive: !occ.is_active },
    });
    loadAll();
  };

  const handleToggleFeatured = async (occ) => {
    await apiRequest(`/api/admin/occasions/${occ.id}`, {
      method: 'PUT',
      auth: true,
      body: { isFeatured: !occ.is_featured },
    });
    loadAll();
  };

  const handleDeleteOccasion = async (id) => {
    const ok = await confirm({
      title: 'Delete this occasion?',
      message: 'This occasion will be removed from the marketplace catalog.',
      confirmText: 'Yes, delete',
      cancelText: 'Keep it',
      variant: 'danger',
    });
    if (!ok) return;
    try {
      await apiRequest(`/api/admin/occasions/${id}`, { method: 'DELETE', auth: true });
      toast.success('Occasion deleted.');
      loadAll();
    } catch (err) {
      toast.error(err.message || 'Could not delete occasion.');
    }
  };

  const handleMoveOrder = async (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= occasions.length) return;
    const copy = [...occasions];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    const items = copy.map((o, i) => ({ id: o.id, display_order: i + 1 }));
    setOccasions(copy);
    await apiRequest('/api/admin/occasions/reorder', {
      method: 'PATCH',
      auth: true,
      body: { items },
    });
  };

  const openAssignTemplates = async (occId) => {
    setAssignOccId(occId);
    setAssignTplId('');
    const res = await apiRequest(`/api/admin/occasions/${occId}/templates`, { auth: true }).catch(() => ({ links: [] }));
    setAssignedLinks(res.links || []);
  };

  const handleAssignTemplate = async (e) => {
    e.preventDefault();
    if (!assignOccId || !assignTplId) return;
    await apiRequest(`/api/admin/occasions/${assignOccId}/templates`, {
      method: 'POST',
      auth: true,
      body: { templateId: assignTplId },
    });
    setAssignTplId('');
    setSuccessMsg('Template assigned to occasion.');
    openAssignTemplates(assignOccId);
  };

  const handleUnassignTemplate = async (templateId) => {
    if (!assignOccId) return;
    await apiRequest(`/api/admin/occasions/${assignOccId}/templates/${templateId}`, {
      method: 'DELETE',
      auth: true,
    });
    setSuccessMsg('Template removed from occasion.');
    openAssignTemplates(assignOccId);
  };

  const startEditOccasion = (occ) => {
    const cfg = occ.design_config && typeof occ.design_config === 'object' ? occ.design_config : {};
    setOccForm({
      ...EMPTY_OCCASION,
      ...occ,
      primary_color: occ.primary_color || occ.theme_color || '#D96C83',
      secondary_color: occ.secondary_color || '#F4C2C2',
      accent_color: occ.accent_color || occ.theme_color || '#D96C83',
      heading_font: occ.heading_font || 'Playfair Display',
      body_font: occ.body_font || 'Manrope',
      hero_layout: occ.hero_layout || 'split-editorial',
      card_style: occ.card_style || 'editorial-framed',
      animation_style: occ.animation_style || 'smooth-silk',
      cta_style: occ.cta_style || 'velvet-burgundy',
      design_config: {
        tagline: cfg.tagline || '',
        demo_type: cfg.demo_type || '',
        is_dark: cfg.is_dark,
        section_order: Array.isArray(cfg.section_order) && cfg.section_order.length > 0 ? cfg.section_order : DEFAULT_SECTION_ORDER,
        enabled_sections: { ...DEFAULT_ENABLED_SECTIONS, ...(cfg.enabled_sections || {}) },
      },
    });
  };

  const moveOccSection = (idx, dir) => {
    const order = [...(occForm.design_config?.section_order || DEFAULT_SECTION_ORDER)];
    const target = idx + dir;
    if (target < 0 || target >= order.length) return;
    const [moved] = order.splice(idx, 1);
    order.splice(target, 0, moved);
    setOccForm((prev) => ({
      ...prev,
      design_config: { ...(prev.design_config || {}), section_order: order },
    }));
  };

  const toggleOccSection = (key) => {
    const enabled = { ...DEFAULT_ENABLED_SECTIONS, ...(occForm.design_config?.enabled_sections || {}) };
    enabled[key] = !enabled[key];
    setOccForm((prev) => ({
      ...prev,
      design_config: { ...(prev.design_config || {}), enabled_sections: enabled },
    }));
  };

  const handleSaveTemplate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    try {
      if (tplForm.id) {
        await apiRequest(`/api/admin/templates/${tplForm.id}`, {
          method: 'PUT',
          auth: true,
          body: tplForm,
        });
        setSuccessMsg('Template updated.');
      } else {
        await apiRequest('/api/admin/templates', {
          method: 'POST',
          auth: true,
          body: tplForm,
        });
        setSuccessMsg('Template created.');
      }
      setTplForm(EMPTY_TEMPLATE);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleTemplateThumbUpload = async (file) => {
    if (!file) return;
    setUploadingImg(true);
    try {
      const url = await uploadAdminAsset('template-previews', file);
      setTplForm((prev) => ({ ...prev, thumbnail_url: url, preview_image_url: url }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadingImg(false);
    }
  };

  const handleToggleTemplatePublish = async (t) => {
    if (!t.is_published) {
      const check = validateTemplateDefinition(t);
      if (!check.valid) {
        setError(`Cannot publish "${t.name}": ${check.errors.join(' ')}`);
        return;
      }
    }
    setError('');
    await apiRequest(`/api/admin/templates/${t.id}/status`, {
      method: 'PATCH',
      auth: true,
      body: { isPublished: !t.is_published },
    });
    loadAll();
  };

  const handleDeleteTemplate = async (id) => {
    const ok = await confirm({
      title: 'Delete this template?',
      message: 'This template will be removed from the catalog.',
      confirmText: 'Yes, delete',
      cancelText: 'Keep it',
      variant: 'danger',
    });
    if (!ok) return;
    try {
      await apiRequest(`/api/admin/templates/${id}`, { method: 'DELETE', auth: true });
      toast.success('Template deleted.');
      loadAll();
    } catch (err) {
      toast.error(err.message || 'Could not delete template.');
    }
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    await apiRequest('/api/admin/coupons', {
      method: 'POST',
      auth: true,
      body: { code: couponCode, discountType: 'percentage', discountValue: Number(couponVal) },
    });
    setCouponCode('');
    loadAll();
  };

  const filteredOccasions = occasions.filter((o) => {
    if (occCatFilter !== 'all' && o.category !== occCatFilter) return false;
    if (occStatusFilter === 'active' && !o.is_active) return false;
    if (occStatusFilter === 'inactive' && o.is_active) return false;
    if (occSearch.trim()) {
      const q = occSearch.toLowerCase();
      return o.name?.toLowerCase().includes(q) || o.slug?.toLowerCase().includes(q);
    }
    return true;
  });

  const pagedOccasions = filteredOccasions.slice(occPage * PAGE_SIZE, (occPage + 1) * PAGE_SIZE);
  const totalPages = Math.max(1, Math.ceil(filteredOccasions.length / PAGE_SIZE));

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <Navbar />
      <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h1 className="font-serif text-3xl font-semibold text-charcoal">Admin Console</h1>
            {loadingTab && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surfaceLow border border-borderWarm px-3 py-1 text-[11px] font-medium text-mutedInk">
                Loading…
              </span>
            )}
            <button
              type="button"
              disabled={loadingTab}
              onClick={() => loadTab(tab, { force: true })}
              className="rounded-full bg-white border border-borderWarm px-3 py-1 text-[11px] font-semibold text-charcoal hover:border-charcoal disabled:opacity-50"
            >
              Refresh
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'analytics', label: 'Analytics', icon: BarChart3 },
              { id: 'occasions', label: 'Occasions', icon: Gift },
              { id: 'templates', label: 'Templates', icon: Layers },
              { id: 'plans', label: 'Plans', icon: CreditCard },
              { id: 'coupons', label: 'Coupons', icon: Tag },
              { id: 'orders', label: 'Orders', icon: CreditCard },
              { id: 'payments', label: 'Payments', icon: CreditCard },
              { id: 'users', label: 'Users', icon: Users },
              { id: 'surprises', label: 'Surprises', icon: Gift },
              { id: 'reviews', label: 'Reviews', icon: Star },
              { id: 'support', label: 'Support', icon: Users },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 ${
                  tab === t.id ? 'bg-charcoal text-white' : 'bg-white border border-borderWarm text-charcoal'
                }`}
              >
                <t.icon size={14} /> {t.label}
              </button>
            ))}
          </div>
        </div>

        {error && <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}
        {successMsg && <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">{successMsg}</div>}

        {dbHealth && (
          <div
            className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-4 text-xs ${
              dbHealth.status === 'healthy'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : dbHealth.status === 'warning'
                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                  : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            <div className="flex items-start gap-3">
              {dbHealth.status === 'healthy' ? (
                <CheckCircle2 size={18} className="text-emerald-600 shrink-0 mt-0.5" />
              ) : dbHealth.status === 'warning' ? (
                <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
              ) : (
                <XCircle size={18} className="text-red-600 shrink-0 mt-0.5" />
              )}
              <div className="space-y-0.5">
                <div className="font-semibold flex items-center gap-2">
                  <Database size={13} />
                  DATABASE STATUS:{' '}
                  {dbHealth.state === 'DATABASE_HEALTHY'
                    ? 'Healthy'
                    : dbHealth.state === 'MIGRATION_PENDING'
                      ? 'Migration Pending'
                      : dbHealth.state === 'CATALOG_INCOMPLETE'
                        ? 'Catalog Data Incomplete'
                        : 'Database Unavailable'}
                </div>
                <div className="opacity-90 flex flex-wrap gap-x-4 gap-y-0.5">
                  <span>Schema: {dbHealth.schemaVersion} (expected {dbHealth.expectedSchemaVersion})</span>
                  <span>Pending migrations: {dbHealth.pendingMigrations?.length || 0}</span>
                  <span>Missing templates: {dbHealth.missingTemplates?.length || 0}</span>
                  <span>Missing relationships: {dbHealth.missingRelationships?.length || 0}</span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowDiagnostics(true)}
              className="px-3.5 py-2 rounded-lg bg-white/90 border border-current/20 font-semibold hover:bg-white transition"
            >
              View Diagnostics
            </button>
          </div>
        )}

        {showDiagnostics && dbHealth && (
          <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-xl border border-borderWarm p-6 space-y-4 text-xs">
              <div className="flex items-center justify-between border-b border-borderWarm pb-3">
                <h2 className="font-serif text-xl font-semibold text-charcoal">Database Diagnostics</h2>
                <button
                  type="button"
                  onClick={() => setShowDiagnostics(false)}
                  className="p-1.5 rounded-lg hover:bg-canvas text-charcoal"
                  aria-label="Close diagnostics"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-canvas border border-borderWarm">
                  <div className="text-mutedInk">Status</div>
                  <div className="font-semibold text-charcoal mt-0.5 uppercase">{dbHealth.status}</div>
                </div>
                <div className="p-3 rounded-xl bg-canvas border border-borderWarm">
                  <div className="text-mutedInk">Schema Version</div>
                  <div className="font-semibold text-charcoal mt-0.5">{dbHealth.schemaVersion} / {dbHealth.expectedSchemaVersion}</div>
                </div>
                <div className="p-3 rounded-xl bg-canvas border border-borderWarm">
                  <div className="text-mutedInk">Plans Status</div>
                  <div className="font-semibold text-charcoal mt-0.5 capitalize">{dbHealth.plansStatus || 'unknown'}</div>
                </div>
              </div>

              {dbHealth.pendingMigrations?.length > 0 && (
                <div>
                  <h3 className="font-semibold text-charcoal mb-1.5">Pending Migrations ({dbHealth.pendingMigrations.length})</h3>
                  <ul className="list-disc pl-5 space-y-1 font-mono text-amber-800">
                    {dbHealth.pendingMigrations.map((m) => <li key={m}>{m}</li>)}
                  </ul>
                </div>
              )}

              {(dbHealth.missingTables?.length > 0 || dbHealth.missingColumns?.length > 0) && (
                <div>
                  <h3 className="font-semibold text-charcoal mb-1.5">Missing Schema Objects</h3>
                  <ul className="list-disc pl-5 space-y-1 font-mono text-red-700">
                    {(dbHealth.missingTables || []).map((t) => <li key={t}>table: public.{t}</li>)}
                    {(dbHealth.missingColumns || []).map((c) => <li key={c}>column: {c}</li>)}
                  </ul>
                </div>
              )}

              {dbHealth.missingTemplates?.length > 0 && (
                <div>
                  <h3 className="font-semibold text-charcoal mb-1.5">Catalog Templates Missing from DB ({dbHealth.missingTemplates.length})</h3>
                  <ul className="list-disc pl-5 space-y-1 font-mono text-amber-800">
                    {dbHealth.missingTemplates.map((t) => (
                      <li key={t.slug}>{t.slug} ({t.catalogGroup})</li>
                    ))}
                  </ul>
                </div>
              )}

              {dbHealth.missingRelationships?.length > 0 && (
                <div>
                  <h3 className="font-semibold text-charcoal mb-1.5">Missing occasion_templates Mappings ({dbHealth.missingRelationships.length})</h3>
                  <ul className="list-disc pl-5 space-y-1 font-mono text-amber-800">
                    {dbHealth.missingRelationships.map((r, i) => (
                      <li key={`${r.occasionSlug}-${r.templateSlug}-${i}`}>{r.occasionSlug} → {r.templateSlug} ({r.reason})</li>
                    ))}
                  </ul>
                </div>
              )}

              {dbHealth.invalidMappings?.length > 0 && (
                <div>
                  <h3 className="font-semibold text-charcoal mb-1.5">Invalid Mappings ({dbHealth.invalidMappings.length})</h3>
                  <ul className="list-disc pl-5 space-y-1 font-mono text-red-700">
                    {dbHealth.invalidMappings.map((r, i) => (
                      <li key={`${r.occasionSlug}-${r.templateSlug}-${i}`}>{r.occasionSlug} → {r.templateSlug} ({r.reason})</li>
                    ))}
                  </ul>
                </div>
              )}

              {dbHealth.restrictedTables?.length > 0 && (
                <div>
                  <h3 className="font-semibold text-charcoal mb-1.5">Restricted Read Grants</h3>
                  <ul className="list-disc pl-5 space-y-1 text-amber-800">
                    {dbHealth.restrictedTables.map((t) => (
                      <li key={t.table}><span className="font-mono">{t.table}</span>: {t.reason}</li>
                    ))}
                  </ul>
                </div>
              )}

              {dbHealth.warnings?.length > 0 && (
                <div>
                  <h3 className="font-semibold text-charcoal mb-1.5">Warnings</h3>
                  <ul className="list-disc pl-5 space-y-1 text-mutedInk">
                    {dbHealth.warnings.map((w, i) => <li key={i}>{w}</li>)}
                  </ul>
                </div>
              )}

              <div className="pt-2 border-t border-borderWarm flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowDiagnostics(false)}
                  className="px-4 py-2 rounded-xl bg-charcoal text-white font-semibold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === 'analytics' && analytics && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Total Users', val: analytics.totalUsers },
                { label: 'Surprises Created', val: analytics.totalSurprises },
                { label: 'Published', val: analytics.publishedSurprises },
                { label: 'Revenue', val: `₹${analytics.revenueInr}` },
                { label: 'Total Orders', val: analytics.totalOrders },
                { label: 'Paid Payments', val: analytics.successfulPayments },
                { label: 'Conversion Rate', val: `${analytics.conversionRatePercent}%` },
                { label: 'Avg Order Value', val: `₹${Math.round(analytics.averageOrderValuePaise / 100)}` },
              ].map((card) => (
                <div key={card.label} className="saas-card p-5">
                  <p className="text-xs text-mutedInk">{card.label}</p>
                  <p className="text-2xl font-bold text-charcoal mt-1">{card.val}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="saas-card p-5 space-y-2">
                <h3 className="font-serif text-lg font-semibold text-charcoal">Popular Occasions</h3>
                {(analytics.popularOccasions || []).length === 0 ? (
                  <p className="text-xs text-mutedInk">No data yet.</p>
                ) : (
                  analytics.popularOccasions.map((o) => (
                    <div key={o.id} className="flex justify-between text-xs py-1 border-b border-borderWarm/50">
                      <span>{o.name}</span>
                      <span className="font-semibold">{o.count}</span>
                    </div>
                  ))
                )}
              </div>
              <div className="saas-card p-5 space-y-2">
                <h3 className="font-serif text-lg font-semibold text-charcoal">Popular Templates</h3>
                {(analytics.popularTemplates || []).length === 0 ? (
                  <p className="text-xs text-mutedInk">No data yet.</p>
                ) : (
                  analytics.popularTemplates.map((t) => (
                    <div key={t.id} className="flex justify-between text-xs py-1 border-b border-borderWarm/50">
                      <span>{t.name}</span>
                      <span className="font-semibold">{t.count}</span>
                    </div>
                  ))
                )}
              </div>
              <div className="saas-card p-5 space-y-3">
                <h3 className="font-serif text-lg font-semibold text-charcoal">Maintenance</h3>
                <p className="text-xs text-mutedInk">Remove orphaned draft uploads older than 7 days.</p>
                <button
                  onClick={async () => {
                    const res = await apiRequest('/api/admin/storage/cleanup', { method: 'POST', auth: true });
                    setSuccessMsg(`Cleaned up ${res.cleanedAssets || 0} orphaned asset(s).`);
                  }}
                  className="px-4 py-2 rounded-xl bg-charcoal text-white text-xs font-semibold"
                >
                  Run Storage Cleanup
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === 'occasions' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Create / Edit Occasion Form (Clean + Live Preview + Theme Presets + Collapsible Advanced) */}
            <form onSubmit={handleSaveOccasion} className="lg:col-span-4 saas-card p-5 sm:p-6 space-y-4 h-fit text-xs">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-serif text-xl font-semibold text-charcoal">
                    {occForm.id ? 'Edit Occasion' : 'Create Occasion'}
                  </h2>
                  <p className="text-[11px] text-mutedInk">
                    {occForm.id ? 'Update card details & live appearance' : 'Quick setup — takes under 30 seconds'}
                  </p>
                </div>
                {occForm.id && (
                  <button
                    type="button"
                    onClick={() => {
                      setOccForm(EMPTY_OCCASION);
                      setShowOccAdvanced(false);
                    }}
                    className="rounded-full border border-borderWarm px-3 py-1 text-[11px] font-medium text-roseAccent hover:bg-roseSoft transition"
                  >
                    + New
                  </button>
                )}
              </div>

              {/* Live Occasion Card Preview */}
              <div
                className="rounded-2xl overflow-hidden border border-borderWarm shadow-sm"
                style={{ backgroundColor: occForm.background_color || '#FAF8F5' }}
              >
                <div className="relative h-28 w-full overflow-hidden bg-surfaceLow">
                  {occForm.thumbnail_url ? (
                    <img
                      src={occForm.thumbnail_url}
                      alt={occForm.name || 'Occasion preview'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      className="w-full h-full flex items-center justify-center text-[11px] font-medium text-white/90"
                      style={{
                        background: `linear-gradient(135deg, ${occForm.primary_color || occForm.theme_color || '#D96C83'}, ${occForm.secondary_color || '#E9DFD2'})`,
                      }}
                    >
                      Live Card Preview
                    </div>
                  )}
                  <div className="absolute top-2 left-2 flex gap-1.5">
                    {occForm.is_featured && (
                      <span className="rounded-full bg-stitchGold text-charcoal px-2 py-0.5 text-[10px] font-semibold">
                        Featured
                      </span>
                    )}
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        occForm.is_active ? 'bg-white/90 text-charcoal' : 'bg-charcoal/80 text-white'
                      }`}
                    >
                      {occForm.is_active ? 'Active' : 'Hidden'}
                    </span>
                  </div>
                </div>
                <div className="p-3">
                  <p className="text-[10px] uppercase tracking-wider font-semibold" style={{ color: occForm.accent_color || '#D96C83' }}>
                    {occForm.category || 'Category'}
                  </p>
                  <p className="font-serif text-base font-medium text-charcoal truncate">
                    {occForm.name || 'Occasion Name'}
                  </p>
                  <p className="text-[11px] text-mutedInk truncate">
                    {occForm.short_description || 'Short description will appear here'}
                  </p>
                </div>
              </div>

              {/* Core Fields with Clear Labels */}
              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-charcoal mb-1">Occasion Name *</label>
                  <input
                    value={occForm.name}
                    onChange={(e) => {
                      const name = e.target.value;
                      setOccForm((prev) => ({
                        ...prev,
                        name,
                        slug: prev.id ? prev.slug : name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
                      }));
                    }}
                    placeholder="e.g. Mother's Day"
                    required
                    className="w-full px-3 py-2 rounded-xl border border-borderWarm bg-white focus:border-charcoal outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-charcoal mb-1">
                    URL Slug * <span className="font-normal text-mutedInk">(auto-filled)</span>
                  </label>
                  <input
                    value={occForm.slug}
                    onChange={(e) =>
                      setOccForm({
                        ...occForm,
                        slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
                      })
                    }
                    placeholder="mothers-day"
                    required
                    className="w-full px-3 py-2 rounded-xl border border-borderWarm bg-white font-mono text-[11px] focus:border-charcoal outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-charcoal mb-1">Short Tagline</label>
                  <input
                    value={occForm.short_description}
                    onChange={(e) => setOccForm({ ...occForm, short_description: e.target.value })}
                    placeholder="One crisp line shown on occasion cards"
                    className="w-full px-3 py-2 rounded-xl border border-borderWarm bg-white focus:border-charcoal outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-charcoal mb-1">Full Description</label>
                  <textarea
                    rows={2}
                    value={occForm.description}
                    onChange={(e) => setOccForm({ ...occForm, description: e.target.value })}
                    placeholder="Shown on the occasion detail page header"
                    className="w-full px-3 py-2 rounded-xl border border-borderWarm bg-white focus:border-charcoal outline-none resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-charcoal mb-1">Category</label>
                    <select
                      value={occForm.category}
                      onChange={(e) => setOccForm({ ...occForm, category: e.target.value })}
                      className="w-full px-2.5 py-2 rounded-xl border border-borderWarm bg-white"
                    >
                      {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-charcoal mb-1">Icon</label>
                    <select
                      value={occForm.icon}
                      onChange={(e) => setOccForm({ ...occForm, icon: e.target.value })}
                      className="w-full px-2.5 py-2 rounded-xl border border-borderWarm bg-white"
                    >
                      {ICONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* One-Click Color Palette Presets */}
              <div className="space-y-2 pt-2 border-t border-borderWarm">
                <p className="font-semibold text-[11px] uppercase tracking-wider text-mutedInk">Quick Color Theme</p>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { name: 'Rose', primary: '#D96C83', secondary: '#F8ECEF', bg: '#FAF8F5', accent: '#D96C83' },
                    { name: 'Gold', primary: '#C6A46D', secondary: '#FFEED9', bg: '#FAF7F0', accent: '#9A7739' },
                    { name: 'Lavender', primary: '#8478B8', secondary: '#F1EFF8', bg: '#F8F7FC', accent: '#6B5EA5' },
                    { name: 'Sage', primary: '#4B7B5E', secondary: '#E8F2EC', bg: '#F6FAF7', accent: '#3B644B' },
                    { name: 'Noir', primary: '#25221F', secondary: '#E9DFD2', bg: '#F5F1EC', accent: '#C6A46D' },
                  ].map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() =>
                        setOccForm((prev) => ({
                          ...prev,
                          theme_color: preset.primary,
                          primary_color: preset.primary,
                          secondary_color: preset.secondary,
                          background_color: preset.bg,
                          accent_color: preset.accent,
                        }))
                      }
                      className="inline-flex items-center gap-1.5 rounded-full border border-borderWarm bg-white px-2.5 py-1 text-[11px] font-medium text-charcoal hover:border-charcoal transition"
                    >
                      <span className="w-3 h-3 rounded-full border border-black/10" style={{ backgroundColor: preset.primary }} />
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Thumbnail & Banner Uploads with Preview */}
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <div className="space-y-1">
                  <label className="block p-2.5 rounded-xl border border-dashed border-borderWarm text-center cursor-pointer hover:border-charcoal bg-canvas/50 transition">
                    {occForm.thumbnail_url ? (
                      <img src={occForm.thumbnail_url} alt="Thumbnail" className="w-full h-14 object-cover rounded-lg mb-1" />
                    ) : (
                      <Upload size={15} className="mx-auto mb-1 text-roseAccent" />
                    )}
                    <span className="block font-medium text-charcoal">
                      {occForm.thumbnail_url ? 'Change Thumb' : 'Thumbnail (4:3)'}
                    </span>
                    <input type="file" accept="image/*" onChange={(e) => handleImageUpload('thumbnail_url', e.target.files?.[0])} className="hidden" />
                  </label>
                  {occForm.thumbnail_url && (
                    <button
                      type="button"
                      onClick={() => setOccForm((prev) => ({ ...prev, thumbnail_url: '' }))}
                      className="w-full text-[10px] text-roseAccent hover:underline"
                    >
                      Remove thumbnail
                    </button>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="block p-2.5 rounded-xl border border-dashed border-borderWarm text-center cursor-pointer hover:border-charcoal bg-canvas/50 transition">
                    {occForm.banner_url ? (
                      <img src={occForm.banner_url} alt="Banner" className="w-full h-14 object-cover rounded-lg mb-1" />
                    ) : (
                      <Upload size={15} className="mx-auto mb-1 text-roseAccent" />
                    )}
                    <span className="block font-medium text-charcoal">
                      {occForm.banner_url ? 'Change Banner' : 'Banner (16:9)'}
                    </span>
                    <input type="file" accept="image/*" onChange={(e) => handleImageUpload('banner_url', e.target.files?.[0])} className="hidden" />
                  </label>
                  {occForm.banner_url && (
                    <button
                      type="button"
                      onClick={() => setOccForm((prev) => ({ ...prev, banner_url: '' }))}
                      className="w-full text-[10px] text-roseAccent hover:underline"
                    >
                      Remove banner
                    </button>
                  )}
                </div>
              </div>

              {/* Collapsible Advanced Design, Typography & Sections */}
              <div className="pt-2 border-t border-borderWarm">
                <button
                  type="button"
                  onClick={() => setShowOccAdvanced((v) => !v)}
                  className="w-full flex items-center justify-between py-1.5 text-[11px] font-semibold uppercase tracking-wider text-mutedInk hover:text-charcoal"
                >
                  <span>Advanced Design & Sections</span>
                  <span>{showOccAdvanced ? '▲ Hide' : '▼ Customize'}</span>
                </button>

                {showOccAdvanced && (
                  <div className="mt-2.5 space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] text-mutedInk mb-1">Primary Color</label>
                        <input
                          type="color"
                          value={occForm.primary_color || occForm.theme_color || '#D96C83'}
                          onChange={(e) => setOccForm({ ...occForm, primary_color: e.target.value, theme_color: e.target.value })}
                          className="w-full h-8 rounded border border-borderWarm"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-mutedInk mb-1">Secondary Color</label>
                        <input
                          type="color"
                          value={occForm.secondary_color || '#F4C2C2'}
                          onChange={(e) => setOccForm({ ...occForm, secondary_color: e.target.value })}
                          className="w-full h-8 rounded border border-borderWarm"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-mutedInk mb-1">Background Color</label>
                        <input
                          type="color"
                          value={occForm.background_color || '#FAF8F5'}
                          onChange={(e) => setOccForm({ ...occForm, background_color: e.target.value })}
                          className="w-full h-8 rounded border border-borderWarm"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-mutedInk mb-1">Accent Color</label>
                        <input
                          type="color"
                          value={occForm.accent_color || '#D96C83'}
                          onChange={(e) => setOccForm({ ...occForm, accent_color: e.target.value })}
                          className="w-full h-8 rounded border border-borderWarm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={occForm.heading_font || 'Playfair Display'}
                        onChange={(e) => setOccForm({ ...occForm, heading_font: e.target.value })}
                        className="px-2.5 py-2 rounded-lg border border-borderWarm bg-white"
                        title="Heading Font"
                      >
                        {FONT_OPTIONS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
                      </select>
                      <select
                        value={occForm.body_font || 'Manrope'}
                        onChange={(e) => setOccForm({ ...occForm, body_font: e.target.value })}
                        className="px-2.5 py-2 rounded-lg border border-borderWarm bg-white"
                        title="Body Font"
                      >
                        {FONT_OPTIONS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
                      </select>
                      <select
                        value={occForm.hero_layout || 'split-editorial'}
                        onChange={(e) => setOccForm({ ...occForm, hero_layout: e.target.value })}
                        className="px-2.5 py-2 rounded-lg border border-borderWarm bg-white"
                        title="Hero Layout"
                      >
                        {HERO_LAYOUT_OPTIONS.map((h) => <option key={h.value} value={h.value}>{h.label}</option>)}
                      </select>
                      <select
                        value={occForm.card_style || 'editorial-framed'}
                        onChange={(e) => setOccForm({ ...occForm, card_style: e.target.value })}
                        className="px-2.5 py-2 rounded-lg border border-borderWarm bg-white"
                        title="Card Style"
                      >
                        {CARD_STYLE_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                      </select>
                      <select
                        value={occForm.animation_style || 'smooth-silk'}
                        onChange={(e) => setOccForm({ ...occForm, animation_style: e.target.value })}
                        className="px-2.5 py-2 rounded-lg border border-borderWarm bg-white"
                        title="Animation Style"
                      >
                        {ANIMATION_STYLE_OPTIONS.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
                      </select>
                      <select
                        value={occForm.cta_style || 'velvet-burgundy'}
                        onChange={(e) => setOccForm({ ...occForm, cta_style: e.target.value })}
                        className="px-2.5 py-2 rounded-lg border border-borderWarm bg-white"
                        title="CTA Style"
                      >
                        {CTA_STYLE_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                      </select>
                    </div>

                    <input
                      value={occForm.design_config?.tagline || ''}
                      onChange={(e) =>
                        setOccForm((prev) => ({
                          ...prev,
                          design_config: { ...(prev.design_config || {}), tagline: e.target.value },
                        }))
                      }
                      placeholder="Hero Eyebrow Tagline"
                      className="w-full px-3 py-2 rounded-lg border border-borderWarm bg-white"
                    />

                    <div className="space-y-1.5">
                      <p className="font-semibold text-[10px] uppercase tracking-wider text-mutedInk">Showcase Sections</p>
                      {(occForm.design_config?.section_order || DEFAULT_SECTION_ORDER).map((sec, idx) => {
                        const isOn = occForm.design_config?.enabled_sections?.[sec] !== false;
                        return (
                          <div key={sec} className="flex items-center justify-between px-2.5 py-1.5 rounded-lg border border-borderWarm bg-canvas">
                            <label className="inline-flex items-center gap-2 cursor-pointer">
                              <input type="checkbox" checked={isOn} onChange={() => toggleOccSection(sec)} />
                              <span className="capitalize">{sec.replace(/_/g, ' ')}</span>
                            </label>
                            <div className="flex gap-1">
                              <button type="button" onClick={() => moveOccSection(idx, -1)} className="p-1 rounded hover:bg-white"><ArrowUp size={11} /></button>
                              <button type="button" onClick={() => moveOccSection(idx, 1)} className="p-1 rounded hover:bg-white"><ArrowDown size={11} /></button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer font-medium text-charcoal">
                  <input type="checkbox" className="accent-roseAccent" checked={occForm.is_featured} onChange={(e) => setOccForm({ ...occForm, is_featured: e.target.checked })} />
                  Featured on Home
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer font-medium text-charcoal">
                  <input type="checkbox" className="accent-charcoal" checked={occForm.is_active} onChange={(e) => setOccForm({ ...occForm, is_active: e.target.checked })} />
                  Active
                </label>
              </div>

              <button
                type="submit"
                disabled={uploadingImg}
                className="w-full py-2.5 rounded-xl bg-charcoal text-white font-semibold hover:bg-roseAccent transition disabled:opacity-50"
              >
                {uploadingImg ? 'Uploading Image…' : occForm.id ? 'Update Occasion' : 'Create Occasion'}
              </button>
            </form>

            {/* Occasions Table & Filters */}
            <div className="lg:col-span-8 saas-card p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-mutedInk" />
                  <input
                    value={occSearch}
                    onChange={(e) => { setOccSearch(e.target.value); setOccPage(0); }}
                    placeholder="Search name or slug..."
                    className="w-full pl-8 pr-3 py-2 rounded-lg border border-borderWarm"
                  />
                </div>
                <select
                  value={occCatFilter}
                  onChange={(e) => { setOccCatFilter(e.target.value); setOccPage(0); }}
                  className="px-3 py-2 rounded-lg border border-borderWarm bg-white"
                >
                  <option value="all">All Categories</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <select
                  value={occStatusFilter}
                  onChange={(e) => { setOccStatusFilter(e.target.value); setOccPage(0); }}
                  className="px-3 py-2 rounded-lg border border-borderWarm bg-white"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div className="space-y-2">
                {pagedOccasions.map((o, idx) => (
                  <div key={o.id} className="p-3 rounded-xl border border-borderWarm flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-charcoal text-sm">{o.name}</span>
                        <span className="font-mono text-[11px] text-mutedInk">/{o.slug}</span>
                        {o.is_featured && <Star size={12} className="fill-amber-500 text-amber-500" />}
                      </div>
                      <p className="text-mutedInk">{o.category} • Order #{o.display_order}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button onClick={() => handleMoveOrder(occPage * PAGE_SIZE + idx, -1)} className="p-1.5 rounded border border-borderWarm hover:bg-canvas" title="Move Up"><ArrowUp size={12} /></button>
                      <button onClick={() => handleMoveOrder(occPage * PAGE_SIZE + idx, 1)} className="p-1.5 rounded border border-borderWarm hover:bg-canvas" title="Move Down"><ArrowDown size={12} /></button>
                      <button onClick={() => handleToggleFeatured(o)} className={`px-2 py-1 rounded border text-[11px] ${o.is_featured ? 'bg-amber-50 border-amber-300 text-amber-700' : 'border-borderWarm text-mutedInk'}`}>
                        Featured
                      </button>
                      <button onClick={() => handleToggleStatus(o)} className={`px-2 py-1 rounded text-[11px] font-semibold ${o.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-mutedInk'}`}>
                        {o.is_active ? 'Active' : 'Inactive'}
                      </button>
                      <button onClick={() => openAssignTemplates(o.id)} className="px-2 py-1 rounded border border-borderWarm text-charcoal inline-flex items-center gap-1" title="Manage Templates">
                        <Plus size={11} /> Tpl
                      </button>
                      <button onClick={() => startEditOccasion(o)} className="p-1.5 rounded border border-borderWarm hover:border-charcoal" title="Edit"><Edit3 size={12} /></button>
                      <a href={`/occasions/${o.slug}`} target="_blank" rel="noreferrer" className="px-2 py-1 rounded border border-borderWarm text-[11px] hover:border-charcoal">Live</a>
                      <button onClick={() => handleDeleteOccasion(o.id)} className="p-1.5 rounded border border-borderWarm hover:text-red-600" title="Delete"><Trash2 size={12} /></button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between pt-2 text-xs text-mutedInk">
                <span>Showing {pagedOccasions.length} of {filteredOccasions.length}</span>
                <div className="flex gap-2">
                  <button disabled={occPage === 0} onClick={() => setOccPage((p) => p - 1)} className="px-3 py-1 rounded border border-borderWarm disabled:opacity-40">Prev</button>
                  <button disabled={occPage + 1 >= totalPages} onClick={() => setOccPage((p) => p + 1)} className="px-3 py-1 rounded border border-borderWarm disabled:opacity-40">Next</button>
                </div>
              </div>

              {/* Assign / Manage Templates Drawer */}
              {assignOccId && (
                <div className="p-4 rounded-xl bg-canvas border border-borderWarm space-y-3 text-xs">
                  <form onSubmit={handleAssignTemplate} className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">Assign Template:</span>
                    <select value={assignTplId} onChange={(e) => setAssignTplId(e.target.value)} required className="flex-1 px-3 py-1.5 rounded border border-borderWarm bg-white">
                      <option value="">Select template...</option>
                      {templates.map((t) => <option key={t.id} value={t.id}>{t.name} ({t.tier})</option>)}
                    </select>
                    <button type="submit" className="px-3 py-1.5 rounded bg-charcoal text-white font-semibold">Assign</button>
                    <button type="button" onClick={() => setAssignOccId(null)} className="px-3 py-1.5 rounded border border-borderWarm">Close</button>
                  </form>
                  {assignedLinks.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {assignedLinks.map((lnk) => {
                        const tpl = templates.find((t) => t.id === lnk.template_id);
                        return (
                          <span key={lnk.template_id} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-borderWarm">
                            {tpl?.name || lnk.template_id}
                            <button type="button" onClick={() => handleUnassignTemplate(lnk.template_id)} className="text-red-500 font-bold">×</button>
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'templates' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form onSubmit={handleSaveTemplate} className="lg:col-span-4 saas-card p-6 space-y-3.5 h-fit text-xs">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl font-semibold">{tplForm.id ? 'Edit Template' : 'Add Template'}</h2>
                {tplForm.id && (
                  <button type="button" onClick={() => setTplForm(EMPTY_TEMPLATE)} className="text-roseAccent underline">New</button>
                )}
              </div>
              <input
                value={tplForm.name}
                onChange={(e) => {
                  const name = e.target.value;
                  setTplForm((p) => ({ ...p, name, slug: p.id ? p.slug : name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }));
                }}
                placeholder="Template Name *"
                required
                className="w-full px-3 py-2 rounded-lg border border-borderWarm"
              />
              <input value={tplForm.slug} onChange={(e) => setTplForm({ ...tplForm, slug: e.target.value })} placeholder="template-slug *" required className="w-full px-3 py-2 rounded-lg border border-borderWarm font-mono" />
              <textarea rows={2} value={tplForm.description} onChange={(e) => setTplForm({ ...tplForm, description: e.target.value })} placeholder="Description" className="w-full px-3 py-2 rounded-lg border border-borderWarm" />
              <select value={tplForm.occasion_id || ''} onChange={(e) => setTplForm({ ...tplForm, occasion_id: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-borderWarm bg-white">
                <option value="">Assign Occasion (Optional)</option>
                {occasions.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
              </select>
              <div className="grid grid-cols-1 gap-2">
                <select value={tplForm.tier} onChange={(e) => setTplForm({ ...tplForm, tier: e.target.value })} className="px-3 py-2 rounded-lg border border-borderWarm bg-white">
                  <option value="basic">Basic Plan Compatibility (₹49+)</option>
                  <option value="premium">Premium Plan Compatibility (₹79+)</option>
                  <option value="ultimate">Ultimate Plan Only (₹99)</option>
                </select>
                <p className="text-[11px] text-mutedInk">
                  Individual template prices are disabled. All templates use global plans: Basic ₹49, Premium ₹79, Ultimate ₹99.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select value={tplForm.theme || 'minimal'} onChange={(e) => setTplForm({ ...tplForm, theme: e.target.value })} className="px-3 py-2 rounded-lg border border-borderWarm bg-white">
                  <option value="minimal">Theme: Minimal</option>
                  <option value="romantic">Theme: Romantic</option>
                  <option value="elegant">Theme: Elegant</option>
                  <option value="dreamy">Theme: Dreamy</option>
                  <option value="playful">Theme: Playful</option>
                  <option value="celebration">Theme: Celebration</option>
                </select>
                <select
                  value={tplForm.layout_configuration?.layout || 'editorial-card'}
                  onChange={(e) =>
                    setTplForm({
                      ...tplForm,
                      layout_configuration: { ...(tplForm.layout_configuration || {}), layout: e.target.value },
                    })
                  }
                  className="px-3 py-2 rounded-lg border border-borderWarm bg-white"
                >
                  <option value="editorial-card">Layout: Editorial Card</option>
                  <option value="valentine-letter-for-you">Valentine: A Letter For You</option>
                  <option value="valentine-reasons-i-love-you">Valentine: Reasons I Love You</option>
                  <option value="valentine-romantic-universe">Valentine: Our Romantic Universe</option>
                  <option value="valentine-be-my-valentine">Valentine: Be My Valentine?</option>
                  <option value="valentine-love-polaroids">Valentine: Love Through Polaroids</option>
                  <option value="birthday-moodboard">Birthday: Moodboard</option>
                  <option value="birthday-scrapbook">Birthday: Memory Scrapbook</option>
                  <option value="birthday-surprise-box">Birthday: Surprise Box</option>
                  <option value="birthday-memories">Birthday: Memories Gallery</option>
                  <option value="birthday-celebration">Birthday: Celebration</option>
                  <option value="best-friend-crazy-memories">Best Friend: Crazy Memories</option>
                  <option value="best-friend-scrapbook">Best Friend: Bestie Scrapbook</option>
                  <option value="best-friend-quiz">Best Friend: Friendship Quiz</option>
                  <option value="best-friend-unbreakable-duo">Best Friend: Unbreakable Duo</option>
                  <option value="best-friend-open-when">Best Friend: Open When...</option>
                  <option value="polaroid-grid">Layout: Polaroid Grid</option>
                  <option value="cinematic-editorial">Layout: Cinematic</option>
                  <option value="interactive-cake">Layout: Interactive Cake</option>
                  <option value="gift-box-reveal">Layout: Gift Box Reveal</option>
                  <option value="virtual-hug">Layout: Virtual Hug</option>
                  <option value="flip-cards">Layout: Flip Cards</option>
                  <option value="timeline-scroll">Layout: Timeline Scroll</option>
                  <option value="envelope-letter">Layout: Envelope Letter</option>
                  <option value="dusk-countdown">Layout: Dusk Countdown</option>
                </select>
              </div>
              <input value={tplForm.preview_url || ''} onChange={(e) => setTplForm({ ...tplForm, preview_url: e.target.value })} placeholder="Preview URL (optional)" className="w-full px-3 py-2 rounded-lg border border-borderWarm" />
              <label className="block p-2.5 rounded-lg border border-dashed border-borderWarm text-center cursor-pointer hover:border-charcoal">
                <Upload size={14} className="mx-auto mb-1 text-roseAccent" />
                <span>{tplForm.thumbnail_url || tplForm.preview_image_url ? 'Preview Image Ready' : 'Upload Preview Image'}</span>
                <input type="file" accept="image/*" onChange={(e) => handleTemplateThumbUpload(e.target.files?.[0])} className="hidden" />
              </label>

              {/* Customization Fields Configurator */}
              <div className="p-3 rounded-xl bg-canvas border border-borderWarm space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-charcoal">Permitted Customization Fields</span>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={tplForm.customization_options?.maxPhotos ?? 12}
                    onChange={(e) =>
                      setTplForm((p) => ({
                        ...p,
                        customization_options: {
                          ...(p.customization_options || {}),
                          maxPhotos: Number(e.target.value) || 12,
                        },
                      }))
                    }
                    className="w-16 px-2 py-1 rounded border border-borderWarm bg-white text-center"
                    title="Max Photos"
                  />
                </div>
                <div className="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto pt-1">
                  {ADMIN_FIELD_OPTIONS.map((opt) => {
                    const currentFields = Array.isArray(tplForm.customization_options?.fields)
                      ? tplForm.customization_options.fields
                      : [];
                    const checked = currentFields.some((f) => f.key === opt.key);
                    return (
                      <label key={opt.key} className="inline-flex items-center gap-1.5 text-[11px] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            const nextFields = checked
                              ? currentFields.filter((f) => f.key !== opt.key)
                              : [...currentFields, opt];
                            setTplForm((p) => ({
                              ...p,
                              customization_options: {
                                ...(p.customization_options || {}),
                                allowMusic: nextFields.some((f) => f.key === 'musicUrl'),
                                fields: nextFields,
                              },
                            }));
                          }}
                        />
                        <span className="truncate">{opt.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={tplForm.is_featured} onChange={(e) => setTplForm({ ...tplForm, is_featured: e.target.checked })} /> Featured</label>
                <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={tplForm.is_published} onChange={(e) => setTplForm({ ...tplForm, is_published: e.target.checked })} /> Published</label>
              </div>
              <button type="submit" disabled={uploadingImg} className="w-full py-2.5 rounded-xl bg-charcoal text-white font-semibold hover:bg-roseAccent transition">
                {tplForm.id ? 'Update Template' : 'Create Template'}
              </button>
            </form>

            <div className="lg:col-span-8 saas-card p-6 space-y-2">
              {templates.map((t) => {
                const check = validateTemplateDefinition(t);
                return (
                <div key={t.id} className="p-3 rounded-xl border border-borderWarm flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-charcoal">{t.name}</span>
                      <span className="px-2 py-0.5 rounded-full bg-roseSoft text-roseAccent uppercase text-[10px] font-bold">
                        {t.tier === 'mini' ? 'basic' : t.tier === 'classic' || t.tier === 'silver' ? 'premium' : t.tier === 'luxury' ? 'ultimate' : (t.tier || 'basic')}
                      </span>
                      <span className="font-semibold text-mutedInk">Global Plans</span>
                      <span
                        title={check.valid ? 'Template validated' : check.errors.join(' ')}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          check.valid ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {check.valid ? 'Valid' : 'Incomplete'}
                      </span>
                    </div>
                    <p className="text-mutedInk font-mono">/{t.slug}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <a
                      href={`/templates/${t.slug}/demo`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 rounded text-[11px] font-semibold bg-canvas border border-borderWarm text-charcoal hover:border-charcoal"
                    >
                      Preview
                    </a>
                    <button onClick={() => handleToggleTemplatePublish(t)} className={`px-2.5 py-1 rounded text-[11px] font-semibold ${t.is_published ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-mutedInk'}`}>
                      {t.is_published ? 'Published' : 'Draft'}
                    </button>
                    <button onClick={() => setTplForm(t)} className="p-1.5 rounded border border-borderWarm hover:border-charcoal"><Edit3 size={12} /></button>
                    <button onClick={() => handleDeleteTemplate(t.id)} className="p-1.5 rounded border border-borderWarm hover:text-red-600"><Trash2 size={12} /></button>
                  </div>
                </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'plans' && (
          <div className="space-y-4">
            <div className="saas-card p-5 bg-cream/60 border border-borderWarm flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <p className="font-semibold text-sm text-charcoal">Fixed Global Pricing System (Basic / Premium / Ultimate)</p>
                <p className="text-mutedInk mt-0.5">
                  All occasions and all templates automatically share these 3 plans. Prices are strictly bounded between ₹49 and ₹99 server-side.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-white border border-borderWarm font-mono text-[11px] text-charcoal">
                Min ₹49 • Max ₹99
              </span>
            </div>

            <div className="saas-card p-6 grid grid-cols-1 lg:grid-cols-3 gap-5">
              {plans.map((p) => (
                <div key={p.id} className="p-4 rounded-xl border border-borderWarm space-y-3 text-xs bg-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-sm text-charcoal flex items-center gap-1.5">
                        {p.name}
                        {p.id === 'premium' && (
                          <span className="px-2 py-0.5 rounded-full bg-roseSoft text-roseAccent text-[10px] font-bold">
                            Recommended
                          </span>
                        )}
                      </p>
                      <span className="font-mono text-[10px] text-mutedInk">id: {p.id}</span>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await apiRequest(`/api/admin/plans/${p.id}`, {
                            method: 'PATCH',
                            auth: true,
                            body: { is_active: !p.is_active },
                          });
                          setSuccessMsg(`${p.name} ${p.is_active ? 'deactivated' : 'activated'}.`);
                          loadAll();
                        } catch (err) {
                          setError(err.message || 'Failed to update plan status');
                        }
                      }}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                        p.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-mutedInk'
                      }`}
                    >
                      {p.is_active ? 'Active' : 'Inactive'}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-mutedInk mb-1">Price (₹49–₹99)</label>
                      <input
                        type="number"
                        min={49}
                        max={99}
                        defaultValue={Math.round((p.price_paise || 4900) / 100)}
                        onBlur={async (e) => {
                          const inr = Math.round(Number(e.target.value));
                          if (!Number.isFinite(inr) || inr < 49 || inr > 99) {
                            setError(`Price for ${p.name} must be between ₹49 and ₹99.`);
                            e.target.value = Math.round((p.price_paise || 4900) / 100);
                            return;
                          }
                          const val = inr * 100;
                          if (val === p.price_paise) return;
                          try {
                            await apiRequest(`/api/admin/plans/${p.id}`, {
                              method: 'PATCH',
                              auth: true,
                              body: { price_paise: val },
                            });
                            setError('');
                            setSuccessMsg(`Updated ${p.name} price to ₹${inr}.`);
                            loadAll();
                          } catch (err) {
                            setError(err.message || 'Failed to update price');
                          }
                        }}
                        className="w-full px-2.5 py-1.5 rounded border border-borderWarm"
                      />
                    </div>
                    <div>
                      <label className="block text-mutedInk mb-1">Max Photos</label>
                      <input
                        type="number"
                        min={1}
                        max={100}
                        defaultValue={p.max_photos}
                        onBlur={async (e) => {
                          const val = Math.max(1, Math.min(100, Math.round(Number(e.target.value) || 1)));
                          if (val === p.max_photos) return;
                          try {
                            await apiRequest(`/api/admin/plans/${p.id}`, {
                              method: 'PATCH',
                              auth: true,
                              body: { max_photos: val },
                            });
                            setSuccessMsg(`Updated ${p.name} photo limit.`);
                            loadAll();
                          } catch (err) {
                            setError(err.message || 'Failed to update photo limit');
                          }
                        }}
                        className="w-full px-2.5 py-1.5 rounded border border-borderWarm"
                      />
                    </div>
                    <div>
                      <label className="block text-mutedInk mb-1">Max Edits</label>
                      <input
                        type="number"
                        min={1}
                        max={100}
                        defaultValue={p.max_edits}
                        onBlur={async (e) => {
                          const val = Math.max(1, Math.min(100, Math.round(Number(e.target.value) || 1)));
                          if (val === p.max_edits) return;
                          try {
                            await apiRequest(`/api/admin/plans/${p.id}`, {
                              method: 'PATCH',
                              auth: true,
                              body: { max_edits: val },
                            });
                            setSuccessMsg(`Updated ${p.name} edit limit.`);
                            loadAll();
                          } catch (err) {
                            setError(err.message || 'Failed to update edit limit');
                          }
                        }}
                        className="w-full px-2.5 py-1.5 rounded border border-borderWarm"
                      />
                    </div>
                    <div>
                      <label className="block text-mutedInk mb-1">Validity (days)</label>
                      <input
                        type="number"
                        min={1}
                        max={3650}
                        defaultValue={p.validity_days ?? ''}
                        placeholder="365"
                        onBlur={async (e) => {
                          const raw = e.target.value.trim();
                          const val = raw === '' ? null : Math.max(1, Math.min(3650, Math.round(Number(raw))));
                          if (val === p.validity_days) return;
                          try {
                            await apiRequest(`/api/admin/plans/${p.id}`, {
                              method: 'PATCH',
                              auth: true,
                              body: { validity_days: val },
                            });
                            setSuccessMsg(`Updated ${p.name} validity.`);
                            loadAll();
                          } catch (err) {
                            setError(err.message || 'Failed to update validity');
                          }
                        }}
                        className="w-full px-2.5 py-1.5 rounded border border-borderWarm"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {[
                      { key: 'allow_music', label: 'Music' },
                      { key: 'allow_timeline', label: 'Timeline' },
                      { key: 'allow_custom_slug', label: 'Custom Slug' },
                    ].map((flag) => (
                      <label key={flag.key} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-borderWarm bg-canvas cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(p[flag.key])}
                          onChange={async (e) => {
                            try {
                              await apiRequest(`/api/admin/plans/${p.id}`, {
                                method: 'PATCH',
                                auth: true,
                                body: { [flag.key]: e.target.checked },
                              });
                              setSuccessMsg(`Updated ${p.name} ${flag.label} setting.`);
                              loadAll();
                            } catch (err) {
                              setError(err.message || 'Failed to update flag');
                            }
                          }}
                        />
                        <span>{flag.label}</span>
                      </label>
                    ))}
                  </div>

                  <div>
                    <label className="block text-mutedInk mb-1">Features (one per line)</label>
                    <textarea
                      rows={5}
                      defaultValue={(Array.isArray(p.features) ? p.features : []).join('\n')}
                      onBlur={async (e) => {
                        const nextFeatures = e.target.value
                          .split('\n')
                          .map((line) => line.trim())
                          .filter(Boolean);
                        if (JSON.stringify(nextFeatures) === JSON.stringify(p.features || [])) return;
                        try {
                          await apiRequest(`/api/admin/plans/${p.id}`, {
                            method: 'PATCH',
                            auth: true,
                            body: { features: nextFeatures },
                          });
                          setSuccessMsg(`Updated ${p.name} features.`);
                          loadAll();
                        } catch (err) {
                          setError(err.message || 'Failed to update features');
                        }
                      }}
                      className="w-full px-2.5 py-1.5 rounded border border-borderWarm leading-relaxed"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'coupons' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form onSubmit={handleCreateCoupon} className="saas-card p-6 space-y-4 h-fit">
              <h2 className="font-serif text-xl font-semibold">Create Coupon</h2>
              <input value={couponCode} onChange={(e) => setCouponCode(e.target.value)} placeholder="CODE20" required className="w-full px-3 py-2 rounded-lg border border-borderWarm text-sm uppercase" />
              <input type="number" value={couponVal} onChange={(e) => setCouponVal(e.target.value)} placeholder="Discount %" required className="w-full px-3 py-2 rounded-lg border border-borderWarm text-sm" />
              <button type="submit" className="w-full py-2.5 rounded-xl bg-charcoal text-white text-xs font-semibold">Save Coupon</button>
            </form>
            <div className="lg:col-span-2 saas-card p-6 space-y-2">
              {coupons.map((c) => (
                <div key={c.id} className="p-3 rounded-xl border border-borderWarm flex items-center justify-between text-xs gap-2">
                  <div>
                    <span className="font-mono font-bold text-sm">{c.code}</span>
                    <span className="ml-2 text-mutedInk">{c.discount_value}% off • Used {c.used_count || 0}x</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={async () => {
                        await apiRequest(`/api/admin/coupons/${c.id}`, {
                          method: 'PATCH',
                          auth: true,
                          body: { isActive: !c.is_active },
                        });
                        loadAll();
                      }}
                      className={`px-2.5 py-1 rounded font-semibold ${c.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-mutedInk'}`}
                    >
                      {c.is_active ? 'Active' : 'Disabled'}
                    </button>
                    <button
                      onClick={async () => {
                        await apiRequest(`/api/admin/coupons/${c.id}`, { method: 'DELETE', auth: true });
                        loadAll();
                      }}
                      className="p-1.5 rounded border border-borderWarm hover:text-red-600"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'orders' && (
          <div className="saas-card p-6 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-borderWarm text-xs text-mutedInk">
                  <th className="py-2">Order ID</th>
                  <th className="py-2">Plan</th>
                  <th className="py-2">Amount</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="border-b border-borderWarm/60">
                    <td className="py-2.5 font-mono text-xs">{o.razorpay_order_id || o.id}</td>
                    <td className="py-2.5 capitalize">{o.plan_id}</td>
                    <td className="py-2.5">₹{(o.final_amount_paise || 0) / 100}</td>
                    <td className="py-2.5 capitalize">{o.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'payments' && (
          <div className="saas-card p-6 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-borderWarm text-xs text-mutedInk">
                  <th className="py-2">Payment ID</th>
                  <th className="py-2">Amount</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Date</th>
                  <th className="py-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id} className="border-b border-borderWarm/60">
                    <td className="py-2.5 font-mono text-xs">{p.razorpay_payment_id}</td>
                    <td className="py-2.5">₹{(p.amount_paise || 0) / 100}</td>
                    <td className="py-2.5 capitalize">{p.status}</td>
                    <td className="py-2.5 text-xs text-mutedInk">{new Date(p.created_at).toLocaleDateString()}</td>
                    <td className="py-2.5">
                      {p.status === 'captured' && (
                        <button
                          onClick={async () => {
                            const ok = await confirm({
                              title: 'Issue full refund?',
                              message: 'This will refund the payment via Razorpay and unpublish the associated keepsake.',
                              confirmText: 'Issue refund',
                              cancelText: 'Cancel',
                              variant: 'danger',
                            });
                            if (!ok) return;
                            try {
                              await apiRequest(`/api/admin/payments/${p.id}/refund`, { method: 'POST', auth: true });
                              setSuccessMsg('Refund processed.');
                              toast.success('Refund issued and keepsake unpublished.');
                              loadAll();
                            } catch (err) {
                              setError(err.message);
                              toast.error(err.message || 'Refund failed.');
                            }
                          }}
                          className="px-2.5 py-1 rounded border border-borderWarm text-xs hover:text-red-600"
                        >
                          Refund
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'users' && (
          <div className="saas-card p-6 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-borderWarm text-xs text-mutedInk">
                  <th className="py-2">Name</th>
                  <th className="py-2">Email</th>
                  <th className="py-2">Phone</th>
                  <th className="py-2">Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-borderWarm/60">
                    <td className="py-2.5 font-medium">{u.full_name || '—'}</td>
                    <td className="py-2.5 text-xs">{u.email}</td>
                    <td className="py-2.5 text-xs">{u.phone || '—'}</td>
                    <td className="py-2.5 text-xs text-mutedInk">{new Date(u.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'surprises' && (
          <div className="saas-card p-6 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-borderWarm text-xs text-mutedInk">
                  <th className="py-2">Title / Slug</th>
                  <th className="py-2">From → To</th>
                  <th className="py-2">Plan</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {surprisesList.map((s) => (
                  <tr key={s.id} className="border-b border-borderWarm/60">
                    <td className="py-2.5 font-mono text-xs">{s.slug || s.id}</td>
                    <td className="py-2.5 text-xs">{s.sender_name} → {s.receiver_name}</td>
                    <td className="py-2.5 capitalize text-xs">{s.plan_id}</td>
                    <td className="py-2.5 capitalize text-xs">{s.status} {s.is_paid ? '(Paid)' : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'reviews' && (
          <div className="saas-card p-6 space-y-3">
            {reviews.length === 0 ? (
              <p className="text-sm text-mutedInk">No reviews yet.</p>
            ) : (
              reviews.map((r) => (
                <div key={r.id} className="p-4 rounded-xl border border-borderWarm flex items-center justify-between gap-4 text-xs">
                  <div>
                    <p className="font-semibold text-charcoal">Rating: {r.rating}/5</p>
                    <p className="text-mutedInk mt-1">{r.comment}</p>
                  </div>
                  <button
                    onClick={async () => {
                      await apiRequest(`/api/admin/reviews/${r.id}`, {
                        method: 'PATCH',
                        auth: true,
                        body: { isApproved: !r.is_approved },
                      });
                      loadAll();
                    }}
                    className={`px-3 py-1.5 rounded font-semibold ${r.is_approved ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-mutedInk'}`}
                  >
                    {r.is_approved ? 'Approved' : 'Hidden'}
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'support' && (
          <div className="saas-card p-6 space-y-3">
            <h2 className="font-serif text-xl font-semibold text-charcoal">Customer Support Tickets</h2>
            {supportTickets.length === 0 ? (
              <p className="text-sm text-mutedInk">No support tickets yet.</p>
            ) : (
              supportTickets.map((t) => (
                <div key={t.id} className="p-4 rounded-xl border border-borderWarm flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                  <div>
                    <p className="font-semibold text-charcoal">{t.subject}</p>
                    <p className="text-mutedInk mt-0.5">{t.email} · {new Date(t.created_at).toLocaleString()}</p>
                    <p className="text-charcoal mt-1">{t.message}</p>
                  </div>
                  <select
                    value={t.status}
                    onChange={async (e) => {
                      await apiRequest(`/api/admin/support/${t.id}`, {
                        method: 'PATCH',
                        auth: true,
                        body: { status: e.target.value },
                      });
                      loadAll();
                    }}
                    className="px-3 py-1.5 rounded-lg border border-borderWarm bg-white font-semibold"
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;

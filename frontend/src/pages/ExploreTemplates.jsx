import { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { Search, ArrowRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import TemplateCard from '../components/marketplace/TemplateCard';
import { apiRequest } from '../lib/apiClient';
import { useAuth } from '../context/AuthContext';
import { ALL_REGISTERED_TEMPLATES, resolveTemplate } from '../engine/templateRegistry';
import { OCCASIONS_CATALOG, OCCASION_MAP } from '../engine/occasionRegistry';
import { VISUAL_STYLE_FILTERS } from '../lib/aestheticTemplates';
import {
  GLOBAL_PLANS,
  formatInr,
  getTemplatePlanAvailability,
  normalizePlanId,
  sortTemplatesByAvailability,
  sortTemplatesByPriceAsc,
} from '../lib/pricing';

const TIER_TABS = [
  { id: 'all', label: 'All Plans' },
  ...GLOBAL_PLANS.map((p) => ({
    id: p.id,
    label: `${p.name} · ${formatInr(p.price_paise)}`,
  })),
];

const OCCASION_FILTER_TABS = [
  { slug: 'all', label: 'All Occasions' },
  { slug: 'valentines-day', label: "Valentine's Day" },
  { slug: 'birthday', label: 'Birthday' },
  { slug: 'anniversary', label: 'Anniversary' },
  { slug: 'parents-anniversary', label: "Parents' Anniversary" },
  { slug: 'best-friend', label: 'Best Friend' },
  { slug: 'general', label: 'Universal Aesthetic' },
];

const ExploreTemplates = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [dbTemplates, setDbTemplates] = useState([]);
  const [dbOccasions, setDbOccasions] = useState([]);
  const [wishlists, setWishlists] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const initialTierParam = searchParams.get('tier');
  const [tierFilter, setTierFilter] = useState(
    initialTierParam && initialTierParam !== 'all' ? normalizePlanId(initialTierParam) : 'all'
  );
  const [styleFilter, setStyleFilter] = useState(searchParams.get('style') || searchParams.get('category') || 'all');
  const [occasionFilter, setOccasionFilter] = useState(searchParams.get('occasion') || 'all');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'price-asc');
  const { user } = useAuth();
  const navigate = useNavigate();

  // Keep state synced when URL query params change (e.g. browser back/forward)
  useEffect(() => {
    const occParam = searchParams.get('occasion') || 'all';
    const styleParam = searchParams.get('style') || searchParams.get('category') || 'all';
    const tierParam = searchParams.get('tier');
    const sortParam = searchParams.get('sort');
    setOccasionFilter(occParam);
    setStyleFilter(styleParam);
    setTierFilter(tierParam && tierParam !== 'all' ? normalizePlanId(tierParam) : 'all');
    if (sortParam && ['price-asc', 'popular', 'name'].includes(sortParam)) {
      setSortBy(sortParam);
    }
  }, [searchParams]);

  const userId = user?.id || null;

  useEffect(() => {
    let active = true;
    document.title = 'Template Marketplace — Keepsake';
    setLoading(true);
    Promise.all([
      apiRequest('/api/occasions').catch(() => ({ occasions: [] })),
      apiRequest('/api/templates').catch(() => ({ templates: [] })),
      userId ? apiRequest('/api/wishlists', { auth: true }).catch(() => ({ wishlists: [] })) : Promise.resolve({ wishlists: [] }),
    ])
      .then(([occRes, tplRes, wishRes]) => {
        if (!active) return;
        setDbOccasions(occRes.occasions || []);
        setDbTemplates(tplRes.templates || []);
        setWishlists(wishRes.wishlists || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [userId]);

  const handleOccasionChange = (slug) => {
    setOccasionFilter(slug);
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('occasion');
    else next.set('occasion', slug);
    setSearchParams(next, { replace: true });
  };

  // Merge centralized registry with DB overrides/metadata (never duplicates).
  // Keep Coming Soon (inactive) templates visible so they sort after available templates.
  const unifiedTemplates = useMemo(() => {
    const bySlug = new Map();
    for (const reg of ALL_REGISTERED_TEMPLATES) {
      bySlug.set(reg.slug, reg);
    }
    for (const dbTpl of dbTemplates) {
      const merged = resolveTemplate(dbTpl.slug, dbTpl);
      if (merged) bySlug.set(merged.slug, merged);
    }
    return Array.from(bySlug.values()).filter((t) => t.isPublished !== false);
  }, [dbTemplates]);

  const filteredTemplates = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = unifiedTemplates.filter((tpl) => {
      if (occasionFilter !== 'all') {
        // Allow matching by slug or DB occasion UUID
        const dbOccMatch = dbOccasions.find((o) => o.id === occasionFilter);
        const targetSlug = dbOccMatch ? dbOccMatch.slug : occasionFilter;
        if (tpl.occasionSlug !== targetSlug) return false;
      }
      if (tierFilter !== 'all') {
        const availability = getTemplatePlanAvailability(tpl.raw || tpl, GLOBAL_PLANS);
        if (!availability.availablePlans.includes(tierFilter)) return false;
      }
      if (styleFilter !== 'all') {
        const tags = tpl.styleTags || [];
        if (tpl.category !== styleFilter && !tags.includes(styleFilter)) return false;
      }
      if (q) {
        const haystack = `${tpl.name} ${tpl.description} ${tpl.category} ${(tpl.styleTags || []).join(' ')}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return sortTemplatesByPriceAsc(list, GLOBAL_PLANS);
    }
    if (sortBy === 'popular') {
      return sortTemplatesByAvailability(list, (a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    }
    if (sortBy === 'name') {
      return sortTemplatesByAvailability(list, (a, b) => a.name.localeCompare(b.name));
    }
    return sortTemplatesByPriceAsc(list, GLOBAL_PLANS);
  }, [unifiedTemplates, dbOccasions, occasionFilter, tierFilter, styleFilter, search, sortBy]);

  const toggleWishlist = async (templateId, occasionId) => {
    if (!user) {
      navigate('/auth?redirect=/explore');
      return;
    }
    const exists = wishlists.some((w) => w.template_id === templateId);
    if (exists) {
      await apiRequest(`/api/wishlists/${templateId}`, { method: 'DELETE', auth: true }).catch(() => {});
      setWishlists((prev) => prev.filter((w) => w.template_id !== templateId));
    } else {
      const res = await apiRequest('/api/wishlists', {
        method: 'POST',
        auth: true,
        body: { templateId, occasionId },
      }).catch(() => null);
      if (res?.item) setWishlists((prev) => [...prev, res.item]);
    }
  };

  const activeOccasionObj = OCCASION_MAP[occasionFilter] || OCCASIONS_CATALOG.find((o) => o.id === occasionFilter);

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-roseAccent mb-2">
              Canonical Template Marketplace
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-charcoal">
              {activeOccasionObj ? `${activeOccasionObj.name} Templates` : 'Explore All Experiences'}
            </h1>
            <p className="text-mutedInk mt-2 text-sm sm:text-base max-w-2xl">
              {activeOccasionObj
                ? activeOccasionObj.description
                : 'Every handcrafted template across all occasions — preview the live design and customize it with your own photos and words.'}
            </p>
          </div>

          <Link
            to="/occasions"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal hover:text-roseAccent shrink-0"
          >
            Browse All {OCCASIONS_CATALOG.length} Occasions <ArrowRight size={14} />
          </Link>
        </div>

        {/* Occasion Collection Filter Tabs */}
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">Occasion Collection</p>
          <div className="flex flex-nowrap sm:flex-wrap gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
            {OCCASION_FILTER_TABS.map((occ) => (
              <button
                key={occ.slug}
                type="button"
                onClick={() => handleOccasionChange(occ.slug)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                  occasionFilter === occ.slug
                    ? 'bg-charcoal text-white shadow-sm'
                    : 'bg-white border border-borderWarm text-charcoal hover:border-charcoal'
                }`}
              >
                {occ.label}
              </button>
            ))}
          </div>
        </div>

        {/* Visual Style & Category Pills */}
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">Design Style</p>
          <div className="flex flex-nowrap sm:flex-wrap gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
            {VISUAL_STYLE_FILTERS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStyleFilter(s.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                  styleFilter === s.id
                    ? 'bg-roseAccent text-white shadow-sm'
                    : 'bg-white border border-borderWarm text-charcoal hover:border-charcoal'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Search, Tier & Sort Controls */}
        <div className="saas-card p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-mutedInk" />
            <input
              id="template-search"
              name="template-search"
              type="text"
              aria-label="Search templates"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search templates by name or style..."
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-borderWarm text-sm focus:outline-none focus:border-charcoal"
            />
          </div>

          <select
            id="template-tier-filter"
            name="template-tier-filter"
            aria-label="Filter by plan"
            value={tierFilter}
            onChange={(e) => {
              const nextTier = e.target.value;
              setTierFilter(nextTier);
              const next = new URLSearchParams(searchParams);
              if (nextTier === 'all') next.delete('tier');
              else next.set('tier', nextTier);
              setSearchParams(next, { replace: true });
            }}
            className="px-3.5 py-2.5 rounded-xl border border-borderWarm text-sm bg-white focus:outline-none focus:border-charcoal"
          >
            {TIER_TABS.map((t) => (
              <option key={t.id} value={t.id}>{t.label}</option>
            ))}
          </select>

          <select
            id="template-sort"
            name="template-sort"
            aria-label="Sort templates"
            value={sortBy}
            onChange={(e) => {
              const nextSort = e.target.value;
              setSortBy(nextSort);
              const next = new URLSearchParams(searchParams);
              if (nextSort === 'price-asc') next.delete('sort');
              else next.set('sort', nextSort);
              setSearchParams(next, { replace: true });
            }}
            className="px-3.5 py-2.5 rounded-xl border border-borderWarm text-sm bg-white focus:outline-none focus:border-charcoal"
          >
            <option value="price-asc">Price: Low to High</option>
            <option value="popular">Featured First</option>
            <option value="name">Alphabetical (A–Z)</option>
          </select>
        </div>

        {/* Template Grid */}
        {loading && unifiedTemplates.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-96 rounded-2xl bg-stone-200/60 animate-pulse" />
            ))}
          </div>
        ) : filteredTemplates.length === 0 ? (
          <div className="saas-card p-10 text-center space-y-3">
            <p className="text-mutedInk text-sm">No templates match your current filters.</p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setTierFilter('all');
                setStyleFilter('all');
                handleOccasionChange('all');
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-charcoal text-white text-sm font-semibold"
            >
              Reset All Filters <ArrowRight size={15} />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTemplates.map((tpl) => {
              const occ = OCCASION_MAP[tpl.occasionSlug];
              const isFav = wishlists.some((w) => w.template_id === tpl.id);
              return (
                <TemplateCard
                  key={tpl.slug}
                  template={tpl}
                  occasionName={occ?.name || 'Universal Aesthetic'}
                  isFavorite={isFav}
                  onToggleFavorite={() => toggleWishlist(tpl.id, tpl.occasionId)}
                />
              );
            })}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default ExploreTemplates;

import { useState, useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import OccasionPageTemplate from '../components/occasions/OccasionPageTemplate';
import OccasionInteractiveDemo from '../components/occasions/OccasionInteractiveDemo';
import { apiRequest } from '../lib/apiClient';
import { resolveOccasionDesign } from '../lib/occasionDesigns';
import { resolveOccasion, getTemplatesForOccasion } from '../engine/occasionRegistry';
import { GLOBAL_PLANS, mergeGlobalPlans } from '../lib/pricing';

const OccasionDetailPage = () => {
  const { slug } = useParams();
  const [occasion, setOccasion] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [plans, setPlans] = useState(GLOBAL_PLANS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    apiRequest(`/api/occasions/${encodeURIComponent(slug)}`)
      .then((res) => {
        if (!active) return;
        const resolved = resolveOccasion(slug, res.occasion);
        if (!resolved || resolved.availabilityStatus === 'hidden') {
          setOccasion(null);
          setError('This occasion is currently unavailable.');
          return;
        }
        setOccasion(resolved);
        const registryTpls = getTemplatesForOccasion(slug);
        if (Array.isArray(res.templates) && res.templates.length > 0) {
          const regSlugs = new Set(registryTpls.map((t) => t.slug));
          const merged = registryTpls.map((rt) => {
            const dbMatch = res.templates.find((dt) => dt.slug === rt.slug);
            return dbMatch ? { ...rt, raw: dbMatch } : rt;
          });
          const extras = res.templates.filter((dt) => !regSlugs.has(dt.slug));
          setTemplates([...merged, ...extras]);
        } else {
          setTemplates(registryTpls);
        }
        if (Array.isArray(res.plans) && res.plans.length > 0) {
          setPlans(mergeGlobalPlans(res.plans));
        }
        if (resolved?.name) document.title = `${resolved.name} Surprises — Keepsake`;
      })
      .catch(() => {
        if (!active) return;
        const fallback = resolveOccasion(slug, null);
        if (!fallback || fallback.availabilityStatus === 'hidden') {
          setOccasion(null);
          setError('Occasion not found');
        } else {
          setOccasion(fallback);
          setTemplates(getTemplatesForOccasion(slug));
          document.title = `${fallback.name} Surprises — Keepsake`;
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  // Harmonize the interactive demo inside Keepsake's warm editorial light palette
  const harmonizedDemoDesign = useMemo(() => {
    const rawDesign = resolveOccasionDesign(occasion, slug);
    return {
      ...rawDesign,
      isDark: false,
      surfaceColor: '#FFFFFF',
      backgroundColor: '#FAF8F5',
      textColor: '#25221F',
      mutedColor: '#625E5A',
      borderColor: '#E8E1DC',
      primaryColor: '#25221F',
      secondaryColor: '#E9DFD2',
      accentColor: '#DFAE9F',
      headingFontCss: "'Playfair Display', Georgia, serif",
      bodyFontCss: "'DM Sans', 'Manrope', 'Inter', sans-serif",
    };
  }, [occasion, slug]);

  const interactiveSection =
    occasion && occasion.availabilityStatus === 'active' ? (
      <OccasionInteractiveDemo design={harmonizedDemoDesign} occasion={occasion} />
    ) : null;

  return (
    <OccasionPageTemplate
      slug={slug}
      occasion={occasion}
      templates={templates}
      plans={plans}
      loading={loading}
      error={error}
      customInteractiveSection={interactiveSection}
    />
  );
};

export default OccasionDetailPage;

import { useState, useEffect } from 'react';
import OccasionPageTemplate from '../components/occasions/OccasionPageTemplate';
import { apiRequest } from '../lib/apiClient';
import { VALENTINE_TEMPLATES } from '../lib/valentineTemplates';
import { resolveOccasion } from '../engine/occasionRegistry';
import { GLOBAL_PLANS, mergeGlobalPlans } from '../lib/pricing';

const ValentineLandingPage = () => {
  const [occasion, setOccasion] = useState(() => resolveOccasion('valentines-day', null));
  const [templates, setTemplates] = useState(VALENTINE_TEMPLATES);
  const [plans, setPlans] = useState(GLOBAL_PLANS);

  useEffect(() => {
    let active = true;
    document.title = "Valentine's Day Surprises — Keepsake";
    apiRequest('/api/occasions/valentines-day')
      .then((res) => {
        if (!active) return;
        if (res.occasion) {
          setOccasion(resolveOccasion('valentines-day', res.occasion));
        }
        if (Array.isArray(res.templates) && res.templates.length > 0) {
          const valSlugs = new Set(VALENTINE_TEMPLATES.map((t) => t.slug));
          const merged = VALENTINE_TEMPLATES.map((vt) => {
            const dbMatch = res.templates.find((rt) => rt.slug === vt.slug);
            return dbMatch ? { ...vt, ...dbMatch } : vt;
          });
          const extras = res.templates.filter((rt) => !valSlugs.has(rt.slug));
          setTemplates([...merged, ...extras]);
        }
        if (Array.isArray(res.plans) && res.plans.length > 0) {
          setPlans(mergeGlobalPlans(res.plans));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <OccasionPageTemplate
      slug="valentines-day"
      occasion={occasion}
      templates={templates}
      plans={plans}
    />
  );
};

export default ValentineLandingPage;

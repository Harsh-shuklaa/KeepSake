import { useState, useEffect } from 'react';
import OccasionPageTemplate from '../components/occasions/OccasionPageTemplate';
import { apiRequest } from '../lib/apiClient';
import { ANNIVERSARY_TEMPLATES } from '../lib/anniversaryTemplates';
import { resolveOccasion } from '../engine/occasionRegistry';
import { GLOBAL_PLANS, mergeGlobalPlans } from '../lib/pricing';

const BASE_COUPLE_TEMPLATES = ANNIVERSARY_TEMPLATES.filter(
  (t) => t.occasionSlug === 'anniversary'
);

const AnniversaryLandingPage = () => {
  const [occasion, setOccasion] = useState(() => resolveOccasion('anniversary', null));
  const [templates, setTemplates] = useState(BASE_COUPLE_TEMPLATES);
  const [plans, setPlans] = useState(GLOBAL_PLANS);

  useEffect(() => {
    let active = true;
    document.title = 'Anniversary Digital Surprises — Keepsake';
    apiRequest('/api/occasions/anniversary')
      .then((res) => {
        if (!active) return;
        if (res.occasion) {
          setOccasion(resolveOccasion('anniversary', res.occasion));
        }
        if (Array.isArray(res.templates) && res.templates.length > 0) {
          const annSlugs = new Set(BASE_COUPLE_TEMPLATES.map((t) => t.slug));
          const merged = BASE_COUPLE_TEMPLATES.map((at) => {
            const dbMatch = res.templates.find((rt) => rt.slug === at.slug);
            return dbMatch ? { ...at, ...dbMatch } : at;
          });
          const extras = res.templates.filter(
            (rt) => !annSlugs.has(rt.slug) && rt.occasion_slug !== 'parents-anniversary'
          );
          setTemplates([...merged, ...extras]);
        }
        if (Array.isArray(res.plans) && res.plans.length > 0) {
          setPlans(mergeGlobalPlans(res.plans));
        }
      })
      .catch(() => {
        apiRequest('/api/plans')
          .then((res) => {
            if (active && Array.isArray(res.plans)) {
              setPlans(mergeGlobalPlans(res.plans));
            }
          })
          .catch(() => {});
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <OccasionPageTemplate
      slug="anniversary"
      occasion={occasion}
      templates={templates}
      plans={plans}
    />
  );
};

export default AnniversaryLandingPage;

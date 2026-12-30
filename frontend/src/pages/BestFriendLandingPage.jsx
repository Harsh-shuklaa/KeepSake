import { useState, useEffect } from 'react';
import OccasionPageTemplate from '../components/occasions/OccasionPageTemplate';
import { apiRequest } from '../lib/apiClient';
import { BEST_FRIEND_TEMPLATES } from '../lib/bestFriendTemplates';
import { resolveOccasion } from '../engine/occasionRegistry';
import { GLOBAL_PLANS, mergeGlobalPlans } from '../lib/pricing';

const BestFriendLandingPage = () => {
  const [occasion, setOccasion] = useState(() => resolveOccasion('best-friend', null));
  const [templates, setTemplates] = useState(BEST_FRIEND_TEMPLATES);
  const [plans, setPlans] = useState(GLOBAL_PLANS);

  useEffect(() => {
    let active = true;
    document.title = 'Best Friend Surprises — Keepsake';
    apiRequest('/api/occasions/best-friend')
      .then((res) => {
        if (!active) return;
        if (res.occasion) {
          setOccasion(resolveOccasion('best-friend', res.occasion));
        }
        if (Array.isArray(res.templates) && res.templates.length > 0) {
          const bfSlugs = new Set(BEST_FRIEND_TEMPLATES.map((t) => t.slug));
          const merged = BEST_FRIEND_TEMPLATES.map((bft) => {
            const dbMatch = res.templates.find((rt) => rt.slug === bft.slug);
            return dbMatch ? { ...bft, ...dbMatch } : bft;
          });
          const extras = res.templates.filter((rt) => !bfSlugs.has(rt.slug));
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
      slug="best-friend"
      occasion={occasion}
      templates={templates}
      plans={plans}
    />
  );
};

export default BestFriendLandingPage;

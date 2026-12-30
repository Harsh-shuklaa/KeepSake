import { useState, useEffect } from 'react';
import OccasionPageTemplate from '../components/occasions/OccasionPageTemplate';
import { apiRequest } from '../lib/apiClient';
import { BIRTHDAY_TEMPLATES } from '../lib/birthdayTemplates';
import { resolveOccasion } from '../engine/occasionRegistry';
import { GLOBAL_PLANS, mergeGlobalPlans } from '../lib/pricing';

const BirthdayLandingPage = () => {
  const [occasion, setOccasion] = useState(() => resolveOccasion('birthday', null));
  const [templates, setTemplates] = useState(BIRTHDAY_TEMPLATES);
  const [plans, setPlans] = useState(GLOBAL_PLANS);

  useEffect(() => {
    let active = true;
    document.title = 'Birthday Surprises — Keepsake';
    apiRequest('/api/occasions/birthday')
      .then((res) => {
        if (!active) return;
        if (res.occasion) {
          setOccasion(resolveOccasion('birthday', res.occasion));
        }
        if (Array.isArray(res.templates) && res.templates.length > 0) {
          const birthdaySlugs = new Set(BIRTHDAY_TEMPLATES.map((t) => t.slug));
          const merged = BIRTHDAY_TEMPLATES.map((bt) => {
            const dbMatch = res.templates.find((rt) => rt.slug === bt.slug);
            return dbMatch ? { ...bt, ...dbMatch } : bt;
          });
          const extras = res.templates.filter((rt) => !birthdaySlugs.has(rt.slug));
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
      slug="birthday"
      occasion={occasion}
      templates={templates}
      plans={plans}
    />
  );
};

export default BirthdayLandingPage;

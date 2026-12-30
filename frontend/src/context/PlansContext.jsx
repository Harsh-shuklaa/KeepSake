import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../lib/apiClient';
import { GLOBAL_PLANS, mergeGlobalPlans, normalizePlanId } from '../lib/pricing';

const PlansContext = createContext(null);

export function PlansProvider({ children }) {
  const [plans, setPlans] = useState(GLOBAL_PLANS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [source, setSource] = useState('fallback'); // 'api' | 'fallback'

  const fetchPlans = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/api/plans');
      const merged = mergeGlobalPlans(res?.plans || []);
      if (merged.length > 0) {
        setPlans(merged);
        setSource('api');
      }
    } catch (err) {
      setError(err?.message || 'Unable to load latest pricing plans.');
      setSource('fallback');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPlans();
  }, [fetchPlans]);

  const getPlanById = useCallback(
    (planId) => {
      const normalized = normalizePlanId(planId || 'basic');
      return plans.find((p) => p.id === normalized) || plans[0] || GLOBAL_PLANS[0];
    },
    [plans]
  );

  const startingPricePaise = useMemo(() => {
    if (!plans.length) return 4900;
    return Math.min(...plans.map((p) => Number(p.price_paise) || 4900));
  }, [plans]);

  const value = useMemo(
    () => ({
      plans,
      loading,
      error,
      source,
      startingPricePaise,
      startingPriceInr: Math.round(startingPricePaise / 100),
      getPlanById,
      refreshPlans: fetchPlans,
    }),
    [plans, loading, error, source, startingPricePaise, getPlanById, fetchPlans]
  );

  return <PlansContext.Provider value={value}>{children}</PlansContext.Provider>;
}

export function usePlans() {
  const ctx = useContext(PlansContext);
  if (!ctx) {
    throw new Error('usePlans must be used within PlansProvider');
  }
  return ctx;
}

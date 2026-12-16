import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { publicApi } from '../services/api';

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const [data, setData] = useState({
    settings: null,
    services: [],
    featuredProjects: [],
    testimonials: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refreshBootstrap = useCallback(async () => {
    try {
      setError('');
      const res = await publicApi.getBootstrap();
      setData({
        settings: res.settings || null,
        services: res.services || [],
        featuredProjects: res.featuredProjects || [],
        testimonials: res.testimonials || [],
      });
    } catch (err) {
      setError(err.message || 'Unable to load site data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshBootstrap();
  }, [refreshBootstrap]);

  return (
    <SiteContext.Provider value={{ ...data, loading, error, refreshBootstrap }}>
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside SiteProvider');
  return ctx;
}

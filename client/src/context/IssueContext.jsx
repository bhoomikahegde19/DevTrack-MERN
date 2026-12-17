import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import * as issueService from '../services/issueService';

const IssueContext = createContext(null);

const DEFAULT_FILTERS = {
  search: '',
  priority: '',
  status: '',
  sort: 'newest'
};

const EMPTY_STATS = {
  total: 0,
  open: 0,
  inProgress: 0,
  resolved: 0,
  resolutionRate: 0,
  priorityDistribution: { High: 0, Medium: 0, Low: 0 },
  recentIssues: []
};

export function IssueProvider({ children }) {
  const [issues, setIssues] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [health, setHealth] = useState({ status: 'checking', database: 'checking' });
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback((type, message) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 4000);
  }, []);

  const fetchHealth = useCallback(async () => {
    try {
      const res = await issueService.checkHealth();
      setHealth({
        status: res.status || 'ok',
        database: res.database || 'connected'
      });
    } catch {
      setHealth({ status: 'offline', database: 'disconnected' });
    }
  }, []);

  const fetchIssues = useCallback(async (activeFilters = filters) => {
    setLoading(true);
    setError(null);
    try {
      const res = await issueService.getIssues(activeFilters);
      setIssues(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const res = await issueService.getIssueStats();
      setStats(res.data || EMPTY_STATS);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const refreshAll = useCallback(async () => {
    await Promise.all([fetchIssues(filters), fetchStats(), fetchHealth()]);
  }, [fetchIssues, fetchStats, fetchHealth, filters]);

  useEffect(() => {
    fetchStats();
    fetchHealth();
  }, [fetchStats, fetchHealth]);

  useEffect(() => {
    fetchIssues(filters);
  }, [filters, fetchIssues]);

  const updateFilters = useCallback((partial) => {
    setFilters((prev) => ({ ...prev, ...partial }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const createIssue = useCallback(async (issueData) => {
    try {
      const res = await issueService.createIssue(issueData);
      showToast('success', 'Issue created successfully.');
      await Promise.all([fetchIssues(filters), fetchStats()]);
      return res.data;
    } catch (err) {
      showToast('error', err.message);
      throw err;
    }
  }, [fetchIssues, fetchStats, filters, showToast]);

  const updateIssue = useCallback(async (id, issueData) => {
    try {
      const res = await issueService.updateIssue(id, issueData);
      showToast('success', 'Issue updated successfully.');
      await Promise.all([fetchIssues(filters), fetchStats()]);
      return res.data;
    } catch (err) {
      showToast('error', err.message);
      throw err;
    }
  }, [fetchIssues, fetchStats, filters, showToast]);

  const deleteIssue = useCallback(async (id) => {
    try {
      await issueService.deleteIssue(id);
      showToast('success', 'Issue deleted.');
      await Promise.all([fetchIssues(filters), fetchStats()]);
    } catch (err) {
      showToast('error', err.message);
      throw err;
    }
  }, [fetchIssues, fetchStats, filters, showToast]);

  const hasActiveFilters = Boolean(
    filters.search.trim() ||
    filters.priority ||
    filters.status ||
    filters.sort !== 'newest'
  );

  return (
    <IssueContext.Provider
      value={{
        issues,
        stats,
        filters,
        hasActiveFilters,
        loading,
        statsLoading,
        error,
        health,
        toasts,
        dismissToast,
        showToast,
        fetchIssues,
        fetchStats,
        refreshAll,
        updateFilters,
        clearFilters,
        createIssue,
        updateIssue,
        deleteIssue
      }}
    >
      {children}
    </IssueContext.Provider>
  );
}

export function useIssues() {
  const ctx = useContext(IssueContext);
  if (!ctx) {
    throw new Error('useIssues must be used within an IssueProvider');
  }
  return ctx;
}

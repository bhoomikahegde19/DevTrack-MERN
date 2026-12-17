const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

/**
 * Generic fetch wrapper that parses JSON and throws descriptive errors
 * when the HTTP status is not OK or the API returns success: false.
 */
const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  };

  let response;
  try {
    response = await fetch(url, config);
  } catch (networkError) {
    throw new Error('Unable to reach the DevTrack server. Please check that the backend is running.');
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }
    return null;
  }

  if (!response.ok || (payload && payload.success === false)) {
    const detailMsg = Array.isArray(payload?.details) && payload.details.length > 0
      ? payload.details.map((d) => d.message).join('. ')
      : null;
    throw new Error(detailMsg || payload?.message || `Request failed (${response.status})`);
  }

  return payload;
};

export const checkHealth = () => apiRequest('/health');

export const getIssues = (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.search?.trim()) params.set('search', filters.search.trim());
  if (filters.priority) params.set('priority', filters.priority);
  if (filters.status) params.set('status', filters.status);
  if (filters.sort) params.set('sort', filters.sort);

  const query = params.toString();
  return apiRequest(`/issues${query ? `?${query}` : ''}`);
};

export const getIssueStats = () => apiRequest('/issues/stats');

export const getIssueById = (id) => apiRequest(`/issues/${id}`);

export const createIssue = (issueData) =>
  apiRequest('/issues', {
    method: 'POST',
    body: JSON.stringify(issueData)
  });

export const updateIssue = (id, issueData) =>
  apiRequest(`/issues/${id}`, {
    method: 'PUT',
    body: JSON.stringify(issueData)
  });

export const deleteIssue = (id) =>
  apiRequest(`/issues/${id}`, {
    method: 'DELETE'
  });

import { useEffect, useState } from 'react';
import { Eye, FilterX, FolderSearch, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useIssues } from '../context/IssueContext';
import { formatRelativeTime } from '../utils/formatDate';
import { PriorityBadge, StatusBadge } from './Badges';
import { EmptyState } from './EmptyState';
import { LoadingSpinner } from './LoadingSpinner';

export function IssueList({ onCreateClick, onViewIssue, onEditIssue, onDeleteIssue }) {
  const {
    issues,
    filters,
    hasActiveFilters,
    loading,
    updateFilters,
    clearFilters,
    updateIssue
  } = useIssues();

  const [searchInput, setSearchInput] = useState(filters.search);
  const [updatingId, setUpdatingId] = useState('');

  // Keep local search input synced if filters are cleared externally
  useEffect(() => {
    setSearchInput(filters.search);
  }, [filters.search]);

  // Debounce search query updates to avoid firing an API call on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== filters.search) {
        updateFilters({ search: searchInput });
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput, filters.search, updateFilters]);

  const handleQuickUpdate = async (id, field, value) => {
    setUpdatingId(id);
    try {
      await updateIssue(id, { [field]: value });
    } catch {
      // Error toast already shown by context
    } finally {
      setUpdatingId('');
    }
  };

  return (
    <div>
      {/* Search and Filter Controls */}
      <div className="card filter-bar" role="region" aria-label="Search and filter issues">
        <div className="search-input-wrap">
          <Search size={15} className="search-icon" aria-hidden="true" />
          <input
            type="search"
            aria-label="Search issues by title or description"
            className="form-control"
            placeholder="Search by title or description..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>

        <select
          aria-label="Filter by priority"
          className="form-control"
          value={filters.priority}
          onChange={(e) => updateFilters({ priority: e.target.value })}
        >
          <option value="">All Priorities</option>
          <option value="High">High Priority</option>
          <option value="Medium">Medium Priority</option>
          <option value="Low">Low Priority</option>
        </select>

        <select
          aria-label="Filter by status"
          className="form-control"
          value={filters.status}
          onChange={(e) => updateFilters({ status: e.target.value })}
        >
          <option value="">All Statuses</option>
          <option value="Open">Open</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
        </select>

        <select
          aria-label="Sort issues"
          className="form-control"
          value={filters.sort}
          onChange={(e) => updateFilters({ sort: e.target.value })}
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            setSearchInput('');
            clearFilters();
          }}
          disabled={!hasActiveFilters && !searchInput}
        >
          <FilterX size={15} />
          <span>Clear</span>
        </button>
      </div>

      {/* Results Container */}
      <div className="card">
        {loading ? (
          <LoadingSpinner label="Loading issues..." />
        ) : issues.length === 0 ? (
          hasActiveFilters ? (
            <EmptyState
              icon={FolderSearch}
              title="No matching issues found"
              description="No issues matched your current search query or filter selections. Try clearing or adjusting your filters."
              actionLabel="Clear All Filters"
              onAction={() => {
                setSearchInput('');
                clearFilters();
              }}
            />
          ) : (
            <EmptyState
              icon={Plus}
              title="No issues logged yet"
              description="Create your first bug report or development task to start tracking progress."
              actionLabel="Create First Issue"
              onAction={onCreateClick}
            />
          )
        ) : (
          <>
            {/* Desktop Table */}
            <div className="table-container">
              <table className="issues-table">
                <thead>
                  <tr>
                    <th style={{ width: '92px' }}>ID</th>
                    <th>Issue</th>
                    <th style={{ width: '132px' }}>Priority</th>
                    <th style={{ width: '148px' }}>Status</th>
                    <th style={{ width: '120px' }}>Updated</th>
                    <th style={{ width: '112px', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {issues.map((issue) => (
                    <tr key={issue._id}>
                      <td>
                        <span className="issue-id-mono" title={issue._id}>
                          #{issue._id.slice(-6)}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="issue-title-btn"
                          onClick={() => onViewIssue(issue)}
                        >
                          {issue.title}
                        </button>
                        {issue.description && (
                          <p className="issue-desc-preview">{issue.description}</p>
                        )}
                      </td>
                      <td>
                        <select
                          aria-label={`Change priority for ${issue.title}`}
                          className="inline-select"
                          value={issue.priority}
                          disabled={updatingId === issue._id}
                          onChange={(e) => handleQuickUpdate(issue._id, 'priority', e.target.value)}
                        >
                          <option value="Low">Low</option>
                          <option value="Medium">Medium</option>
                          <option value="High">High</option>
                        </select>
                      </td>
                      <td>
                        <select
                          aria-label={`Change status for ${issue.title}`}
                          className="inline-select"
                          value={issue.status}
                          disabled={updatingId === issue._id}
                          onChange={(e) => handleQuickUpdate(issue._id, 'status', e.target.value)}
                        >
                          <option value="Open">Open</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '12.5px' }}>
                        {formatRelativeTime(issue.updatedAt)}
                      </td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="btn-icon"
                            onClick={() => onViewIssue(issue)}
                            title="View details"
                            aria-label={`View ${issue.title}`}
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            type="button"
                            className="btn-icon"
                            onClick={() => onEditIssue(issue)}
                            title="Edit issue"
                            aria-label={`Edit ${issue.title}`}
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            className="btn-icon danger"
                            onClick={() => onDeleteIssue(issue)}
                            title="Delete issue"
                            aria-label={`Delete ${issue.title}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="mobile-issues-list" style={{ padding: '12px' }}>
              {issues.map((issue) => (
                <div key={issue._id} className="card mobile-issue-card">
                  <div className="mobile-issue-meta">
                    <span className="issue-id-mono">#{issue._id.slice(-6)}</span>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      {formatRelativeTime(issue.updatedAt)}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="issue-title-btn"
                    onClick={() => onViewIssue(issue)}
                  >
                    {issue.title}
                  </button>

                  {issue.description && (
                    <p className="issue-desc-preview" style={{ maxWidth: '100%' }}>
                      {issue.description}
                    </p>
                  )}

                  <div className="mobile-issue-meta">
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <PriorityBadge priority={issue.priority} />
                      <StatusBadge status={issue.status} />
                    </div>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="btn-icon"
                        onClick={() => onViewIssue(issue)}
                        aria-label={`View ${issue.title}`}
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon"
                        onClick={() => onEditIssue(issue)}
                        aria-label={`Edit ${issue.title}`}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon danger"
                        onClick={() => onDeleteIssue(issue)}
                        aria-label={`Delete ${issue.title}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

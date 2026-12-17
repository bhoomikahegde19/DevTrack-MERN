import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Layers,
  Plus,
  RefreshCw
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PriorityBadge, StatusBadge } from '../components/Badges';
import { EmptyState } from '../components/EmptyState';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { StatsCard } from '../components/StatsCard';
import { useIssues } from '../context/IssueContext';
import { formatRelativeTime } from '../utils/formatDate';

export function DashboardPage({ onCreateClick, onViewIssue }) {
  const { stats, statsLoading, error, refreshAll } = useIssues();

  const total = stats.total || 0;
  const priorityLevels = [
    { key: 'High', label: 'High Priority', count: stats.priorityDistribution?.High || 0, tone: 'high' },
    { key: 'Medium', label: 'Medium Priority', count: stats.priorityDistribution?.Medium || 0, tone: 'medium' },
    { key: 'Low', label: 'Low Priority', count: stats.priorityDistribution?.Low || 0, tone: 'low' }
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard Overview</h1>
          <p className="page-subtitle">
            Real-time issue metrics and resolution progress from MongoDB.
          </p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={refreshAll}
            disabled={statsLoading}
          >
            <RefreshCw size={15} className={statsLoading ? 'spin' : ''} />
            <span>Refresh</span>
          </button>
          <button type="button" className="btn btn-primary" onClick={onCreateClick}>
            <Plus size={15} />
            <span>Create Issue</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="error-banner" role="alert">
          <div className="error-banner-left">
            <AlertCircle size={17} />
            <span>{error}</span>
          </div>
          <button type="button" className="btn btn-secondary" onClick={refreshAll}>
            Retry
          </button>
        </div>
      )}

      {/* Primary KPI Cards */}
      <div className="stats-grid">
        <StatsCard
          label="Total Issues"
          value={statsLoading ? '—' : total}
          meta="All tracked records"
          icon={Layers}
          tone="blue"
        />
        <StatsCard
          label="Open Issues"
          value={statsLoading ? '—' : stats.open}
          meta="Awaiting triage or work"
          icon={AlertCircle}
          tone="sky"
        />
        <StatsCard
          label="In Progress"
          value={statsLoading ? '—' : stats.inProgress}
          meta="Actively being resolved"
          icon={Clock}
          tone="amber"
        />
        <StatsCard
          label="Resolved Issues"
          value={statsLoading ? '—' : stats.resolved}
          meta={`${stats.resolutionRate}% resolution rate`}
          icon={CheckCircle2}
          tone="green"
        />
      </div>

      {/* Resolution Rate & Priority Distribution */}
      <div className="dashboard-split">
        <section className="card" aria-labelledby="resolution-card-title">
          <div className="card-header">
            <h2 id="resolution-card-title" className="card-title">
              Resolution Progress
            </h2>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              {stats.resolved} of {total} resolved
            </span>
          </div>
          <div className="card-body">
            <div className="resolution-header">
              <span style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
                Completion Percentage
              </span>
              <span className="resolution-percent">{stats.resolutionRate}%</span>
            </div>

            <div
              className="progress-track"
              role="progressbar"
              aria-valuenow={stats.resolutionRate}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Issue resolution percentage"
            >
              <div
                className="progress-fill resolved"
                style={{ width: `${stats.resolutionRate}%` }}
              />
            </div>

            <div className="status-mini-grid">
              <div className="status-mini-item">
                <span>Open</span>
                <strong>{stats.open}</strong>
              </div>
              <div className="status-mini-item">
                <span>In Progress</span>
                <strong>{stats.inProgress}</strong>
              </div>
              <div className="status-mini-item">
                <span>Resolved</span>
                <strong>{stats.resolved}</strong>
              </div>
            </div>
          </div>
        </section>

        <section className="card" aria-labelledby="priority-card-title">
          <div className="card-header">
            <h2 id="priority-card-title" className="card-title">
              Issue Priority Distribution
            </h2>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              By severity level
            </span>
          </div>
          <div className="card-body">
            <div className="breakdown-list">
              {priorityLevels.map((item) => {
                const percent = total > 0 ? Math.round((item.count / total) * 100) : 0;
                return (
                  <div key={item.key}>
                    <div className="breakdown-row-top">
                      <span>{item.label}</span>
                      <span className="breakdown-count">
                        {item.count} ({percent}%)
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className={`progress-fill ${item.tone}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Recent Issues */}
      <section className="card" aria-labelledby="recent-issues-title">
        <div className="card-header">
          <h2 id="recent-issues-title" className="card-title">
            Recent Issues
          </h2>
          <Link
            to="/issues"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              fontSize: '13px',
              color: '#60a5fa',
              fontWeight: 500
            }}
          >
            <span>View all issues</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {statsLoading ? (
          <LoadingSpinner label="Loading recent issues..." />
        ) : !stats.recentIssues || stats.recentIssues.length === 0 ? (
          <EmptyState
            title="No issues recorded yet"
            description="Create your first bug or task to populate the dashboard metrics."
            actionLabel="Create First Issue"
            onAction={onCreateClick}
          />
        ) : (
          <div className="recent-list">
            {stats.recentIssues.map((issue) => (
              <div
                key={issue._id}
                className="recent-item"
                role="button"
                tabIndex={0}
                onClick={() => onViewIssue(issue)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onViewIssue(issue);
                  }
                }}
              >
                <div className="recent-item-main">
                  <div className="recent-item-title">{issue.title}</div>
                  <div className="recent-item-sub">
                    <span className="issue-id-mono">#{issue._id.slice(-6)}</span>
                    {' · '}
                    Created {formatRelativeTime(issue.createdAt)}
                  </div>
                </div>
                <div className="recent-item-badges">
                  <PriorityBadge priority={issue.priority} />
                  <StatusBadge status={issue.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

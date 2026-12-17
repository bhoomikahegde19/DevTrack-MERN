import { AlertCircle, Plus, RefreshCw } from 'lucide-react';
import { IssueList } from '../components/IssueList';
import { useIssues } from '../context/IssueContext';

export function IssuesPage({ onCreateClick, onViewIssue, onEditIssue, onDeleteIssue }) {
  const { issues, loading, error, refreshAll } = useIssues();

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">All Issues</h1>
          <p className="page-subtitle">
            {loading
              ? 'Fetching issues from database...'
              : `Showing ${issues.length} ${issues.length === 1 ? 'issue' : 'issues'}`}
          </p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={refreshAll}
            disabled={loading}
          >
            <RefreshCw size={15} className={loading ? 'spin' : ''} />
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

      <IssueList
        onCreateClick={onCreateClick}
        onViewIssue={onViewIssue}
        onEditIssue={onEditIssue}
        onDeleteIssue={onDeleteIssue}
      />
    </div>
  );
}

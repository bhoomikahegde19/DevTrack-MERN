import { useEffect, useState } from 'react';
import { Calendar, Check, Copy, Pencil, Trash2, X } from 'lucide-react';
import { useIssues } from '../context/IssueContext';
import { formatDateTime } from '../utils/formatDate';
import { PriorityBadge, StatusBadge } from './Badges';

export function IssueDetailModal({ issue, isOpen, onClose, onEdit, onDeleteRequest }) {
  const { updateIssue } = useIssues();
  const [currentIssue, setCurrentIssue] = useState(issue);
  const [updatingField, setUpdatingField] = useState('');
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    setCurrentIssue(issue);
    setCopiedId(false);
  }, [issue]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !currentIssue) return null;

  const handleQuickChange = async (field, value) => {
    if (currentIssue[field] === value) return;
    setUpdatingField(field);
    try {
      const updated = await updateIssue(currentIssue._id, { [field]: value });
      setCurrentIssue(updated);
    } catch {
      // Error toast is already triggered in IssueContext
    } finally {
      setUpdatingField('');
    }
  };

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(currentIssue._id);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // Clipboard API unavailable in non-secure contexts
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={onClose}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="id-copy-row">
            <span>ID: {currentIssue._id}</span>
            <button
              type="button"
              className="btn-icon"
              onClick={handleCopyId}
              title="Copy full MongoDB ID"
              aria-label="Copy issue ID"
            >
              {copiedId ? <Check size={14} color="#34d399" /> : <Copy size={14} />}
            </button>
          </div>
          <button
            type="button"
            className="btn-icon"
            onClick={onClose}
            aria-label="Close issue details"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
            <StatusBadge status={currentIssue.status} />
            <PriorityBadge priority={currentIssue.priority} />
          </div>

          <h2 id="detail-modal-title" style={{ margin: 0, fontSize: '18px', fontWeight: 700 }}>
            {currentIssue.title}
          </h2>

          <div className="detail-description">
            {currentIssue.description ? (
              currentIssue.description
            ) : (
              <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>
                No detailed description provided.
              </span>
            )}
          </div>

          <div className="detail-meta-grid">
            <div>
              <label htmlFor="detail-status-select" className="detail-meta-label" style={{ display: 'block' }}>
                Status
              </label>
              <select
                id="detail-status-select"
                className="form-control"
                value={currentIssue.status}
                disabled={updatingField === 'status'}
                onChange={(e) => handleQuickChange('status', e.target.value)}
              >
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>

            <div>
              <label htmlFor="detail-priority-select" className="detail-meta-label" style={{ display: 'block' }}>
                Priority
              </label>
              <select
                id="detail-priority-select"
                className="form-control"
                value={currentIssue.priority}
                disabled={updatingField === 'priority'}
                onChange={(e) => handleQuickChange('priority', e.target.value)}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div>
              <div className="detail-meta-label">Created</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px' }}>
                <Calendar size={13} color="#64748b" aria-hidden="true" />
                <span>{formatDateTime(currentIssue.createdAt)}</span>
              </div>
            </div>

            <div>
              <div className="detail-meta-label">Last Updated</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px' }}>
                <Calendar size={13} color="#64748b" aria-hidden="true" />
                <span>{formatDateTime(currentIssue.updatedAt)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onDeleteRequest(currentIssue)}
          >
            <Trash2 size={14} />
            <span>Delete</span>
          </button>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Close
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onEdit(currentIssue)}
            >
              <Pencil size={14} />
              <span>Edit Issue</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

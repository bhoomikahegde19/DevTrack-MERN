import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useIssues } from '../context/IssueContext';

const INITIAL_FORM = {
  title: '',
  description: '',
  priority: 'Medium',
  status: 'Open'
};

export function IssueFormModal({ isOpen, initialIssue = null, onClose, onSaved }) {
  const { createIssue, updateIssue } = useIssues();
  const isEditing = Boolean(initialIssue?._id);

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (initialIssue) {
      setFormData({
        title: initialIssue.title || '',
        description: initialIssue.description || '',
        priority: initialIssue.priority || 'Medium',
        status: initialIssue.status || 'Open'
      });
    } else {
      setFormData(INITIAL_FORM);
    }
    setErrors({});
    setSubmitError('');
  }, [isOpen, initialIssue]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const validateForm = () => {
    const nextErrors = {};
    const trimmedTitle = formData.title.trim();

    if (!trimmedTitle) {
      nextErrors.title = 'Issue title is required.';
    } else if (trimmedTitle.length > 120) {
      nextErrors.title = 'Title cannot exceed 120 characters.';
    }

    if (formData.description.trim().length > 2000) {
      nextErrors.description = 'Description cannot exceed 2000 characters.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitError) setSubmitError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    setSubmitError('');
    try {
      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        priority: formData.priority,
        status: formData.status
      };

      const saved = isEditing
        ? await updateIssue(initialIssue._id, payload)
        : await createIssue(payload);

      if (onSaved) onSaved(saved);
      onClose();
    } catch (err) {
      setSubmitError(err.message || 'Failed to save issue.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="issue-form-title"
      onClick={() => !submitting && onClose()}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="issue-form-title" className="modal-title">
            {isEditing ? 'Edit Issue' : 'Create New Issue'}
          </h2>
          <button
            type="button"
            className="btn-icon"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            {submitError && (
              <div className="error-banner" role="alert" style={{ marginBottom: '16px' }}>
                <span>{submitError}</span>
              </div>
            )}

            <div className="form-group">
              <div className="form-label-row">
                <label htmlFor="issue-title-input" className="form-label">
                  Title <span style={{ color: '#f87171' }}>*</span>
                </label>
                <span className="char-count">{formData.title.length}/120</span>
              </div>
              <input
                id="issue-title-input"
                type="text"
                className={`form-control ${errors.title ? 'is-invalid' : ''}`}
                placeholder="e.g., Fix JWT refresh token race condition"
                value={formData.title}
                onChange={(e) => handleChange('title', e.target.value)}
                maxLength={120}
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? 'issue-title-error' : undefined}
                autoFocus
              />
              {errors.title && (
                <div id="issue-title-error" className="form-error">
                  {errors.title}
                </div>
              )}
            </div>

            <div className="form-group">
              <div className="form-label-row">
                <label htmlFor="issue-description-input" className="form-label">
                  Description
                </label>
                <span className="char-count">{formData.description.length}/2000</span>
              </div>
              <textarea
                id="issue-description-input"
                className={`form-control ${errors.description ? 'is-invalid' : ''}`}
                placeholder="Steps to reproduce, expected behavior, and observed stack trace..."
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                maxLength={2000}
                aria-invalid={Boolean(errors.description)}
                aria-describedby={errors.description ? 'issue-desc-error' : undefined}
              />
              {errors.description && (
                <div id="issue-desc-error" className="form-error">
                  {errors.description}
                </div>
              )}
            </div>

            <div className="form-row-2">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <div className="form-label-row">
                  <label htmlFor="issue-priority-select" className="form-label">
                    Priority
                  </label>
                </div>
                <select
                  id="issue-priority-select"
                  className="form-control"
                  value={formData.priority}
                  onChange={(e) => handleChange('priority', e.target.value)}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <div className="form-label-row">
                  <label htmlFor="issue-status-select" className="form-label">
                    Status
                  </label>
                </div>
                <select
                  id="issue-status-select"
                  className="form-control"
                  value={formData.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                >
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting
                ? isEditing
                  ? 'Saving...'
                  : 'Creating...'
                : isEditing
                  ? 'Save Changes'
                  : 'Create Issue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

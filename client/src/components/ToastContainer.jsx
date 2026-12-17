import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { useIssues } from '../context/IssueContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useIssues();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container" aria-live="polite" aria-label="Notifications">
      {toasts.map((toast) => {
        const isError = toast.type === 'error';
        return (
          <div key={toast.id} className={`toast ${isError ? 'error' : 'success'}`} role="status">
            <div className="toast-left">
              {isError ? (
                <AlertCircle size={16} color="#f87171" aria-hidden="true" />
              ) : (
                <CheckCircle2 size={16} color="#34d399" aria-hidden="true" />
              )}
              <span>{toast.message}</span>
            </div>
            <button
              type="button"
              className="btn-icon"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

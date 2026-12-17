import { AlertCircle, ArrowDown, ArrowUp, CheckCircle2, Clock, Minus } from 'lucide-react';

const PRIORITY_CONFIG = {
  High: { className: 'badge-priority-high', Icon: ArrowUp },
  Medium: { className: 'badge-priority-medium', Icon: Minus },
  Low: { className: 'badge-priority-low', Icon: ArrowDown }
};

const STATUS_CONFIG = {
  Open: { className: 'badge-status-open', Icon: AlertCircle },
  'In Progress': { className: 'badge-status-progress', Icon: Clock },
  Resolved: { className: 'badge-status-resolved', Icon: CheckCircle2 }
};

export function PriorityBadge({ priority }) {
  const cfg = PRIORITY_CONFIG[priority] || PRIORITY_CONFIG.Medium;
  const { Icon } = cfg;
  return (
    <span className={`badge ${cfg.className}`}>
      <Icon size={12} aria-hidden="true" />
      <span>{priority}</span>
    </span>
  );
}

export function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.Open;
  const { Icon } = cfg;
  return (
    <span className={`badge ${cfg.className}`}>
      <Icon size={12} aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}

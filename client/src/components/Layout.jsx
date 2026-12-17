import { useState } from 'react';
import { Bug, LayoutDashboard, ListChecks, Menu, Plus, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useIssues } from '../context/IssueContext';

export function Layout({ children, onOpenCreate }) {
  const { stats, health } = useIssues();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isOnline = health.status === 'ok';
  const healthClass = health.status === 'checking' ? 'checking' : isOnline ? 'online' : 'offline';
  const healthText =
    health.status === 'checking'
      ? 'Checking API...'
      : isOnline
        ? 'API & MongoDB Online'
        : 'Server / DB Disconnected';

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={closeSidebar}
        aria-hidden="true"
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Primary navigation">
        <div>
          <div className="sidebar-brand">
            <div className="brand-icon" aria-hidden="true">
              <Bug size={18} />
            </div>
            <div className="brand-text">
              <span className="brand-name">DevTrack</span>
              <span className="brand-sub">Bug & Issue Tracker</span>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary sidebar-cta"
            onClick={() => {
              closeSidebar();
              onOpenCreate();
            }}
          >
            <Plus size={16} />
            <span>Create Issue</span>
          </button>

          <div className="nav-section-label">Workspace</div>
          <nav className="sidebar-nav">
            <NavLink
              to="/"
              end
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={closeSidebar}
            >
              <span className="nav-link-inner">
                <LayoutDashboard size={16} aria-hidden="true" />
                <span>Dashboard</span>
              </span>
            </NavLink>

            <NavLink
              to="/issues"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={closeSidebar}
            >
              <span className="nav-link-inner">
                <ListChecks size={16} aria-hidden="true" />
                <span>All Issues</span>
              </span>
              <span className="nav-count">{stats.total}</span>
            </NavLink>
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="health-pill" title={`Database: ${health.database}`}>
            <span className={`health-dot ${healthClass}`} aria-hidden="true" />
            <span>{healthText}</span>
          </div>
        </div>
      </aside>

      <div className="main-wrapper">
        <header className="mobile-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              type="button"
              className="btn-icon"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label={sidebarOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <span style={{ fontWeight: 700, fontSize: '15px' }}>DevTrack</span>
          </div>
          <button type="button" className="btn btn-primary" onClick={onOpenCreate}>
            <Plus size={15} />
            <span>New</span>
          </button>
        </header>

        <main className="main-content">{children}</main>
      </div>
    </div>
  );
}

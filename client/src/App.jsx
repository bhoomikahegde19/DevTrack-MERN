import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ConfirmDialog } from './components/ConfirmDialog';
import { IssueDetailModal } from './components/IssueDetailModal';
import { IssueFormModal } from './components/IssueFormModal';
import { Layout } from './components/Layout';
import { ToastContainer } from './components/ToastContainer';
import { IssueProvider, useIssues } from './context/IssueContext';
import { DashboardPage } from './pages/DashboardPage';
import { IssuesPage } from './pages/IssuesPage';

function DevTrackWorkspace() {
  const { deleteIssue } = useIssues();

  const [formModalState, setFormModalState] = useState({ open: false, issue: null });
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const openCreateModal = () => setFormModalState({ open: true, issue: null });
  const openEditModal = (issue) => {
    setSelectedIssue(null);
    setFormModalState({ open: true, issue });
  };
  const closeFormModal = () => setFormModalState({ open: false, issue: null });

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteIssue(deleteTarget._id);
      if (selectedIssue?._id === deleteTarget._id) {
        setSelectedIssue(null);
      }
      setDeleteTarget(null);
    } catch {
      // Error toast is already displayed by IssueContext
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Layout onOpenCreate={openCreateModal}>
      <Routes>
        <Route
          path="/"
          element={
            <DashboardPage
              onCreateClick={openCreateModal}
              onViewIssue={(issue) => setSelectedIssue(issue)}
            />
          }
        />
        <Route
          path="/issues"
          element={
            <IssuesPage
              onCreateClick={openCreateModal}
              onViewIssue={(issue) => setSelectedIssue(issue)}
              onEditIssue={openEditModal}
              onDeleteIssue={(issue) => setDeleteTarget(issue)}
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <IssueFormModal
        isOpen={formModalState.open}
        initialIssue={formModalState.issue}
        onClose={closeFormModal}
      />

      <IssueDetailModal
        isOpen={Boolean(selectedIssue)}
        issue={selectedIssue}
        onClose={() => setSelectedIssue(null)}
        onEdit={openEditModal}
        onDeleteRequest={(issue) => setDeleteTarget(issue)}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Issue"
        message={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.title}"? This action cannot be undone.`
            : ''
        }
        isSubmitting={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ToastContainer />
    </Layout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <IssueProvider>
        <DevTrackWorkspace />
      </IssueProvider>
    </BrowserRouter>
  );
}

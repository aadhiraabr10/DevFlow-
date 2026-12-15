import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AppHeader from '../components/AppHeader';
import TextInput from '../components/TextInput';
import SelectInput from '../components/SelectInput';
import Button from '../components/Button';
import IssueStatusBadge from '../components/IssueStatusBadge';
import IssuePriorityBadge from '../components/IssuePriorityBadge';
import IssueComments from '../components/IssueComments';
import { getProjects } from '../services/projectService';
import {
  deleteIssue,
  getIssues,
  updateIssue,
} from '../services/issueService';
import { formatDate, getApiErrorMessage } from '../utils/projectUtils';
import {
  ISSUE_PRIORITIES,
  ISSUE_STATUSES,
  getIssueProjectId,
  getIssueProjectName,
  getProjectAssignableMembers,
  getUserDisplayName,
  validateIssueForm,
} from '../utils/issueUtils';
import styles from './IssueDetailsPage.module.css';

export default function IssueDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [issue, setIssue] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('To Do');
  const [priority, setPriority] = useState('Medium');
  const [assignedTo, setAssignedTo] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const issueProjectId = getIssueProjectId(issue);

  const issueProject = useMemo(
    () => projects.find((project) => project._id === issueProjectId) || null,
    [projects, issueProjectId]
  );

  const assignableMembers = useMemo(
    () => getProjectAssignableMembers(issueProject),
    [issueProject]
  );

  const canManageIssue = Boolean(issueProjectId);

  const loadIssue = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [issuesResponse, projectsResponse] = await Promise.all([
        getIssues(),
        getProjects(),
      ]);

      const fetchedProjects = projectsResponse.projects || [];
      setProjects(fetchedProjects);

      const found = (issuesResponse.issues || []).find(
        (item) => item._id === id
      );

      if (!found) {
        setError('Issue not found or you no longer have access to it.');
        setIssue(null);
        return;
      }

      setIssue(found);
      setTitle(found.title || '');
      setDescription(found.description || '');
      setStatus(found.status || 'To Do');
      setPriority(found.priority || 'Medium');
      setAssignedTo(
        found.assignedTo
          ? typeof found.assignedTo === 'object'
            ? found.assignedTo._id || ''
            : found.assignedTo
          : ''
      );
    } catch (fetchError) {
      setError(
        getApiErrorMessage(
          fetchError,
          'Unable to load this issue. Please check that the server is running and try again.'
        )
      );
      setIssue(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadIssue();
  }, [loadIssue]);

  const handleUpdateSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    setFormSuccess('');

    const validationErrors = validateIssueForm(
      { title, priority, status },
      { requireProject: false }
    );
    setFormErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setSaving(true);
    try {
      const response = await updateIssue(issue._id, {
        title: title.trim(),
        description: description.trim(),
        status,
        priority,
        assignedTo: assignedTo || null,
      });

      if (response.issue) {
        const updatedIssue = {
          ...response.issue,
          project:
            typeof response.issue.project === 'object'
              ? response.issue.project
              : issue.project,
          assignedTo:
            typeof response.issue.assignedTo === 'object'
              ? response.issue.assignedTo
              : issue.assignedTo,
          createdBy:
            typeof response.issue.createdBy === 'object'
              ? response.issue.createdBy
              : issue.createdBy,
        };

        setIssue(updatedIssue);
        setTitle(updatedIssue.title || '');
        setDescription(updatedIssue.description || '');
        setStatus(updatedIssue.status || 'To Do');
        setPriority(updatedIssue.priority || 'Medium');
        setAssignedTo(
          updatedIssue.assignedTo
            ? typeof updatedIssue.assignedTo === 'object'
              ? updatedIssue.assignedTo._id || ''
              : updatedIssue.assignedTo
            : ''
        );
      }

      setFormSuccess(response.message || 'Issue updated successfully.');
    } catch (updateError) {
      setFormError(
        getApiErrorMessage(
          updateError,
          'Unable to update the issue. Please try again.'
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleteError('');
    setDeleting(true);

    try {
      await deleteIssue(issue._id);
      navigate('/issues', {
        replace: true,
        state: { message: 'Issue deleted successfully.' },
      });
    } catch (deleteFetchError) {
      setDeleteError(
        getApiErrorMessage(
          deleteFetchError,
          'Unable to delete the issue. Please try again.'
        )
      );
      setDeleting(false);
    }
  };

  return (
    <div className={styles.page}>
      <AppHeader />

      <main className={styles.main}>
        <Link to="/issues" className={styles.backLink}>
          ← Back to issues
        </Link>

        {loading ? (
          <div className={styles.loadingState} role="status" aria-live="polite">
            <div className={styles.spinner} aria-hidden="true" />
            <p className={styles.loadingText}>Loading issue…</p>
          </div>
        ) : error || !issue ? (
          <div className={styles.errorState} role="alert">
            <p className={styles.errorTitle}>Couldn&apos;t load this issue</p>
            <p className={styles.errorText}>{error || 'Issue not found.'}</p>
            <button
              type="button"
              onClick={loadIssue}
              className={styles.retryButton}
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            <section className={styles.headerSection}>
              <div className={styles.headerMain}>
                <h1 className={styles.issueTitle}>{issue.title}</h1>
                <div className={styles.headerBadges}>
                  <IssueStatusBadge status={issue.status} />
                  <IssuePriorityBadge priority={issue.priority} />
                </div>
              </div>

              <dl className={styles.metaGrid}>
                <div>
                  <dt>Project</dt>
                  <dd>
                    {issueProjectId ? (
                      <Link
                        to={`/projects/${issueProjectId}`}
                        className={styles.metaLink}
                      >
                        {getIssueProjectName(issue)}
                      </Link>
                    ) : (
                      getIssueProjectName(issue)
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd>{issue.status}</dd>
                </div>
                <div>
                  <dt>Priority</dt>
                  <dd>{issue.priority}</dd>
                </div>
                <div>
                  <dt>Assigned to</dt>
                  <dd>
                    {issue.assignedTo
                      ? getUserDisplayName(issue.assignedTo)
                      : 'Unassigned'}
                  </dd>
                </div>
                <div>
                  <dt>Created by</dt>
                  <dd>{getUserDisplayName(issue.createdBy, '—')}</dd>
                </div>
                <div>
                  <dt>Created</dt>
                  <dd>{formatDate(issue.createdAt, '—')}</dd>
                </div>
                <div>
                  <dt>Updated</dt>
                  <dd>{formatDate(issue.updatedAt, '—')}</dd>
                </div>
              </dl>

              {issue.description && (
                <p className={styles.description}>{issue.description}</p>
              )}
            </section>

            <IssueComments
              issueId={issue._id}
              canComment={canManageIssue}
            />

            {canManageIssue ? (
              <>
                <section className={styles.panel} aria-label="Edit issue">
                  <h2 className={styles.panelTitle}>Edit issue</h2>

                  {formError && (
                    <div className={styles.errorBanner} role="alert">
                      {formError}
                    </div>
                  )}
                  {formSuccess && (
                    <div className={styles.successBanner} role="status">
                      {formSuccess}
                    </div>
                  )}

                  <form onSubmit={handleUpdateSubmit} noValidate>
                    <TextInput
                      label="Issue title"
                      name="editIssueTitle"
                      type="text"
                      placeholder="Issue title"
                      value={title}
                      onChange={(event) => setTitle(event.target.value)}
                      error={formErrors.title}
                      autoComplete="off"
                      disabled={saving}
                    />

                    <TextInput
                      label="Description"
                      name="editIssueDescription"
                      placeholder="Describe the issue..."
                      value={description}
                      onChange={(event) => setDescription(event.target.value)}
                      disabled={saving}
                      multiline
                      rows={4}
                    />

                    <div className={styles.formRow}>
                      <SelectInput
                        label="Status"
                        name="editIssueStatus"
                        value={status}
                        onChange={(event) => setStatus(event.target.value)}
                        error={formErrors.status}
                        options={ISSUE_STATUSES.map((value) => ({
                          value,
                          label: value,
                        }))}
                        disabled={saving}
                      />

                      <SelectInput
                        label="Priority"
                        name="editIssuePriority"
                        value={priority}
                        onChange={(event) => setPriority(event.target.value)}
                        error={formErrors.priority}
                        options={ISSUE_PRIORITIES.map((value) => ({
                          value,
                          label: value,
                        }))}
                        disabled={saving}
                      />
                    </div>

                    <SelectInput
                      label="Assign to"
                      name="editIssueAssignedTo"
                      value={assignedTo}
                      onChange={(event) => setAssignedTo(event.target.value)}
                      placeholder="Unassigned"
                      options={assignableMembers}
                      disabled={saving}
                    />

                    {assignableMembers.length === 0 && (
                      <p className={styles.helpText}>
                        No project members are available to assign yet.
                      </p>
                    )}

                    <Button type="submit" loading={saving}>
                      Save changes
                    </Button>
                  </form>
                </section>

                <section className={styles.dangerPanel} aria-label="Delete issue">
                  <h2 className={styles.panelTitle}>Delete issue</h2>
                  <p className={styles.dangerText}>
                    Deleting this issue is permanent. This action cannot be
                    undone.
                  </p>

                  {deleteError && (
                    <div className={styles.errorBanner} role="alert">
                      {deleteError}
                    </div>
                  )}

                  {showDeleteConfirm ? (
                    <div className={styles.confirmActions}>
                      <button
                        type="button"
                        onClick={handleDelete}
                        disabled={deleting}
                        className={styles.deleteButton}
                      >
                        {deleting ? 'Deleting…' : 'Yes, delete issue'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowDeleteConfirm(false)}
                        disabled={deleting}
                        className={styles.cancelButton}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowDeleteConfirm(true)}
                      className={styles.deleteButton}
                    >
                      Delete issue
                    </button>
                  )}
                </section>
              </>
            ) : (
              <div className={styles.infoBanner} role="status">
                This issue belongs to a project you no longer have access to,
                so it cannot be edited or deleted.
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

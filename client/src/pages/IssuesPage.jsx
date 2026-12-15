import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AppHeader from '../components/AppHeader';
import TextInput from '../components/TextInput';
import SelectInput from '../components/SelectInput';
import Button from '../components/Button';
import IssueStatusBadge from '../components/IssueStatusBadge';
import IssuePriorityBadge from '../components/IssuePriorityBadge';
import { getProjects } from '../services/projectService';
import {
  createIssue,
  getIssues,
} from '../services/issueService';
import { formatDate, getApiErrorMessage } from '../utils/projectUtils';
import {
  ISSUE_PRIORITIES,
  ISSUE_STATUSES,
  getIssueProjectName,
  getProjectAssignableMembers,
  getUserDisplayName,
  validateIssueForm,
} from '../utils/issueUtils';
import styles from './IssuesPage.module.css';

export default function IssuesPage() {
  const [searchParams] = useSearchParams();

  const [projects, setProjects] = useState([]);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filterProject, setFilterProject] = useState(
    searchParams.get('project') || ''
  );
  const [filterStatus, setFilterStatus] = useState(
    searchParams.get('status') || ''
  );
  const [filterPriority, setFilterPriority] = useState(
    searchParams.get('priority') || ''
  );

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState(searchParams.get('project') || '');
  const [priority, setPriority] = useState('Medium');
  const [assignedTo, setAssignedTo] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [creating, setCreating] = useState(false);

  const selectedProject = useMemo(
    () => projects.find((project) => project._id === projectId) || null,
    [projects, projectId]
  );

  const assignableMembers = useMemo(
    () => getProjectAssignableMembers(selectedProject),
    [selectedProject]
  );

  const selectedProjectForFilter = useMemo(
    () => projects.find((project) => project._id === filterProject) || null,
    [projects, filterProject]
  );

  const loadProjects = useCallback(async () => {
    try {
      const response = await getProjects();
      const fetchedProjects = response.projects || [];
      setProjects(fetchedProjects);

      setProjectId((current) => {
        if (current && fetchedProjects.some((project) => project._id === current)) {
          return current;
        }

        const requestedProject = searchParams.get('project');
        if (
          requestedProject &&
          fetchedProjects.some((project) => project._id === requestedProject)
        ) {
          return requestedProject;
        }

        return fetchedProjects[0]?._id || '';
      });
    } catch {
      // Project loading is handled by the main load error state below.
      // Keep projects empty so the form shows a helpful empty message.
      setProjects([]);
    }
  }, [searchParams]);

  const loadIssues = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await getIssues({
        project: filterProject || undefined,
        status: filterStatus || undefined,
        priority: filterPriority || undefined,
      });

      setIssues(response.issues || []);
    } catch (fetchError) {
      setError(
        getApiErrorMessage(
          fetchError,
          'Unable to load issues. Please check that the server is running and try again.'
        )
      );
    } finally {
      setLoading(false);
    }
  }, [filterProject, filterStatus, filterPriority]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  useEffect(() => {
    loadIssues();
  }, [loadIssues]);

  const handleProjectChange = (event) => {
    const nextProjectId = event.target.value;
    setProjectId(nextProjectId);
    setAssignedTo('');
    setFormErrors((current) => ({ ...current, project: undefined }));
  };

  const handleCreateSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    setFormSuccess('');

    const validationErrors = validateIssueForm({
      title,
      project: projectId,
      priority,
    });
    setFormErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setCreating(true);
    try {
      const response = await createIssue({
        title: title.trim(),
        description: description.trim(),
        project: projectId,
        priority,
        assignedTo: assignedTo || undefined,
      });

      setFormSuccess(response.message || 'Issue created successfully.');
      setTitle('');
      setDescription('');
      setPriority('Medium');
      setAssignedTo('');
      setFormErrors({});

      await loadIssues();
    } catch (createError) {
      setFormError(
        getApiErrorMessage(
          createError,
          'Unable to create the issue. Please try again.'
        )
      );
    } finally {
      setCreating(false);
    }
  };

  const clearFilters = () => {
    setFilterProject('');
    setFilterStatus('');
    setFilterPriority('');
  };

  const hasActiveFilters = Boolean(
    filterProject || filterStatus || filterPriority
  );

  return (
    <div className={styles.page}>
      <AppHeader />

      <main className={styles.main}>
        <section className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>Issues</h1>
          <p className={styles.pageSubtitle}>
            Issues across the projects you own or belong to.
          </p>
        </section>

        <div className={styles.layout}>
          <section className={styles.panel} aria-label="Create issue">
            <h2 className={styles.panelTitle}>Create issue</h2>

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

            {projects.length === 0 && !loading ? (
              <div className={styles.emptyState}>
                <p className={styles.emptyTitle}>No projects available</p>
                <p className={styles.emptyText}>
                  Create a project first, then you can add issues to it.
                </p>
                <Link to="/projects" className={styles.inlineLink}>
                  Go to Projects
                </Link>
              </div>
            ) : (
              <form onSubmit={handleCreateSubmit} noValidate>
                <TextInput
                  label="Issue title"
                  name="issueTitle"
                  type="text"
                  placeholder="e.g. Fix login validation"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  error={formErrors.title}
                  autoComplete="off"
                  disabled={creating}
                />

                <TextInput
                  label="Description"
                  name="issueDescription"
                  placeholder="Describe the issue..."
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  disabled={creating}
                  multiline
                  rows={4}
                />

                <SelectInput
                  label="Project"
                  name="issueProject"
                  value={projectId}
                  onChange={handleProjectChange}
                  error={formErrors.project}
                  placeholder="Select a project"
                  options={projects.map((project) => ({
                    value: project._id,
                    label: project.name,
                  }))}
                  disabled={creating || projects.length === 0}
                />

                <div className={styles.formRow}>
                  <SelectInput
                    label="Priority"
                    name="issuePriority"
                    value={priority}
                    onChange={(event) => setPriority(event.target.value)}
                    error={formErrors.priority}
                    options={ISSUE_PRIORITIES.map((value) => ({
                      value,
                      label: value,
                    }))}
                    disabled={creating}
                  />

                  <SelectInput
                    label="Assign to"
                    name="issueAssignedTo"
                    value={assignedTo}
                    onChange={(event) => setAssignedTo(event.target.value)}
                    placeholder="Unassigned"
                    options={assignableMembers}
                    disabled={creating || !projectId}
                  />
                </div>

                {projectId && assignableMembers.length === 0 && (
                  <p className={styles.helpText}>
                    No project members are available to assign yet.
                  </p>
                )}

                <Button type="submit" loading={creating}>
                  Create issue
                </Button>
              </form>
            )}
          </section>

          <section className={styles.panel} aria-label="Issues list">
            <div className={styles.panelHeader}>
              <h2 className={styles.panelTitle}>Issues</h2>
              {!loading && !error && (
                <span className={styles.countChip}>{issues.length}</span>
              )}
            </div>

            <div className={styles.filters} aria-label="Issue filters">
              <SelectInput
                label="Project"
                name="filterProject"
                value={filterProject}
                onChange={(event) => setFilterProject(event.target.value)}
                placeholder="All projects"
                options={projects.map((project) => ({
                  value: project._id,
                  label: project.name,
                }))}
              />

              <SelectInput
                label="Status"
                name="filterStatus"
                value={filterStatus}
                onChange={(event) => setFilterStatus(event.target.value)}
                placeholder="All statuses"
                options={ISSUE_STATUSES.map((value) => ({
                  value,
                  label: value,
                }))}
              />

              <SelectInput
                label="Priority"
                name="filterPriority"
                value={filterPriority}
                onChange={(event) => setFilterPriority(event.target.value)}
                placeholder="All priorities"
                options={ISSUE_PRIORITIES.map((value) => ({
                  value,
                  label: value,
                }))}
              />
            </div>

            {selectedProjectForFilter && (
              <p className={styles.filterSummary}>
                Showing issues for{' '}
                <strong>{selectedProjectForFilter.name}</strong>
                {hasActiveFilters && (
                  <>
                    {' '}
                    ·{' '}
                    <button
                      type="button"
                      onClick={clearFilters}
                      className={styles.clearButton}
                    >
                      Clear filters
                    </button>
                  </>
                )}
              </p>
            )}

            {loading ? (
              <div className={styles.loadingState} role="status" aria-live="polite">
                <div className={styles.spinner} aria-hidden="true" />
                <p className={styles.loadingText}>Loading issues…</p>
              </div>
            ) : error ? (
              <div className={styles.errorState} role="alert">
                <p className={styles.errorTitle}>Couldn&apos;t load issues</p>
                <p className={styles.errorText}>{error}</p>
                <button
                  type="button"
                  onClick={loadIssues}
                  className={styles.retryButton}
                >
                  Retry
                </button>
              </div>
            ) : issues.length === 0 ? (
              <div className={styles.emptyState}>
                <p className={styles.emptyTitle}>
                  {hasActiveFilters ? 'No matching issues' : 'No issues yet'}
                </p>
                <p className={styles.emptyText}>
                  {hasActiveFilters
                    ? 'Try adjusting your filters, or create a new issue with the form.'
                    : 'Issues you create will appear here.'}
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className={styles.retryButton}
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              <ul className={styles.issueList}>
                {issues.map((issue) => (
                  <li key={issue._id}>
                    <Link
                      to={`/issues/${issue._id}`}
                      className={styles.issueCard}
                    >
                      <div className={styles.issueCardMain}>
                        <span className={styles.issueTitle}>{issue.title}</span>
                        <span className={styles.issueMeta}>
                          {getIssueProjectName(issue)} · Created{' '}
                          {formatDate(issue.createdAt, '—')} by{' '}
                          {getUserDisplayName(issue.createdBy, '—')}
                        </span>
                        {issue.description && (
                          <span className={styles.issueDescription}>
                            {issue.description}
                          </span>
                        )}
                        <span className={styles.issueMeta}>
                          Assigned to:{' '}
                          {issue.assignedTo
                            ? getUserDisplayName(issue.assignedTo)
                            : 'Unassigned'}
                        </span>
                      </div>

                      <div className={styles.issueBadges}>
                        <IssueStatusBadge status={issue.status} />
                        <IssuePriorityBadge priority={issue.priority} />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

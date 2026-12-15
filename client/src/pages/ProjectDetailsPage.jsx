import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppHeader from '../components/AppHeader';
import TextInput from '../components/TextInput';
import SelectInput from '../components/SelectInput';
import Button from '../components/Button';
import ProjectStatusBadge from '../components/ProjectStatusBadge';
import ActivityFeed from '../components/ActivityFeed';
import {
  deleteProject,
  getProjects,
  updateProject,
} from '../services/projectService';
import { getProjectActivities } from '../services/activityService';
import {
  PROJECT_STATUSES,
  formatDate,
  getApiErrorMessage,
  isProjectOwner,
  toDateInputValue,
} from '../utils/projectUtils';
import styles from './ProjectDetailsPage.module.css';

export default function ProjectDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('Planning');
  const [deadline, setDeadline] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const [activities, setActivities] = useState([]);
  const [activitiesLoading, setActivitiesLoading] = useState(true);
  const [activitiesError, setActivitiesError] = useState('');

  const isOwner = isProjectOwner(project, user?._id);

  const loadProject = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await getProjects();
      const found = (response.projects || []).find(
        (item) => item._id === id
      );

      if (!found) {
        setError('Project not found or you no longer have access to it.');
        setProject(null);
        return;
      }

      setProject(found);
      setName(found.name || '');
      setDescription(found.description || '');
      setStatus(found.status || 'Planning');
      setDeadline(toDateInputValue(found.deadline));
    } catch (fetchError) {
      setError(
        getApiErrorMessage(
          fetchError,
          'Unable to load this project. Please check that the server is running and try again.'
        )
      );
      setProject(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  const loadActivities = useCallback(async () => {
    setActivitiesLoading(true);
    setActivitiesError('');

    try {
      const response = await getProjectActivities(id);
      setActivities(response.activities || []);
    } catch (fetchError) {
      setActivitiesError(
        getApiErrorMessage(
          fetchError,
          'Unable to load project activity. Please try again.'
        )
      );
    } finally {
      setActivitiesLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadActivities();
  }, [loadActivities]);

  const handleUpdateSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    setFormSuccess('');

    const validationErrors = {};
    if (!name.trim()) {
      validationErrors.name = 'Project name cannot be empty';
    }
    setFormErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setSaving(true);
    try {
      const response = await updateProject(project._id, {
        name: name.trim(),
        description: description.trim(),
        status,
        deadline: deadline || null,
      });

      if (response.project) {
        setProject(response.project);
        setName(response.project.name || '');
        setDescription(response.project.description || '');
        setStatus(response.project.status || 'Planning');
        setDeadline(toDateInputValue(response.project.deadline));
      }

      setFormSuccess(response.message || 'Project updated successfully.');
    } catch (updateError) {
      setFormError(
        getApiErrorMessage(
          updateError,
          'Unable to update the project. Please try again.'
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
      await deleteProject(project._id);
      navigate('/projects', {
        replace: true,
        state: { message: 'Project deleted successfully.' },
      });
    } catch (deleteFetchError) {
      setDeleteError(
        getApiErrorMessage(
          deleteFetchError,
          'Unable to delete the project. Please try again.'
        )
      );
      setDeleting(false);
    }
  };

  return (
    <div className={styles.page}>
      <AppHeader />

      <main className={styles.main}>
        <Link to="/projects" className={styles.backLink}>
          ← Back to projects
        </Link>

        {loading ? (
          <div className={styles.loadingState} role="status" aria-live="polite">
            <div className={styles.spinner} aria-hidden="true" />
            <p className={styles.loadingText}>Loading project…</p>
          </div>
        ) : error || !project ? (
          <div className={styles.errorState} role="alert">
            <p className={styles.errorTitle}>Couldn&apos;t load this project</p>
            <p className={styles.errorText}>
              {error || 'Project not found.'}
            </p>
            <button
              type="button"
              onClick={loadProject}
              className={styles.retryButton}
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            <section className={styles.headerSection}>
              <div className={styles.headerMain}>
                <h1 className={styles.projectTitle}>{project.name}</h1>
                <ProjectStatusBadge status={project.status} />
              </div>

              <dl className={styles.metaGrid}>
                <div>
                  <dt>Owner</dt>
                  <dd>{project.owner?.name || '—'}</dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd>{project.status}</dd>
                </div>
                <div>
                  <dt>Deadline</dt>
                  <dd>{formatDate(project.deadline)}</dd>
                </div>
                <div>
                  <dt>Created</dt>
                  <dd>{formatDate(project.createdAt, '—')}</dd>
                </div>
              </dl>

              {project.description && (
                <p className={styles.description}>{project.description}</p>
              )}

              <p className={styles.projectIssuesLink}>
                <Link to={`/issues?project=${project._id}`}>
                  View issues for this project →
                </Link>
              </p>

              {project.members?.length > 0 && (
                <div className={styles.members}>
                  <p className={styles.membersLabel}>Members</p>
                  <ul className={styles.memberList}>
                    {project.members.map((member) => (
                      <li key={member._id} className={styles.memberChip}>
                        {member.name}
                        {member._id === project.owner?._id ? ' (owner)' : ''}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            <section className={styles.panel} aria-label="Recent project activity">
              <h2 className={styles.panelTitle}>Recent activity</h2>
              <ActivityFeed
                activities={activities}
                loading={activitiesLoading}
                error={activitiesError}
                onRetry={loadActivities}
                emptyTitle="No activity yet"
                emptyText="Project and issue activity will appear here once it is recorded."
              />
            </section>

            {isOwner ? (
              <>
                <section className={styles.panel} aria-label="Edit project">
                  <h2 className={styles.panelTitle}>Edit project</h2>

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
                      label="Project name"
                      name="editProjectName"
                      type="text"
                      placeholder="Project name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      error={formErrors.name}
                      autoComplete="off"
                      disabled={saving}
                    />

                    <TextInput
                      label="Description"
                      name="editProjectDescription"
                      placeholder="What is this project about?"
                      value={description}
                      onChange={(event) => setDescription(event.target.value)}
                      disabled={saving}
                      multiline
                      rows={4}
                    />

                    <div className={styles.formRow}>
                      <SelectInput
                        label="Status"
                        name="editProjectStatus"
                        value={status}
                        onChange={(event) => setStatus(event.target.value)}
                        options={PROJECT_STATUSES.map((value) => ({
                          value,
                          label: value,
                        }))}
                        disabled={saving}
                      />

                      <TextInput
                        label="Deadline"
                        name="editProjectDeadline"
                        type="date"
                        value={deadline}
                        onChange={(event) => setDeadline(event.target.value)}
                        disabled={saving}
                      />
                    </div>

                    <Button type="submit" loading={saving}>
                      Save changes
                    </Button>
                  </form>
                </section>

                <section className={styles.dangerPanel} aria-label="Delete project">
                  <h2 className={styles.panelTitle}>Delete project</h2>
                  <p className={styles.dangerText}>
                    Deleting this project is permanent. This action cannot be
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
                        {deleting ? 'Deleting…' : 'Yes, delete project'}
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
                      Delete project
                    </button>
                  )}
                </section>
              </>
            ) : (
              <div className={styles.infoBanner} role="status">
                You are a project member. Only the project owner ({project.owner?.name || 'the owner'}) can edit or delete this project.
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

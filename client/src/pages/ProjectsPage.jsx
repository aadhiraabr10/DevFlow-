import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppHeader from '../components/AppHeader';
import TextInput from '../components/TextInput';
import Button from '../components/Button';
import ProjectStatusBadge from '../components/ProjectStatusBadge';
import { createProject, getProjects } from '../services/projectService';
import {
  formatDate,
  getApiErrorMessage,
  isProjectOwner,
} from '../utils/projectUtils';
import styles from './ProjectsPage.module.css';

function validateProjectForm(values) {
  const errors = {};

  if (!values.name.trim()) {
    errors.name = 'Project name is required';
  }

  return errors;
}

export default function ProjectsPage() {
  const { user } = useAuth();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [creating, setCreating] = useState(false);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await getProjects();
      setProjects(response.projects || []);
    } catch (fetchError) {
      setError(
        getApiErrorMessage(
          fetchError,
          'Unable to load projects. Please check that the server is running and try again.'
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const handleCreateSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    setFormSuccess('');

    const validationErrors = validateProjectForm({ name });
    setFormErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setCreating(true);
    try {
      const response = await createProject({
        name: name.trim(),
        description: description.trim(),
        deadline: deadline || undefined,
      });

      if (response.project) {
        setProjects((current) => [response.project, ...current]);
      } else {
        await loadProjects();
      }

      setFormSuccess(response.message || 'Project created successfully.');
      setName('');
      setDescription('');
      setDeadline('');
      setFormErrors({});
    } catch (createError) {
      setFormError(
        getApiErrorMessage(
          createError,
          'Unable to create the project. Please try again.'
        )
      );
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className={styles.page}>
      <AppHeader />

      <main className={styles.main}>
        <section className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>Projects</h1>
          <p className={styles.pageSubtitle}>
            Projects you own or belong to, most recent first.
          </p>
        </section>

        <div className={styles.layout}>
          <section className={styles.panel} aria-label="Create project">
            <h2 className={styles.panelTitle}>Create project</h2>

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

            <form onSubmit={handleCreateSubmit} noValidate>
              <TextInput
                label="Project name"
                name="projectName"
                type="text"
                placeholder="e.g. DevFlow mobile app"
                value={name}
                onChange={(event) => setName(event.target.value)}
                error={formErrors.name}
                autoComplete="off"
                disabled={creating}
              />

              <TextInput
                label="Description"
                name="projectDescription"
                placeholder="What is this project about?"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                disabled={creating}
                multiline
                rows={4}
              />

              <TextInput
                label="Deadline (optional)"
                name="projectDeadline"
                type="date"
                value={deadline}
                onChange={(event) => setDeadline(event.target.value)}
                disabled={creating}
              />

              <Button type="submit" loading={creating}>
                Create project
              </Button>
            </form>
          </section>

          <section className={styles.panel} aria-label="Your projects">
            <div className={styles.panelHeader}>
              <h2 className={styles.panelTitle}>Your projects</h2>
              {!loading && !error && (
                <span className={styles.countChip}>{projects.length}</span>
              )}
            </div>

            {loading ? (
              <div className={styles.loadingState} role="status" aria-live="polite">
                <div className={styles.spinner} aria-hidden="true" />
                <p className={styles.loadingText}>Loading projects…</p>
              </div>
            ) : error ? (
              <div className={styles.errorState} role="alert">
                <p className={styles.errorTitle}>Couldn&apos;t load projects</p>
                <p className={styles.errorText}>{error}</p>
                <button
                  type="button"
                  onClick={loadProjects}
                  className={styles.retryButton}
                >
                  Retry
                </button>
              </div>
            ) : projects.length === 0 ? (
              <div className={styles.emptyState}>
                <p className={styles.emptyTitle}>No projects yet</p>
                <p className={styles.emptyText}>
                  You haven&apos;t created any projects. Use the form to create
                  your first project.
                </p>
              </div>
            ) : (
              <ul className={styles.projectList}>
                {projects.map((project) => (
                  <li key={project._id}>
                    <Link
                      to={`/projects/${project._id}`}
                      className={styles.projectCard}
                    >
                      <div className={styles.projectCardMain}>
                        <span className={styles.projectName}>{project.name}</span>
                        <span className={styles.projectMeta}>
                          {isProjectOwner(project, user?._id)
                            ? 'Owner: You'
                            : `Owner: ${project.owner?.name || '—'}`}
                          {' · '}
                          {formatDate(project.deadline)}
                        </span>
                        {project.description && (
                          <span className={styles.projectDescription}>
                            {project.description}
                          </span>
                        )}
                      </div>
                      <ProjectStatusBadge status={project.status} />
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

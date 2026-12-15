import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppHeader from '../components/AppHeader';
import ProjectStatusBadge from '../components/ProjectStatusBadge';
import ActivityFeed from '../components/ActivityFeed';
import { getProjects } from '../services/projectService';
import { getIssues } from '../services/issueService';
import { getRecentActivitiesForProjects } from '../services/activityService';
import styles from './DashboardPage.module.css';

export default function DashboardPage() {
  const { user } = useAuth();

  const [projects, setProjects] = useState([]);
  const [issues, setIssues] = useState([]);
  const [activities, setActivities] = useState([]);
  const [activitiesLoading, setActivitiesLoading] = useState(true);
  const [activitiesError, setActivitiesError] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [projectsResponse, issuesResponse] = await Promise.all([
        getProjects(),
        getIssues(),
      ]);

      const fetchedProjects = projectsResponse.projects || [];
      setProjects(fetchedProjects);
      setIssues(issuesResponse.issues || []);

      setActivitiesLoading(true);
      setActivitiesError('');
      try {
        const recentActivities = await getRecentActivitiesForProjects(
          fetchedProjects.map((project) => project._id),
          { limit: 8 }
        );
        setActivities(recentActivities);
      } catch {
        setActivities([]);
        setActivitiesError(
          'Unable to load recent activity. Please try again.'
        );
      } finally {
        setActivitiesLoading(false);
      }
    } catch (fetchError) {
      setError(
        fetchError.response?.data?.message ||
          'Unable to load dashboard data. Please check that the server is running and try again.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const totalProjects = projects.length;
  const totalIssues = issues.length;
  const openIssues = issues.filter((issue) => issue.status !== 'Done').length;
  const completedIssues = issues.filter(
    (issue) => issue.status === 'Done'
  ).length;

  const summaryCards = [
    {
      id: 'total-projects',
      label: 'Total Projects',
      value: totalProjects,
      hint: 'Projects you own or belong to',
    },
    {
      id: 'total-issues',
      label: 'Total Issues',
      value: totalIssues,
      hint: 'All issues across your projects',
    },
    {
      id: 'open-issues',
      label: 'Open Issues',
      value: openIssues,
      hint: 'Issues not yet completed',
    },
    {
      id: 'completed-issues',
      label: 'Completed Issues',
      value: completedIssues,
      hint: 'Issues marked as done',
    },
  ];

  return (
    <div className={styles.page}>
      <AppHeader />

      <main className={styles.main}>
        <section className={styles.welcome}>
          <h1 className={styles.welcomeTitle}>
            Welcome{user?.name ? `, ${user.name}` : ''}!
          </h1>
          <p className={styles.welcomeSubtitle}>
            Here&apos;s an overview of your projects and issues.
          </p>
        </section>

        {loading ? (
          <div className={styles.loadingState} role="status" aria-live="polite">
            <div className={styles.spinner} aria-hidden="true" />
            <p className={styles.loadingText}>Loading your dashboard…</p>
          </div>
        ) : error ? (
          <div className={styles.errorState} role="alert">
            <p className={styles.errorTitle}>Couldn&apos;t load dashboard data</p>
            <p className={styles.errorText}>{error}</p>
            <button
              type="button"
              onClick={loadDashboardData}
              className={styles.retryButton}
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            <section className={styles.summaryGrid} aria-label="Summary">
              {summaryCards.map((card) => (
                <article key={card.id} className={styles.summaryCard}>
                  <p className={styles.summaryLabel}>{card.label}</p>
                  <p className={styles.summaryValue}>{card.value}</p>
                  <p className={styles.summaryHint}>{card.hint}</p>
                </article>
              ))}
            </section>

            <div className={styles.contentGrid}>
              <section className={styles.panel} aria-label="Projects">
                <div className={styles.panelHeader}>
                  <h2 className={styles.panelTitle}>Projects</h2>
                  <Link to="/projects" className={styles.viewAllLink}>
                    View all
                  </Link>
                </div>

                {projects.length === 0 ? (
                  <div className={styles.emptyState}>
                    <p className={styles.emptyTitle}>No projects yet</p>
                    <p className={styles.emptyText}>
                      You haven&apos;t created any projects. Projects you create
                      will appear here.
                    </p>
                  </div>
                ) : (
                  <ul className={styles.projectList}>
                    {projects.map((project) => (
                      <li key={project._id}>
                        <Link
                          to={`/projects/${project._id}`}
                          className={styles.projectRow}
                        >
                          <span className={styles.projectName}>
                            {project.name}
                          </span>
                          <ProjectStatusBadge status={project.status} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className={styles.panel} aria-label="Recent activity">
                <div className={styles.panelHeader}>
                  <h2 className={styles.panelTitle}>Recent Activity</h2>
                </div>
                <ActivityFeed
                  activities={activities}
                  loading={activitiesLoading}
                  error={activitiesError}
                  onRetry={loadDashboardData}
                  emptyTitle="No activity yet"
                  emptyText="Project and issue activity will appear here once you start working."
                />
              </section>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

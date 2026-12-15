import { formatDate } from '../utils/projectUtils';
import { getUserDisplayName } from '../utils/issueUtils';
import styles from './ActivityFeed.module.css';

function formatTimestamp(value) {
  if (!value) {
    return '—';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }

  return `${formatDate(value, '—')} · ${date.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  })}`;
}

function getActivityText(activity) {
  const userName = getUserDisplayName(activity.user, 'Someone');
  const action = activity.action || 'updated';
  const issueTitle =
    activity.issue && typeof activity.issue === 'object'
      ? activity.issue.title
      : null;

  const subject = issueTitle ? `“${issueTitle}”` : 'an item';

  return {
    userName,
    headline: `${userName} ${action}`,
    detail: activity.description || subject,
  };
}

export default function ActivityFeed({
  activities = [],
  loading = false,
  error = '',
  onRetry,
  emptyTitle = 'No activity yet',
  emptyText = 'Project and issue activity will appear here once you start working.',
  limit,
}) {
  const visibleActivities =
    typeof limit === 'number' ? activities.slice(0, limit) : activities;

  if (loading) {
    return (
      <div className={styles.loadingState} role="status" aria-live="polite">
        <div className={styles.spinner} aria-hidden="true" />
        <p className={styles.loadingText}>Loading activity…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.errorState} role="alert">
        <p className={styles.errorTitle}>Couldn&apos;t load activity</p>
        <p className={styles.errorText}>{error}</p>
        {onRetry && (
          <button type="button" onClick={onRetry} className={styles.retryButton}>
            Retry
          </button>
        )}
      </div>
    );
  }

  if (visibleActivities.length === 0) {
    return (
      <div className={styles.emptyState}>
        <p className={styles.emptyTitle}>{emptyTitle}</p>
        <p className={styles.emptyText}>{emptyText}</p>
      </div>
    );
  }

  return (
    <ul className={styles.activityList}>
      {visibleActivities.map((activity) => {
        const { headline, detail } = getActivityText(activity);

        return (
          <li key={activity._id} className={styles.activityItem}>
            <div className={styles.activityMain}>
              <span className={styles.activityHeadline}>{headline}</span>
              {detail && (
                <span className={styles.activityDetail}>{detail}</span>
              )}
            </div>
            <span className={styles.timestamp}>
              {formatTimestamp(activity.createdAt)}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

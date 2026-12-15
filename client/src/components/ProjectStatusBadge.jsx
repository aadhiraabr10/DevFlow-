import styles from './ProjectStatusBadge.module.css';

function getStatusClassName(status) {
  switch (status) {
    case 'In Progress':
      return styles.statusInProgress;
    case 'Completed':
      return styles.statusCompleted;
    case 'Planning':
    default:
      return styles.statusPlanning;
  }
}

export default function ProjectStatusBadge({ status }) {
  return (
    <span
      className={`${styles.badge} ${getStatusClassName(status)}`}
    >
      {status || 'Planning'}
    </span>
  );
}

import styles from './IssueStatusBadge.module.css';

function getStatusClassName(status) {
  switch (status) {
    case 'In Progress':
      return styles.statusInProgress;
    case 'Done':
      return styles.statusDone;
    case 'To Do':
    default:
      return styles.statusToDo;
  }
}

export default function IssueStatusBadge({ status }) {
  return (
    <span className={`${styles.badge} ${getStatusClassName(status)}`}>
      {status || 'To Do'}
    </span>
  );
}

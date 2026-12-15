import styles from './IssuePriorityBadge.module.css';

function getPriorityClassName(priority) {
  switch (priority) {
    case 'High':
      return styles.priorityHigh;
    case 'Low':
      return styles.priorityLow;
    case 'Medium':
    default:
      return styles.priorityMedium;
  }
}

export default function IssuePriorityBadge({ priority }) {
  return (
    <span className={`${styles.badge} ${getPriorityClassName(priority)}`}>
      {priority || 'Medium'}
    </span>
  );
}

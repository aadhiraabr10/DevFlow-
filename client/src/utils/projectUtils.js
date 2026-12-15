export const PROJECT_STATUSES = ['Planning', 'In Progress', 'Completed'];

/**
 * Whether the given user owns the project.
 * The populated project owner is a User object ({ _id, name, email }),
 * but an unpopulated owner may be a plain ID string.
 */
export function isProjectOwner(project, userId) {
  if (!project?.owner || !userId) {
    return false;
  }

  const ownerId =
    typeof project.owner === 'object' ? project.owner._id : project.owner;

  return ownerId === userId;
}

/**
 * Format an ISO date string for display, e.g. "Dec 15, 2026".
 * Returns the fallback text for missing/invalid dates.
 */
export function formatDate(value, fallback = 'No deadline') {
  if (!value) {
    return fallback;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return fallback;
  }

  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Convert an ISO date string to the YYYY-MM-DD value expected by
 * <input type="date">. Returns an empty string when unset/invalid.
 */
export function toDateInputValue(value) {
  if (!value) {
    return '';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

/**
 * Extract a user-facing message from an Axios/API error.
 */
export function getApiErrorMessage(error, fallback) {
  return (
    error.response?.data?.message ||
    fallback ||
    'Something went wrong. Please try again.'
  );
}

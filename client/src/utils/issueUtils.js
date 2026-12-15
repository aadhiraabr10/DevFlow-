export const ISSUE_STATUSES = ['To Do', 'In Progress', 'Done'];
export const ISSUE_PRIORITIES = ['Low', 'Medium', 'High'];

export function isOpenIssue(issue) {
  return issue?.status !== 'Done';
}

export function isCompletedIssue(issue) {
  return issue?.status === 'Done';
}

export function getIssueProjectId(issue) {
  if (!issue?.project) {
    return null;
  }

  return typeof issue.project === 'object'
    ? issue.project._id
    : issue.project;
}

export function getIssueProjectName(issue) {
  if (!issue?.project) {
    return '—';
  }

  return typeof issue.project === 'object'
    ? issue.project.name || '—'
    : '—';
}

export function getUserDisplayName(user, fallback = 'Unassigned') {
  if (!user) {
    return fallback;
  }

  if (typeof user === 'string') {
    return fallback;
  }

  return user.name || user.email || fallback;
}

/**
 * Members available for assignment from a populated project.
 * Falls back to owner-only behavior if members are absent.
 */
export function getProjectAssignableMembers(project) {
  if (!project) {
    return [];
  }

  const members = Array.isArray(project.members) ? project.members : [];
  const memberOptions = members
    .filter((member) => member && typeof member === 'object' && member._id)
    .map((member) => ({
      value: member._id,
      label: member.email ? `${member.name} (${member.email})` : member.name,
    }));

  if (memberOptions.length > 0) {
    return memberOptions;
  }

  if (project.owner && typeof project.owner === 'object' && project.owner._id) {
    return [
      {
        value: project.owner._id,
        label: project.owner.email
          ? `${project.owner.name} (${project.owner.email})`
          : project.owner.name,
      },
    ];
  }

  return [];
}

export function validateIssueForm(values, { requireProject = true } = {}) {
  const errors = {};

  if (!values.title?.trim()) {
    errors.title = 'Issue title is required';
  }

  if (requireProject && !values.project) {
    errors.project = 'Please select a project';
  }

  if (values.priority && !ISSUE_PRIORITIES.includes(values.priority)) {
    errors.priority = 'Please select a valid priority';
  }

  if (values.status && !ISSUE_STATUSES.includes(values.status)) {
    errors.status = 'Please select a valid status';
  }

  return errors;
}

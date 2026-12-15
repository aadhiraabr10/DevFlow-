import api from '../utils/api';
import { getApiErrorMessage } from '../utils/projectUtils';

export { getApiErrorMessage };

function buildIssueQueryParams(filters = {}) {
  const params = {};

  if (filters.project) {
    params.project = filters.project;
  }

  if (filters.status) {
    params.status = filters.status;
  }

  if (filters.priority) {
    params.priority = filters.priority;
  }

  return params;
}

/**
 * Fetch issues accessible to the authenticated user.
 * Backend: GET /api/issues?project=&status=&priority=
 * -> { success, count, issues[] }
 * Each issue includes populated project(name), assignedTo(name,email),
 * and createdBy(name,email).
 */
export async function getIssues(filters = {}) {
  const params = buildIssueQueryParams(filters);
  const response = await api.get('/issues', {
    params: Object.keys(params).length > 0 ? params : undefined,
  });
  return response.data;
}

/**
 * Create an issue.
 * Backend: POST /api/issues { title, description, priority, project, assignedTo }
 * -> 201 { success, message, issue }
 */
export async function createIssue(issueData) {
  const response = await api.post('/issues', issueData);
  return response.data;
}

/**
 * Update an issue.
 * Backend: PUT /api/issues/:id { title, description, status, priority, assignedTo }
 * Note: the backend does not allow changing the parent project here.
 * -> 200 { success, message, issue }
 */
export async function updateIssue(issueId, issueData) {
  const response = await api.put(`/issues/${issueId}`, issueData);
  return response.data;
}

/**
 * Delete an issue.
 * Backend: DELETE /api/issues/:id -> 200 { success, message }
 */
export async function deleteIssue(issueId) {
  const response = await api.delete(`/issues/${issueId}`);
  return response.data;
}

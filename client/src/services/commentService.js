import api from '../utils/api';

/**
 * Fetch comments for an issue.
 * Backend: GET /api/comments/:issueId -> { success, count, comments[] }
 * Each comment includes populated author(name, email), oldest first.
 */
export async function getComments(issueId) {
  const response = await api.get(`/comments/${issueId}`);
  return response.data;
}

/**
 * Add a comment to an issue.
 * Backend: POST /api/comments/:issueId { content }
 * -> 201 { success, message, comment } (comment populated with author)
 */
export async function addComment(issueId, content) {
  const response = await api.post(`/comments/${issueId}`, { content });
  return response.data;
}

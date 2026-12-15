import api from '../utils/api';

/**
 * Fetch activities for a single project the user can access.
 * Backend: GET /api/activities/:projectId
 * -> { success, count, activities[] }
 * Each activity includes populated user(name, email) and issue(title),
 * newest first.
 *
 * Note: the backend currently exposes this read endpoint only.
 * No controller creates Activity documents yet, so results may be
 * empty until activity logging is added server-side.
 */
export async function getProjectActivities(projectId) {
  const response = await api.get(`/activities/${projectId}`);
  return response.data;
}

/**
 * Aggregate recent activities across the given projects using the
 * existing per-project endpoint. Failed project requests are ignored
 * so one inaccessible project does not break the whole feed.
 */
export async function getRecentActivitiesForProjects(
  projectIds,
  { limit = 8 } = {}
) {
  if (!Array.isArray(projectIds) || projectIds.length === 0) {
    return [];
  }

  const results = await Promise.allSettled(
    projectIds.map((projectId) => getProjectActivities(projectId))
  );

  const activities = results.flatMap((result) => {
    if (result.status !== 'fulfilled') {
      return [];
    }

    return result.value.activities || [];
  });

  activities.sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  return activities.slice(0, limit);
}

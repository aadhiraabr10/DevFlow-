import api from '../utils/api';

/**
 * Fetch projects accessible to the authenticated user.
 * Backend: GET /api/projects -> { success, count, projects[] }
 * Each project includes populated owner and members (name, email).
 */
export async function getProjects() {
  const response = await api.get('/projects');
  return response.data;
}

/**
 * Create a project.
 * Backend: POST /api/projects { name, description, deadline }
 * -> 201 { success, message, project }
 */
export async function createProject(projectData) {
  const response = await api.post('/projects', projectData);
  return response.data;
}

/**
 * Update a project (owner only, enforced by the backend).
 * Backend: PUT /api/projects/:id { name, description, status, deadline }
 * -> 200 { success, message, project }
 */
export async function updateProject(projectId, projectData) {
  const response = await api.put(`/projects/${projectId}`, projectData);
  return response.data;
}

/**
 * Delete a project (owner only, enforced by the backend).
 * Backend: DELETE /api/projects/:id -> 200 { success, message }
 */
export async function deleteProject(projectId) {
  const response = await api.delete(`/projects/${projectId}`);
  return response.data;
}

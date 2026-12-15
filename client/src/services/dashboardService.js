/**
 * Dashboard data now comes from the domain services to avoid
 * duplicate API definitions:
 *
 * - Projects: `getProjects()` from `./projectService`
 * - Issues:   `getIssues(filters?)` from `./issueService`
 *
 * The dashboard refetches both on mount, so statistics stay
 * current after projects/issues are created, updated, or deleted.
 */
export {};

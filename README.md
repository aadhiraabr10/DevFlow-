# DevFlow – Developer Collaboration

DevFlow is a full-stack MERN (MongoDB, Express, React, Node.js) project and issue
management application. Authenticated users can create projects, track issues with
statuses and priorities, assign work to project members, discuss issues via comments,
and follow a project activity feed — all behind JWT-protected routes with
server-enforced owner/member permissions.

## Features

- **Authentication** — registration and login with bcrypt password hashing (cost 12),
  JWT sessions (1-day expiry), protected frontend routes, session restoration on
  reload, logout, and 401 handling that clears the session and returns to login.
- **Projects** — create, list, view, edit (owner only), and delete (owner only) projects,
  with name/description/deadline/status, validation, and loading/empty/error states.
- **Issues** — create, list, view, edit, and delete issues; filter by project, status
  (`To Do` / `In Progress` / `Done`), and priority (`Low` / `Medium` / `High`);
  assignment limited in the UI to members of the selected project.
- **Comments** — add and read issue comments with author name and timestamp;
  empty submissions are rejected on both client and server; project-membership checked.
- **Activity tracking** — successful project, issue, and comment actions are recorded
  server-side (`created`, `updated`, `deleted`, `changed status`, `commented on`) and
  displayed on the Dashboard (“Recent Activity”) and Project Details pages. Logging
  failures never break the underlying API request.
- **Dashboard** — live counts computed from real API data: total projects, total issues,
  open issues, and completed issues, plus the user's projects and recent activity.

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite 8, React Router 7, Axios |
| Backend | Node.js, Express 5 |
| Database | MongoDB (Atlas or local) via Mongoose 9 |
| Auth | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |

## Folder structure

```
.
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── components/      # AppHeader, AuthLayout, TextInput, Button, badges,
│   │   │                    # IssueComments, ActivityFeed, ProtectedRoute, ...
│   │   ├── context/         # AuthContext (login / register / logout / session restore)
│   │   ├── pages/           # Login, Register, Dashboard, Projects, ProjectDetails,
│   │   │                    # Issues, IssueDetails
│   │   ├── services/        # projectService, issueService, commentService, activityService
│   │   └── utils/           # api (Axios instance + interceptors), project/issue helpers
│   ├── .env.example
│   └── vite.config.js
├── server/                  # Express + Mongoose backend
│   ├── config/              # db.js (MongoDB connection)
│   ├── controllers/         # auth, project, issue, comment, activity
│   ├── middleware/          # authMiddleware (JWT), errorMiddleware (sanitized errors)
│   ├── models/              # User, Project, Issue, Comment, Activity
│   ├── routes/              # /api/auth, /api/projects, /api/issues,
│   │                        # /api/comments, /api/activities
│   ├── utils/               # logActivity, serverError
│   ├── .env.example
│   └── server.js            # entry point (JWT startup validation, CORS allowlist)
└── .gitignore
```

## Installation

Prerequisites: Node.js 18+, npm, and a MongoDB database (Atlas free tier works well).

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

## Environment setup

**Server** — copy `server/.env.example` to `server/.env` and fill in real values:

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No (default `5000`) | API port |
| `NODE_ENV` | No | `development` or `production` |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Long random secret (≥ 32 characters). The server refuses to start if this is missing or still a placeholder. Generate one with: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `CLIENT_URL` | No (default `http://localhost:5173`) | Frontend origin allowed by CORS; comma-separated for multiple. For production, set this to your deployed frontend URL, e.g. `https://your-frontend-domain.com` |

**Client** — copy `client/.env.example` to `client/.env.local`:

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Base URL of the backend API, e.g. `http://localhost:5000/api`. If unset, the client defaults to `http://localhost:5000/api`. |

Never commit real `.env` files — they are covered by `.gitignore`. Never place backend
secrets in client environment variables (`VITE_*` values are shipped to the browser).

## Running the app

Backend (terminal 1):

```bash
cd server
npm run dev     # nodemon, http://localhost:5000
# or: npm start
```

Frontend (terminal 2):

```bash
cd client
npm run dev     # Vite, http://localhost:5173
```

Then open http://localhost:5173, register an account, and sign in.

## Testing

- **Automated tests are not yet implemented** for either the frontend or the backend.
  This is a known gap; functionality was verified manually end-to-end (register → login →
  create project → create issue → status change → comment → activity appears in the feeds).
- Available checks you can run today:
  - Frontend build: `cd client && npm run build`
  - Frontend lint: `cd client && npm run lint` (oxlint; warnings are style-only)
  - Backend syntax: `node --check` on each file under `server/` (including `server.js`)
  - API smoke test: `GET http://localhost:5000/` returns a welcome JSON; authenticated
    endpoints return `401` without a Bearer token.

## API overview

All non-auth endpoints require `Authorization: Bearer <token>` and return
`{ success, message, ... }` envelopes. Known client errors keep their status codes
(400 validation, 401 auth, 403 forbidden, 404 not found, 409 conflict); unexpected
server errors return a generic 500 message (details are logged server-side only).

- `POST /api/auth/register` `{ name, email, password }` → `201` (no token; then log in)
- `POST /api/auth/login` `{ email, password }` → `200 { token, user }`
- `GET /api/projects` · `POST /api/projects` · `PUT /api/projects/:id` (owner) · `DELETE /api/projects/:id` (owner)
- `GET /api/issues?project=&status=&priority=` · `POST /api/issues` · `PUT /api/issues/:id` · `DELETE /api/issues/:id`
- `GET /api/comments/:issueId` · `POST /api/comments/:issueId`
- `GET /api/activities/:projectId` (read scope is owner/member of that project)

## Development notes (CodeZero usage)

This project was built iteratively with the **CodeZero** AI coding agent inside VS Code,
working in small, human-approved steps:

- Phase 2 implemented frontend authentication (Axios service layer with interceptors,
  React `AuthContext`, Login/Register pages, protected routes) after inspecting the
  existing backend APIs — no backend rewrites.
- Subsequent steps integrated the existing projects/issues/comments/activity APIs into
  the Dashboard, Projects, Project Details, Issues, Issue Details, comments, and
  activity-feed UIs, without adding duplicate endpoints or fake data.
- A read-only security review of the auth flow was run (findings included placeholder
  JWT secret handling, wildcard CORS, and raw error messages), followed by a read-only
  investigation that found and fixed a swapped Comment/Activity Mongoose model
  registration which had prevented activity records from being returned.
- Backend activity logging was then added behind a failure-safe helper
  (`server/utils/logActivity.js`), and a final pre-submission audit led to this
  security-hardening step (JWT startup validation, CORS allowlist, sanitized error
  responses, `.gitignore` coverage, env templates, and this README).

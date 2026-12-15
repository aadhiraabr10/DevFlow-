# DevFlow – Developer Collaboration & Bug Tracking Platform

DevFlow is a full-stack MERN application designed to help development teams manage projects, track bugs, collaborate through comments, and monitor project activities from a centralized dashboard.

It provides a simple and organized workspace for managing software development tasks and improving team collaboration.

## Features

### Authentication
- User registration and login.
- JWT-based authentication.
- Password hashing using bcrypt.
- Protected application routes.
- Logout and session restoration.

### Dashboard
- Overview of projects and issues.
- Open and completed issue statistics.
- Recent activity information.
- Quick navigation to projects and issues.

### Project Management
- Create, view, update, and delete projects.
- View project details and members.
- Track project status.
- Owner-based project permissions.

### Issue Management
- Create, view, update, and delete issues.
- Assign issues to users.
- Manage issue priorities.
- Update issue statuses.
- Filter issues by project, status, and priority.

### Collaboration
- Add comments to issues.
- View project activity history.
- Track project, issue, and comment activities.

### User Interface
- Responsive design.
- Reusable React components.
- Loading, error, and empty states.
- Organized navigation and dashboard layout.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, CSS Modules |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcrypt |
| API Communication | Axios, REST API |
| Routing | React Router |
| Development Tools | VS Code, Git, GitHub, CodeZero |

## Project Structure

```text
DevFlow/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── services/
│       └── utils/
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── utils/
│
├── screenshots/
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or accessible MongoDB instance
- Git

### 1. Clone the repository

```bash
git clone https://github.com/aadhiraabr10/DevFlow-.git
cd DevFlow-
```

### 2. Backend setup

```bash
cd server
npm install
```

Create a `.env` file inside the server folder using `.env.example` as a reference.

Configure these environment variables:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
CLIENT_URL=http://localhost:5173
```

Use your own MongoDB connection string and a strong, private JWT secret. Never commit your `.env` file.

Start the backend:

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

### 3. Frontend setup

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the client folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open:

`http://localhost:5173`

### 4. Production build

From the client directory:

```bash
npm run build
```

## API Overview

| Module | Endpoint | Operations |
|---|---|---|
| Authentication | `/api/auth` | Register and login |
| Projects | `/api/projects` | Create, read, update, delete |
| Issues | `/api/issues` | Create, read, update, delete, filter |
| Comments | `/api/comments/:issueId` | Retrieve and add comments |
| Activities | `/api/activities/:projectId` | Retrieve project activity |

Protected endpoints require a valid JWT access token.

## Screenshots

Add screenshots of your actual application inside the `screenshots/` directory.

Suggested screenshots:

- Dashboard
- Projects page
- Issues page
- Issue details and comments
- Login page

Example Markdown:

```markdown
![DevFlow Dashboard](screenshots/dashboard.png)

![Projects Page](screenshots/projects.png)

![Issues Page](screenshots/issues.png)

![Issue Details](screenshots/issue-details.png)

![Login Page](screenshots/login.png)
```

## Testing and Verification

The following manual verification activities were performed:

- User registration and login.
- Protected route access and logout.
- Project creation and management.
- Issue creation, editing, deletion, and filtering.
- Issue status and priority updates.
- Comment creation.
- Activity feed verification.
- Dashboard statistics verification.
- Frontend-to-backend communication.
- MongoDB connection verification.

The frontend production build and backend JavaScript syntax checks were also verified.

**Note:** A dedicated automated test suite has not yet been implemented.

## AI-Assisted Development – CodeZero

CodeZero was used as an AI-assisted development tool during the implementation of DevFlow.

The following activities were completed with CodeZero assistance:

1. **Project inspection and planning:** Reviewed the existing MERN application structure and identified missing frontend authentication and application features.
2. **Frontend authentication:** Implemented authentication context, login and registration pages, protected routes, and API integration.
3. **Dashboard and project management:** Developed dashboard integration, project pages, project details, and reusable UI components.
4. **Issue management and collaboration:** Implemented issue management, comments, activity feed, and backend activity logging.
5. **Security and documentation:** Improved environment-file protection, JWT startup validation, CORS configuration, error handling, and project documentation.

Independent verification was performed by manually testing application workflows, checking MongoDB connectivity, running the frontend production build, and verifying backend syntax and Git ignore rules.

## Future Improvements

- Automated unit and integration testing.
- Pagination for large project and issue lists.
- Password reset functionality.
- Real-time notifications.
- Enhanced team and member management.
- Deployment with a live demo.

## Author

**Aadhira B R**

Computer Science and Engineering Student

GitHub: [aadhiraabr10](https://github.com/aadhiraabr10)

---

Developed as a full-stack MERN application for a Software Developer Internship assessment.

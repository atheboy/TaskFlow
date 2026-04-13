# TaskFlow — Full-Stack Task & Project Manager

A full-stack task management app built with React, Node.js, Express, and SQLite.

## Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, CSS Modules |
| Backend | Node.js, Express |
| Database | SQLite (via better-sqlite3) |
| Auth | JWT + bcrypt |

## Features

- **Auth** — Register/login with JWT sessions
- **Projects** — Create, edit, delete projects with color labels
- **Tasks** — Full CRUD with status, priority, due dates
- **Dashboard** — Stats, progress bars, priority breakdown, recent tasks
- **Search & Filter** — Filter tasks by status, priority, project, or keyword
- **Status cycling** — Click the circle on any task to cycle todo → in progress → done

## Getting Started

### 1. Install dependencies

```bash
# Install root tools
npm install

# Install server + client
npm run install:all
```

### 2. Run both servers

Open **two terminals**:

**Terminal 1 — Backend (port 5000):**
```bash
cd server
npm start
```

**Terminal 2 — Frontend (port 3000):**
```bash
cd client
npm start
```

Then open [http://localhost:3000](http://localhost:3000).

Register a new account and start creating projects and tasks.

## Project Structure

```
taskflow/
├── server/
│   ├── index.js          # Express app entry
│   ├── db.js             # SQLite schema & connection
│   ├── middleware/
│   │   └── auth.js       # JWT middleware
│   └── routes/
│       ├── auth.js       # POST /api/auth/login|register
│       ├── projects.js   # CRUD /api/projects
│       ├── tasks.js      # CRUD /api/tasks
│       └── stats.js      # GET /api/stats
└── client/
    └── src/
        ├── App.js
        ├── api.js            # All fetch calls
        ├── context/
        │   └── AuthContext.js
        ├── components/
        │   └── Sidebar.js
        └── pages/
            ├── AuthPage.js
            ├── DashboardPage.js
            ├── ProjectsPage.js
            └── TasksPage.js
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Sign in |
| GET | /api/projects | List projects |
| POST | /api/projects | Create project |
| PUT | /api/projects/:id | Update project |
| DELETE | /api/projects/:id | Delete project |
| GET | /api/tasks | List tasks (with filters) |
| POST | /api/tasks | Create task |
| PUT | /api/tasks/:id | Update task |
| DELETE | /api/tasks/:id | Delete task |
| GET | /api/stats | Dashboard statistics |

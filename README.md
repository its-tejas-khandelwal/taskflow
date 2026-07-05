# TaskFlow — Full-Stack Task & Project Management App

A Trello-style project/task management application built to demonstrate full-stack
Java development: a Spring Boot REST API secured with JWT, backed by a relational
database, and a React single-page frontend with a drag-and-drop Kanban board.

## Tech stack

**Backend:** Java 17, Spring Boot 3 (Web, Security, Data JPA, Validation), JWT (jjwt), H2 (dev) / MySQL (prod), Maven, Lombok
**Frontend:** React 18, Vite, React Router, Axios
**Auth:** Stateless JWT authentication with BCrypt password hashing

## Features

- User registration & login with JWT-based auth (stateless sessions, BCrypt-hashed passwords)
- Create, view, update, and delete projects — each scoped to its owning user
- Kanban board per project with three columns (To Do / In Progress / Done)
- Drag-and-drop tasks between columns, with the change persisted via a REST call
- Task fields: title, description, priority (Low/Medium/High), due date, assignee
- Ownership checks on every project/task endpoint (users can only see and edit their own data)
- Centralized exception handling with consistent JSON error responses
- CORS configured for local frontend development

## Project structure

```
taskflow/
├── backend/     Spring Boot REST API (Maven project)
│   └── src/main/java/com/taskflow/
│       ├── config/       Security & JWT filter config
│       ├── security/     JWT utility
│       ├── model/        JPA entities (User, Project, Task)
│       ├── repository/   Spring Data JPA repositories
│       ├── dto/          Request/response objects
│       ├── service/      Business logic
│       ├── controller/   REST controllers
│       └── exception/    Global exception handling
└── frontend/    React + Vite SPA
    └── src/
        ├── api/          Axios client with JWT interceptor
        ├── context/      Auth context (login state)
        ├── pages/        Login, Register, Dashboard, ProjectBoard
        ├── components/   Sidebar, TaskCard, TaskModal
        └── styles/       CSS
```

## Running locally

### Backend (port 8080)

```bash
cd backend
mvn spring-boot:run
```

Runs against an in-memory H2 database by default — no setup required. Data resets
each time you restart the app. The H2 console is available at
`http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:mem:taskflowdb`).

To use MySQL instead, edit `src/main/resources/application.properties` and swap in
the MySQL block that's already commented out there, then set your own credentials.

### Frontend (port 5173)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`, register an account, and start creating projects.

## API overview

| Method | Endpoint                     | Description                  |
|--------|-------------------------------|-------------------------------|
| POST   | `/api/auth/register`          | Create an account, returns JWT |
| POST   | `/api/auth/login`              | Authenticate, returns JWT     |
| GET    | `/api/projects`                | List the current user's projects |
| POST   | `/api/projects`                | Create a project              |
| GET    | `/api/projects/{id}`           | Get one project (owner only)  |
| PUT    | `/api/projects/{id}`           | Update a project              |
| DELETE | `/api/projects/{id}`           | Delete a project              |
| GET    | `/api/tasks/project/{projectId}` | List tasks on a project      |
| POST   | `/api/tasks`                   | Create a task                 |
| PUT    | `/api/tasks/{id}`              | Update a task                 |
| PATCH  | `/api/tasks/{id}/status`       | Move a task between columns   |
| DELETE | `/api/tasks/{id}`              | Delete a task                 |

All endpoints except `/api/auth/**` require an `Authorization: Bearer <token>` header.

## Suggested resume bullet points

Adapt whichever of these best match what you actually built/changed:

- Built TaskFlow, a full-stack task management application, using Spring Boot,
  Spring Security, and JPA/Hibernate on the backend and React (Vite) on the frontend
- Implemented stateless authentication with JWT and BCrypt password hashing,
  including a custom Spring Security filter chain and role-based access control
- Designed a normalized relational schema (users, projects, tasks) with JPA entity
  relationships and ownership-scoped authorization on every API endpoint
- Built a REST API with 12+ endpoints covering full CRUD for projects and tasks,
  with centralized exception handling and consistent JSON error responses
- Developed an interactive Kanban board in React with native drag-and-drop,
  optimistic UI updates, and a reusable component/context architecture
- Configured the app to run against H2 for local development and MySQL in
  production, demonstrating environment-based configuration management

## Suggested next steps (good talking points in interviews)

- Add task comments and activity history
- Add project collaborators (multiple users per project, not just an owner)
- Write unit/integration tests (JUnit + Mockito for backend, React Testing Library for frontend)
- Deploy backend to Render/Railway and frontend to Vercel/Netlify, and link the live demo on your resume
- Add pagination/filtering on the task list for larger boards

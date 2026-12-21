# TeamUp – Smart Project Teammate Finder and Collaboration Platform

TeamUp is a MERN-stack web application that helps students discover projects, find teammates with complementary skills, send and manage join requests, and collaborate with accepted team members.

**Live application:** https://teamup-navy-sigma.vercel.app/
**GitHub repository:** https://github.com/Revathi240/TeamUp

> TeamUp was developed as a full-stack project demonstrating frontend development, REST API integration, authentication, database operations, and team collaboration workflows.

---

## Table of Contents

- [Problem Statement](#problem-statement)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Application Architecture](#application-architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [Main API Routes](#main-api-routes)
- [Deployment](#deployment)
- [Testing and Verification](#testing-and-verification)
- [Known Limitations](#known-limitations)
- [Code0 Development Experience](#code0-development-experience)
- [Future Improvements](#future-improvements)

---

## Problem Statement

Students often find it difficult to discover suitable project opportunities and connect with teammates who have the skills needed to complete them. TeamUp provides a common platform where users can publish projects, explore opportunities, request to join teams, manage collaboration requests, and communicate with accepted team members.

## Key Features

### User Authentication and Profile
- User registration and login.
- Password hashing and JWT-based authentication.
- Protected application routes and authenticated API requests.
- User profile information, including college, branch, year, bio, skills, interests, GitHub, and LinkedIn details.

### Project Management
- Create and publish projects.
- Browse available projects.
- View project information, required skills, difficulty, deadline, and team capacity.
- Edit and delete projects owned by the logged-in user.
- View projects created by the user and teams the user has joined.

### Join Request Management
- Send a request to join another user's project.
- View sent and received requests.
- Accept or reject incoming requests.
- Track request status.
- Validate project availability and team capacity during request processing.

### Team Collaboration
- View team membership and project teams.
- Access project discussion for authorized team members.
- Send and view team discussion messages.
- Create team-message notifications for other team members (implementation present; verify delivery in the deployed application).

### Notifications
- View notifications associated with the logged-in user.
- Track read and unread notification status.
- Receive request-related and team-message notification types.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens (JWT), bcrypt |
| API communication | REST APIs, Axios |
| Frontend routing | React Router |
| Deployment | Vercel (frontend), Render (backend), MongoDB Atlas (database) |
| Development assistance | Code0 VS Code extension, GitHub Copilot |

---

## Application Architecture

TeamUp follows a client-server architecture.

1. The React frontend provides the user interface and sends HTTP requests through a shared Axios API client.
2. The Express backend exposes REST API routes.
3. Authentication middleware verifies JWTs for protected endpoints.
4. Controllers validate requests and execute application workflows.
5. Mongoose models interact with MongoDB Atlas.
6. API responses are returned to the frontend, which updates the displayed application state.

```text
                 User
                  |
                  v
        React Frontend (Vite)
                  |
          Axios / REST API
                  |
                  v
        Node.js + Express API
                  |
       JWT Authentication Middleware
                  |
          Routes and Controllers
                  |
                  v
          Mongoose Models
                  |
                  v
            MongoDB Atlas
```

### Main Data Models

- **User:** account credentials and profile information.
- **Project:** project details, owner, team members, skills, deadline, difficulty, and status.
- **JoinRequest:** applicant, project, request message, and request status.
- **Notification:** recipient, sender, related project, message, notification type, and read status.
- **Message:** project discussion messages and sender information.

---

## Project Structure

```text
TeamUp/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── ...
│   └── package.json
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

### Important Backend Files

| File / Folder | Responsibility |
|---|---|
| `server/server.js` | Express application setup, middleware, and API route mounting |
| `server/routes/` | Authentication, project, request, notification, and message routes |
| `server/controllers/` | Application logic for API operations |
| `server/models/` | MongoDB schemas and data models |
| `server/middleware/authMiddleware.js` | JWT authentication and protected API access |
| `client/src/services/api.js` | Shared Axios instance and API configuration |
| `client/src/pages/` | Application pages and user workflows |
| `client/src/components/` | Reusable interface components |
| `client/src/styles/` | Application styling |

---

## Getting Started

### Prerequisites

Install the following before running the project locally:

- Node.js (LTS version recommended)
- npm
- MongoDB Atlas account or a local MongoDB instance
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Revathi240/TeamUp.git
cd TeamUp
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

### 3. Install frontend dependencies

Open another terminal:

```bash
cd TeamUp/client
npm install
```

If you are already inside the repository root, use `cd client` instead.

### 4. Configure environment variables

Create a `.env` file inside the `server` directory. Add the required values:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_strong_jwt_secret
NODE_ENV=development
```

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Replace the example database connection string and JWT secret with your own values. Do not commit `.env` files or expose credentials in screenshots, source code, or public documentation.

---

## Running the Application

Run the backend and frontend in separate terminals.

### Backend

```bash
cd server
npm run dev
```

### Frontend

```bash
cd client
npm run dev
```

Vite normally serves the frontend at:

```text
http://localhost:5173
```

The backend runs on the port configured in the server environment, set to `5000` in the example above.

> If a start script differs in either `package.json`, use the script defined in that package's `scripts` section.

---

## Main API Routes

The backend API is mounted under `/api`.

| Area | Method | Route | Purpose |
|---|---|---|---|
| Authentication | POST | `/api/auth/register` | Register a user |
| Authentication | POST | `/api/auth/login` | Authenticate a user |
| Authentication | GET | `/api/auth/profile` | Retrieve the authenticated user's profile |
| Authentication | PUT | `/api/auth/profile` | Update the authenticated user's profile |
| Projects | GET | `/api/projects` | Browse projects |
| Projects | POST | `/api/projects` | Create a project |
| Projects | GET | `/api/projects/:id` | Retrieve project details |
| Projects | PUT | `/api/projects/:id` | Update an owned project |
| Projects | DELETE | `/api/projects/:id` | Delete an owned project |
| Requests | POST | `/api/requests` | Send a join request |
| Requests | GET | `/api/requests/sent` | View sent requests |
| Requests | GET | `/api/requests/received` | View received requests |
| Notifications | GET | `/api/notifications` | Retrieve notifications |
| Messages | GET | `/api/messages/:projectId` | Retrieve project discussion messages |
| Messages | POST | `/api/messages/:projectId` | Send a project discussion message |

Protected routes require a valid JWT in the `Authorization` header:

```text
Authorization: Bearer <your_jwt_token>
```

---

## Deployment

The project has been deployed using the following services:

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |

- **Frontend:** https://teamup-navy-sigma.vercel.app/
- **Backend:** https://teamup-backend-cz22.onrender.com
- **Database:** MongoDB Atlas.

For production deployment, configure the backend environment variables in Render and set the frontend's `VITE_API_URL` to the deployed backend URL ending in `/api`. Ensure the backend CORS configuration allows the deployed frontend origin.

---

## Testing and Verification

The application has been exercised through manual development and deployment checks. Reported checks include user authentication, protected-page access, project and join-request workflows, and collaboration functionality.

The following areas should be included in a complete end-to-end verification before treating the application as fully tested:

- Registration, duplicate email, and invalid login.
- Profile viewing and updating.
- Project creation, browsing, editing, and deletion.
- Join-request submission, acceptance, and rejection.
- Team capacity and membership rules.
- Notification fetching and marking notifications as read.
- Team discussion access and message delivery.
- Notifications to other team members after a discussion message.
- Unauthorized access to projects and team discussions.
- Removal of related join requests, notifications, and messages when a project is deleted.

No automated test suite is currently documented. Testing described here should be considered manual verification, not automated test coverage.

---

## Screenshots

Dashboard page
<img width="941" height="413" alt="dashboard png" src="https://github.com/user-attachments/assets/560c6651-852a-48a2-9e78-bfc0faf5c000" />

Profile page
<img width="953" height="404" alt="profile png" src="https://github.com/user-attachments/assets/bcd77da0-35b4-4e09-9604-23528e8228c3" />

Projects page
<img width="947" height="407" alt="projects png" src="https://github.com/user-attachments/assets/5be6e75c-4808-4cb3-9ab0-6efb54ad06e4" />

Team- discussion page
<img width="946" height="413" alt="team-discussion png" src="https://github.com/user-attachments/assets/85bf644b-531d-4217-9b52-0dcb769e9f44" />

## Demo Video

Watch the TeamUp application demonstration:

[View TeamUp Demo](https://drive.google.com/file/d/1K1lZ-uFsUS98iAQFiDLwRIZ3utaG1Gx5/view?usp=sharing)

## Code0 Development Experience

Code0, a VS Code extension, was used as a development assistant during the TeamUp project. It supported code understanding, implementation review, and preparation of testing activities.

| Development Activity | How Code0 Was Used | Independent Verification and Outcome |
|---|---|---|
| Architecture understanding | Used Code0 to examine the MERN project structure, including React pages, Express routes, controllers, models, and authentication flow. | Reviewed the relevant source files and understood how frontend requests connect to backend APIs and MongoDB. |
| Backend code review | Used Code0 to review API routes, controllers, JWT authentication, database models, and request-handling logic. | Inspected the backend implementation and tested relevant API workflows through the application. |
| Frontend review | Used Code0 to examine React components, page navigation, API integration, and collaboration workflows. | Ran the frontend and checked the relevant pages and user interactions. |
| Testing preparation | Used Code0 to help identify important manual test scenarios for authentication, projects, join requests, notifications, and team discussions. | Executed selected workflows manually and checked the application's actual behavior. |

Code0 was used as a development-support tool. The developer reviewed its suggestions, made development decisions, and independently tested the application. Code0 did not replace developer implementation or verification.
---

## Future Improvements

Potential future enhancements include:

- Expand automated testing for frontend and backend workflows.
- Add pagination for larger project, notification, and message lists.
- Enhance real-time team communication.
- Continue improving validation, accessibility, and responsive behavior.
- Extend collaboration and project-discovery capabilities.

---

## Author

Developed as a full-stack MERN project for learning and demonstrating practical web application development, REST API integration, authentication, database management, and collaboration workflows.

**Repository:** https://github.com/Revathi240/TeamUp

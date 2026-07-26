# AI Career Assistant

An AI-powered career platform that helps job seekers generate ATS-friendly resumes, write personalized cover letters, check ATS scores, match resumes against job descriptions, prepare for interviews, and chat with an AI career coach — with real-time streaming responses, built with the MERN stack + Groq, containerized with Docker, and deployable to AWS App Runner.

## Features

| Feature | Description |
|---|---|
| Resume Generator | Streams a complete ATS-friendly resume token-by-token from your inputs |
| Resume Improver | Upload a PDF resume, get a professionally rewritten version |
| ATS Score Checker | Returns a 0–100 ATS score, missing keywords, formatting issues, suggestions |
| Cover Letter Generator | Streams a personalized cover letter from resume + job description |
| Job Match Analyzer | Match %, missing skills/keywords, and recommendations vs. a JD |
| Interview Question Generator | Role- and level-specific questions with sample answers |
| AI Career Coach | ChatGPT-style multi-turn streaming chat for career advice |
| History | Every AI interaction is saved and browsable/deletable |
| PDF Download | Download any generated resume as a formatted PDF |
| Auth | Register, login, logout, forgot/reset password, JWT-protected routes |

## Tech Stack

**Frontend:** React 19, Vite, React Router, Tailwind CSS, Framer Motion, Axios, React Hook Form, React Markdown, React Hot Toast, Lucide React

**Backend:** Node.js, Express.js, Groq SDK (streaming via SSE), JWT, Helmet, bcryptjs, dotenv, express-validator, Morgan, Multer, pdf-parse, pdfkit, CORS, express-rate-limit

**Database:** MongoDB Atlas + Mongoose

**Deployment:** Docker, Docker Compose, AWS App Runner

## Project Structure

```
ai-career-assistant/
├── backend/
│   ├── config/          # DB + Groq client config
│   ├── controllers/     # Route handlers (business logic)
│   ├── middleware/      # auth, error handling, rate limiting, upload
│   ├── models/          # Mongoose schemas (User, History)
│   ├── routes/          # Express routers per resource
│   ├── services/        # AI prompt engineering + Groq calls, PDF parsing
│   ├── utils/           # JWT helpers, async handler, PDF generator
│   ├── validators/      # express-validator chains
│   ├── app.js
│   ├── server.js
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/         # axios client, SSE stream client, per-resource API calls
│   │   ├── components/  # Navbar, Sidebar, ProtectedRoute, ErrorBoundary, Skeleton...
│   │   ├── context/     # AuthContext, ThemeContext
│   │   ├── layouts/     # DashboardLayout
│   │   ├── pages/       # Landing, auth pages, all feature pages
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── Dockerfile
│   ├── nginx.conf
│   └── .env.example
├── docs/                # Concept Note, Project Report, PROMPTS.md
├── docker-compose.yml
└── README.md
```

## Local Development

### Prerequisites
- Node.js 20+
- MongoDB Atlas connection string (or local MongoDB)
- Groq API key

### Backend
```bash
cd backend
cp .env.example .env      # fill in MONGO_URI, JWT secrets, GROQ_API_KEY
npm install
npm run dev                # http://localhost:5000
```

### Frontend
```bash
cd frontend
cp .env.example .env       # set VITE_API_BASE_URL=http://localhost:5000/api
npm install
npm run dev                # http://localhost:5173
```

## Run with Docker Compose

```bash
cp backend/.env.example backend/.env   # fill in real secrets
docker compose up --build
```
- Frontend: http://localhost
- Backend: http://localhost:5000
- Health check: http://localhost:5000/health

## API Documentation

All routes are prefixed with `/api`. Protected routes require `Authorization: Bearer <accessToken>`.

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | No | Create account |
| POST | `/auth/login` | No | Log in |
| POST | `/auth/logout` | Yes | Log out |
| POST | `/auth/forgot-password` | No | Request password reset token |
| POST | `/auth/reset-password` | No | Reset password with token |
| GET | `/auth/me` | Yes | Get current user |
| POST | `/resume/generate` | Yes | Stream a generated resume (SSE) |
| POST | `/resume/improve` | Yes | Upload PDF, get improved resume |
| POST | `/resume/analyze` | Yes | Get ATS score + feedback |
| POST | `/resume/download-pdf` | Yes | Download resume content as PDF |
| POST | `/coverletter/generate` | Yes | Stream a generated cover letter (SSE) |
| POST | `/job/match` | Yes | Compare resume vs job description |
| POST | `/interview/questions` | Yes | Generate interview Q&A |
| POST | `/chat` | Yes | Stream a career-coach chat reply (SSE) |
| GET | `/history` | Yes | List saved AI interactions |
| GET | `/history/:id` | Yes | Get one history item |
| DELETE | `/history/:id` | Yes | Delete a history item |
| GET | `/profile` | Yes | Get profile |
| PUT | `/profile` | Yes | Update profile |

### Streaming (SSE) format

Streaming endpoints (`/resume/generate`, `/coverletter/generate`, `/chat`) respond with `Content-Type: text/event-stream`. Each event is:
```
data: {"token": "..."}\n\n
```
terminated by:
```
data: {"done": true}\n\n
```
or, on failure:
```
data: {"error": "..."}\n\n
```

## Security

- Helmet for HTTP security headers
- express-rate-limit (global, stricter on auth and AI routes)
- express-validator input validation on all mutating routes
- Passwords hashed with bcrypt (cost factor 12)
- JWT access tokens (short-lived) + refresh tokens
- Groq API key only ever used server-side, never exposed to the client or committed to git (`.env` is gitignored; `.env.example` has placeholders only)

## Deployment to AWS App Runner

See [`docs/aws-deployment-guide.md`](./docs/aws-deployment-guide.md) for the full step-by-step guide, including environment variable configuration and HTTPS setup.

## Documentation

- [Project Concept Note](./docs/concept-note.md)
- [Project Report](./docs/project-report.md)
- [PROMPTS.md](./docs/PROMPTS.md) — every AI prompt used during development
- [AWS Deployment Guide](./docs/aws-deployment-guide.md)

## License

MIT — built for the Gen AI & Cloud Computing Vibe Coding Final Project.

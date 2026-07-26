# Project Report — AI Career Assistant

## 1. Application Overview
AI Career Assistant is a full-stack, AI-powered web application that helps users generate, improve, and evaluate career materials (resumes, cover letters), analyze job fit, prepare for interviews, and get live career coaching — all through a single authenticated dashboard with real-time, streamed AI responses.

## 2. Tech Stack

**Frontend:** React 19, Vite, React Router v6, Tailwind CSS, Framer Motion, Axios, React Hook Form, React Markdown, React Hot Toast, Lucide React

**Backend:** Node.js + Express.js (MVC architecture), OpenAI Node SDK, JWT, Helmet, bcryptjs, express-validator, Morgan, Multer, pdf-parse, pdfkit, CORS, express-rate-limit

**Database:** MongoDB Atlas via Mongoose ODM

**Infrastructure:** Docker, Docker Compose, AWS App Runner, Nginx (static frontend serving)

## 3. Prompt Engineering Strategy

Each AI feature has a dedicated **system prompt** that fixes the model's role, output format, and constraints, and a **dynamically built user prompt** that injects the user's structured input. This separation keeps prompts maintainable (`backend/services/aiService.js`) and lets the same calling pattern (`streamCompletion` / `getStructuredCompletion`) serve every feature.

Two prompt patterns are used:
1. **Free-text / streamed** (resume generation, cover letters, chat) — the system prompt asks for clean Markdown, and tokens are streamed directly to the client over SSE for a ChatGPT-like typing effect.
2. **Structured / JSON-mode** (ATS scoring, job matching, interview questions) — the system prompt demands *strict JSON only* matching an explicit shape, and the backend calls the OpenAI API with `response_format: { type: "json_object" }`. This removes brittle regex-parsing of free text and lets the frontend render typed UI components (score rings, accordions) directly from the response.

Prompts are also **role- and constraint-anchored**: each system prompt opens by assigning the model a specific expert persona (e.g., "expert resume writer and ATS optimization specialist with 15 years of experience") and states hard constraints (never invent facts, return JSON only, keep cover letters under 400 words) to reduce hallucination and format drift.

## 4. Sample Prompts

**Resume Generation (system):**
> You are an expert resume writer and ATS optimization specialist... Write clean, quantified, keyword-rich, ATS-friendly resumes in well-structured Markdown... Never invent facts beyond what the user provides.

**ATS Score Checker (system):**
> You are an ATS (Applicant Tracking System) simulation engine and resume auditor. Analyze the given resume and return STRICT JSON only... {"atsScore": number, "missingKeywords": string[], "formattingIssues": string[], "suggestions": string[]}

**Job Match Analyzer (user prompt template):**
> Resume:\n{resumeText}\n\nJob Description:\n{jobDescription}

See [`PROMPTS.md`](./PROMPTS.md) for the complete, unabridged log of every prompt used both to build this application (Vibe Coding) and inside the application's runtime AI features.

## 5. AI Tools Used
- **Claude** (Anthropic) — primary Vibe Coding assistant for architecture, full-stack code generation, and documentation.
- **OpenAI GPT-4o-mini** — runtime LLM powering all in-app AI features (resume generation, ATS scoring, cover letters, job matching, interview prep, career coaching).

## 6. Phase-by-Phase Development

| Phase | Work |
|---|---|
| 1. Planning | Defined feature set, tech stack, API contract, and data models |
| 2. Backend Foundation | Express app, MongoDB models, JWT auth, middleware (Helmet, rate limiting, validation, error handling) |
| 3. AI Service Layer | Centralized prompt engineering + OpenAI streaming/JSON-mode service, PDF text extraction |
| 4. AI Feature Controllers | Resume generate/improve/analyze, cover letter, job match, interview questions, chat — each wired to routes with validation and rate limiting |
| 5. Frontend Foundation | Vite + React + Tailwind scaffold, Auth/Theme context, protected routing, layout (Navbar/Sidebar) |
| 6. Feature Pages | Built each feature's page, including SSE streaming consumption for token-by-token rendering |
| 7. Polish | Dark mode, loading skeletons, toasts, error boundary, responsive layout |
| 8. Containerization | Backend Dockerfile, frontend multi-stage Dockerfile + Nginx, docker-compose.yml |
| 9. Deployment Prep | AWS App Runner deployment guide, environment variable strategy, health checks |
| 10. Documentation | README, Concept Note, Project Report, PROMPTS.md, API docs |

## 7. Application Architecture

```
Browser (React SPA)
   │  HTTPS
   ▼
Nginx (static hosting, App Runner service #1)
   │
   ▼
React app calls ──HTTPS/JSON + SSE──▶ Express API (App Runner service #2)
                                          │
                            ┌─────────────┼──────────────┐
                            ▼             ▼              ▼
                       MongoDB Atlas   OpenAI API     JWT/bcrypt (in-process)
```

The backend follows classic **MVC**: `routes` → `controllers` (thin, orchestration only) → `services` (business logic: AI calls, PDF parsing) → `models` (Mongoose schemas). `middleware` handles cross-cutting concerns (auth, validation, rate limiting, error handling) and `validators` isolate express-validator rule sets per resource.

## 8. Database Design

**User**
| Field | Type | Notes |
|---|---|---|
| name | String | required |
| email | String | required, unique, indexed |
| password | String | bcrypt-hashed, `select: false` |
| role | String | `user` \| `admin` |
| profile | Object | title, location, yearsExperience, skills[], bio |
| resetPasswordToken / Expires | String / Date | hashed reset token, TTL-checked |
| lastLoginAt | Date | |
| timestamps | | createdAt, updatedAt |

**History**
| Field | Type | Notes |
|---|---|---|
| user | ObjectId → User | indexed |
| type | String enum | resume_generate, resume_improve, resume_analyze, cover_letter, job_match, interview_questions, chat |
| title | String | short label for UI |
| input | Mixed | request payload (trimmed for large fields) |
| output | Mixed | AI result (text or JSON) |
| timestamps | | createdAt (indexed desc with user for pagination) |

## 9. Docker Architecture

Two independently built and deployed images:
- **backend**: `node:20-alpine` → installs production deps only → runs as non-root user `nodejs` → exposes `5000` → `/health` endpoint used for container health checks.
- **frontend**: multi-stage — `node:20-alpine` builds the Vite production bundle (with `VITE_API_BASE_URL` baked in via build arg), then `nginx:1.27-alpine` serves the static `dist/` output with gzip, cache headers, and SPA fallback routing (`try_files ... /index.html`).

`docker-compose.yml` orchestrates both services on a shared network for local, production-like testing, with the backend's `.env` file injected via `env_file`.

## 10. AWS Deployment
Both images are pushed to Amazon ECR and each deployed as its own **AWS App Runner** service (backend API service + frontend static service), auto-scaled, HTTPS-terminated at the App Runner edge, with environment variables (Mongo URI, JWT secrets, OpenAI key, CORS origin) configured in the App Runner console/CLI rather than baked into the image. Full step-by-step instructions are in `docs/aws-deployment-guide.md`.

## 11. Challenges Faced & Solutions

| Challenge | Solution |
|---|---|
| Streaming AI output to the browser without WebSockets | Used Server-Sent Events over a plain `fetch` POST (native `EventSource` doesn't support POST bodies/headers), with a custom `streamSSE` client parser that buffers and splits on `\n\n` |
| Getting reliably parseable structured data (ATS score, job match, interview Q&A) from an LLM | Switched those endpoints to OpenAI's JSON-mode (`response_format: json_object`) with an explicit schema in the system prompt, eliminating regex/markdown-fence parsing |
| Preventing OpenAI key exposure | All OpenAI calls happen exclusively in backend services; the key only ever lives in the backend's `.env` / App Runner environment configuration |
| Resume PDF text extraction quality varying by PDF structure | Used `pdf-parse` for extraction and instructed the improvement prompt to explicitly preserve factual content while restructuring for ATS scanning |
| Rate-limiting AI abuse while keeping UX smooth | Layered rate limiters: a lenient global API limiter, a stricter auth limiter, and a dedicated `aiLimiter` on all OpenAI-backed routes |

## 12. Key Learnings
- Separating "prompt construction" from "HTTP handling" (services vs. controllers) made prompt iteration fast without touching route logic.
- JSON-mode is far more reliable than asking a model to "return JSON" in free text — it removes an entire class of parsing bugs.
- SSE is a lightweight, HTTP-native way to get ChatGPT-style streaming without the operational overhead of WebSockets.
- A consistent `{ success, message, data }` API envelope significantly simplified frontend error handling.

## 13. Future Enhancements
- Multi-resume version history with diffing.
- LinkedIn profile import for auto-filling resume data.
- Team/recruiter mode for bulk resume screening.
- Fine-tuned or RAG-augmented scoring using real ATS parsing engines (e.g., simulate specific vendors like Workday, Greenhouse).
- Email delivery of password resets via AWS SES.
- WebSocket-based real-time collaboration on a single resume.

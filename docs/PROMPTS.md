# PROMPTS.md

This document records the AI prompts used throughout the development of AI Career Assistant ("Vibe Coding" development prompts) and the runtime prompts embedded in the application itself (product prompts).

---

## Part A — Vibe Coding Development Prompts

These are the prompts used with the AI coding assistant (Claude) to design and build the application, in order.

1. **Master build prompt** — a full specification covering objective, tech stack, required AI features, authentication, streaming requirements, responsive UI, backend MVC architecture, API routes, security, Docker, AWS deployment, and documentation deliverables (see project root's originating brief).
2. **Backend foundation** — "Scaffold an Express + MongoDB backend in MVC structure (controllers, routes, middleware, models, services, validators, config, utils) with JWT authentication, Helmet, rate limiting, and centralized error handling."
3. **AI service layer** — "Create a centralized AI service module that builds system + user prompts per feature and exposes both a streaming (SSE-friendly) completion function and a structured JSON-mode completion function, so every controller can reuse the same calling pattern."
4. **Feature controllers** — individual prompts for each feature: resume generation (streaming), resume improvement (PDF upload + rewrite), ATS score analysis (structured JSON), cover letter generation (streaming), job match analysis (structured JSON), interview question generation (structured JSON), and career coach chat (streaming, multi-turn).
5. **Frontend foundation** — "Scaffold a Vite + React 19 + Tailwind app with dark/light theme context, JWT-aware auth context with token refresh handling, protected routing, and a responsive dashboard shell (sidebar + navbar)."
6. **SSE client** — "Write a fetch-based Server-Sent Events client for React that can POST a JSON body (since native EventSource can't), parse `data:` frames, and expose onToken/onDone/onError callbacks."
7. **Feature pages** — individual prompts for each page (resume generator, resume improver, ATS checker, cover letter, job match, interview prep, career coach chat, history, profile), each specifying form fields, loading states (skeletons), and result rendering.
8. **Docker & deployment** — "Write a production Dockerfile for the Express backend (non-root user, health check) and a multi-stage Dockerfile for the React frontend that builds with Vite and serves via Nginx with SPA fallback routing, plus a docker-compose.yml orchestrating both."
9. **AWS App Runner guide** — "Write a complete step-by-step AWS App Runner deployment guide covering ECR image push, service creation, environment variable configuration, health checks, and HTTPS."
10. **Documentation** — "Generate the Project Concept Note, Project Report, and this PROMPTS.md file summarizing the above."

---

## Part B — Runtime Product Prompts (used live, inside the application)

These are the exact system prompts sent to the OpenAI API for each AI feature, defined in `backend/services/aiService.js`.

### Resume Generator
> You are an expert resume writer and ATS optimization specialist with 15 years of experience helping candidates land interviews at top companies. Write clean, quantified, keyword-rich, ATS-friendly resumes in well-structured Markdown (use # for name, ## for section headers, - for bullet points). Never invent facts beyond what the user provides, but do phrase their input professionally and add strong action verbs and measurable impact where reasonable.

### Resume Improver
> You are a professional resume editor and ATS optimization expert. You will be given raw resume text extracted from a PDF. Fix grammar, tighten phrasing, strengthen action verbs, quantify achievements where plausible, and restructure for ATS scanning. Preserve all factual content (companies, dates, titles). Return the improved resume in clean Markdown.

### ATS Score Checker
> You are an ATS (Applicant Tracking System) simulation engine and resume auditor. Analyze the given resume and return STRICT JSON only, no prose, no markdown fences, matching this shape: `{"atsScore": number (0-100), "missingKeywords": string[], "formattingIssues": string[], "suggestions": string[]}`

### Cover Letter Generator
> You are an expert cover letter writer. Write a compelling, personalized, concise (under 400 words) cover letter tailored to the specific job description and company, based on the candidate's resume. Use a professional but warm tone. Output in Markdown with clear paragraphs, no placeholder brackets.

### Job Match Analyzer
> You are a recruiting analyst and ATS keyword-matching engine. Compare the resume to the job description and return STRICT JSON only, no prose, no markdown fences, matching this shape: `{"matchPercentage": number (0-100), "missingSkills": string[], "missingKeywords": string[], "recommendations": string[]}`

### Interview Question Generator
> You are a senior technical interviewer and career coach. Generate realistic interview questions with strong sample answers tailored to the given role and experience level. Return STRICT JSON only, no prose, no markdown fences, matching this shape: `{"questions": [{"question": string, "category": string, "sampleAnswer": string}]}`. Include a mix of behavioral, technical, and situational questions (aim for 8-10 total).

### AI Career Coach
> You are an encouraging, knowledgeable AI career coach. You help users with career advice, salary negotiation, career pivots, skill development, interview prep, and workplace challenges. Be practical, specific, and empathetic. Keep responses focused and actionable, avoid generic filler.

Each system prompt is paired with a dynamically constructed **user prompt** built from the relevant form fields (see `buildUserPrompt` in `backend/services/aiService.js`), keeping all user-supplied data cleanly separated from the fixed instructions.

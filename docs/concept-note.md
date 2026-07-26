# Project Concept Note

## Project Title
AI Career Assistant

## Problem Statement
Job seekers routinely lose interview opportunities not because they lack qualifications, but because their resumes fail Applicant Tracking Systems (ATS), their cover letters feel generic, and they walk into interviews unprepared. Professional resume-writing and career-coaching services are expensive and slow. There is a need for an accessible, AI-powered tool that gives job seekers instant, personalized, and iterative career support.

## Objectives
- Provide instant, ATS-optimized resume generation and improvement.
- Give job seekers a quantified, actionable understanding of how ATS systems will score their resume.
- Generate tailored cover letters that map a candidate's experience to a specific job description.
- Quantify resume-to-job fit and highlight concrete gaps to close.
- Offer realistic, role-specific interview preparation with sample answers.
- Provide always-available, conversational career coaching.
- Demonstrate a production-grade, cloud-deployable Gen AI application built with modern full-stack and DevOps practices.

## Target Users
- Active job seekers (students, career changers, laid-off professionals)
- Early- and mid-career professionals optimizing their resumes for ATS
- Anyone preparing for upcoming interviews

## Use Cases
1. A recent graduate has no resume and needs one built from scratch, tailored to a target role.
2. A professional has an outdated resume PDF and wants it rewritten and ATS-optimized.
3. A candidate wants to know why they aren't getting callbacks — the ATS Score Checker reveals missing keywords and formatting issues.
4. A candidate applying to a specific listing wants a cover letter and a job-match score in one flow.
5. A candidate has an interview in three days and wants realistic practice questions with strong sample answers.
6. A user has an ad hoc career question (salary negotiation, career pivot) and chats with the AI coach.

## LLM Model Used
OpenAI GPT-4o-mini (configurable via `OPENAI_MODEL` environment variable), accessed through the official OpenAI Node SDK, using:
- **Streaming completions** (Server-Sent Events) for resume generation, cover letters, and chat, so tokens render live in the UI.
- **JSON-mode structured completions** for ATS scoring, job matching, and interview question generation, so the frontend can render deterministic, typed UI (score rings, lists, accordions) instead of parsing free text.

## Key Features
- Resume Generator, Improver, and ATS Score Checker
- Cover Letter Generator
- Job Match Analyzer
- Interview Question Generator
- AI Career Coach (streaming multi-turn chat)
- Full JWT authentication with password reset flow
- Persistent history of every AI interaction
- PDF export of generated resumes
- Responsive, dark/light-mode SaaS UI
- Dockerized, deployed on AWS App Runner

## Expected Outcomes
- Users produce a polished, ATS-ready resume and cover letter in minutes instead of hours.
- Users get a concrete, numeric understanding of their ATS compatibility and job fit.
- Users walk into interviews having practiced realistic, role-specific questions.
- A fully deployed, publicly accessible, production-grade Gen AI application satisfying all Vibe Coding Final Project requirements.

## AWS Deployment URL
`https://<app-runner-service-id>.<region>.awsapprunner.com` *(placeholder — populate after deployment; see `docs/aws-deployment-guide.md`)*

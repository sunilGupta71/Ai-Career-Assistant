import Groq from "groq-sdk";
import { getGroqClient, DEFAULT_MODEL } from "../config/groq.js";

/**
 * Normalizes Groq SDK errors into a consistent, user-safe Error so controllers
 * (which already catch/forward err.message to the client over SSE/JSON) don't
 * leak raw SDK internals.
 */
const wrapGroqError = (err, context) => {
  if (err instanceof Groq.APIError) {
    const status = err.status;
    let message = `AI request failed (${context}): ${err.message || "Groq API error"}`;

    if (status === 401) message = "AI request failed: invalid or missing Groq API key.";
    else if (status === 429) message = "AI request failed: rate limit reached. Please try again shortly.";
    else if (status >= 500) message = "AI request failed: Groq service is temporarily unavailable.";

    const wrapped = new Error(message);
    wrapped.status = status;
    wrapped.cause = err;
    return wrapped;
  }
  return err instanceof Error ? err : new Error(`AI request failed (${context}): ${String(err)}`);
};

const SYSTEM_PROMPTS = {
  resumeGenerate:
    "You are an expert resume writer and ATS optimization specialist with 15 years of experience helping candidates land interviews at top companies. Write clean, quantified, keyword-rich, ATS-friendly resumes in well-structured Markdown (use # for name, ## for section headers, - for bullet points). Never invent facts beyond what the user provides, but do phrase their input professionally and add strong action verbs and measurable impact where reasonable.",
  resumeImprove:
    "You are a professional resume editor and ATS optimization expert. You will be given raw resume text extracted from a PDF. Fix grammar, tighten phrasing, strengthen action verbs, quantify achievements where plausible, and restructure for ATS scanning. Preserve all factual content (companies, dates, titles). Return the improved resume in clean Markdown.",
  resumeAnalyze:
    'You are an ATS (Applicant Tracking System) simulation engine and resume auditor. Analyze the given resume and return STRICT JSON only, no prose, no markdown fences, matching this shape: {"atsScore": number (0-100), "missingKeywords": string[], "formattingIssues": string[], "suggestions": string[]}',
  coverLetter:
    "You are an expert cover letter writer. Write a compelling, personalized, concise (under 400 words) cover letter tailored to the specific job description and company, based on the candidate's resume. Use a professional but warm tone. Output in Markdown with clear paragraphs, no placeholder brackets.",
  jobMatch:
    'You are a recruiting analyst and ATS keyword-matching engine. Compare the resume to the job description and return STRICT JSON only, no prose, no markdown fences, matching this shape: {"matchPercentage": number (0-100), "missingSkills": string[], "missingKeywords": string[], "recommendations": string[]}',
  interviewQuestions:
    'You are a senior technical interviewer and career coach. Generate realistic interview questions with strong sample answers tailored to the given role and experience level. Return STRICT JSON only, no prose, no markdown fences, matching this shape: {"questions": [{"question": string, "category": string, "sampleAnswer": string}]}. Include a mix of behavioral, technical, and situational questions (aim for 8-10 total).',
  careerCoach:
    "You are an encouraging, knowledgeable AI career coach. You help users with career advice, salary negotiation, career pivots, skill development, interview prep, and workplace challenges. Be practical, specific, and empathetic. Keep responses focused and actionable, avoid generic filler.",
};

const buildUserPrompt = {
  resumeGenerate: (data) => `Generate a full ATS-friendly resume for the following candidate.

Full Name: ${data.fullName}
Target Role: ${data.targetRole}
Contact Info: ${data.contactInfo || "Not provided"}
Years of Experience: ${data.yearsExperience || "Not specified"}
Work Experience:
${data.experience}

Education:
${data.education || "Not provided"}

Skills:
${data.skills}

Certifications:
${data.certifications || "None"}

Additional Notes:
${data.notes || "None"}`,

  coverLetter: (data) => `Write a cover letter for the role at ${data.companyName}.

Candidate Resume:
${data.resumeText}

Job Description:
${data.jobDescription}

Tone preference: ${data.tone || "professional and confident"}`,

  jobMatch: (data) => `Resume:
${data.resumeText}

Job Description:
${data.jobDescription}`,

  interviewQuestions: (data) => `Role: ${data.role}
Experience Level: ${data.experienceLevel}
Focus Areas: ${data.focusAreas || "General for the role"}`,
};

/**
 * Non-streaming JSON-mode-style call. Used for analysis features that must return structured data.
 */
export const getStructuredCompletion = async (promptKey, data) => {
  const systemPrompt = SYSTEM_PROMPTS[promptKey];
  const userPrompt = buildUserPrompt[promptKey] ? buildUserPrompt[promptKey](data) : JSON.stringify(data);

  let completion;
  try {
    const groq = getGroqClient();
    completion = await groq.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.4,
      response_format: { type: "json_object" },
    });
  } catch (err) {
    throw wrapGroqError(err, promptKey);
  }

  const raw = completion.choices[0].message.content;
  try {
    return JSON.parse(raw);
  } catch {
    throw new Error(`AI request failed (${promptKey}): model did not return valid JSON.`);
  }
};

/**
 * Non-streaming plain-text completion (used internally, e.g. resume improve on raw extracted text).
 */
export const getTextCompletion = async (promptKey, data, extraSystemNote = "") => {
  const systemPrompt = SYSTEM_PROMPTS[promptKey] + (extraSystemNote ? `\n\n${extraSystemNote}` : "");
  const userPrompt = buildUserPrompt[promptKey] ? buildUserPrompt[promptKey](data) : data;

  try {
    const groq = getGroqClient();
    const completion = await groq.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.5,
    });

    return completion.choices[0].message.content;
  } catch (err) {
    throw wrapGroqError(err, promptKey);
  }
};

/**
 * Streams tokens via a callback — used by SSE controllers for resume generation, cover letters, and chat.
 */
export const streamCompletion = async ({ promptKey, data, messages, onToken }) => {
  const chatMessages =
    messages ||
    [
      { role: "system", content: SYSTEM_PROMPTS[promptKey] },
      { role: "user", content: buildUserPrompt[promptKey] ? buildUserPrompt[promptKey](data) : data },
    ];

  let stream;
  try {
    const groq = getGroqClient();
    stream = await groq.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: chatMessages,
      temperature: 0.6,
      stream: true,
    });
  } catch (err) {
    throw wrapGroqError(err, promptKey || "chat");
  }

  let full = "";
  try {
    for await (const chunk of stream) {
      const token = chunk.choices[0]?.delta?.content || "";
      if (token) {
        full += token;
        onToken(token);
      }
    }
  } catch (err) {
    // Mid-stream failure (e.g. dropped connection to Groq) — surface what was
    // generated so far is discarded; the caller's catch block reports the error.
    throw wrapGroqError(err, promptKey || "chat");
  }
  return full;
};

export const CAREER_COACH_SYSTEM_PROMPT = SYSTEM_PROMPTS.careerCoach;
